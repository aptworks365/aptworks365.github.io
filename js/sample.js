// 미리보기와 테스트 작성에 쓰는 가상의 예시 내용
export const SAMPLE = {
  dong: '101', ho: '1203', name: '홍길동', nameHanja: '洪吉童', birth: '1980-05-17', phone1: '010-1234-5678', phone2: '', email: 'hong@example.com',
  work: { name: '예시상사', phone: '02-123-4567' }, tv: 'yes', voter: '홍길동', evac: 'no',
  cars: [{ no: '12가3456', type: '쏘나타', tag: '0123', owner: '홍길동', ev: true }, { no: '', type: '' }],
  family: [
    { relation: '배우자', name: '김영희', birth: '1982', phone: '010-2345-6789', disabled: false },
    { relation: '자녀', name: '홍철수', birth: '2010', phone: '', disabled: true },
    { relation: '모', name: '박순자', birth: '1955', phone: '', disabled: false, note: '주말 거주' },
    { relation: '자녀', name: '홍아기', birth: '2023', phone: '', disabled: false },
  ],
  pets: 'yes',
  petInfo: { dog: { on: true, kind: '말티즈', count: '1', reg: '410000000000000' }, cat: { on: false, kind: '', count: '' }, etc: { on: false, kind: '', count: '' } },
  petAgree: true,
  kind: 'user', userType: '전세', lease: { from: '2026-03-01', to: '2028-02-29' },
  owner: { name: '이소유', phone: '010-9876-5432', address: '경기도 성남시 분당구 예시로 00', rep: '', manager: '' },
  facilities: { tv: true, alarm: true, camera: false },
  note: '',
  consent: ['yes', 'yes', 'yes'],
};
export const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// 가족의 생년월일을 받는 서식(fields.familyBirth === 'date')에는 생년 대신 날짜를 넣는다.
export const sampleData = (now = new Date(), fields = {}) => ({
  ...SAMPLE, moveIn: isoDate(now), date: now, signature: null,
  family: SAMPLE.family.map((f) => ({ ...f, birth: fields.familyBirth === 'date' ? `${f.birth}-03-15` : f.birth })),
});
