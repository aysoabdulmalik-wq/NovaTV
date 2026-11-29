/* NovaTV frontend - no framework, no build step. Provider credentials are
   entered by each user and kept in their Windows profile by the local server. */
const UA = 'Mozilla/5.0';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const I18N = {
  ar: {
    appname: 'نوفا تي في', home: 'الرئيسية', live: 'مباشر', series: 'مسلسلات',
    movies: 'أفلام', continue: 'متابعة المشاهدة', mylist: 'قائمتي', search: 'بحث',
    settings: 'الإعدادات', loading: 'جاري التحميل...', refresh: 'تحديث',
    searchph: 'ابحث عن أفلام، مسلسلات، أشخاص...', openvlc: 'افتح في VLC',
    featured: 'مختار لك', recentSeries: 'مسلسلات حديثة', recentMovies: 'أفلام حديثة',
    popularLive: 'قنوات مشهورة', noContinue: 'ما فيه مشاهدة حالية',
    noContinueSub: 'ابدأ تشغيل أي حلقة أو فيلم و rtl بتطلع هنا',
    noFav: 'قائمتي فارغة', noFavSub: 'اضغط على النجمة في أي مسلسل أو فيلم لتضاف هنا',
    seasons: 'المواسم', play: 'تشغيل', addFav: 'إضافة لقائمتي',
    removeFav: 'إزالة من قائمتي', language: 'اللغة', player: 'المشغل',
    builtin: 'مشغل مدمج', external: 'خارجي (VLC)', clearProgress: 'مسح سجل المشاهدة',
    about: 'عن التطبيق', results: 'نتائج البحث', noResults: 'ما فيه نتائج',
    all: 'الكل', showMore: 'عرض المزيد', year: 'سنة', genre: 'نوع',
    watched: 'مشاهدة', resume: 'متابعة من', loadingData: 'جاري جلب المكتبة...',
    mkvnote: 'هذا الملف بصيغة MKV والمتصفح ما يقدر يشغّله — اضغط «افتح في VLC».',
    converting: 'جاري تجهيز الحلقة للمشغل المدمج...', nextEpisode: 'الحلقة التالية',
    livem3u8: 'قناة مباشرة', done: 'اكتملت', clearDone: 'تم المسح',
    favAdded: 'أُضيف لقائمتي', favRemoved: 'أُزيل من قائمتي',
    refreshed: 'تم تحديث المكتبة', auth: 'مشغل مدمج + VLC',
    discover: 'اكتشف', anime: 'أنمي وكرتون', calendar: 'التقويم', downloads: 'التنزيلات',
    customizeHome: 'تخصيص الصفحة', featuredRec: 'مختار لك',
    tuneRec: 'اضبط التوصيات', tuneSub: 'إعجاب يقرّب مشابهاتها، وعدم إعجاب يخفي العنوان.',
    like: 'إعجاب', dislike: 'عدم إعجاب', browseCatalogs: 'تصفح مكتباتك',
    type: 'النوع', catalog: 'المكتبة', browse: 'تصفح', cantDecide: 'ما تقدر تقرر؟',
    surpriseMe: 'فاجئني', surpriseSub: 'اختر لك عنواناً غريباً من المكتبة.',
    surpriseSimilar: 'مشابه للي تابعتها', surpriseRandom: 'بلا علاقة (عشوائي)',
    surpriseInput: 'اكتب اسم مسلسل وهو يجيبلك مشابه', surpriseGo: 'هات مشابه',
    surpriseHint: 'مثلاً: Yellowjackets', similarReason: 'لأنك تحب',
    randomReason: 'اختيار عشوائي من خارج اهتماماتك', noSurprise: 'ما لقيت عنوان مشابه',
    browseByGenre: 'تصفح حسب النوع', topSeries: 'أفضل المسلسلات', topMovies: 'أفضل الأفلام',
    newSeries: 'جدد المسلسلات', newMovies: 'جدد الأفلام', animation: 'أنمي وكرتون',
    releases: 'الإصدارات', today: 'اليوم', upcoming: 'القادم', myLibraryTab: 'مكتبتي',
    allUpcoming: 'كل القادم', weekStarts: 'يبدأ الأسبوع يوم الاثنين',
    episodesDropped: 'حلقات نزلت', noCalendar: 'ما فيه حلقات في هذا الأسبوع',
    calendarNote: 'التواريخ حسب تاريخ إضافة الحلقة على المزوّد (لا يوفّر تاريخ بث رسمي).',
    downloadsSoon: 'نظام التنزيل قريباً', downloadsSub: 'بنضيف تحميل الحلقات والأفلام للعرض بدون إنترنت.',
    knownDuration: 'المدة الكاملة', save: 'حفظ', notInLibrary: 'غير موجود في مكتبة المزوّد',
    liveSearchPh: 'ابحث عن قناة أو رياضة... مثال: f1', liveHint: 'اكتب اسم القناة أو الرياضة لعرض النتائج',
    liveCount: 'قناة', noLiveResults: 'لا توجد قنوات مطابقة', clearLive: 'مسح',
    surpriseModeSub: 'اختر من ذوقك', surpriseRandomSub: 'خارج اهتماماتك تماماً',
    episodes: 'الحلقات', youMightLike: 'قد يعجبك أيضاً', connecting: 'جاري الاتصال...',
    cancel: 'إلغاء', openedVlc: 'تم الفتح في VLC', aired: 'أُضيف في',
    episodeOptions: 'خيارات الحلقات', showAll: 'كل الحلقات', unwatchedOnly: 'غير المشاهدة فقط',
    oldestFirst: 'الأقدم أولاً', newestFirst: 'الأحدث أولاً', allWatched: 'كل الحلقات مشاهدة ✓',
    setupTitle: 'اربط حسابك', setupSub: 'أدخل رابط المزوّد وبيانات حسابك. تُحفظ البيانات في ملف خاص بحساب ويندوز لديك فقط.',
    serverUrl: 'رابط المزوّد', serverUrlPh: 'http://example.com:80',
    username: 'اسم المستخدم', password: 'كلمة المرور',
    saveConfig: 'حفظ وبدء التحميل', configSaved: 'تم حفظ الحساب وتحديث المكتبة', configError: 'تحقق من الرابط والبيانات',
    account: 'حساب المزوّد', changeAccount: 'تغيير الحساب', configured: 'حساب مربوط',
    notConfigured: 'لم يُدخل الحساب بعد', download: 'تنزيل',
    downloadsEmpty: 'ما فيه تنزيلات', downloadsEmptySub: 'اضغط زر التنزيل في أي فيلم أو حلقة وستظهر هنا.',
    queued: 'في الانتظار', downloading: 'جارٍ التنزيل', cancelled: 'ملغي', failed: 'فشل',
    cancelDownload: 'إلغاء', removeDownload: 'حذف', playDownload: 'تشغيل',
    downloadStarted: 'أُضيف للتنزيل', downloadFailed: 'تعذّر بدء التنزيل',
    downloadHint: 'التنزيلات تُحفظ محلياً وتُشغّل بدون إنترنت.',
    speed: 'السرعة', size: 'الحجم', retry: 'إعادة المحاولة',
    downloadEp: 'تنزيل الحلقة', downloadMovie: 'تنزيل الفيلم',
    history: 'الهيستوري', historySub: 'كل الحلقات والأفلام اللي تابعتها، قابلة للحذف.',
    noHistory: 'الهيستوري فاضي', noHistorySub: 'أي حلقه تشغّلها ستظهر هنا.',
    selectAll: 'تحديد الكل', deselectAll: 'إلغاء التحديد',
    hideFromHome: 'إخفاء من الصفحة الرئيسية', hiddenFromHome: 'أُخفي من الصفحة الرئيسية',
    showOnHome: 'إظهار في الصفحة الرئيسية', shownOnHome: 'أُظهر في الصفحة الرئيسية',
    historyDeleted: 'حُذف من الهيستوري', deleteHistory: 'حذف من الهيستوري', watchedAt: 'آخر تشغيل',
  },
  en: {
    appname: 'Nova TV', home: 'Home', live: 'Live TV', series: 'Series',
    movies: 'Movies', continue: 'Continue Watching', mylist: 'My List',
    search: 'Search', settings: 'Settings', loading: 'Loading...', refresh: 'Refresh',
    searchph: 'Search movies, shows, people...', openvlc: 'Open in VLC',
    featured: 'Featured', recentSeries: 'New series', recentMovies: 'New movies',
    popularLive: 'Popular channels', noContinue: 'Nothing in progress',
    noContinueSub: 'Play any episode or movie and it will appear here',
    noFav: 'My List is empty', noFavSub: 'Tap the star on any title to add it here',
    seasons: 'Seasons', play: 'Play', addFav: 'Add to My List',
    removeFav: 'Remove from My List', language: 'Language', player: 'Player',
    builtin: 'Built-in', external: 'External (VLC)', clearProgress: 'Clear watch history',
    about: 'About', results: 'Search results', noResults: 'No results',
    all: 'All', showMore: 'Show more', year: 'Year', genre: 'Genre',
    watched: 'watched', resume: 'Resume at', loadingData: 'Loading library...',
    mkvnote: 'This is an MKV file and the browser cannot play it — press "Open in VLC".',
    converting: 'Preparing the episode for the built-in player...', nextEpisode: 'Next episode',
    livem3u8: 'Live channel', done: 'Completed', clearDone: 'Cleared',
    favAdded: 'Added to My List', favRemoved: 'Removed from My List',
    refreshed: 'Library refreshed', auth: 'Built-in player + VLC',
    discover: 'Discover', anime: 'Anime & Kids', calendar: 'Calendar', downloads: 'Downloads',
    customizeHome: 'Customize page', featuredRec: 'Featured & Recommended',
    tuneRec: 'Tune your recommendations',
    tuneSub: 'Thumbs up surfaces similar picks. Thumbs down hides the title.',
    like: 'Like', dislike: 'Dislike', browseCatalogs: 'Browse your catalogs',
    type: 'Type', catalog: 'Catalog', browse: 'Browse', cantDecide: "Can't decide?",
    surpriseMe: 'Surprise me', surpriseSub: 'Pick a random title from the library.',
    surpriseSimilar: 'Similar to what I watched', surpriseRandom: 'Unrelated random',
    surpriseInput: 'Name a series and get a similar one', surpriseGo: 'Find similar',
    surpriseHint: 'e.g. Yellowjackets', similarReason: 'Because you like',
    randomReason: 'A random pick outside your interests', noSurprise: 'No similar title found',
    browseByGenre: 'Browse by genre', topSeries: 'Top series', topMovies: 'Top movies',
    newSeries: 'New series', newMovies: 'New movies', animation: 'Anime & Kids',
    releases: 'Releases', today: 'Today', upcoming: 'Upcoming', myLibraryTab: 'My library',
    allUpcoming: 'All upcoming', weekStarts: 'Week starts on Monday',
    episodesDropped: 'episodes added', noCalendar: 'No episodes this week',
    calendarNote: 'Dates use the provider add date (no official air dates are available).',
    downloadsSoon: 'Downloads are coming soon',
    downloadsSub: 'Episode and movie downloads for offline viewing will be added here.',
    knownDuration: 'Full duration', save: 'Save', notInLibrary: 'Not in the provider library',
    liveSearchPh: 'Search a channel or sport... e.g. f1', liveHint: 'Type a channel or sport to see results',
    liveCount: 'channels', noLiveResults: 'No matching channels', clearLive: 'Clear',
    surpriseModeSub: 'Based on your taste', surpriseRandomSub: 'Outside your interests',
    episodes: 'Episodes', youMightLike: 'You Might Also Like', connecting: 'CONNECTING',
    cancel: 'Cancel', openedVlc: 'Opened in VLC', aired: 'Added',
    episodeOptions: 'Episode options', showAll: 'All episodes', unwatchedOnly: 'Unwatched only',
    oldestFirst: 'Oldest first', newestFirst: 'Newest first', allWatched: 'All episodes watched ✓',
    setupTitle: 'Connect your account', setupSub: 'Enter your provider URL and credentials. They are stored only in your Windows user profile.',
    serverUrl: 'Provider URL', serverUrlPh: 'http://example.com:80',
    username: 'Username', password: 'Password',
    saveConfig: 'Save & load library', configSaved: 'Account saved and library refreshed', configError: 'Check the URL and credentials',
    account: 'Provider account', changeAccount: 'Change account', configured: 'Connected',
    notConfigured: 'No account configured', download: 'Download',
    downloadsEmpty: 'No downloads yet', downloadsEmptySub: 'Press Download on any movie or episode and it will appear here.',
    queued: 'Queued', downloading: 'Downloading', cancelled: 'Cancelled', failed: 'Failed',
    cancelDownload: 'Cancel', removeDownload: 'Remove', playDownload: 'Play',
    downloadStarted: 'Added to downloads', downloadFailed: 'Could not start download',
    downloadHint: 'Files are stored locally and play without internet.',
    speed: 'Speed', size: 'Size', retry: 'Retry',
    downloadEp: 'Download episode', downloadMovie: 'Download movie',
    history: 'History', historySub: 'Every episode and movie you played, with delete controls.',
    noHistory: 'History is empty', noHistorySub: 'Anything you play will appear here.',
    selectAll: 'Select all', deselectAll: 'Deselect all',
    hideFromHome: 'Hide from Home', hiddenFromHome: 'Hidden from Home',
    showOnHome: 'Show on Home', shownOnHome: 'Shown on Home',
    historyDeleted: 'Deleted from History', deleteHistory: 'Delete from history', watchedAt: 'Last played',
  },
};

const state = {
  settings: { lang: 'ar', player: 'builtin', homeRows: null, liked: {}, hidden: {}, hiddenContinue: {} },
  config: { base: '', username: '', password: '', configured: false },
  catalog: null, progress: {}, favs: {}, view: 'home',
  detail: null, limits: {}, catFilter: {}, season: '',
  playables: [], current: null, hls: null, lastSave: 0, transcodeToken: '', userMuted: false,
  calendar: null, calendarTab: 'today', surprise: null, customOpen: false,
  liveSearch: '', liveBase: 0, detailFilter: 'all', detailSort: 'asc', epOptionsOpen: false,
  downloads: [], downloadTimer: null,
};

const t = (key) => (I18N[state.settings.lang] || I18N.ar)[key] || key;
const img = (url) => url ? '/api/image?url=' + encodeURIComponent(url) : '';
const keyOf = (url) => {
  let path = (url || '').split('|')[0];
  const base = state.config.base || '__NO_BASE__';
  if (path.startsWith(base)) path = path.slice(base.length);
  return path.replace(/^\/(series|movie|live)\/[^/]+\/[^/]+\//, '/$1/');
};
const fullUrl = (key) => {
  const path = keyOf(key);
  const parts = path.replace(/^\//, '').split('/');
  if ((parts[0] === 'series' || parts[0] === 'movie' || parts[0] === 'live') && parts.length === 2) {
    return `${state.config.base}/${parts[0]}/${state.config.username}/${state.config.password}/${parts[1]}`;
  }
  return state.config.base + path;
};
const liveUrl = (ch) => `${state.config.base}/live/${state.config.username}/${state.config.password}/${ch.stream_id}.m3u8`;
const movieUrl = (item) => `${state.config.base}/movie/${state.config.username}/${state.config.password}/${item.stream_id}.${item.container_extension || 'mp4'}|User-Agent=${UA}`;
const fmt = (s) => {
  s = Math.max(0, Math.floor(s || 0));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
};
const addedDate = (value) => {
  const n = Number(value);
  if (!n) return '';
  const date = new Date(n > 1e12 ? n : n * 1000);
  if (isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

async function jfetch(url, options) {
  const res = await fetch(url, options);
  return res.json();
}
function post(url, body) {
  return jfetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
async function windowAction(action) {
  if (action === 'close' && navigator.sendBeacon) {
    navigator.sendBeacon('/api/transcode-stop-all', '');
  }
  try { return await jfetch('/api/window?action=' + encodeURIComponent(action)); }
  catch (_) { return { ok: false }; }
}
function toast(message) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => node.classList.remove('show'), 2600);
}

function applyLang() {
  const lang = state.settings.lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
}

function go(view) {
  if (!$('#player').classList.contains('hidden')) {
    if (state.current && state.current.type !== 'live' && state.current.type !== 'local') saveProgress(false);
    haltPlayback();
    $('#player').classList.add('hidden');
  }
  state.view = view;
  state.customOpen = false;
  $('#customModal').classList.add('hidden');
  $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  $('#viewTitle').textContent = t(view);
  render();
  syncDownloadPolling();
}

/* ---------- cards ---------- */
function posterCard(item, kind, sub) {
  const id = kind === 'series' ? item.series_id : item.stream_id;
  const image = item.cover || item.stream_icon || '';
  return `<div class="card" data-act="detail" data-kind="${kind}" data-id="${esc(id)}">
    <img class="poster" src="${img(image)}" loading="lazy" alt="">
    <span class="card-play"><svg><use href="#i-playcircle"/></svg></span>
    <div class="card-title">${esc(item.name)}</div>
    <div class="card-sub">${esc(sub || (item.releaseDate || '').slice(0, 4) || '')}</div>
  </div>`;
}

function row(title, cards, key) {
  if (!cards.length) return '';
  return `<section class="row"><div class="row-head"><h2>${title}</h2></div>
    <div class="row-scroll">${cards.join('')}</div></section>`;
}

function continueRow() {
  const hiddenContinue = state.settings.hiddenContinue || {};
  const entries = Object.entries(state.progress)
    .filter(([key, r]) => !hiddenContinue[key] && !r.done && Number(r.pos) > 30)
    .sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0))
    .slice(0, 20);
  const cards = entries.map(([key, rec], i) => {
    state.playables[i] = {
      url: fullUrl(key) + '|User-Agent=' + UA,
      title: rec.title || key, series: rec.series || '', icon: rec.icon || '',
      type: rec.type || 'episode', sid: rec.sid || '', eid: rec.eid || '',
      total: Number(rec.total) || 0,
    };
    const pct = Math.min(100, Math.round(100 * (rec.pos || 0) / (rec.total || 1)));
    return `<div class="card" data-act="playitem" data-pi="${i}">
      <button class="card-remove" data-act="hide-continue" data-id="${esc(key)}"
        title="${t('hideFromHome')}" aria-label="${t('hideFromHome')}">✕</button>
      <img class="poster" src="${img(rec.icon)}" loading="lazy" alt="">
      <div class="card-title">${esc(rec.title || key)}</div>
      <div class="card-sub">${t('resume')} ${fmt(rec.pos)} / ${fmt(rec.total)}</div>
      <div class="bar"><i style="width:${pct}%"></i></div>
    </div>`;
  });
  return row(t('continue'), cards);
}

function favRow() {
  const cards = Object.values(state.favs).map(fav => {
    const item = fav.kind === 'series'
      ? state.catalog.series.find(x => String(x.series_id) === String(fav.id))
      : state.catalog.movies.find(x => String(x.stream_id) === String(fav.id));
    if (!item) return '';
    return posterCard(item, fav.kind, fav.kind === 'series' ? t('series') : t('movies'));
  }).filter(Boolean);
  return row(t('mylist'), cards);
}

function homeView() {
  const c = state.catalog;
  const featured = c.series.find(s => (s.backdrop_path || []).length)
    || c.series.find(s => s.cover) || c.series[0];
  const backdrop = (featured && featured.backdrop_path && featured.backdrop_path[0])
    || (featured && featured.cover) || '';
  const recentSeries = [...c.series].sort((a, b) =>
    Number(b.last_modified || 0) - Number(a.last_modified || 0)).slice(0, 18);
  const recentMovies = [...c.movies].sort((a, b) =>
    Number(b.added || b.last_modified || 0) - Number(a.added || a.last_modified || 0)).slice(0, 18);
  const live = c.live.slice(0, 16);
  const liveCards = live.map(ch => {
    const i = state.playables.length;
    state.playables.push({
      url: liveUrl(ch),
      title: ch.name, icon: ch.stream_icon, type: 'live', sid: '', eid: ch.stream_id,
    });
    return `<div class="card" data-act="playitem" data-pi="${i}">
      <img class="poster" style="height:100px;object-fit:contain;background:#fff;padding:6px"
           src="${img(ch.stream_icon)}" loading="lazy" alt="">
      <div class="card-title">${esc(ch.name)}</div><div class="card-sub">${t('livem3u8')}</div>
    </div>`;
  });
  return `<div class="hero" style="background:#111">
      <div class="hero-img" style="background-image:url('${img(backdrop)}')"></div>
      <div class="hero-content">
        <span class="hero-badge">${t('featured')}</span>
        <h1>${esc(featured ? featured.name : 'Nova TV')}</h1>
        <div class="hero-meta"><span>★ ${esc(featured && featured.rating || '')}</span>
          <span>${esc((featured && featured.releaseDate || '').slice(0, 4))}</span>
          <span>${esc(featured && featured.genre || '')}</span></div>
        <p>${esc(featured && featured.plot || '')}</p>
        <div class="hero-buttons">
          <button class="btn-main" data-act="detail" data-kind="series"
            data-id="${esc(featured && featured.series_id || '')}">▶ ${t('play')}</button>
          <button class="btn-ghost" data-act="detail" data-kind="series"
            data-id="${esc(featured && featured.series_id || '')}">${t('series')}</button>
        </div>
      </div>
    </div>
    <div class="row-head" style="margin-top:18px">
      <button class="btn-ghost" data-act="custom" data-id="home">⚙ ${t('customizeHome')}</button>
    </div>
    ${homeRowsHtml(liveCards)}`;
}

function categoryGrid(kind) {
  const isSeries = kind === 'series';
  const cardKind = isSeries ? 'series' : 'movie';
  const items = isSeries ? state.catalog.series : state.catalog.movies;
  const cats = isSeries ? state.catalog.series_categories : state.catalog.movie_categories;
  const active = state.catFilter[kind] || '';
  const filtered = active
    ? items.filter(x => String(x.category_id) === String(active))
    : items;
  const limit = state.limits[kind] || 48;
  const picker = `<div class="filter-bar"><span>${t('browseByGenre')}</span>
    <select class="genre-select" data-act="cat-select" data-kind="${kind}">
      <option value="" ${active ? '' : 'selected'}>${t('all')}</option>
      ${cats.map(c => `<option value="${esc(c.category_id)}"
        ${String(active) === String(c.category_id) ? 'selected' : ''}>${esc(c.category_name)}</option>`).join('')}
    </select></div>`;
  const cards = filtered.slice(0, limit).map(x => posterCard(x, cardKind,
    (x.release_date || x.releaseDate || '').slice(0, 4))).join('');
  const more = filtered.length > limit
    ? `<button class="more-btn" data-act="more" data-kind="${kind}">${t('showMore')} (${filtered.length})</button>` : '';
  return picker + `<div class="grid">${cards}</div>` + more;
}

const LIVE_ALIASES = {
  f1: ['f1', 'f one', 'formula', 'فورمولا', 'ف1', 'فورمولا 1'],
  formula: ['f1', 'formula', 'فورمولا'],
  sport: ['sport', 'رياضة', 'رياضه'],
  sports: ['sport', 'رياضة', 'رياضه'],
  football: ['football', 'soccer', 'كرة', 'kora'],
  basket: ['basket', 'basketball', 'كرة السلة'],
};

function liveCategoryName(id) {
  const cat = state.catalog.live_categories.find(c => String(c.category_id) === String(id));
  return cat ? cat.category_name : '';
}

function liveMatch(channel, query) {
  const tokens = norm(query).replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ')
    .split(/\s+/).filter(Boolean);
  if (!tokens.length) return false;
  const hay = norm(String(channel.name || '') + ' ' + liveCategoryName(channel.category_id));
  return tokens.every(tok => hay.includes(tok)
    || (LIVE_ALIASES[tok] || []).some(word => hay.includes(norm(word))));
}

function buildLiveResults() {
  state.playables.length = state.liveBase || 0;
  const query = (state.liveSearch || '').trim();
  const active = state.catFilter.live || '';
  const channels = query
    ? state.catalog.live.filter(ch =>
      (!active || String(ch.category_id) === String(active)) && liveMatch(ch, query)).slice(0, 160)
    : [];
  const cards = channels.map(ch => {
    const i = state.playables.length;
    state.playables.push({
      url: liveUrl(ch),
      title: ch.name, icon: ch.stream_icon, type: 'live', sid: '', eid: ch.stream_id,
    });
    return `<div class="channel" data-act="playitem" data-pi="${i}">
      <img src="${img(ch.stream_icon)}" loading="lazy" alt="">
      <b>${esc(ch.name)}</b></div>`;
  }).join('');
  return {
    html: channels.length ? `<div class="channels">${cards}</div>`
      : emptyState(query ? t('noLiveResults') : t('liveHint'), query || t('liveSearchPh')),
    count: query ? `${channels.length} ${t('liveCount')}` : '',
  };
}

function updateLiveResults() {
  const box = $('#liveResults');
  if (!box) return;
  const result = buildLiveResults();
  box.innerHTML = result.html;
  const count = $('#liveCount');
  if (count) count.textContent = result.count;
}

function liveView() {
  const cats = state.catalog.live_categories;
  const active = state.catFilter.live || '';
  const chips = cats.map(c => `<button class="chip ${String(active) === String(c.category_id) ? 'active' : ''}"
    data-act="cat" data-kind="live" data-id="${esc(c.category_id)}">${esc(c.category_name)}</button>`).join('');
  state.liveBase = state.playables.length;
  const result = buildLiveResults();
  return `<div class="live-search">
      <input id="liveSearch" type="search" value="${esc(state.liveSearch || '')}"
        placeholder="${esc(t('liveSearchPh'))}" data-i18n-ph="liveSearchPh">
      <span id="liveCount" class="live-count">${result.count}</span>
      ${state.liveSearch ? `<button class="pill" data-act="live-clear">${t('clearLive')}</button>` : ''}
    </div>
    <div class="chip-row live-cat-row">${chips}</div>
    <div id="liveResults">${result.html}</div>`;
}

function listView(kind) {
  let items;
  if (kind === 'continue') {
    const hiddenContinue = state.settings.hiddenContinue || {};
    const keys = Object.entries(state.progress)
      .filter(([key, r]) => !hiddenContinue[key] && !r.done && Number(r.pos) > 30)
      .sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
    return keys.length ? `<div class="grid">${keys.map(([key, rec]) => {
      const i = state.playables.length;
      state.playables.push({
        url: fullUrl(key) + '|User-Agent=' + UA, title: rec.title || key,
        icon: rec.icon || '', series: rec.series || '', type: rec.type || 'episode',
        sid: rec.sid || '', eid: rec.eid || '', total: Number(rec.total) || 0,
      });
      const pct = Math.min(100, Math.round(100 * (rec.pos || 0) / (rec.total || 1)));
      return `<div class="card" data-act="playitem" data-pi="${i}">
        <button class="card-remove" data-act="hide-continue" data-id="${esc(key)}"
          title="${t('hideFromHome')}" aria-label="${t('hideFromHome')}">✕</button>
        <img class="poster" src="${img(rec.icon)}" loading="lazy" alt="">
        <div class="card-title">${esc(rec.title || key)}</div>
        <div class="card-sub">${fmt(rec.pos)} / ${fmt(rec.total)}</div>
        <div class="bar"><i style="width:${pct}%"></i></div></div>`;
    }).join('')}</div>` : emptyState(t('noContinue'), t('noContinueSub'));
  }
  if (kind === 'mylist') {
    items = Object.values(state.favs).map(fav => {
      const item = fav.kind === 'series'
        ? state.catalog.series.find(x => String(x.series_id) === String(fav.id))
        : state.catalog.movies.find(x => String(x.stream_id) === String(fav.id));
      return item ? posterCard(item, fav.kind) : '';
    }).filter(Boolean);
    return items.length ? `<div class="grid">${items.join('')}</div>`
      : emptyState(t('noFav'), t('noFavSub'));
  }
  return '';
}

function emptyState(title, sub) {
  return `<div class="empty"><b>${title}</b>${sub}</div>`;
}

function historyView() {
  const hiddenContinue = state.settings.hiddenContinue || {};
  const entries = Object.entries(state.progress)
    .sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
  if (!entries.length) return emptyState(t('noHistory'), t('noHistorySub'));
  return `<div class="history-list">${entries.map(([key, rec], i) => {
    state.playables[i] = {
      url: fullUrl(key) + '|User-Agent=' + UA,
      title: rec.title || key, series: rec.series || '', icon: rec.icon || '',
      type: rec.type || 'episode', sid: rec.sid || '', eid: rec.eid || '',
      total: Number(rec.total) || 0,
    };
    const hidden = !!hiddenContinue[key];
    const status = rec.done ? t('done')
      : `${t('resume')} ${fmt(rec.pos)} / ${fmt(rec.total)}`;
    const when = addedDate(rec.ts);
    return `<div class="history-item" data-act="playitem" data-pi="${i}">
      <div class="history-poster">
        <img src="${img(rec.icon)}" loading="lazy" alt="">
        <span class="history-play">▶</span>
      </div>
      <div class="history-main">
        <b>${esc(rec.title || key)}</b>
        <small>${esc(rec.series || (rec.type === 'movie' ? t('movies') : t('series')))}</small>
        <div class="history-meta">
          <span class="history-tag">${esc(status)}</span>
          ${when ? `<span>${t('watchedAt')} ${esc(when)}</span>` : ''}
        </div>
      </div>
      <div class="history-actions">
        ${hidden
          ? `<button class="mini-btn" data-act="history-show" data-id="${esc(key)}"
              title="${t('showOnHome')}" aria-label="${t('showOnHome')}">
              <svg><use href="#i-home"/></svg></button>`
          : `<button class="mini-btn" data-act="hide-continue" data-id="${esc(key)}"
              title="${t('hideFromHome')}" aria-label="${t('hideFromHome')}">✕</button>`}
        <button class="mini-btn danger" data-act="history-delete" data-id="${esc(key)}"
          title="${t('deleteHistory')}" aria-label="${t('deleteHistory')}">
          <svg><use href="#i-trash"/></svg></button>
      </div>
    </div>`;
  }).join('')}</div>`;
}

function searchView() {
  const q = state.search.trim();
  if (!q) return emptyState(t('search'), t('searchph'));
  const needle = q.toLowerCase();
  const series = state.catalog.series.filter(x => (x.name || '').toLowerCase().includes(needle)).slice(0, 60);
  const movies = state.catalog.movies.filter(x => (x.name || '').toLowerCase().includes(needle)).slice(0, 60);
  if (!series.length && !movies.length) return emptyState(t('noResults'), q);
  return `<h2 style="margin-bottom:18px">${t('results')}: ${esc(q)}</h2>` +
    (series.length ? row(t('series'), series.map(x => posterCard(x, 'series'))) : '') +
    (movies.length ? row(t('movies'), movies.map(x => posterCard(x, 'movie'))) : '');
}

/* ---------- Harbor-style discovery, rows and calendar ---------- */
const norm = (value) => String(value || '').toLowerCase();

function genreSet(item) {
  return new Set(norm(item && item.genre).split(/[,|/&]+/).map(x => x.trim()).filter(Boolean));
}

function wordSet(item) {
  return new Set(norm(item && item.plot).split(/\W+/).filter(w => w.length > 3));
}

function similarity(a, b) {
  let score = 0;
  const ga = genreSet(a);
  genreSet(b).forEach(g => { if (ga.has(g)) score += 4; });
  const pb = wordSet(b);
  let shared = 0;
  wordSet(a).forEach(w => { if (pb.has(w)) shared += 1; });
  score += Math.min(8, shared);
  const ra = Number(a && a.rating) || 0;
  const rb = Number(b && b.rating) || 0;
  if (ra && rb) score += Math.max(0, 2 - Math.abs(ra - rb) / 2);
  const ya = Number(String((a && a.releaseDate) || '').slice(0, 4));
  const yb = Number(String((b && b.releaseDate) || '').slice(0, 4));
  if (ya && yb) score += Math.max(0, 1.5 - Math.abs(ya - yb) / 10);
  return score;
}

function similarPicks(kind, count = 12) {
  const d = state.detail;
  const info = d.info || {};
  const hidden = state.settings.hidden || {};
  const key = (item) => itemKey(item.series_id ? 'series' : 'movie', item);
  return allTitles()
    .filter(item => key(item) !== kind + ':' + d.id && !hidden[key(item)])
    .map(item => ({ item, score: similarity(info, item) }))
    .sort((a, b) => b.score - a.score ||
      String(b.item.added || '').localeCompare(String(a.item.added || '')))
    .slice(0, count)
    .map(v => v.item);
}

function allTitles() {
  return [...state.catalog.series, ...state.catalog.movies];
}

function titleById(kind, id) {
  const list = kind === 'series' ? state.catalog.series : state.catalog.movies;
  return list.find(x => String(x.series_id || x.stream_id) === String(id));
}

function itemKey(kind, item) {
  return kind + ':' + String((item && (item.series_id || item.stream_id)) || '');
}

function profileGenres() {
  const counts = {};
  const ids = [];
  Object.values(state.favs).forEach(fav => {
    if (fav.kind === 'series' || fav.kind === 'movie') ids.push([fav.kind, fav.id]);
  });
  Object.values(state.progress).forEach(rec => {
    if (rec.sid) ids.push(['series', rec.sid]);
  });
  Object.keys(state.settings.liked || {}).forEach(key => {
    const [kind, id] = key.split(':');
    ids.push([kind, id]);
  });
  ids.forEach(([kind, id]) => {
    const item = titleById(kind, id);
    if (item) genreSet(item).forEach(g => { counts[g] = (counts[g] || 0) + 1; });
  });
  return counts;
}

function genreAffinity(item, profile) {
  let score = 0;
  genreSet(item).forEach(g => { score += profile[g] || 0; });
  return score;
}

function ranking(pool, profile) {
  return pool.map(item => ({
    item,
    score: genreAffinity(item, profile) * 3 + similarity(
      Object.keys(profile).length ? { genre: Object.keys(profile).join(', ') } : {}, item),
  })).sort((a, b) => b.score - a.score);
}

function recommendedItem() {
  const hidden = state.settings.hidden || {};
  const pool = allTitles().filter(item => !hidden[itemKey(item.series_id ? 'series' : 'movie', item)]);
  const ranked = ranking(pool, profileGenres()).slice(0, 24);
  const chosen = ranked.length
    ? ranked[Math.floor(Math.random() * Math.min(ranked.length, 12))].item
    : state.catalog.series[0];
  const kind = chosen && chosen.series_id ? 'series' : 'movie';
  return { item: chosen, kind };
}

function animeItems() {
  const movieCats = ['56', '57', '58', '677'];
  const movies = state.catalog.movies.filter(m => movieCats.includes(String(m.category_id)));
  const series = state.catalog.series.filter(s =>
    /anime|anim|أنمي|انمي|كارتون/i.test(String(s.genre || '') + ' ' + String(s.name || '')));
  return [...movies, ...series];
}

function rowDefs(scope) {
  const defs = [];
  if (scope === 'home') {
    defs.push(
      { id: 'continue', title: t('continue') },
      { id: 'fav', title: t('mylist') },
      { id: 'recentSeries', title: t('recentSeries') },
      { id: 'recentMovies', title: t('recentMovies') },
      { id: 'anime', title: t('animation') },
      { id: 'popularLive', title: t('popularLive') },
    );
  } else {
    defs.push(
      { id: 'rec', title: t('featuredRec') },
      { id: 'surprise', title: t('cantDecide') },
      { id: 'browse', title: t('browseCatalogs') },
      { id: 'genres', title: t('browseByGenre') },
    );
    return defs;
  }
  state.catalog.series_categories.forEach(cat => defs.push({
    id: 'series:' + cat.category_id, title: cat.category_name,
    kind: 'series', cat: cat.category_id,
  }));
  state.catalog.movie_categories.forEach(cat => defs.push({
    id: 'movie:' + cat.category_id, title: cat.category_name,
    kind: 'movie', cat: cat.category_id,
  }));
  return defs;
}

function customKey(scope) {
  return scope === 'home' ? 'homeRows' : 'discoverRows';
}

function selectedRows(scope) {
  const saved = state.settings[customKey(scope)];
  if (Array.isArray(saved)) return new Set(saved);
  if (scope === 'home') return new Set(rowDefs('home').map(def => def.id));
  return new Set(['rec', 'surprise', 'browse', 'genres']);
}

function sortedByNew(items, kind) {
  return [...items].sort((a, b) => kind === 'movie'
    ? Number(b.added || b.last_modified || 0) - Number(a.added || a.last_modified || 0)
    : Number(b.last_modified || 0) - Number(a.last_modified || 0));
}

function homeRowsHtml(liveCards) {
  const selected = selectedRows('home');
  let html = '';
  rowDefs('home').forEach(def => {
    if (!selected.has(def.id)) return;
    if (def.id === 'continue') html += continueRow();
    else if (def.id === 'fav') html += favRow();
    else if (def.id === 'recentSeries')
      html += row(def.title, sortedByNew(state.catalog.series, 'series').slice(0, 18)
        .map(x => posterCard(x, 'series')));
    else if (def.id === 'recentMovies')
      html += row(def.title, sortedByNew(state.catalog.movies, 'movie').slice(0, 18)
        .map(x => posterCard(x, 'movie')));
    else if (def.id === 'anime')
      html += row(def.title, animeItems().slice(0, 18).map(x => posterCard(x,
        state.catalog.movies.includes(x) ? 'movie' : 'series')));
    else if (def.id === 'popularLive') html += row(def.title, liveCards);
    else if (def.kind) {
      const items = (def.kind === 'series' ? state.catalog.series : state.catalog.movies)
        .filter(x => String(x.category_id) === String(def.cat));
      html += row(def.title, sortedByNew(items, def.kind).slice(0, 18)
        .map(x => posterCard(x, def.kind)));
    }
  });
  return html || emptyState(t('customizeHome'), t('tuneSub'));
}

function surpriseCard() {
  const s = state.surprise;
  if (!s) return '';
  if (!s.item) {
    return `<div class="section-box"><p>${esc(s.reason)}</p></div>`;
  }
  if (s.list) {
    return `<div class="section-box"><h3>${esc(s.item.name)}</h3>
      <p>${esc(s.reason)}</p><div class="row-scroll">${s.list.map(x =>
        posterCard(x, 'series')).join('')}</div></div>`;
  }
  const kind = state.catalog.series.includes(s.item) ? 'series' : 'movie';
  return `<div class="section-box"><h3>${t('cantDecide')}</h3>
    <div class="surprise-result">
      <img src="${img(s.item.cover || s.item.stream_icon)}" alt="">
      <div><b>${esc(s.item.name)}</b>
        <p>${esc(s.reason)} · ${esc((s.item.genre || '').slice(0, 70))}</p>
        <button class="btn-main" data-act="detail" data-kind="${kind}"
          data-id="${esc(s.item.series_id || s.item.stream_id)}">▶ ${t('play')}</button>
      </div></div></div>`;
}

function genreShortcuts() {
  const links = [];
  state.catalog.series_categories.slice(0, 12).forEach(cat => links.push(
    `<button class="genre-link" data-act="disc-genre" data-kind="series"
      data-id="${esc(cat.category_id)}">${esc(t('series'))} · ${esc(cat.category_name)}</button>`));
  state.catalog.movie_categories.slice(0, 12).forEach(cat => links.push(
    `<button class="genre-link" data-act="disc-genre" data-kind="movie"
      data-id="${esc(cat.category_id)}">${esc(t('movies'))} · ${esc(cat.category_name)}</button>`));
  return `<div class="genre-links">${links.join('')}</div>`;
}

function discoverView() {
  const selected = selectedRows('discover');
  const rec = recommendedItem();
  const rk = itemKey(rec.kind, rec.item);
  const liked = !!(state.settings.liked || {})[rk];
  const type = state.discoverType || 'series';
  const cats = type === 'series' ? state.catalog.series_categories : state.catalog.movie_categories;
  const head = `<div class="row-head" style="margin-top:18px"><h2>${t('discover')}</h2>
    <button class="pill" data-act="custom" data-id="discover">⚙ ${t('customizeHome')}</button></div>`;
  let left = '';
  let right = '';

  if (selected.has('rec')) {
    left += `<div class="discover-hero">
      <img src="${img(rec.item.cover || rec.item.stream_icon)}" alt="">
      <div><h3>${esc(rec.item.name)}</h3>
        <p>${esc((rec.item.plot || '').slice(0, 260))}</p>
        <div class="detail-meta"><span>★ ${esc(rec.item.rating || '')}</span>
          <span>${esc((rec.item.releaseDate || '').slice(0, 4))}</span>
          <span>${esc((rec.item.genre || '').slice(0, 80))}</span></div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <button class="thumb-btn ${liked ? 'on' : ''}" data-act="like" data-id="${esc(rk)}">👍</button>
          <button class="thumb-btn" data-act="dislike" data-id="${esc(rk)}">👎</button>
          <button class="btn-main" data-act="detail" data-kind="${rec.kind}"
            data-id="${esc(rec.item.series_id || rec.item.stream_id)}">▶ ${t('play')}</button>
        </div></div></div>`;
  }
  if (selected.has('surprise')) {
    left += `<div class="section-box"><div class="row-head"><h3>${t('cantDecide')}</h3></div>
      <p>${t('surpriseSub')}</p>
      <div class="surprise-modes">
        <button class="mode-card" data-act="surprise" data-id="similar">
          <svg><use href="#i-sparkle"/></svg>
          <span><b>${t('surpriseSimilar')}</b><small>${t('surpriseModeSub')}</small></span>
        </button>
        <button class="mode-card" data-act="surprise" data-id="random">
          <svg><use href="#i-shuffle"/></svg>
          <span><b>${t('surpriseRandom')}</b><small>${t('surpriseRandomSub')}</small></span>
        </button>
      </div>
      <div class="pick-grid">
        <input id="surpriseName" class="pick-input" placeholder="${esc(t('surpriseHint'))}">
        <button class="btn-main" data-act="surprise-name">${t('surpriseGo')}</button>
      </div>
      <p style="margin-top:8px;margin-bottom:0">${t('surpriseInput')}</p>
      ${surpriseCard()}</div>`;
  }
  if (selected.has('browse')) {
    right += `<div class="section-box"><div class="row-head"><h3>${t('browseCatalogs')}</h3></div>
      <p>${t('type')} / ${t('catalog')}</p>
      <div class="pick-grid">
        <select class="pick-select" data-act="disc-type">
          <option value="series" ${type === 'series' ? 'selected' : ''}>${t('series')}</option>
          <option value="movie" ${type === 'movie' ? 'selected' : ''}>${t('movies')}</option>
        </select>
        <select class="pick-select" id="discCatalog">
          ${cats.map(cat => `<option value="${esc(cat.category_id)}">${esc(cat.category_name)}</option>`).join('')}
        </select>
        <button class="btn-main" data-act="disc-browse">${t('browse')}</button>
      </div></div>`;
  }
  if (selected.has('genres')) {
    right += `<div class="section-box"><div class="row-head"><h3>${t('browseByGenre')}</h3></div>
      <p>${t('tuneSub')}</p>${genreShortcuts()}</div>`;
  }
  return head + `<div class="discover-grid"><div>${left}</div>
    <div class="discover-side">${right}</div></div>`;
}

function pickSurprise(mode) {
  const hidden = state.settings.hidden || {};
  const profile = profileGenres();
  const pool = allTitles().filter(item => !hidden[itemKey(item.series_id ? 'series' : 'movie', item)]);
  if (!pool.length) return toast(t('noSurprise'));
  let chosen;
  if (mode === 'similar' && Object.keys(profile).length) {
    const ranked = ranking(pool, profile);
    const top = ranked.slice(0, Math.min(40, ranked.length));
    chosen = top[Math.floor(Math.random() * top.length)].item;
    const genres = Object.keys(profile).slice(0, 3).join('، ');
    state.surprise = {
      item: chosen, reason: t('similarReason') + ' ' + genres,
    };
  } else {
    const unrelated = pool.filter(item => genreAffinity(item, profile) === 0);
    const source = unrelated.length ? unrelated : pool;
    chosen = source[Math.floor(Math.random() * source.length)];
    state.surprise = { item: chosen, reason: t('randomReason') };
  }
  render();
}

function findSimilarByName() {
  const input = $('#surpriseName');
  const q = norm((input && input.value || '').trim());
  if (!q) return toast(t('surpriseHint'));
  const series = state.catalog.series;
  const exact = series.find(x => norm(x.name) === q);
  const ref = exact || series.find(x => norm(x.name).includes(q))
    || series.find(x => q.includes(norm(x.name)) && norm(x.name).length > 2);
  if (!ref) {
    state.surprise = { item: null, reason: q + ' — ' + t('notInLibrary') };
    toast(t('noSurprise'));
    return render();
  }
  const hidden = state.settings.hidden || {};
  const list = series.filter(x => String(x.series_id) !== String(ref.series_id)
    && !hidden['series:' + x.series_id])
    .map(x => ({ item: x, score: similarity(ref, x) }))
    .filter(x => x.score > 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12).map(x => x.item);
  state.surprise = {
    item: ref, list,
    reason: list.length ? t('similarReason') + ' ' + ref.name : t('noSurprise'),
  };
  render();
}

async function persistSettings() {
  await post('/api/settings', {
    liked: state.settings.liked || {},
    hidden: state.settings.hidden || {},
    hiddenContinue: state.settings.hiddenContinue || {},
    homeRows: state.settings.homeRows || null,
    discoverRows: state.settings.discoverRows || null,
  });
}

async function hideContinue(key) {
  state.settings.hiddenContinue = state.settings.hiddenContinue || {};
  state.settings.hiddenContinue[key] = 1;
  await persistSettings();
  toast(t('hiddenFromHome'));
  render();
}

async function showContinue(key) {
  state.settings.hiddenContinue = state.settings.hiddenContinue || {};
  delete state.settings.hiddenContinue[key];
  await persistSettings();
  toast(t('shownOnHome'));
  render();
}

async function deleteHistoryItem(key) {
  await post('/api/progress-delete', { key });
  delete state.progress[key];
  state.settings.hiddenContinue = state.settings.hiddenContinue || {};
  delete state.settings.hiddenContinue[key];
  await persistSettings();
  toast(t('historyDeleted'));
  render();
}

function currentDate() {
  return new Date().toISOString().slice(0, 10);
}

function calendarView() {
  if (!state.calendar) {
    fetch('/api/calendar').then(r => r.json()).then(data => {
      state.calendar = data;
      render();
    }).catch(error => {
      state.calendar = { events: [], error: String(error) };
      render();
    });
    return `<div class="loading"><div class="spinner"></div>${t('loading')}</div>`;
  }
  const events = state.calendar.events || [];
  const today = currentDate();
  const tabs = [
    ['today', t('today')], ['upcoming', t('upcoming')], ['all', t('all')],
  ].map(([id, label]) => `<button class="chip ${state.calendarTab === id ? 'active' : ''}"
    data-act="cal-tab" data-id="${id}">${label}</button>`).join('');
  let html = `<div class="row-head"><h2>${t('releases')}</h2></div>
    <div class="calendar-tabs">${tabs}</div>
    <p style="color:var(--muted);font-size:11px;margin-bottom:18px">${t('calendarNote')}</p>`;
  if (state.calendar.error) html += `<div class="empty">${esc(state.calendar.error)}</div>`;

  if (state.calendarTab === 'today') {
    const date = new Date(today + 'T00:00:00Z');
    const weekday = date.getUTCDay();
    const back = state.weekMonday ? (weekday + 6) % 7 : weekday;
    date.setUTCDate(date.getUTCDate() - back);
    let days = '';
    for (let i = 0; i < 7; i += 1) {
      const day = date.toISOString().slice(0, 10);
      const list = events.filter(e => e.date === day);
      const cards = list.map(e => {
        const label = e.subtitle === 'releaseDate' || e.subtitle === 'added'
          ? t('releases') : e.subtitle + ' · ' + t('episodesDropped');
        return `<button class="calendar-event" data-act="calevent"
          data-kind="${e.kind}" data-id="${esc(e.id)}">
          ${esc(e.title)}<small>${label}</small></button>`;
      }).join('');
      days += `<div class="calendar-day ${day === today ? 'today' : ''}">
        <b>${day}</b>${cards || `<small>${t('noCalendar')}</small>`}</div>`;
      date.setUTCDate(date.getUTCDate() + 1);
    }
    html += `<div class="calendar-week">${days}</div>`;
  } else {
    const list = state.calendarTab === 'upcoming'
      ? events.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 80)
      : events.slice(0, 160);
    html += list.length ? `<div class="grid">${list.map(e => {
      const label = e.subtitle === 'releaseDate' || e.subtitle === 'added'
        ? t('releases') : e.subtitle + ' · ' + t('episodesDropped');
      return `<div class="card" data-act="detail" data-kind="${e.kind}" data-id="${esc(e.id)}">
        <img class="poster" src="${img(e.cover)}" loading="lazy" alt="">
        <div class="card-title">${esc(e.title)}</div>
        <div class="card-sub">${esc(e.date)} · ${label}</div></div>`;
    }).join('')}</div>` : emptyState(t('noCalendar'), t('calendarNote'));
  }
  return html;
}

/* ---------- downloads ---------- */
const humanSize = (value) => {
  let n = Number(value) || 0;
  if (n < 1024) return Math.round(n) + ' B';
  const units = ['KB', 'MB', 'GB', 'TB'];
  let i = -1;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return n.toFixed(n >= 10 ? 0 : 1) + ' ' + units[i];
};

const downloadStateKey = (status) => ({ queued: 'queued', downloading: 'downloading',
  done: 'done', cancelled: 'cancelled', error: 'failed' }[status] || 'failed');

function downloadStatus(job) {
  return `<span class="dl-status ${esc(job.status)}">${t(downloadStateKey(job.status))}</span>`;
}

function downloadCard(job) {
  const active = job.status === 'queued' || job.status === 'downloading';
  const pct = Math.min(100, Math.max(0, Math.round(Number(job.progress) || 0)));
  const retryPayload = job.kind === 'series'
    ? { kind: 'series', sid: job.sid, eid: job.eid }
    : { kind: 'movie', mid: job.mid };
  const actions = active
    ? `<button class="pill outline" data-act="download-cancel" data-id="${esc(job.id)}">${t('cancelDownload')}</button>`
    : `<button class="pill outline" data-act="download-remove" data-id="${esc(job.id)}">${t('removeDownload')}</button>`;
  const play = job.status === 'done'
    ? `<button class="pill dl-play" data-act="download-play" data-id="${esc(job.id)}">▶ ${t('playDownload')}</button>` : '';
  const retry = (job.status === 'error' || job.status === 'cancelled')
    ? `<button class="pill" data-act="download-again" data-payload="${esc(JSON.stringify(retryPayload))}">${t('retry')}</button>` : '';
  let meta = t(downloadStateKey(job.status));
  if (job.status === 'downloading' || job.status === 'queued') {
    const size = job.total
      ? `${humanSize(job.bytes)} / ${humanSize(job.total)}`
      : humanSize(job.bytes);
    meta = `${pct}% · ${size}` + (job.speed ? ` · ${humanSize(job.speed)}/s` : '');
  } else if (job.status === 'done') {
    meta = humanSize(job.bytes || job.total);
  }
  return `<div class="download-card">
    <div class="dl-poster">${job.icon ? `<img src="${img(job.icon)}" loading="lazy" alt="">`
      : '<svg><use href="#i-download"/></svg>'}</div>
    <div class="dl-body">
      <div class="dl-top"><b>${esc(job.title)}</b>${downloadStatus(job)}</div>
      <small>${esc(job.subtitle || '')}</small>
      <div class="dl-bar"><i style="width:${pct}%"></i></div>
      <div class="dl-meta">${esc(meta)}</div>
      ${job.error ? `<div class="dl-error">${esc(job.error)}</div>` : ''}
    </div>
    <div class="dl-actions">${play}${retry}${actions}</div>
  </div>`;
}

function renderDownloadList() {
  const list = $('#downloadList');
  if (!list) return;
  list.innerHTML = state.downloads.length
    ? state.downloads.map(downloadCard).join('')
    : emptyState(t('downloadsEmpty'), t('downloadsEmptySub'));
}

function downloadsView() {
  return `<div class="downloads-page">
    <div class="row-head"><h2>${t('downloads')}</h2>
      <button class="pill" data-act="download-refresh">${t('refresh')}</button></div>
    <p class="dl-hint">${t('downloadHint')}</p>
    <div id="downloadList"></div>
  </div>`;
}

function syncDownloadPolling() {
  const active = state.downloads.some(j => j.status === 'queued' || j.status === 'downloading');
  const wanted = active && state.view === 'downloads' && state.config.configured;
  if (wanted && !state.downloadTimer) {
    state.downloadTimer = setInterval(refreshDownloads, 1500);
  } else if (!wanted && state.downloadTimer) {
    clearInterval(state.downloadTimer);
    state.downloadTimer = null;
  }
}

async function refreshDownloads() {
  if (!state.config.configured) return;
  try {
    const result = await jfetch('/api/downloads');
    state.downloads = result.jobs || [];
    renderDownloadList();
    syncDownloadPolling();
  } catch (_) { /* server is local and may be restarting */ }
}

async function requestDownload(payload) {
  try {
    const result = await post('/api/download/start', payload);
    if (result.error) throw new Error(result.error);
    toast(t('downloadStarted'));
    refreshDownloads();
  } catch (error) {
    toast(t('downloadFailed') + ': ' + (error.message || error));
  }
}

async function normalizeProgress(progress) {
  const clean = {};
  Object.entries(progress || {}).forEach(([key, rec]) => {
    clean[keyOf(state.config.base + key)] = rec;
  });
  if (Object.keys(clean).length !== Object.keys(progress || {}).length
      || Object.keys(clean).some(key => !Object.prototype.hasOwnProperty.call(progress, key))) {
    await post('/api/progress-clear', {});
    await post('/api/progress', clean);
    return clean;
  }
  return progress || {};
}

async function saveProviderConfig(prefix = 'cfg') {
  const base = $('#' + prefix + 'Base').value.trim();
  const username = $('#' + prefix + 'User').value.trim();
  const password = $('#' + prefix + 'Pass').value;
  const result = await post('/api/config', { base, username, password });
  if (result.error) { toast(result.error); return false; }
  state.config = result;
  applyLang();
  toast(t('configSaved'));
  return true;
}

function openCustom(scope) {
  state.customOpen = scope;
  renderCustom();
  $('#customModal').classList.remove('hidden');
}

function renderCustom() {
  const scope = state.customOpen || 'home';
  const selected = selectedRows(scope);
  const rows = rowDefs(scope).map(def => `<label class="custom-item">
    <input type="checkbox" data-id="${esc(def.id)}" ${selected.has(def.id) ? 'checked' : ''}>
    <span>${esc(def.title)}</span></label>`).join('');
  $('#customList').innerHTML = `<div class="custom-tools">
      <button class="pill" data-act="custom-all">${t('selectAll')}</button>
      <button class="pill outline" data-act="custom-none">${t('deselectAll')}</button>
    </div>` + rows + `<button class="btn-main" style="margin-top:16px"
    data-act="custom-save">${t('save')}</button>`;
}

function settingsView() {
  const s = state.settings;
  return `<div style="max-width:620px">
    <section class="row"><div class="row-head"><h2>${t('account')}</h2>
      <span class="dl-status ${state.config.configured ? 'done' : 'error'}">
        ${state.config.configured ? t('configured') : t('notConfigured')}</span></div>
      <div class="config-fields">
        <label><span>${t('serverUrl')}</span><input id="cfgBase" type="url" dir="ltr"
          value="${esc(state.config.base || '')}" placeholder="${esc(t('serverUrlPh'))}"></label>
        <label><span>${t('username')}</span><input id="cfgUser" dir="ltr"
          value="${esc(state.config.username || '')}"></label>
        <label><span>${t('password')}</span><input id="cfgPass" type="password" dir="ltr"
          value="${esc(state.config.password || '')}"></label>
      </div>
      <button class="btn-main" style="margin-top:14px" data-act="config-save">${t('changeAccount')}</button>
    </section>
    <section class="row"><div class="row-head"><h2>${t('language')}</h2></div>
      <div class="chip-row">
        <button class="chip ${s.lang === 'ar' ? 'active' : ''}" data-act="lang" data-id="ar">العربية</button>
        <button class="chip ${s.lang === 'en' ? 'active' : ''}" data-act="lang" data-id="en">English</button>
      </div></section>
    <section class="row"><div class="row-head"><h2>${t('player')}</h2></div>
      <div class="chip-row">
        <button class="chip ${s.player === 'builtin' ? 'active' : ''}" data-act="player" data-id="builtin">${t('builtin')}</button>
        <button class="chip ${s.player === 'external' ? 'active' : ''}" data-act="player" data-id="external">${t('external')}</button>
      </div></section>
    <section class="row"><div class="row-head"><h2>${t('about')}</h2></div>
      <div class="empty" style="padding:22px;text-align:start;line-height:2">
        NovaTV v2 · ${t('auth')}<br>${(state.catalog?.series || []).length} ${t('series')} · ${(state.catalog?.movies || []).length} ${t('movies')} · ${(state.catalog?.live || []).length} ${t('live')}
      </div></section>
    <button class="pill outline" data-act="clear">${t('clearProgress')}</button>
  </div>`;
}

function render() {
  state.playables = [];
  const view = $('#view');
  if (!state.catalog) {
    view.innerHTML = `<div class="loading"><div class="spinner"></div>${t('loadingData')}</div>`;
    return;
  }
  if (state.view === 'home') view.innerHTML = homeView();
  else if (state.view === 'discover') view.innerHTML = discoverView();
  else if (state.view === 'series' || state.view === 'movies') view.innerHTML = categoryGrid(state.view);
  else if (state.view === 'anime') view.innerHTML = row(t('animation'), animeItems().map(x =>
    posterCard(x, x.series_id ? 'series' : 'movie')));
  else if (state.view === 'live') view.innerHTML = liveView();
  else if (state.view === 'calendar') view.innerHTML = calendarView();
  else if (state.view === 'downloads') view.innerHTML = downloadsView();
  else if (state.view === 'continue' || state.view === 'mylist') view.innerHTML = listView(state.view);
  else if (state.view === 'history') view.innerHTML = historyView();
  else if (state.view === 'search') view.innerHTML = searchView();
  else if (state.view === 'settings') view.innerHTML = settingsView();
  if (state.view === 'downloads') refreshDownloads();
}

/* ---------- detail ---------- */
async function openDetail(kind, id) {
  if (!$('#player').classList.contains('hidden')) {
    if (state.current && state.current.type !== 'live' && state.current.type !== 'local') saveProgress(false);
    haltPlayback();
    $('#player').classList.add('hidden');
  }
  if (kind === 'movies') kind = 'movie';
  state.detail = { kind, id: String(id), info: null, season: '' };
  state.detailFilter = 'all';
  state.detailSort = 'asc';
  state.epOptionsOpen = false;
  $('#detail').classList.remove('hidden');
  $('#detailBody').innerHTML = `<div class="loading"><div class="spinner"></div>${t('loading')}</div>`;
  try {
    if (kind === 'series') {
      const info = await jfetch('/api/series?id=' + encodeURIComponent(id));
      state.detail.info = info;
      const seasons = Object.keys(info.episodes || {}).sort((a, b) => Number(a) - Number(b));
      state.detail.season = seasons[0] || '';
    } else {
      state.detail.info = kind === 'movie'
        ? state.catalog.movies.find(x => String(x.stream_id) === String(id))
        : state.catalog.live.find(x => String(x.stream_id) === String(id));
    }
    renderDetail();
  } catch (error) {
    $('#detailBody').innerHTML = `<div class="empty"><b>${esc(error.message || error)}</b></div>`;
  }
}

function favKey(kind, id) {
  return (kind === 'series' ? 'series:' : 'movie:') + id;
}

function renderDetail() {
  const d = state.detail;
  const info = d.info || {};
  const isSeries = d.kind === 'series';
  const name = info.name || '';
  const cover = info.cover || info.stream_icon || '';
  const backdrop = (info.backdrop_path && info.backdrop_path[0]) || cover;
  $('#detailBackdrop').style.backgroundImage = `url("${img(backdrop)}")`;
  const fk = favKey(d.kind === 'live' ? 'movie' : d.kind, d.id);
  const isFav = !!state.favs[fk];
  const meta = [];
  if (info.rating) meta.push('★ ' + esc(info.rating));
  const year = String(info.releaseDate || info.release_date || '').slice(0, 4);
  if (year) meta.push(esc(year));
  if (isSeries && info.episodes) {
    const count = Object.values(info.episodes).reduce((n, eps) => n + eps.length, 0);
    if (count) meta.push(count + ' ' + t('episodes'));
  }
  if (d.kind === 'movie' && (info.duration || info.duration_secs)) {
    meta.push(fmt(Number(info.duration_secs || info.duration) || 0));
  }
  if (info.genre) meta.push(esc(info.genre));

  let html = `<div class="detail-head">
    <img class="detail-cover" src="${img(cover)}" alt="">
    <div class="detail-info">
      <h1>${esc(name)}</h1>
      <div class="detail-meta">${meta.map(x => `<span>${x}</span>`).join('')}</div>
      <div class="detail-plot">${esc(info.plot || '')}</div>
      <div class="detail-actions">
        <button class="btn-main" data-act="detailplay" data-kind="${d.kind}" data-id="${d.id}">
          <svg width="18" height="18" style="fill:currentColor"><use href="#i-play"/></svg>${t('play')}
        </button>
        ${d.kind === 'live' ? '' : `<button class="btn-ghost" data-act="fav" data-kind="${d.kind}" data-id="${d.id}">
          ${isFav ? '★ ' + t('removeFav') : '☆ ' + t('addFav')}</button>`}
        ${d.kind === 'movie' ? `<button class="btn-ghost" data-act="download-movie" data-id="${d.id}">
          <svg width="17" height="17" style="fill:none;stroke:currentColor;stroke-width:1.8"><use href="#i-download"/></svg>${t('downloadMovie')}</button>` : ''}
      </div>
    </div></div>`;

  if (isSeries) {
    const seasons = Object.keys(info.episodes || {}).sort((a, b) => Number(a) - Number(b));
    const seasonHtml = seasons.map(num => {
      const eps = info.episodes[num] || [];
      const done = eps.filter(ep => (state.progress[keyOf(episodeUrl(ep))] || {}).done).length;
      const pct = eps.length ? Math.round(100 * done / eps.length) : 0;
      return `<button class="season-pill ${String(num) === String(d.season) ? 'active' : ''}"
        data-act="season" data-id="${esc(num)}">
        <span>${t('seasons')} ${esc(num)}</span><small>${done}/${eps.length}${pct ? ' · ' + pct + '%' : ''}</small>
      </button>`;
    }).join('');
    html += `<div class="season-bar">
      <div class="season-list">${seasonHtml}</div>
      <div class="ep-tools">
        <button class="ep-options-btn ${state.epOptionsOpen ? 'active' : ''}" data-act="ep-options"
          aria-label="${t('episodeOptions')}"><svg><use href="#i-sliders"/></svg></button>
        ${state.epOptionsOpen ? `<div class="ep-options-menu">
          <div class="ep-options-title">${t('episodeOptions')}</div>
          <button class="ep-option ${state.detailFilter === 'all' ? 'on' : ''}" data-act="ep-filter" data-id="all">${t('showAll')}<span class="tick">✓</span></button>
          <button class="ep-option ${state.detailFilter === 'unwatched' ? 'on' : ''}" data-act="ep-filter" data-id="unwatched">${t('unwatchedOnly')}<span class="tick">✓</span></button>
          <div class="ep-sep"></div>
          <button class="ep-option ${state.detailSort === 'asc' ? 'on' : ''}" data-act="ep-sort" data-id="asc">${t('oldestFirst')}<span class="tick">✓</span></button>
          <button class="ep-option ${state.detailSort === 'desc' ? 'on' : ''}" data-act="ep-sort" data-id="desc">${t('newestFirst')}<span class="tick">✓</span></button>
        </div>` : ''}
      </div>
    </div>`;

    const episodes = (info.episodes[d.season] || []).filter(ep => {
      if (state.detailFilter !== 'unwatched') return true;
      return !(state.progress[keyOf(episodeUrl(ep))] || {}).done;
    });
    if (state.detailSort === 'desc') episodes.reverse();
    html += `<div class="row-head" style="margin-top:22px">
      <h2>${t('episodes')} <span class="count">${episodes.length}</span></h2></div>`;
    if (!episodes.length) {
      html += `<div class="episodes"><div class="ep-empty">${t('allWatched')}</div></div>`;
    } else {
      html += `<div class="episodes">` + episodes.map((ep, idx) => {
        const url = episodeUrl(ep);
        const rec = state.progress[keyOf(url)] || {};
        const num = ep.episode_num || 0;
        const season = ep.season || d.season || 1;
        const dur = Number(ep.info && ep.info.duration_secs) || 0;
        const raw = (ep.title || '').trim();
        const title = raw && !/^\s*(?:S)?\d{1,2}\s*[.\-_ ]\s*E?\d{1,3}\s*$/i.test(raw)
          ? raw : `E${num}`;
        const date = addedDate(ep.added);
        let metaLine = `S${String(season).padStart(2, '0')} E${String(num).padStart(2, '0')}`;
        if (date) metaLine += ' · ' + date;
        const image = (ep.info && ep.info.movie_image) || cover;
        const pct = rec.done ? 100 : Math.min(100, Math.round(100 * (rec.pos || 0) / (rec.total || 1)));
        const i = state.playables.length;
        const nextEp = episodes[idx + 1];
        state.playables.push({
          url, title: name + ' - S' + season + ' E' + num + (raw ? ' · ' + raw : ''),
          series: name, icon: image, type: 'episode', sid: d.id, eid: ep.id,
          total: dur,
          next: nextEp ? {
            url: episodeUrl(nextEp),
            title: name + ' - S' + (nextEp.season || d.season) + ' E' + (nextEp.episode_num || ''),
            series: name, icon: (nextEp.info && nextEp.info.movie_image) || cover,
            type: 'episode', sid: d.id, eid: nextEp.id,
            total: Number(nextEp.info && nextEp.info.duration_secs) || 0,
          } : null,
        });
        return `<div class="episode ${rec.done ? 'done' : ''}" data-act="playitem" data-pi="${i}"
          style="--i:${idx}">
          <div class="ep-thumb">
            <img src="${img(image)}" loading="lazy" alt="">
            <span class="ep-num">${esc(num)}</span>
            ${dur ? `<span class="ep-dur">${fmt(dur)}</span>` : ''}
            <span class="ep-check">✓</span>
            <span class="ep-play"><svg><use href="#i-play"/></svg></span>
            <div class="bar"><i style="width:${pct}%"></i></div>
          </div>
          <div class="episode-body">
            <b>${esc(title)}</b><small>${esc(metaLine)}</small>
            ${!rec.done && rec.pos > 30 ? `<small class="ep-resume">${t('resume')} ${fmt(rec.pos)}</small>` : ''}
          </div>
          <button class="ep-download" data-act="download-ep" data-sid="${d.id}" data-eid="${ep.id}"
            title="${t('downloadEp')}" aria-label="${t('downloadEp')}">
            <svg><use href="#i-download"/></svg></button>
        </div>`;
      }).join('') + '</div>';
    }
  }

  if (isSeries || d.kind === 'movie') {
    const picks = similarPicks(d.kind, 12)
      .map(x => posterCard(x, x.series_id ? 'series' : 'movie'));
    if (picks.length) {
      html += `<section class="row detail-similar">
        <div class="row-head"><h2>${t('youMightLike')}</h2></div>
        <div class="row-scroll">${picks.join('')}</div></section>`;
    }
  }
  $('#detailBody').innerHTML = html;
}

function episodeUrl(ep) {
  const ext = ep.container_extension || 'mkv';
  return `${state.config.base}/series/${state.config.username}/${state.config.password}/${ep.id}.${ext}|User-Agent=${UA}`;
}

/* ---------- player - Harbor-like chrome with original icons ---------- */
let playerTimer = null;
const SPEEDS = [1, 1.25, 1.5, 2, 0.75];

function setPlayerNote(text) {
  const note = $('#playerNote');
  note.textContent = text || '';
  note.classList.toggle('hidden', !text);
}
function showLoading(show) {
  $('#playerLoading').classList.toggle('hidden', !show);
  $('#playerLoading b').textContent = t('connecting');
}
function syncPlayIcon() {
  const video = $('#video');
  const playing = !video.paused && !video.ended;
  $('#playerPlay').querySelector('use').setAttribute('href', playing ? '#i-pause' : '#i-play');
  $('#playerBigPlay').querySelector('use').setAttribute('href', '#i-play');
  $('#playerBigPlay').classList.toggle('hidden', playing);
}
function syncMuteIcon() {
  const muted = $('#video').muted || state.userMuted;
  $('#playerMute').querySelector('use').setAttribute('href', muted ? '#i-mute' : '#i-volume');
}
function togglePlay() {
  const video = $('#video');
  if (video.paused || video.ended) autoplayVideo();
  else video.pause();
}
function autoplayVideo() {
  const video = $('#video');
  const promise = video.play();
  if (promise && promise.then) {
    promise.then(() => {
      video.muted = state.userMuted;
      syncMuteIcon();
      syncPlayIcon();
    }).catch(() => { showLoading(false); syncPlayIcon(); syncMuteIcon(); });
  }
}

function updatePlayerTime() {
  const node = $('#playerTime');
  const clock = $('#playerClock');
  const seek = $('#playerSeek');
  const item = state.current;
  if (!node || !item) return;
  if (item.type === 'live') {
    node.textContent = t('livem3u8');
    clock.textContent = 'LIVE';
    return;
  }
  const video = $('#video');
  const position = Math.floor((video.currentTime || 0) + (item.offset || 0));
  const total = Math.floor(item.total || video.duration || 0);
  const text = fmt(position) + ' / ' + (total ? fmt(total) : '--:--');
  node.textContent = text + (item.total ? ' · ' + t('knownDuration') : '');
  clock.textContent = text;
  if (document.activeElement !== seek) {
    seek.value = total ? Math.min(1000, Math.round(1000 * position / total)) : 0;
  }
}

async function playItem(item) {
  if (!item) return;
  stopTranscode();
  state.current = item;
  item.offset = 0;
  $('#playerTitle').textContent = item.title || '';
  $('#playerSub').textContent = item.series || (item.type === 'live' ? t('livem3u8') : '');
  $('#player').classList.remove('hidden');
  showLoading(true);
  setPlayerNote('');
  $('#playerSeek').value = 0;
  $('#playerClock').textContent = '00:00 / --:--';
  syncPlayIcon();
  clearInterval(playerTimer);
  playerTimer = setInterval(updatePlayerTime, 1000);
  updatePlayerTime();
  const video = $('#video');
  if (state.hls) { state.hls.destroy(); state.hls = null; }
  video.removeAttribute('src');
  video.load();
  // Muted autoplay is allowed immediately, so one click is enough to start.
  // It is unmuted as soon as playback actually begins (unless the user muted it).
  video.muted = true;
  syncMuteIcon();
  if (item.type === 'local') {
    showLoading(true);
    video.src = item.url;
    autoplayVideo();
    return;
  }
  if (state.settings.player === 'external') {
    openVlc();
    showLoading(false);
    setPlayerNote(t('openedVlc'));
    return;
  }
  const path = keyOf(item.url);
  const rec = state.progress[path] || {};
  const resumeAt = Number(rec.pos) > 30 ? Number(rec.pos) : 0;
  if (/\.(mkv|avi|ts|flv|wmv)$/i.test(path)) {
    setPlayerNote(t('converting'));
    try {
      const result = await jfetch('/api/transcode?path=' + encodeURIComponent(path)
        + '&start=' + Math.floor(resumeAt));
      if (result.error) throw new Error(result.error);
      state.transcodeToken = result.token;
      item.offset = Math.floor(resumeAt);
      setPlayerNote('');
      return startHls(result.url);
    } catch (error) {
      showLoading(false);
      setPlayerNote(error.message || t('mkvnote'));
      return;
    }
  }
  startHls('/api/stream?path=' + encodeURIComponent(path), resumeAt);
}

function stopTranscode(keepalive = false) {
  if (!state.transcodeToken) return;
  const token = state.transcodeToken;
  state.transcodeToken = '';
  const url = '/api/transcode-stop?token=' + encodeURIComponent(token);
  if (keepalive && navigator.sendBeacon) navigator.sendBeacon(url);
  else fetch(url, { keepalive: true }).catch(() => {});
}

function haltPlayback() {
  clearInterval(playerTimer);
  playerTimer = null;
  showLoading(false);
  setPlayerNote('');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  stopTranscode(true);
  const video = $('#video');
  video.pause();
  video.playbackRate = 1;
  $('#playerSpeed').textContent = '1×';
  video.muted = state.userMuted;
  syncMuteIcon();
  if (state.hls) { state.hls.destroy(); state.hls = null; }
  video.removeAttribute('src');
  video.load();
  syncPlayIcon();
  state.current = null;
}

function startHls(streamUrl, resumeAt = 0) {
  const video = $('#video');
  let fallback = true;
  if (resumeAt) {
    video.addEventListener('loadedmetadata', () => {
      try { video.currentTime = resumeAt; } catch (_) { /* not seekable yet */ }
    }, { once: true });
  }
  if (window.Hls && Hls.isSupported()) {
    state.hls = new Hls({ lowLatencyMode: true, enableWorker: true });
    state.hls.loadSource(streamUrl);
    state.hls.attachMedia(video);
    state.hls.on(Hls.Events.ERROR, (_, data) => {
      if (!data.fatal) return;
      if (fallback) {
        fallback = false;
        if (state.hls) { state.hls.destroy(); state.hls = null; }
        video.src = streamUrl;
        autoplayVideo();
      } else {
        showLoading(false);
        setPlayerNote(t('mkvnote'));
      }
    });
    autoplayVideo();
  } else {
    video.src = streamUrl;
    autoplayVideo();
  }
}

function openVlc() {
  const url = state.current && state.current.url;
  if (!url) return;
  jfetch('/api/open-vlc?url=' + encodeURIComponent(url))
    .then(() => toast(state.settings.lang === 'ar' ? 'VLC' : t('openedVlc')));
}

$('#playerCancel').addEventListener('click', closePlayer);
$('#playerBack').addEventListener('click', closePlayer);
$('#playerBigPlay').addEventListener('click', togglePlay);
$('#playerPlay').addEventListener('click', togglePlay);
$('#playerBack10').addEventListener('click', () => {
  const video = $('#video');
  video.currentTime = Math.max(0, (video.currentTime || 0) - 10);
});
$('#playerForward10').addEventListener('click', () => {
  const video = $('#video');
  if (isFinite(video.duration)) video.currentTime = Math.min(video.duration, (video.currentTime || 0) + 10);
});
$('#playerNext').addEventListener('click', () => {
  const next = state.current && state.current.next;
  if (next) playItem(next);
  else toast(t('done'));
});
$('#playerSpeed').addEventListener('click', (e) => {
  const video = $('#video');
  const speeds = SPEEDS;
  const current = speeds.indexOf(Number(video.playbackRate || 1));
  const speed = speeds[(current + 1 + speeds.length) % speeds.length];
  video.playbackRate = speed;
  e.currentTarget.textContent = speed + '×';
});
$('#playerMute').addEventListener('click', () => {
  state.userMuted = !state.userMuted;
  $('#video').muted = state.userMuted;
  syncMuteIcon();
});
$('#playerFull').addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else $('.player-stage').requestFullscreen().catch(() => {});
});
$('#playerSeek').addEventListener('input', (e) => {
  const video = $('#video');
  if (isFinite(video.duration) && video.duration > 0) {
    video.currentTime = (Number(e.target.value) / 1000) * video.duration;
  }
});
$('#video').addEventListener('playing', () => { showLoading(false); syncPlayIcon(); syncMuteIcon(); });
$('#video').addEventListener('play', syncPlayIcon);
$('#video').addEventListener('pause', syncPlayIcon);
$('#video').addEventListener('waiting', () => { if (state.current) showLoading(true); });
$('#video').addEventListener('loadedmetadata', updatePlayerTime);

function saveProgress(done) {
  const item = state.current;
  const video = $('#video');
  if (!item || item.type === 'live' || item.type === 'local') return;
  const pos = done ? 0 : Math.floor((video.currentTime || 0) + (item.offset || 0));
  const total = Math.floor(item.total || video.duration || 0);
  if (!done && pos < 5) return;
  const key = keyOf(item.url);
  post('/api/progress', {
    [key]: {
      pos, total, done: !!done, ts: Date.now() / 1000,
      title: item.title || key, series: item.series || '',
      icon: item.icon || '', type: item.type || 'episode',
      sid: item.sid || '', eid: item.eid || '',
    },
  });
  state.progress[key] = {
    pos, total, done: !!done, ts: Date.now() / 1000,
    title: item.title || key, series: item.series || '',
    icon: item.icon || '', type: item.type || 'episode',
    sid: item.sid || '', eid: item.eid || '',
  };
}

function closePlayer() {
  if (state.current && state.current.type !== 'live' && state.current.type !== 'local') saveProgress(false);
  $('#playerTime').textContent = '';
  $('#playerClock').textContent = '00:00 / 00:00';
  $('#playerSeek').value = 0;
  haltPlayback();
  $('#player').classList.add('hidden');
  render();
}

/* ---------- events ---------- */
document.addEventListener('click', async (e) => {
  const nav = e.target.closest('.nav-item');
  if (nav) return go(nav.dataset.view);

  const node = e.target.closest('[data-act]');
  if (!node) return;
  const act = node.dataset.act;
  const id = node.dataset.id;
  const kind = node.dataset.kind;

  if (act === 'detail') return openDetail(kind, id);
  if (act === 'season') { state.detail.season = id; state.epOptionsOpen = false; return renderDetail(); }
  if (act === 'ep-options') { state.epOptionsOpen = !state.epOptionsOpen; return renderDetail(); }
  if (act === 'ep-filter') { state.detailFilter = id; state.epOptionsOpen = false; return renderDetail(); }
  if (act === 'ep-sort') { state.detailSort = id; state.epOptionsOpen = false; return renderDetail(); }
  if (act === 'config-save' || act === 'setup-save') {
    const ok = await saveProviderConfig(act === 'setup-save' ? 'setup' : 'cfg');
    if (ok) { $('#setupModal').classList.add('hidden'); initApp(); }
    return;
  }
  if (act === 'download-movie') return requestDownload({ kind: 'movie', mid: id });
  if (act === 'download-ep') return requestDownload({ kind: 'series', sid: node.dataset.sid, eid: node.dataset.eid });
  if (act === 'download-again') {
    try { return requestDownload(JSON.parse(node.dataset.payload)); }
    catch (_) { return; }
  }
  if (act === 'download-refresh') return refreshDownloads();
  if (act === 'download-cancel') {
    await post('/api/download/cancel', { id });
    return refreshDownloads();
  }
  if (act === 'download-remove') {
    await post('/api/download/remove', { id });
    return refreshDownloads();
  }
  if (act === 'download-play') {
    const job = state.downloads.find(x => x.id === id);
    if (job) playItem({ url: '/api/download/file?id=' + encodeURIComponent(id),
      title: job.title + ' · ' + (job.subtitle || ''), icon: job.icon, type: 'local' });
    return;
  }
  if (act === 'custom-all') {
    $$('#customList input[type="checkbox"]').forEach(input => { input.checked = true; });
    return;
  }
  if (act === 'custom-none') {
    $$('#customList input[type="checkbox"]').forEach(input => { input.checked = false; });
    return;
  }
  if (act === 'hide-continue') return hideContinue(id);
  if (act === 'history-show') return showContinue(id);
  if (act === 'history-delete') return deleteHistoryItem(id);
  if (act === 'playitem') return playItem(state.playables[Number(node.dataset.pi)]);
  if (act === 'detailplay') {
    const d = state.detail;
    if (d.kind === 'series') {
      const eps = d.info.episodes[d.season] || [];
      const ep = eps[0];
      if (ep) return playItem({
        url: episodeUrl(ep),
        title: d.info.name + ' - S' + d.season + ' E' + ep.episode_num,
        series: d.info.name, icon: d.info.cover, type: 'episode',
        sid: d.id, eid: ep.id, total: Number(ep.info && ep.info.duration_secs) || 0,
      });
    }
    const item = d.info;
    const url = d.kind === 'movie' ? movieUrl(item) : liveUrl(item);
    return playItem({
      url, title: item.name, icon: item.stream_icon || item.cover,
      type: d.kind === 'movie' ? 'movie' : 'live', sid: '', eid: item.stream_id,
    });
  }
  if (act === 'fav') {
    const key = favKey(kind, id);
    if (state.favs[key]) { delete state.favs[key]; toast(t('favRemoved')); }
    else {
      const item = kind === 'series'
        ? state.catalog.series.find(x => String(x.series_id) === String(id))
        : state.catalog.movies.find(x => String(x.stream_id) === String(id));
      state.favs[key] = {
        kind, id: String(id), name: item && item.name,
        icon: item && (item.cover || item.stream_icon),
      };
      toast(t('favAdded'));
    }
    await post('/api/favourites', state.favs);
    return renderDetail();
  }
  if (act === 'cat') { state.catFilter[kind] = id; return render(); }
  if (act === 'more') { state.limits[kind] = (state.limits[kind] || 48) + 48; return render(); }
  if (act === 'lang') {
    state.settings.lang = id;
    await post('/api/settings', { lang: id });
    applyLang(); return render();
  }
  if (act === 'player') {
    state.settings.player = id;
    await post('/api/settings', { player: id });
    return render();
  }
  if (act === 'surprise') return pickSurprise(id);
  if (act === 'surprise-name') return findSimilarByName();
  if (act === 'disc-browse') {
    const select = $('#discCatalog');
    if (!select) return;
    const kind = state.discoverType === 'movie' ? 'movie' : 'series';
    state.catFilter[kind] = select.value;
    return go(kind);
  }
  if (act === 'disc-genre') {
    state.catFilter[kind] = id;
    return go(kind);
  }
  if (act === 'live-clear') {
    state.liveSearch = '';
    return render();
  }
  if (act === 'like' || act === 'dislike') {
    state.settings.liked = state.settings.liked || {};
    state.settings.hidden = state.settings.hidden || {};
    if (act === 'like') {
      state.settings.liked[id] = 1;
      delete state.settings.hidden[id];
      toast(t('like'));
    } else {
      state.settings.hidden[id] = 1;
      delete state.settings.liked[id];
      toast(t('dislike'));
    }
    await persistSettings();
    return render();
  }
  if (act === 'custom') return openCustom(id);
  if (act === 'custom-save') {
    const chosen = $$('#customList input:checked').map(input => input.dataset.id);
    state.settings[customKey(state.customOpen || 'home')] = chosen;
    await persistSettings();
    $('#customModal').classList.add('hidden');
    return render();
  }
  if (act === 'cal-tab') { state.calendarTab = id; return render(); }
  if (act === 'calevent') return openDetail(kind, id);
  if (act === 'clear') {
    await jfetch('/api/progress-clear', { method: 'POST' });
    state.progress = {}; toast(t('clearDone')); return render();
  }
});

document.addEventListener('change', (e) => {
  const node = e.target.closest('[data-act]');
  if (!node) return;
  if (node.dataset.act === 'cat-select') {
    state.catFilter[node.dataset.kind] = node.value;
    render();
  } else if (node.dataset.act === 'disc-type') {
    state.discoverType = node.value;
    render();
  }
});

document.addEventListener('input', (e) => {
  if (e.target && e.target.id === 'liveSearch') {
    state.liveSearch = e.target.value;
    updateLiveResults();
  }
});

$('#customClose').addEventListener('click', () => $('#customModal').classList.add('hidden'));
$('#customModal').addEventListener('click', (e) => {
  if (e.target.id === 'customModal') $('#customModal').classList.add('hidden');
});

$$('.win-btn').forEach(btn => btn.addEventListener('click', () => windowAction(btn.dataset.win)));
$('#winbar').addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.win-btn')) windowAction('drag');
});
$('#winbar').addEventListener('dblclick', (e) => {
  if (!e.target.closest('.win-btn')) windowAction('togglemax');
});

document.addEventListener('click', (e) => {
  if (!state.epOptionsOpen) return;
  if (e.target.closest('.ep-options-menu') || e.target.closest('.ep-options-btn')) return;
  state.epOptionsOpen = false;
  renderDetail();
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('#player').classList.contains('hidden')) return closePlayer();
  if (state.epOptionsOpen) { state.epOptionsOpen = false; return renderDetail(); }
  if (!$('#customModal').classList.contains('hidden')) return $('#customModal').classList.add('hidden');
  if (!$('#detail').classList.contains('hidden')) $('#detail').classList.add('hidden');
});
window.addEventListener('pagehide', () => {
  if (!state.current) return;
  if (state.current.type !== 'live' && state.current.type !== 'local') saveProgress(false);
  stopTranscode(true);
  if (navigator.sendBeacon) navigator.sendBeacon('/api/transcode-stop-all');
  try { $('#video').pause(); } catch (_) { /* page is unloading */ }
});

$('#detailClose').addEventListener('click', () => $('#detail').classList.add('hidden'));
$('#playerClose').addEventListener('click', closePlayer);
$('#playerVlc').addEventListener('click', openVlc);
$('#langBtn').addEventListener('click', () => {
  state.settings.lang = state.settings.lang === 'ar' ? 'en' : 'ar';
  post('/api/settings', { lang: state.settings.lang });
  applyLang(); render();
});
$('#refreshBtn').addEventListener('click', async () => {
  toast(t('refresh'));
  const result = await jfetch('/api/refresh');
  toast(result.error || t('refreshed'));
});
$('#globalSearch').addEventListener('input', (e) => {
  state.search = e.target.value;
  if (state.view !== 'search') go('search');
  else render();
});
$('#globalSearch').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') go('search');
});
$('#video').addEventListener('timeupdate', () => {
  if (!state.current) return;
  updatePlayerTime();
  const now = Date.now();
  if (now - state.lastSave > 5000) { state.lastSave = now; saveProgress(false); }
});
$('#video').addEventListener('error', () => {
  if (state.current && !state.hls) { showLoading(false); setPlayerNote(t('mkvnote')); }
});
$('#video').addEventListener('ended', () => {
  saveProgress(true);
  const next = state.current && state.current.next;
  if (next) {
    toast(t('nextEpisode') + ' → ' + (next.title || ''));
    playItem(next);
  } else {
    toast(t('done'));
  }
});
$('#detail').addEventListener('click', (e) => {
  if (e.target.id === 'detail') $('#detail').classList.add('hidden');
});

/* Hide broken provider logos instead of showing the browser's broken-image icon. */
document.addEventListener('error', (e) => {
  if (e.target && e.target.tagName === 'IMG') e.target.style.visibility = 'hidden';
}, true);

/* ---------- init ---------- */
async function initApp() {
  try {
    windowAction('frameless');
    const [config, settings, progressRaw, favs] = await Promise.all([
      jfetch('/api/config'), jfetch('/api/settings'),
      jfetch('/api/progress'), jfetch('/api/favourites'),
    ]);
    let progress = progressRaw;
    state.config = config;
    state.settings = {
      lang: 'ar', player: 'builtin', homeRows: null, discoverRows: null,
      liked: {}, hidden: {}, hiddenContinue: {}, ...settings,
    };
    progress = await normalizeProgress(progress);
    state.progress = progress;
    state.favs = favs;
    applyLang();
    if (!config.configured) {
      state.catalog = null;
      $('#setupBase').value = config.base || '';
      $('#setupUser').value = config.username || '';
      $('#setupPass').value = '';
      $('#setupModal').classList.remove('hidden');
      $('#view').innerHTML = `<div class="empty"><b>${t('setupTitle')}</b>${t('setupSub')}</div>`;
      return;
    }
    $('#setupModal').classList.add('hidden');
    render();
    const catalog = await jfetch('/api/catalog');
    if (catalog.error) throw new Error(catalog.error);
    state.catalog = catalog;
    $('#cacheStatus').textContent =
      `${catalog.series.length} · ${catalog.movies.length} · ${catalog.live.length}`;
    render();
    refreshDownloads();
  } catch (error) {
    $('#view').innerHTML = `<div class="empty"><b>${esc(error.message || error)}</b></div>`;
  }
}
initApp();
