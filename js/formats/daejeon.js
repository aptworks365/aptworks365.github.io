// 대전광역시 공동주택관리규약 준칙 [별지 제1호 서식] 입주자등 명부
import {
  page, title, headRow, family, famCols, pet, table, side, box, val, esc, sp, fmtDate, kind2, ownerVal, right, dateLine,
} from './parts.js';

const refuse = (what) => `<p>※ 위의 개인정보 ${what}에 대한 동의를 거부할 권리가 있습니다.</p><p>다만, 동의를 거부할 경우 공동주택 관리에 필요한 조치를 받지 못하여 피해를 받을 수 있습니다.</p>`;
const grid = (heads, cells) => `<table class="rcpt rt"><tbody><tr>${heads.map((h) => `<td class="c"><b>${h}</b></td>`).join('')}</tr><tr>${cells.map((c) => `<td class="c">${c}</td>`).join('')}</tr></tbody></table>`;
const consent = [
  {
    title: '개인정보 수집·이용 내역',
    question: '위와 같이 개인정보를 수집·이용에 동의하십니까?',
    html: grid(['항목', '수집·이용목적', '보유·이용기간'], ['입주자등 명부 관련 정보 및 영상정보', '비상시 연락, 관리비등 부과 징수, 전자투표, 공동주택 관리업무', '입주시부터 퇴거시']) + refuse('수집·이용'),
  },
  {
    title: '개인정보 제3자 제공 내역',
    question: '위와 같이 개인정보를 제3자에게 제공하는데 동의하십니까?',
    html: grid(['제공받는 자', '제공목적', '제공 항목', '보유·이용기간'], ['전력, 가스, 수도 공급자, 경찰서, 소방서, 법원, 국세청, 지방자치단체, 한국방송공사, 전자투표 업체', '비상시 연락, 관리비등 부과 징수, 전자투표, 공동주택 관리업무', '입주자등 명부 관련 정보 및 영상정보', '입주시부터 퇴거시']) + refuse('제공'),
  },
];

const petNames = (d) => [['dog', '개'], ['cat', '고양이'], ['etc', '']].filter(([k]) => pet(d, k))
  .map(([k, name]) => `${name || pet(d, k).kind || '기타'}${pet(d, k).count ? ` ${pet(d, k).count}마리` : ''}`).join(', ');

const sheets = (d, aptName) => {
  const car = (c) => `${val(c?.no)}${sp(c?.no ? 2 : 14)}(차종 ${val(c?.type)}${c?.type ? '' : sp(16)})`;
  const answer = (v) => `<span class="ask-boxes">${box(v === 'yes')}동의${sp(4)}${box(v === 'no')}비동의</span>`;
  return [page(aptName, `${title('입 주 자 등 명 부', ' gray')}
    ${table([50, 100, 0, 130, 190], `<tr><td rowspan="5" class="side">${side('세대주')}</td>${headRow('동 - 호', `${esc(d.dong)}동 ${esc(d.ho)}호`, '입 주 일', fmtDate(d.moveIn)).slice(4)}
      ${headRow('성 명', esc(d.name), '생년월일', fmtDate(d.birth))}
      ${headRow('연락번호', esc(d.phone1), '전자주소(이메일)', esc(d.email))}
      <tr><td rowspan="2" class="lbl">차량번호</td><td>${car(d.cars[0])}</td><td rowspan="2" class="lbl">tv 수상기<br>보유 여부</td><td rowspan="2">${box(d.tv === 'yes')}있음 ,${sp(3)}${box(d.tv === 'no')}없음</td></tr>
      <tr><td>${car(d.cars[1])}</td></tr>`)}
    ${family(d, { label: '거주현황', rows: 3, cols: [famCols.name, famCols.birth, ['연락번호', 170, famCols.phone[2]], ['관 계', 110, famCols.relation[2]]] })}
    ${table([240, 0], `<tr><td class="lbl">반려동물 등</td><td>${box(d.pets === 'yes')}있음( ${val(petNames(d))}${sp(3)}) ,${sp(3)}${box(d.pets === 'no')}없음</td></tr>`)}
    ${table([50, 100, 0], `<tr><td rowspan="2" class="side">${side('입주현황')}</td><td colspan="2" class="ln">${kind2(d, '전세, 월세, 사택 등')}<br>※ 의사결정권 행사자: ${val(d.voter)}</td></tr>
      <tr><td class="lbl"><b>소 유 자</b></td><td class="ln">※ 소유자가 개인정보 수집 이용 및 제3자 정보제공에 동의한 경우에 작성<br>◦ 성 명: ${ownerVal(d, 'name')}${sp(20)}◦ 연락처: ${ownerVal(d, 'phone')}<br>◦ 주 소: ${ownerVal(d, 'address')}</td></tr>`)}
    ${table([0], `<tr><td class="terms wide">${consent.map((c, i) => `<p class="part">▶ ${c.title}</p>${c.html}<p class="ask">☞ ${c.question}${answer(d.consent[i])}</p>`).join('')}
      ${right(dateLine(d.date))}<div class="to">${esc(aptName)} 관리사무소장 귀중</div></td></tr>`)}`)];
};

export default {
  region: '대전광역시',
  versions: [{
    id: 'daejeon-22', year: 2026, revision: '제22차', date: '2026-10-14',
    intro: '2026 대전광역시 공동주택관리규약 준칙(제22차)의 [별지 제1호 서식] 입주자등 명부를 작성합니다.',
    familyLabel: '거주현황',
    labels: { phone1: '연락번호', email: '전자주소(이메일)', pets: '반려동물 등', ownerPhone: '소유자 연락처' },
    fields: { email: true, tv: true, familyBirth: 'date', familyPhone: true, pets: true, voter: true },
    hide: ['phone2'],
    consentTitle: '개인정보 수집·이용 및 제3자 제공 동의',
    consent,
    // 원문에 서명 칸이 없다. 동의 여부 표시만 받는다.
    noSignature: true,
    sheets,
  }],
};
