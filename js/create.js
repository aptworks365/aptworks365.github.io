import { MENU_REGIONS, findFormat } from './formats/index.js';
import { hasApi, createPage } from './api.js';
import { sampleData } from './sample.js';
import { toAptName } from './names.js';
import { makeNotice } from './notice.js';

const $ = (id) => document.getElementById(id);
const option = (value, label, disabled) => Object.assign(document.createElement('option'), { value, textContent: label, disabled });
const usable = (r) => r.versions.some((v) => !v.pending);

$('region').append(...MENU_REGIONS.map((r) => option(r.region, usable(r) ? r.region : `${r.region} (준비 중)`, !usable(r))));

function fillVersions() {
  const { versions } = MENU_REGIONS.find((r) => r.region === $('region').value);
  $('version').replaceChildren(...versions.map((v) => {
    // 차수를 적지 않거나 개정 '월'까지만 알 수 있는 준칙도 있다.
    const date = `${v.date.split('-').map(Number).join('.')}.`;
    return option(v.id, `${v.year}년 (${[v.revision, date].filter(Boolean).join(', ')})${v.pending ? ' 준비 중' : ''}`, Boolean(v.pending));
  }));
  $('version').value = versions.find((v) => !v.pending).id;
}

const aptName = () => toAptName($('apt').value);

function preview() {
  const apt = aptName() || '○○아파트';
  const format = findFormat($('version').value);
  $('aptHint').textContent = `서식에 “${apt} 관리사무소”처럼 들어갑니다.`;
  $('papers').innerHTML = format.sheets(sampleData(new Date(), format.fields), apt).map((s) => `<div class="paper">${s}</div>`).join('');
  fitPapers();
  if (!$('pageView').hidden) loadFrame();
}

// 794px 폭 서식을 화면 폭에 맞춰 줄인다.
function fitPapers() {
  document.querySelectorAll('.paper').forEach((p) => {
    const sheet = p.firstElementChild;
    const k = p.clientWidth / sheet.offsetWidth;
    if (!k) return;
    sheet.style.transform = `scale(${k})`;
    p.style.height = `${sheet.offsetHeight * k}px`;
  });
}

function loadFrame() {
  const src = `r/?${new URLSearchParams({ preview: 1, apt: aptName(), format: $('version').value })}`;
  if ($('frame').getAttribute('src') !== src) $('frame').setAttribute('src', src);
}

function selectTab(page) {
  $('tabPage').setAttribute('aria-selected', page);
  $('tabSheet').setAttribute('aria-selected', !page);
  $('pageView').hidden = !page;
  $('sheetView').hidden = page;
  if (page) loadFrame(); else fitPapers();
}

let timer;
$('apt').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(preview, 300); });
$('region').addEventListener('change', () => { fillVersions(); preview(); });
$('version').addEventListener('change', preview);
$('tabSheet').addEventListener('click', () => selectTab(false));
$('tabPage').addEventListener('click', () => selectTab(true));
window.addEventListener('resize', fitPapers);
document.querySelectorAll('[data-req] input').forEach((el) => el.addEventListener('input', () => el.closest('[data-req]').classList.remove('invalid')));

function validate() {
  const bad = [];
  if (!aptName()) bad.push('apt');
  if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test($('email').value.trim())) bad.push('email');
  if ($('pdfPassword').value && !/^[A-Za-z0-9]{4,20}$/.test($('pdfPassword').value)) bad.push('pdfPassword');
  document.querySelectorAll('[data-req]').forEach((f) => f.classList.toggle('invalid', bad.includes(f.dataset.req)));
  if (bad.length) document.querySelector(`[data-req="${bad[0]}"] input`).focus();
  return !bad.length;
}

$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const st = $('status');
  st.textContent = '';
  if (!validate()) return;
  if (!hasApi()) {
    st.className = 'status fail';
    st.textContent = '주소를 저장하고 메일을 보낼 서버가 아직 연결되지 않았습니다. (js/config.js 의 API_URL)';
    return;
  }
  const email = $('email').value.trim(), apt = aptName();
  $('make').disabled = true;
  st.className = 'status busy'; st.textContent = '주소를 만들고 있습니다…';
  try {
    const { code } = await createPage({ apt, format: $('version').value, email, pdfPassword: $('pdfPassword').value });
    const url = new URL(`r/?${code}`, location.href).href;
    $('link').value = url; $('open').href = url; $('sentTo').textContent = email;
    st.textContent = '';
    $('done').hidden = false;
    $('done').scrollIntoView({ behavior: 'smooth' });
    showNotice(apt, url);
  } catch (err) {
    console.error(err);
    st.className = 'status fail';
    st.textContent = err.fromServer ? err.message : '주소를 만들지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.';
  } finally {
    $('make').disabled = false;
  }
});

// 입주민 안내문. 주소는 이미 만들어졌으므로, 안내문이 실패해도 주소는 그대로 쓰고 안내문만 다시 만든다.
let noticeFor = null;
async function showNotice(apt, url) {
  const job = noticeFor = { apt, url };
  const st = $('noticeStatus');
  $('noticeReady').hidden = $('noticeRetry').hidden = true;
  st.className = 'status busy'; st.textContent = '안내문을 만들고 있습니다…';
  try {
    const made = await makeNotice($('sheetHost'), apt, url);
    if (job !== noticeFor) return;
    $('noticeImage').src = made.image;
    URL.revokeObjectURL($('noticeDownload').href);
    $('noticeDownload').href = URL.createObjectURL(made.blob);
    $('noticeDownload').download = made.filename;
    st.textContent = '';
    $('noticeReady').hidden = false;
  } catch (err) {
    console.error(err);
    if (job !== noticeFor) return;
    st.className = 'status fail'; st.textContent = '안내문을 만들지 못했습니다. 아래 버튼을 눌러 주세요.';
    $('noticeRetry').hidden = false;
  }
}
$('noticeRetry').addEventListener('click', () => showNotice(noticeFor.apt, noticeFor.url));

$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('link').value); } catch { $('link').select(); document.execCommand('copy'); }
  $('copy').textContent = '복사됨';
  setTimeout(() => { $('copy').textContent = '복사'; }, 1500);
});

fillVersions();
preview();
document.fonts?.ready.then(fitPapers);
