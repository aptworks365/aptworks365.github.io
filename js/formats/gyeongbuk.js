// 경상북도 공동주택관리규약 준칙 [별지 제1호 서식] 입주자명부
import {
  page, title, headList, family, famCols, petTable, statusLabeled, kind3, ownerInfo, OWNER_AGREED, table, lines, consentRows, center, right, signature, sp, KIND3,
} from './parts.js';

const PURPOSE = `· 관리비등의 체납자에 대한 조치, 공동주택관리법령 및 규약 위반자에 대한 조치, 공동주택 관련 시스템에서의 입주자등 관리, 온라인투표 관련 공지 및 투표 실시 등
      · 영상정보의 경우 공동주택관리법 시행규칙 제8조제3항 각 호에 정한 경우에만 제공`;
const PENALTY = '※ 비동의시 불이익 : 개인정보의 취급·수집·이용 제공 등에 동의하지 않을 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치를 받지 못하는 등 피해를 받을 수 있습니다.';
const consent = [
  {
    title: '개인정보 수집·이용',
    question: '개인정보 취급 및 수집·이용·제공 등의 내용에 대하여 동의하십니까?',
    html: lines(`
      ※개인정보보호법 제15조, 제17조, 제23조, 제24조, 제24조의2
      1. 개인정보 이용 항목 : 동호수, 성명, 생년월일, 주소, 연락처, 차량번호, 영상정보, 텔레비전수상기 보유 여부 등
      2. 개인정보 수집·이용의 목적 : 공동주택관리법령 및 관리규약, 공동주택 관리에 관계된 법령에 따른 관리주체의 업무수행 및 비상시 연락
      ${PURPOSE}
      3. 개인정보의 처리 및 보유기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한날까지
      ${PENALTY}`),
  },
  {
    title: '개인정보의 제3자 제공',
    question: '개인정보의 제3자 제공 동의에 동의하십니까?',
    html: lines(`
      1. 개인정보의 제3자 제공
      - 제공 받는 자 : 한국전력공사, 가스공급사, 한국방송공사, 경찰서, 법원, 지방자치단체, 온라인투표 업체, 선거관리위원회, 보험사, 층간소음관리위원회, 국세청
      - 정보 제공 범위 : 동호수, 성명, 생년월일, 주소, 연락처, 차량번호, 영상정보, 텔레비전수상기 보유 여부 등
      - 제공 받는 자의 이용목적
      ${PURPOSE}
      2. 개인정보의 처리 및 보유기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한날까지
      ${PENALTY}`),
  },
];

const sheets = (d, aptName) => {
  // 두 항목에 모두 동의했을 때만 '동의합니다' 쪽에 서명을 넣는다. 항목별 답은 위의 칸에 그대로 남는다.
  const yes = d.consent.every((c) => c === 'yes');
  return [page(aptName, `${title('입 주 자 명 부')}
    ${headList(d, { hanja: true, work: true })}
    ${family(d, { cols: [famCols.relation, famCols.name, famCols.birth, famCols.note], rows: 4 })}
    ${petTable(d)}
    ${statusLabeled(kind3(d), ownerInfo(d, OWNER_AGREED))}
    ${table([0], `${consentRows(d, consent)}<tr><td class="terms">${center('위와 같이 개인정보정보 취급 및 수집·이용 제공에 동의합니다.')}
      ${right(`☆ 동의합니다. ${signature(yes ? d.signature : null)}${sp(6)}★동의 안합니다. ${signature(yes ? null : d.signature)}`)}</td></tr>`)}`)];
};

export default {
  region: '경상북도',
  versions: [{
    id: 'gyeongbuk-25', year: 2025, revision: '', date: '2025-12-03',
    intro: '2025 경상북도 공동주택관리규약 준칙의 [별지 제1호 서식] 입주자명부를 작성합니다.',
    familyLabel: '가족사항',
    labels: { phone1: '휴대전화', phone2: '전화번호', ...KIND3 },
    fields: { nameHanja: true, work: true, familyBirth: 'date', familyNote: true, pets: true, petKind: true, kindFamily: true },
    hide: ['carType'],
    consentTitle: '개인정보 수집·이용 및 제공 동의',
    consent,
    sheets,
  }],
};
