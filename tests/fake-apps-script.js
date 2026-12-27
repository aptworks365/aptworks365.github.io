// apps-script/Code.gs 를 Node 에서 실행하기 위한 가짜 Google 서비스
import { readFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import vm from 'node:vm';

// 시트는 실제처럼, '일반 텍스트'(@)가 아닌 칸에 적은 숫자 모양 값의 앞자리 0을 없애고 = 로 시작하는 값은 수식으로 본다.
function fakeSheets() {
  const books = new Map();
  const convert = (v, format) => {
    const s = String(v);
    if (s.startsWith('=')) return '#ERROR!';
    return format !== '@' && /^\d+$/.test(s) ? String(Number(s)) : s;
  };
  function newSheet(rowCount, cols) {
    const blank = () => Array.from({ length: cols }, () => ({ value: '', format: '' }));
    const rows = Array.from({ length: rowCount }, blank);
    const sheet = {
      rows, name: 'Sheet1',
      setName(n) { sheet.name = n; return sheet; },
      setFrozenRows() {},
      setColumnWidth: () => sheet,
      getParent: () => ({ getUrl: () => 'https://docs.google.com/spreadsheets/d/fake' }),
      getMaxRows: () => rows.length,
      getLastRow: () => rows.findLastIndex((r) => r.some((c) => c.value !== '')) + 1,
      insertRowsAfter(at, n) { rows.splice(at, 0, ...Array.from({ length: n }, blank)); },
      deleteRow(n) { rows.splice(n - 1, 1); },
      getRange(row, col, h, w) {
        if (row < 1 || row + h - 1 > rows.length || col + w - 1 > cols) throw new Error('범위를 벗어났습니다');
        const cells = rows.slice(row - 1, row - 1 + h).map((r) => r.slice(col - 1, col - 1 + w));
        const range = {
          setNumberFormat(f) { cells.flat().forEach((c) => { c.format = f; }); return range; },
          setFontWeight: () => range,
          setDataValidation: () => range,
          setValues(vs) { cells.forEach((r, i) => r.forEach((c, j) => { c.value = convert(vs[i][j], c.format); })); return range; },
          getDisplayValues: () => cells.map((r) => r.map((c) => c.value)),
          createTextFinder: (text) => ({ matchEntireCell: () => ({ findNext: () => {
            const i = cells.findIndex((r) => r.some((c) => c.value.toLowerCase() === text.toLowerCase()));
            return i < 0 ? null : { getRow: () => row + i };
          } }) }),
        };
        return range;
      },
    };
    return sheet;
  }
  return {
    books,
    flush() {},
    newDataValidation: () => ({ requireValueInList: () => ({ build: () => ({}) }) }),
    create(name, rowCount, cols) {
      const sheet = newSheet(rowCount, cols), id = `book${books.size + 1}`;
      const book = { name, sheet, getId: () => id, getUrl: () => `https://docs.google.com/spreadsheets/d/${id}`, getSheets: () => [sheet], getSheetByName: (n) => (n === sheet.name ? sheet : null) };
      books.set(id, book);
      return book;
    },
    openById(id) { if (!books.has(id)) throw new Error('파일이 없습니다'); return books.get(id); },
  };
}

export function loadServer({ quota = 100, sendEmail, props = {}, onLock = () => {}, fetch = () => { throw new Error('연결 안 됨'); } } = {}) {
  const store = new Map(Object.entries(props));
  const sheets = fakeSheets();
  const mails = [];
  const cache = new Map();
  const ctx = vm.createContext({
    console: { ...console, log() {}, error() {} },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ setMimeType: () => t }) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: (k) => store.get(k) ?? null, setProperty: (k, v) => store.set(k, v), deleteProperty: (k) => store.delete(k),
      getProperties: () => Object.fromEntries(store),
    }) },
    LockService: { getScriptLock: () => ({ waitLock() { onLock(store, sheets); }, releaseLock() {} }) },
    ScriptApp: { AuthMode: { FULL: 'full' }, requireAllScopes() {} },
    SpreadsheetApp: sheets,
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) ?? null, put: (k, v) => cache.set(k, v) }) },
    UrlFetchApp: { fetch: (url, options) => {
      const { status = 200, body } = fetch(url, options);
      return { getResponseCode: () => status, getContentText: () => (typeof body === 'string' ? body : JSON.stringify(body)) };
    } },
    MailApp: { getRemainingDailyQuota: () => quota - mails.length, sendEmail: sendEmail || ((m) => mails.push(m)) },
    Utilities: {
      getUuid: randomUUID, formatDate: (d, zone, f) => (f === 'yyyy-MM-dd' ? d.toISOString().slice(0, 10) : d.toISOString().slice(0, 10).replace(/-/g, '')),
      base64Decode: (s) => [...Buffer.from(s, 'base64')], newBlob: (bytes, type, name) => ({ bytes, type, name }),
      base64Encode: (v) => Buffer.from(v).toString('base64'),
      computeDigest: (algorithm, text) => [...createHash('sha256').update(text).digest()].map((b) => (b > 127 ? b - 256 : b)),
      DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
    },
  });
  vm.runInContext(readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8'), ctx);
  return {
    store, mails, books: sheets.books,
    rows: () => [...sheets.books.values()][0].sheet.rows.map((r) => r.map((c) => c.value)).filter((r) => r.some(Boolean)),
    sheet: () => [...sheets.books.values()][0].sheet,
    setup: () => ctx.setup(),
    testSmtp: () => ctx.testSmtp(),
    settings: () => [...sheets.books.values()].find((b) => b.name === 'Apt Works 메일 설정').sheet,
    get: (code) => JSON.parse(ctx.doGet({ parameter: { code } })),
    post: (body) => JSON.parse(ctx.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } })),
  };
}
