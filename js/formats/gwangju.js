// 광주광역시 공동주택관리규약 준칙 [별지 제1호 서식] 입주자명부
import { nationalTerms, nationalSheet, AGREE_QUESTION, LAW, LANDLINE } from './parts.js';

const consent = [{
  title: LAW,
  question: AGREE_QUESTION,
  html: nationalTerms({
    recipients: '한국전력공사, 가스공급사, 한국방송공사, 경찰서, 법원, 지방자치단체, 온라인투표 업체, 국세청',
  }),
}];

export default {
  region: '전남광주통합특별시 (옛 광주광역시)',
  versions: [{
    id: 'gwangju-15', year: 2026, revision: '제15차', date: '2026-06-23',
    intro: '2026 광주광역시 공동주택관리규약 준칙(제15차)의 [별지 제1호 서식] 입주자명부를 작성합니다.',
    familyLabel: '가족사항',
    labels: LANDLINE,
    fields: { familyBirth: 'date', familyPhone: true },
    consentTitle: '개인정보 수집·이용 및 제공 동의',
    consent,
    consentBySignature: true,
    sheets: nationalSheet(consent),
  }],
};
