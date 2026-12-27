// 서식 파일들이 함께 쓰는 도우미. 서식에 들어가는 사용자 입력은 모두 esc()를 거친다.
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const sp = (n) => '&nbsp;'.repeat(n);
export const box = (on) => `<span class="chk">${on ? '✓' : ''}</span>`;
export const val = (s) => `<span class="val">${esc(s)}</span>`;

// 세로쓰기 칸: 글자마다 줄을 바꾼다.
export const side = (s) => [...s].join('<br>');

export function fmtDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${y}. ${+m}. ${+d}.`;
}

export const dateLine = (date) => `${date.getFullYear()} 년${sp(4)}${date.getMonth() + 1} 월${sp(4)}${date.getDate()} 일`;

export const signature = (url) => `<span class="sig-slot">${url ? `<img src="${esc(url)}" alt="">` : ''}</span>(서명)`;

export function carLine(car) {
  const { no = '', type = '' } = car || {};
  return `${val(no)}${no || type ? sp(2) : ''}(차종 : ${val(type)}${type ? '' : sp(24)})`;
}

export function petLine(d, key, label, kindLabel) {
  const p = (d.pets === 'yes' && d.petInfo[key]) || { on: false, kind: '', count: '' };
  return `${box(p.on)}${label} : ${kindLabel}(<span class="val">&nbsp;${p.on ? esc(p.kind) : ''}&nbsp;</span>),&nbsp; 마리수(<span class="val">&nbsp;${p.on ? esc(p.count) : ''}&nbsp;</span>)`;
}

// 취약대상자 수: 노인(만 65세 이상)·영유아(만 6세 이하). 세대주는 생년월일, 세대원은 생년(작성 연도 - 생년)으로 계산한다.
export function countVulnerable(d) {
  const now = d.date;
  const ages = [];
  if (d.birth) {
    const [by, bm, bd] = d.birth.split('-').map(Number);
    ages.push(now.getFullYear() - by - ((now.getMonth() + 1 < bm || (now.getMonth() + 1 === bm && now.getDate() < bd)) ? 1 : 0));
  }
  d.family.forEach((f) => { if (/^\d{4}$/.test(f.birth)) ages.push(now.getFullYear() - Number(f.birth)); });
  return {
    old: ages.filter((a) => a >= 65).length,
    baby: ages.filter((a) => a >= 0 && a <= 6).length,
    disabled: d.family.filter((f) => f.disabled).length,
  };
}
