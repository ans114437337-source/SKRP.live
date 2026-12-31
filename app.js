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
  { id: 'whatsapp', name: 'WhatsApp', sub: 'مراسلة RP', icon: 'whatsapp', catalog: true, description: 'محادثات RP مستقلة محلية؛ التواصل بين اللاعبين يحتاج خدمة خادم.' },
  { id: 'x', name: 'X', sub: 'تغريدات RP', icon: 'x', catalog: true, description: 'نشر وحذف تغريدات RP محفوظة على هذا الجهاز.' },
  { id: 'spotify', name: 'Spotify', sub: 'مشغل RP', icon: 'spotify', catalog: true, description: 'تشغيل ملفات صوت محلية وروابط صوت عامة.' },
  { id: 'chatgpt', name: 'ChatGPT', sub: 'خدمة OpenAI الرسمية', icon: 'chatgpt', catalog: true, description: 'يفتح موقع ChatGPT الرسمي؛ يلزم تسجيل الدخول إلى حساب OpenAI.' },
  { id: 'gemini', name: 'Gemini', sub: 'خدمة Google الرسمية', icon: 'gemini', catalog: true, description: 'يفتح Gemini الرسمي؛ يلزم تسجيل الدخول إلى حساب Google.' },
  { id: 'manus', name: 'Manus', sub: 'خدمة Manus الرسمية', icon: 'manus', catalog: true, description: 'يفتح Manus الرسمي؛ يلزم تسجيل الدخول إلى حساب Manus.' },
  { id: 'grok', name: 'Grok', sub: 'خدمة xAI الرسمية', icon: 'grok', catalog: true, description: 'يفتح Grok الرسمي؛ يلزم تسجيل الدخول إلى حسابك لدى الخدمة.' },
  { id: 'darkweb', name: 'Dark Web', sub: 'إعلانات RP', icon: 'darkweb', catalog: true, description: 'لوحة عروض RP محلية؛ لا تنفذ معاملات أو نقل أغراض من البوت.' },
  { id: 'citymarket', name: 'City Market', sub: 'سوق RP', icon: 'citymarket', catalog: true, description: 'إعلانات محلية للشخصية؛ المعاملات تتطلب API آمنًا في الخادم.' },
  { id: 'inventory', name: 'Inventory', sub: 'بيانات البوت فقط', icon: 'inventory', catalog: true, description: 'تُعرض عناصر الحقيبة من قاعدة البوت بعد تحقق الملكية.' },
  { id: 'missions', name: 'Missions', sub: 'مهام RP', icon: 'missions', catalog: true, description: 'إنشاء مهام شخصية ومتابعة إنجازها محليًا.' }
];
const appById = Object.fromEntries(apps.map(app => [app.id, app]));
const externalIcons = {
  tiktok: '/assets/icons/tiktok.png',
  whatsapp: '/assets/icons/whatsapp.png',
  appstore: '/assets/icons/appstore.svg',
  spotify: '/assets/icons/spotify.svg',
  safari: '/assets/icons/safari.svg',
  applepay: '/assets/icons/applepay.svg',
  x: '/assets/icons/x.svg',
  chatgpt: '/assets/icons/chatgpt.png',
  gemini: '/assets/icons/gemini.png',
  manus: '/assets/icons/manus.png',
  grok: '/assets/icons/grok.png'
};
const officialServices = {
  tiktok: { name: 'TikTok', url: 'https://www.tiktok.com/', detail: 'تسجيل الدخول وموجز TikTok الأصلي يفتحان على موقع الخدمة.' },
  whatsapp: { name: 'WhatsApp Web', url: 'https://web.whatsapp.com/', detail: 'اربط حسابك من صفحة WhatsApp الرسمية؛ محادثات RP المحلية تبقى منفصلة.' },
  x: { name: 'X', url: 'https://x.com/', detail: 'افتح موجز X الحقيقي وسجّل الدخول لدى الخدمة.' },
  spotify: { name: 'Spotify', url: 'https://open.spotify.com/', detail: 'افتح مكتبتك ومشغل Spotify الرسمي؛ قد يتطلب حسابًا.' },
  chatgpt: { name: 'ChatGPT', url: 'https://chatgpt.com/', detail: 'الذكاء الاصطناعي يعمل على خدمة OpenAI الرسمية، وليس داخل خادم ساوث كينق.' },
  gemini: { name: 'Gemini', url: 'https://gemini.google.com/app', detail: 'الذكاء الاصطناعي يعمل على خدمة Google الرسمية، وليس داخل خادم ساوث كينق.' },
  manus: { name: 'Manus', url: 'https://manus.im/', detail: 'افتح موقع Manus الرسمي واستخدم حسابك هناك.' },
  grok: { name: 'Grok', url: 'https://grok.com/', detail: 'الذكاء الاصطناعي يعمل على خدمة Grok الرسمية، وليس داخل خادم ساوث كينق.' }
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
  installedApps: [...DEFAULT_INSTALLED, 'tiktok', 'whatsapp', 'x', 'spotify', 'darkweb', 'citymarket', 'inventory', 'missions'],
  wallpaper: 'aurora', customWallpaper: null, tiktokVideos: [], localVideos: [], tweets: [], chats: [], whatsappChats: [],
  callLog: [], photos: [], musicTracks: [], marketItems: [], missionsList: [], mails: [], mapPins: []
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
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!saved) return clone(defaultState);
    return {
      ...clone(defaultState),
      installedApps: [...new Set([...(Array.isArray(saved.installedApps) ? saved.installedApps.filter(id => appById[id]) : []), ...defaultState.installedApps])],
      wallpaper: saved.wallpaper === 'custom' || Object.prototype.hasOwnProperty.call(wallpaperPresets, saved.wallpaper) ? saved.wallpaper : defaultState.wallpaper,
      customWallpaper: typeof saved.customWallpaper === 'string' && saved.customWallpaper.startsWith('data:image/') ? saved.customWallpaper : null,
      tiktokVideos: Array.isArray(saved.tiktokVideos) ? saved.tiktokVideos.map(parseTikTokVideoUrl).filter(Boolean).map(video => video.url).slice(0, 5) : [],
      localVideos: Array.isArray(saved.localVideos) ? saved.localVideos.filter(v => v && typeof v.dataUrl === 'string' && v.dataUrl.startsWith('data:video/')).slice(0, 4) : [],
      tweets: Array.isArray(saved.tweets) ? saved.tweets.filter(t => t && typeof t.text === 'string').slice(0, 50) : [],
      chats: Array.isArray(saved.chats) ? saved.chats.filter(c => c && typeof c.name === 'string').slice(0, 30) : [],
      whatsappChats: Array.isArray(saved.whatsappChats) ? saved.whatsappChats.filter(c => c && typeof c.name === 'string' && /^05\d{8}$/.test(c.phone || '')).slice(0, 30).map(c => ({...c, messages: Array.isArray(c.messages) ? c.messages.filter(m => m && typeof m.text === 'string').slice(-100) : []})) : [],
      photos: Array.isArray(saved.photos) ? saved.photos.filter(p => p && typeof p.dataUrl === 'string' && p.dataUrl.startsWith('data:image/')).slice(0, 20) : [],
      musicTracks: Array.isArray(saved.musicTracks) ? saved.musicTracks.filter(t => t && typeof t.title === 'string' && (typeof t.dataUrl === 'string' && t.dataUrl.startsWith('data:audio/') || typeof t.url === 'string')).slice(0, 30).map(t => ({title:t.title,url:typeof t.url === 'string' ? t.url : '',dataUrl:typeof t.dataUrl === 'string' && t.dataUrl.startsWith('data:audio/') ? t.dataUrl : '',at:Number(t.at)||Date.now()})) : [],
      marketItems: Array.isArray(saved.marketItems) ? saved.marketItems.filter(i => i && typeof i.name === 'string').slice(0, 40) : [],
      missionsList: Array.isArray(saved.missionsList) ? saved.missionsList.filter(m => m && typeof m.title === 'string').slice(0, 30) : [],
      mails: Array.isArray(saved.mails) ? saved.mails.filter(m => m && typeof m.subject === 'string').slice(0, 30) : [],
      mapPins: Array.isArray(saved.mapPins) ? saved.mapPins.filter(p => p && typeof p.name === 'string' && Number.isFinite(p.lat) && Number.isFinite(p.lng)).slice(0, 80) : []
    };
  } catch { return clone(defaultState); }
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function applyWallpaper() {
  if (state.wallpaper === 'custom' && state.customWallpaper) {
    document.documentElement.style.setProperty('--home-wallpaper', `center / cover no-repeat url("${state.customWallpaper}")`);
    return;
  }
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
    service_not_configured: 'إعداد الاتصال لم يكتمل بعد.', game_data_unavailable: 'تعذر قراءة قاعدة البوت؛ لم نعرض بيانات بديلة.',
    authentication_required: 'سجّل دخول Discord أولًا.', character_not_accepted: 'هذه الشخصية غير مقبولة أو لم تعد متاحة.',
    phone_not_owned: 'ما عندك شريحة لهذه الشخصية. اشترِها أولًا.', sim_not_owned: 'لا توجد شريحة لهذه الشخصية بعد.',
    insufficient_cash: 'الكاش غير كافٍ لشراء الشريحة (500).', sim_purchase_not_configured: 'شراء الشريحة يحتاج إعداد صلاحية الكتابة الآمنة لقاعدة البوت.',
    same_origin_required: 'أعد تحميل الموقع ثم حاول شراء الشريحة من الصفحة نفسها.', sim_record_invalid: 'سجل الشريحة لهذه الشخصية يحتاج مراجعة إدارة السيرفر.',
    purchase_conflict: 'تغير الرصيد أو حالة الشريحة أثناء الطلب. حدّث الصفحة وتحقق من البوت.', invalid_sim_response: 'لم يصل رقم شريحة صالح من الخادم.',
    character_not_selected: 'اختر شخصية مقبولة أولًا.', invalid_character: 'اختيار الشخصية غير صالح.'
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
    const message = authStatus === 'success' ? 'تم تسجيل الدخول والتحقق من Discord.' : (({ not_configured: 'إعدادات السيرفر ناقصة.', state_error: 'خطأ state_error: الجلسة ما انحفظت. افتح الموقع في Safari وحاول من جديد.', exchange_error: 'خطأ exchange_error: ديسكورد رفض الـ Client Secret أو رابط الرجوع.', identity_error: 'خطأ identity_error: ما قدرنا نقرأ حسابك.', cancelled: 'خطأ cancelled: انلغى التفويض.' })[authStatus] || 'خطأ دخول غير معروف.') + (params.get('why') ? ` (${params.get('why')})` : '');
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
    $('#selectedName').textContent = selectedCharacter.first || selectedCharacter.fullName || 'شخصيتك';
    setSimUi(Boolean(result.phoneAccess), selectedCharacter.phoneNumber || '');
    if (result.phoneAccess && !selectedCharacter.phoneNumber) void loadOwnedSimNumber();
    showScreen('unlockScreen');
  } catch (error) {
    showToast(apiMessage(error.message));
  }
}
function setSimUi(owned, phoneNumber = '') {
  const validNumber = typeof phoneNumber === 'string' && /^05\d{8}$/.test(phoneNumber);
  const status = $('#simStatus');
  const numberWrap = $('#simOwnedNumber');
  const number = $('#simNumber');
  const buyButton = $('#buySim');
  const enterButton = $('#enterPhone');
  if (enterButton) enterButton.disabled = !owned;
  if (buyButton) {
    buyButton.disabled = Boolean(owned);
    buyButton.textContent = owned ? 'تم شراء الشريحة' : 'شراء الشريحة بـ500';
  }
  if (numberWrap) numberWrap.hidden = !owned || !validNumber;
  if (number && validNumber) number.textContent = phoneNumber;
  if (status) status.textContent = owned
    ? (validNumber ? 'الشريحة مملوكة لهذه الشخصية؛ رقمها محفوظ في سجل البوت.' : 'الشريحة مملوكة لهذه الشخصية؛ جارٍ تحميل رقمها من الخادم.')
    : 'السعر 500 من كاش الشخصية المقبولة. الرقم فريد ويبدأ بـ05.';
}
async function loadOwnedSimNumber() {
  try {
    const data = await apiRequest('/api/phone/access');
    if (data.canOpen && data.phoneNumber) setSimUi(true, data.phoneNumber);
  } catch {
    const status = $('#simStatus');
    if (status) status.textContent = 'تحققت ملكية الشريحة، لكن تعذر تحميل رقمها الآن.';
  }
}
async function purchaseSim() {
  if (!selectedCharacter) { showToast('اختر شخصية مقبولة أولًا'); return; }
  const button = $('#buySim');
  const status = $('#simStatus');
  if (button) { button.disabled = true; button.textContent = 'جارٍ الشراء…'; }
  if (status) status.textContent = 'نتحقق من الشخصية والرصيد لدى خادم البوت…';
  try {
    const result = await apiRequest('/api/sim/purchase', { method: 'POST', body: JSON.stringify({}) });
    if (typeof result.phoneNumber !== 'string' || !/^05\d{8}$/.test(result.phoneNumber)) throw new Error('invalid_sim_response');
    setSimUi(true, result.phoneNumber);
    showToast(result.alreadyOwned ? 'الشريحة موجودة مسبقًا' : `تم شراء الشريحة · ${result.phoneNumber}`);
  } catch (error) {
    const message = apiMessage(error.message);
    if (status) status.textContent = message;
    if (button) { button.disabled = false; button.textContent = 'شراء الشريحة بـ500'; }
    showToast(message);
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
function officialServiceCard(id, buttonText = '') {
  const service = officialServices[id];
  if (!service) return '';
  const label = buttonText || `فتح ${service.name} الرسمي`;
  return `<section class="official-service-card"><div class="official-service-heading">${appIcon(id, 'official-service-icon')}<span><b>${escapeHTML(service.name)}</b><small>الخدمة الأصلية · تفتح في تبويب جديد</small></span></div><p>${escapeHTML(service.detail)}</p><a class="official-service-link" href="${service.url}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)} <span aria-hidden="true">↗</span></a></section>`;
}
function aiServiceScreen(id) {
  const service = officialServices[id];
  return `${appHead(appById[id].name, 'خدمة ذكاء اصطناعي رسمية')}${officialServiceCard(id)}<p class="store-disclaimer">لن نعرض ردودًا مصطنعة: المحادثة تتم على موقع المزود الرسمي. قد تحتاج تسجيل الدخول إلى حسابك لدى المزود.</p>`;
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
  return `${appHead('App Store', 'تطبيقات ساوث كينق')}<div class="store-feature">${appIcon('appstore', 'store-feature-icon')}<div><span>رتّب شاشة جوالك</span><b>أضف أو أزل أيقونات الموقع</b><small>حفظ محلي لإعدادات واجهة الموقع</small></div></div><label class="store-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.2"/><path d="m15.4 15.4 4.2 4.2"/></svg><input id="appStoreSearch" type="search" placeholder="ابحث عن تطبيق" autocomplete="off" /></label><div class="store-section-heading"><b>التطبيقات</b><span>ساوث كينق</span></div><div class="store-catalog" id="storeCatalog"></div><p class="store-disclaimer">الأيقونات تُضاف إلى واجهة الموقع فقط. روابط التطبيقات الأصلية تفتح خدماتها الرسمية وتحتاج حساباتك لدى مزوديها.</p>`;
}
function settingsScreen() {
  const options = Object.entries(wallpaperPresets).map(([id, preset]) => `<button class="wallpaper-choice" type="button" data-wallpaper="${id}" aria-pressed="${state.wallpaper === id}"><span class="wallpaper-swatch" style="background:${preset.background}"></span><span>${preset.label}</span></button>`).join('');
  const name = selectedCharacter?.fullName || [selectedCharacter?.first, selectedCharacter?.last].filter(Boolean).join(' ') || 'لا توجد شخصية محددة';
  const connected = Boolean(accountData?.authenticated);
  const customActive = state.wallpaper === 'custom' && state.customWallpaper;
  return `${appHead('Settings', 'إعدادات iPhone في ساوث كينق')}<div class="profile-strip"><span class="profile-avatar">${escapeHTML(name.charAt(0) || 'ش')}</span><span><b>${escapeHTML(name)}</b><small>${escapeHTML(selectedCharacter?.job || 'شخصية مقبولة من البوت')}</small></span></div><section class="wallpaper-section" aria-label="اختيار خلفية الشاشة"><div class="wallpaper-heading"><b>خلفية الشاشة</b><small>اختر جاهزة أو ارفع صورتك</small></div><div class="wallpaper-preview" style="background:${wallpaperPreviewStyle()}"><span>معاينة الخلفية</span></div><div class="wallpaper-grid" role="group" aria-label="الخلفيات المتاحة">${options}</div><div class="wallpaper-upload-row"><label class="file-upload-btn"><input id="wallpaperUploadInput" type="file" accept="image/*" hidden /><span>⬆ رفع خلفية من جهازك</span></label>${customActive ? '<button type="button" class="subtle-button" id="clearCustomWallpaper">إزالة صورتي</button>' : ''}</div><p class="wallpaper-storage-note">الصورة تُحفظ على هذا المتصفح فقط (حد تقريبي 2.5 ميجا). لم تُفعّل مزامنة iCloud.</p></section><div class="settings-section"><div class="setting-row"><span>تاريخ الميلاد</span><small>${escapeHTML(selectedCharacter?.birthday || '—')}</small></div><div class="setting-row"><span>حساب Discord</span><small>${connected ? escapeHTML(accountData.user?.name || 'متصل') : 'غير متصل'}</small></div><div class="setting-row"><span>مزامنة iCloud</span><small>غير مفعّلة</small></div><div class="setting-row"><span>ملكية الجهاز</span><small>بانتظار تحديد شرط البوت</small></div></div><div class="settings-help"><b>إضافة ساوث كينق إلى iPhone</b><p>من Safari اضغط مشاركة، ثم «إضافة إلى الشاشة الرئيسية»، وبعدها فعّل «فتح كتطبيق ويب» واضغط «إضافة».</p></div><button class="app-action" data-demo-action="switch">تغيير الشخصية</button><button class="app-action" data-demo-action="logout">تسجيل الخروج من Discord</button><p class="store-disclaimer">تطبيقات الموقع ليست تطبيقات iOS مستقلة، وiCloud غير متصل.</p>`;
}
function tiktokScreen() {
  const linkVideos = state.tiktokVideos.map(parseTikTokVideoUrl).filter(Boolean);
  const local = state.localVideos || [];
  const localCards = local.map((video, index) => `<article class="tiktok-video-card"><div class="tiktok-player-frame"><video class="tiktok-player local-video" src="${video.dataUrl}" controls playsinline></video></div><div class="tiktok-video-actions"><span>${escapeHTML(video.name || 'فيديو محلي')}</span><button type="button" data-remove-local="${index}">إزالة</button></div></article>`).join('');
  const linkCards = linkVideos.map(video => `<article class="tiktok-video-card"><div class="tiktok-player-frame"><iframe class="tiktok-player" src="https://www.tiktok.com/player/v1/${video.id}?controls=1&description=1" title="فيديو TikTok رقم ${video.id}" loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><div class="tiktok-video-actions"><a href="${escapeHTML(video.url)}" target="_blank" rel="noopener noreferrer">فتح في TikTok</a><button type="button" data-remove-tiktok="${video.id}">إزالة</button></div></article>`).join('');
  const feed = (localCards + linkCards) || empty('أضف أول مقطع', 'ارفع فيديو من جهازك أو الصق رابط TikTok عام.', 'tiktok');
  return `${appHead('TikTok', 'مقاطع عامة من الخدمة الأصلية')} ${officialServiceCard('tiktok', 'فتح TikTok الحقيقي')}<div class="rp-panel"><label class="file-upload-btn"><input id="localVideoInput" type="file" accept="video/*" hidden /><span>⬆ رفع فيديو من جهازك</span></label><p class="hint-line">الحد الأقصى تقريباً 3 ميجا لكل فيديو · يُحفظ على هذا المتصفح فقط</p></div><form class="tiktok-add-form" id="tiktokAddForm"><label class="tiktok-url-field" for="tiktokUrlInput">أو رابط فيديو TikTok<input id="tiktokUrlInput" name="url" type="url" inputmode="url" placeholder="https://www.tiktok.com/@.../video/..." autocomplete="url" /></label><button class="app-action" type="submit">＋ إضافة من رابط</button></form><div class="tiktok-feed">${feed}</div>`;
}
let gtaMapInstance = null;
let gtaMapLayer = null;
let pendingPinLatLng = null;
let mapAddMode = false;
const GTA_TILES = { atlas:'https://cdn.jsdelivr.net/gh/Trusted-Studios/mapStyles@main/styleAtlas/{z}/{x}/{y}.jpg', sat:'https://cdn.jsdelivr.net/gh/Trusted-Studios/mapStyles@main/styleSatelite/{z}/{x}/{y}.jpg', grid:'https://cdn.jsdelivr.net/gh/Trusted-Studios/mapStyles@main/styleGrid/{z}/{x}/{y}.jpg' };
function characterDisplayName() {
  return selectedCharacter?.fullName || [selectedCharacter?.first, selectedCharacter?.last].filter(Boolean).join(' ') || 'مواطن';
}

function formatTime(ts) {
  try { return new Intl.DateTimeFormat('ar-SA', { hour: '2-digit', minute: '2-digit' }).format(new Date(ts)); }
  catch { return ''; }
}

function xScreen() {
  const tweets = state.tweets || [];
  const list = tweets.length ? tweets.map((t, i) => `<article class="tweet-card"><header><b>${escapeHTML(t.author || characterDisplayName())}</b><small>${formatTime(t.at)}</small></header><p>${escapeHTML(t.text)}</p><button type="button" class="tweet-delete" data-remove-tweet="${i}">حذف</button></article>`).join('') : empty('ما فيه تغريدات', 'اكتب أول تغريدة لشخصية الـ RP.', 'x');
  return `${appHead('X', 'تغريدات RP محلية')} ${officialServiceCard('x', 'فتح X الحقيقي')}<form class="compose-form" id="tweetForm"><textarea id="tweetText" rows="3" maxlength="280" placeholder="ماذا يحدث في المدينة؟" required></textarea><div class="compose-bar"><small id="tweetCount">٠ / ٢٨٠</small><button class="app-action" type="submit">تغريد</button></div></form><div class="tweet-feed">${list}</div><p class="store-disclaimer">التغريدات داخل ساوث كينق محلية لهذه الشخصية؛ استخدم الرابط أعلاه لموجز X الحقيقي.</p>`;
}

function messagesScreen() {
  const chats = state.chats || [];
  const list = chats.length ? chats.map((c, i) => {
    const last = Array.isArray(c.messages) && c.messages.length ? c.messages[c.messages.length - 1].text : 'لا رسائل';
    return `<button type="button" class="chat-row" data-open-chat="${i}"><span class="chat-avatar">${escapeHTML((c.name || '?').charAt(0))}</span><span class="chat-meta"><b>${escapeHTML(c.name)}</b><small>${escapeHTML(last)}</small></span></button>`;
  }).join('') : empty('ما فيه محادثات', 'ابدأ محادثة RP جديدة بالاسم.', 'messages');
  return `${appHead('Messages', 'رسائل RP')}<form class="compose-form" id="newChatForm"><input id="chatNameInput" type="text" maxlength="40" placeholder="اسم جهة الاتصال" required /><button class="app-action" type="submit">＋ محادثة جديدة</button></form><div class="chat-list">${list}</div>`;
}

function chatThreadScreen(index) {
  const chat = state.chats?.[index];
  if (!chat) return messagesScreen();
  const msgs = (chat.messages || []).map(m => `<div class="bubble ${m.mine ? 'mine' : 'theirs'}"><p>${escapeHTML(m.text)}</p><small>${formatTime(m.at)}</small></div>`).join('') || '<p class="hint-line">ابدأ المحادثة...</p>';
  return `${appHead(chat.name, 'محادثة RP')}<button type="button" class="subtle-button" data-back-chats>→ كل المحادثات</button><div class="chat-thread" id="chatThread">${msgs}</div><form class="compose-form row-form" id="sendMessageForm" data-chat-index="${index}"><input id="messageInput" type="text" maxlength="400" placeholder="اكتب رسالة..." required autocomplete="off" /><button class="app-action" type="submit">إرسال</button></form>`;
}

function phoneScreen() {
  return `${appHead('Phone', 'المكالمات الفعلية مؤجلة')}<div class="deferred-call-card"><strong>ميزة المكالمات قيد التأجيل</strong><p>لن يبدأ هذا التطبيق اتصالًا أو يسجل مكالمة وهمية. سنضيف مكالمات RP بين اللاعبين عند تجهيز خدمة الاتصال في الخادم.</p></div>`;
}

function whatsappScreen() {
  const chats = state.whatsappChats || [];
  const list = chats.length ? chats.map((chat, index) => {
    const last = chat.messages?.at(-1)?.text || 'ابدأ المحادثة';
    return `<article class="wa-chat-row"><button type="button" class="wa-chat-open" data-open-whatsapp-chat="${index}"><span class="wa-avatar">${escapeHTML((chat.name || '?').charAt(0))}</span><span class="wa-chat-copy"><b>${escapeHTML(chat.name)}</b><small dir="ltr">${escapeHTML(chat.phone)}</small><small class="wa-last-message">${escapeHTML(last)}</small></span><time>${formatTime(chat.at || Date.now())}</time></button><button type="button" class="wa-delete" data-remove-whatsapp-chat="${index}" aria-label="حذف محادثة ${escapeHTML(chat.name)}">×</button></article>`;
  }).join('') : empty('ابدأ محادثة RP', 'أضف اسمًا ورقم شريحة للشخصية.', 'whatsapp');
  const ownNumber = selectedCharacter?.phoneNumber || rpData?.phoneNumber || '';
  return `${appHead('WhatsApp', 'WhatsApp الأصلي ومحادثات RP منفصلة')} ${officialServiceCard('whatsapp', 'فتح WhatsApp Web الرسمي')}<div class="wa-identity"><span>رقم شخصية RP</span><strong dir="ltr">${escapeHTML(ownNumber || 'لا توجد شريحة')}</strong></div><form class="wa-new-chat" id="newWhatsappChatForm"><input id="waContactName" type="text" maxlength="40" placeholder="اسم الشخصية" required /><input id="waContactPhone" type="tel" inputmode="numeric" pattern="05[0-9]{8}" maxlength="10" placeholder="رقم الشريحة 05xxxxxxxx" required dir="ltr" /><button class="app-action" type="submit">＋ إضافة محادثة RP</button></form><div class="wa-chat-list">${list}</div><p class="store-disclaimer">المحادثات المحلية لا تُرسل إلى WhatsApp ولا تصل للاعبين الآخرين؛ افتح WhatsApp Web الرسمي من البطاقة أعلاه.</p>`;
}

function whatsappThreadScreen(index) {
  const chat = state.whatsappChats?.[index];
  if (!chat) return whatsappScreen();
  const messages = (chat.messages || []).map(message => `<div class="wa-bubble ${message.mine ? 'mine' : 'theirs'}"><p>${escapeHTML(message.text)}</p><small>${formatTime(message.at)}</small></div>`).join('') || '<p class="wa-thread-empty">اكتب أول رسالة RP...</p>';
  return `${appHead(chat.name, `WhatsApp · ${escapeHTML(chat.phone)}`)}<button type="button" class="subtle-button wa-back" data-back-whatsapp>→ المحادثات</button><div class="wa-thread" id="waThread">${messages}</div><form class="wa-compose" id="sendWhatsappMessageForm" data-chat-index="${index}"><input id="waMessageInput" type="text" maxlength="1000" placeholder="اكتب رسالة..." autocomplete="off" required /><button type="submit">إرسال</button></form>`;
}

function walletScreen() {
  if (rpData) {
    return `${appHead('Wallet', 'رصيد الشخصية من البوت')}<div class="wallet-balance"><small>النقد</small><strong>${toArabicNumber(rpData.balance.cash)} <small>ر.م</small></strong><span>الرصيد البنكي: ${toArabicNumber(rpData.balance.bank)} ر.م</span></div><p class="store-disclaimer">عرض رصيد RP للقراءة فقط.</p>`;
  }
  return `${appHead('Wallet', 'المحفظة')}<div class="wallet-balance"><small>النقد</small><strong>— <small>ر.م</small></strong><span>الرصيد البنكي: —</span></div><p class="store-disclaimer">اربط الشخصية من البوت لعرض الرصيد الحقيقي.</p>`;
}

function cameraScreen() {
  return `${appHead('Camera', 'التقاط صورة')}<div class="camera-box"><video id="cameraPreview" autoplay playsinline muted></video><canvas id="cameraCanvas" hidden></canvas></div><div class="compose-bar"><button class="app-action" type="button" id="startCameraBtn">تشغيل الكاميرا</button><button class="app-action" type="button" id="snapPhotoBtn">التقاط</button></div><p class="store-disclaimer">الصور تُحفظ محلياً في تطبيق Photos على هذا المتصفح.</p>`;
}

function photosScreen() {
  const photos = state.photos || [];
  const grid = photos.length
    ? `<div class="photo-grid">${photos.map((p, i) => `<figure class="photo-item"><img src="${p.dataUrl}" alt="صورة" /><button type="button" data-remove-photo="${i}">حذف</button></figure>`).join('')}</div>`
    : empty('ما فيه صور', 'التقط من Camera أو ارفع صورة.', 'photos');
  return `${appHead('Photos', 'معرض الصور')}<label class="file-upload-btn"><input id="photoUploadInput" type="file" accept="image/*" hidden /><span>⬆ رفع صورة</span></label><div style="margin-top:12px">${grid}</div>`;
}

function mapsScreen() {
  const pins = state.mapPins || [];
  const list = pins.length
    ? pins.map((p, i) => `<button type="button" class="chat-row" data-focus-pin="${i}"><span class="chat-avatar">${escapeHTML((p.category || '📍').charAt(0))}</span><span class="chat-meta"><b>${escapeHTML(p.name)}</b><small>${escapeHTML(p.category || 'موقع')} · ${p.lat.toFixed(0)}, ${p.lng.toFixed(0)}</small></span><span class="pin-del" data-remove-pin="${i}">حذف</span></button>`).join('')
    : '<p class="hint-line">اضغط على الخريطة لإضافة محل أو موقع.</p>';
  return `${appHead('Maps', 'خريطة لوس سانتوس')}<div class="map-toolbar"><select id="mapStyleSelect"><option value="atlas">Atlas</option><option value="sat">Satellite</option><option value="grid">Grid</option></select><button type="button" class="app-action" id="mapAddModeBtn">＋ وضع التحديد</button></div><div id="gtaMap" class="gta-map"></div><form class="compose-form" id="pinForm" hidden><input id="pinName" type="text" maxlength="50" placeholder="اسم الموقع / المحل" required /><select id="pinCategory"><option>محل</option><option>مقهى</option><option>مطعم</option><option>كراج</option><option>مستشفى</option><option>شرطة</option><option>بنك</option><option>منزل</option><option>مهمة</option><option>أخرى</option></select><button class="app-action" type="submit">حفظ الموقع</button><button type="button" class="subtle-button" id="cancelPinBtn">إلغاء</button></form><div class="pin-list">${list}</div><p class="store-disclaimer">خريطة GTA V · اضغط على الخريطة لتحديد موقع. المواقع تُحفظ على هذا المتصفح.</p>`;
}

function mailScreen() {
  const mails = state.mails || [];
  const list = mails.length
    ? mails.map((m, i) => `<article class="tweet-card"><header><b>${escapeHTML(m.subject)}</b><small>${formatTime(m.at)}</small></header><p>${escapeHTML(m.body)}</p><button type="button" class="tweet-delete" data-remove-mail="${i}">حذف</button></article>`).join('')
    : empty('صندوق الوارد فاضي', 'اكتب رسالة RP جديدة.', 'mail');
  return `${appHead('Mail', 'البريد')}<form class="compose-form" id="mailForm"><input id="mailSubject" type="text" maxlength="80" placeholder="الموضوع" required /><textarea id="mailBody" rows="3" maxlength="500" placeholder="نص الرسالة" required></textarea><button class="app-action" type="submit">إرسال للوارد</button></form><div class="tweet-feed">${list}</div>`;
}

function safeHttpsUrl(value) {
  try { const url = new URL(String(value || '').trim()); return url.protocol === 'https:' ? url.href : ''; }
  catch { return ''; }
}

function musicScreen(title) {
  const tracks = state.musicTracks || [];
  const list = tracks.length
    ? tracks.map((track, index) => {
      const url = safeHttpsUrl(track.url);
      const directAudio = url && /\.(mp3|m4a|ogg|wav|aac)(?:$|[?#])/i.test(url);
      const player = track.dataUrl
        ? `<audio class="rp-audio" controls preload="none" src="${escapeHTML(track.dataUrl)}"></audio>`
        : directAudio ? `<audio class="rp-audio" controls preload="none" src="${escapeHTML(url)}"></audio>`
          : url ? `<a class="app-action" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">فتح المصدر</a>` : '<small>ملف محلي</small>';
      return `<article class="market-card music-track"><div><b>${escapeHTML(track.title)}</b><small>${track.dataUrl ? 'ملف صوتي من الجهاز' : escapeHTML(url || 'محلي')}</small>${player}</div><button type="button" data-remove-track="${index}">حذف</button></article>`;
    }).join('')
    : empty('أضف موسيقى RP', 'ارفع ملف صوت أو رابط MP3 مباشر أو افتح مصدرًا عامًا.', title === 'Spotify' ? 'spotify' : 'music');
  return `${appHead(title, 'Spotify الأصلي ومشغل RP محلي')} ${title === 'Spotify' ? officialServiceCard('spotify', 'فتح Spotify الحقيقي') : ''}<form class="compose-form" id="musicForm"><input id="trackTitle" type="text" maxlength="80" placeholder="اسم المقطع" required /><input id="trackUrl" type="url" inputmode="url" placeholder="رابط https لمقطع صوت أو YouTube" /><button class="app-action" type="submit">＋ إضافة رابط</button></form><label class="file-upload-btn"><input id="musicUploadInput" type="file" accept="audio/*" hidden /><span>رفع ملف صوتي من الجهاز (حتى 3 ميجا)</span></label><div class="market-list">${list}</div><p class="store-disclaimer">مشغل RP مستقل؛ فتح مكتبة Spotify الحقيقية من البطاقة أعلاه.</p>`;
}

function missionsScreen() {
  const missions = state.missionsList || [];
  const list = missions.length
    ? missions.map((m, i) => `<div class="market-card"><div><b>${escapeHTML(m.title)}</b><small>${m.done ? '✓ مكتملة' : 'قيد التنفيذ'} · ${formatTime(m.at)}</small></div><div class="compose-bar"><button type="button" data-toggle-mission="${i}">${m.done ? 'إعادة فتح' : 'إكمال'}</button><button type="button" data-remove-mission="${i}">حذف</button></div></div>`).join('')
    : empty('ما فيه مهام', 'أضف مهمة RP جديدة.', 'missions');
  return `${appHead('Missions', 'مهام المدينة')}<form class="compose-form" id="missionForm"><input id="missionTitle" type="text" maxlength="100" placeholder="عنوان المهمة" required /><button class="app-action" type="submit">＋ إضافة مهمة</button></form><div class="market-list">${list}</div>`;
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
$('#buySim')?.addEventListener('click', purchaseSim);
$('#backToCharacters').addEventListener('click', () => showScreen('characterScreen'));
$('#enterPhone').addEventListener('click', async () => {
  if (!selectedCharacter) return;
  $('#enterPhone').disabled = true;
  try {
    const access = await apiRequest('/api/phone/access');
    if (!access.canOpen) throw new Error(access.reason || 'phone_not_owned');
    setSimUi(true, access.phoneNumber || '');
    rpData = await apiRequest('/api/rp-data');
    $('#homeName').textContent = selectedCharacter.first || selectedCharacter.fullName || 'شخصيتك';
    $('#homeAvatar').textContent = (selectedCharacter.first || 'ش').charAt(0);
    renderHomeApps();
    showScreen('homeScreen');
  } catch (error) {
    showToast(apiMessage(error.message));
    if (error.message === 'phone_not_owned' || error.message === 'sim_not_owned') setSimUi(false);
    else setSimUi(true);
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
  navigator.serviceWorker.register('service-worker.js').catch(() => {});
}

document.getElementById('discordLogin').addEventListener('click', startDiscordLogin);

function setCustomWallpaper(dataUrl) {
  state.customWallpaper = dataUrl;
  state.wallpaper = 'custom';
  try {
    saveState();
    applyWallpaper();
    renderApp('settings');
    showToast('تم تعيين خلفيتك');
  } catch {
    state.customWallpaper = null;
    state.wallpaper = defaultState.wallpaper;
    showToast('الصورة كبيرة على مساحة المتصفح — جرّب صورة أصغر');
  }
}

function wallpaperPreviewStyle() {
  if (state.wallpaper === 'custom' && state.customWallpaper) {
    return `center / cover no-repeat url("${state.customWallpaper}")`;
  }
  return (wallpaperPresets[state.wallpaper] || wallpaperPresets[defaultState.wallpaper]).background;
}

function ensureLeaflet() {
  return new Promise((resolve, reject) => {
    if (window.L) return resolve(window.L);
    if (!document.getElementById('leafletCss')) {
      const link = document.createElement('link');
      link.id = 'leafletCss';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => resolve(window.L);
    script.onerror = () => reject(new Error('leaflet_load_failed'));
    document.head.appendChild(script);
  });
}

function gtaCRS(L) {
  const center_x = 117.3;
  const center_y = 172.8;
  const scale_x = 0.02072;
  const scale_y = 0.0205;
  return L.extend({}, L.CRS.Simple, {
    projection: L.Projection.LonLat,
    scale: zoom => Math.pow(2, zoom),
    zoom: sc => Math.log(sc) / Math.LN2,
    distance(a, b) {
      const dx = b.lng - a.lng;
      const dy = b.lat - a.lat;
      return Math.sqrt(dx * dx + dy * dy);
    },
    transformation: new L.Transformation(scale_x, center_x, -scale_y, center_y),
    infinite: true
  });
}

function renderMapPins(L, map) {
  if (!map._pinLayer) map._pinLayer = L.layerGroup().addTo(map);
  map._pinLayer.clearLayers();
  (state.mapPins || []).forEach((pin, index) => {
    const marker = L.circleMarker([pin.lat, pin.lng], {
      radius: 7,
      color: '#fff',
      weight: 2,
      fillColor: '#4f6dff',
      fillOpacity: 0.95
    }).bindPopup(`<b>${escapeHTML(pin.name)}</b><br/>${escapeHTML(pin.category || '')}`);
    marker.on('click', () => {
      if (mapAddMode) return;
    });
    map._pinLayer.addLayer(marker);
  });
}

async function initGtaMap() {
  const el = document.getElementById('gtaMap');
  if (!el) return;
  try {
    const L = await ensureLeaflet();
    if (gtaMapInstance) {
      gtaMapInstance.remove();
      gtaMapInstance = null;
    }
    const crs = gtaCRS(L);
    gtaMapInstance = L.map(el, {
      crs,
      minZoom: 1,
      maxZoom: 5,
      zoom: 2,
      preference: 'center',
      attributionControl: false
    });
    const style = $('#mapStyleSelect')?.value || 'atlas';
    gtaMapLayer = L.tileLayer(GTA_TILES[style] || GTA_TILES.atlas, {
      minZoom: 0,
      maxZoom: 5,
      noWrap: true,
      id: 'gta-tiles'
    }).addTo(gtaMapInstance);
    // مركز تقريبي على المدينة
    gtaMapInstance.setView([0, 0], 2);
    renderMapPins(L, gtaMapInstance);
    gtaMapInstance.on('click', e => {
      if (!mapAddMode) return;
      pendingPinLatLng = e.latlng;
      const form = $('#pinForm');
      if (form) form.hidden = false;
      showToast('اكتب اسم الموقع واحفظ');
    });
    setTimeout(() => gtaMapInstance.invalidateSize(), 80);
  } catch {
    el.innerHTML = '<p class="hint-line">تعذر تحميل خريطة GTA. تحقق من الاتصال.</p>';
  }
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
      html = whatsappScreen();
      break;
    case 'phone':
      html = phoneScreen();
      break;
    case 'messages':
      html = messagesScreen();
      break;
    case 'x':
      html = xScreen();
      break;
    case 'spotify':
    case 'music':
      html = musicScreen(id === 'spotify' ? 'Spotify' : 'Music');
      break;
    case 'safari':
      html = `${appHead('Safari', 'بحث Google وتصفح الويب')}<form class="browser-search-form" id="browserSearchForm"><label class="tiktok-url-field">ابحث في Google<input id="browserSearchQuery" type="search" maxlength="180" placeholder="اكتب سؤالك أو كلمات البحث" required /></label><button class="app-action" type="submit">بحث في Google</button></form><form id="browserForm"><label class="tiktok-url-field">أو افتح رابط HTTPS<input id="browserUrl" type="url" inputmode="url" placeholder="https://example.com" required /></label><button class="app-action" type="submit">فتح الموقع</button></form><p class="store-disclaimer">البحث والمواقع تفتح في تبويب المتصفح؛ الصفحات الخارجية لا تُعرض داخل إطار الموقع.</p>`;
      break;
    case 'maps':
      html = mapsScreen();
      break;
    case 'wallet':
      html = walletScreen();
      break;
    case 'camera':
      html = cameraScreen();
      break;
    case 'photos':
      html = photosScreen();
      break;
    case 'clock':
      html = `${appHead('Clock', 'الوقت المحلي')}<div class="clock-app-face"><strong>${$('#homeTime')?.textContent || '—'}</strong><span>ساوث كينق</span></div>`;
      break;
    case 'mail':
      html = mailScreen();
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
      html = missionsScreen();
      break;
    case 'chatgpt':
    case 'gemini':
    case 'manus':
    case 'grok':
      html = aiServiceScreen(id);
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
  if (id === 'maps') initGtaMap();
}
function bindAppActions(root) {
  root.querySelectorAll('[data-demo-action]').forEach(button => button.addEventListener('click', () => handleAction(button.dataset.demoAction)));
  root.querySelectorAll('[data-wallpaper]').forEach(button => button.addEventListener('click', () => setWallpaper(button.dataset.wallpaper)));
  root.querySelectorAll('[data-open-app-btn]').forEach(button => button.addEventListener('click', () => openApp(button.dataset.openAppBtn)));
  $('#wallpaperUploadInput', root)?.addEventListener('change', event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { showToast('اختر صورة'); return; }
    if (file.size > 2.5 * 1024 * 1024) { showToast('الصورة كبيرة (الحد ~2.5 ميجا)'); return; }
    const reader = new FileReader();
    reader.onload = () => setCustomWallpaper(reader.result);
    reader.onerror = () => showToast('فشل قراءة الصورة');
    reader.readAsDataURL(file);
  });
  $('#clearCustomWallpaper', root)?.addEventListener('click', () => {
    state.customWallpaper = null;
    state.wallpaper = defaultState.wallpaper;
    saveState();
    applyWallpaper();
    renderApp('settings');
    showToast('رجعت للخلفية الافتراضية');
  });

  $('#browserSearchForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    const query = ($('#browserSearchQuery', root)?.value || '').trim();
    if (!query) return;
    window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank', 'noopener,noreferrer');
  });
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

  // TikTok — رابط
  $('#tiktokAddForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    const video = parseTikTokVideoUrl($('#tiktokUrlInput', root)?.value);
    if (!video) { showToast('أدخل رابط فيديو TikTok عام بصيغته الكاملة'); return; }
    if (state.tiktokVideos.some(url => parseTikTokVideoUrl(url)?.id === video.id)) { showToast('هذا المقطع مضاف بالفعل'); return; }
    state.tiktokVideos = [video.url, ...state.tiktokVideos].slice(0, 5);
    saveState();
    renderApp('tiktok');
    showToast('تمت إضافة فيديو TikTok');
  });
  root.querySelectorAll('[data-remove-tiktok]').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.removeTiktok;
    state.tiktokVideos = state.tiktokVideos.filter(url => parseTikTokVideoUrl(url)?.id !== id);
    saveState();
    renderApp('tiktok');
    showToast('تمت إزالة المقطع');
  }));

  // TikTok — رفع محلي
  $('#localVideoInput', root)?.addEventListener('change', event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) { showToast('اختر ملف فيديو'); return; }
    if (file.size > 3.5 * 1024 * 1024) { showToast('الفيديو كبير (الحد ~3.5 ميجا)'); return; }
    if ((state.localVideos || []).length >= 4) { showToast('الحد 4 فيديوهات محلية'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      state.localVideos = [{ name: file.name, dataUrl: reader.result, at: Date.now() }, ...(state.localVideos || [])].slice(0, 4);
      try {
        saveState();
        renderApp('tiktok');
        showToast('تم رفع الفيديو');
      } catch {
        state.localVideos = (state.localVideos || []).slice(1);
        showToast('مساحة التخزين ممتلئة؛ جرّب فيديو أصغر');
      }
    };
    reader.onerror = () => showToast('فشل قراءة الملف');
    reader.readAsDataURL(file);
  });
  root.querySelectorAll('[data-remove-local]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.removeLocal);
    state.localVideos = (state.localVideos || []).filter((_, i) => i !== index);
    saveState();
    renderApp('tiktok');
    showToast('تمت إزالة الفيديو');
  }));

  // X — تغريد
  const tweetText = $('#tweetText', root);
  tweetText?.addEventListener('input', () => {
    const count = $('#tweetCount', root);
    if (count) count.textContent = `${tweetText.value.length} / 280`;
  });
  $('#tweetForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    const text = ($('#tweetText', root)?.value || '').trim();
    if (!text) return;
    state.tweets = [{ text, author: characterDisplayName(), at: Date.now() }, ...(state.tweets || [])].slice(0, 50);
    saveState();
    renderApp('x');
    showToast('تم نشر التغريدة');
  });
  root.querySelectorAll('[data-remove-tweet]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.removeTweet);
    state.tweets = (state.tweets || []).filter((_, i) => i !== index);
    saveState();
    renderApp('x');
  }));

  // Messages
  $('#newChatForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    const name = ($('#chatNameInput', root)?.value || '').trim();
    if (!name) return;
    state.chats = [{ name, messages: [], at: Date.now() }, ...(state.chats || [])].slice(0, 30);
    saveState();
    renderApp('messages');
    showToast('تم إنشاء المحادثة');
  });
  root.querySelectorAll('[data-open-chat]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.openChat);
    $('#appContent').innerHTML = chatThreadScreen(index);
    bindAppActions($('#appContent'));
  }));
  root.querySelectorAll('[data-back-chats]').forEach(button => button.addEventListener('click', () => renderApp('messages')));
  $('#sendMessageForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    const index = Number(event.currentTarget.dataset.chatIndex);
    const text = ($('#messageInput', root)?.value || '').trim();
    if (!text || !state.chats?.[index]) return;
    state.chats[index].messages = [...(state.chats[index].messages || []), { text, mine: true, at: Date.now() }];
    state.chats[index].at = Date.now();
    saveState();
    $('#appContent').innerHTML = chatThreadScreen(index);
    bindAppActions($('#appContent'));
  });

  // WhatsApp — separate device-local RP chats.
  $('#newWhatsappChatForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    const name = ($('#waContactName', root)?.value || '').trim();
    const phone = ($('#waContactPhone', root)?.value || '').trim();
    if (!name || !/^05\d{8}$/.test(phone)) { showToast('أدخل رقم شريحة صحيحًا يبدأ بـ05 ويتكون من 10 أرقام'); return; }
    const existing = (state.whatsappChats || []).findIndex(chat => chat.phone === phone);
    if (existing >= 0) {
      $('#appContent').innerHTML = whatsappThreadScreen(existing);
      bindAppActions($('#appContent'));
      return;
    }
    state.whatsappChats = [{ name, phone, messages: [], at: Date.now() }, ...(state.whatsappChats || [])].slice(0, 30);
    saveState();
    renderApp('whatsapp');
    showToast('أُضيفت محادثة RP على هذا الجهاز');
  });
  root.querySelectorAll('[data-open-whatsapp-chat]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.openWhatsappChat);
    $('#appContent').innerHTML = whatsappThreadScreen(index);
    bindAppActions($('#appContent'));
    const thread = $('#waThread');
    if (thread) thread.scrollTop = thread.scrollHeight;
  }));
  root.querySelectorAll('[data-back-whatsapp]').forEach(button => button.addEventListener('click', () => renderApp('whatsapp')));
  root.querySelectorAll('[data-remove-whatsapp-chat]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.removeWhatsappChat);
    state.whatsappChats = (state.whatsappChats || []).filter((_, chatIndex) => chatIndex !== index);
    saveState();
    renderApp('whatsapp');
  }));
  $('#sendWhatsappMessageForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    const index = Number(event.currentTarget.dataset.chatIndex);
    const text = ($('#waMessageInput', root)?.value || '').trim();
    const chat = state.whatsappChats?.[index];
    if (!text || !chat) return;
    chat.messages = [...(chat.messages || []), { text, mine: true, at: Date.now() }].slice(-100);
    chat.at = Date.now();
    saveState();
    $('#appContent').innerHTML = whatsappThreadScreen(index);
    bindAppActions($('#appContent'));
    const thread = $('#waThread');
    if (thread) thread.scrollTop = thread.scrollHeight;
  });

  // Market
  $('#marketForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = (form.querySelector('[name=name]')?.value || '').trim();
    const price = (form.querySelector('[name=price]')?.value || '').trim();
    const dark = form.dataset.dark === '1';
    if (!name) return;
    state.marketItems = [{ name, price, dark, at: Date.now() }, ...(state.marketItems || [])].slice(0, 40);
    saveState();
    renderApp(dark ? 'darkweb' : 'citymarket');
    showToast('تمت إضافة العرض');
  });
  root.querySelectorAll('[data-remove-market]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.removeMarket);
    state.marketItems = (state.marketItems || []).filter((_, i) => i !== index);
    saveState();
    renderApp(currentApp);
  }));

  // Photos
  $('#photoUploadInput', root)?.addEventListener('change', event => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 2.5 * 1024 * 1024) { showToast('الصورة كبيرة (الحد ~2.5 ميجا)'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      state.photos = [{ dataUrl: reader.result, at: Date.now() }, ...(state.photos || [])].slice(0, 20);
      try { saveState(); renderApp('photos'); showToast('تمت إضافة الصورة'); }
      catch { showToast('مساحة التخزين ممتلئة'); }
    };
    reader.readAsDataURL(file);
  });
  root.querySelectorAll('[data-remove-photo]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.removePhoto);
    state.photos = (state.photos || []).filter((_, i) => i !== index);
    saveState();
    renderApp('photos');
  }));

  // Camera
  $('#startCameraBtn', root)?.addEventListener('click', async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      const video = $('#cameraPreview', root);
      if (video) {
        video.srcObject = stream;
        video.play();
      }
      showToast('الكاميرا شغالة');
    } catch {
      showToast('ما قدرنا نفتح الكاميرا — أعطِ الإذن من المتصفح');
    }
  });
  $('#snapPhotoBtn', root)?.addEventListener('click', () => {
    const video = $('#cameraPreview', root);
    const canvas = $('#cameraCanvas', root);
    if (!video || !canvas || !video.videoWidth) { showToast('شغّل الكاميرا أولاً'); return; }
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    state.photos = [{ dataUrl, at: Date.now() }, ...(state.photos || [])].slice(0, 20);
    try { saveState(); showToast('تم حفظ الصورة في Photos'); }
    catch { showToast('مساحة التخزين ممتلئة'); }
  });

  // Mail
  $('#mailForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    const subject = ($('#mailSubject', root)?.value || '').trim();
    const body = ($('#mailBody', root)?.value || '').trim();
    if (!subject || !body) return;
    state.mails = [{ subject, body, at: Date.now() }, ...(state.mails || [])].slice(0, 30);
    saveState();
    renderApp('mail');
    showToast('تم إرسال الرسالة للوارد');
  });
  root.querySelectorAll('[data-remove-mail]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.removeMail);
    state.mails = (state.mails || []).filter((_, i) => i !== index);
    saveState();
    renderApp('mail');
  }));

  // Music: validate external links and support local audio upload.
  $('#musicUploadInput', root)?.addEventListener('change', event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) { showToast('اختر ملف صوت'); return; }
    if (file.size > 3 * 1024 * 1024) { showToast('الحد الأقصى للصوت 3 ميجا'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      state.musicTracks = [{ title: file.name.replace(/\.[^.]+$/, ''), dataUrl: reader.result, at: Date.now() }, ...(state.musicTracks || [])].slice(0, 30);
      try { saveState(); renderApp(currentApp); showToast('أُضيف الملف الصوتي'); }
      catch { state.musicTracks.shift(); showToast('مساحة التخزين ممتلئة؛ جرّب ملفًا أصغر'); }
    };
    reader.onerror = () => showToast('تعذر قراءة الملف الصوتي');
    reader.readAsDataURL(file);
  });
  $('#musicForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    const title = ($('#trackTitle', root)?.value || '').trim();
    const rawUrl = ($('#trackUrl', root)?.value || '').trim();
    const url = rawUrl ? safeHttpsUrl(rawUrl) : '';
    if (!title) return;
    if (rawUrl && !url) { showToast('استخدم رابط HTTPS صالحًا'); return; }
    state.musicTracks = [{ title, url, at: Date.now() }, ...(state.musicTracks || [])].slice(0, 30);
    saveState();
    renderApp(currentApp);
    showToast('تمت إضافة المقطع');
  });
  root.querySelectorAll('[data-remove-track]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.removeTrack);
    state.musicTracks = (state.musicTracks || []).filter((_, i) => i !== index);
    saveState();
    renderApp(currentApp);
  }));

  // Missions
  $('#missionForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    const title = ($('#missionTitle', root)?.value || '').trim();
    if (!title) return;
    state.missionsList = [{ title, done: false, at: Date.now() }, ...(state.missionsList || [])].slice(0, 30);
    saveState();
    renderApp('missions');
    showToast('تمت إضافة المهمة');
  });
  root.querySelectorAll('[data-toggle-mission]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.toggleMission);
    if (!state.missionsList?.[index]) return;
    state.missionsList[index].done = !state.missionsList[index].done;
    saveState();
    renderApp('missions');
  }));
  root.querySelectorAll('[data-remove-mission]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.removeMission);
    state.missionsList = (state.missionsList || []).filter((_, i) => i !== index);
    saveState();
    renderApp('missions');
  }));

  // GTA Map controls
  $('#mapAddModeBtn', root)?.addEventListener('click', () => {
    mapAddMode = !mapAddMode;
    const btn = $('#mapAddModeBtn', root);
    if (btn) btn.textContent = mapAddMode ? '✓ التحديد مفعّل — اضغط الخريطة' : '＋ وضع التحديد';
    showToast(mapAddMode ? 'اضغط أي مكان على الخريطة' : 'تم إيقاف وضع التحديد');
  });
  $('#mapStyleSelect', root)?.addEventListener('change', () => {
    if (!gtaMapInstance || !window.L) return;
    const style = $('#mapStyleSelect', root).value;
    if (gtaMapLayer) gtaMapInstance.removeLayer(gtaMapLayer);
    gtaMapLayer = window.L.tileLayer(GTA_TILES[style] || GTA_TILES.atlas, { minZoom: 0, maxZoom: 5, noWrap: true }).addTo(gtaMapInstance);
  });
  $('#pinForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    if (!pendingPinLatLng) return;
    const name = ($('#pinName', root)?.value || '').trim();
    const category = ($('#pinCategory', root)?.value || 'أخرى').trim();
    if (!name) return;
    state.mapPins = [{ name, category, lat: pendingPinLatLng.lat, lng: pendingPinLatLng.lng, at: Date.now() }, ...(state.mapPins || [])].slice(0, 80);
    saveState();
    pendingPinLatLng = null;
    mapAddMode = false;
    renderApp('maps');
    showToast('تم حفظ الموقع على الخريطة');
  });
  $('#cancelPinBtn', root)?.addEventListener('click', () => {
    pendingPinLatLng = null;
    const form = $('#pinForm', root);
    if (form) form.hidden = true;
  });
  root.querySelectorAll('[data-remove-pin]').forEach(button => button.addEventListener('click', event => {
    event.stopPropagation();
    const index = Number(button.dataset.removePin);
    state.mapPins = (state.mapPins || []).filter((_, i) => i !== index);
    saveState();
    renderApp('maps');
  }));
  root.querySelectorAll('[data-focus-pin]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.focusPin);
    const pin = state.mapPins?.[index];
    if (pin && gtaMapInstance) gtaMapInstance.setView([pin.lat, pin.lng], 4);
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
  const botItems = rpData?.inventory || [];
  const list = botItems.length
    ? botItems.map(item => `<div class="demo-row inventory-card">${appIcon('inventory', 'row-art')}<span class="demo-row-copy"><b>${escapeHTML(item.name)}</b><small>${item.quantity == null ? 'من حقيبة الشخصية' : `الكمية: ${toArabicNumber(item.quantity)}`}</small></span></div>`).join('')
    : empty('الحقيبة فارغة', 'ما فيه عناصر من البوت لهالشخصية حالياً.', 'inventory');
  return `${appHead('Inventory', `أغراض ${selectedCharacter?.first || 'الشخصية'}`)}<div class="inventory-count">${toArabicNumber(botItems.length)} عناصر</div><div class="demo-list">${list}</div>`;
}
function marketScreen(dark) {
  const title = dark ? 'Dark Web' : 'City Market';
  const tag = dark ? 'سري' : 'عام';
  const items = (state.marketItems || []).filter(i => Boolean(i.dark) === dark);
  const list = items.length
    ? items.map((item, i) => `<div class="market-card"><div><b>${escapeHTML(item.name)}</b><small>${escapeHTML(item.price || '—')} ر.م · ${tag}</small></div><button type="button" data-remove-market="${state.marketItems.indexOf(item)}">إزالة</button></div>`).join('')
    : empty('ما فيه عروض', 'أضف عرض RP محلي من النموذج تحت.', dark ? 'darkweb' : 'citymarket');
  return `${appHead(title, 'سوق RP محلي')}<form class="compose-form" id="marketForm" data-dark="${dark ? '1' : '0'}"><input name="name" type="text" maxlength="60" placeholder="اسم الغرض" required /><input name="price" type="text" maxlength="20" placeholder="السعر (اختياري)" /><button class="app-action" type="submit">＋ إضافة عرض</button></form><div class="market-list">${list}</div><p class="store-disclaimer">عروض محلية للـ RP فقط؛ لا تنقل أغراض أو فلوس حقيقية.</p>`;
}

$('#skipLoading').addEventListener('click', finishLoading);
$('#continueCharacter').addEventListener('click', chooseCharacter);
$('#buySim')?.addEventListener('click', purchaseSim);
$('#backToCharacters').addEventListener('click', () => showScreen('characterScreen'));
$('#enterPhone').addEventListener('click', async () => {
  if (!selectedCharacter) return;
  $('#enterPhone').disabled = true;
  try {
    const access = await apiRequest('/api/phone/access');
    if (!access.canOpen) throw new Error(access.reason || 'phone_not_owned');
    setSimUi(true, access.phoneNumber || '');
    rpData = await apiRequest('/api/rp-data');
    $('#homeName').textContent = selectedCharacter.first || selectedCharacter.fullName || 'شخصيتك';
    $('#homeAvatar').textContent = (selectedCharacter.first || 'ش').charAt(0);
    renderHomeApps();
    showScreen('homeScreen');
  } catch (error) {
    showToast(apiMessage(error.message));
    setSimUi(error.message !== 'phone_not_owned' && error.message !== 'sim_not_owned');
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
  navigator.serviceWorker.register('service-worker.js').catch(() => {});
}

document.getElementById('discordLogin').addEventListener('click', startDiscordLogin);
