// 전북특별자치도 공동주택관리규약 준칙 [별지 제1호 서식] 입주자명부
import {
  page, title, head, landline, family, famCols, status, kind2, ownerInfo, OWNER_CONSENT, petTable, table, lines, consentRows, right, shortDate, signer, sp, LANDLINE,
} from './parts.js';

const PENALTY = '※ 비동의시 불이익 : 개인정보의 취급·수집·이용 제공 등에 동의하지 않을 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치를 받지 못하는 등 피해를 받을 수 있습니다.';
const consent = [
  {
    title: '개인정보 수집·이용',
    question: '개인정보 취급 및 수집·이용·제공 등의 내용에 대하여 동의하십니까?',
    html: lines(`
      ※ 「개인정보 보호법」 제15조, 제17조, 제23조, 제24조, 제24조의2
      1. 개인정보 수집·이용의 목적 : 공동주택관리법령 및 관리규약, 공동주택 관리에 관계된 법령에 따른 관리주체의 업무수행 및 비상시 연락
      2. 개인정보 이용 항목 : 동호수, 성명, 생년월일, 주소, 연락처, 차량번호, 영상정보, 텔레비전수상기 보유 여부 등
      3. 개인정보의 처리 및 보유기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한 날까지
      ${PENALTY}`),
  },
  {
    title: '개인정보의 제3자 제공',
    question: '개인정보 제3자 제공 동의에 동의하십니까?',
    html: lines(`
      1. 개인정보의 제3자 제공
      - 제공 받는 자 : 한국전력공사, 가스공급사, 한국방송공사, 경찰서, 법원, 국세청, 지방자치단체, 온라인투표 업체
      - 제공 받는 자의 이용목적
      · 관리비등의 체납자에 대한 조치, 공동주택관리법령 및 규약 위반자에 대한 조치, 공동주택 관련 시스템에서의 입주자등 관리, 온라인투표 관련 공지 및 투표 실시 등
      · 영상정보의 경우 공동주택관리법 시행규칙 제8조제3항 각 호에 정한 경우에만 제공
      · 주민등록번호는 「개인정보 보호법」제24조의2제1항제1호에 따라 공동주택관리법 시행령 제98조제1항 각 호에 정한 사항만 제공
      2. 개인정보를 제공받는 자의 보유·이용기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한 날까지
      ${PENALTY}`),
  },
];

const sheets = (d, aptName) => [page(aptName, `${title('입 주 자 명 부')}
  ${head(d, { phones: landline(d) })}
  ${family(d, { cols: [famCols.relation, famCols.name, famCols.birth, famCols.phone], rows: 4 })}
  ${status(kind2(d, '전세, 월세, 사택 등'), ownerInfo(d, OWNER_CONSENT))}
  ${petTable(d)}
  ${table([0], `${consentRows(d, consent)}<tr><td class="terms"><p class="stmt">위와 같이 개인정보취급 및 수집·이용·제공 등의 내용에 대하여 동의합니다.</p>
    ${right(`${shortDate(d.date)}${sp(8)}${signer(d)}`)}
    ${right(`개인정보 취급자 : 관리사무소장${sp(20)}(서명)`)}</td></tr>`)}`)];

export default {
  region: '전북특별자치도',
  versions: [{
    id: 'jeonbuk-13', year: 2026, revision: '제13차', date: '2026-06-19',
    intro: '2026 전북특별자치도 공동주택관리규약 준칙(제13차)의 [별지 제1호 서식] 입주자명부를 작성합니다.',
    familyLabel: '가족사항',
    labels: LANDLINE,
    fields: { familyBirth: 'date', familyPhone: true, pets: true, petKind: true },
    consentTitle: '개인정보 수집·이용 및 제공 동의',
    consent,
    sheets,
  }],
};
