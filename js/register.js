// 입주자명부 작성 페이지. 폼 동작은 판교대방노블랜드 입주자명부 작성 페이지에서 옮겨 왔다.
//   r/?코드                          관리소가 발급한 간략 주소
//   r/?preview=1&apt=…&format=…     생성 페이지의 미리보기(제출 불가)
import { findFormat } from './formats/index.js';
import { hasApi, loadPage, submitPdf } from './api.js';
import { renderPdf, pdfFilename } from './pdf.js';
import { sampleData, isoDate } from './sample.js';
import { toAptName } from './names.js';

const $ = (id) => document.getElementById(id);
const now = new Date();
const todayIso = isoDate(now);

async function resolvePage() {
  const params = new URLSearchParams(location.search);
  if (params.get('preview')) {
    return { preview: true, apt: toAptName(params.get('apt')) || '○○아파트', format: findFormat(params.get('format')) };
  }
  const code = location.search.slice(1).split(/[&=]/)[0].toLowerCase();
  if (!/^[a-z0-9]{7}$/.test(code)) throw new Error('주소가 올바르지 않습니다. 관리사무소에서 받은 주소를 다시 확인해 주세요.');
  if (!hasApi()) throw new Error('제출 서버가 아직 설정되지 않았습니다. 관리사무소에 문의해 주세요.');
  try {
    const page = await loadPage(code);
    return { code, apt: page.apt, password: page.pdfPassword, format: findFormat(page.format) };
  } catch (err) {
    throw err.fromServer ? err : new Error('인터넷 연결을 확인한 뒤 새로 고쳐 주세요.');
  }
}

function fail(message) {
  $('loading').hidden = true;
  $('pageErrorText').textContent = message;
  $('pageError').hidden = false;
}

resolvePage().then((page) => {
  if (!page.format) throw new Error('이 페이지의 서식을 찾을 수 없습니다. 관리사무소에 문의해 주세요.');
  start(page);
}).catch((err) => { console.error(err); fail(err.message); });

function start(page) {
const { format } = page;
const hidden = format.hide || [];
buildCars();
$('userTypes').innerHTML = (format.userTypes || []).map((t) => `<label class="choice"><input type="radio" name="userType" value="${t}"> ${t}</label>`).join('');
$('evacNotes').innerHTML = format.evacNotes || '';
document.title = `${page.apt} 입주자명부 작성`;
$('aptName').textContent = page.apt;
$('formatIntro').textContent = format.intro;
$('familyTitle').textContent = format.familyLabel;
$('consentTitle').textContent = format.consentTitle;
Object.entries(format.labels || {}).forEach(([key, label]) => {
  document.querySelectorAll(`[data-label="${key}"]`).forEach((el) => { el.textContent = label; el.hidden = !label; });
  document.querySelectorAll(`[data-placeholder="${key}"]`).forEach((el) => { el.placeholder = label; });
});
format.consent.forEach((c, i) => {
  $(`consentText${i + 1}`).innerHTML = `<p><b>${c.title}</b></p>${c.html}`;
  $(`consentQ${i + 1}`).textContent = c.question;
});
document.querySelectorAll('[data-field]').forEach((el) => { el.hidden = !format.fields[el.dataset.field]; });
document.querySelectorAll('[data-hide]').forEach((el) => { el.hidden = hidden.includes(el.dataset.hide); });
$('consentPart2').hidden = format.consent.length < 2;
$('consentPart3').hidden = format.consent.length < 3;
$('sigPart').hidden = Boolean(format.noSignature);
$('previewNote').hidden = !page.preview;
$('loading').hidden = true;
$('content').hidden = false;
$('birth').max = todayIso;
$('today').textContent = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;

// 차량: 서식의 칸 수(format.cars)만큼 줄을 만든다.
function buildCars() {
  const count = format.cars || 2;
  $('carMax').textContent = count;
  $('cars').innerHTML = Array.from({ length: count }, (_, i) => i + 1).map((n) => `<div class="car-item">
    <div class="car-row"><input type="text" id="car${n}" placeholder="차량번호${n === 1 ? ' 예) 12가3456' : ''}" aria-label="차량번호 ${n}"><input type="text" id="carType${n}" placeholder="차종" data-placeholder="carType" data-hide="carType" aria-label="차종 ${n}"></div>
    <div class="car-row" data-field="carDetail"><input type="text" id="carTag${n}" placeholder="비표번호(주차 스티커 번호)" aria-label="비표번호 ${n}"><input type="text" id="carOwner${n}" placeholder="차주(법인차량은 법인명)" aria-label="차주 ${n}"></div>
    <div class="car-checks"><label data-field="carEv"><input type="checkbox" id="carEv${n}"> 전기차</label><label data-field="carDetail"><input type="checkbox" id="carDisabled${n}"> 장애인 차량</label></div>
  </div>`).join('');
}

// 가족사항: 한 칸으로 시작해 계속 추가
const fam = $('family');
function renumberFamily() {
  const items = [...fam.querySelectorAll('.fam-item')];
  items.forEach((it, i) => {
    it.querySelector('.fam-no').textContent = `${format.familyLabel === '세대원' ? '세대원' : '가족'} ${i + 1}`;
    it.querySelector('.famDel').style.visibility = items.length > 1 ? 'visible' : 'hidden';
  });
}
function addFamily(focus) {
  const it = document.createElement('div');
  it.className = 'fam-item';
  const byDate = format.fields.familyBirth === 'date';
  it.innerHTML = `<div class="fam-head"><span class="fam-no"></span><button type="button" class="famDel">삭제</button></div>
    <div class="fam-grid">
      <div><label>세대주와 관계</label><input type="text" class="famRel" placeholder="예) 배우자, 자녀"></div>
      <div><label>성명</label><input type="text" class="famName"></div>
      <div data-field="familyBirth"><label>${byDate ? '생년월일' : '생년'} <small style="font-weight:400;color:var(--muted)">(선택)</small></label>${byDate ? `<input type="date" class="famBirth" max="${todayIso}">` : '<input type="text" class="famBirth" inputmode="numeric" maxlength="4" placeholder="예) 1985">'}</div>
      <div data-field="familyPhone"><label>연락처</label><input type="tel" class="famPhone" inputmode="tel" placeholder="010-0000-0000"></div>
      <div data-field="familyNote"><label>비고 <small style="font-weight:400;color:var(--muted)">(선택)</small></label><input type="text" class="famNote"></div>
      <label class="fam-dis" data-field="familyDisabled"><input type="checkbox" class="famDis"> 장애인 <small style="font-weight:400;color:var(--muted)">(선택)</small></label>
    </div>`;
  if (!byDate) it.querySelector('.famBirth').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
  it.querySelector('.famPhone').addEventListener('input', (e) => { e.target.value = fmtPhone(e.target.value); });
  it.querySelector('.famDel').addEventListener('click', () => { it.remove(); renumberFamily(); });
  it.querySelectorAll('[data-field]').forEach((el) => { el.hidden = !format.fields[el.dataset.field]; });
  fam.appendChild(it);
  renumberFamily();
  if (focus) { it.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => it.querySelector('.famRel').focus({ preventScroll: true }), 300); }
}

// 입주현황: 사용자일 때 소유자 정보
const kindVal = () => (document.querySelector('input[name=kind]:checked') || {}).value;
document.querySelectorAll('input[name=kind]').forEach((el) => el.addEventListener('change', () => {
  $('ownerBox').classList.toggle('show', kindVal() === 'user');
  clearErr('kind');
}));

// 동의 여부
const consentVal = (n) => (document.querySelector(`input[name=${n}]:checked`) || {}).value;

// 반려동물: 사육 '예'일 때 사육정보
const petVal = () => (document.querySelector('input[name=petYn]:checked') || {}).value;
document.querySelectorAll('input[name=petYn]').forEach((el) => el.addEventListener('change', () => {
  $('petBox').classList.toggle('show', petVal() === 'yes');
}));
// 수를 적으면 체크, 숫자만
[['petDog', 'petDogN'], ['petCat', 'petCatN'], ['petEtc', 'petEtcN']].forEach(([c, n]) =>
  $(n).addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 2); if (e.target.value) $(c).checked = true; }));
[['petDog', 'petDogKind'], ['petCat', 'petCatKind'], ['petEtc', 'petEtcKind']].forEach(([c, k]) =>
  $(k).addEventListener('input', (e) => { if (e.target.value.trim()) $(c).checked = true; }));
['consent1', 'consent2', 'consent3'].forEach((n) => document.querySelectorAll(`input[name=${n}]`).forEach((el) =>
  el.addEventListener('change', () => { clearErr(n); })));

// 전화번호 자동 하이픈
function fmtPhone(v) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.startsWith('02')) {
    if (d.length <= 2) return d;
    if (d.length <= 5) return `${d.slice(0, 2)}-${d.slice(2)}`;
    if (d.length <= 9) return `${d.slice(0, 2)}-${d.slice(2, 5)}-${d.slice(5)}`;
    return `${d.slice(0, 2)}-${d.slice(2, 6)}-${d.slice(6, 10)}`;
  }
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}-${d.slice(3)}`;
  if (d.length <= 10) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}
addFamily(false);
$('famAdd').addEventListener('click', () => addFamily(true));
['phone1', 'phone2', 'ownerPhone', 'workPhone'].forEach((id) => $(id).addEventListener('input', (e) => { e.target.value = fmtPhone(e.target.value); }));
['dong', 'ho'].forEach((id) => $(id).addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 5); }));

// 오류 표시 해제
function fld(key) { return document.querySelector(`[data-req="${key}"]`); }
function clearErr(key) { const f = fld(key); if (f) f.classList.remove('invalid'); }
document.querySelectorAll('[data-req] input').forEach((el) =>
  el.addEventListener('input', () => clearErr(el.closest('[data-req]').dataset.req)));

// ===== 서명 패드 =====
const canvas = $('sig');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
let drawing = false, signed = false, last = null;
function sizeCanvas() {
  const r = canvas.getBoundingClientRect();
  if (!r.width) return;
  const keep = signed ? canvas.toDataURL() : null;
  const dpr = Math.max(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#000';
  if (keep) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, r.width, r.height); img.src = keep; }
}
sizeCanvas();
let rT; window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(sizeCanvas, 150); });
const pt = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault(); canvas.setPointerCapture(e.pointerId);
  drawing = true; last = pt(e);
  ctx.beginPath(); ctx.arc(last.x, last.y, 1.3, 0, Math.PI * 2); ctx.fillStyle = '#000'; ctx.fill();
});
canvas.addEventListener('pointermove', (e) => {
  if (!drawing) return;
  const p = pt(e);
  ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
  last = p;
  if (!signed) { signed = true; $('sigWrap').classList.add('signed'); clearErr('sig'); }
});
const end = () => { drawing = false; };
canvas.addEventListener('pointerup', end);
canvas.addEventListener('pointercancel', end);
$('sigClear').addEventListener('click', () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  signed = false; $('sigWrap').classList.remove('signed');
});

// 서명 이미지: 여백을 잘라낸 PNG
function trimmedSignature() {
  const w = canvas.width, h = canvas.height;
  const data = ctx.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (data[(y * w + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return null;
  const m = 8; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
  const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
  c.getContext('2d').drawImage(canvas, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

// ===== 검증 =====
function validate() {
  const bad = [];
  const v = (id) => $(id).value.trim();
  if (!v('dong') || !v('ho')) bad.push('dongho');
  if (!v('moveIn')) bad.push('moveIn');
  if (!v('name')) bad.push('name');
  if (!v('birth')) bad.push('birth');
  if (v('phone1').replace(/\D/g, '').length < 9) bad.push('phone1');
  if (format.fields.email && v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) bad.push('email');
  if (!kindVal()) bad.push('kind');
  if (kindVal() === 'user' && !v('ownerName')) bad.push('ownerName');
  format.consent.forEach((_, i) => { if (!consentVal(`consent${i + 1}`)) bad.push(`consent${i + 1}`); });
  // 서명이 곧 동의인 서식에서는 동의하지 않으면 서명을 받지 않는다.
  if (!format.noSignature && !signed && !(format.consentBySignature && consentVal('consent1') === 'no')) bad.push('sig');
  document.querySelectorAll('[data-req]').forEach((f) => f.classList.toggle('invalid', bad.includes(f.dataset.req)));
  if (bad.length) {
    const first = fld(bad[0]);
    first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const inp = first.querySelector('input'); if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 300);
  }
  return bad.length === 0;
}

// ===== 입력 내용 모으기 =====
const text = (id) => $(id).value.trim();
const picked = (name) => document.querySelector(`input[name=${name}]:checked`)?.value;
function collect() {
  const { familyBirth, familyPhone, familyDisabled, familyNote, email, note } = format.fields;
  return {
    dong: text('dong'), ho: text('ho'), moveIn: text('moveIn'), name: text('name'), birth: text('birth'),
    nameHanja: text('nameHanja'), work: { name: text('workName'), phone: text('workPhone') }, tv: picked('tv'),
    phone1: text('phone1'), phone2: text('phone2'), email: email ? text('email') : '',
    cars: Array.from({ length: format.cars || 2 }, (_, i) => i + 1).map((n) => ({
      no: text(`car${n}`), type: text(`carType${n}`), tag: text(`carTag${n}`), owner: text(`carOwner${n}`), ev: $(`carEv${n}`).checked, disabled: $(`carDisabled${n}`).checked,
    })),
    family: [...document.querySelectorAll('.fam-item')].map((it) => ({
      relation: it.querySelector('.famRel').value.trim(), name: it.querySelector('.famName').value.trim(),
      birth: familyBirth ? it.querySelector('.famBirth').value.trim() : '',
      phone: familyPhone ? it.querySelector('.famPhone').value.trim() : '',
      note: familyNote ? it.querySelector('.famNote').value.trim() : '',
      disabled: Boolean(familyDisabled) && it.querySelector('.famDis').checked,
    })).filter((f) => f.relation || f.name || f.birth || f.phone || f.note || f.disabled),
    pets: petVal(),
    petInfo: Object.fromEntries([['dog', 'petDog'], ['cat', 'petCat'], ['etc', 'petEtc']].map(([k, id]) =>
      [k, { on: $(id).checked, kind: text(`${id}Kind`), count: text(`${id}N`), reg: k === 'dog' ? text('petDogReg') : '' }])),
    petAgree: $('petAgree').checked,
    kind: kindVal(), userType: picked('userType'), lease: { from: text('leaseFrom'), to: text('leaseTo') },
    owner: { name: text('ownerName'), phone: text('ownerPhone'), address: text('ownerAddr'), rep: text('ownerRep'), manager: text('ownerManager') },
    voter: text('voter'), evac: picked('evac'),
    facilities: { tv: $('facTv').checked, alarm: $('facAlarm').checked, camera: $('facCamera').checked },
    note: note ? text('note') : '',
    consent: format.consent.map((_, i) => consentVal(`consent${i + 1}`)),
    signature: format.noSignature ? null : trimmedSignature(),
    date: new Date(),
  };
}

// ===== 작성 완료: PDF를 만든다 =====
let made = null;
$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validate()) return;
  const btn = $('makePdf');
  btn.disabled = true; btn.textContent = '잠시만 기다려 주세요…';
  try {
    const data = collect();
    const pdf = await renderPdf($('sheetHost'), format.sheets(data, page.apt), { password: page.password, creator: `${page.apt} 관리사무소` });
    made = { filename: pdfFilename(data), base64: pdf.base64 };
    $('upload').disabled = page.preview; $('upload').textContent = page.preview ? '미리보기에서는 제출할 수 없습니다' : '관리사무소 제출';
    $('edit').hidden = false;
    $('upStatus').textContent = ''; $('upStatus').className = '';
    $('preview').innerHTML = pdf.images.map((src, i) => `<img src="${src}" alt="미리보기 ${i + 1}쪽">`).join('');
    $('form').style.display = 'none';
    $('result').classList.add('show');
    window.scrollTo({ top: 0 });
  } catch (err) {
    console.error(err);
    alert('PDF를 만드는 중 문제가 생겼습니다. 다시 시도해 주세요.');
  } finally {
    btn.disabled = false; btn.textContent = '작성 완료';
  }
});

// ===== 제출: 서버가 관리소 이메일로 PDF를 보낸다 =====
$('upload').addEventListener('click', async () => {
  if (!made || page.preview) return;
  const st = $('upStatus'), ub = $('upload');
  ub.disabled = true; ub.textContent = '제출하는 중…'; $('edit').hidden = true;
  st.className = 'busy'; st.textContent = '관리사무소로 보내고 있습니다. 잠시만 기다려 주세요.';
  try {
    await submitPdf(page.code, made);
    st.className = 'ok'; st.textContent = `관리사무소 이메일로 제출되었습니다. (파일: ${made.filename})`;
    ub.textContent = '제출 완료';
  } catch (err) {
    console.error(err);
    st.className = 'fail';
    st.textContent = err.unsure ? err.message : err.fromServer ? `제출하지 못했습니다. ${err.message}` : '제출하지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.';
    ub.disabled = false; ub.textContent = '다시 제출하기'; $('edit').hidden = false;
  }
});
$('edit').addEventListener('click', () => {
  $('result').classList.remove('show');
  $('form').style.display = '';
  sizeCanvas();
});

// ===== 테스트 작성: 제목을 3초 안에 5번 누르면 예시 내용과 예시 서명을 채운다 =====
let taps = 0, tapTimer = null;
$('pageTitle').addEventListener('click', () => {
  taps++;
  clearTimeout(tapTimer);
  tapTimer = setTimeout(() => { taps = 0; }, 3000);
  if (taps >= 5) { taps = 0; clearTimeout(tapTimer); if ($('form').style.display !== 'none') testFill(); }
});
function testFill() {
  const s = sampleData(now, format.fields);
  ['dong', 'ho', 'moveIn', 'name', 'nameHanja', 'birth', 'phone1', 'phone2', 'email', 'voter'].forEach((id) => { $(id).value = s[id]; });
  s.cars.forEach((c, i) => {
    $(`car${i + 1}`).value = c.no; $(`carType${i + 1}`).value = c.type; $(`carTag${i + 1}`).value = c.tag || ''; $(`carOwner${i + 1}`).value = c.owner || '';
    $(`carEv${i + 1}`).checked = Boolean(c.ev); $(`carDisabled${i + 1}`).checked = Boolean(c.disabled);
  });
  $('workName').value = s.work.name; $('workPhone').value = s.work.phone;
  $('petDogReg').value = s.petInfo.dog.reg; $('petAgree').checked = s.petAgree;
  $('leaseFrom').value = s.lease.from; $('leaseTo').value = s.lease.to; $('ownerRep').value = s.owner.rep; $('ownerManager').value = s.owner.manager;
  $('facTv').checked = s.facilities.tv; $('facAlarm').checked = s.facilities.alarm; $('facCamera').checked = s.facilities.camera;
  fam.innerHTML = '';
  s.family.forEach((f) => {
    addFamily(false);
    const it = fam.lastElementChild;
    it.querySelector('.famRel').value = f.relation; it.querySelector('.famName').value = f.name;
    it.querySelector('.famBirth').value = f.birth; it.querySelector('.famPhone').value = f.phone;
    it.querySelector('.famDis').checked = f.disabled; it.querySelector('.famNote').value = f.note || '';
  });
  [['petDog', s.petInfo.dog], ['petCat', s.petInfo.cat], ['petEtc', s.petInfo.etc]].forEach(([id, p]) => {
    $(id).checked = p.on; $(`${id}Kind`).value = p.kind; $(`${id}N`).value = p.count;
  });
  $('ownerName').value = s.owner.name; $('ownerPhone').value = s.owner.phone; $('ownerAddr').value = s.owner.address;
  [['petYn', s.pets], ['kind', s.kind], ['tv', s.tv], ['evac', s.evac], ['userType', s.userType], ...s.consent.map((v, i) => [`consent${i + 1}`, v])].forEach(([n, v]) => {
    const el = document.querySelector(`input[name=${n}][value="${v}"]`);
    if (!el) return;
    el.checked = true; el.dispatchEvent(new Event('change'));
  });
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const r = canvas.getBoundingClientRect();
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const x = r.width * 0.2 + i * (r.width * 0.6 / 60), y = r.height * 0.55 + Math.sin(i / 4) * r.height * 0.18;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.stroke();
  signed = true; $('sigWrap').classList.add('signed');
  document.querySelectorAll('[data-req]').forEach((f) => f.classList.remove('invalid'));
  $('makePdf').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
}
