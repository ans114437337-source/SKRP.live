let callConfig = [], activeCall = null, peer = null, mic = null, busy = false;
const callApi = body => apiRequest('/api/call', { method: 'POST', body: JSON.stringify(body) });
const ui = document.createElement('div');
ui.id = 'callUi'; ui.hidden = true;
ui.innerHTML = '<p></p><audio autoplay playsinline></audio><button id="callYes">رد</button><button id="callNo">إنهاء</button>';
document.body.append(ui);
const show = (text, ringing) => { ui.hidden = false; ui.querySelector('p').textContent = text; ui.querySelector('#callYes').hidden = !ringing; };
function hangUp() {
  peer?.close(); mic?.getTracks().forEach(t => t.stop());
  peer = mic = activeCall = null; ui.hidden = true;
}
async function makePeer() {
  mic = await navigator.mediaDevices.getUserMedia({ audio: true });
  peer = new RTCPeerConnection({ iceServers: callConfig });
  mic.getTracks().forEach(t => peer.addTrack(t, mic));
  peer.ontrack = e => { ui.querySelector('audio').srcObject = e.streams[0]; };
}
async function localSdp(description) {
  await peer.setLocalDescription(description);
  await new Promise(done => {
    if (peer.iceGatheringState === 'complete') return done();
    peer.onicegatheringstatechange = () => peer.iceGatheringState === 'complete' && done();
    setTimeout(done, 3000);
  });
  return peer.localDescription.sdp;
}
async function startCall(number) {
  if (busy || activeCall) return;
  busy = true;
  try {
    show('جار الاتصال بـ ' + number);
    callConfig = (await callApi({})).ice;
    await makePeer();
    const result = await callApi({ action: 'start', to: number, sdp: await localSdp(await peer.createOffer()) });
    if (result.problem) { hangUp(); showToast(result.problem); } else { activeCall = result.call; logCall(number, true); }
  } catch { hangUp(); showToast('تعذر الاتصال، تأكد من السماح للمايك'); }
  busy = false;
}
ui.querySelector('#callYes').onclick = async () => {
  busy = true;
  try {
    await makePeer();
    await peer.setRemoteDescription({ type: 'offer', sdp: activeCall.offer });
    await callApi({ action: 'answer', id: activeCall.id, sdp: await localSdp(await peer.createAnswer()) });
    markAnswered(); show('في المكالمة');
  } catch { showToast('تعذر الرد، تأكد من السماح للمايك'); }
  busy = false;
};
ui.querySelector('#callNo').onclick = () => { if (activeCall) callApi({ action: 'end', id: activeCall.id }).catch(() => {}); hangUp(); };
// ===== تطبيق الهاتف =====
let phoneTab = 'keys', dialed = '', adding = false;
const storeKey = name => `sk-${name}-${selectedCharacter?.phoneNumber || ''}`;
const load = name => { try { return JSON.parse(localStorage.getItem(storeKey(name))) || []; } catch { return []; } };
const save = (name, list) => { try { localStorage.setItem(storeKey(name), JSON.stringify(list.slice(0, 100))); } catch {} };
const contactName = n => load('contacts').find(c => c.n === n)?.name || n;
const logCall = (n, out) => save('log', [{ n, out, missed: !out, t: Date.now() }, ...load('log')]);
const markAnswered = () => { const list = load('log'); if (list[0]) list[0].missed = false; save('log', list); };
const row = (n, title, sub, extra = '') => `<div class="ph-row ${extra}" data-name="${escapeHTML(title)} ${escapeHTML(n)}"><span class="ph-av"></span><span class="ph-who"><b>${escapeHTML(title)}</b><small>${escapeHTML(sub)}</small></span><button type="button" data-call="${escapeHTML(n)}" aria-label="اتصال">📞</button></div>`;

function phoneScreen() {
  const titles = { log: 'المكالمات', contacts: 'جهات الاتصال', keys: '' };
  let body;
  if (phoneTab === 'keys') {
    const sub = ['', 'ب ت ة ث<br>ABC', 'ا ء<br>DEF', 'س ش ص ض<br>GHI', 'د ذ ر ز<br>JKL', 'ج ح خ<br>MNO', 'ن ه و ي<br>PQRS', 'ف ق ك ل م<br>TUV', 'ط ظ ع غ<br>WXYZ'];
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k, i) => `<button type="button" data-key="${k}">${/\d/.test(k) ? Number(k).toLocaleString('ar-EG') : k}<small>${sub[i] || (k === '0' ? '+' : '')}</small></button>`).join('');
    body = `<output class="ph-num" dir="ltr">${dialed}</output><small class="ph-own">رقمك ${escapeHTML(selectedCharacter?.phoneNumber || '—')}</small><div class="ph-pad" dir="ltr">${keys}</div><div class="ph-actions" dir="ltr"><span></span><button type="button" class="ph-green" data-call="">📞</button><button type="button" data-erase aria-label="مسح">⌫</button></div>`;
  } else if (phoneTab === 'contacts') {
    body = (adding ? '<form id="contactForm"><input name="name" placeholder="الاسم" maxlength="40" required><input name="n" type="tel" dir="ltr" placeholder="05xxxxxxxx" pattern="05[0-9]{8}" maxlength="10" required><button>حفظ</button></form>' : '')
      + row(selectedCharacter?.phoneNumber || '', 'بطاقتي', selectedCharacter?.phoneNumber || '') + load('contacts').map(c => row(c.n, c.name, c.n)).join('');
  } else {
    body = load('log').map(e => row(e.n, contactName(e.n), `${e.out ? '↗ صادرة' : '↙ واردة'} · ${formatTime(e.t)}`, e.missed ? 'missed' : '')).join('') || '<p class="ph-empty">ما فيه مكالمات</p>';
  }
  const tab = (id, icon, label) => `<button type="button" data-ph-tab="${id}" class="${phoneTab === id ? 'on' : ''}">${icon}<small>${label}</small></button>`;
  return `<div class="ph"><header><button type="button" onclick="showScreen('homeScreen')">›</button><h2>${titles[phoneTab]}</h2>${phoneTab === 'contacts' ? '<button type="button" data-add>+</button>' : '<span></span>'}</header>
  ${phoneTab === 'keys' ? '' : '<input class="ph-search" type="search" placeholder="🔍 بحث">'}<main>${body}</main>
  <nav>${tab('log', '🕘', 'المكالمات')}${tab('contacts', '👤', 'جهات الاتصال')}${tab('keys', '⠿', 'لوحة المفاتيح')}</nav></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('.ph button');
  if (!b) return;
  if (b.dataset.phTab) { phoneTab = b.dataset.phTab; adding = false; }
  else if (b.dataset.key) dialed = (dialed + b.dataset.key).slice(0, 10);
  else if ('erase' in b.dataset) dialed = dialed.slice(0, -1);
  else if ('add' in b.dataset) adding = !adding;
  else if ('call' in b.dataset) { const n = b.dataset.call || dialed; if (n) startCall(n); return; }
  else return;
  renderApp('phone');
});
document.addEventListener('input', e => {
  if (!e.target.matches('.ph-search')) return;
  document.querySelectorAll('.ph-row').forEach(r => { r.hidden = !r.dataset.name.includes(e.target.value.trim()); });
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'contactForm') return;
  e.preventDefault();
  const { name, n } = Object.fromEntries(new FormData(e.target));
  save('contacts', [{ name: name.trim(), n }, ...load('contacts').filter(c => c.n !== n)]);
  adding = false; renderApp('phone');
});
(async function poll() {
  if (selectedCharacter?.phoneNumber && !busy) try {
    const { call, me, ice } = await callApi({});
    callConfig = ice;
    if (busy) { /* لا نغير الحالة أثناء التجهيز */ }
    else if (!call) { if (activeCall) hangUp(); }
    else if (call.to === me && !peer) { if (activeCall?.id !== call.id) logCall(call.from, false); activeCall = call; show('مكالمة من ' + call.name + ' · ' + call.from, true); }
    else if (call.from === me && peer && call.answer && !peer.remoteDescription) {
      activeCall = call; await peer.setRemoteDescription({ type: 'answer', sdp: call.answer }); show('في المكالمة');
    }
  } catch {}
  setTimeout(poll, 2500);
})();
