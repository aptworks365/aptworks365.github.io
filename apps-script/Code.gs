/**
 * Apt Works 서버 (Google Apps Script 웹 앱)
 *
 * - GET  ?code=코드       작성 페이지 정보(아파트명·서식·PDF 비밀번호)
 * - POST action=create    작성 페이지를 저장하고 간략 주소 코드를 발급, 관리소에 확인 메일 발송
 * - POST action=submit    입주민이 만든 PDF를 해당 관리소 이메일로 발송 (서버에 남기지 않음)
 *
 * 주소 목록은 이 계정의 Google 시트 'Apt Works 간략주소 목록'에 한 줄에 하나씩 저장한다.
 * 수신 이메일은 어떤 응답으로도 내려주지 않고, 입주민이 쓴 내용은 어디에도 저장하지 않는다.
 * 처음 한 번 편집기에서 setup 을 실행해 권한을 허용하고 시트를 만든다.
 * 설정 방법은 apps-script/README.md 를 본다.
 */

// 배포된 코드가 어느 것인지 밖에서 확인하는 값. 모든 응답에 담긴다. 이 파일을 고칠 때마다 올린다.
const VERSION = 5;

// 사이트 주소. 확인 메일의 링크에 쓰인다. 끝에 / 를 붙인다.
const SITE_URL = 'https://aptworks365.github.io/';

const MAX_BYTES = 10 * 1024 * 1024; // PDF 최대 크기 10 MB
const MAX_CREATE_PER_DAY = 500;     // 하루에 만들 수 있는 작성 페이지 수(낯선 주소로 메일을 보내는 악용 방지)

const CODE_CHARS = 'abcdefghjkmnpqrstuvwxyz23456789'; // 헷갈리는 0 o 1 l i 제외
const CODE_PATTERN = /^[a-z0-9]{7}$/;
const FORMAT_PATTERN = /^[a-z][a-z0-9-]{2,29}$/; // js/formats 의 id
const PASSWORD_PATTERN = /^[A-Za-z0-9]{4,20}$/;
// 시트가 수식으로 읽을 수 있는 글자로는 시작하지 못한다.
const EMAIL_PATTERN = /^[^\s@,;<>"=+\-'][^\s@,;<>"]*@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;
// 작성일(yymmdd)_동_호_입주자명_작성시간(hhmmss).pdf  예) 261216_101동_1203호_홍길동_142530.pdf
const NAME_PATTERN = /^\d{6}_(\d{1,5}동)_(\d{1,5}호)_[^\\/:*?"<>|_\s]{1,20}_\d{6}\.pdf$/;

const BOOK_NAME = 'Apt Works 간략주소 목록';
const SHEET_NAME = '간략주소';
const COLUMNS = ['코드', '아파트명', '준칙', '받을 이메일', 'PDF 비밀번호', '만든 날짜'];

// 편집기에서 한 번 실행한다. 여러 번 실행해도 시트는 하나이고, 이미 옮긴 주소는 다시 옮기지 않는다.
function setup() {
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  const sheet = sheet_();
  const left = withLock_(function () { return moveOldPages_(sheet); });
  if (left) throw new Error('옮기지 못한 주소가 ' + left + '개 있습니다. 이 화면을 그대로 알려 주세요.');
  console.log('준비가 끝났습니다. 시트에 있는 주소: ' + Math.max(sheet.getLastRow() - 1, 0) + '개\n' + sheet.getParent().getUrl());
}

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
  if (/^[=+\-@']/.test(apt)) throw userError_('관리소명은 글자나 숫자로 시작해 주세요.');
  if (!FORMAT_PATTERN.test(format)) throw userError_('준칙 지역과 연도를 확인해 주세요.');
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) throw userError_('이메일 주소를 확인해 주세요.');
  if (pdfPassword && !PASSWORD_PATTERN.test(pdfPassword)) throw userError_('PDF 비밀번호를 확인해 주세요.');
  requireQuota_();

  const props = PropertiesService.getScriptProperties();
  const sheet = sheet_();
  const code = withLock_(function () {
    const now = new Date();
    const today = Utilities.formatDate(now, 'Asia/Seoul', 'yyyyMMdd');
    const used = JSON.parse(props.getProperty('created') || '{}');
    const count = used.day === today ? used.count : 0;
    if (count >= MAX_CREATE_PER_DAY) throw userError_('오늘 만들 수 있는 수를 넘었습니다. 내일 다시 시도해 주세요.');
    let fresh;
    do { fresh = newCode_(); } while (findRow_(sheet, fresh) || props.getProperty('page:' + fresh));
    addRow_(sheet, [fresh, apt, format, email, pdfPassword, Utilities.formatDate(now, 'Asia/Seoul', 'yyyy-MM-dd')]);
    props.setProperty('created', JSON.stringify({ day: today, count: count + 1 }));
    return fresh;
  });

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
    withLock_(function () { deleteRow_(sheet, code); }); // 메일이 닿지 않는 주소로는 페이지를 남기지 않는다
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
  const missing = userError_('없는 주소입니다. 관리사무소에서 받은 주소를 다시 확인해 주세요.');
  if (!CODE_PATTERN.test(code)) throw missing;
  const sheet = sheet_();
  let row = findRow_(sheet, code);
  if (!row && PropertiesService.getScriptProperties().getProperty('page:' + code)) {
    // setup 을 실행한 뒤 새 버전을 배포하기 전에 옛 코드로 만든 주소
    withLock_(function () { moveOldPages_(sheet); });
    row = findRow_(sheet, code);
  }
  if (!row) throw missing;
  // 시트는 사람이 고칠 수 있으므로 쓰기 전에 다시 확인한다. 준칙과 이메일이 틀리면 작성을 시작하기 전에 알린다.
  const v = readRow_(sheet, row);
  const page = { apt: v[1], format: v[2], email: v[3], pdfPassword: v[4] };
  if (!page.apt || !FORMAT_PATTERN.test(page.format) || !EMAIL_PATTERN.test(page.email) ||
      (page.pdfPassword && !PASSWORD_PATTERN.test(page.pdfPassword))) {
    throw userError_('이 주소의 설정이 올바르지 않습니다. 관리사무소에 알려 주세요.');
  }
  return page;
}

// ===== Google 시트 =====
// 시트는 파일 ID로 연다. 이름을 바꾸거나 다른 폴더로 옮겨도 된다.
function sheet_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('sheet') || withLock_(function () {
    return props.getProperty('sheet') || createBook_(props); // 기다리는 동안 다른 요청이 만들었을 수 있다
  });
  const book = SpreadsheetApp.openById(id);
  return book.getSheetByName(SHEET_NAME) || book.getSheets()[0];
}

function createBook_(props) {
  const book = SpreadsheetApp.create(BOOK_NAME, 100, COLUMNS.length);
  const sheet = book.getSheets()[0].setName(SHEET_NAME);
  // 0으로 시작하는 비밀번호나 코드가 숫자로 바뀌지 않도록 모두 '일반 텍스트'로 둔다.
  sheet.getRange(1, 1, sheet.getMaxRows(), COLUMNS.length).setNumberFormat('@');
  sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  SpreadsheetApp.flush();
  props.setProperty('sheet', book.getId());
  return book.getId();
}

function findRow_(sheet, code) {
  const cell = sheet.getRange(1, 1, sheet.getMaxRows(), 1).createTextFinder(code).matchEntireCell(true).findNext();
  return cell ? cell.getRow() : 0;
}

function readRow_(sheet, row) {
  return sheet.getRange(row, 1, 1, COLUMNS.length).getDisplayValues()[0].map(function (v) { return v.trim(); });
}

// 잠금 안에서만 부른다. 적은 뒤 다시 읽어, 시트가 값을 바꾸었으면 줄을 지우고 실패로 끝낸다.
function addRow_(sheet, values) {
  const row = sheet.getLastRow() + 1;
  if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 100);
  sheet.getRange(row, 1, 1, COLUMNS.length).setNumberFormat('@').setValues([values]);
  SpreadsheetApp.flush();
  if (readRow_(sheet, row).join('\n') !== values.join('\n')) {
    sheet.deleteRow(row);
    throw new Error('시트에 적은 값이 달라졌습니다: ' + values[0]);
  }
}

function deleteRow_(sheet, code) {
  const row = findRow_(sheet, code);
  if (row) sheet.deleteRow(row);
}

// 예전에 스크립트 속성 'page:코드' 에 저장한 주소를 시트로 옮긴다. 잠금 안에서만 부른다.
// 원래 속성은 지우지 않고, 옮긴 코드를 'moved' 에 적어 둔다. 그래야 시트에서 지운 줄이 되살아나지 않는다.
function moveOldPages_(sheet) {
  const props = PropertiesService.getScriptProperties();
  const all = props.getProperties();
  const moved = JSON.parse(all.moved || '[]');
  let left = 0;
  Object.keys(all).forEach(function (key) {
    const code = key.slice(5);
    if (key.indexOf('page:') !== 0 || moved.indexOf(code) >= 0) return;
    try {
      const p = JSON.parse(all[key]);
      const day = String(p.created || '').replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3');
      if (!findRow_(sheet, code)) addRow_(sheet, [code, p.apt, p.format, p.email, p.pdfPassword || '', day]);
      moved.push(code);
      props.setProperty('moved', JSON.stringify(moved));
    } catch (err) {
      console.error(code, err);
      left++;
    }
  });
  return left;
}

function withLock_(work) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    return work();
  } finally {
    SpreadsheetApp.flush();
    lock.releaseLock();
  }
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
