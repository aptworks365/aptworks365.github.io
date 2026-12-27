// 제주특별자치도 공동주택관리규약 준칙 [별지 제1호 서식] 입주자명부
import {
  page, title, headList, family, famCols, statusLabeled, kind3, ownerInfo, table, signToAgree,
  nationalTerms, AGREE_QUESTION, AGREE_STATEMENT, LAW, KIND3,
} from './parts.js';

const consent = [{
  title: LAW,
  question: AGREE_QUESTION,
  html: nationalTerms({ recipients: '한국전력공사, 가스공급사, 한국방송공사, 경찰서, 법원, 국세청, 지방자치단체, 온라인투표 업체' }),
}];

const sheets = (d, aptName) => [page(aptName, `${title('입 주 자 명 부')}
  ${headList(d, {})}
  ${family(d, { cols: [famCols.relation, famCols.name, famCols.note], rows: 5 })}
  ${statusLabeled(kind3(d), ownerInfo(d))}
  ${table([0], `<tr><td class="terms"><p>※ ${LAW}</p>${consent[0].html}
    ${signToAgree(d, { dateFirst: true, statement: AGREE_STATEMENT, manager: '개인정보 취급자 : 관리사무소장' })}</td></tr>`)}`)];

export default {
  region: '제주특별자치도',
  versions: [{
    id: 'jeju-26', year: 2026, revision: '', date: '2026-04-30',
    intro: '2026 제주특별자치도 공동주택관리규약 준칙의 [별지 제1호 서식] 입주자명부를 작성합니다.',
    familyLabel: '가족사항',
    labels: { phone1: '휴대전화', phone2: '전화번호', ...KIND3 },
    fields: { familyNote: true, kindFamily: true },
    hide: ['carType'],
    consentTitle: '개인정보 수집·이용 및 제공 동의',
    consent,
    consentBySignature: true,
    sheets,
  }],
};
