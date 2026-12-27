// 충청북도 공동주택관리규약 준칙 [별지 제1호 서식] 입주자명부
import {
  page, title, headList, family, famCols, kind3, ownerVal, table, side, lines, consentRows, center, right, dateLine, signer, sp, KIND3,
} from './parts.js';

const PENALTY = '※ 비동의시 불이익 : 개인정보의 취급·수집·이용 제공 등에 부동의 하실 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치 등을 받지 못해 피해를 받을 수 있습니다.';
const consent = [
  {
    title: '개인정보 수집·이용',
    question: '개인정보 취급 및 수집·이용·제공 등의 내용에 대하여 동의하십니까?',
    html: lines(`
      ※ 「개인정보 보호법」제15조, 제17조, 제23조, 제24조
      1. 개인정보 이용 항목 : 성명, 생년월일, 주소, 연락처, 영상정보, 텔레비전수상기 보유여부 등
      2. 개인정보 수집·이용의 목적 : 공동주택관리법령 및 관리규약, 공동주택 관리와 관련한 법령에 따른 관리주체의 업무, 온라인투표, 체납관리 및 비상시 연락
      3. 개인정보의 처리 및 보유기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한 날까지
      ${PENALTY}`),
  },
  {
    title: '개인정보의 제3자 제공',
    question: '개인정보의 제3자 제공 동의에 동의하십니까?',
    html: lines(`
      1. 개인정보의 제3자 제공
      - 제공 받는 자 : 한국전력공사, 가스공급사, 한국방송공사, 경찰서, 법원, 지방자치단체, 국세청
      - 정보 제공 범위 : 성명, 생년월일, 주소, 연락처, 영상정보 등
      - 제공 받는 자의 이용목적 : 관리비 등의 체납자에 대한 조치 등
      2. 개인정보의 처리 및 보유기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한 날까지
      ${PENALTY}`),
  },
];

const sheets = (d, aptName) => [page(aptName, `${title('입 주 자 명 부')}
  ${headList(d, { hanja: true, work: true })}
  ${family(d, { cols: [famCols.relation, famCols.name, famCols.birth, famCols.note], rows: 6 })}
  ${table([50, 0], `<tr><td class="side">${side('입주형태')}</td><td class="ln">${kind3(d, ['<br>', '<br>'])}</td></tr>
    <tr><td class="side">${side('소유자')}</td><td class="ln"><span class="small">※ 소유자가 아닌 경우 사용자가 기재합니다.</span><br>◦ 성명 : ${ownerVal(d, 'name')}<br>◦ 주소 : ${ownerVal(d, 'address')}<br>◦ 전화 : ${ownerVal(d, 'phone')}</td></tr>`)}
  ${table([0], `${consentRows(d, consent)}<tr><td class="terms">${center('위와 같이 개인정보 취급 및 수집·이용·제공에 동의합니다.')}
    ${right(`${dateLine(d.date)}${sp(10)}${signer(d)}`)}
    ${right(`▶ 개인정보 처리자 : 관리사무소장${sp(20)}(인)`)}</td></tr>`)}`)];

export default {
  region: '충청북도',
  versions: [{
    id: 'chungbuk-21', year: 2026, revision: '제21차', date: '2026-06-30',
    intro: '2026 충청북도 공동주택관리규약 준칙(제21차)의 [별지 제1호 서식] 입주자명부를 작성합니다.',
    familyLabel: '가족사항',
    labels: { phone1: '휴대전화', phone2: '전화번호', status: '입주형태', ...KIND3 },
    fields: { nameHanja: true, work: true, familyBirth: 'date', familyNote: true, kindFamily: true },
    hide: ['carType'],
    consentTitle: '개인정보 수집·이용 및 제공 동의',
    consent,
    sheets,
  }],
};
