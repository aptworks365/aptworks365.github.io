// 인천광역시 공동주택관리규약 준칙 [별지 제1호 서식] 입주자등 명부
import { nationalTerms, nationalSheet, AGREE_QUESTION, LAW, LANDLINE } from './parts.js';

const consent = [{
  title: LAW,
  question: AGREE_QUESTION,
  html: nationalTerms({
    recipients: '한국전력공사, 가스공급사, 한국방송공사, 국세청, 경찰서, 법원, 지방자치단체, 온라인투표 업체',
    article: '제97조제1항',
    extra: '※ 입주자등은 개인정보 수집에 필요한 최소한의 정보 외의 개인정보 수집에는 동의하지 않을 수 있습니다(개인정보 보호법 제16조 제2항)',
  }),
}];

export default {
  region: '인천광역시',
  versions: [{
    id: 'incheon-12', year: 2026, revision: '제12차', date: '2026-02-25',
    intro: '2026 인천광역시 공동주택관리규약 준칙(제12차)의 [별지 제1호 서식] 입주자등 명부를 작성합니다.',
    familyLabel: '가족사항',
    labels: LANDLINE,
    fields: { familyBirth: 'date', familyPhone: true },
    consentTitle: '개인정보 수집·이용 및 제공 동의',
    consent,
    consentBySignature: true,
    sheets: nationalSheet(consent, { heading: '입 주 자 등 명 부' }),
  }],
};
