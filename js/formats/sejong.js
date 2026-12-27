// 세종특별자치시 공동주택관리규약 준칙 [별지 제1호 서식] 입주자명부 + [별지 제1호의2 서식] 동의서
import {
  page, title, head, twoPhones, family, famCols, petTable, statusLabeled, kind2, ownerInfo, OWNER_AGREED, table, lines, box, right, center, dateLine, signer, esc, sp,
} from './parts.js';

const CONTACT = '성명, 동·호수, 연락처';
const recipients = [
  ['한국전력공사', '전기 공급 관련 민원 및 사용료 관련 · 체납조치', CONTACT],
  ['가스공급사', '가스 공급 관련 민원 및 사용료 관련', CONTACT],
  ['수도공급사', '수도 공급 관련 민원 및 사용료 관련', CONTACT],
  ['난방공급사', '난방 공급 관련 민원 및 사용료 관련', CONTACT],
  ['온라인투표 수탁업체', '전자투표 시스템 이용 관련', CONTACT],
  ['지방자치단체·정부부처등', '법령상 보고·제출', '법령상 제출 항목'],
  ['경찰서', '사건·분쟁·범죄·안전사고 대응', CONTACT],
  ['법원', '관리비 체납 소송, 지급명령, 집행 등 재판절차 대응', CONTACT],
  ['선거관리위원회', '각종 의사결정을 위한 투표 및 입주등 확인', CONTACT],
  ['보험사ㆍ손해사정사', '보험사고 접수 및 보험금 청구', CONTACT],
  ['국세청', '법령상 근거가 있는 세무 관련 절차가 있는 경우', CONTACT],
  ['한국방송공사', 'TV 수신료 관련 등록·징수·체납조치', `${CONTACT}, 텔레비전수상기 보유 여부`],
  ['층간소음관리위원회', '층간소음관련 조사ㆍ조정 관련', CONTACT],
  ['해당세대 입주자', '해당세대 사용자의 관리비 미납액 관련', '관리비 미납내역'],
];
const consent = [
  {
    title: '개인정보 수집 및 이용에 대한 동의',
    question: '개인정보 수집 및 이용에 동의하십니까?',
    html: lines(`
      ∙ 개인정보 수집ㆍ이용 목적 : 공동주택관리법령 및 관리규약, 공동주택 관리에 관계된 법령에 따른 관리주체의 업무수행 및 비상시 연락
      - 관리비등의 체납자에 대한 조치, 공동주택관리법령 및 규약 위반자에 대한 조치, 공동주택 관련 시스템에서의 입주자등 관리, 온라인투표 관련 공지 및 투표 실시 등
      - 영상정보의 경우 공동주택관리법 시행규칙 제8조제3항 각 호에 정한 경우에만 제공
      ∙ 수집하는 개인정보 항목 : 성명, 생년월일, 주소, 연락처, 영상정보, 텔레비전수상기 보유 여부
      ∙ 개인정보 보유ㆍ이용 기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한 날까지 보관 후 지체 없이 파기
      ※ 유의사항: 귀하는 상기 동의서에 동의하지 않을 수 있으나, 동의하지 않는 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치에 제한이 있을 수 있음을 알려드립니다.`),
  },
  {
    title: '개인정보의 제3자 제공에 대한 동의',
    question: '개인정보의 제3자 제공에 동의하십니까?',
    html: `${lines(`
      ∙ 개인정보의 제3자 제공 목적 : 공동주택관리법령 및 관리규약, 공동주택 관리에 관계된 법령에 따른 업무수행 및 비상시 연락
      ∙ 개인정보를 제공받는 자, 이용 목적, 항목`)}
      <table class="rcpt rt"><colgroup><col style="width:24%"><col><col style="width:27%"></colgroup><tbody>${[['개인정보를 제공 받는 자', '이용 목적', '항목'], ...recipients].map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>
      ${lines('※ 유의사항 : 귀하는 상기 동의서에 동의하지 않을 수 있으나, 동의하지 않는 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치를 받지 못하는 등 피해를 받을 수 있음을 알려드립니다.')}`,
  },
];

const EVAC_NOTES = lines(`
  ※ 화재 · 정전 · 지진 등 재난 발생 시 재난 상황을 인지하거나 정보를 전달받는 데 어려움이 있거나, 자력으로 대피하기 어려워 관리주체의 추가적인 안내 · 안전 확인 또는 대피지원이 필요한 경우 본인 또는 적법한 대리인이 신청할 수 있습니다.
  ※ 신청 여부는 자율이며, 신청하지 않았다는 이유로 공동주택의 이용 또는 관리서비스에서 불이익을 받지 않습니다.
  ※ 「신청함」을 선택한 경우 구체적인 지원 필요사항은 별도의 「재난(피난)취약계층 지원 신청 및 개인정보 수집 · 이용 및 제공 동의서」를 작성할 수 있습니다.
  ※ 본 신청 여부 및 관련 정보는 재난 시 안전 확인 · 정보전달 및 대피지원 목적에 필요한 범위에서만 이용하며, 입주자명부와 구분하여 관리합니다.`);

const sheets = (d, aptName) => {
  const signed = (cls) => `${center(dateLine(d.date))}${right(signer(d))}<div class="to ${cls}">${esc(aptName)} 관리주체 귀중</div>`;
  const narrow = (c, w) => [c[0], w, c[2]];
  const register = page(aptName, `${title('입 주 자 명 부')}
    ${head(d, { phones: twoPhones(d) })}
    ${family(d, { cols: [narrow(famCols.relation, 100), famCols.name, narrow(famCols.birth, 125)], rows: 3, perRow: 2 })}
    ${petTable(d)}
    ${statusLabeled(kind2(d, '전세, 월세, 사택등'), ownerInfo(d, OWNER_AGREED), '구분')}
    ${table([110, 0], `<tr><td class="lbl">재난 대피지원<br>신청여부</td><td class="terms"><p><b>▣재난(화재, 지진 등 ) 시 안전 확인 · 정보전달 및 대피지원 신청 여부</b></p>
        <p class="evac">${box(d.evac === 'yes')}신청함${sp(6)}${box(d.evac === 'no')}신청하지 않음</p>${EVAC_NOTES}</td></tr>
      <tr><td colspan="2" class="terms">${signed('')}</td></tr>
      <tr><td class="lbl">구비서류</td><td>개인정보 수집 · 이용 및 제공 동의서<br>※ 세대주 및 입주자 명부에 작성된 세대원(18세 이상)은 동의서 작성</td></tr>`)}`);
  const agree = (v) => `<div class="agree">${box(v === 'yes')}동의함${sp(3)}${box(v === 'no')}동의하지 않음</div>`;
  const agreement = page(aptName, `<div class="form-title">개인정보 수집·이용 및 제공 동의서</div>
    <div class="consent-sheet"><p>「개인정보보호법」에 따라 아래와 같이 동의를 얻고자 합니다. 아래 사항에 대해 충분히 읽어 보신 후, 동의 여부를 체크 및 서명하여 주시기를 바랍니다.</p>
      ${consent.map((c, i) => `<div class="sec"><div class="sec-h">${c.title}</div>${c.html}${agree(d.consent[i])}</div>`).join('')}
      <p>본인은 본 “개인정보 수집 및 이용”, “개인정보의 제3자 제공” 내용을 읽고 명확히 이해하였으며, 이에 동의합니다.</p>
      ${signed('')}</div>`, { cls: 'agreement' });
  return [register, agreement];
};

export default {
  region: '세종특별자치시',
  versions: [{
    id: 'sejong-14', year: 2026, revision: '제14차', date: '2026-12-24',
    intro: '2026 세종특별자치시 공동주택관리규약 준칙(제14차)의 [별지 제1호 서식] 입주자명부와 [별지 제1호의2 서식] 개인정보 수집·이용 및 제공 동의서를 함께 작성합니다.',
    familyLabel: '가족사항',
    fields: { familyBirth: 'date', pets: true, petKind: true, evac: true },
    evacNotes: EVAC_NOTES,
    consentTitle: '개인정보 수집·이용 및 제공 동의서',
    consent,
    sheets,
  }],
};
