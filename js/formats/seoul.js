// 서울특별시 공동주택관리규약 준칙 [별지 제1호서식] 입주자 명부
// 문구와 표 구성은 각 차수 준칙 전문에서 옮겼다. 출처와 원문과 다른 점은 docs/FORMATS.md 참고.
import { esc, sp, box, val, side, fmtDate, signature } from './common.js';

const cols = '<colgroup><col style="width:62px"><col style="width:110px"><col><col style="width:120px"><col style="width:200px"></colgroup>';
const today = (d) => `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
const footer = (aptName) => `<div class="foot strong" style="text-align:center;font-size:15px;margin-top:10px">${esc(aptName)} 관리사무소</div>`;

function carLine({ no, type }, typeLabel) {
  return `${val(no)}${no || type ? sp(2) : ''}(${typeLabel} : ${val(type)}${type ? '' : sp(24)})`;
}

function headAndFamily(d, { carLabel, carTypeLabel, familyRows }) {
  const family = d.family.slice();
  while (family.length < familyRows) family.push({ relation: '', name: '', birth: '', phone: '' });
  const rows = family.map((f) => `<tr><td class="val c">${esc(f.relation)}</td><td class="val c">${esc(f.name)}</td>
    <td class="val c">${esc(fmtDate(f.birth))}</td><td class="val c">${esc(f.phone)}</td></tr>`).join('');
  return `<tr><td rowspan="5" class="side">${side('세대주')}</td>
      <td class="lbl">동 - 호</td><td class="val">${esc(d.dong)}동 ${esc(d.ho)}호</td><td class="lbl">입 주 일</td><td class="val">${fmtDate(d.moveIn)}</td></tr>
    <tr><td class="lbl">성 명</td><td class="val">${esc(d.name)}</td><td class="lbl">생년월일</td><td class="val">${fmtDate(d.birth)}</td></tr>
    <tr><td class="lbl">연 락 처</td><td class="val">${esc(d.phone2)}</td><td class="lbl">휴대전화</td><td class="val">${esc(d.phone1)}</td></tr>
    <tr><td rowspan="2" class="lbl">${carLabel}</td><td colspan="3" class="c">${carLine(d.cars[0], carTypeLabel)}</td></tr>
    <tr><td colspan="3" class="c">${carLine(d.cars[1], carTypeLabel)}</td></tr>
    <tr><td rowspan="${family.length + 1}" class="side">${side('가족사항')}</td>
      <td class="lbl">세대주와의<br>관 계</td><td class="lbl">성 명</td><td class="lbl">생년월일</td><td class="lbl">연 락 처</td></tr>
    ${rows}`;
}

const ownerValue = (d, key) => val(d.kind === 'user' ? d.owner[key] : '');

/* ------------------------------------------------------------------ *
 * 제18차(2024. 7. 31.) · 제19차(2026. 3. 31.) — 전면 명부, 후면 동의
 * 두 차수의 별지 제1호서식은 내용이 같다.
 * ------------------------------------------------------------------ */
const RESIDENT_NUMBER = '주민등록번호는 「개인정보 보호법」 제24조의2제1항제1호에 따라 「공동주택관리법 시행령」 제98조제1항 각 호에 정한 사항만 제공';
const collectTable = `<table class="rcpt rt"><tbody>
  <tr><td class="c">개인정보 항목</td><td class="c">수집·이용 목적</td><td class="c">보유·이용 기간</td></tr>
  <tr><td>동호수, 성명, 생년월일, 주소, 연락처, 자동차등록번호, 영상정보, 텔레비전수상기 보유 여부 등</td>
    <td>공동주택관리법령 및 관리규약, 공동주택 관리에 관계된 법령에 따른 관리주체의 업무수행 및 비상시 연락</td>
    <td>입주자등: 관리비 등의 정산을 완료하고 전출한 날까지, 단, 소유자는 소유권 양도나 이전시까지</td></tr></tbody></table>
  <p>※ ${RESIDENT_NUMBER}</p>`;
const provideTable = `<table class="rcpt rt"><colgroup><col style="width:28%"><col></colgroup><tbody>
  <tr><td>개인정보를 제공받는 자</td><td>한국전력공사, 가스공급사, 한국방송공사, 경찰서, 법원, 국세청, 지방자치단체, 전자(온라인)투표업체</td></tr>
  <tr><td>개인정보를 제공받는 자의 이용 목적</td><td>·관리비 등의 체납자에 대한 조치, 공동주택관리법령 및 규약 위반자에 대한 조치, 공동주택 관련 시스템에서의 입주자등 관리, 전자(온라인)투표 관련 공지 및 투표 실시 등<br>
    ·영상정보의 경우 「공동주택관리법 시행규칙」 제8조제3항 각 호에 정한 경우에만 제공<br>·${RESIDENT_NUMBER}</td></tr>
  <tr><td>제공하는 입주자등 개인정보의 항목</td><td>성명, 휴대전화번호, 생년월일, 아파트명, 동호수, 관리비 납부 정보, 텔레비전수상기 보유 여부</td></tr>
  <tr><td>개인정보를 제공받는 자의 보유·이용 기간</td><td>입주자등 : 관리비등의 정산을 완료하고 전출한 날 및 전자투표 서비스 이용 계약 종료 시까지<br>단, 소유자는 소유권 양도나 이전 시까지</td></tr></tbody></table>
  <p>※ 개인정보의 취급·수집·이용 제공 등에 동의하지 않을 경우 비상시(차량 파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치를 받지 못하는 등 피해를 받을 수 있습니다.</p>`;

const consentTwoSided = [
  { title: '개인정보 수집·이용 동의', question: '상기와 같이 개인정보 수집·이용 동의하십니까?', html: collectTable },
  { title: '개인정보 제3자 제공 동의', question: '상기와 같이 개인정보의 제3자 제공에 동의하십니까?', html: provideTable },
];

function twoSided(d, aptName) {
  const isUser = d.kind === 'user';
  const pet = (key) => (d.pets === 'yes' && d.petInfo[key].on ? d.petInfo[key] : null);
  const petRow = (key, label) => `${box(pet(key))}${label} (마릿수 : ${val(pet(key)?.count)}${sp(4)})`;
  const agree = (i) => `<p style="font-weight:700;margin:12px 0">${consentTwoSided[i].question}${sp(5)}${box(d.consent[i] === 'yes')}동의함${sp(5)}${box(d.consent[i] === 'no')}미동의</p>`;
  const front = `<div class="sheet seoul">
    <table class="outer">${cols}
      <tr><td colspan="5" class="big-title">입 주 자 명 부</td></tr>
      ${headAndFamily(d, { carLabel: '자동차<br>등록번호', carTypeLabel: '차명', familyRows: 5 })}
    </table>
    <table class="outer joined"><colgroup><col style="width:62px"><col style="width:270px"><col></colgroup>
      <tr><td rowspan="2" class="side">${side('입주현황')}</td><td colspan="2">${box(d.kind === 'owner')}소유자(소유자의 배우자나 직계존비속 포함)</td></tr>
      <tr><td class="ln">${box(isUser)}사용자(전세, 월세, 사택 등)<br><span class="small">※ 사용자는 공동주택을 임차하여 사용하는 사람을 말한다.<br>(예시 : 임대차계약에 의한 임차인)</span></td>
        <td class="ln">◦ 소유자 성명 : ${ownerValue(d, 'name')}<br>◦ 주 소 : ${ownerValue(d, 'address')}<br>◦ 연락처 : ${ownerValue(d, 'phone')}<br>
          <span class="small">※ 소유자의 인적사항 기재 시 사용자는 소유자의 동의를 받아야 한다.</span></td></tr>
      <tr><td rowspan="2" class="side">반려<br>동물</td><td colspan="2">${box(d.pets === 'no')}사육(양육) 하지 않음</td></tr>
      <tr><td>${box(d.pets === 'yes')}사육(양육) 하고 있음</td>
        <td class="ln">${petRow('dog', '개')}<br>${petRow('cat', '고양이')}<br>${petRow('etc', `기타 : 종류 ${val(pet('etc')?.kind)}${sp(4)}`)}</td></tr>
      <tr><td class="lbl">기타사항</td><td colspan="2" class="val" style="height:44px">${esc(d.note)}</td></tr>
    </table>
    ${footer(aptName)}
  </div>`;
  const back = `<div class="sheet seoul">
    <div class="consent-sheet" style="border-width:2px">
      <p>※ 개인정보 보호법 제15조, 제17조, 제23조, 제24조, 제24조의2 관련</p>
      <p class="part">□ ${consentTwoSided[0].title}</p>${collectTable}${agree(0)}
      <p class="part">□ ${consentTwoSided[1].title}</p>${provideTable}${agree(1)}
      <div style="text-align:center;font-size:14px;margin:26px 0 10px">${today(d.date)}</div>
      <div style="text-align:right;font-size:14px;line-height:2.8">동의자${sp(3)}${val(d.name)}${sp(3)}${signature(d.signature)}</div>
      <div style="text-align:right;font-size:14px;margin:10px 0">개인정보처리자 : ${esc(aptName)} 관리사무소장${sp(20)}</div>
    </div>
  </div>`;
  return [front, back];
}

/* ------------------------------------------------------------------ *
 * 제17차(2023. 9. 26.) — 한 장. 동의 여부 칸이 없고 서명으로 한 번에 동의한다.
 * ------------------------------------------------------------------ */
const consent17 = [{
  title: '「개인정보 보호법」 제15조, 제17조, 제23조, 제24조, 제24조의2',
  question: '개인정보취급 및 개인정보의 수집·이용·제공 등의 내용에 대하여 동의하십니까?',
  html: `<p>1. 개인정보 수집·이용의 목적: 공동주택관리법령 및 관리규약, 공동주택 관리에 관계된 법령에 따른 관리주체의 업무수행 및 비상시 연락</p>
    <p>2. 개인정보 이용 항목: 동호수, 성명, 생년월일, 주소, 연락처, 차량번호, 영상정보 등</p>
    <p>3. 개인정보의 처리 및 보유기간: 입주일로부터 관리비등의 정산을 완료하고 전출한 날까지</p>
    <p>4. 개인정보의 제3자 제공</p>
    <p class="ind">- 제공 받는 자: 한국전력공사, 가스공급사, 경찰서, 법원, 지방자치단체, 온라인 투표 업체</p>
    <p class="ind">- 제공 받는 자의 이용목적</p>
    <p class="ind">· 관리비등의 체납자에 대한 조치, 공동주택관리법령 및 규약 위반자에 대한 조치, 공동주택 관련 시스템에서의 입주자등 관리, 온라인 투표 관련 공지 및 투표 실시 등</p>
    <p class="ind">· 영상정보의 경우 「공동주택관리법 시행규칙」 제8조제3항 각 호에 정한 경우에만 제공</p>
    <p class="ind">· ${RESIDENT_NUMBER}</p>
    <p>5. 비동의시 불이익: 개인정보의 취급·수집·이용 제공 등에 동의하지 않을 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치를 받지 못하는 등 피해를 받을 수 있습니다.</p>`,
}];

function oneSided(d, aptName) {
  // 서명이 곧 동의이므로, 동의하지 않으면 동의자 칸을 비워 둔다.
  const agreed = d.consent[0] === 'yes';
  return [`<div class="sheet seoul">
    <table class="outer">${cols}
      <tr><td colspan="5" class="big-title">입 주 자 명 부</td></tr>
      ${headAndFamily(d, { carLabel: '차량번호', carTypeLabel: '차종', familyRows: 3 })}
      <tr><td rowspan="2" class="side">${side('입주현황')}</td>
        <td colspan="4">${box(d.kind === 'owner')}소유자(소유자의 배우자나 직계존비속 포함)${sp(3)}${box(d.kind === 'user')}사용자(전세, 월세, 사택 등)</td></tr>
      <tr><td colspan="4" class="ln">◦ 소유자 성명: ${ownerValue(d, 'name')}<br>◦ 주 소: ${ownerValue(d, 'address')}<br>◦ 전 화: ${ownerValue(d, 'phone')}<br>
        <span class="small">※ 소유자의 인적사항 기재 시 사용자는 소유자의 동의를 받아야 한다.</span></td></tr>
      <tr><td colspan="5" class="terms" style="padding:10px 12px"><p>※ ${consent17[0].title}</p>${consent17[0].html}
        <p style="font-size:13px;font-weight:700;margin:14px 0 4px">※ 개인정보취급 및 개인정보의 수집·이용·제공 등의 내용에 대하여 동의합니다.</p>
        <div style="font-size:13px;line-height:2.8;text-align:right">${agreed ? today(d.date) : `20${sp(3)}.${sp(3)}.${sp(3)}.`}${sp(12)}동의자${sp(3)}${val(agreed ? d.name : '')}${sp(3)}${signature(agreed ? d.signature : null)}</div>
        <div style="font-size:13px;line-height:2;margin-top:8px;text-align:right">개인정보처리자 : 관리사무소장${sp(24)}(서명)</div></td></tr>
    </table>
    ${footer(aptName)}
  </div>`];
}

const labels = { phone1: '휴대전화', phone2: '연락처' };
const twoSidedFormat = {
  familyLabel: '가족사항',
  labels: { ...labels, car: '자동차 등록번호', carType: '차명', pets: '반려동물', petCount: '마릿수', ownerPhone: '소유자 연락처' },
  fields: { familyBirth: 'date', familyPhone: true, pets: true, note: true },
  consentTitle: '개인정보 수집·이용 및 제3자 제공 동의',
  consent: consentTwoSided,
  sheets: twoSided,
};

export default {
  region: '서울특별시',
  versions: [
    {
      id: 'seoul-19', year: 2026, revision: '제19차', date: '2026-03-31',
      intro: '2026 서울특별시 공동주택관리규약 준칙(제19차)의 [별지 제1호서식] 입주자 명부를 작성합니다.',
      ...twoSidedFormat,
    },
    {
      id: 'seoul-18', year: 2024, revision: '제18차', date: '2024-07-31',
      intro: '2024 서울특별시 공동주택관리규약 준칙(제18차)의 [별지 제1호서식] 입주자 명부를 작성합니다.',
      ...twoSidedFormat,
    },
    {
      id: 'seoul-17', year: 2023, revision: '제17차', date: '2023-09-26',
      intro: '2023 서울특별시 공동주택관리규약 준칙(제17차)의 [별지 제1호서식] 입주자 명부를 작성합니다.',
      familyLabel: '가족사항',
      labels,
      fields: { familyBirth: 'date', familyPhone: true },
      consentTitle: '개인정보 수집·이용 및 제공 동의',
      consent: consent17,
      consentBySignature: true,
      sheets: oneSided,
    },
  ],
};
