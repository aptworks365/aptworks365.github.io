// 입주민 안내문: 간략 주소로 가는 QR 코드가 든 A4 한 장. 주소는 외부 서비스로 보내지 않고 브라우저 안에서 QR로 바꾼다.
import { qrcode } from '../vendor/qrcode-generator.js';
import { esc } from './formats/common.js';
import { renderPdf } from './pdf.js';

// 이름이 길수록 글자를 줄여 두 줄 안에 들어가게 한다.
const nameSize = (apt) => (apt.length <= 12 ? 52 : apt.length <= 20 ? 42 : 34);

export function noticeSheet(apt, url, qrSrc) {
  const steps = [
    '휴대폰 <b>카메라</b>로 위의 QR 코드를 비춥니다.',
    '화면에 나오는 <b>주소</b>를 누릅니다.',
    '빈칸을 채우고 손가락으로 <b>서명</b>합니다.',
    '<b>작성 완료</b>를 누릅니다.',
    '<b>관리사무소 제출</b>을 누르면 끝납니다.',
  ];
  return `<div class="sheet flyer">
    <div class="flyer-head">
      <div class="flyer-apt" style="font-size:${nameSize(apt)}px">${esc(apt)}</div>
      <div class="flyer-title">입주자명부 작성 안내</div>
    </div>
    <div class="flyer-lead">휴대폰으로 입주자명부를 작성해 주세요.</div>
    <div class="flyer-qr"><img src="${esc(qrSrc)}" alt="작성 페이지 QR 코드"></div>
    <div class="flyer-url"><span>QR 코드가 안 되면 인터넷 주소창에 이렇게 적으세요.</span><b>${esc(url.replace(/^https?:\/\//, ''))}</b></div>
    <table class="flyer-steps">${steps.map((s, i) => `<tr><td class="n"><i>${i + 1}</i></td><td>${s}</td></tr>`).join('')}</table>
    <div class="flyer-foot">작성이 어려우시면 관리사무소에 말씀해 주세요.<b>${esc(apt)} 관리사무소</b></div>
  </div>`;
}

// 인쇄해도 가장자리가 흐려지지 않도록 칸마다 정수 픽셀로 그린다. 둘레 여백 4칸은 QR 규격이다.
function qrImage(url) {
  const qr = qrcode(0, 'Q');
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount(), quiet = 4, cell = 24;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = (n + quiet * 2) * cell;
  const g = canvas.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = '#000';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) g.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
  return canvas.toDataURL('image/png');
}

export const noticeFilename = (apt) => `${apt.replace(/[\\/:*?"<>|\s]+/g, '')}_입주자명부_작성안내문.pdf`;

export async function makeNotice(host, apt, url) {
  const pdf = await renderPdf(host, [noticeSheet(apt, url, qrImage(url))], { creator: `${apt} 관리사무소`, title: '입주자명부 작성 안내', scale: 3 });
  return { blob: pdf.blob, image: pdf.images[0], filename: noticeFilename(apt) };
}
