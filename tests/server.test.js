import test from 'node:test';
import assert from 'node:assert/strict';
import { loadServer } from './fake-apps-script.js';
import { pdfFilename } from '../js/pdf.js';

const page = { action: 'create', apt: '가나아파트', format: 'gyeonggi-23', email: 'office@example.com', pdfPassword: '' };
const pdf = Buffer.from('%PDF-1.3 test').toString('base64');
const filename = pdfFilename({ dong: '101', ho: '1203', name: '홍 길_동' }, new Date(2026, 11, 16, 14, 25, 30));

test('페이지를 만들고 조회하면 이메일은 내려오지 않는다', () => {
  const s = loadServer();
  const { ok, code } = s.post(page);
  assert.ok(ok);
  assert.match(code, /^[a-z0-9]{7}$/);
  assert.equal(s.mails[0].to, page.email);
  assert.ok(s.mails[0].body.includes(`r/?${code}`));
  const got = s.get(code);
  assert.deepEqual(got, { ok: true, version: got.version, apt: '가나아파트', format: 'gyeonggi-23', pdfPassword: '' });
});

test('제출한 PDF는 저장된 관리소 이메일로만 간다', () => {
  const s = loadServer();
  const { code } = s.post(page);
  assert.equal(filename, '261216_101동_1203호_홍길동_142530.pdf');
  assert.ok(s.post({ action: 'submit', code, filename, pdf, email: 'other@example.com' }).ok);
  const mail = s.mails.at(-1);
  assert.equal(mail.to, page.email);
  assert.equal(mail.attachments[0].name, filename);
  assert.ok(!mail.subject.includes('홍길동'));
});

test('잘못된 요청은 거절한다', () => {
  const s = loadServer();
  const { code } = s.post(page);
  const sent = s.mails.length;
  assert.equal(s.get('zzzzzzz').ok, false);
  assert.equal(s.get('created').ok, false);
  assert.equal(s.post('깨진 요청').ok, false);
  assert.equal(s.post({ ...page, email: 'a@b.com,c@d.com' }).ok, false);
  assert.equal(s.post({ action: 'submit', code: 'zzzzzzz', filename, pdf }).ok, false);
  assert.equal(s.post({ action: 'submit', code, filename: 'a.exe', pdf }).ok, false);
  assert.equal(s.post({ action: 'submit', code, filename, pdf: Buffer.from('<html>').toString('base64') }).ok, false);
  assert.equal(s.mails.length, sent);
});

test('하루 생성 수와 메일 한도를 지킨다', () => {
  const s = loadServer({ quota: 1000 });
  for (let i = 0; i < 500; i++) assert.ok(s.post(page).ok);
  assert.equal(s.post(page).ok, false);
  assert.equal(loadServer({ quota: 0 }).post(page).ok, false);
});

test('확인 메일을 못 보내면 페이지를 남기지 않는다', () => {
  const s = loadServer({ sendEmail: () => { throw new Error('bounce'); } });
  assert.equal(s.post(page).ok, false);
  assert.equal(s.rows().length, 1); // 제목 줄만
});

test('성공과 실패 응답 모두에 배포 버전이 담긴다', () => {
  const s = loadServer();
  const { code, version } = s.post(page);
  assert.ok(Number.isInteger(version));
  assert.equal(s.get(code).version, version);
  assert.equal(s.get('').version, version);
});

test('주소를 시트 한 줄에 적고 0으로 시작하는 비밀번호를 지킨다', () => {
  const s = loadServer();
  const { code } = s.post({ ...page, pdfPassword: '0012' });
  assert.equal(s.books.size, 1);
  assert.deepEqual(s.rows()[0], ['코드', '아파트명', '준칙', '받을 이메일', 'PDF 비밀번호', '만든 날짜']);
  assert.deepEqual(s.rows()[1].slice(0, 5), [code, '가나아파트', 'gyeonggi-23', 'office@example.com', '0012']);
  assert.equal(s.get(code).pdfPassword, '0012');
  assert.ok(![...s.store.keys()].some((k) => k.startsWith('page:')));
});

test('수식이 될 수 있는 값은 받지 않는다', () => {
  const s = loadServer();
  for (const apt of ['=1+1', '+가나', '-가나', '@가나', "'가나"]) assert.equal(s.post({ ...page, apt }).ok, false);
  for (const email of ['=a@b.com', '+a@b.com']) assert.equal(s.post({ ...page, email }).ok, false);
  assert.equal(s.mails.length, 0);
});

test('시트에서 이메일을 고치거나 줄을 지우면 바로 따른다', () => {
  const s = loadServer();
  const { code } = s.post(page);
  s.sheet().rows[1][3].value = ' new@example.com ';
  assert.ok(s.post({ action: 'submit', code, filename, pdf }).ok);
  assert.equal(s.mails.at(-1).to, 'new@example.com');
  s.sheet().rows[1][3].value = '없음';
  assert.match(s.get(code).error, /설정이 올바르지/);
  s.sheet().deleteRow(2);
  assert.match(s.get(code).error, /없는 주소/);
});

const old = (over = {}) => JSON.stringify({ apt: '옛아파트', format: 'seoul-19', email: 'old@example.com', pdfPassword: '0123', created: '20261227', ...over });

test('setup 은 속성에 있던 주소를 시트로 옮기고, 여러 번 해도 한 번만 옮긴다', () => {
  const s = loadServer({ props: { 'page:abc2345': old(), 'page:2222222': old({ pdfPassword: '' }) } });
  s.setup(); s.setup();
  assert.equal(s.books.size, 2); // 주소 목록과 메일 설정
  assert.equal(s.rows().length, 3);
  assert.deepEqual(s.rows()[1], ['abc2345', '옛아파트', 'seoul-19', 'old@example.com', '0123', '2026-12-27']);
  assert.equal(s.get('2222222').apt, '옛아파트');
  assert.ok(s.store.has('page:abc2345')); // 원래 속성은 남겨 둔다
  s.sheet().deleteRow(2);
  s.setup();
  assert.equal(s.get('abc2345').ok, false); // 시트에서 지운 주소는 되살아나지 않는다
});

test('setup 뒤에 옛 코드가 만든 주소도 열린다', () => {
  const s = loadServer();
  s.setup();
  s.store.set('page:abc2345', old());
  assert.equal(s.get('abc2345').apt, '옛아파트');
  assert.equal(s.rows().length, 2);
});

test('옮기지 못한 주소가 있으면 알리고 나머지는 옮긴다', () => {
  const s = loadServer({ props: { 'page:abc2345': old({ apt: '=1+1' }), 'page:2222222': old() } });
  assert.throws(() => s.setup(), /1개/);
  assert.equal(s.rows().length, 2);
});

test('처음 두 요청이 겹쳐도 시트는 하나만 쓴다', () => {
  let first = true;
  const s = loadServer({ onLock: (store, sheets) => {
    if (!first) return;
    first = false;
    const book = sheets.create('다른 요청이 만든 시트', 5, 6);
    store.set('sheet', book.getId());
  } });
  assert.ok(s.post(page).ok);
  assert.equal(s.books.size, 1);
});

// ===== SMTP =====
function smtpServer({ mode = '자동', quota = 0, answer = { body: { result: 'sent' } }, cells = {} } = {}) {
  const calls = [];
  const s = loadServer({ quota, fetch: (url, options) => {
    calls.push({ url, head: JSON.parse(options.payload.split('\n')[0]), mime: options.payload.slice(options.payload.indexOf('\n') + 1) });
    if (answer instanceof Error) throw answer;
    return answer;
  } });
  s.setup();
  const values = { '보내는 방법': mode, 아이디: 'sender@example.com', 비밀번호: 'abcd efgh ijkl mnop', '중계 서버 주소': 'relay.example.workers.dev', ...cells };
  for (const row of s.settings().rows) if (row[0].value in values) row[1].value = values[row[0].value];
  return { ...s, calls };
}
const submit = (s, code) => s.post({ action: 'submit', code, filename, pdf });

test('SMTP 칸이 비어 있으면 지금처럼 Gmail로만 보낸다', () => {
  for (const cells of [{ 아이디: '' }, { 비밀번호: '' }, { '중계 서버 주소': '' }, { 포트: '25' }, { '중계 서버 주소': 'http://a.example.com' }]) {
    const s = smtpServer({ quota: 1, mode: 'SMTP만', cells });
    assert.ok(s.post(page).ok);
    assert.match(s.post(page).error, /메일 수를 넘었/);
    assert.equal(s.calls.length, 0);
    assert.equal(s.rows().length, 2);
  }
});

test('자동은 Gmail 한도를 다 쓴 뒤에만 SMTP로 보낸다', () => {
  const s = smtpServer({ quota: 1 });
  const { code } = s.post(page);
  assert.deepEqual([s.mails.length, s.calls.length], [1, 0]);
  assert.ok(submit(s, code).ok);
  assert.deepEqual([s.mails.length, s.calls.length], [1, 1]);
  const { url, head, mime } = s.calls[0];
  assert.equal(url, 'https://relay.example.workers.dev');
  assert.match(head.key, /^[0-9a-f]{64}$/);
  assert.deepEqual({ ...head, key: '' }, { key: '', host: 'smtp.gmail.com', port: 465, user: 'sender@example.com', pass: 'abcdefghijklmnop', from: 'sender@example.com', to: 'office@example.com' });
  assert.match(mime, /^[\x20-\x7e\r\n]+$/);
  assert.ok(!/(^|[^\r])\n/.test(mime) && !/^\./m.test(mime));
  assert.ok(mime.split('\r\n').every((l) => l.length < 500));
});

test('Gmail만·SMTP만을 따른다', () => {
  const smtp = smtpServer({ mode: 'SMTP만', quota: 5 });
  assert.ok(smtp.post(page).ok);
  assert.deepEqual([smtp.mails.length, smtp.calls.length], [0, 1]);
  const gmail = smtpServer({ mode: 'Gmail만', quota: 0 });
  assert.equal(gmail.post(page).ok, false);
  assert.equal(gmail.calls.length, 0);
});

test('SMTP가 거절하면 실패로, 답이 없으면 확인 필요로 알리고 다른 길로 다시 보내지 않는다', () => {
  const refused = smtpServer({ mode: 'SMTP만', quota: 5, answer: { body: { result: 'failed', step: 'auth', code: 535 } } });
  assert.equal(refused.post(page).ok, false);
  assert.equal(refused.rows().length, 1); // 메일이 안 간 주소는 지운다
  assert.equal(refused.mails.length, 0);
  assert.throws(() => refused.testSmtp(), /앱 비밀번호.*535/);
  for (const answer of [new Error('시간 초과'), { status: 502, body: '<html>' }, { body: { result: 'unknown', step: 'accept' } }]) {
    const s = smtpServer({ mode: 'SMTP만', quota: 5, answer });
    const { ok, code } = s.post(page);
    assert.ok(ok && s.rows().length === 2); // 메일이 갔을 수 있으니 주소를 남긴다
    const out = submit(s, code);
    assert.deepEqual([out.ok, out.unsure, s.mails.length], [false, true, 0]);
  }
  const wrong = smtpServer({ mode: 'SMTP만', answer: { status: 404, body: '<html>' } });
  assert.equal(wrong.post(page).ok, false);
  assert.throws(() => wrong.testSmtp(), /중계 서버 주소/);
});

test('이미 보낸 PDF를 다시 받으면 또 보내지 않는다', () => {
  const s = loadServer();
  const { code } = s.post(page);
  assert.ok(submit(s, code).ok);
  assert.ok(submit(s, code).ok);
  assert.equal(s.mails.length, 2); // 확인 메일 하나, 제출 메일 하나
});
