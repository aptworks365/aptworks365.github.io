// 여러 지역 서식이 함께 쓰는 표 조각. 문구와 칸 구성은 지역 파일에서 정한다.
import { esc, sp, box, val, side, fmtDate, dateLine, signature } from './common.js';

export const table = (widths, body, joined = true) => `<table class="outer${joined ? ' joined' : ''}"><colgroup>${widths.map((w) => `<col${w ? ` style="width:${w}px"` : ''}>`).join('')}</colgroup>${body}</table>`;


// 준칙 문구를 줄 단위로 옮긴다. '-'로 시작하면 한 단계, '·'로 시작하면 두 단계 들여 쓴다.
export const lines = (text) => text.trim().split('\n').map((line) => {
  const t = line.trim();
  const cls = t.startsWith('- ') ? ' class="ind"' : t.startsWith('· ') ? ' class="ind2"' : '';
  return `<p${cls}>${t}</p>`;
}).join('');

export const page = (aptName, body, { foot = '관리사무소', cls = '' } = {}) => `<div class="sheet region ${cls}">${body}
  <div class="foot strong">${esc(aptName)} ${foot}</div></div>`;
export const title = (text, cls = '') => table([0], `<tr><td class="big-title${cls}">${text}</td></tr>`, false);

export const isUser = (d) => d.kind === 'user';
export const ownerVal = (d, key) => val(isUser(d) ? d.owner[key] : '');
export const shortDate = (d) => `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;

/* 세대주 */
const HEAD = [50, 110, 0, 120, 210];
export const headRow = (a, b, c, e) => `<tr><td class="lbl">${a}</td><td class="val">${b}</td><td class="lbl">${c}</td><td class="val">${e}</td></tr>`;
const carText = (car, typeLabel, ev) => `${val(car?.no)}${car?.no || car?.type ? sp(2) : ''}(${typeLabel} : ${val(car?.type)}${car?.type ? '' : sp(24)})${ev ? ` (전기차${box(car?.ev)})` : ''}`;

// 동-호·입주일, 성명·생년월일, 전화 두 칸, 차량번호. phones 는 [왼쪽 이름, 값, 오른쪽 이름, 값]
export function head(d, { phones, cars = 2, ev = false }) {
  const carRows = Array.from({ length: cars }, (_, i) => `<tr>${i ? '' : `<td rowspan="${cars}" class="lbl">차량번호</td>`}<td colspan="3" class="c">${cars > 2 ? `${i + 1}. ` : ''}${carText(d.cars[i], '차종', ev)}</td></tr>`).join('');
  return table(HEAD, `<tr><td rowspan="${3 + cars}" class="side">${side('세대주')}</td>${headRow('동 - 호', `${esc(d.dong)}동 ${esc(d.ho)}호`, '입 주 일', fmtDate(d.moveIn)).slice(4)}
    ${headRow('성 명', esc(d.name), '생년월일', fmtDate(d.birth))}
    ${headRow(phones[0], esc(phones[1]), phones[2], esc(phones[3]))}
    ${carRows}`);
}
export const landline = (d) => ['연락처', d.phone2, '휴대폰', d.phone1];
export const twoPhones = (d) => ['연락처 1', d.phone1, '연락처 2', d.phone2];

// 한 줄에 한 항목씩 적는 세대주 칸(충북·경북·제주)
export function headList(d, { hanja = false, work = false, moveInLast = true }) {
  const cars = d.cars.map((c) => c.no).filter(Boolean).join(', ');
  const rows = [
    ['동 - 호', `${val(d.dong)}동${sp(4)}${val(d.ho)}호`],
    ['성 명', hanja ? `한글 : ${val(d.name)}${sp(12)}한문 : ${val(d.nameHanja)}` : val(d.name)],
    ['생년월일', val(fmtDate(d.birth))],
    ['전화번호', `${val(d.phone2)}${sp(d.phone2 ? 6 : 24)}(휴대전화 : ${val(d.phone1)})`],
    ['차량번호', val(cars)],
    ['입 주 일', val(fmtDate(d.moveIn))],
    ...(work ? [['근 무 처', `직장명 : ${val(d.work?.name)}${sp(d.work?.name ? 8 : 28)}전화번호 : ${val(d.work?.phone)}`]] : []),
  ];
  return table([50, 110, 0], rows.map(([k, v], i) => `<tr>${i ? '' : `<td rowspan="${rows.length}" class="side">${side('세대주')}</td>`}<td class="lbl">${k}</td><td>${v}</td></tr>`).join(''));
}

/* 가족사항. cols 는 [제목, 너비, 값을 꺼내는 함수], perRow 는 한 줄에 적는 사람 수 */
const REL = '세대주와의<br>관 계';
export const famCols = {
  relation: [REL, 110, (f) => esc(f.relation)],
  name: ['성 명', 0, (f) => esc(f.name)],
  birth: ['생년월일', 130, (f) => fmtDate(f.birth)],
  phone: ['연 락 처', 170, (f) => esc(f.phone)],
  note: ['비 고', 170, (f) => esc(f.note)],
};
export function family(d, { cols, rows, perRow = 1, label = '가족사항' }) {
  const n = Math.max(rows, Math.ceil(d.family.length / perRow));
  const all = Array.from({ length: perRow }, () => cols).flat();
  const body = Array.from({ length: n }, (_, r) => `<tr>${Array.from({ length: perRow }, (__, k) => {
    const f = d.family[r * perRow + k];
    return cols.map(([, , get]) => `<td class="val c">${f ? get(f) : ''}</td>`).join('');
  }).join('')}</tr>`).join('');
  return table([50, ...all.map((c) => c[1])], `<tr><td rowspan="${n + 1}" class="side">${side(label)}</td>${all.map((c) => `<td class="lbl">${c[0]}</td>`).join('')}</tr>${body}`);
}

/* 입주현황 */
export const kind2 = (d, users, gap = sp(3)) => `${box(d.kind === 'owner')}소유자(소유자의 배우자나 직계존비속 포함)${gap}${box(isUser(d))}사용자(${users})`;
export const kind3 = (d, gaps = [sp(3), '<br>']) => `${box(d.kind === 'owner')}소유자${gaps[0]}${box(d.kind === 'family')}소유자의 배우자나 직계존비속${gaps[1]}${box(isUser(d))}사용자(전세권자 또는 임차권자 등)`;
export const ownerInfo = (d, note, tel = '전 화') => `◦ 소유자 성명 : ${ownerVal(d, 'name')}<br>◦ 주 소 : ${ownerVal(d, 'address')}<br>◦ ${tel} : ${ownerVal(d, 'phone')}${note ? `<br><span class="small">${note}</span>` : ''}`;
export const OWNER_CONSENT = '※ 소유자의 인적사항 기재 시 사용자는 소유자의 동의를 받아야 한다.';
export const OWNER_AGREED = '※ 소유자가 입주자명부에 정보제공을 동의한 경우 기재';

export const status = (kindHtml, ownerHtml) => table([50, 0], `<tr><td rowspan="2" class="side">${side('입주현황')}</td><td>${kindHtml}</td></tr><tr><td class="ln">${ownerHtml}</td></tr>`);
// 왼쪽에 '사용자 기재' 칸이 있는 모양. kindLabel 을 주면 윗줄에도 이름 칸을 둔다.
export const statusLabeled = (kindHtml, ownerHtml, kindLabel) => table([50, 110, 0], `<tr><td rowspan="2" class="side">${side('입주현황')}</td>${kindLabel ? `<td class="lbl">${kindLabel}</td><td class="ln">` : '<td colspan="2" class="ln">'}${kindHtml}</td></tr>
  <tr><td class="lbl">사용자 기재</td><td class="ln">${ownerHtml}</td></tr>`);

/* 반려동물: 사육 여부와 품종·마리수 */
export const pet = (d, key) => (d.pets === 'yes' && d.petInfo[key].on ? d.petInfo[key] : null);

export function petTable(d) {
  const line = (key, name, what) => `${box(pet(d, key))}${name} : ${what}( ${val(pet(d, key)?.kind)}${sp(2)}), 마리수( ${val(pet(d, key)?.count)}${sp(2)})`;
  return table([50, 75, 75, 0], `<tr><td rowspan="2" class="side">반려<br>동물</td><td colspan="2" class="lbl">사육 여부</td><td class="lbl">종류 등 사육정보</td></tr>
    <tr><td class="lbl">${box(d.pets === 'yes')}예</td><td class="lbl">${box(d.pets === 'no')}아니오</td><td class="ln">${line('dog', '개', '품종')}<br>${line('cat', '고양이', '품종')}<br>${line('etc', '기타', '종류')}</td></tr>`);
}

/* 동의 */
export const ask = (question, answer, no = '동의하지 않음') => `<span class="ask-q">${question}</span><span class="ask-boxes">${box(answer === 'yes')}동의함${sp(4)}${box(answer === 'no')}${no}</span>`;
export const consentRows = (d, consent) => consent.map((c, i) => `<tr><td class="terms">${c.html}</td></tr><tr><td class="ask">${ask(c.question, d.consent[i])}</td></tr>`).join('');
export const signer = (d) => `동의자${sp(3)}${val(d.name)}${sp(3)}${signature(d.signature)}`;
export const right = (html) => `<div class="right">${html}</div>`;
export const center = (html) => `<div class="center">${html}</div>`;
export { esc, sp, box, val, side, fmtDate, dateLine, signature };

// 서명이 곧 동의인 서식의 끝부분. 동의하지 않으면 동의자 칸을 비워 둔다.
export function signToAgree(d, { dateFirst, statement, manager }) {
  const yes = d.consent[0] === 'yes';
  const date = yes ? shortDate(d.date) : `20${sp(3)}.${sp(3)}.${sp(3)}.`;
  return `${dateFirst ? center(dateLine(d.date)) : ''}<p class="stmt">${statement}</p>
    ${right(`${date}${sp(8)}동의자${sp(3)}${val(yes ? d.name : '')}${sp(3)}${signature(yes ? d.signature : null)}`)}
    ${right(`${manager}${sp(20)}(서명)`)}`;
}
export const AGREE_STATEMENT = '※ 개인정보취급 및 개인정보의 수집·이용·제공 등의 내용에 대하여 동의합니다.';
export const AGREE_QUESTION = '개인정보취급 및 개인정보의 수집·이용·제공 등의 내용에 대하여 동의하십니까?';

/* 인천·광주·전남이 함께 쓰는 한 장 서식. 제공받는 자와 근거 조문 등 문구만 다르다. */
export const nationalTerms = ({ recipients, article = '제98조제1항', extra = '' }) => lines(`
  1. 개인정보 수집·이용의 목적 : 공동주택관리법령 및 관리규약, 공동주택 관리에 관계된 법령에 따른 관리주체의 업무수행 및 비상시 연락
  2. 개인정보 이용 항목 : 동호수, 성명, 생년월일, 주소, 연락처, 차량번호, 영상정보, 텔레비전수상기 보유 여부 등
  3. 개인정보의 처리 및 보유기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한 날까지
  4. 개인정보의 제3자 제공
  - 제공 받는 자 : ${recipients}
  - 제공 받는 자의 이용목적
  · 관리비등의 체납자에 대한 조치, 공동주택관리법령 및 규약 위반자에 대한 조치, 공동주택 관련 시스템에서의 입주자등 관리, 온라인투표 관련 공지 및 투표 실시 등
  · 영상정보의 경우 공동주택관리법 시행규칙 제8조제3항 각 호에 정한 경우에만 제공
  · 주민등록번호는 개인정보 보호법 제24조의2제1항제1호에 따라 공동주택관리법 시행령 ${article} 각 호에 정한 사항만 제공
  5. 비동의시 불이익 : 개인정보의 취급·수집·이용 제공 등에 동의하지 않을 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치를 받지 못하는 등 피해를 받을 수 있습니다.${extra && `\n${extra}`}`);
export const LAW = '개인정보 보호법 제15조, 제17조, 제23조, 제24조, 제24조의2';

export const nationalSheet = (consent, { heading = '입 주 자 명 부', users = '전세, 월세, 사택 등' } = {}) => (d, aptName) => [page(aptName, `${title(heading)}
  ${head(d, { phones: landline(d) })}
  ${family(d, { cols: [famCols.relation, famCols.name, famCols.birth, famCols.phone], rows: 3 })}
  ${status(kind2(d, users), ownerInfo(d, OWNER_CONSENT))}
  ${table([0], `<tr><td class="terms"><p>※ ${consent[0].title}</p>${consent[0].html}
    ${signToAgree(d, { dateFirst: true, statement: AGREE_STATEMENT, manager: '개인정보 취급자 : 관리사무소장' })}</td></tr>`)}`)];

/* 작성 화면에서 쓰는 칸 이름 */
export const LANDLINE = { phone1: '휴대폰', phone2: '연락처' };
export const KIND3 = { kindOwnerNote: '', kindUserNote: '전세권자 또는 임차권자 등' };
