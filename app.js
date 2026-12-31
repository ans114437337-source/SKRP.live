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
  { id: 'wallet', name: 'South Bank', sub: 'كاش · إيداع · تحويل', icon: 'applepay', system: true },
  { id: 'clock', name: 'Clock', sub: 'الساعة', icon: 'clock', system: true },
  { id: 'mail', name: 'Mail', sub: 'البريد', icon: 'mail', system: true },
  { id: 'music', name: 'Music', sub: 'الموسيقى', icon: 'music', system: true },
  { id: 'settings', name: 'Settings', sub: 'الإعدادات', icon: 'settings', system: true },
  { id: 'tiktok', name: 'TikTok', sub: 'مقاطع المدينة', icon: 'tiktok', catalog: true, description: 'موجز مقاطع RP داخل الجوال وإضافة فيديو من ملفاتك.' },
  { id: 'whatsapp', name: 'WhatsApp', sub: 'محادثات برقم RP', icon: 'whatsapp', catalog: true, description: 'دفتر جهات اتصال ورسائل مرتبطة بأرقام الشرائح داخل المدينة.' },
  { id: 'x', name: 'X', sub: 'منشورات المدينة', icon: 'x', catalog: true, description: 'موجز RP داخل الجوال: اكتب منشورًا وتصفّح منشورات المدينة.' },
  { id: 'spotify', name: 'Spotify', sub: 'مشغل ومكتبة RP', icon: 'spotify', catalog: true, description: 'مكتبة صوت ومشغل داخل الهاتف لملفاتك الصوتية.' },
  { id: 'chatgpt', name: 'ChatGPT', sub: 'مساعد داخل ساوث كينق', icon: 'chatgpt', catalog: true, description: 'واجهة محادثة داخل التطبيق؛ لا تفتح خدمة خارجية ولا تعرض ردودًا وهمية.' },
  { id: 'gemini', name: 'Gemini', sub: 'مساعد داخل ساوث كينق', icon: 'gemini', catalog: true, description: 'واجهة محادثة داخل التطبيق؛ لا تفتح خدمة خارجية ولا تعرض ردودًا وهمية.' },
  { id: 'manus', name: 'Manus', sub: 'مساعد داخل ساوث كينق', icon: 'manus', catalog: true, description: 'واجهة محادثة داخل التطبيق؛ لا تفتح خدمة خارجية ولا تعرض ردودًا وهمية.' },
  { id: 'grok', name: 'Grok', sub: 'مساعد داخل ساوث كينق', icon: 'grok', catalog: true, description: 'واجهة محادثة داخل التطبيق؛ لا تفتح خدمة خارجية ولا تعرض ردودًا وهمية.' },
  { id: 'darkweb', name: 'Dark Web', sub: 'سوق عناصر RP', icon: 'darkweb', catalog: true, description: 'سوق داخلي لبيع وشراء عناصر الشخصية مقابل رصيد اللعبة.' },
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
  mapPin: '<svg viewBox="0 0 24 24"><path d="M20 10c0 5.4-8 12-8 12S4 15.4 4 10a8 8 0 1 1 16 0Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  sparkles: '<svg viewBox="0 0 24 24"><path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  upload: '<svg viewBox="0 0 24 24"><path d="M12 16V4m0 0L7 9m5-5 5 5M5 15v4h14v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevronRight: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  southking: '<svg viewBox="0 0 24 24"><path d="M12 2 20 5v6c0 5.1-3.4 8.7-8 11-4.6-2.3-8-5.9-8-11V5l8-3Z"/><path d="m8 12 2.4 2.4L16.5 8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
const defaultState = {
  installedApps: [...DEFAULT_INSTALLED, 'tiktok', 'whatsapp', 'x', 'spotify', 'darkweb', 'citymarket', 'inventory', 'missions'],
  wallpaper: 'aurora', customWallpaper: null, tiktokVideos: [], localVideos: [], tweets: [], chats: [], whatsappChats: [],
  callLog: [], photos: [], musicTracks: [], marketItems: [], missionsList: [], mails: [], mapPins: []
};
let state = loadState();
const socialFeeds = { tiktok: null, x: null };
let bankData = null;
let selectedCharacter = null;
let accountData = null;
let rpData = null;
let loadingTimer = null;
let loadingFinished = false;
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
function setLoadingProgress(progress) {
  const value = Math.max(15, Math.min(100, Math.round(Number(progress) || 0)));
  const fill = $('#progressFill');
  const label = $('#progressLabel');
  if (fill) fill.style.width = `${value}%`;
  if (label) label.textContent = `${toArabicNumber(value)}٪`;
}
function startLoading() {
  if (loadingTimer) {
    clearInterval(loadingTimer);
    clearTimeout(loadingTimer);
  }
  loadingFinished = false;
  setLoadingProgress(15);
  const startedAt = Date.now();
  const duration = 2000;
  loadingTimer = setInterval(() => {
    if (loadingFinished) return;
    const progress = Math.min(100, 15 + ((Date.now() - startedAt) / duration) * 85);
    setLoadingProgress(progress);
    if (progress >= 100) finishLoading();
  }, 50);
}
async function finishLoading() {
  if (loadingFinished) return;
  loadingFinished = true;
  if (loadingTimer) {
    clearInterval(loadingTimer);
    clearTimeout(loadingTimer);
    loadingTimer = null;
  }
  setLoadingProgress(100);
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
    sim_database_unavailable: 'تعذر اتصال الخادم بقاعدة البوت لإتمام الشراء. راجع سجل Render لصلاحية الكتابة واتصال MongoDB.',
    same_origin_required: 'أعد تحميل الموقع ثم حاول شراء الشريحة من الصفحة نفسها.', sim_record_invalid: 'سجل الشريحة لهذه الشخصية يحتاج مراجعة إدارة السيرفر.',
    purchase_conflict: 'تغير الرصيد أو حالة الشريحة أثناء الطلب. حدّث الصفحة وتحقق من البوت.', invalid_sim_response: 'لم يصل رقم شريحة صالح من الخادم.',
    character_not_selected: 'اختر شخصية مقبولة أولًا.', invalid_character: 'اختيار الشخصية غير صالح.',
    invalid_bank_operation: 'عملية البنك غير معروفة.', invalid_amount: 'أدخل مبلغًا صحيحًا أكبر من صفر.', invalid_recipient: 'أدخل رقم هوية صحيحًا.',
    insufficient_bank_balance: 'الرصيد البنكي لا يكفي لهذه العملية.', recipient_not_found: 'لم نعثر على شخصية مقبولة بهذا الرقم.',
    cannot_transfer_to_self: 'لا يمكن التحويل إلى شخصيتك نفسها.', bank_unavailable_in_prison: 'خدمات البنك غير متاحة أثناء السجن.',
    bank_unavailable_while_clamped: 'خدمات البنك متوقفة لهذه الشخصية.', bank_service_blocked: 'خدمات البنك موقوفة من سجل البوت.',
    bank_write_not_configured: 'كتابة البنك الآمنة غير مهيأة.', bank_operation_failed: 'تعذر إتمام معاملة البنك؛ تحقق من الرصيد ثم أعد المحاولة.',
    social_feed_unavailable: 'تعذر تحميل الموجز المشترك.', social_post_unavailable: 'تعذر نشر المحتوى على الخادم.',
    social_like_unavailable: 'تعذر تحديث الإعجاب.', social_comment_unavailable: 'تعذر إرسال التعليق.',
    social_delete_unavailable: 'تعذر حذف المنشور.', storage_not_configured: 'تخزين الفيديو غير مهيأ.',
    storage_upload_unavailable: 'تعذر إصدار رابط رفع الفيديو.', unsupported_video: 'اختر MP4 أو MOV أو WebM حتى 200 ميجابايت.',
    video_upload_required: 'يجب رفع الفيديو إلى التخزين قبل نشره.', empty_post: 'اكتب نص المنشور أولًا.', empty_comment: 'اكتب تعليقًا قبل الإرسال.',
    post_not_found: 'المنشور غير موجود.', post_not_found_or_not_owner: 'لا يمكن حذف هذا المنشور.', invalid_post: 'معرّف المنشور غير صالح.'
  })[code] || 'تعذر إكمال الطلب. حاول لاحقًا.';
}
async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...options,
    signal: options.signal || AbortSignal.timeout(20000),
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'request_failed');
  return data;
}

async function refreshSocialFeed(kind) {
  try {
    const result = await apiRequest(`/api/social/${kind}`);
    socialFeeds[kind] = Array.isArray(result.posts) ? result.posts : [];
    if (currentApp === kind) renderApp(kind);
  } catch (error) {
    socialFeeds[kind] = [];
    if (currentApp === kind) {
      renderApp(kind);
      showToast(apiMessage(error.message));
    }
  }
}

async function refreshBankData() {
  try {
    bankData = await apiRequest('/api/bank');
    if (currentApp === 'wallet') renderApp('wallet');
  } catch (error) {
    bankData = null;
    if (currentApp === 'wallet') {
      renderApp('wallet');
      showToast(apiMessage(error.message));
    }
  }
}

async function uploadTiktokVideo(file, caption) {
  const supported = ['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type);
  if (!supported || !Number.isSafeInteger(file.size) || file.size <= 0 || file.size > 200 * 1024 * 1024) throw new Error('unsupported_video');
  const uploadInfo = await apiRequest('/api/social/tiktok/upload', {
    method: 'POST',
    body: JSON.stringify({ mimeType: file.type, size: file.size })
  });
  const uploadResponse = await fetch(uploadInfo.uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file
  });
  if (!uploadResponse.ok) throw new Error('storage_upload_unavailable');
  const result = await apiRequest('/api/social/tiktok', {
    method: 'POST',
    body: JSON.stringify({ mediaKey: uploadInfo.mediaKey, text: caption })
  });
  socialFeeds.tiktok = [result.post, ...(socialFeeds.tiktok || [])].slice(0, 40);
  return result.post;
}

async function executeBankOperation(form, operation) {
  const values = Object.fromEntries(new FormData(form).entries());
  const body = { amount: Number(values.amount) };
  if (operation === 'transfer') body.recipientIdentity = Number(values.recipientIdentity);
  const button = form.querySelector('button[type="submit"]');
  if (button) button.disabled = true;
  try {
    bankData = await apiRequest(`/api/bank/${operation}`, { method: 'POST', body: JSON.stringify(body) });
    renderApp('wallet');
    showToast(({ deposit: 'تم الإيداع في بنك ساوث كينق', withdraw: 'تم سحب المبلغ إلى الكاش', transfer: 'تم التحويل إلى الشخصية' })[operation]);
  } catch (error) {
    showToast(apiMessage(error.message));
  } finally {
    if (button?.isConnected) button.disabled = false;
  }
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
    return `<button class="character-card ${selected ? 'selected' : ''}" data-character-index="${character.index}" aria-pressed="${selected}"><span class="character-art art-live"><span class="portrait-glow"></span><b>${escapeHTML(initial)}</b><span class="portrait-star" aria-hidden="true">${inlineIcon('sparkles')}</span><span class="portrait-scan"></span></span><span class="character-info"><span class="character-role">${escapeHTML(character.job || 'مواطن')} <i></i></span><strong>${escapeHTML(name)}</strong><span class="character-details"><span>الميلاد <b>${escapeHTML(character.birthday || 'غير مسجل')}</b></span></span></span><span class="select-ring"><i></i></span></button>`;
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
    bankData = null;
    socialFeeds.tiktok = null;
    socialFeeds.x = null;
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
    buyButton.textContent = owned ? 'تم شراء الشريحة' : 'شراء الشريحة من Settings · 500';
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
async function purchaseSim(buttonId = 'buySim') {
  if (!selectedCharacter) { showToast('اختر شخصية مقبولة أولًا'); return; }
  const button = $('#' + buttonId);
  const status = $('#simStatus');
  if (button) { button.disabled = true; button.textContent = 'جارٍ الشراء…'; }
  if (status) status.textContent = 'نتحقق من الشخصية والرصيد لدى خادم البوت…';
  try {
    const result = await apiRequest('/api/sim/purchase', { method: 'POST', body: JSON.stringify({}) });
    if (typeof result.phoneNumber !== 'string' || !/^05\d{8}$/.test(result.phoneNumber)) throw new Error('invalid_sim_response');
    selectedCharacter.phoneNumber = result.phoneNumber;
    if (Number.isFinite(Number(result.cash))) selectedCharacter.cash = Number(result.cash);
    setSimUi(true, result.phoneNumber);
    if (currentApp === 'settings') renderApp('settings');
    showToast(result.alreadyOwned ? 'الشريحة موجودة مسبقًا' : `تم شراء الشريحة · ${result.phoneNumber}`);
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError';
    const message = timedOut
      ? 'تأخر رد الخادم. تحقّق من رقم الشريحة قبل إعادة المحاولة لتجنب تكرار الطلب.'
      : apiMessage(error.message);
    if (status) status.textContent = message;
    if (button) { button.disabled = false; button.textContent = 'شراء الشريحة من Settings · 500'; }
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
function inlineIcon(name, className = '') {
  return `<span class="inline-svg-icon ${className}" aria-hidden="true">${svg[name] || svg.southking}</span>`;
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
  if (id === 'tiktok' || id === 'x') void refreshSocialFeed(id);
  if (id === 'wallet') void refreshBankData();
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
function aiServiceScreen(id) {
  return `${appHead(appById[id].name, 'محادثة ذكاء اصطناعي داخل ساوث كينق')}<div class="app-hero"><span class="app-hero-label">مساعد ساوث كينق</span><strong>محادثتك تبقى داخل الجوال</strong><p>لن نفتح موقعًا خارجيًا ولن نعرض إجابة مختلقة. يلزم ربط محرك ذكاء اصطناعي خادمي قبل إرسال الرسائل.</p></div><div class="ai-chat-placeholder" aria-live="polite">${inlineIcon('sparkles')}<b>ابدأ محادثتك هنا</b><small>سيظهر الرد الحقيقي في هذه الشاشة بعد ربط المحرك.</small></div>`;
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
  return `${appHead('App Store', 'تطبيقات ساوث كينق')}<div class="store-feature">${appIcon('appstore', 'store-feature-icon')}<div><span>رتّب شاشة جوالك</span><b>أضف أو أزل أيقونات الموقع</b><small>تطبيقات RP تعمل داخل الجوال</small></div></div><label class="store-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.2"/><path d="m15.4 15.4 4.2 4.2"/></svg><input id="appStoreSearch" type="search" placeholder="ابحث عن تطبيق" autocomplete="off" /></label><div class="store-section-heading"><b>التطبيقات</b><span>ساوث كينق</span></div><div class="store-catalog" id="storeCatalog"></div>`;
}
function settingsScreen() {
  const options = Object.entries(wallpaperPresets).map(([id, preset]) => `<button class="wallpaper-choice" type="button" data-wallpaper="${id}" aria-pressed="${state.wallpaper === id}"><span class="wallpaper-swatch" style="background:${preset.background}"></span><span>${preset.label}</span></button>`).join('');
  const name = selectedCharacter?.fullName || [selectedCharacter?.first, selectedCharacter?.last].filter(Boolean).join(' ') || 'لا توجد شخصية محددة';
  const connected = Boolean(accountData?.authenticated);
  const customActive = state.wallpaper === 'custom' && state.customWallpaper;
  const sim = typeof selectedCharacter?.phoneNumber === 'string' && /^05\d{8}$/.test(selectedCharacter.phoneNumber);
  return `${appHead('Settings', 'إعدادات iPhone في ساوث كينق')}<div class="profile-strip"><span class="profile-avatar">${escapeHTML(name.charAt(0) || 'ش')}</span><span><b>${escapeHTML(name)}</b><small>${escapeHTML(selectedCharacter?.job || 'شخصية مقبولة من البوت')}</small></span></div><section class="sim-settings-card"><div><span>الاتصال الخلوي</span><small>${sim ? 'شريحة ساوث كينق مملوكة لهذه الشخصية' : 'شريحة جديدة · 500 من الكاش'}</small><b id="settingsSimNumber" dir="ltr">${sim ? escapeHTML(selectedCharacter.phoneNumber) : '05xxxxxxxx'}</b></div><button class="sim-settings-button" id="settingsBuySim" type="button" ${sim ? 'disabled' : ''}>${sim ? 'مفعّلة' : 'شراء بـ500'}</button></section><section class="wallpaper-section" aria-label="اختيار خلفية الشاشة"><div class="wallpaper-heading"><b>خلفية الشاشة</b><small>اختر جاهزة أو ارفع صورتك</small></div><div class="wallpaper-preview" style="background:${wallpaperPreviewStyle()}"><span>معاينة الخلفية</span></div><div class="wallpaper-grid" role="group" aria-label="الخلفيات المتاحة">${options}</div><div class="wallpaper-upload-row"><label class="file-upload-btn"><input id="wallpaperUploadInput" type="file" accept="image/*" hidden /><span>${inlineIcon('upload')}رفع خلفية من جهازك</span></label>${customActive ? '<button type="button" class="subtle-button" id="clearCustomWallpaper">إزالة صورتي</button>' : ''}</div><p class="wallpaper-storage-note">الصورة تُحفظ على هذا المتصفح فقط (حد تقريبي 2.5 ميجا). لم تُفعّل مزامنة iCloud.</p></section><div class="settings-section"><div class="setting-row"><span>تاريخ الميلاد</span><small>${escapeHTML(selectedCharacter?.birthday || '—')}</small></div><div class="setting-row"><span>حساب Discord</span><small>${connected ? escapeHTML(accountData.user?.name || 'متصل') : 'غير متصل'}</small></div><div class="setting-row"><span>مزامنة iCloud</span><small>غير مفعّلة</small></div><div class="setting-row"><span>ملكية الجهاز</span><small>شخصية البوت المقبولة</small></div></div><div class="settings-help"><b>إضافة ساوث كينق إلى iPhone</b><p>من Safari اضغط مشاركة، ثم «إضافة إلى الشاشة الرئيسية»، وبعدها فعّل «فتح كتطبيق ويب» واضغط «إضافة».</p></div><button class="app-action" data-demo-action="switch">تغيير الشخصية</button><button class="app-action" data-demo-action="logout">تسجيل الخروج من Discord</button><p class="store-disclaimer">تطبيقات الموقع ليست تطبيقات iOS مستقلة، وiCloud غير متصل.</p>`;
}
function tiktokScreen() {
  const posts = socialFeeds.tiktok;
  const cards = Array.isArray(posts) ? posts.map(post => `<article class="tiktok-video-card"><div class="tiktok-player-frame"><video class="tiktok-player" src="${escapeHTML(post.mediaUrl || '')}" controls playsinline preload="metadata"></video></div><div class="tiktok-post-content"><header><span class="social-avatar">${escapeHTML((post.author || 'م').charAt(0))}</span><b>${escapeHTML(post.author)}</b><time>${formatTime(post.createdAt)}</time></header>${post.text ? `<p>${escapeHTML(post.text)}</p>` : ''}<div class="social-actions"><button type="button" class="social-like ${post.viewerLiked ? 'is-liked' : ''}" data-social-like="tiktok" data-post-id="${escapeHTML(post.id)}" aria-pressed="${post.viewerLiked}"><span aria-hidden="true">♥</span> أعجبني <b>${toArabicNumber(post.likeCount)}</b></button>${post.isOwner ? `<button type="button" class="social-delete" data-social-delete="tiktok" data-post-id="${escapeHTML(post.id)}">حذف</button>` : ''}</div><div class="social-comments">${post.comments.map(comment => `<p><b>${escapeHTML(comment.author)}</b> ${escapeHTML(comment.text)}</p>`).join('')}</div><form class="social-comment-form" data-social-comment="tiktok" data-post-id="${escapeHTML(post.id)}"><input type="text" maxlength="500" placeholder="اكتب تعليقًا…" required /><button type="submit" aria-label="إرسال التعليق">إرسال</button></form></div></article>`).join('') : '<div class="social-loading">جار تحميل مقاطع المدينة…</div>';
  const feed = Array.isArray(posts) ? (cards || empty('ما فيه مقاطع بعد', 'ارفع أول مقطع RP ليظهر للاعبين في الموجز.', 'tiktok')) : cards;
  return `${appHead('TikTok', 'مقاطع RP من لاعبي المدينة')}<section class="tiktok-upload-panel"><label class="file-upload-btn"><input id="localVideoInput" type="file" accept="video/mp4,video/webm,video/quicktime" hidden /><span>${inlineIcon('upload')}رفع فيديو من جهازك</span></label><input id="tiktokCaption" type="text" maxlength="300" placeholder="اكتب وصف المقطع (اختياري)" /><small>لا يوجد حد مدة بالدقائق؛ حد حجم الملف 200 ميجابايت. تظهر المقاطع للاعبين بعد الرفع.</small></section><div class="live-setup-note"><span class="live-dot"></span><div><b>البث المباشر</b><small>يتطلب إعداد مزود WebRTC؛ لن نعرض بثًا غير متصل على أنه يعمل.</small></div></div><div class="tiktok-feed">${feed}</div>`;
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
  const posts = socialFeeds.x;
  const list = Array.isArray(posts) ? posts.map(post => `<article class="x-post"><header><span class="social-avatar">${escapeHTML((post.author || 'م').charAt(0))}</span><div class="x-author"><b>${escapeHTML(post.author)}</b><small>${formatTime(post.createdAt)}</small></div><span class="x-brand-mark">X</span></header><p>${escapeHTML(post.text)}</p><div class="x-post-actions"><button type="button" class="social-like ${post.viewerLiked ? 'is-liked' : ''}" data-social-like="x" data-post-id="${escapeHTML(post.id)}" aria-pressed="${post.viewerLiked}"><span aria-hidden="true">♥</span> ${toArabicNumber(post.likeCount)}</button><span>${toArabicNumber(post.comments.length)} رد</span>${post.isOwner ? `<button type="button" class="social-delete" data-social-delete="x" data-post-id="${escapeHTML(post.id)}">حذف</button>` : ''}</div><div class="social-comments">${post.comments.map(comment => `<p><b>${escapeHTML(comment.author)}</b> ${escapeHTML(comment.text)}</p>`).join('')}</div><form class="social-comment-form" data-social-comment="x" data-post-id="${escapeHTML(post.id)}"><input type="text" maxlength="500" placeholder="اكتب ردًا…" required /><button type="submit">رد</button></form></article>`).join('') : '<div class="social-loading">جار تحميل موجز X…</div>';
  const feed = Array.isArray(posts) ? (posts.length ? list : empty('الموجز جديد', 'اكتب أول منشور لشخصية RP؛ سيظهر للاعبين بعد نشره.', 'x')) : list;
  return `${appHead('X', 'موجز ساوث كينق')}<section class="x-compose-card"><span class="social-avatar">${escapeHTML((characterDisplayName() || 'م').charAt(0))}</span><form id="tweetForm"><textarea id="tweetText" rows="3" maxlength="280" placeholder="ماذا يحدث في المدينة؟" required></textarea><div class="compose-bar"><small id="tweetCount">٠ / ٢٨٠</small><button class="x-post-button" type="submit">نشر</button></div></form></section><div class="x-feed">${feed}</div>`;
}

function messagesScreen() {
  const chats = state.chats || [];
  const list = chats.length ? chats.map((c, i) => {
    const last = Array.isArray(c.messages) && c.messages.length ? c.messages[c.messages.length - 1].text : 'لا رسائل';
    return `<button type="button" class="chat-row" data-open-chat="${i}"><span class="chat-avatar">${escapeHTML((c.name || '?').charAt(0))}</span><span class="chat-meta"><b>${escapeHTML(c.name)}</b><small>${escapeHTML(last)}</small></span></button>`;
  }).join('') : empty('ما فيه محادثات', 'ابدأ محادثة RP جديدة بالاسم.', 'messages');
  return `${appHead('Messages', 'رسائل RP')}<form class="compose-form" id="newChatForm"><input id="chatNameInput" type="text" maxlength="40" placeholder="اسم جهة الاتصال" required /><button class="app-action" type="submit">${inlineIcon('plus')}محادثة جديدة</button></form><div class="chat-list">${list}</div>`;
}

function chatThreadScreen(index) {
  const chat = state.chats?.[index];
  if (!chat) return messagesScreen();
  const msgs = (chat.messages || []).map(m => `<div class="bubble ${m.mine ? 'mine' : 'theirs'}"><p>${escapeHTML(m.text)}</p><small>${formatTime(m.at)}</small></div>`).join('') || '<p class="hint-line">ابدأ المحادثة...</p>';
  return `${appHead(chat.name, 'محادثة RP')}<button type="button" class="subtle-button" data-back-chats>${inlineIcon('chevronRight')}كل المحادثات</button><div class="chat-thread" id="chatThread">${msgs}</div><form class="compose-form row-form" id="sendMessageForm" data-chat-index="${index}"><input id="messageInput" type="text" maxlength="400" placeholder="اكتب رسالة..." required autocomplete="off" /><button class="app-action" type="submit">إرسال</button></form>`;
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
  return `${appHead('WhatsApp', 'محادثات أرقام RP')}<div class="wa-identity"><span>رقم شريحة شخصيتك</span><strong dir="ltr">${escapeHTML(ownNumber || 'لا توجد شريحة')}</strong></div><form class="wa-new-chat" id="newWhatsappChatForm"><input id="waContactName" type="text" maxlength="40" placeholder="اسم الشخصية" required /><input id="waContactPhone" type="tel" inputmode="numeric" pattern="05[0-9]{8}" maxlength="10" placeholder="رقم الشريحة 05xxxxxxxx" required dir="ltr" /><button class="app-action" type="submit">${inlineIcon('plus')}بدء محادثة</button></form><div class="wa-chat-list">${list}</div>`;
}

function whatsappThreadScreen(index) {
  const chat = state.whatsappChats?.[index];
  if (!chat) return whatsappScreen();
  const messages = (chat.messages || []).map(message => `<div class="wa-bubble ${message.mine ? 'mine' : 'theirs'}"><p>${escapeHTML(message.text)}</p><small>${formatTime(message.at)}</small></div>`).join('') || '<p class="wa-thread-empty">اكتب أول رسالة RP...</p>';
  return `${appHead(chat.name, `WhatsApp · ${escapeHTML(chat.phone)}`)}<button type="button" class="subtle-button wa-back" data-back-whatsapp>${inlineIcon('chevronRight')}المحادثات</button><div class="wa-thread" id="waThread">${messages}</div><form class="wa-compose" id="sendWhatsappMessageForm" data-chat-index="${index}"><input id="waMessageInput" type="text" maxlength="1000" placeholder="اكتب رسالة..." autocomplete="off" required /><button type="submit">إرسال</button></form>`;
}

function walletScreen() {
  const cash = bankData ? bankData.cash : rpData?.balance?.cash;
  const bank = bankData ? bankData.bank : rpData?.balance?.bank;
  const transactions = bankData?.transactions || [];
  const transactionList = transactions.length ? transactions.map(item => `<div class="bank-transaction"><span><b>${escapeHTML(({ deposit: 'إيداع', withdraw: 'سحب', transfer_out: 'تحويل صادر', transfer_in: 'تحويل وارد' })[item.type] || 'عملية')}</b><small>${item.other == null ? '' : `هوية ${toArabicNumber(item.other)}`}</small></span><strong class="${item.type === 'transfer_in' ? 'positive' : 'negative'}">${item.type === 'deposit' || item.type === 'transfer_out' ? '−' : '+'}${toArabicNumber(item.amount)} ر.م</strong></div>`).join('') : '<p class="hint-line">لا توجد معاملات مسجلة.</p>';
  return `${appHead('South Bank', 'بنك ساوث كينق · رصيد الشخصية من البوت')}<div class="south-bank-card"><div class="bank-card-top"><span>South Bank</span><span>RP</span></div><small>الرصيد البنكي</small><strong>${bank == null ? '…' : toArabicNumber(bank)} <small>ر.م</small></strong><div class="bank-cash-line"><span>الكاش</span><b>${cash == null ? '…' : toArabicNumber(cash)} ر.م</b></div></div><section class="bank-operation-card"><h2>إيداع في البنك</h2><form id="bankDepositForm" class="bank-form"><input name="amount" type="number" min="1" step="1" inputmode="numeric" placeholder="المبلغ من الكاش" required /><button type="submit">إيداع</button></form><h2>سحب إلى الكاش</h2><form id="bankWithdrawForm" class="bank-form"><input name="amount" type="number" min="1" step="1" inputmode="numeric" placeholder="المبلغ من البنك" required /><button type="submit">سحب</button></form><h2>تحويل إلى شخصية</h2><form id="bankTransferForm" class="bank-form bank-transfer-form"><input name="recipientIdentity" type="number" min="1" step="1" inputmode="numeric" placeholder="رقم الهوية" required /><input name="amount" type="number" min="1" step="1" inputmode="numeric" placeholder="المبلغ البنكي" required /><button type="submit">تحويل</button></form><p class="store-disclaimer">التحويل إلى رقم هوية شخصية مقبولة في البوت. يتحقق الخادم من الرصيد والحالة ويسجل طرفي العملية.</p></section><section class="bank-history"><h2>آخر العمليات</h2>${transactionList}</section>`;
}

function cameraScreen() {
  return `${appHead('Camera', 'التقاط صورة')}<div class="camera-box"><video id="cameraPreview" autoplay playsinline muted></video><canvas id="cameraCanvas" hidden></canvas></div><div class="compose-bar"><button class="app-action" type="button" id="startCameraBtn">تشغيل الكاميرا</button><button class="app-action" type="button" id="snapPhotoBtn">التقاط</button></div><p class="store-disclaimer">الصور تُحفظ محلياً في تطبيق Photos على هذا المتصفح.</p>`;
}

function photosScreen() {
  const photos = state.photos || [];
  const grid = photos.length
    ? `<div class="photo-grid">${photos.map((p, i) => `<figure class="photo-item"><img src="${p.dataUrl}" alt="صورة" /><button type="button" data-remove-photo="${i}">حذف</button></figure>`).join('')}</div>`
    : empty('ما فيه صور', 'التقط من Camera أو ارفع صورة.', 'photos');
  return `${appHead('Photos', 'معرض الصور')}<label class="file-upload-btn"><input id="photoUploadInput" type="file" accept="image/*" hidden /><span>${inlineIcon('upload')}رفع صورة</span></label><div style="margin-top:12px">${grid}</div>`;
}

function mapsScreen() {
  const pins = state.mapPins || [];
  const list = pins.length
    ? pins.map((p, i) => `<button type="button" class="chat-row" data-focus-pin="${i}"><span class="chat-avatar map-pin-avatar">${svg.mapPin}</span><span class="chat-meta"><b>${escapeHTML(p.name)}</b><small>${escapeHTML(p.category || 'موقع')} · ${p.lat.toFixed(0)}, ${p.lng.toFixed(0)}</small></span><span class="pin-del" data-remove-pin="${i}">حذف</span></button>`).join('')
    : '<p class="hint-line">اضغط على الخريطة لإضافة محل أو موقع.</p>';
  return `${appHead('Maps', 'خريطة لوس سانتوس')}<div class="map-toolbar"><select id="mapStyleSelect"><option value="atlas">Atlas</option><option value="sat">Satellite</option><option value="grid">Grid</option></select><button type="button" class="app-action" id="mapAddModeBtn">${inlineIcon('plus')}وضع التحديد</button></div><div id="gtaMap" class="gta-map"></div><form class="compose-form" id="pinForm" hidden><input id="pinName" type="text" maxlength="50" placeholder="اسم الموقع / المحل" required /><select id="pinCategory"><option>محل</option><option>مقهى</option><option>مطعم</option><option>كراج</option><option>مستشفى</option><option>شرطة</option><option>بنك</option><option>منزل</option><option>مهمة</option><option>أخرى</option></select><button class="app-action" type="submit">حفظ الموقع</button><button type="button" class="subtle-button" id="cancelPinBtn">إلغاء</button></form><div class="pin-list">${list}</div><p class="store-disclaimer">خريطة GTA V · اضغط على الخريطة لتحديد موقع. المواقع تُحفظ على هذا المتصفح.</p>`;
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
          : url ? '<small>أضف رابط ملف صوتي مباشر لتشغيله هنا.</small>' : '<small>ملف محلي</small>';
      return `<article class="market-card music-track"><div><b>${escapeHTML(track.title)}</b><small>${track.dataUrl ? 'ملف صوتي من الجهاز' : escapeHTML(url || 'محلي')}</small>${player}</div><button type="button" data-remove-track="${index}">حذف</button></article>`;
    }).join('')
    : empty('أضف موسيقى RP', 'ارفع ملف صوت أو رابط MP3 مباشر أو افتح مصدرًا عامًا.', title === 'Spotify' ? 'spotify' : 'music');
  return `${appHead(title, 'المكتبة ومشغل الموسيقى')}<form class="compose-form" id="musicForm"><input id="trackTitle" type="text" maxlength="80" placeholder="اسم المقطع" required /><input id="trackUrl" type="url" inputmode="url" placeholder="رابط HTTPS مباشر لملف صوت" /><button class="app-action" type="submit">${inlineIcon('plus')}إضافة للمكتبة</button></form><label class="file-upload-btn"><input id="musicUploadInput" type="file" accept="audio/*" hidden /><span>${inlineIcon('upload')}إضافة ملف صوتي من الجهاز</span></label><div class="market-list">${list}</div>`;
}

function missionsScreen() {
  const missions = state.missionsList || [];
  const list = missions.length
    ? missions.map((m, i) => `<div class="market-card"><div><b>${escapeHTML(m.title)}</b><small>${m.done ? `${inlineIcon('check')}مكتملة` : 'قيد التنفيذ'} · ${formatTime(m.at)}</small></div><div class="compose-bar"><button type="button" data-toggle-mission="${i}">${m.done ? 'إعادة فتح' : 'إكمال'}</button><button type="button" data-remove-mission="${i}">حذف</button></div></div>`).join('')
    : empty('ما فيه مهام', 'أضف مهمة RP جديدة.', 'missions');
  return `${appHead('Missions', 'مهام المدينة')}<form class="compose-form" id="missionForm"><input id="missionTitle" type="text" maxlength="100" placeholder="عنوان المهمة" required /><button class="app-action" type="submit">${inlineIcon('plus')}إضافة مهمة</button></form><div class="market-list">${list}</div>`;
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
      html = `${appHead('Safari', 'متصفح داخل الجوال')}<form class="browser-search-form" id="browserSearchForm"><input id="browserSearchQuery" type="search" maxlength="180" placeholder="ابحث أو اكتب عنوان موقع" required /><button class="app-action" type="submit">بحث</button></form><form class="browser-search-form" id="browserForm"><input id="browserUrl" type="url" inputmode="url" placeholder="https://example.com" required /><button class="app-action" type="submit">فتح داخل Safari</button></form><div class="safari-viewport"><iframe id="safariFrame" title="صفحة Safari" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads"></iframe></div><p class="store-disclaimer" id="safariNotice">يعرض Safari المواقع التي تسمح بالفتح داخل إطار مضمّن.</p>`;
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
    const frame = $('#safariFrame', root);
    if (frame) frame.src = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const notice = $('#safariNotice', root);
    if (notice) notice.textContent = 'نتائج البحث داخل Safari.';
  });
  $('#browserForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    const safeUrl = safeHttpsUrl($('#browserUrl', root)?.value);
    if (!safeUrl) {
      showToast('استخدم رابطًا صحيحًا يبدأ بـ HTTPS');
      return;
    }
    const frame = $('#safariFrame', root);
    if (frame) frame.src = safeUrl;
    const notice = $('#safariNotice', root);
    if (notice) notice.textContent = 'إذا منع الموقع العرض هنا، فذلك بسبب سياسة الموقع نفسه.';
  });

  $('#localVideoInput', root)?.addEventListener('change', async event => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    input.disabled = true;
    showToast('جار رفع الفيديو إلى تخزين ساوث كينق…');
    try {
      const caption = ($('#tiktokCaption', root)?.value || '').trim();
      await uploadTiktokVideo(file, caption);
      renderApp('tiktok');
      showToast('تم رفع المقطع ونشره للاعبين');
    } catch (error) {
      showToast(apiMessage(error.message));
    } finally {
      input.value = '';
      input.disabled = false;
    }
  });

  const tweetText = $('#tweetText', root);
  tweetText?.addEventListener('input', () => {
    const count = $('#tweetCount', root);
    if (count) count.textContent = `${tweetText.value.length} / 280`;
  });
  $('#tweetForm', root)?.addEventListener('submit', async event => {
    event.preventDefault();
    const text = ($('#tweetText', root)?.value || '').trim();
    if (!text) return;
    const button = event.currentTarget.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    try {
      const result = await apiRequest('/api/social/x', { method: 'POST', body: JSON.stringify({ text }) });
      socialFeeds.x = [result.post, ...(socialFeeds.x || [])].slice(0, 40);
      renderApp('x');
      showToast('تم نشر المنشور في موجز المدينة');
    } catch (error) {
      showToast(apiMessage(error.message));
      if (button?.isConnected) button.disabled = false;
    }
  });
  root.querySelectorAll('[data-social-like]').forEach(button => button.addEventListener('click', async () => {
    const kind = button.dataset.socialLike;
    const postId = button.dataset.postId;
    button.disabled = true;
    try {
      const result = await apiRequest(`/api/social/${kind}/${encodeURIComponent(postId)}/like`, { method: 'POST', body: '{}' });
      socialFeeds[kind] = (socialFeeds[kind] || []).map(post => post.id === postId ? result.post : post);
      renderApp(kind);
    } catch (error) {
      showToast(apiMessage(error.message));
      if (button.isConnected) button.disabled = false;
    }
  }));
  root.querySelectorAll('[data-social-comment]').forEach(form => form.addEventListener('submit', async event => {
    event.preventDefault();
    const currentForm = event.currentTarget;
    const kind = currentForm.dataset.socialComment;
    const postId = currentForm.dataset.postId;
    const input = currentForm.querySelector('input');
    const text = input?.value.trim() || '';
    if (!text) return;
    const button = currentForm.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    try {
      await apiRequest(`/api/social/${kind}/${encodeURIComponent(postId)}/comments`, { method: 'POST', body: JSON.stringify({ text }) });
      await refreshSocialFeed(kind);
    } catch (error) {
      showToast(apiMessage(error.message));
      if (button?.isConnected) button.disabled = false;
    }
  }));
  root.querySelectorAll('[data-social-delete]').forEach(button => button.addEventListener('click', async () => {
    const kind = button.dataset.socialDelete;
    const postId = button.dataset.postId;
    button.disabled = true;
    try {
      await apiRequest(`/api/social/${kind}/${encodeURIComponent(postId)}`, { method: 'DELETE' });
      socialFeeds[kind] = (socialFeeds[kind] || []).filter(post => post.id !== postId);
      renderApp(kind);
      showToast('تم حذف المنشور من الموجز');
    } catch (error) {
      showToast(apiMessage(error.message));
      if (button.isConnected) button.disabled = false;
    }
  }));

  $('#bankDepositForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    void executeBankOperation(event.currentTarget, 'deposit');
  });
  $('#bankWithdrawForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    void executeBankOperation(event.currentTarget, 'withdraw');
  });
  $('#bankTransferForm', root)?.addEventListener('submit', event => {
    event.preventDefault();
    void executeBankOperation(event.currentTarget, 'transfer');
  });
  $('#settingsBuySim', root)?.addEventListener('click', () => { void purchaseSim('settingsBuySim'); });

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
    if (btn) btn.innerHTML = mapAddMode ? `${inlineIcon('check')}التحديد مفعّل — اضغط الخريطة` : `${inlineIcon('plus')}وضع التحديد`;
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
  return `${appHead(title, 'سوق RP محلي')}<form class="compose-form" id="marketForm" data-dark="${dark ? '1' : '0'}"><input name="name" type="text" maxlength="60" placeholder="اسم الغرض" required /><input name="price" type="text" maxlength="20" placeholder="السعر (اختياري)" /><button class="app-action" type="submit">${inlineIcon('plus')}إضافة عرض</button></form><div class="market-list">${list}</div><p class="store-disclaimer">عروض محلية للـ RP فقط؛ لا تنقل أغراض أو فلوس حقيقية.</p>`;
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
startLoading();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('service-worker.js').catch(() => {});
}

document.getElementById('discordLogin').addEventListener('click', startDiscordLogin);
