// apps-script/Code.gs 를 Node 에서 실행하기 위한 가짜 Google 서비스
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import vm from 'node:vm';

export function loadServer({ quota = 100, sendEmail } = {}) {
  const store = new Map();
  const mails = [];
  const ctx = vm.createContext({
    console,
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ setMimeType: () => t }) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: (k) => store.get(k) ?? null, setProperty: (k, v) => store.set(k, v), deleteProperty: (k) => store.delete(k),
    }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    MailApp: { getRemainingDailyQuota: () => quota - mails.length, sendEmail: sendEmail || ((m) => mails.push(m)) },
    Utilities: {
      getUuid: randomUUID, formatDate: (d) => d.toISOString().slice(0, 10).replace(/-/g, ''),
      base64Decode: (s) => [...Buffer.from(s, 'base64')], newBlob: (bytes, type, name) => ({ bytes, type, name }),
    },
  });
  vm.runInContext(readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8'), ctx);
  return {
    store, mails,
    get: (code) => JSON.parse(ctx.doGet({ parameter: { code } })),
    post: (body) => JSON.parse(ctx.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } })),
  };
}
