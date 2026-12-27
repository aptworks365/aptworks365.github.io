import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS, findFormat } from '../js/formats/index.js';
import { sampleData } from '../js/sample.js';
import { toAptName } from '../js/names.js';

const ready = REGIONS.flatMap((r) => r.versions).filter((v) => !v.pending);
const render = (id, over = {}) => findFormat(id).sheets({ ...sampleData(new Date(2026, 11, 27), findFormat(id).fields), ...over }, '가나아파트').join('');

test('서식 id 는 겹치지 않고 서버가 받는 형식이다', () => {
  const ids = REGIONS.flatMap((r) => r.versions).map((v) => v.id);
  assert.equal(new Set(ids).size, ids.length);
  ids.forEach((id) => assert.match(id, /^[a-z]+-\d{1,3}$/));
  assert.equal(findFormat('gyeonggi-1'), null);
});

test('모든 서식이 아파트명을 넣고 입력값을 이스케이프한다', () => {
  for (const { id } of ready) {
    const html = render(id, { name: '<img src=x onerror=1>' });
    assert.ok(html.includes('가나아파트'), id);
    assert.ok(!html.includes('<img src=x'), id);
    assert.ok(!html.includes('undefined'), id);
  }
});

test('차수마다 준칙 원문의 차이를 반영한다', () => {
  const [a, b, c] = ['gyeonggi-20', 'gyeonggi-21', 'gyeonggi-23'].map((id) => render(id));
  assert.ok(!a.includes('전자우편') && b.includes('전자우편') && c.includes('전자우편'));
  assert.ok(!a.includes('한국방송공사') && b.includes('한국방송공사') && c.includes('한국방송공사'));
  assert.ok(!a.includes('취<br>약') && !b.includes('취<br>약') && c.includes('취<br>약'));
  assert.equal(findFormat('gyeonggi-20').sheets(sampleData(), 'x').length, 1);
  assert.equal(findFormat('gyeonggi-23').sheets(sampleData(), 'x').length, 2);
});

test('서울 제17차는 동의하지 않으면 동의자 이름을 넣지 않는다', () => {
  const signer = /동의자(&nbsp;)*<span class="val">홍길동/;
  assert.match(render('seoul-17', { consent: ['yes'] }), signer);
  assert.doesNotMatch(render('seoul-17', { consent: ['no'] }), signer);
});

test('가족이 많아도 모두 들어간다', () => {
  const family = Array.from({ length: 9 }, (_, i) => ({ relation: '자녀', name: `가족${i}`, birth: '', phone: '', disabled: false }));
  for (const { id } of ready) family.forEach((f) => assert.ok(render(id, { family }).includes(f.name), `${id} ${f.name}`));
});

test('관리소명에서 아파트명을 얻는다', () => {
  assert.equal(toAptName(' 가나아파트  관리사무소 '), '가나아파트');
  assert.equal(toAptName('가나아파트'), '가나아파트');
  assert.equal(toAptName('관리사무소'), '');
});
