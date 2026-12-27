// 강원특별자치도 공동주택관리규약 준칙 [별지 제1호 서식] 입주자명부
import {
  page, title, head, landline, family, famCols, kind3, ownerInfo, pet, table, lines, signToAgree, box, val, sp, AGREE_QUESTION, LANDLINE, KIND3,
} from './parts.js';

const consent = [{
  title: '「개인정보 보호법」 제15조, 제17조, 제23조, 제24조',
  question: AGREE_QUESTION,
  html: lines(`
    1. 개인정보 수집·이용의 목적 : 온라인투표, 체납관리 및 비상시 연락
    2. 개인정보의 처리 및 보유기간 : 입주일로부터 관리비등의 정산을 완료하고 전출한날까지
    3. 개인정보의 제3자 제공
    - 제공 받는 자 : 한국전력공사, 가스공급사, 경찰서, 법원, 지방자치단체, 한국방송공사, 국세청
    - 제공 받는 자의 이용목적 : 관리비등의 체납자에 대한 조치 등
    4. 개인정보 이용 항목 : 성명, 생년월일, 주소, 연락처, 영상, 텔레비전수상기 보유 여부 등
    5. 비동의시 불이익 : 개인정보의 취급·수집·이용 제공 등에 부동의 하실 경우 비상시(차량파손, 급배수 누출 또는 화재 등) 적시에 필요한 조치 등을 받지 못해 피해를 받을 수 있습니다.`),
}];

const sheets = (d, aptName) => {
  const line = (key, name) => `${box(pet(d, key))}${name} (마릿수 : ${val(pet(d, key)?.count)}${sp(4)})`;
  return [page(aptName, `${title('입 주 자 명 부')}
    ${head(d, { phones: landline(d) })}
    ${family(d, { cols: [famCols.relation, famCols.name, famCols.birth, famCols.phone], rows: 3 })}
    ${table([50, 270, 62, 0], `<tr><td class="side">입주<br>현황</td><td class="ln">${kind3(d, ['<br>', '<br>'])}</td><td class="lbl">사용자<br>기재</td><td class="ln">${ownerInfo(d)}</td></tr>`)}
    ${table([50, 270, 0], `<tr><td rowspan="2" class="side">반려<br>동물</td><td colspan="2">${box(d.pets === 'no')}사육(양육) 하지 않음</td></tr>
      <tr><td>${box(d.pets === 'yes')}사육(양육) 하고 있음</td><td class="ln">${line('dog', '개')}<br>${line('cat', '고양이')}<br>${line('etc', `기타 : 종류 ${val(pet(d, 'etc')?.kind)}${sp(4)}`)}</td></tr>`)}
    ${table([0], `<tr><td class="terms"><p>※ ${consent[0].title}</p>${consent[0].html}
      ${signToAgree(d, { statement: '- 개인정보취급 및 개인정보의 수집·이용·제공 등의 내용에 대하여 동의합니다.', manager: '▶ 개인정보 처리자 : 관리사무소장' })}</td></tr>`)}`)];
};

export default {
  region: '강원특별자치도',
  versions: [{
    id: 'gangwon-15', year: 2026, revision: '제15차', date: '2026-07-09',
    intro: '2026 강원특별자치도 공동주택관리규약 준칙(제15차)의 [별지 제1호 서식] 입주자명부를 작성합니다.',
    familyLabel: '가족사항',
    labels: { ...LANDLINE, ...KIND3, petCount: '마릿수' },
    fields: { familyBirth: 'date', familyPhone: true, pets: true, kindFamily: true },
    consentTitle: '개인정보 수집·이용 및 제공 동의',
    consent,
    consentBySignature: true,
    sheets,
  }],
};
