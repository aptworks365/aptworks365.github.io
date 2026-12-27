// 부산광역시 공동주택관리규약 준칙 [별지 제1호 서식] 입주자등 명부 + [별지 제1-1호 서식] 동의서
import {
  page, title, head, landline, family, famCols, statusLabeled, kind3, ownerInfo, table, lines, ask, center, right, esc, sp, val, signature, LANDLINE, KIND3,
} from './parts.js';

const ITEMS = ['성명', '생년월일', '주소', '연락처<br>(전화번호,휴대전화)', '영상정보', '차량정보<br>(차량번호, 차종)', '텔레비전수상기 보유 여부', '입주자 또는 사용자 여부'];
// 제3자 제공·위탁 칸은 원문도 비어 있다. 관리사무소가 단지에 맞게 적는 칸이다.
const collect = `<table class="rcpt rt"><tbody>
  <tr><td rowspan="2" class="c">수집항목</td><td rowspan="2" class="c">수집·이용 목적</td><td rowspan="2" class="c">보유 및 이용 기간</td><td colspan="3" class="c">제3자 제공 또는 위탁</td><td rowspan="2" class="c">비고</td></tr>
  <tr><td class="c">제공<br>받는 자</td><td class="c">위탁<br>받는 자</td><td class="c">이용<br>목적</td></tr>
  ${ITEMS.map((x, i) => `<tr><td class="c">${x}</td>${i ? '' : `<td rowspan="${ITEMS.length}" class="c">공동주택관리법 제63조 및 제64조 규정에 따른 업무 수행</td><td rowspan="${ITEMS.length}" class="c">입주일로부터 관리비등의 정산을 완료하고 전출한 다음 날까지<br>(※ 차량정보의 경우 등록사유)</td>`}<td></td><td></td><td></td><td></td></tr>`).join('')}</tbody></table>`;
const duties = `<table class="rcpt rt"><tbody><tr><td class="c">관리주체의 업무(공동주택관리법 제63조)</td><td class="c">관리사무소장의 업무(공동주택관리법 제64조)</td></tr>
  <tr><td>${lines(`
    1. 공동주택의 공용부분의 유지ㆍ보수 및 안전관리
    2. 공동주택단지 안의 경비ㆍ청소ㆍ소독 및 쓰레기 수거
    3. 관리비 및 사용료의 징수와 공과금 등의 납부대행
    4. 장기수선충당금의 징수ㆍ적립 및 관리
    5. 관리규약으로 정한 사항의 집행
    6. 입주자대표회의에서 의결한 사항의 집행
    7. 공동주택 관리업무의 공개ㆍ홍보 및 공동시설물의 사용방법에 관한 지도ㆍ계몽
    8. 입주자등의 공동사용에 제공되고 있는 공동주택단지 안의 토지, 부대시설 및 복리시설에 대한 무단 점유행위의 방지 및 위반행위시의 조치
    9. 공동주택단지 안에서 발생한 안전사고 및 도난사고 등에 대한 대응조치
    10. 법 제37조제1항제3호에 따른 하자보수청구 등의 대행`)}</td><td>${lines(`
    1. 입주자대표회의에서 의결하는 다음 업무
    - 공동주택의 운영ㆍ관리ㆍ유지ㆍ보수ㆍ교체ㆍ개량
    - 관리비ㆍ장기수선충당금이나 그 밖의 경비의 청구ㆍ수령ㆍ지출 및 그 금액을 관리하는 업무
    2. 하자의 발견 및 하자보수의 청구, 장기수선계획의 조정, 시설물 안전관리계획의 수립 및 건축물의 안전점검에 관한 업무
    3. 관리사무소 업무의 지휘ㆍ총괄
    4. 법 제63조제1항 각 호 및 이 규칙 제29조 각 호(관리주체의 업무)의 업무를 지휘ㆍ총괄하는 업무
    5. 입주자대표회의 및 법 제15조제1항에 따른 선거관리위원회의 운영에 필요한 업무 원 및 사무처리
    6. 법 제32조제1항에 따른 안전관리계획의 조정`)}</td></tr></tbody></table>`;
const consent = [
  {
    title: '개인정보 수집·이용',
    question: '개인정보 취급 및 수집·이용·제공 등의 내용에 대하여 동의하십니까?',
    html: `<p>※ 개인정보보호법 관련 규정: 제15조, 제16조, 제17조, 제21조, 제23조, 제24조, 제24조의2, 제25조, 제26조</p>${collect}
      <p>※ 개인정보 수집·이용 목적(관리주체 및 관리사무소장의 업무)</p>${duties}`,
  },
  {
    title: '개인정보의 제3자 제공',
    question: '개인정보의 제3자 제공 동의에 동의하십니까?',
    html: lines(`
      ※ 개인정보의 제3자 제공 및 개인정보 처리 업무 위탁
      ○ 제공받는자: 한국전력공사, 가스공급사, 한국방송공사,경찰서, 법원, 지방자치단체, 하자 조사 및 보수등과 관련한 법무법인, 전자투표업체, 회계관리 등의 전산업체, 공동주택 관리관련 웹사이트 및 앱 등을 이용하는 경우의 개인정보업무처리 위수탁 계약자, 국세청
      ○ 제공받는자의 이용목적: 관리비등의 납부 관리 및 체납자에 대한 조치 등과 입주자등 관리, 전자투표 관련 공지 및 투표 실시, 시설물관리 등 공동주택관리업무와 입주자등의 재산상 이익 보호 등
      ○ 개인정보 처리 업무 위탁: 개인정보보호법 제26조에 따라 개인정보처리자가 관리업무를 위하여 제3자에게 개인정보의 처리 업무를 위탁할 수 있으며, 이 경우 정보주체가 확인할 수 있도록 공동주택단지 인터넷 홈페이지 및 동별 게시판에 공개합니다.
      ※ 비동의 시 불이익, 기타안내사항
      ○ 개인정보의 취급·수집·이용 제공 등에 부동의 하실 경우 관리(관리비 부과, 차량 출입, 주민공동시설 이용 등), 비상시(차량파손, 화재 등) 등 적시에 필요한 조치 등을 받지 못해 피해를 받을 수 있습니다.
      ○ 동의를 거부할 권리 또는 필요한 최소한의 정보 외의 개인정보 수집에는 동의하지 않을 수 있습니다.
      ◆ 개인정보의 파기방법(개인정보 보호법 제21조)
      - 전자적 파일: 복원이 불가능하도록 영구 삭제
      - 적자적 파일 외 : 파쇄 또는 소각
      - 파기일 :`),
  },
];

// 생년월일 칸은 원문처럼 주민등록번호 앞자리 모양이다. 뒷자리 첫 숫자는 받지 않으므로 비워 둔다.
const birth = ['생년월일', 230, (f) => `( ${f.birth ? esc(f.birth.replace(/-/g, '').slice(2)) : sp(12)} )-(${sp(3)})******`];

const sheets = (d, aptName) => {
  const [relation, name, , phone] = [famCols.relation, famCols.name, null, famCols.phone];
  const register = page(aptName, `${title('입 주 자 등 명 부')}
    ${head(d, { phones: landline(d), cars: 3, ev: true })}
    ${family(d, { cols: [name, relation, birth, phone], rows: 6 })}
    ${statusLabeled(kind3(d), ownerInfo(d, '※ 소유자 개인정보 기재 시 사용자는 소유자의 동의를 받아야 함', '연락처'))}
    <p class="after">첨부 : [별지 제1-1호 서식] 개인정보 취급 및 개인정보의 수집·이용·제공 등의 동의서</p>`, { cls: 'roomy' });
  const agreementTitle = '<div class="form-title">개인정보취급 및 개인정보의 수집·이용·제공 등의 동의서</div>';
  const first = page(aptName, `${agreementTitle}<div class="consent-sheet">
    <p>${esc(aptName)} 관리사무소는 공동주택관리법 제63조, 제64조에 규정된 업무 수행을 위하여 입주자명부에 기재된 개인정보를 개인정보보호법에 따라 아래와 같이 관리하오니 본 동의서에 서명하여 주시기 바랍니다.</p>
    ${consent[0].html}</div>`, { cls: 'agreement' });
  const second = page(aptName, `<div class="consent-sheet">${consent[1].html}
    <p class="askline">${ask(consent[0].question, d.consent[0])}</p><p class="askline">${ask(consent[1].question, d.consent[1])}</p>
    ${center(`${d.date.getFullYear()}년${sp(4)}${d.date.getMonth() + 1}월${sp(4)}${d.date.getDate()}일`)}
    ${right(`동의자: ${esc(aptName)}${sp(3)}${val(d.dong)}동${sp(2)}${val(d.ho)}호${sp(4)}성명 ${val(d.name)}${sp(3)}${signature(d.signature).replace('(서명)', '(서명 또는 날인)')}`)}
    <p>개인정보 취급자: 관리사무소장</p></div>`, { cls: 'agreement' });
  return [register, first, second];
};

export default {
  region: '부산광역시',
  versions: [{
    id: 'busan-15', year: 2025, revision: '제15차', date: '2025-12-11',
    intro: '2025 부산광역시 공동주택관리규약 준칙(제15차)의 [별지 제1호 서식] 입주자등 명부와 [별지 제1-1호 서식] 개인정보 동의서를 함께 작성합니다.',
    familyLabel: '가족사항',
    labels: { ...LANDLINE, ...KIND3, ownerPhone: '소유자 연락처' },
    fields: { carEv: true, familyBirth: 'date', familyPhone: true, kindFamily: true },
    cars: 3,
    consentTitle: '개인정보취급 및 개인정보의 수집·이용·제공 등의 동의서',
    consent,
    sheets,
  }],
};
