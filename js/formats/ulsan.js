// 울산광역시 공동주택관리규약 준칙 [별지 제1호 서식] 입주자명부
import {
  page, title, head, landline, family, famCols, statusLabeled, kind2, ownerInfo, OWNER_AGREED, table, lines, signToAgree, AGREE_QUESTION, LANDLINE,
} from './parts.js';

const consent = [{
  title: '「개인정보보호법」 제15조, 제17조, 제23조, 제24조',
  question: AGREE_QUESTION,
  html: lines(`
    1. 개인정보 수집·이용의 목적 : 온라인투표, 체납관리, 공동주택관리법령과 관리규약에 따른 관리주체의 업무수행 및 비상시 연락
    2. 개인정보의 처리 및 보유기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한날까지
    3. 개인정보의 제3자 제공
    - 제공 받는 자 : 한국전력공사, 가스공급사, 한국방송공사, 경찰서, 법원, 국세청, 지방자치단체, 온라인 투표업체
    - 제공 받는 자의 이용목적 : 관리비등의 체납자에 대한 조치, 공동주택관리법령과 관리규약 위반자에 대한 조치, 온라인투표 관련 공지및투표실시 등
    ※단, 영상정보의 경우 시행규칙 제8조제3항 각호에 정한 경우에만 제공
    4. 개인정보 이용 항목 : 성명, 생년월일, 주소, 연락처, 차량번호, 영상정보, 텔레비전수상기 보유 여부 등
    5. 비동의시 불이익 : 개인정보의 취급·수집·이용 제공 등에 부동의 하실 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치 등을 받지 못해 피해를 받을 수 있습니다.`),
}];

const sheets = (d, aptName) => [page(aptName, `${title('입 주 자 명 부')}
  ${head(d, { phones: landline(d) })}
  ${family(d, { cols: [famCols.relation, famCols.name], rows: 3, perRow: 2 })}
  ${statusLabeled(kind2(d, '전세, 월세, 사택등'), ownerInfo(d, OWNER_AGREED))}
  ${table([0], `<tr><td class="terms"><p>※${consent[0].title}</p>${consent[0].html}
    ${signToAgree(d, { statement: '- 개인정보취급 및 개인정보의 수집·이용·제공 등의 내용에 대하여 동의합니다.', manager: '개인정보 취급자 : 관리사무소장' })}</td></tr>`)}`)];

export default {
  region: '울산광역시',
  versions: [{
    id: 'ulsan-26', year: 2026, revision: '', date: '2026-02-20',
    intro: '2026 울산광역시 공동주택관리규약 준칙의 [별지 제1호 서식] 입주자명부를 작성합니다.',
    familyLabel: '가족사항',
    labels: LANDLINE,
    fields: {},
    consentTitle: '개인정보 수집·이용 및 제공 동의',
    consent,
    consentBySignature: true,
    sheets,
  }],
};
