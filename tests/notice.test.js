import test from 'node:test';
import assert from 'node:assert/strict';
import { noticeSheet, noticeFilename } from '../js/notice.js';

test('안내문에 아파트명과 주소가 들어가고 입력값은 이스케이프된다', () => {
  const html = noticeSheet('<b>가나</b>아파트', 'https://aptworks365.github.io/r/?abc2345', 'data:image/png;base64,AA');
  assert.ok(html.includes('aptworks365.github.io/r/?abc2345'));
  assert.ok(html.includes('&lt;b&gt;가나&lt;/b&gt;아파트'));
  assert.ok(!html.includes('<b>가나'));
});

test('안내문 파일명에 쓸 수 없는 글자를 뺀다', () => {
  assert.equal(noticeFilename('가나 1/2단지: 아파트'), '가나12단지아파트_입주자명부_작성안내문.pdf');
});
