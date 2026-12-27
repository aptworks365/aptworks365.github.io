// 서식 HTML을 A4 PDF로 만든다. 모든 처리는 브라우저 안에서만 이루어진다.
const PAGE = { w: 210, h: 297, margin: 6 };

export async function renderPdf(host, sheets, { password, creator, title = '입주자 명부', scale = 2 }) {
  const { jsPDF } = window.jspdf;
  const options = { orientation: 'portrait', unit: 'mm', format: 'a4' };
  if (password) options.encryption = { userPassword: password, ownerPassword: password, userPermissions: ['print'] };
  const pdf = new jsPDF(options);
  const images = [];
  try {
    for (let i = 0; i < sheets.length; i++) {
      host.innerHTML = sheets[i];
      await Promise.all([...host.querySelectorAll('img')].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; }))));
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const shot = await window.html2canvas(host.firstElementChild, { scale, backgroundColor: '#ffffff', logging: false });
      let w = PAGE.w - PAGE.margin * 2, h = w * shot.height / shot.width;
      if (h > PAGE.h - PAGE.margin * 2) { h = PAGE.h - PAGE.margin * 2; w = h * shot.width / shot.height; }
      const img = shot.toDataURL('image/jpeg', 0.92);
      if (i) pdf.addPage();
      pdf.addImage(img, 'JPEG', (PAGE.w - w) / 2, PAGE.margin, w, h);
      images.push(img);
    }
  } finally {
    host.innerHTML = '';
  }
  pdf.setProperties({ title, creator });
  return { base64: pdf.output('datauristring').split(',')[1], blob: pdf.output('blob'), images };
}

// 작성일(yymmdd)_동_호_입주자명_작성시간(hhmmss).pdf — apps-script/Code.gs 의 NAME_PATTERN 과 맞춘다.
export function pdfFilename({ dong, ho, name }, t = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const safe = name.trim().replace(/[\\/:*?"<>|\s_]+/g, '').slice(0, 20) || '이름없음';
  return `${pad(t.getFullYear() % 100)}${pad(t.getMonth() + 1)}${pad(t.getDate())}_${dong}동_${ho}호_${safe}_${pad(t.getHours())}${pad(t.getMinutes())}${pad(t.getSeconds())}.pdf`;
}
