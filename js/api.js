import { API_URL } from './config.js';

export const hasApi = () => Boolean(API_URL);

async function read(res) {
  const out = await res.json();
  if (!out.ok) throw Object.assign(new Error(out.error || '요청을 처리하지 못했습니다.'), { fromServer: true, unsure: Boolean(out.unsure) });
  return out;
}

// 작성 페이지에 필요한 정보(아파트명, 서식, PDF 비밀번호). 수신 이메일은 서버가 내려주지 않는다.
export async function loadPage(code) {
  return read(await fetch(`${API_URL}?code=${encodeURIComponent(code)}`));
}

// Apps Script 는 사전 요청(preflight)을 받지 못하므로 text/plain 으로 보낸다.
async function post(body) {
  return read(await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  }));
}
export const createPage = (page) => post({ action: 'create', ...page });
export const submitPdf = (code, made) => post({ action: 'submit', code, filename: made.filename, pdf: made.base64 });
