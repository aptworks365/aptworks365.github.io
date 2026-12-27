/**
 * Apt Works 서버 (Google Apps Script 웹 앱)
 *
 * - GET  ?code=코드       작성 페이지 정보(아파트명·서식·PDF 비밀번호)
 * - POST action=create    작성 페이지를 저장하고 간략 주소 코드를 발급, 관리소에 확인 메일 발송
 * - POST action=submit    입주민이 만든 PDF를 해당 관리소 이메일로 발송 (서버에 남기지 않음)
 *
 * 수신 이메일은 스크립트 속성에만 저장하고 어떤 응답으로도 내려주지 않는다.
 * 설정 방법은 apps-script/README.md 를 본다.
 */

// 배포된 코드가 어느 것인지 밖에서 확인하는 값. 모든 응답에 담긴다. 이 파일을 고칠 때마다 올린다.
const VERSION = 3;

// 사이트 주소. 확인 메일의 링크에 쓰인다. 끝에 / 를 붙인다.
const SITE_URL = 'https://aptworks365.github.io/';

const MAX_BYTES = 10 * 1024 * 1024; // PDF 최대 크기 10 MB
const MAX_CREATE_PER_DAY = 20;      // 하루에 만들 수 있는 작성 페이지 수(낯선 주소로 메일을 보내는 악용 방지)

const CODE_CHARS = 'abcdefghjkmnpqrstuvwxyz23456789'; // 헷갈리는 0 o 1 l i 제외
const CODE_PATTERN = /^[a-z0-9]{7}$/;
const EMAIL_PATTERN = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;
// 작성일(yymmdd)_동_호_입주자명_작성시간(hhmmss).pdf  예) 261216_101동_1203호_홍길동_142530.pdf
const NAME_PATTERN = /^\d{6}_(\d{1,5}동)_(\d{1,5}호)_[^\\/:*?"<>|_\s]{1,20}_\d{6}\.pdf$/;

function doGet(e) {
  return respond_(function () {
    // 매개변수 이름 c 는 Apps Script 가 내부에서 쓰는 이름이라 400 오류가 난다.
    const page = findPage_(e && e.parameter && e.parameter.code);
    return { apt: page.apt, format: page.format, pdfPassword: page.pdfPassword };
  });
}

function doPost(e) {
  return respond_(function () {
    const data = JSON.parse(e.postData.contents);
    if (data.action === 'create') return create_(data);
    if (data.action === 'submit') return submit_(data);
    throw userError_('알 수 없는 요청입니다.');
  });
}

function create_(data) {
  const apt = String(data.apt || '').replace(/[\u0000-\u001f\s]+/g, ' ').trim();
  const format = String(data.format || '');
  const email = String(data.email || '').trim();
  const pdfPassword = String(data.pdfPassword || '');
  if (!apt || apt.length > 40) throw userError_('관리소명을 확인해 주세요.');
  if (!/^[a-z]+-\d{1,3}$/.test(format)) throw userError_('준칙 지역과 연도를 확인해 주세요.');
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) throw userError_('이메일 주소를 확인해 주세요.');
  if (pdfPassword && !/^[A-Za-z0-9]{4,20}$/.test(pdfPassword)) throw userError_('PDF 비밀번호를 확인해 주세요.');
  requireQuota_();

  const props = PropertiesService.getScriptProperties();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let code;
  try {
    const today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd');
    const used = JSON.parse(props.getProperty('created') || '{}');
    const count = used.day === today ? used.count : 0;
    if (count >= MAX_CREATE_PER_DAY) throw userError_('오늘 만들 수 있는 수를 넘었습니다. 내일 다시 시도해 주세요.');
    do { code = newCode_(); } while (props.getProperty('page:' + code));
    props.setProperty('page:' + code, JSON.stringify({ apt: apt, format: format, email: email, pdfPassword: pdfPassword, created: today }));
    props.setProperty('created', JSON.stringify({ day: today, count: count + 1 }));
  } finally {
    lock.releaseLock();
  }

  try {
    MailApp.sendEmail({
      to: email,
      name: 'Apt Works',
      subject: '[Apt Works] ' + apt + ' 입주자명부 작성 페이지가 만들어졌습니다',
      body: apt + ' 입주자명부 작성 페이지 주소입니다.\n\n' + SITE_URL + 'r/?' + code +
        '\n\n입주민이 이 주소에서 작성을 마치면 입주자명부 PDF가 이 이메일로 도착합니다.' +
        '\n요청하신 적이 없다면 이 메일을 무시해 주세요.',
    });
  } catch (err) {
    props.deleteProperty('page:' + code); // 메일이 닿지 않는 주소로는 페이지를 남기지 않는다
    throw userError_('확인 메일을 보내지 못했습니다. 이메일 주소를 확인해 주세요.');
  }
  return { code: code };
}

function submit_(data) {
  const page = findPage_(data.code);
  const name = String(data.filename || '');
  const parts = NAME_PATTERN.exec(name);
  if (!parts) throw userError_('파일명 형식이 올바르지 않습니다.');
  const bytes = Utilities.base64Decode(String(data.pdf || ''));
  if (bytes.length === 0 || bytes.length > MAX_BYTES) throw userError_('파일 크기가 올바르지 않습니다.');
  if (String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) !== '%PDF') throw userError_('PDF 파일이 아닙니다.');
  requireQuota_();
  MailApp.sendEmail({
    to: page.email,
    name: 'Apt Works',
    subject: '[입주자명부] ' + page.apt + ' ' + parts[1] + ' ' + parts[2],
    body: page.apt + ' ' + parts[1] + ' ' + parts[2] + ' 입주자명부가 제출되었습니다. 첨부한 PDF를 확인해 주세요.' +
      '\n\n개인정보가 담긴 파일이니 다른 사람에게 전달하거나 공유되지 않도록 관리해 주세요.',
    attachments: [Utilities.newBlob(bytes, 'application/pdf', name)],
  });
  return {};
}

function findPage_(code) {
  code = String(code || '');
  const saved = CODE_PATTERN.test(code) && PropertiesService.getScriptProperties().getProperty('page:' + code);
  if (!saved) throw userError_('없는 주소입니다. 관리사무소에서 받은 주소를 다시 확인해 주세요.');
  return JSON.parse(saved);
}

function requireQuota_() {
  if (MailApp.getRemainingDailyQuota() < 1) throw userError_('오늘 보낼 수 있는 메일 수를 넘었습니다. 내일 다시 시도해 주세요.');
}

function newCode_() {
  // Utilities.getUuid 는 난수(v4)라 추측하기 어렵다. 16진수 두 자리씩 글자 하나로 바꾼다.
  const hex = Utilities.getUuid().replace(/-/g, '').slice(18); // 버전·변형 비트가 있는 앞부분은 쓰지 않는다
  let code = '';
  for (let i = 0; i < 7; i++) code += CODE_CHARS[parseInt(hex.substr(i * 2, 2), 16) % CODE_CHARS.length];
  return code;
}

function userError_(message) {
  const err = new Error(message);
  err.forUser = true;
  return err;
}

function respond_(work) {
  let out;
  try {
    out = Object.assign({ ok: true, version: VERSION }, work());
  } catch (err) {
    if (!err.forUser) console.error(err);
    out = { ok: false, version: VERSION, error: err.forUser ? err.message : '처리하는 중 문제가 생겼습니다. 잠시 뒤 다시 시도해 주세요.' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
