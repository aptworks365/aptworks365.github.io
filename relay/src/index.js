// SMTP 중계 서버 (Cloudflare Workers)
//
// Apps Script 는 HTTPS 요청만 할 수 있어 SMTP 서버에 직접 연결하지 못한다. 이 Worker 가 대신 연결한다.
// - 비밀키(RELAY_KEY)가 맞는 요청만 받는다. 받는 사람은 한 번에 한 명이다.
// - 아무것도 저장하거나 기록하지 않는다. 메일 내용은 읽지 않고 그대로 흘려보낸다.
//
// 요청: POST, 본문 첫 줄은 JSON { key, host, port, user, pass, from, to }, 둘째 줄부터 완성된 MIME 메일.
//   비밀번호는 접속 기록에 남을 수 있는 주소나 헤더가 아니라 본문에만 담는다.
//   MIME 메일은 ASCII 이고 줄 끝이 CRLF 이며 점(.)으로 시작하는 줄이 없어야 한다(apps-script/Code.gs 가 지킨다).
// 응답: { result, step, code }
//   sent    SMTP 서버가 메일을 받았다
//   failed  보내지 않은 것이 확실하다
//   unknown 메일을 다 넘긴 뒤 답을 받지 못했다. 보냈을 수도 있으니 자동으로 다시 보내면 안 된다
import { connect } from 'cloudflare:sockets';

const MAX_BYTES = 20 * 1024 * 1024;
const MAX_HEAD = 4096;
const TIMEOUT = 45000; // Apps Script 가 기다리는 시간(60초)보다 짧게
const ADDRESS = /^[\x21-\x7e]{1,254}$/;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return reply(405, 'failed', 'method');
    if (!env.RELAY_KEY || env.RELAY_KEY.length < 32) return reply(500, 'failed', 'setup');
    if (!request.body || Number(request.headers.get('content-length')) > MAX_BYTES) return reply(413, 'failed', 'size');

    let head, rest;
    try {
      ({ head, rest } = await readHead(request.body));
    } catch {
      return reply(400, 'failed', 'request');
    }
    if (!(await sameKey(head.key, env.RELAY_KEY))) return reply(403, 'failed', 'key');
    if (!valid(head)) return reply(400, 'failed', 'request');

    const state = { step: 'connect', handedOver: false, socket: null };
    let timer;
    const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), TIMEOUT); });
    try {
      await Promise.race([deliver(head, rest, request.body, state), timeout]);
      return reply(200, 'sent', 'done');
    } catch (err) {
      // SMTP 서버가 코드를 붙여 거절했다면 보내지 않은 것이 확실하다.
      const result = state.handedOver && !err.smtpCode ? 'unknown' : 'failed';
      return reply(200, result, state.step, err.smtpCode);
    } finally {
      clearTimeout(timer);
      try { state.socket?.close().catch(() => {}); } catch { /* 이미 닫힘 */ }
    }
  },
};

const reply = (status, result, step, code = 0) => Response.json({ result, step, code }, { status, headers: { 'Cache-Control': 'no-store' } });

function valid({ host, port, user, pass, from, to }) {
  return /^(?=.{1,253}$)[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(host) && !/^[\d.]+$/.test(host) && (port === 465 || port === 587) &&
    [from, to].every((a) => typeof a === 'string' && ADDRESS.test(a) && /^[^@<>,;]+@[^@<>,;]+$/.test(a)) &&
    [user, pass].every((s) => typeof s === 'string' && s.length > 0 && s.length < 256 && !/[\0\r\n]/.test(s));
}

async function sameKey(given, expected) {
  const digest = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(String(s))));
  const [a, b] = await Promise.all([digest(given), digest(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

// 본문의 첫 줄만 읽는다. 함께 딸려 온 나머지 조각(rest)은 돌려준다.
async function readHead(body) {
  const reader = body.getReader();
  let buf = new Uint8Array(0);
  try {
    for (;;) {
      const at = buf.indexOf(10);
      if (at >= 0 && at <= MAX_HEAD) return { head: JSON.parse(decoder.decode(buf.subarray(0, at))), rest: buf.slice(at + 1) };
      if (at > MAX_HEAD || buf.length > MAX_HEAD) throw new Error('head');
      const { value, done } = await reader.read();
      if (done) throw new Error('head');
      const next = new Uint8Array(buf.length + value.length);
      next.set(buf); next.set(value, buf.length);
      buf = next;
    }
  } finally {
    reader.releaseLock();
  }
}

async function deliver({ host, port, user, pass, from, to }, rest, body, state) {
  const address = { hostname: host, port };
  state.socket = connect(address, { secureTransport: port === 465 ? 'on' : 'starttls', allowHalfOpen: false });
  let smtp = lines(state.socket);
  await smtp.expect(220);
  let hello = await smtp.command('EHLO aptworks365.github.io', 250);
  if (port === 587) {
    state.step = 'tls';
    await smtp.command('STARTTLS', 220);
    smtp.release();
    state.socket = state.socket.startTls();
    smtp = lines(state.socket);
    hello = await smtp.command('EHLO aptworks365.github.io', 250);
  }

  state.step = 'auth';
  const auth = (/^AUTH[ =](.*)$/im.exec(hello)?.[1] || '').toUpperCase().split(/\s+/);
  if (auth.includes('PLAIN') || !auth.includes('LOGIN')) {
    await smtp.command(`AUTH PLAIN ${base64(`\0${user}\0${pass}`)}`, 235);
  } else {
    await smtp.command('AUTH LOGIN', 334);
    await smtp.command(base64(user), 334);
    await smtp.command(base64(pass), 235);
  }

  state.step = 'from';
  await smtp.command(`MAIL FROM:<${from}>`, 250);
  state.step = 'to';
  await smtp.command(`RCPT TO:<${to}>`, 250);
  state.step = 'data';
  await smtp.command('DATA', 354);
  // 본문이 중간에 끊기면 pipeTo 가 실패해 마침표를 보내지 않으므로, 잘린 메일은 가지 않는다.
  await smtp.write(rest);
  smtp.releaseWriter();
  await body.pipeTo(state.socket.writable, { preventClose: true });
  smtp.lockWriter();
  state.step = 'accept';
  state.handedOver = true;
  await smtp.command('\r\n.', 250);
  smtp.write(encoder.encode('QUIT\r\n')).catch(() => {});
}

const base64 = (s) => btoa(String.fromCharCode(...encoder.encode(s)));

// SMTP 는 줄 단위로 주고받는다. '250-' 처럼 이어지는 응답은 마지막 줄까지 모은다.
function lines(socket) {
  const reader = socket.readable.getReader();
  let writer = socket.writable.getWriter();
  let buf = '';
  const io = {
    write: (bytes) => writer.write(bytes),
    releaseWriter: () => writer.releaseLock(),
    lockWriter: () => { writer = socket.writable.getWriter(); },
    release: () => { reader.releaseLock(); writer.releaseLock(); },
    async expect(code) {
      for (;;) {
        const m = /^((?:\d{3}-[^\n]*\n)*)(\d{3})(?: [^\n]*)?\r?\n/.exec(buf);
        if (m) {
          buf = buf.slice(m[0].length);
          if (Number(m[2]) !== code) throw Object.assign(new Error('smtp'), { smtpCode: Number(m[2]) });
          return m[0].replace(/^\d{3}[- ]/gm, '').replace(/\r/g, '');
        }
        if (buf.length > 65536) throw new Error('reply');
        const { value, done } = await reader.read();
        if (done) throw new Error('closed');
        buf += decoder.decode(value);
      }
    },
    async command(text, code) {
      await writer.write(encoder.encode(`${text}\r\n`));
      return io.expect(code);
    },
  };
  return io;
}
