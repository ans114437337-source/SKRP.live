const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clone = value => JSON.parse(JSON.stringify(value));
const STORAGE_KEY = 'southking-ios-settings-v1';
const DEFAULT_INSTALLED = ['phone', 'messages', 'safari', 'appstore', 'camera', 'photos', 'maps', 'wallet', 'clock', 'mail', 'music', 'settings'];
let characters = [];
const wallpaperPresets = {
  aurora: { label: 'أفق أزرق', background: 'radial-gradient(ellipse at 85% 5%,#438aff55,transparent 40%),radial-gradient(ellipse at 10% 45%,#2b4f8560,transparent 45%),linear-gradient(180deg,#15243b,#080d18 82%)' },
  violet: { label: 'ليل بنفسجي', background: 'radial-gradient(ellipse at 80% 8%,#8c65d955,transparent 40%),radial-gradient(ellipse at 10% 55%,#3d347660,transparent 44%),linear-gradient(180deg,#211a37,#0c0d18 82%)' },
  sunset: { label: 'غروب المدينة', background: 'radial-gradient(ellipse at 80% 6%,#ff9d6b66,transparent 42%),radial-gradient(ellipse at 18% 48%,#9c4e6660,transparent 45%),linear-gradient(180deg,#402536,#11121d 82%)' },
  ocean: { label: 'أزرق المحيط', background: 'radial-gradient(ellipse at 75% 12%,#4bd0de55,transparent 40%),radial-gradient(ellipse at 16% 50%,#2467a366,transparent 44%),linear-gradient(180deg,#102d3e,#08101d 82%)' }
};
const apps = [
  { id: 'phone', name: 'Phone', sub: 'المكالمات', icon: 'phone', system: true },
  { id: 'messages', name: 'Messages', sub: 'الرسائل', icon: 'messages', system: true },
  { id: 'safari', name: 'Safari', sub: 'المتصفح', icon: 'safari', system: true },
  { id: 'appstore', name: 'App Store', sub: 'متجر التطبيقات', icon: 'appstore', system: true },
  { id: 'camera', name: 'Camera', sub: 'الكاميرا', icon: 'camera', system: true },
  { id: 'photos', name: 'Photos', sub: 'الصور', icon: 'photos', system: true },
  { id: 'maps', name: 'Maps', sub: 'الخرائط', icon: 'maps', system: true },
  { id: 'wallet', name: 'Wallet', sub: 'رصيد الشخصية · لا مدفوعات', icon: 'applepay', system: true },
  { id: 'clock', name: 'Clock', sub: 'الساعة', icon: 'clock', system: true },
  { id: 'mail', name: 'Mail', sub: 'البريد', icon: 'mail', system: true },
  { id: 'music', name: 'Music', sub: 'الموسيقى', icon: 'music', system: true },
  { id: 'settings', name: 'Settings', sub: 'الإعدادات', icon: 'settings', system: true },
  { id: 'tiktok', name: 'TikTok', sub: 'مقاطع عامة', icon: 'tiktok', catalog: true, description: 'عرض مقطع عام من مشغل TikTok الرسمي عبر رابط يضيفه المستخدم.' },
  { id: 'whatsapp', name: 'WhatsApp', sub: 'غير متصل', icon: 'whatsapp', catalog: true, description: 'لا يرسل رسائل إلى WhatsApp؛ لن يعرض محتوى ثابتًا.' },
  { id: 'x', name: 'X', sub: 'غير متصل', icon: 'x', catalog: true, description: 'غير متصل بمنصة X ولا يعرض منشورات مختلقة.' },
  { id: 'spotify', name: 'Spotify', sub: 'غير متصل', icon: 'spotify', catalog: true, description: 'لا توجد خدمة بث أو مكتبة موسيقى مربوطة.' },
  { id: 'darkweb', name: 'Dark Web', sub: 'غير متصل', icon: 'darkweb', catalog: true, description: 'اسم خيالي داخل RP؛ لا اتصال بالشبكة المظلمة أو سوق فعال.' },
  { id: 'citymarket', name: 'City Market', sub: 'غير متصل', icon: 'citymarket', catalog: true, description: 'سوق الشخصيات غير متصل؛ لا ينقل أغراضًا أو أرصدة.' },
  { id: 'inventory', name: 'Inventory', sub: 'بيانات البوت فقط', icon: 'inventory', catalog: true, description: 'تُعرض عناصر الحقيبة من قاعدة البوت بعد تحقق الملكية.' },
  { id: 'missions', name: 'Missions', sub: 'غير متصل', icon: 'missions', catalog: true, description: 'المهام والمكافآت غير مربوطة بالبوت.' }
];
const appById = Object.fromEntries(apps.map(app => [app.id, app]));
const externalIcons = {
  tiktok: '/assets/icons/tiktok.png',
  whatsapp: '/assets/icons/whatsapp.png',
  appstore: '/assets/icons/appstore.svg',
  spotify: '/assets/icons/spotify.svg',
  safari: '/assets/icons/safari.svg',
  applepay: '/assets/icons/applepay.svg',
  x: '/assets/icons/x.svg'
};
const svg = {
  phone: '<svg viewBox="0 0 24 24"><path d="M6.6 2.8 9.1 2a1.8 1.8 0 0 1 2.2 1.1l1.1 3.2a1.8 1.8 0 0 1-.5 1.9l-1.4 1.2a14.1 14.1 0 0 0 5.1 5.1l1.2-1.4a1.8 1.8 0 0 1 1.9-.5l3.2 1.1a1.8 1.8 0 0 1 1.1 2.2l-.8 2.5a2.4 2.4 0 0 1-2.5 1.7C10.5 19.2 4.8 13.5 3 5.3a2.4 2.4 0 0 1 1.7-2.5Z"/></svg>',
  messages: '<svg viewBox="0 0 24 24"><path d="M4 4.5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5.5 3v-3.1A2 2 0 0 1 2 16.5v-10a2 2 0 0 1 2-2Z"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M8.2 4 6.8 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2.8L15.8 4H8.2Zm3.8 13.3a4.3 4.3 0 1 1 0-8.6 4.3 4.3 0 0 1 0 8.6Zm0-2a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z"/></svg>',
  photos: '<svg viewBox="0 0 24 24"><path fill="#ff6258" d="M12 11.7c-1.7-1.4-4.7-3.4-4.7-5.7A2.5 2.5 0 0 1 12 4.8a2.5 2.5 0 0 1 4.7 1.2c0 2.3-3 4.3-4.7 5.7Z"/><path fill="#ffb400" d="M12.3 12c1.4-1.7 3.4-4.7 5.7-4.7a2.5 2.5 0 0 1 1.2 4.7 2.5 2.5 0 0 1-1.2 4.7c-2.3 0-4.3-3-5.7-4.7Z"/><path fill="#34c759" d="M12 12.3c1.7 1.4 4.7 3.4 4.7 5.7a2.5 2.5 0 0 1-4.7 1.2 2.5 2.5 0 0 1-4.7-1.2c0-2.3 3-4.3 4.7-5.7Z"/><path fill="#35a7ff" d="M11.7 12c-1.4 1.7-3.4 4.7-5.7 4.7a2.5 2.5 0 0 1-1.2-4.7 2.5 2.5 0 0 1 1.2-4.7c2.3 0 4.3 3 5.7 4.7Z"/><circle cx="12" cy="12" r="2" fill="#fff"/></svg>',
  maps: '<svg viewBox="0 0 24 24"><path fill="#47bd7b" d="m3 5 5-2v16l-5 2V5Z"/><path fill="#ffd14d" d="m9 3 6 2v16l-6-2V3Z"/><path fill="#58a9ff" d="m17 5 4-2v16l-4 2V5Z"/><path fill="#f6fbff" d="M12 7a3.4 3.4 0 0 0-3.4 3.4c0 2.6 3.4 6.3 3.4 6.3s3.4-3.7 3.4-6.3A3.4 3.4 0 0 0 12 7Zm0 4.6a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Z"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6.5v5.8l4 2.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm0 2 9 6 9-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  music: '<svg viewBox="0 0 24 24"><path d="M18 3v13.2a3.4 3.4 0 1 1-2-3.1V7l-7 1.7v9.5a3.4 3.4 0 1 1-2-3.1V6.8L18 4.5V3Z"/></svg>',
  settings: '<svg viewBox="0 0 24 24"><path d="m19.4 13.5 1.2.9-1.8 3.1-1.4-.6a7.7 7.7 0 0 1-1.6.9l-.2 1.6h-3.6l-.2-1.6a7.7 7.7 0 0 1-1.6-.9l-1.4.6L7 14.4l1.2-.9a7 7 0 0 1 0-1.8L7 10.8l1.8-3.1 1.4.6a7.7 7.7 0 0 1 1.6-.9l.2-1.6h3.6l.2 1.6a7.7 7.7 0 0 1 1.6.9l1.4-.6 1.8 3.1-1.2.9a7 7 0 0 1 0 1.8ZM13.8 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/></svg>',
  darkweb: '<svg viewBox="0 0 24 24"><path d="M17.8 3.5A8.6 8.6 0 1 0 20.5 17 7.4 7.4 0 0 1 17.8 3.5Z"/><path d="M8 12.5V10a4 4 0 0 1 8 0v2.5M7 12.5h10v7H7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  citymarket: '<svg viewBox="0 0 24 24"><path d="M3 9h18l-1.4-5H4.4L3 9Zm2 2v9h14v-9M9 20v-5h6v5M3 9a2.2 2.2 0 0 0 4.4 0 2.2 2.2 0 0 0 4.4 0 2.2 2.2 0 0 0 4.4 0 2.2 2.2 0 0 0 4.4 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  inventory: '<svg viewBox="0 0 24 24"><path d="M4 8h16l-1 13H5L4 8Zm4 0V6a4 4 0 1 1 8 0v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  missions: '<svg viewBox="0 0 24 24"><path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2Z"/><circle cx="12" cy="12" r="2" fill="#fff"/></svg>',
  southking: '<svg viewBox="0 0 24 24"><path d="M12 2 20 5v6c0 5.1-3.4 8.7-8 11-4.6-2.3-8-5.9-8-11V5l8-3Z"/><path d="m8 12 2.4 2.4L16.5 8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
const defaultState = {
  installedApps: [...DEFAULT_INSTALLED],
  wallpaper: 'aurora',
  tiktokVideos: []
};
let state = loadState();
let selectedCharacter = null;
let accountData = null;
let rpData = null;
let loadingTimer = null;
let toastTimer = null;
let currentApp = null;
let currentHomePage = 0;
let swipeStartX = null;
const pendingInstalls = new Set();

function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return clone(defaultState);
    const saved = JSON.parse(stored);
    return {
      installedApps: [...new Set(Array.isArray(saved.installedApps) ? saved.installedApps.filter(id => appById[id]) : DEFAULT_INSTALLED)],
      wallpaper: Object.prototype.hasOwnProperty.call(wallpaperPresets, saved.wallpaper) ? saved.wallpaper : defaultState.wallpaper,
      tiktokVideos: Array.isArray(saved.tiktokVideos) ? saved.tiktokVideos.map(parseTikTokVideoUrl).filter(Boolean).map(video => video.url).slice(0, 3) : []
    };
  } catch {
    return clone(defaultState);
  }
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function applyWallpaper() {
  const wallpaper = wallpaperPresets[state.wallpaper] || wallpaperPresets[defaultState.wallpaper];
  document.documentElement.style.setProperty('--home-wallpaper', wallpaper.background);
}
function parseTikTokVideoUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || !['tiktok.com', 'www.tiktok.com', 'm.tiktok.com'].includes(url.hostname.toLowerCase())) return null;
    const match = url.pathname.match(/^\/@([A-Za-z0-9._-]+)\/video\/(\d+)\/?$/);
    if (!match) return null;
    return { id: match[2], url: `https://www.tiktok.com/@${match[1]}/video/${match[2]}` };
  } catch {
    return null;
  }
}
function toArabicNumber(value) { return new Intl.NumberFormat('ar-SA').format(value); }
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
}
function showScreen(id) {
  $$('.screen').forEach(screen => { screen.classList.remove('active'); screen.hidden = true; });
  const next = $('#' + id);
  next.hidden = false;
  requestAnimationFrame(() => next.classList.add('active'));
}
async function finishLoading() {
  if (loadingTimer) clearTimeout(loadingTimer);
  showScreen('characterScreen');
  await loadAccount();
}
function showToast(text) {
  const toast = $('#toast');
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}
function updateClock() {
  const now = new Date();
  const time = new Intl.DateTimeFormat('ar-SA', { hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
  $('#clock').textContent = time;
  $('#outsideClock').textContent = time;
  const homeTime = $('#homeTime');
  if (homeTime) homeTime.textContent = time;
  const homeDate = $('#homeDate');
  if (homeDate) homeDate.textContent = new Intl.DateTimeFormat('ar-SA', { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
}
function resetDemo() {
  selectedCharacter = null;
  $$('.character-card').forEach(card => { card.classList.remove('selected'); card.setAttribute('aria-pressed', 'false'); });
  $('#continueCharacter').disabled = true;
  showScreen('characterScreen');
  loadAccount();
}
function apiMessage(code) {
  return ({
    service_not_configured: 'إعداد الاتصال لم يكتمل بعد.',
    game_data_unavailable: 'تعذر قراءة قاعدة البوت؛ لم نعرض بيانات بديلة.',
    authentication_required: 'سجّل دخول Discord أولًا.',
    character_not_accepted: 'هذه الشخصية غير مقبولة أو لم تعد متاحة.',
    sim_not_owned: 'اشترِ شريحة لهذه الشخصية أولًا لفتح الجوال.',
    sim_purchase_not_configured: 'ميزة الشراء لم تُفعّل بعد على الخادم؛ لم يُخصم أي مبلغ.',
    insufficient_cash: 'الكاش غير كافٍ لشراء الشريحة؛ تحتاج 500.',
    same_origin_required: 'أعد المحاولة من موقع ساوث كينق نفسه.',
    purchase_conflict: 'تعذر إتمام الشراء بسبب تحديث متزامن؛ حدّث الشاشة وحاول مجددًا.',
    sim_record_invalid: 'بيانات الشريحة تحتاج مراجعة من إدارة السيرفر.',
    character_not_selected: 'اختر شخصية مقبولة أولًا.',
    invalid_character: 'اختيار الشخصية غير صالح.'
  })[code] || 'تعذر إكمال الطلب. حاول لاحقًا.';
}
async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'request_failed');
  return data;
}
function setConnectionStatus(label, connected = false) {
  const status = $('#connectionStatus');
  if (status) {
    status.innerHTML = `<i></i> ${escapeHTML(label)}`;
    status.classList.toggle('is-connected', connected);
  }
}
function renderCharacters() {
  const list = $('#characterList');
  if (!accountData?.authenticated) {
    list.innerHTML = '<p class="store-disclaimer">سجّل دخول Discord أولًا. لا توجد شخصيات عرض أو بيانات محفوظة محليًا.</p>';
    $('#discordLogin').hidden = !accountData?.configured;
    $('#continueCharacter').disabled = true;
    return;
  }
  $('#discordLogin').hidden = true;
  characters = Array.isArray(accountData.characters) ? accountData.characters : [];
  if (!characters.length) {
    list.innerHTML = '<div class="empty-state"><strong>ما لقينا شخصية مقبولة</strong><p>تأكد أن حساب Discord نفسه لديه شخصية مقبولة في بوت ساوث كينق.</p></div>';
    $('#continueCharacter').disabled = true;
    return;
  }
  const selectedIndex = accountData.selectedCharacterIndex;
  if (Number.isInteger(selectedIndex)) selectedCharacter = characters.find(item => item.index === selectedIndex) || null;
  list.innerHTML = characters.map((character, index) => {
    const name = character.fullName || [character.first, character.last].filter(Boolean).join(' ');
    const initial = name.trim().charAt(0) || 'ش';
    const selected = selectedCharacter?.index === character.index;
    return `<button class="character-card ${selected ? 'selected' : ''}" data-character-index="${character.index}" aria-pressed="${selected}"><span class="character-art art-live"><span class="portrait-glow"></span><b>${escapeHTML(initial)}</b><i class="portrait-star">✦</i><span class="portrait-scan"></span></span><span class="character-info"><span class="character-role">${escapeHTML(character.job || 'مواطن')} <i></i></span><strong>${escapeHTML(name)}</strong><span class="character-details"><span>الميلاد <b>${escapeHTML(character.birthday || 'غير مسجل')}</b></span></span></span><span class="select-ring"><i></i></span></button>`;
  }).join('');
  list.querySelectorAll('[data-character-index]').forEach(card => card.addEventListener('click', () => {
    selectedCharacter = characters.find(item => item.index === Number(card.dataset.characterIndex)) || null;
    list.querySelectorAll('.character-card').forEach(item => {
      const selected = item === card;
      item.classList.toggle('selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    $('#continueCharacter').disabled = !selectedCharacter;
  }));
  $('#continueCharacter').disabled = !selectedCharacter;
}
async function loadAccount() {
  const status = $('#characterStatus');
  try {
    accountData = await apiRequest('/api/me');
    setConnectionStatus(accountData.authenticated ? 'متصل بـDiscord' : 'غير متصل بـDiscord', accountData.authenticated);
    if (!accountData.configured) {
      status.textContent = 'الخادم يحتاج إعداد OAuth وبيانات البوت قبل تسجيل الدخول.';
    } else if (!accountData.authenticated) {
      status.textContent = 'سجّل دخول Discord لعرض شخصياتك المقبولة.';
    } else {
      status.textContent = 'تم التحقق من Discord؛ اختر شخصية مقبولة من البوت.';
    }
    renderCharacters();
  } catch (error) {
    accountData = null;
    setConnectionStatus('بيانات البوت غير متاحة');
    status.textContent = apiMessage(error.message);
    $('#discordLogin').hidden = true;
    $('#characterList').innerHTML = '<p class="store-disclaimer">تعذر الاتصال بخادم البيانات؛ لن نعرض بيانات تجريبية.</p>';
    $('#continueCharacter').disabled = true;
  }
  const params = new URLSearchParams(location.search);
  const authStatus = params.get('auth');
  if (authStatus) {
    const message = authStatus === 'success' ? 'تم تسجيل الدخول والتحقق من Discord.' : apiMessage(authStatus === 'not_configured' ? 'service_not_configured' : 'request_failed');
    showToast(message);
    history.replaceState({}, '', location.pathname);
  }
}
async function chooseCharacter() {
  if (!selectedCharacter) return;
  try {
    const result = await apiRequest('/api/character/select', {
      method: 'POST',
      body: JSON.stringify({ index: selectedCharacter.index })
    });
    selectedCharacter = result.character;
    rpData = null;
    $('#selectedName').textContent = selectedCharacter.first;
    const hasSim = result.phoneAccess && /^05\d{8}$/.test(selectedCharacter.phoneNumber || '');
    $('#simStatus').textContent = hasSim ? 'هذه الشخصية تملك شريحة بالفعل.' : 'خصم 500 من كاش الشخصية المقبولة فقط.';
    $('#simOwnedNumber').hidden = !hasSim;
    $('#simNumber').textContent = hasSim ? selectedCharacter.phoneNumber : '—';
    $('#buySim').hidden = hasSim;
    $('#enterPhone').textContent = hasSim ? 'فتح الجوال' : 'افتح الجوال بعد شراء الشريحة';
    $('#enterPhone').disabled = !result.phoneAccess;
    showScreen('unlockScreen');
  } catch (error) {
    showToast(apiMessage(error.message));
  }
}
function startDiscordLogin() {
  try { window.top.location.assign('/auth/discord'); }
  catch { window.location.assign('/auth/discord'); }
}
function appIcon(id, className = '') {
  const item = appById[id] || { icon: id, name: id };
  const image = externalIcons[item.icon];
  if (image) return `<span class="app-icon-art app-art-${item.icon} ${className}" aria-hidden="true"><img src="${image}" alt="" loading="lazy" /></span>`;
  return `<span class="app-icon-art app-art-${item.icon} ${className}" aria-hidden="true">${svg[item.icon] || svg.southking}</span>`;
}
function renderHomeApps() {
  const installed = apps.filter(app => state.installedApps.includes(app.id));
  const pageSize = 16;
  const pageCount = Math.max(1, Math.ceil(installed.length / pageSize));
  currentHomePage = Math.min(currentHomePage, pageCount - 1);
  const current = installed.slice(currentHomePage * pageSize, (currentHomePage + 1) * pageSize);
  $('#appGrid').innerHTML = current.map(app => `<button class="app-icon-button" data-open-app="${app.id}" aria-label="فتح ${escapeHTML(app.name)}">${appIcon(app.id)}<span>${escapeHTML(app.name)}</span></button>`).join('');
  $('#homePageDots').innerHTML = Array.from({ length: pageCount }, (_, index) => `<button class="home-dot ${index === currentHomePage ? 'active' : ''}" data-home-page="${index}" aria-label="الصفحة ${index + 1}" aria-current="${index === currentHomePage ? 'page' : 'false'}"></button>`).join('');
  const dockApps = ['phone', 'messages', 'safari', 'appstore'].filter(id => state.installedApps.includes(id));
  $('#dock').innerHTML = dockApps.map(id => `<button class="dock-button" data-open-app="${id}" aria-label="فتح ${escapeHTML(appById[id].name)}">${appIcon(id, 'dock-art')}</button>`).join('');
  applyWallpaper();
  updateClock();
}
function openApp(id) {
  if (!appById[id]) return;
  if (!state.installedApps.includes(id)) {
    showToast('نزّل التطبيق أولًا من App Store');
    return;
  }
  currentApp = id;
  renderApp(id);
  showScreen('appScreen');
}
function row(iconId, title, detail, action = '') {
  return `<div class="demo-row">${appIcon(iconId, 'row-art')}<span class="demo-row-copy"><b>${escapeHTML(title)}</b><small>${escapeHTML(detail)}</small></span>${action}</div>`;
}
function empty(title, description, iconId = 'southking') {
  return `<div class="empty-state">${appIcon(iconId, 'empty-art')}<strong>${escapeHTML(title)}</strong><p>${escapeHTML(description)}</p></div>`;
}
function appHead(title, subtitle) {
  return `<h1 class="app-title">${escapeHTML(title)}</h1><p class="app-subtitle">${escapeHTML(subtitle)}</p>`;
}
function unavailableApp(title, description) {
  return `${appHead(title, 'الخدمة غير متصلة')}<div class="empty-state"><strong>الميزة غير مفعّلة</strong><p>${escapeHTML(description)}</p></div>`;
}
function catalogCard(app) {
  const installed = state.installedApps.includes(app.id);
  const pending = pendingInstalls.has(app.id);
  let actions = '';
  if (pending) {
    actions = '<button class="store-button is-pending" disabled>جارٍ التنزيل</button>';
  } else if (installed) {
    actions = `<button class="store-button" data-store-action="open" data-app-id="${app.id}">فتح</button><button class="store-remove" data-store-action="remove" data-app-id="${app.id}" aria-label="إزالة ${escapeHTML(app.name)}">إزالة</button>`;
  } else {
    actions = `<button class="store-button" data-store-action="install" data-app-id="${app.id}">تنزيل</button><span class="store-get-label">GET</span>`;
  }
  return `<article class="store-app-card"><div class="store-app-main">${appIcon(app.id, 'store-art')}<div class="store-app-copy"><b>${escapeHTML(app.name)}</b><small>${escapeHTML(app.sub)}</small><p>${escapeHTML(app.description)}</p></div></div><div class="store-app-actions">${actions}</div></article>`;
}
function renderStore(query = '') {
  const catalog = apps.filter(app => app.catalog);
  const filtered = catalog.filter(app => `${app.name} ${app.sub} ${app.description}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  const list = $('#storeCatalog');
  if (list) list.innerHTML = filtered.length ? filtered.map(catalogCard).join('') : empty('ما لقينا تطبيق', 'جرّب اسمًا ثانيًا في البحث.', 'appstore');
}
function storeScreen() {
  return `${appHead('App Store', 'تطبيقات ساوث كينق')}<div class="store-feature">${appIcon('appstore', 'store-feature-icon')}<div><span>رتّب شاشة جوالك</span><b>أضف أو أزل أيقونات الموقع</b><small>حفظ محلي لإعدادات واجهة الموقع</small></div></div><label class="store-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.2"/><path d="m15.4 15.4 4.2 4.2"/></svg><input id="appStoreSearch" type="search" placeholder="ابحث عن تطبيق" autocomplete="off" /></label><div class="store-section-heading"><b>التطبيقات</b><span>ساوث كينق</span></div><div class="store-catalog" id="storeCatalog"></div><p class="store-disclaimer">إضافة الأيقونة تغيّر شاشة هذا الموقع فقط؛ لا تثبّت تطبيق iOS مستقلًا ولا تتصل بمتجر Apple الرسمي.</p>`;
}
function settingsScreen() {
  const options = Object.entries(wallpaperPresets).map(([id, preset]) => `<button class="wallpaper-choice" type="button" data-wallpaper="${id}" aria-pressed="${state.wallpaper === id}"><span class="wallpaper-swatch" style="background:${preset.background}"></span><span>${preset.label}</span></button>`).join('');
  const currentWallpaper = wallpaperPresets[state.wallpaper] || wallpaperPresets[defaultState.wallpaper];
  const name = selectedCharacter?.fullName || [selectedCharacter?.first, selectedCharacter?.last].filter(Boolean).join(' ') || 'لا توجد شخصية محددة';
  const connected = Boolean(accountData?.authenticated);
  return `${appHead('Settings', 'إعدادات iPhone في ساوث كينق')}<div class="profile-strip"><span class="profile-avatar">${escapeHTML(name.charAt(0) || 'ش')}</span><span><b>${escapeHTML(name)}</b><small>${escapeHTML(selectedCharacter?.job || 'شخصية مقبولة من البوت')}</small></span></div><section class="wallpaper-section" aria-label="اختيار خلفية الشاشة"><div class="wallpaper-heading"><b>خلفية الشاشة</b><small>اختر مظهرًا لشاشة iPhone</small></div><div class="wallpaper-preview" style="background:${currentWallpaper.background}"><span>معاينة الخلفية</span></div><div class="wallpaper-grid" role="group" aria-label="الخلفيات المتاحة">${options}</div><p class="wallpaper-storage-note">تُحفظ الخلفية على هذا المتصفح فقط؛ لم تُفعّل مزامنة الحساب أو iCloud.</p></section><div class="settings-section"><div class="setting-row"><span>تاريخ الميلاد</span><small>${escapeHTML(selectedCharacter?.birthday || '—')}</small></div><div class="setting-row"><span>حساب Discord</span><small>${connected ? escapeHTML(accountData.user?.name || 'متصل') : 'غير متصل'}</small></div><div class="setting-row"><span>مزامنة iCloud</span><small>غير مفعّلة</small></div><div class="setting-row"><span>ملكية الجهاز</span><small>بانتظار تحديد شرط البوت</small></div></div><div class="settings-help"><b>إضافة ساوث كينق إلى iPhone</b><p>من Safari اضغط مشاركة، ثم «إضافة إلى الشاشة الرئيسية»، وبعدها فعّل «فتح كتطبيق ويب» واضغط «إضافة».</p></div><button class="app-action" data-demo-action="switch">تغيير الشخصية</button><button class="app-action" data-demo-action="logout">تسجيل الخروج من Discord</button><p class="store-disclaimer">تطبيقات الموقع ليست تطبيقات iOS مستقلة، وiCloud غير متصل.</p>`;
}
function tiktokScreen() {
  const videos = state.tiktokVideos.map(parseTikTokVideoUrl).filter(Boolean);
  const feed = videos.length ? videos.map(video => `<article class="tiktok-video-card"><div class="tiktok-player-frame"><iframe class="tiktok-player" src="https://www.tiktok.com/player/v1/${video.id}?controls=1&description=1" title="فيديو TikTok رقم ${video.id}" loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><div class="tiktok-video-actions"><a href="${escapeHTML(video.url)}" target="_blank" rel="noopener noreferrer">فتح في TikTok</a><button type="button" data-remove-tiktok="${video.id}">إزالة</button></div></article>`).join('') : empty('أضف أول مقطع', 'الصق رابط فيديو TikTok عام لعرضه بالمشغل الرسمي.', 'tiktok');
  return `${appHead('TikTok', 'مقاطع عامة من TikTok')}<form class="tiktok-add-form" id="tiktokAddForm"><label class="tiktok-url-field" for="tiktokUrlInput">رابط فيديو TikTok<input id="tiktokUrlInput" name="url" type="url" inputmode="url" placeholder="https://www.tiktok.com/@.../video/..." autocomplete="url" required /></label><button class="app-action" type="submit">＋ إضافة المقطع</button></form><p class="store-disclaimer">يحمّل الموقع المقاطع العامة من مشغل TikTok الرسمي عند إضافتها. المقاطع الخاصة أو المحذوفة قد لا تعمل؛ لا يوجد موجز شخصي أو نشر من هنا.</p><div class="tiktok-feed">${feed}</div>`;
}
function renderApp(id) {
  const root = $('#appContent');
  let html = '';
  switch (id) {
    case 'appstore':
      html = storeScreen();
      break;
    case 'tiktok':
      html = tiktokScreen();
      break;
    case 'whatsapp':
      html = unavailableApp('WhatsApp', 'لا نعرض محادثات شخصية أو نرسل رسائل WhatsApp. الدردشة المطلوبة مستقبلًا تكون RP داخل الموقع.');
      break;
    case 'phone':
      html = unavailableApp('Phone', 'الاتصال الصوتي بين أعضاء الموقع لم يُنفّذ بعد؛ لا توجد سجلات مكالمات مختلقة.');
      break;
    case 'messages':
      html = unavailableApp('Messages', 'الدردشة المشتركة بين اللاعبين غير مفعّلة بعد. لن تظهر رسائل ثابتة كأنها حقيقية.');
      break;
    case 'x':
      html = unavailableApp('X', 'لا يتصل هذا التطبيق بمنصة X ولا يعرض منشورات وهمية.');
      break;
    case 'spotify':
    case 'music':
      html = unavailableApp(id === 'spotify' ? 'Spotify' : 'Music', 'لا توجد خدمة بث أو مكتبة موسيقى مربوطة حاليًا.');
      break;
    case 'safari':
      html = `${appHead('Safari', 'فتح رابط ويب عام')}<form id="browserForm"><label class="tiktok-url-field">رابط يبدأ بـ HTTPS<input id="browserUrl" type="url" inputmode="url" placeholder="https://example.com" required /></label><button class="app-action" type="submit">فتح الرابط</button></form><p class="store-disclaimer">سيُفتح الموقع الخارجي في تبويب جديد. لا يجمع Safari هنا بيانات التصفح.</p>`;
      break;
    case 'maps':
      html = unavailableApp('Maps', 'لم تُربط خدمة خرائط أو بيانات مواقع السيرفر.');
      break;
    case 'wallet':
      html = rpData ? `${appHead('Wallet', 'رصيد الشخصية من البوت')}<div class="wallet-balance"><small>النقد</small><strong>${toArabicNumber(rpData.balance.cash)} <small>ر.م</small></strong><span>الرصيد البنكي: ${toArabicNumber(rpData.balance.bank)} ر.م</span></div><p class="store-disclaimer">عرض رصيد RP للقراءة فقط. هذه ليست Apple Pay ولا تنفّذ أي دفع مالي.</p>` : unavailableApp('Wallet', 'الرصيد غير معروض قبل إثبات ملكية الهاتف.');
      break;
    case 'camera':
      html = unavailableApp('Camera', 'الوصول إلى كاميرا الجهاز غير مفعّل.');
      break;
    case 'photos':
      html = unavailableApp('Photos', 'لا توجد صور شخصية مرفوعة أو محفوظة في الموقع.');
      break;
    case 'clock':
      html = `${appHead('Clock', 'الوقت المحلي')}<div class="clock-app-face"><strong>${$('#homeTime').textContent}</strong><span>ساوث كينق</span></div>`;
      break;
    case 'mail':
      html = unavailableApp('Mail', 'لم يُربط حساب بريد إلكتروني.');
      break;
    case 'darkweb':
      html = marketScreen(true);
      break;
    case 'citymarket':
      html = marketScreen(false);
      break;
    case 'inventory':
      html = inventoryScreen();
      break;
    case 'missions':
      html = unavailableApp('Missions', 'لم تُربط المهام أو المكافآت بالبوت؛ لن نغيّر رصيد اللعبة محليًا.');
      break;
    case 'settings':
      html = settingsScreen();
      break;
    default:
      html = unavailableApp(appById[id]?.name || 'التطبيق', 'لم تُربط هذه الخدمة بعد.');
  }
  root.innerHTML = html;
  bindAppActions(root);
  if (id === 'appstore') bindStore();
}
function bindAppActions(root) {
  root.querySelectorAll('[data-demo-action]').forEach(button => button.addEventListener('click', () => handleAction(button.dataset.demoAction)));
  root.querySelectorAll('[data-wallpaper]').forEach(button => button.addEventListener('click', () => setWallpaper(button.dataset.wallpaper)));
  $('#browserForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    try {
      const url = new URL($('#browserUrl', root).value.trim());
      if (url.protocol !== 'https:') throw new Error('https_required');
      window.open(url.href, '_blank', 'noopener,noreferrer');
    } catch {
      showToast('استخدم رابطًا صحيحًا يبدأ بـ HTTPS');
    }
  });
  const tiktokForm = $('#tiktokAddForm', root);
  tiktokForm?.addEventListener('submit', event => {
    event.preventDefault();
    const video = parseTikTokVideoUrl($('#tiktokUrlInput', root)?.value);
    if (!video) { showToast('أدخل رابط فيديو TikTok عام بصيغته الكاملة'); return; }
    if (state.tiktokVideos.some(url => parseTikTokVideoUrl(url)?.id === video.id)) { showToast('هذا المقطع مضاف بالفعل'); return; }
    state.tiktokVideos = [video.url, ...state.tiktokVideos].slice(0, 3);
    saveState();
    renderApp('tiktok');
    showToast('تمت إضافة الفيديو من مشغل TikTok الرسمي');
  });
  root.querySelectorAll('[data-remove-tiktok]').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.removeTiktok;
    state.tiktokVideos = state.tiktokVideos.filter(url => parseTikTokVideoUrl(url)?.id !== id);
    saveState();
    renderApp('tiktok');
    showToast('تمت إزالة المقطع من هذه المعاينة');
  }));
}
function setWallpaper(id) {
  if (!Object.prototype.hasOwnProperty.call(wallpaperPresets, id)) return;
  state.wallpaper = id;
  saveState();
  applyWallpaper();
  renderApp('settings');
  showToast('تم حفظ الخلفية على هذا المتصفح');
}
function bindStore() {
  const input = $('#appStoreSearch');
  if (input) input.addEventListener('input', () => renderStore(input.value));
  $('#storeCatalog')?.addEventListener('click', event => {
    const button = event.target.closest('[data-store-action]');
    if (!button) return;
    const id = button.dataset.appId;
    const action = button.dataset.storeAction;
    if (action === 'install') installApp(id);
    if (action === 'remove') removeApp(id);
    if (action === 'open') openApp(id);
  });
  renderStore();
}
function installApp(id) {
  const app = appById[id];
  if (!app?.catalog || state.installedApps.includes(id) || pendingInstalls.has(id)) return;
  pendingInstalls.add(id);
  renderStore($('#appStoreSearch')?.value || '');
  setTimeout(() => {
    pendingInstalls.delete(id);
    state.installedApps = [...new Set([...state.installedApps, id])];
    saveState();
    renderHomeApps();
    if (currentApp === 'appstore') renderApp('appstore');
    showToast(`أُضيفت أيقونة ${app.name} إلى شاشة الموقع`);
  }, 850);
}
function removeApp(id) {
  const app = appById[id];
  if (!app?.catalog) return;
  state.installedApps = state.installedApps.filter(installedId => installedId !== id);
  saveState();
  currentHomePage = 0;
  renderHomeApps();
  renderApp('appstore');
  showToast(`أُزيلت أيقونة ${app.name} من شاشة الموقع`);
}
function inventoryScreen() {
  if (!rpData) return unavailableApp('Inventory', 'لا تظهر الحقيبة قبل التحقق من ملكية الهاتف واتصال قاعدة البوت.');
  const items = rpData.inventory || [];
  return `${appHead('Inventory', `أغراض ${selectedCharacter?.first || 'الشخصية'}`)}<div class="inventory-count">${toArabicNumber(items.length)} عناصر من البوت</div>${items.length ? `<div class="demo-list">${items.map(item => `<div class="demo-row inventory-card">${appIcon('inventory', 'row-art')}<span class="demo-row-copy"><b>${escapeHTML(item.name)}</b><small>${item.quantity == null ? 'من حقيبة الشخصية' : `الكمية: ${toArabicNumber(item.quantity)}`}</small></span></div>`).join('')}</div>` : empty('الحقيبة فارغة', 'لا توجد عناصر مسجلة لهذه الشخصية في البوت.', 'inventory')}`;
}
function marketScreen(dark) {
  const title = dark ? 'Dark Web' : 'City Market';
  return unavailableApp(title, dark ? 'هذا الاسم داخل عالم RP فقط؛ لا اتصال بالشبكة المظلمة ولا سوق أو عروض قبل ربط معاملات آمنة بالبوت.' : 'سوق الشخصيات غير متصل بعد. لا توجد عروض أو معاملات محلية.');
}
function buyItem(id) {
  void id;
  showToast('التداول غير متاح قبل ربط معاملة خادمية آمنة بالبوت.');
}
function listItem() {
  showToast('لن نعرض أو ننقل عناصر اللعبة قبل تنفيذ ربط آمن بالبوت.');
}
function handleAction(action) {
  if (action === 'sell') { listItem(); return; }
  if (action === 'reset') {
    state = clone(defaultState);
    saveState();
    applyWallpaper();
    currentHomePage = 0;
    renderHomeApps();
    renderApp('settings');
    showToast('أُعيدت تفضيلات واجهة الموقع فقط');
    return;
  }
  if (action === 'switch') { showScreen('characterScreen'); return; }
  if (action === 'logout') {
    fetch('/auth/logout', { method: 'POST', credentials: 'same-origin' }).finally(() => {
      accountData = null;
      selectedCharacter = null;
      rpData = null;
      showScreen('characterScreen');
      loadAccount();
    });
  }
}

$('#skipLoading').addEventListener('click', finishLoading);
$('#continueCharacter').addEventListener('click', chooseCharacter);
$('#backToCharacters').addEventListener('click', () => showScreen('characterScreen'));
$('#buySim').addEventListener('click', async () => {
  const button = $('#buySim');
  if (!selectedCharacter || button.disabled) return;
  button.disabled = true;
  button.textContent = 'جارٍ شراء الشريحة…';
  try {
    const result = await apiRequest('/api/sim/purchase', { method: 'POST', body: JSON.stringify({}) });
    selectedCharacter.phoneNumber = result.phoneNumber;
    $('#simOwnedNumber').hidden = false;
    $('#simNumber').textContent = result.phoneNumber;
    $('#simStatus').textContent = result.alreadyOwned
      ? 'الشريحة موجودة مسبقًا لهذه الشخصية؛ لم يُخصم مبلغ إضافي.'
      : `تم الشراء. المتبقي من الكاش: ${toArabicNumber(result.cash)}.`;
    button.hidden = true;
    $('#enterPhone').disabled = false;
    $('#enterPhone').textContent = 'فتح الجوال';
    showToast(`تم تفعيل الشريحة ${result.phoneNumber}`);
  } catch (error) {
    $('#simStatus').textContent = apiMessage(error.message);
    button.disabled = false;
    button.textContent = 'شراء الشريحة بـ500';
    showToast(apiMessage(error.message));
  }
});
$('#enterPhone').addEventListener('click', async () => {
  if (!selectedCharacter) return;
  $('#enterPhone').disabled = true;
  try {
    await apiRequest('/api/phone/access');
    rpData = await apiRequest('/api/rp-data');
    $('#homeName').textContent = selectedCharacter.first;
    $('#homeAvatar').textContent = (selectedCharacter.first || 'ش').charAt(0);
    renderHomeApps();
    showScreen('homeScreen');
  } catch (error) {
    showToast(apiMessage(error.message));
    $('#enterPhone').disabled = true;
  }
});
$('#resetDemo').addEventListener('click', resetDemo);
$$('.character-card').forEach(card => card.addEventListener('click', () => {
  $$('.character-card').forEach(other => { other.classList.remove('selected'); other.setAttribute('aria-pressed', 'false'); });
  card.classList.add('selected');
  card.setAttribute('aria-pressed', 'true');
  selectedCharacter = characters[card.dataset.character];
  $('#continueCharacter').disabled = false;
}));
document.body.addEventListener('click', event => {
  const openButton = event.target.closest('[data-open-app]');
  if (openButton) { openApp(openButton.dataset.openApp); return; }
  const pageButton = event.target.closest('[data-home-page]');
  if (pageButton) { currentHomePage = Number(pageButton.dataset.homePage) || 0; renderHomeApps(); return; }
});
$('#homeSearch').addEventListener('click', () => { openApp('appstore'); setTimeout(() => $('#appStoreSearch')?.focus(), 250); });
$('#appBack').addEventListener('click', () => showScreen('homeScreen'));
$('#profileButton').addEventListener('click', () => openApp('settings'));
$('#homeScreen').addEventListener('touchstart', event => { swipeStartX = event.changedTouches[0]?.clientX ?? null; }, { passive: true });
$('#homeScreen').addEventListener('touchend', event => {
  if (swipeStartX == null) return;
  const delta = (event.changedTouches[0]?.clientX ?? swipeStartX) - swipeStartX;
  swipeStartX = null;
  const installedCount = apps.filter(app => state.installedApps.includes(app.id)).length;
  const pageCount = Math.max(1, Math.ceil(installedCount / 16));
  if (Math.abs(delta) > 55 && pageCount > 1) {
    currentHomePage = delta < 0 ? Math.min(pageCount - 1, currentHomePage + 1) : Math.max(0, currentHomePage - 1);
    renderHomeApps();
  }
}, { passive: true });
applyWallpaper();
updateClock();
setInterval(updateClock, 30000);
loadingTimer = setTimeout(finishLoading, 2000);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('/service-worker.js').catch(() => {});
}
