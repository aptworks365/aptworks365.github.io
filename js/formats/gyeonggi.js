// 경기도 공동주택관리규약 준칙 [별지 제1호 서식] 입주자 명부
// 문구와 표 구성은 각 차수 준칙 전문에서 옮겼다. 출처와 원문과 다른 점은 docs/FORMATS.md 참고.
import { esc, sp, box, val, side, fmtDate, dateLine, signature, carLine, petLine, countVulnerable } from './common.js';

const cols = '<colgroup><col style="width:62px"><col style="width:100px"><col><col style="width:116px"><col style="width:226px"></colgroup>';

function headRows(d, { email }) {
  return `<tr><td rowspan="${email ? 6 : 5}" class="side">세<br>대<br>주</td>
      <td class="lbl">동 - 호</td><td class="val">${esc(d.dong)}동 ${esc(d.ho)}호</td>
      <td class="lbl">입 주 일</td><td class="val">${fmtDate(d.moveIn)}</td></tr>
    <tr><td class="lbl">성 명</td><td class="val">${esc(d.name)}</td><td class="lbl">생년월일</td><td class="val">${fmtDate(d.birth)}</td></tr>
    <tr><td class="lbl">연락처 1</td><td class="val">${esc(d.phone1)}</td><td class="lbl">연락처 2</td><td class="val">${esc(d.phone2)}</td></tr>
    ${email ? `<tr><td class="lbl">전자우편</td><td colspan="3" class="val">${esc(d.email)}</td></tr>` : ''}
    <tr><td rowspan="2" class="lbl">차량번호</td><td colspan="3" style="text-align:center">${carLine(d.cars[0])}</td></tr>
    <tr><td colspan="3" style="text-align:center">${carLine(d.cars[1])}</td></tr>`;
}

function ownerRows(d, employerHousing) {
  const isUser = d.kind === 'user';
  return `<tr><td rowspan="2" class="side">${side('입주현황')}</td>
      <td class="lbl">구 분</td>
      <td colspan="3">${box(d.kind === 'owner')}소유자<span style="font-size:11px">(소유자의 배우자나 직계존비속 포함)</span>${sp(3)}${box(isUser)}사용자<span style="font-size:11px">(전세, 월세, ${employerHousing})</span></td></tr>
    <tr><td class="lbl">사용자<br>기재</td>
      <td colspan="3" class="ln">
        ○ 소유자 성명 : ${val(isUser ? d.owner.name : '')}<br>
        ○ 주소 : ${val(isUser ? d.owner.address : '')}<br>
        ○ 전화 : ${val(isUser ? d.owner.phone : '')}<br>
        <span style="font-size:11.5px">※ 소유자가 입주자 명부에 정보제공을 동의한 경우 기재</span></td></tr>`;
}

const petLines = (d) => [petLine(d, 'dog', '개', '품종'), petLine(d, 'cat', '고양이', '품종'), petLine(d, 'etc', '기타', '종류')].join('<br>');

/* ------------------------------------------------------------------ *
 * 제20차(2024. 4. 3.) · 제21차(2025. 3. 28.) — 한 장에 명부와 동의가 함께 있는 서식
 * ------------------------------------------------------------------ */
const PURPOSE = '관리비등의 체납자에 대한 조치, 공동주택관리법령 및 규약 위반자에 대한 조치, 공동주택 관련 시스템에서의 입주자등 관리, 온라인투표 관련 공지 및 투표 실시 등';
const VIDEO = '영상정보의 경우 공동주택관리법 시행규칙 제8조제3항 각 호에 정한 경우에만 제공';
const PENALTY = '※ 비동의시 불이익 : 개인정보의 취급·수집·이용 제공 등에 동의하지 않을 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치를 받지 못하는 등 피해를 받을 수 있습니다.';

function singleSheetConsent({ items, recipients }) {
  return [
    {
      title: '개인정보 수집·이용',
      question: '개인정보 취급 및 수집·이용·제공 등의 내용에 대하여 동의하십니까?',
      html: `<p>※개인정보보호법 제15조,제17조,제23조,제24조</p>
        <p>1. 개인정보 이용 항목 : ${items}</p>
        <p>2. 개인정보 수집·이용의 목적 : 공동주택관리법령 및 관리규약, 공동주택 관리에 관계된 법령에 따른 관리주체의 업무수행 및 비상시 연락</p>
        <p class="ind">· ${PURPOSE}</p>
        <p class="ind">· ${VIDEO}</p>
        <p>3. 개인정보의 처리 및 보유기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한날까지</p>
        <p>${PENALTY}</p>`,
    },
    {
      title: '개인정보의 제3자 제공',
      question: '개인정보의 제3자 제공 동의에 동의하십니까?',
      html: `<p>1. 개인정보의 제3자 제공</p>
        <p class="ind">-제공 받는 자 : ${recipients}</p>
        <p class="ind">-정보 제공 범위 : 성명, 생년월일, 주소, 연락처, 영상정보 등</p>
        <p class="ind">-제공 받는 자의 이용목적</p>
        <p class="ind">· ${PURPOSE}</p>
        <p class="ind">· ${VIDEO}</p>
        <p>2. 개인정보의 처리 및 보유기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한날까지</p>
        <p>${PENALTY}</p>`,
    },
  ];
}

function singleSheet({ email, familyRows, titleInTable, consent }) {
  return (d, aptName) => {
    // 가족사항: (관계, 성명) 두 묶음이 한 줄에 들어간다. 칸이 모자라면 줄을 늘린다.
    const rows = Math.max(familyRows, Math.ceil(d.family.length / 2));
    const famRows = Array.from({ length: rows }, (_, i) => {
      const cell = (f) => `<td class="val c">${f ? esc(f.relation) : ''}</td><td class="val c">${f ? esc(f.name) : ''}</td>`;
      return `<tr>${cell(d.family[i * 2])}${cell(d.family[i * 2 + 1])}</tr>`;
    }).join('');
    const ask = (i) => `<tr><td colspan="5" class="ask">${consent[i].question}<span class="ask-boxes">${box(d.consent[i] === 'yes')}동의함${sp(6)}${box(d.consent[i] === 'no')}동의하지 않음</span></td></tr>`;
    return [`<div class="sheet compact">
      ${titleInTable ? '' : '<div class="big-title">입 주 자 명 부</div>'}
      <table class="outer">${cols}
        ${titleInTable ? '<tr><td colspan="5" class="big-title">입 주 자 명 부</td></tr>' : ''}
        ${headRows(d, { email })}
        <tr><td rowspan="${rows + 1}" class="side">${side('가족사항')}</td>
          <td class="lbl">세대주와의<br>관 계</td><td class="lbl">성명</td><td class="lbl">세대주와의<br>관 계</td><td class="lbl">성명</td></tr>
        ${famRows}
      </table>
      <table class="outer joined"><colgroup><col style="width:62px"><col style="width:70px"><col style="width:70px"><col></colgroup>
        <tr><td rowspan="2" class="side">반려<br>동물</td><td colspan="2" class="lbl">사육 여부</td><td class="lbl">종류 등 사육정보</td></tr>
        <tr><td class="lbl">${box(d.pets === 'yes')}예</td><td class="lbl">${box(d.pets === 'no')}아니오</td><td class="ln">${petLines(d)}</td></tr>
      </table>
      <table class="outer joined">${cols}
        ${ownerRows(d, '사택등')}
        <tr><td colspan="5" class="terms">${consent[0].html}</td></tr>${ask(0)}
        <tr><td colspan="5" class="terms">${consent[1].html}</td></tr>${ask(1)}
        <tr><td colspan="5" style="padding:8px 14px">
          <div style="text-align:center;font-size:13px">위와 같이 개인정보정보 취급 및 수집·이용 제공에 동의합니다.</div>
          <div style="text-align:right;font-size:13px;line-height:2.6">${dateLine(d.date)}${sp(10)}동의자${sp(3)}<span class="val" style="font-size:14px">${esc(d.name)}</span>${sp(3)}${signature(d.signature)}</div>
          <div style="text-align:right;font-size:13px;margin-top:8px">▶ 개인정보 처리자 : 관리사무소장${sp(16)}(인)</div></td></tr>
      </table>
      <div class="foot strong">${esc(aptName)} 관리사무소</div>
    </div>`];
  };
}

const consent20 = singleSheetConsent({
  items: '성명, 생년월일, 주소, 연락처, 영상정보 등',
  recipients: '한국전력공사, 가스공급사, 경찰서, 법원, 지방자치단체, 온라인투표 업체, 선거관리위원회, 보험사, 국세청',
});
const consent21 = singleSheetConsent({
  items: '성명, 생년월일, 주소, 연락처, 영상정보, 텔레비전수상기 보유여부',
  recipients: '한국전력공사, 가스공급사, 경찰서, 법원, 지방자치단체, 온라인투표 업체, 선거관리위원회, 층간소음관리위원회, 보험사, 국세청, 한국방송공사',
});

/* ------------------------------------------------------------------ *
 * 제23차(2026. 5. 26.) — [별지 제1호] 명부 + [별지 제1호의2] 동의서, 두 장
 * 판교대방노블랜드 입주자명부 작성 페이지의 출력과 같은 구성
 * ------------------------------------------------------------------ */
const CONTACT = '성명, 동·호수, 연락처';
const recipients23 = [
  ['한국전력공사', '전기 공급 관련 민원 및 사용료 관련', CONTACT],
  ['가스공급사', '가스 공급 관련 민원 및 사용료 관련', CONTACT],
  ['수도공급사', '수도 공급 관련 민원 및 사용료 관련', CONTACT],
  ['난방공급사', '난방 공급 관련 민원 및 사용료 관련', CONTACT],
  ['온라인투표 수탁업체', '전자투표 시스템 이용 관련', CONTACT],
  ['지방자치단체', '법령상 보고·제출', '법령상 제출 항목'],
  ['경찰서', '사건·분쟁·범죄·안전사고 대응', CONTACT],
  ['법원', '관리비 체납 소송, 지급명령, 집행 등 재판절차 대응', CONTACT],
  ['선거관리위원회', '각종 의사결정을 위한 투표 및 입주등 확인', CONTACT],
  ['보험사·손해사정사', '보험사고 접수 및 보험금 청구', CONTACT],
  ['국세청', '법령상 근거가 있는 세무 관련 절차가 있는 경우', CONTACT],
  ['한국방송공사', 'TV 수신료 관련 등록·징수·체납조치', `${CONTACT}, 텔레비전수상기 보유 여부`],
  ['층간소음관리위원회', '층간소음관련 조사·조정 관련', CONTACT],
];
const rows23 = recipients23.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('');

const collect23 = `<p>• 개인정보 수집·이용 목적 : 공동주택관리법령 및 관리규약, 공동주택 관리에 관계된 법령에 따른 관리주체의 업무수행 및 비상시 연락</p>
  <p class="ind">- ${PURPOSE}</p>
  <p class="ind">- ${VIDEO}</p>
  <p>• 수집하는 개인정보 항목 : 성명, 생년월일, 주소, 연락처, 영상정보, 텔레비전수상기 보유 여부</p>
  <p>• 개인정보 보유·이용 기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한 날까지 보관 후 지체 없이 파기</p>
  <p>※ 유의사항 : 귀하는 상기 동의서에 동의하지 않을 수 있으나, 동의하지 않는 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치에 제한이 있을 수 있음을 알려드립니다.</p>`;
const provideHead23 = `<p>• 개인정보의 제3자 제공 목적 : 공동주택관리법령 및 관리규약, 공동주택 관리에 관계된 법령에 따른 업무수행 및 비상시 연락</p>
  <p>• 개인정보를 제공받는 자, 이용 목적, 항목</p>`;
const provideFoot23 = '<p style="margin-top:4px">※ 유의사항 : 귀하는 상기 동의서에 동의하지 않을 수 있으나, 동의하지 않는 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치를 받지 못하는 등 피해를 받을 수 있음을 알려드립니다.</p>';

const consent23 = [
  { title: '개인정보 수집 및 이용에 대한 동의', question: '개인정보 수집 및 이용에 동의하십니까?', html: collect23 },
  {
    title: '개인정보의 제3자 제공에 대한 동의',
    question: '개인정보의 제3자 제공에 동의하십니까?',
    html: `${provideHead23}<table class="rcpt"><thead><tr><th>제공받는 자</th><th>이용 목적</th><th>항목</th></tr></thead><tbody>${rows23}</tbody></table>${provideFoot23}`,
  },
];

function sheets23(d, aptName) {
  const family = d.family.slice();
  while (family.length < 2) family.push({ relation: '', name: '', birth: '', phone: '', disabled: false });
  const famRows = family.map((f) => `<tr>
    <td class="val c">${esc(f.relation)}</td><td class="val c">${esc(f.name)}${f.disabled ? ' *' : ''}</td>
    <td class="val c">${esc(f.birth)}</td><td class="val c">${esc(f.phone)}</td></tr>`).join('');
  const n = countVulnerable(d);
  const vul = (count, label) => `${box(count > 0)}${label} (<span class="val">&nbsp;${count > 0 ? count : ''}&nbsp;</span>)명`;
  const signer = `동의자 : <span class="val" style="font-size:14px">${esc(d.name)}</span>${sp(3)}${signature(d.signature)}`;
  const agree = (v) => `<div class="agree">${box(v === 'yes')}동의함${sp(3)}${box(v === 'no')}동의하지 않음</div>`;
  const foot = `<div class="foot">${esc(aptName)} 관리사무소</div>`;

  const register = `<div class="sheet">
    <div class="big-title">입 주 자 명 부</div>
    <table class="outer">${cols}${headRows(d, { email: true })}</table>
    <table class="outer joined">${cols}
      <tr><td rowspan="${family.length + 1}" class="side">${side('세대원')}</td>
        <td class="lbl" style="height:40px">세대주와의<br>관 계</td><td class="lbl">성명</td><td class="lbl">생 년</td><td class="lbl">연 락 처</td></tr>
      ${famRows}
      <tr><td class="side">${side('취약대상자')}</td>
        <td colspan="4" class="ln">
          ${[vul(n.old, '노인'), vul(n.baby, '영유아'), vul(n.disabled, '장애인'), vul(0, '기타')].join(sp(6))}<br>
          <span style="font-size:11.5px">* 세대원 성명 옆 * 표시는 장애인</span><br>
          <span style="font-size:11.5px">※ 화재, 지진 등 긴급한 상황이 발생한 경우 신속한 대피 조치를 위한 정보로서, 기재를 생략할 수 있음</span></td></tr>
      <tr><td rowspan="2" class="side">반려<br>동물</td>
        <td class="lbl">사육 여부</td><td colspan="3">${box(d.pets === 'yes')}예${sp(12)}${box(d.pets === 'no')}아니오</td></tr>
      <tr><td class="lbl">종류 등<br>사육정보</td><td colspan="3" class="ln">${petLines(d)}</td></tr>
      ${ownerRows(d, '사택 등')}
      <tr><td colspan="5" style="padding:14px 16px 10px">
        <div style="text-align:center;font-size:13px;margin:6px 0 14px">${dateLine(d.date)}</div>
        <div style="text-align:right;font-size:13px;line-height:2.6">${signer}</div>
        <div class="to">${esc(aptName)} 관리주체 귀중</div></td></tr>
      <tr><td colspan="2" class="lbl">구비서류</td>
        <td colspan="3">개인정보 수집·이용 및 제공 동의서<br>※ 세대주 및 입주자 명부에 작성된 세대원은 동의서 작성</td></tr>
    </table>
    ${foot}
  </div>`;

  const agreement = `<div class="sheet">
    <div class="big-title" style="letter-spacing:2px">개인정보 수집·이용 및 제공 동의서</div>
    <div class="consent-sheet">
      <p style="margin:0 0 6px">「개인정보보호법」에 따라 아래와 같이 동의를 얻고자 합니다. 아래 사항에 대해 충분히 읽어 보신 후, 동의 여부를 체크 및 서명하여 주시기를 바랍니다.</p>
      <div class="sec"><div class="sec-h">${consent23[0].title}</div>${collect23}${agree(d.consent[0])}</div>
      <div class="sec"><div class="sec-h">${consent23[1].title}</div>${provideHead23}
        <table class="rt"><colgroup><col style="width:150px"><col><col style="width:190px"></colgroup>
          <tr><td class="c">개인정보를 제공 받는 자</td><td class="c">이용 목적</td><td class="c">항목</td></tr>${rows23}</table>
        ${provideFoot23}${agree(d.consent[1])}</div>
      <p style="font-size:14px;margin:10px 0 6px">본인은 본 "개인정보 수집 및 이용", "개인정보의 제3자 제공" 내용을 읽고 명확히 이해하였으며, 이에 동의합니다.</p>
      <div style="text-align:center;font-size:13px;margin:8px 0 6px">${dateLine(d.date)}</div>
      <div style="text-align:right;font-size:13px;line-height:2.6">${signer}</div>
      <div class="to">${esc(aptName)} 관리주체 귀중</div>
    </div>
    ${foot}
  </div>`;
  return [register, agreement];
}

// 제21차와 제22차의 별지 제1호 서식은 내용이 같다.
const format21 = {
  familyLabel: '가족사항',
  fields: { email: true, pets: true, petKind: true },
  consentTitle: '개인정보 수집·이용 및 제공 동의',
  consent: consent21,
  sheets: singleSheet({ email: true, familyRows: 2, titleInTable: false, consent: consent21 }),
};

export default {
  region: '경기도',
  versions: [
    {
      id: 'gyeonggi-23', year: 2026, revision: '제23차', date: '2026-05-26',
      intro: '2026 경기도 관리규약 준칙(제23차)의 [별지 제1호 서식] 입주자 명부와 [별지 제1호의2 서식] 개인정보 수집·이용 및 제공 동의서를 함께 작성합니다.',
      familyLabel: '세대원',
      fields: { email: true, familyBirth: 'year', familyPhone: true, familyDisabled: true, pets: true, petKind: true },
      consentTitle: '개인정보 수집·이용 및 제공 동의서',
      consent: consent23,
      sheets: sheets23,
    },
    {
      id: 'gyeonggi-22', year: 2025, revision: '제22차', date: '2025-11-26',
      intro: '2025 경기도 관리규약 준칙(제22차)의 [별지 제1호 서식] 입주자 명부를 작성합니다.',
      ...format21,
    },
    {
      id: 'gyeonggi-21', year: 2025, revision: '제21차', date: '2025-03-28',
      intro: '2025 경기도 관리규약 준칙(제21차)의 [별지 제1호 서식] 입주자 명부를 작성합니다.',
      ...format21,
    },
    {
      id: 'gyeonggi-20', year: 2024, revision: '제20차', date: '2024-04-03',
      intro: '2024 경기도 관리규약 준칙(제20차)의 [별지 제1호 서식] 입주자 명부를 작성합니다.',
      familyLabel: '가족사항',
      fields: { pets: true, petKind: true },
      consentTitle: '개인정보 수집·이용 및 제공 동의',
      consent: consent20,
      sheets: singleSheet({ email: false, familyRows: 3, titleInTable: true, consent: consent20 }),
    },
  ],
};
