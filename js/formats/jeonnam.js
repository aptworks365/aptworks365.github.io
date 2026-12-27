// 전라남도 공동주택관리규약 준칙 [별지 제1호 서식] 입주자명부
import { nationalTerms, nationalSheet, AGREE_QUESTION, LAW, LANDLINE } from './parts.js';

const consent = [{
  title: LAW,
  question: AGREE_QUESTION,
  html: nationalTerms({
    recipients: '한국전력공사, 가스공급사, 한국방송공사, 경찰서, 법원, 국세청, 지방자치단체, 전자(온라인)투표 업체',
  }),
}];

export default {
  region: '전남광주통합특별시 (옛 전라남도)',
  versions: [{
    id: 'jeonnam-25', year: 2025, revision: '', date: '2025-11',
    intro: '2025 전라남도 공동주택관리규약 준칙의 [별지 제1호 서식] 입주자명부를 작성합니다.',
    familyLabel: '가족사항',
    labels: LANDLINE,
    fields: { familyBirth: 'date', familyPhone: true },
    consentTitle: '개인정보 수집·이용 및 제공 동의',
    consent,
    consentBySignature: true,
    sheets: nationalSheet(consent),
  }],
};
