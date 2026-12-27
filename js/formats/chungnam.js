// 충청남도 공동주택관리규약 준칙 [별지 제1호 서식] 입주자명부(앞쪽) + [별지 제2호 서식] 동의서(뒤쪽)
import {
  page, title, headRow, family, famCols, pet, table, lines, ask, side, box, val, esc, sp, fmtDate, shortDate, isUser, ownerVal, signature,
} from './parts.js';

export const USER_TYPES = ['임차', '무상임차·사용', '전세', '전전세', '사택'];
const provided = [
  ['그 외 제공항목', '개인정보를 제공받는 자', '개인정보의 제공 목적'],
  ['연락처, 소유자 여부', '전자투표 업체', '입주자, 입주자등의 전자적 의사결정 등'],
  ['관리비 납부 정보', '소유자, 전기·수도공급자, 법무 법인 등', '관리비의 체납자에 대한 조치 등'],
  ['설비 정보', '수신료 징수 대행자, 홈네트워크 안전관리업체', '수신료 감면, 홈네트워크 안전관리 등'],
  ['영상정보, 차량정보, 반려동물 정보', '영상정보비식별화 업체, 보험사, 수사기관(특별사법경찰 포함)', '단지 내 사고 처리 및 불법 행위 확인 등'],
  ['민감(생체) 정보', '출입시스템 관리업체', '각 동 및 주민공동시설 출입 통제 등'],
];
const personal = `${lines(`
  【 수집하는 개인정보의 항목 】
  ○ 수집 항목 : 성명, 생년월일, 주소, 연락처, 영상정보, 생체정보, 관리비 납부 정보, 시설 정보 등
  【 개인정보 수집 목적 】
  ○ 비상 연락, 전자투표, 관리비등 청구, 공용부 사고 확인 및 분쟁 조정, 출입관리 등
  【 개인정보 보유 기간 】
  ○ 입주일부터 전출일(매도일)까지 (관리비등 각종 채권의 미청산 시는 청산 시까지 보유함)
  【 개인정보의 제3자 제공】
  ○ 공통 제공 항목 : 성명, 생년월일, 주소`)}
  <table class="rcpt rt"><tbody>${provided.map((r) => `<tr>${r.map((c) => `<td class="c">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>
  ${lines('○ 「개인정보보호법」 제18조제2항에 따라 범죄의 수사, 다른 법률의 특별한 규정, 급박한 생명·신체·재산의 이익을 위해 필요한 경우는 동의 여부에 관계없이 공공기관에 제공할 수 있다.')}`;
const location = lines(`
  【 수집하는 위치정보의 항목 】
  ○ 수집 항목 : 생체정보(지문·홍채·정맥 등) 및 비접촉식 통신(RFID 등)을 통한 공간 및 시간 정보
  【 개인정보 수집 목적 】
  ○ 단지·동·주민공동시설 출입을 위한 입주자등(이용자 포함) 식별 및 출입(사용) 허용
  【 개인정보 보유 기간 】
  ○ 입주일부터 전출일까지
  【 개인정보의 제3자 제공】
  ○ 제공 항목 : 알고리즘으로 암호화된 지문·홍채·정맥·안면·음성·필체 정보 등`);
const consent = [
  { title: '개인정보의 수집·이용·제공 동의서', question: '개인정보의 수집·이용·제3자 제공에 동의하십니까?', html: personal },
  { title: '민감정보', question: '민감정보의 수집·이용·제3자 제공에 동의하십니까?', html: '<p>위 동의서의 민감(생체) 정보에 대한 동의입니다.</p>' },
  { title: '위치정보의 수집·이용·제공 동의서', question: '위치정보의 수집·이용·제3자 제공에 동의하십니까?', html: location },
];

const sheets = (d, aptName) => {
  const user = isUser(d);
  const lease = user ? d.lease : null;
  const cars = Array.from({ length: 4 }, (_, i) => {
    const c = d.cars[i];
    const on = c && (c.no || c.type);
    const special = on ? [c.disabled && '장애인', c.ev && '전기'].filter(Boolean).join(', ') : '';
    return `<tr>${[on ? i + 1 : '', c?.type, c?.no, c?.tag, c?.owner, special].map((x) => `<td class="val c">${esc(x)}</td>`).join('')}</tr>`;
  }).join('');
  const pets = [['dog', '개'], ['cat', '고양이'], ['etc', '']].map(([k, name]) => [name, pet(d, k)]).filter(([, p]) => p);
  const petRows = Array.from({ length: Math.max(2, pets.length) }, (_, i) => {
    const [name, p] = pets[i] || [];
    return `<tr>${[name || p?.kind, name ? p?.kind : '', p?.count, p?.reg].map((x) => `<td class="val c">${esc(x)}</td>`).join('')}</tr>`;
  }).join('');
  const petCount = Math.max(2, pets.length);
  const f = d.facilities || {};
  const front = page(aptName, `${title('입 주 자 명 부', ' gray')}
    ${table([72, 120, 0, 120, 190], `<tr><td rowspan="3" class="lbl">세 대 주</td>${headRow('동 - 호', `${esc(d.dong)}동 ${esc(d.ho)}호`, '입 주 일', fmtDate(d.moveIn)).slice(4)}
      ${headRow('성 명', esc(d.name), '생년월일', fmtDate(d.birth))}${headRow('연 락 처', esc(d.phone1), '긴급 연락처', esc(d.phone2))}`)}
    ${family(d, { cols: [famCols.relation, famCols.name, famCols.birth, famCols.note], rows: 4 }).replace('width:50px', 'width:72px')}
    ${table([72, 120, 0], `<tr><td rowspan="3" class="side">${side('입주현황')}</td><td colspan="2" class="ln">${box(!user && d.kind)}입주자<br>${box(user)}사용자 (${USER_TYPES.map((t) => `${box(user && d.userType === t)}${t}`).join(sp(2))})<br><span class="small">※ 사용자는 소유자의 동의하에 아래 사항을 기재한다.</span></td></tr>
      <tr><td class="lbl">계약 기간</td><td class="c">${val(fmtDate(lease?.from))}${sp(4)}~${sp(4)}${val(fmtDate(lease?.to))}</td></tr>
      <tr><td class="lbl">소 유 자<br>(또는 사택)</td><td class="ln">성명(사명): ${ownerVal(d, 'name')}${sp(10)}(대표자: ${ownerVal(d, 'rep')}${sp(4)})<br>주 소: ${ownerVal(d, 'address')}<br>연락처: ${ownerVal(d, 'phone')}${sp(12)}사택 관리자 성명: ${ownerVal(d, 'manager')}</td></tr>`)}
    ${table([72, 44, 0, 130, 125, 125, 95], `<tr><td rowspan="5" class="side">${side('차량정보')}</td><td class="lbl">순서</td><td class="lbl">차종</td><td class="lbl">차량번호</td><td class="lbl">비표번호<br><span class="tiny">(주차등록 스티커 발부 시)</span></td><td class="lbl">차주<br><span class="tiny">(법인차량은 법인명)</span></td><td class="lbl">장애인/전기</td></tr>${cars}`)}
    ${table([72, 0, 160, 100, 220], `<tr><td rowspan="${petCount + 2}" class="side">${side('반려동물')}</td><td colspan="4">반려동물 ${box(d.pets === 'no')}없음${sp(2)}${box(d.pets === 'yes')}있음(${box(d.pets === 'yes' && d.petAgree)}규약 제53조제1항제4호에 따른 동의서 제출)</td></tr>
      <tr><td class="lbl">종</td><td class="lbl">품종</td><td class="lbl">개체수</td><td class="lbl">동물등록번호<br><span class="tiny">(동물등록법에 따른 반려견 등록 시)</span></td></tr>${petRows}`)}
    ${table([72, 0], `<tr><td class="lbl">설 비</td><td class="c">${box(f.tv)}방송수상기,${sp(2)}${box(f.alarm)}단독경보형감지기,${sp(2)}${box(f.camera)}세대 내 영상정보 송출 장치</td></tr>
      <tr><td class="lbl">기타<br>사항</td><td class="val">${esc(d.note)}</td></tr>`)}`);
  const line = (i) => `<p class="askline">${ask(consent[i].question, d.consent[i])}</p>`;
  const back = page(aptName, `<div class="form-title">개인정보의 수집·이용·제공 동의서 (안)</div><div class="consent-sheet">${personal}${line(0)}${line(1)}</div>
    <div class="form-title next">위치정보의 수집·이용·제공 동의서 (안)</div><div class="consent-sheet">${location}${line(2)}</div>
    <p class="after big">동의일: ${val(shortDate(d.date))}${sp(6)}본인: ${val(d.name)} ${signature(d.signature).replace('(서명)', '서명')}${sp(4)}(미성년자인 경우) 보호자:${sp(14)}서명</p>`, { cls: 'agreement' });
  return [front, back];
};

export default {
  region: '충청남도',
  versions: [{
    id: 'chungnam-17', year: 2026, revision: '제17차', date: '2026-05-28',
    intro: '2026 충청남도 공동주택관리규약 준칙(제17차)의 [별지 제1호 서식] 입주자명부와 [별지 제2호 서식] 개인정보·위치정보 동의서를 함께 작성합니다.',
    familyLabel: '가족사항',
    labels: {
      phone1: '연락처', phone2: '긴급 연락처', kindOwner: '입주자', kindOwnerNote: '소유자 또는 소유자를 대리하는 배우자·직계존비속', kindUserNote: '임차, 전세, 사택 등',
      petCount: '개체수', ownerName: '소유자 성명(사택이면 회사 이름)', ownerPhone: '소유자 연락처',
      sigGuide: '본인은 위의 개인정보, 민감정보, 위치정보에 대한 동의 내용을 읽고 명확히 이해하였습니다. 아래 칸에 세대주 본인이 서명해 주세요.',
    },
    fields: { familyBirth: 'date', familyNote: true, carDetail: true, carEv: true, pets: true, petKind: true, petReg: true, userDetail: true, facilities: true, note: true },
    cars: 4,
    userTypes: USER_TYPES,
    consentTitle: '개인정보·위치정보의 수집·이용·제공 동의서',
    consent,
    sheets,
  }],
};
