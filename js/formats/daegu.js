// 대구광역시 공동주택관리규약 준칙 [별지 제1호 서식] 입주자 명부
import {
  page, title, head, twoPhones, family, famCols, statusLabeled, kind2, ownerInfo, table, lines, consentRows, center, right, dateLine, signer, sp,
} from './parts.js';

const consent = [
  {
    title: '개인정보 수집·이용',
    question: '개인정보 취급 및 수집·이용 등의 내용에 대하여 동의하십니까?',
    html: lines(`
      ※개인정보보호법 제15조, 제17조, 제23조, 제24조 관련
      1. 개인정보 수집·이용 항목 : 성명, 생년월일, 주소, 연락처, 차량번호, 텔레비전수상기 보유여부
      2. 개인정보 수집·이용 목적 : 온라인투표, 체납관리 및 비상시 연락, 의결권 행사
      3. 개인정보의 보유 및 이용기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한날까지`),
  },
  {
    title: '개인정보의 제3자 제공',
    question: '개인정보의 제3자 제공에 동의하십니까?',
    html: lines(`
      1. 개인정보의 제3자 제공
      - 제공 받는 자 : 한국전력공사, 가스공급사, 경찰서, 법원, 지방자치단체, 중앙공동주택관리지원센터(LH), 온라인투표 업체, 국세청, 한국방송공사, 입주자대표회의, 선거관리위원회, 층간소음관리위원회, 사용자 세대의 입주자(소유자)
      - 제공하는 개인정보의 항목 : 성명, 생년월일, 주소, 연락처, 텔레비전수상기 보유여부, 동호수, 관리비·사용료 체납내역
      - 제공 받는 자의 이용목적 : 관리비등의 체납자에 대한 조치, 공동주택관리법령 및 규약 위반자에 대한 조치, 온라인투표 관련 공지 및 투표 실시, 법 제22조 전자적 방법을 통한 의사결정 등
      * 개인정보의 제3자 제공시 각 개인정보는 제공받는자의 이용목적에 필요한 정보만 제공하여야 한다.
      2. 개인정보를 제공받는 자의 개인정보의 보유 및 이용기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한 날까지`),
  },
];
const PENALTY = '※ 비동의시 불이익 : 개인정보의 취급·수집·이용·제공 등에 동의하지 않을 경우 비상시(차량파손, 급 배수 누출 또는 화재 등) 적시에 필요한 조치를 받지 못하는 등 피해를 받을 수 있습니다.';

const sheets = (d, aptName) => [page(aptName, `${title('입 주 자 명 부')}
  ${head(d, { phones: twoPhones(d) })}
  ${family(d, { cols: [famCols.relation, famCols.name, famCols.birth, famCols.phone], rows: 3 })}
  ${statusLabeled(kind2(d, '전세, 월세, 사택 등', '<br>'), ownerInfo(d))}
  ${table([0], `${consentRows(d, consent)}<tr><td class="terms">${lines(PENALTY)}
    ${center('위와 같이 개인정보정보 취급 및 수집·이용·제공에 동의합니다.')}
    ${right(`${dateLine(d.date)}${sp(10)}${signer(d)}`)}
    ${right(`▶ 개인정보 처리자 : 관리사무소장${sp(20)}(서명)`)}</td></tr>`)}`)];

export default {
  region: '대구광역시',
  versions: [{
    id: 'daegu-14', year: 2025, revision: '제14차', date: '2025-12-03',
    intro: '2025 대구광역시 공동주택관리규약 준칙(제14차)의 [별지 제1호 서식] 입주자 명부를 작성합니다.',
    familyLabel: '가족사항',
    fields: { familyBirth: 'date', familyPhone: true },
    consentTitle: '개인정보 수집·이용 및 제공 동의',
    // 불이익 안내는 원문에서 두 질문 뒤에 한 번 나온다. 작성 화면에서는 고르기 전에 보이도록 두 번째 동의문 끝에 붙인다.
    consent: [consent[0], { ...consent[1], html: consent[1].html + lines(PENALTY) }],
    sheets,
  }],
};
