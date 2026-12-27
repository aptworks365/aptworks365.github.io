// 경상남도 공동주택관리규약 준칙 [별지 제1호 서식] 입주자명부
import {
  page, title, head, twoPhones, family, famCols, statusLabeled, kind2, ownerInfo, table, lines, signature, sp, right,
} from './parts.js';

const consent = [{
  title: '개인정보보호법 제15조,제17조,제23조,제24조',
  question: '개인정보취급 및 개인정보의 수집·이용·제공 등의 내용에 대하여 동의하십니까?',
  html: lines(`
    1. 개인정보 수집·이용의 목적:공동주택관리법령 및 관리규약, 공동주택 관리에 관계된 법령에 따른 관리주체의 업무수행 및 비상시 연락, 공익상 필요
    2. 개인정보의 처리 및 보유기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한 날까지
    3. 개인정보의 제3자 제공
    - 제공 받는 자 : 한국전력공사, 한국방송공사, 가스공급사, 경찰서, 법원, 국세청, 지방자치단체, 온라인투표업체
    - 제공 받는 자의 이용목적 : 관리비등의 체납자에 대한 조치, 공동주택관리법령 및 규약 위반자에 대한 조치, 공동주택관련 시스템에서의 입주자등 관리, 온라인투표관련 공지 및 투표 실시 등
    4. 개인정보 이용 항목 : 동호수, 생년월일, 주소, 연락처, 차량번호, 영상정보, 텔레비전수상기 보유 여부 등
    5. 비동의시 불이익 : 개인정보의 취급·수집·이용 제공 등에 부동의 하실 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치 등을 받지 못해 피해를 받을 수 있습니다.`),
}];

const sheets = (d, aptName) => {
  const yes = d.consent[0] === 'yes';
  return [page(aptName, `${title('입 주 자 명 부')}
    ${head(d, { phones: twoPhones(d) })}
    ${family(d, { cols: [famCols.relation, famCols.name], rows: 3, perRow: 2 })}
    ${statusLabeled(kind2(d, '전세, 월세, 사택등', '<br>'), ownerInfo(d), '구 분')}
    ${table([0], `<tr><td class="terms"><p>※${consent[0].title}</p>${consent[0].html}
      <p class="stmt">- ${consent[0].question}</p>
      ${right(`☆ 동의합니다. ${signature(yes ? d.signature : null)}${sp(6)}★동의 안합니다. ${signature(yes ? null : d.signature)}`)}
      ${right(`▶ 개인정보 취급자 : 관리사무소장${sp(20)}(서명)`)}</td></tr>`)}`)];
};

export default {
  region: '경상남도',
  versions: [{
    id: 'gyeongnam-25', year: 2025, revision: '', date: '2025-11',
    intro: '2025 경상남도 공동주택관리규약 준칙의 [별지 제1호 서식] 입주자명부를 작성합니다.',
    familyLabel: '가족사항',
    fields: {},
    consentTitle: '개인정보 수집·이용 및 제공 동의',
    consent,
    sheets,
  }],
};
