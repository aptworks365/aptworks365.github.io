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
  assert.equal([...s.store.keys()].filter((k) => k.startsWith('page:')).length, 0);
});

test('성공과 실패 응답 모두에 배포 버전이 담긴다', () => {
  const s = loadServer();
  const { code, version } = s.post(page);
  assert.ok(Number.isInteger(version));
  assert.equal(s.get(code).version, version);
  assert.equal(s.get('').version, version);
});
