/* ============================================================
   2. УТИЛИТЫ
   ============================================================ */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const CJK_FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif';

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
let toastTimer = null;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- SVG-иконки ---------- */
const ICONS = {
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  mic: '<path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>',
  wave: '<path d="M4 10v4"/><path d="M8 7v10"/><path d="M12 4v16"/><path d="M16 7v10"/><path d="M20 10v4"/>',
  blocks: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M13 16.5h7"/>',
  edit: '<path d="M4 20h16"/><path d="M6 16 16.5 5.5l2 2L8 18l-3 1z"/>',
  key: '<circle cx="8" cy="8" r="4"/><path d="M11 11l9 9"/><path d="M17 17l2-2"/><path d="M14 14l2-2"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  brush: '<path d="M4 20c4 1 6-1 6-4 0-2 1.5-2.2 2.6-1.1L20 7.5 16.5 4 9 11.5c1 1 .8 2.6-1 2.6-3 0-4.6 2.4-4 5.9z"/>',
  tag: '<path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8.5" cy="8.5" r="1.5"/>',
  book: '<path d="M5 4h13v16H7a2 2 0 0 1-2-2V4z"/><path d="M9 4v16"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2.5 12h3M18.5 12h3M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M19.4 4.6l-1.8 1.8M6.4 17.6l-1.8 1.8"/>',
  moon: '<path d="M20 13.5A8 8 0 1 1 10.5 4a6.5 6.5 0 0 0 9.5 9.5z"/>',
  play: '<path d="M8 5l12 7-12 7z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  check: '<path d="M4 12.5 9.5 18 20 6.5"/>',
  x: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  skip: '<path d="M5 5l7 7-7 7z" fill="currentColor" stroke="none"/><path d="M13 5l7 7-7 7" />',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3.5V9h-5.5"/>',
  volume: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9.5a4 4 0 0 1 0 5"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5h10"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5H4.5A3.5 3.5 0 0 0 8 9"/><path d="M16 5h3.5A3.5 3.5 0 0 1 16 9"/><path d="M12 13v4"/><path d="M8 20h8"/>',
  star: '<path d="M12 3l2.7 5.6 6.3.8-4.6 4.3 1.2 6.1L12 17l-5.6 2.8 1.2-6.1L3 9.4l6.3-.8z"/>',
  flame: '<path d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-1.6.7-3 1.5-4.2C9.5 9 12 7 12 3z"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 3.5L17 11H5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01"/><path d="M12 11v5"/>',
  eye: '<path d="M2.5 12s3.5-6.2 9.5-6.2 9.5 6.2 9.5 6.2-3.5 6.2-9.5 6.2-9.5-6.2-9.5-6.2z"/><circle cx="12" cy="12" r="2.7"/>',
  turtle: '<path d="M4.5 14a7.5 7.5 0 0 1 15 0z"/><path d="M9 14v-4.2"/><path d="M14 14v-4.2"/><path d="M7 14v3.4"/><path d="M15 14v3.4"/><circle cx="21" cy="12.6" r="2"/><path d="M19.2 13.8 20.6 17"/><path d="M4.5 14 3 15.2"/>',
  map: '<path d="M9 4 4 6v14l5-2 6 2 5-2V4l-5 2-6-2z"/><path d="M9 4v14"/><path d="M15 6v14"/>',
  chart: '<path d="M4 20h16"/><path d="M7 20v-6"/><path d="M12 20V9"/><path d="M17 20V4"/>',
  bulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 1 3.6 10.8c-.7.5-1.1 1.3-1.2 2.2H9.6c-.1-.9-.5-1.7-1.2-2.2A6 6 0 0 1 12 3z"/>'
};
function ic(name, cls) {
  return '<svg class="ic ' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
}

/* ---------- Левенштейн и сходство ---------- */
function lev(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = new Array(n + 1), cur = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}
function normZh(s) {
  return String(s || "").toLowerCase().replace(/[^\u4e00-\u9fff]/g, "");
}
function simZh(a, b) {
  const x = normZh(a), y = normZh(b);
  const L = Math.max(x.length, y.length, 1);
  return Math.max(0, Math.min(1, 1 - lev(x, y) / L));
}
function scoreClass(v) { return v >= 80 ? "high" : v >= 50 ? "mid" : "low"; }
function scoreWord(v) { return v >= 80 ? "Отлично!" : v >= 50 ? "Почти! Повтори ещё." : "Попробуй ещё раз."; }

/* ============================================================
   3. СОСТОЯНИЕ (localStorage, v2)
   ============================================================ */
const LS_KEY = "zh_marathon_v2";
const INK_PRESETS = [
  { id: "auto", label: "Авто", color: "" },
  { id: "black", label: "Чёрный", color: "#14171f" },
  { id: "navy", label: "Тёмно-синий", color: "#1c2a5e" },
  { id: "brown", label: "Коричневый", color: "#5a3825" },
  { id: "green", label: "Тёмно-зелёный", color: "#1d5c3a" },
  { id: "wine", label: "Вишнёвый", color: "#7c2233" }
];
function defaultState() {
  return {
    theme: "auto",          // auto | light | dark
    mapBg: "day",           // dawn | day | dusk | night
    zoom: 1,                // 0.9 | 1 | 1.15 | 1.3
    ink: "auto",            // id из INK_PRESETS
    kg: "always",           // always | tap | off
    autoSpeak: true,
    ttsRate: 0.9,
    ttsVoice: "",          // имя закреплённого голоса озвучки («» — авто)
    free: true,             // все темы открыты всегда
    xp: 0,
    streak: 1,
    lastDay: "",
    lessons: {},            // id → {pct, stepIdx, done, stars}
    items: {}
  };
}
function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return defaultState();
    const st = Object.assign(defaultState(), JSON.parse(raw));
    st.lessons = st.lessons || {};
    st.items = st.items || {};
    return st;
  } catch (e) { return defaultState(); }
}
let S = loadState();
function saveState() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) { /* приватный режим */ }
}
function touchStreak() {
  const d = new Date();
  const today = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  if (S.lastDay === today) return;
  const y = new Date(d.getTime() - 864e5);
  const yest = y.getFullYear() + "-" + (y.getMonth() + 1) + "-" + y.getDate();
  S.streak = (S.lastDay === yest) ? (S.streak + 1) : 1;
  S.lastDay = today;
  saveState();
}
function recordItem(mod, id, ok, best) {
  const key = mod + ":" + id;
  const it = S.items[key] || { a: 0, c: 0, s: 0, best: 0 };
  it.a++;
  if (ok) { it.c++; it.s++; } else { it.s = 0; }
  if (typeof best === "number") it.best = Math.max(it.best, Math.round(best));
  S.items[key] = it;
  saveState();
  return it;
}
function addXP(n) {
  S.xp = Math.max(0, S.xp + n);
  saveState();
  updateTopbarChips();
}
function levelOf(xp) { return Math.floor(xp / 100) + 1; }

/* ---------- Прогресс уроков/блоков ---------- */
function lessonRec(id) {
  return S.lessons[id] || { pct: 0, stepIdx: 0, done: false, stars: 0 };
}
function setLesson(id, rec) { S.lessons[id] = rec; saveState(); }
function blockPct(b) {
  let sum = 0;
  b.lessons.forEach(l => { sum += lessonRec(l.id).pct; });
  return Math.round(sum / Math.max(1, b.lessons.length));
}
function blockUnlocked(i) {
  return true; // все темы открыты сразу — любой блок можно изучать в любом порядке
}
function coursePct() {
  let sum = 0;
  BLOCKS.forEach(b => { sum += blockPct(b); });
  return Math.round(sum / Math.max(1, BLOCKS.length));
}

/* ============================================================
   4. ТЕМА + ВНЕШНИЙ ВИД (зум, цвет письма, фон карты)
   ============================================================ */
const mediaDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
function applyTheme() {
  let t = S.theme;
  if (t === "auto") t = mediaDark && mediaDark.matches ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", t);
  const btn = $("#btnTheme");
  if (btn) btn.innerHTML = ic(t === "dark" ? "sun" : "moon");
}
function applyZoom() {
  const z = [0.9, 1, 1.15, 1.3].indexOf(S.zoom) >= 0 ? S.zoom : 1;
  document.body.style.zoom = z === 1 ? "" : String(z);
}
function applyInk() {
  const p = INK_PRESETS.find(x => x.id === S.ink) || INK_PRESETS[0];
  if (p.color) {
    document.documentElement.style.setProperty("--text-user", p.color);
    document.documentElement.style.setProperty("--ink-user", p.color);
  } else {
    document.documentElement.style.removeProperty("--text-user");
    document.documentElement.style.removeProperty("--ink-user");
  }
}
function cycleTheme() {
  const cur = document.documentElement.getAttribute("data-theme");
  S.theme = cur === "dark" ? "light" : "dark";
  saveState(); applyTheme();
}
if (mediaDark && mediaDark.addEventListener) mediaDark.addEventListener("change", () => { if (S.theme === "auto") applyTheme(); });

/* ---------- Живой фон: горы (SVG-пейзаж) ---------- */
const BG_PALETTES = {
  day:   { sky1: "#bfe1ff", sky2: "#eef8ff", sun: "#ffd66b", m1: "#b7d3ea", m2: "#8fb6d9", m3: "#6f97c1", mist: "rgba(255,255,255,.55)", cloud: "#ffffff", stars: false },
  dawn:  { sky1: "#ffd9a6", sky2: "#fff3e2", sun: "#ff9d5c", m1: "#e8bfa4", m2: "#c98f96", m3: "#9e6f8f", mist: "rgba(255,240,220,.5)", cloud: "#fff2df", stars: false },
  dusk:  { sky1: "#ff9e7d", sky2: "#ffd8bd", sun: "#ff6b4d", m1: "#d97b6c", m2: "#a75d6d", m3: "#7c4a63", mist: "rgba(255,220,200,.45)", cloud: "#ffe4d0", stars: false },
  night: { sky1: "#1a2350", sky2: "#0f1530", sun: "#f4f1de", m1: "#2a3568", m2: "#20294f", m3: "#161c3a", mist: "rgba(120,140,220,.14)", cloud: "rgba(255,255,255,.10)", stars: true }
};
function ridge(seed, y0, amp, steps) {
  let s = seed;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const pts = [];
  const n = steps || 9;
  for (let i = 0; i <= n; i++) {
    const x = i / n * 800;
    const peak = i === 0 || i === n ? 0 : 1;
    pts.push([x, y0 - (rnd() * 0.7 + 0.35) * amp * peak]);
  }
  return pts;
}
function ridgePath(pts, baseY) {
  let d = "M0," + baseY + " L" + pts.map(p => Math.round(p[0]) + "," + Math.round(p[1])).join(" L") + " L800," + baseY + " Z";
  return d;
}
function scenerySVG() {
  const P = BG_PALETTES[S.mapBg] || BG_PALETTES.day;
  /* Живописный фон: осенние горы, река и лодка (сгенерированная иллюстрация).
     Тема (рассвет/день/закат/ночь) — цветным «тоном» поверх картинки. */
  let deco = "";
  if (P.stars) {
    for (let i = 0; i < 30; i++) {
      const x = (i * 137 + 40) % 790 + 5, y = (i * 61 + 20) % 260 + 15;
      deco += '<circle class="star" cx="' + x + '" cy="' + y + '" r="' + (i % 3 ? 1.4 : 2.2) + '" fill="#fff"/>';
    }
  }
  const cloud = (x, y, sc, cls) =>
    '<g class="' + cls + '" transform="translate(' + x + ',' + y + ') scale(' + sc + ')">' +
    '<ellipse cx="0" cy="0" rx="52" ry="14" fill="' + P.cloud + '"/>' +
    '<ellipse cx="30" cy="-9" rx="28" ry="11" fill="' + P.cloud + '"/>' +
    '<ellipse cx="-26" cy="-6" rx="22" ry="9" fill="' + P.cloud + '"/></g>';
  deco += '<g class="clouds">' + cloud(150, 120, 1, "") + cloud(540, 90, 0.8, "clouds2") + cloud(320, 60, 0.6, "") + "</g>";
  return '<img class="scenery-img" src="' + IMG.bg + '" alt="" draggable="false" ' +
    'onerror="this.style.display=\'none\'">' +
    '<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMin slice">' + deco + "</svg>" +
    '<div class="scenery-tint" data-bg="' + S.mapBg + '"></div>';
}
function renderScenery() {
  const el = $("#scenery");
  if (!el) return;
  el.innerHTML = scenerySVG();
  el.classList.remove("hidden");
}

/* ============================================================
   5. ОЗВУЧКА (SpeechSynthesis, zh-CN)
   ------------------------------------------------------------
   Голосов может быть много (Google, Microsoft Xiaoxiao, Tingting…).
   Ранжируем китайские голоса: mainland zh-CN выше кантонского,
   «проверенные» имена выше, локальные голоса выше сетевых.
   Пользователь может закрепить любой голос в настройках (S.ttsVoice).
   ============================================================ */
const TTS_GOOD = /Google|Xiaoxiao|Xiaoyi|Yunxi|Yunyang|Yunjian|Huihui|Yaoyao|Kangkang|Tingting|Ting-Ting|Mei-Jia|Xiaoxue|Xiaohan/i;
let zhVoices = [];   // все китайские голоса, лучшие первыми
let zhVoice = null;  // активный голос
function isZhVoice(v) {
  const lang = String(v.lang || "").toLowerCase().replace("_", "-");
  return lang.indexOf("zh") === 0 || /chinese|中文|普通话|mandarin/i.test(v.name);
}
function rankVoice(v) {
  const lang = String(v.lang || "").toLowerCase().replace("_", "-");
  let s = 0;
  if (/zh-cn|zh-sg|^zh$/.test(lang)) s += 60;            // пекинское произношение — наше
  else if (/yue|zh-hk/.test(lang)) s -= 40;              // кантонский мешает учить тоны
  else if (/zh-tw/.test(lang)) s -= 8;                   // тайваньский допустим
  if (TTS_GOOD.test(v.name)) s += 10;
  if (v.localService) s += 3;
  return s;
}
function pickVoice() {
  if (!("speechSynthesis" in window)) return;
  const vs = speechSynthesis.getVoices().filter(isZhVoice);
  if (!vs.length) { zhVoice = null; return; }
  zhVoices = vs.slice().sort((a, b) => rankVoice(b) - rankVoice(a));
  const want = (typeof S !== "undefined" && S && S.ttsVoice) || "";
  zhVoice = (want && zhVoices.find(v => v.name === want)) || zhVoices[0] || null;
}
if ("speechSynthesis" in window) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}
function canSpeak() { return "speechSynthesis" in window; }
function stopSpeak() {
  if (!canSpeak()) return;
  try { speechSynthesis.cancel(); } catch (e) {}
}
function speak(text, rate, onend) {
  if (!canSpeak()) {
    toast("Озвучка недоступна в этом браузере");
    if (onend) setTimeout(onend, 200);
    return;
  }
  try {
    stopSpeak();                       // прерываем предыдущую фразу
    if (!zhVoice) pickVoice();         // голоса могли догрузиться к этому моменту
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN";
    if (zhVoice) u.voice = zhVoice;
    u.rate = Math.max(0.5, Math.min(1.4, rate || (typeof S !== "undefined" && S.ttsRate) || 0.9));
    u.pitch = 1;
    u.volume = 1;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      /* баг мобильного Chrome: после речи движок «залипает» — тихо чистим очередь */
      setTimeout(() => { try { if (!speechSynthesis.speaking) stopSpeak(); } catch (e) {} }, 150);
      if (onend) onend();
    };
    u.onend = finish;
    u.onerror = finish;
    speechSynthesis.speak(u);
    /* Chrome иногда молча глотает speak() сразу после cancel():
       через 700 мс проверяем и при тишине повторяем попытку */
    setTimeout(() => {
      if (done) return;
      if (!speechSynthesis.speaking && !speechSynthesis.pending) {
        try { speechSynthesis.speak(u); } catch (e) { /* ignore */ }
      }
    }, 700);
  } catch (e) { if (onend) setTimeout(onend, 200); }
}
/* iOS/Safari озвучивает только после жеста пользователя — «разогреваем» движок
   первым тихим слогом при первом касании, чтобы автоозвучка диалогов работала */
(function ttsPrime() {
  if (!canSpeak()) return;
  const prime = () => {
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      u.lang = "zh-CN";
      speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
    document.removeEventListener("touchstart", prime);
    document.removeEventListener("click", prime);
  };
  document.addEventListener("touchstart", prime, { passive: true });
  document.addEventListener("click", prime);
})();

/* ============================================================
   6. РАСПОЗНАВАНИЕ РЕЧИ
   ============================================================ */
function srSupported() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}
function startSR(target, cb, onErr) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { onErr("unsupported"); return null; }
  let rec;
  try { rec = new SR(); } catch (e) { onErr("unsupported"); return null; }
  rec.lang = "zh-CN";
  rec.interimResults = false;
  rec.maxAlternatives = 5;
  rec.onresult = (e) => {
    const res = e.results[e.results.length - 1];
    let best = { score: 0, heard: "" };
    for (let i = 0; i < res.length; i++) {
      const t = res[i].transcript || "";
      const sc = Math.round(simZh(t, target) * 100);
      if (sc > best.score) best = { score: sc, heard: t };
    }
    cb(best);
  };
  rec.onerror = (e) => onErr(e.error || "error");
  rec.onend = () => {};
  try { rec.start(); } catch (e) { onErr("busy"); return null; }
  return rec;
}

/* ============================================================
   7. СИНТЕЗ ТОНА (Web Audio)
   ============================================================ */
let audioCtx = null;
function getCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
function toneLevels(pts, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) * (pts.length - 1);
    const k = Math.min(Math.floor(t), pts.length - 2);
    const f = t - k;
    out.push(pts[k] * (1 - f) + pts[k + 1] * f);
  }
  return out;
}
function playTone(tone) {
  const ctx = getCtx();
  if (!ctx) { toast("Звук недоступен"); return; }
  const dur = 0.85, t0 = ctx.currentTime + 0.02;
  const lv = toneLevels(TONES[tone].pts, 16);
  const base = 168;
  const f1 = lv.map(l => base * (0.62 + 0.16 * l));
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(0.5, t0 + 0.06);
  g.gain.setValueAtTime(0.5, t0 + dur - 0.16);
  g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
  g.connect(ctx.destination);
  [[1, 0.6], [2, 0.22], [3, 0.1]].forEach(([mult, vol]) => {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueCurveAtTime(new Float32Array(f1.map(f => f * mult)), t0, dur);
    const og = ctx.createGain();
    og.gain.value = vol;
    o.connect(og); og.connect(g);
    o.start(t0); o.stop(t0 + dur + 0.05);
  });
}
function toneSvg(tone, w, h, cls) {
  w = w || 46; h = h || 22;
  const pts = TONES[tone].pts;
  const xy = pts.map((lv, i) => {
    const x = 4 + i / (pts.length - 1) * (w - 8);
    const y = 3 + (5 - lv) / 4 * (h - 6);
    return x.toFixed(1) + "," + y.toFixed(1);
  });
  return '<svg class="' + (cls || "tone-svg") + '" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '"><polyline points="' + xy.join(" ") + '"/></svg>';
}

/* ============================================================
   8. ХАНГЫЛЬ / ПИНЬИНЬ: отображение по настройкам
   ============================================================ */
function kgBlock(kg, cls) {
  if (!kg || S.kg === "off") return "";
  if (S.kg === "always") return '<div class="kg ' + (cls || "") + '">' + esc(kg) + "</div>";
  return '<button class="kg-btn" data-kg="1">가 хангыль</button><div class="kg hidden ' + (cls || "") + '">' + esc(kg) + "</div>";
}
function bindKg(scope) {
  $$("[data-kg]", scope).forEach(b => b.onclick = () => {
    const t = b.nextElementSibling;
    if (t) t.classList.toggle("hidden");
  });
}
function kgOn() { return S.kg !== "off"; }

/* ============================================================
   8а. СТРОКА-«СТОПКА»: хангыль НАД иероглифами, пиньинь ПОД ними,
       ниже русский перевод (как в колонке «Чосон ильбо»).
       Хангыль ставится поколонно — над каждым иероглифом —
       если разбивка известна (kgSegments из lessons.js), иначе
       одной строкой над всей фразой.
       У каждого слога хангыля — ЦИФРА ТОНА из пиньиня (1–4,
       0 — нейтральный), под иероглифом — его пиньинь цвета тона.
       Хангыль — приближённая подсказка (≈), пиньинь — точная.
   ============================================================ */
const ZS_PUNCT = /[！？。，、!?,.·—]/;
/* пиньинь → слоги [{ txt:"nǐ", tone:3 }] (тон по диакритике, 0 — нейтральный).
   Точная нарезка: слог = инициал + финаль из таблицы, разбор с откатом.
   Слитный пиньинь делится корректно: bàngōngshì → bàn|gōng|shì,
   duìbuqǐ → duì|bu|qǐ, wǎnshang → wǎn|shang, míngtiān → míng|tiān. */
const ZS_INITIALS = ["zh", "ch", "sh", "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "r", "z", "c", "s", "y", "w", ""];
const ZS_FINALS = ["iang", "iong", "uang", "ueng", "uai", "iao", "ia", "ian", "uan", "van", "ue", "ve",
  "ui", "un", "vn", "ua", "uo", "ie", "iu", "in", "ing", "ang", "eng", "ong",
  "ai", "ei", "ao", "ou", "an", "en", "er", "a", "o", "e", "i", "u", "v", "io"];
/* финали, которые бывают самостоятельным слогом без инициали
   (bàngōngshì → bàn|gōng|shì, а не bang|ong|shi: «ong» сама не слог) */
const ZS_STANDALONE = new Set(["a", "o", "e", "ai", "ei", "ao", "ou", "an", "en", "ang", "eng", "er"]);
function zsBareChar(ch) {
  return String(ch).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
function zsSplitToken(tok) {
  const clean = Array.from(String(tok));
  const bare = clean.map(zsBareChar).join("");
  if (!/^[a-z]+$/.test(bare)) return null;
  const memo = {};
  function rec(pos) {
    if (pos >= bare.length) return [];
    if (memo[pos] !== undefined) return memo[pos];
    memo[pos] = null;
    for (const ini of ZS_INITIALS) {
      if (!bare.startsWith(ini, pos)) continue;
      const p0 = pos + ini.length;
      for (const fin of ZS_FINALS) {
        if (!bare.startsWith(fin, p0)) continue;
        if (!ini && !ZS_STANDALONE.has(fin)) continue;
        const rest = rec(p0 + fin.length);
        if (rest && (ini || fin)) { memo[pos] = [ini + fin].concat(rest); break; }
      }
      if (memo[pos]) break;
    }
    return memo[pos];
  }
  const parts = rec(0);
  if (!parts) return null;
  const out = [];
  let pos = 0;
  for (const syl of parts) {
    const chunk = clean.slice(pos, pos + syl.length).join("");
    pos += syl.length;
    let tone = 0;
    for (const ch of chunk) { const t = TONE_MARKS[ch]; if (t) { tone = t; break; } }
    out.push({ txt: chunk, tone: tone });
  }
  return out;
}
function zsPinyinSyllables(p) {
  const out = [];
  String(p || "").split(/[\s·:，,]+/).forEach(tok => {
    /* убираем знаки препинания и цифры, апостроф — явный разделитель слогов */
    const clean = String(tok).replace(/[^\p{L}']/gu, "");
    clean.split("'").forEach(part => {
      const syls = zsSplitToken(part);
      if (syls) out.push.apply(out, syls);
    });
  });
  return out;
}
function toneSup(t) { return '<sup class="t' + t + '">' + t + "</sup>"; }
function zhStackHtml(zh, p, kg, ru, opts) {
  opts = opts || {};
  zh = String(zh || "");
  if (!/[\u4e00-\u9fff]/.test(zh)) return "";
  const hzCls = "zs-hz" + (opts.big ? " zs-hz-big" : "");
  const zi = Array.from(zh).filter(ch => !ZS_PUNCT.test(ch));
  const pys = p ? zsPinyinSyllables(p) : [];
  const aligned = pys.length > 0 && pys.length === zi.length;
  let cols = null;
  if (kgOn() && kg && typeof kgSegments === "function") {
    const segs = kgSegments(zh, kg);
    if (segs && segs.some(s => s.kg)) cols = segs;
  }
  /* тон каждого столбца (для пары из KG_WORDS — тон последнего слога) */
  let segTones = null;
  if (cols && aligned) {
    segTones = [];
    let si = 0;
    cols.forEach(s => {
      const n = Array.from(s.ch).filter(c => !ZS_PUNCT.test(c)).length;
      let t = 0;
      for (let k = 0; k < n && si < pys.length; k++) t = pys[si++].tone;
      segTones.push(t);
    });
  }
  /* пиньинь по колонкам — если слоги бьются точно (pyHtml больше не мешает) */
  const colPy = cols && aligned;
  let zhRow = "";
  if (cols) {
    let pi = 0;
    zhRow = '<div class="zs-cols">' + cols.map((s, idx) => {
      let pyHtml = "";
      if (colPy) {
        const bits = [];
        const n = Array.from(s.ch).filter(c => !ZS_PUNCT.test(c)).length;
        for (let k = 0; k < n && pi < pys.length; k++) {
          const yy = pys[pi++];
          bits.push('<span class="pt t' + yy.tone + '">' + esc(yy.txt) + "</span>");
        }
        if (bits.length) pyHtml = '<em class="zs-pyc">' + bits.join(" ") + "</em>";
      }
      const sup = s.kg && segTones ? toneSup(segTones[idx]) : "";
      const appr = s.kg && idx === 0 ? '<span class="zs-appr">≈</span>' : "";
      const badge = opts.badge && idx === cols.length - 1 ? opts.badge : "";
      return '<span class="zs-col' + (s.kg ? "" : " zs-col-p") + '">' +
        (s.kg ? '<i class="zs-kg">' + appr + esc(s.kg) + sup + "</i>" : "") +
        '<b class="' + hzCls + '">' + esc(s.ch) + "</b>" + pyHtml + badge + "</span>";
    }).join("") + "</div>";
  } else {
    const sup = kgOn() && kg && pys.length === 1 && zi.length === 1 ? toneSup(pys[0].tone) : "";
    const appr = kgOn() && kg ? '<span class="zs-appr">≈</span>' : "";
    zhRow = (kgOn() && kg ? '<div class="zs-kg-line">' + appr + esc(kg) + sup + "</div>" : "") +
      '<div class="' + hzCls + '">' + esc(zh) + "</div>";
  }
  const pyRow = !colPy && (opts.pyHtml || (p && !aligned))
    ? '<div class="zs-py">' + (opts.pyHtml || pinyinToneHtml(p)) + (opts.badge || "") + "</div>"
    : "";
  const ruRow = ru ? '<div class="zs-ru">' + esc(ru) + "</div>" : "";
  return '<div class="zstack ' + (opts.cls || "") + '">' + zhRow + pyRow + ruRow + "</div>";
}
/* Хангыль отдельного слова (для вариантов ответов, чипов сборки) */
const _WORD_KG = {};
function kgOfWord(h) {
  h = String(h || "");
  if (!h) return "";
  if (_WORD_KG[h] !== undefined) return _WORD_KG[h];
  /* слова из вариантов ответов, которых нет в карточках */
  let out = (typeof WORD_KG_EXTRA !== "undefined" && WORD_KG_EXTRA[h]) || "";
  if (!out) eachStep((b, l, st) => {
    if (out) return;
    (st.words || st.items || []).forEach(w => { if (!out && w && w.h === h && w.kg) out = w.kg; });
  });
  BLOCKS.forEach(b => b.lessons.forEach(l => l.steps.forEach(st => {
    if (!out && st.d && st.d.turns) st.d.turns.forEach(t => {
      (t.opts || []).forEach(o => { if (!out && o.t === h && o.kg) out = o.kg; });
    });
  })));
  /* последний рубеж: слово целиком из таблицы, иначе посимвольно
     из HANZI_KG — чтобы хангыль был над КАЖДЫМ вариантом ответа */
  if (!out && typeof HANZI_KG === "object" && HANZI_KG) {
    if (KG_WORDS && KG_WORDS[h]) out = KG_WORDS[h];
    else if (Array.from(h).every(ch => HANZI_KG[ch])) out = Array.from(h).map(ch => HANZI_KG[ch]).join(" ");
  }
  _WORD_KG[h] = out;
  return out;
}

/* ============================================================
   9. ДЕРИВАЦИЯ ДАННЫХ: словарь, практика
   ============================================================ */
function eachStep(fn) {
  BLOCKS.forEach(b => b.lessons.forEach(l => l.steps.forEach(st => fn(b, l, st))));
}
function collectSteps(t) {
  const out = [];
  eachStep((b, l, st) => { if (st.t === t) out.push({ b: b.id, l: l.id, st: st }); });
  return out;
}
/* Плоский словарь для экрана «Словарь» (только настоящие китайские слова) */
const VOCAB = (() => {
  const seen = {}, out = [];
  const cjk = s => /[\u4e00-\u9fff]/.test(String(s || ""));
  eachStep((b, l, st) => {
    if (st.t === "cards" || st.t === "phrase") {
      (st.words || st.items || []).forEach(w => {
        if (w.h && cjk(w.h) && !seen[w.h]) { seen[w.h] = 1; out.push({ h: w.h, p: w.p, kg: w.kg, r: w.r, b: b.id, bt: b.title }); }
      });
    }
  });
  return out;
})();

/* ============================================================
   9б. КАРТОЧКА СЛОВА 2.0 — «страница современного учебника»
   ------------------------------------------------------------
   Логические зоны: визуальная мнемоника (арт по смыслу слова)
   → иероглиф крупно каллиграфическим шрифтом → пиньинь, где
   каждый слог окрашен в цвет своего тона → хангыль → русский
   перевод → пример из курса → примечание.
   Тон определяем по диакритическим знакам пиньиня: цвет полосы
   слева и значок-бейдж служат мнемонической опорой запоминания.
   ============================================================ */
const TONE_MARKS = {
  "ā":1,"ē":1,"ī":1,"ō":1,"ū":1,"ǖ":1,"Ā":1,"Ē":1,"Ī":1,"Ō":1,"Ū":1,"Ǖ":1,
  "á":2,"é":2,"í":2,"ó":2,"ú":2,"ǘ":2,"Á":2,"É":2,"Í":2,"Ó":2,"Ú":2,"Ǘ":2,
  "ǎ":3,"ě":3,"ǐ":3,"ǒ":3,"ǔ":3,"ǚ":3,"Ǎ":3,"Ě":3,"Ǐ":3,"Ǒ":3,"Ǔ":3,"Ǚ":3,
  "à":4,"è":4,"ì":4,"ò":4,"ù":4,"ǜ":4,"À":4,"È":4,"Ì":4,"Ò":4,"Ù":4,"Ǜ":4
};
const PY_LETTERS = "A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪǏÌÓǑÒÚǓÙǛÜü";
function toneOfSyl(syl) {
  for (const ch of String(syl || "")) { const t = TONE_MARKS[ch]; if (t) return t; }
  return 0; /* нейтральный тон */
}
function toneOfPinyin(p) {
  const toks = String(p || "").split(/[\s·:，,]+/);
  for (const t of toks) { const tt = toneOfSyl(t); if (tt) return tt; }
  return 0;
}
/* Пиньинь, где каждый слог обёрнут в span цвета своего тона */
function pinyinToneHtml(p) {
  const re = new RegExp("^([" + PY_LETTERS + "]+)([\\s\\S]*)$");
  return String(p || "").split(/(\s+)/).map(part => {
    if (!part || !part.trim()) return part;
    const m = part.match(re);
    if (!m) return esc(part);
    return '<span class="pt t' + toneOfSyl(m[1]) + '">' + esc(m[1]) + "</span>" + esc(m[2]);
  }).join("");
}
/* Поиск примера-предложения с этим словом в курсе (phrase/speak/build) */
const _EXAMPLE_CACHE = {};
function findExampleFor(h) {
  if (!h || !/[\u4e00-\u9fff]/.test(String(h))) return null;
  if (_EXAMPLE_CACHE[h] !== undefined) return _EXAMPLE_CACHE[h];
  let out = null;
  eachStep((b, l, st) => {
    if (out) return;
    if (st.t === "phrase" || st.t === "speak") {
      (st.items || []).forEach(it => {
        if (out || !it || !it.h) return;
        const zh = String(it.h);
        if (zh !== h && zh.indexOf(h) >= 0) out = { h: zh, p: it.p, kg: it.kg, r: it.r };
      });
    } else if (st.t === "build") {
      (st.items || []).forEach(it => {
        if (out || !it || !it.a) return;
        if (String(it.a).indexOf(h) >= 0 && String(it.a) !== h) out = { h: it.a, p: it.p, kg: it.kg, r: it.r };
      });
    }
  });
  _EXAMPLE_CACHE[h] = out || null;
  return out;
}
/* Сборщик карточки слова. opts: example, picto, parts, note */
function wordCardHtml(w, opts) {
  opts = opts || {};
  const h = String(w.h || "");
  const tone = toneOfPinyin(w.p);
  const badge = '<span class="wcard-badge" title="' +
    (TONES[tone] ? TONES[tone].name : "нейтральный тон") + '">' +
    (tone || "·") + (tone ? toneSvg(tone, 20, 9, "tone-svg") : "") + "</span>";
  /* иллюстрация: AI-картинка слова → пиктограмма-иероглиф →
     SVG-мнемоника → картинка-ситуация урока → осенний фон */
  const art = wordImgHtml(h, "big") ||
    ((typeof LP !== "undefined" && LP && LP.lesson && IMG.situ[LP.lesson.id])
      ? situImgHtml(IMG.situ[LP.lesson.id], "big")
      : (dqArtHtml(h, "big") || situImgHtml(IMG.bg, "big")));
  const ex = opts.example ? findExampleFor(h) : null;
  const say = /[\u4e00-\u9fff]/.test(h) && canSpeak();
  return '<div class="wcard fade-up" data-tone="' + tone + '">' +
    '<div class="wcard-art">' + art + "</div>" +
    '<div class="wcard-body">' +
    /* стопка: хангыль над иероглифами → пиньинь с тоном → русский */
    zhStackHtml(h, w.p, w.kg, w.r, { big: true, badge: badge }) +
    (ex ? '<div class="wcard-ex">' +
      '<div class="wcard-ex-top"><span class="wcard-ex-label">' + ic("chat") + " Пример</span>" +
      (canSpeak() ? '<button class="say" data-say="' + esc(ex.h) + '" aria-label="Прослушать пример">' + ic("volume") + "</button>" : "") +
      "</div>" +
      zhStackHtml(ex.h, ex.p, ex.kg, ex.r, { cls: "zstack-ex" }) +
      "</div>" : "") +
    (w.note ? '<div class="wcard-note">' + esc(w.note) + "</div>" : "") +
    (opts.parts ? '<div class="parts-chips">' + opts.parts.map(pp =>
      '<span class="chip"><b>' + esc(pp.h) + "</b> " + esc(pp.r) + "</span>").join("") + "</div>" : "") +
    (say ? '<div class="wcard-actions"><button class="btn ghost small" data-wsay="' + esc(h) + '">' + ic("volume") + " Послушать</button></div>" : "") +
    "</div></div>";
}

/* ============================================================
   9а. ТОНЫ НА СЛУХ: настоящие слова (HSK 1–2)
   ------------------------------------------------------------
   Раньше тон изображал синтезатор (писк) — звучало странно.
   Теперь каждое задание — настоящее слово: браузер произносит
   его китайским голосом (SpeechSynthesis), а кнопка-черепаха
   произносит то же слово медленно. Слог и звук всегда совпадают.
   ============================================================ */
const TONE_WORDS = [
  { h: "妈", syl: "ma", tone: 1, p: "mā",  r: "мама" },
  { h: "他", syl: "ta", tone: 1, p: "tā",  r: "он" },
  { h: "拉", syl: "la", tone: 1, p: "lā",  r: "тянуть" },
  { h: "发", syl: "fa", tone: 1, p: "fā",  r: "отправлять" },
  { h: "八", syl: "ba", tone: 1, p: "bā",  r: "восемь" },
  { h: "书", syl: "shu", tone: 1, p: "shū", r: "книга" },
  { h: "吃", syl: "chi", tone: 1, p: "chī", r: "есть, кушать" },
  { h: "天", syl: "tian", tone: 1, p: "tiān", r: "день, небо" },
  { h: "猫", syl: "mao", tone: 1, p: "māo", r: "кошка" },
  { h: "山", syl: "shan", tone: 1, p: "shān", r: "гора" },
  { h: "三", syl: "san", tone: 1, p: "sān", r: "три" },
  { h: "七", syl: "qi", tone: 1, p: "qī",  r: "семь" },
  { h: "麻", syl: "ma", tone: 2, p: "má",  r: "конопля, кунжут" },
  { h: "马", syl: "ma", tone: 3, p: "mǎ",  r: "лошадь" },
  { h: "骂", syl: "ma", tone: 4, p: "mà",  r: "ругать" },
  { h: "人", syl: "ren", tone: 2, p: "rén", r: "человек" },
  { h: "十", syl: "shi", tone: 2, p: "shí", r: "десять" },
  { h: "来", syl: "lai", tone: 2, p: "lái", r: "приходить" },
  { h: "没", syl: "mei", tone: 2, p: "méi", r: "не иметь, нет" },
  { h: "茶", syl: "cha", tone: 2, p: "chá", r: "чай" },
  { h: "鱼", syl: "yu", tone: 2, p: "yú",  r: "рыба" },
  { h: "年", syl: "nian", tone: 2, p: "nián", r: "год" },
  { h: "回", syl: "hui", tone: 2, p: "huí", r: "возвращаться" },
  { h: "学", syl: "xue", tone: 2, p: "xué", r: "учиться" },
  { h: "直", syl: "zhi", tone: 2, p: "zhí", r: "прямой" },
  { h: "爬", syl: "pa", tone: 2, p: "pá",  r: "ползать, лазить" },
  { h: "我", syl: "wo", tone: 3, p: "wǒ",  r: "я" },
  { h: "你", syl: "ni", tone: 3, p: "nǐ",  r: "ты" },
  { h: "好", syl: "hao", tone: 3, p: "hǎo", r: "хороший, хорошо" },
  { h: "小", syl: "xiao", tone: 3, p: "xiǎo", r: "маленький" },
  { h: "水", syl: "shui", tone: 3, p: "shuǐ", r: "вода" },
  { h: "五", syl: "wu", tone: 3, p: "wǔ",  r: "пять" },
  { h: "九", syl: "jiu", tone: 3, p: "jiǔ", r: "девять" },
  { h: "早", syl: "zao", tone: 3, p: "zǎo", r: "рано, утро" },
  { h: "老", syl: "lao", tone: 3, p: "lǎo", r: "старый" },
  { h: "买", syl: "mai", tone: 3, p: "mǎi", r: "покупать" },
  { h: "冷", syl: "leng", tone: 3, p: "lěng", r: "холодный" },
  { h: "雨", syl: "yu", tone: 3, p: "yǔ",  r: "дождь" },
  { h: "狗", syl: "gou", tone: 3, p: "gǒu", r: "собака" },
  { h: "很", syl: "hen", tone: 3, p: "hěn", r: "очень" },
  { h: "写", syl: "xie", tone: 3, p: "xiě", r: "писать" },
  { h: "米", syl: "mi", tone: 3, p: "mǐ",  r: "рис" },
  { h: "是", syl: "shi", tone: 4, p: "shì", r: "быть, являться" },
  { h: "不", syl: "bu", tone: 4, p: "bù",  r: "не, нет" },
  { h: "二", syl: "er", tone: 4, p: "èr",  r: "два" },
  { h: "四", syl: "si", tone: 4, p: "sì",  r: "четыре" },
  { h: "大", syl: "da", tone: 4, p: "dà",  r: "большой" },
  { h: "下", syl: "xia", tone: 4, p: "xià", r: "вниз, нижний" },
  { h: "去", syl: "qu", tone: 4, p: "qù",  r: "идти, ехать (туда)" },
  { h: "做", syl: "zuo", tone: 4, p: "zuò", r: "делать" },
  { h: "坐", syl: "zuo", tone: 4, p: "zuò", r: "сидеть" },
  { h: "爱", syl: "ai", tone: 4, p: "ài",  r: "любить" },
  { h: "快", syl: "kuai", tone: 4, p: "kuài", r: "быстрый" },
  { h: "慢", syl: "man", tone: 4, p: "màn", r: "медленный" },
  { h: "字", syl: "zi", tone: 4, p: "zì",  r: "иероглиф, слово" },
  { h: "谢", syl: "xie", tone: 4, p: "xiè", r: "благодарить" },
  { h: "对", syl: "dui", tone: 4, p: "duì", r: "правильно, верно" },
  { h: "六", syl: "liu", tone: 4, p: "liù", r: "шесть" },
  { h: "月", syl: "yue", tone: 4, p: "yuè", r: "месяц, луна" },
  { h: "热", syl: "re", tone: 4, p: "rè",  r: "жаркий, горячий" },
  { h: "怕", syl: "pa", tone: 4, p: "pà",  r: "бояться" },
  { h: "卖", syl: "mai", tone: 4, p: "mài", r: "продавать" }
];
/* Слово для тонального задания: тот же слог и тот же тон,
   чтобы надпись и звук всегда совпадали */
function toneWordFor(syl, tone) {
  let w = TONE_WORDS.find(x => x.syl === syl && x.tone === tone);
  if (!w) w = TONE_WORDS.find(x => x.tone === tone);
  return w || TONE_WORDS[0];
}

/* Все иероглифы из материалов курса: слова, фразы, диалоги, задания.
   Любой из них можно тренировать в прописях (данные черт встроены). */
const COURSE_CHARS = (() => {
  const seen = [], has = {};
  const push = ch => {
    if (!ch || has[ch]) return;
    const c = String(ch);
    if (!/[\u4e00-\u9fff]/.test(c)) return;
    if (c.length === 1) { has[c] = 1; seen.push(c); return; }
    c.split("").forEach(x => { if (/[\u4e00-\u9fff]/.test(x) && !has[x]) { has[x] = 1; seen.push(x); } });
  };
  const add = s => { if (s) push(String(s)); };
  eachStep((b, l, st) => {
    if (st.t === "cards" || st.t === "keys") (st.words || st.items || []).forEach(w => { add(w.h); (w.parts || []).forEach(p => add(p.h)); });
    if (st.t === "phrase") st.items.forEach(it => add(it.h));
    if (st.t === "build") st.items.forEach(it => { add(it.a); (it.w || []).forEach(add); });
    if (st.t === "fill") st.items.forEach(it => { add(it.q); add(it.a); (it.opts || []).forEach(o => add(o.t)); });
    if (st.t === "radq") st.items.forEach(it => { add(it.h); (it.parts || []).forEach(p => add(p.h)); });
    if (st.t === "dialog") st.d.turns.forEach(t => { add(t.bot); (t.opts || []).forEach(o => add(o.t)); });
    if (st.t === "speak") st.items.forEach(it => add(it.h));
    if (st.t === "write") (st.chars || []).forEach(add);
    if (st.t === "clf") st.items.forEach(it => { add(it.n); add(it.a); (it.opts || []).forEach(add); });
  });
  CLASSIFIERS.forEach(c => { add(c.n); add(c.a); (c.opts || []).forEach(add); });
  return seen;
})();

/* Данные для модулей практики */
const PRACTICE = {
  build: (() => { const o = []; eachStep((b, l, st) => { if (st.t === "build") st.items.forEach(it => o.push(it)); }); return o; })(),
  fill: (() => { const o = []; eachStep((b, l, st) => { if (st.t === "fill") st.items.forEach(it => o.push(it)); }); return o; })(),
  rad: (() => { const o = []; eachStep((b, l, st) => { if (st.t === "radq") st.items.forEach(it => o.push(it)); }); return o; })(),
  chat: (() => { const o = []; eachStep((b, l, st) => { if (st.t === "dialog") o.push(st.d); }); return o; })(),
  speak: (() => { const o = []; eachStep((b, l, st) => { if (st.t === "speak") st.items.forEach(it => o.push(it)); }); return o; })(),
  write: (() => {
    /* Прописи: иероглифы шагов «Прописи» + ВСЕ иероглифы курса
       (слова, фразы, диалоги, предложения), у которых есть черты */
    const writeChars = new Set();
    eachStep((b, l, st) => { if (st.t === "write") (st.chars || []).forEach(h => writeChars.add(h)); });
    COURSE_CHARS.forEach(ch => writeChars.add(ch));
    const o = [];
    [...writeChars].forEach(h => {
      if (hasStrokeData(h)) o.push({ h: h });
    });
    return o;
  })(),
  tones: TONE_WORDS.map(w => ({ s: w.syl, syl: w.syl, tone: w.tone, h: w.h, p: w.p, r: w.r }))
};
PRACTICE.clf = CLASSIFIERS;

/* ============================================================
   10. РОУТЕР и верхняя панель
   ============================================================ */
function go(path) {
  const target = "#/" + String(path || "").replace(/^\/+/, "");
  if (location.hash === target) render();
  else location.hash = target;
}
window.addEventListener("hashchange", function () { if (typeof render === "function") render(); });

function updateTopbarChips() {
  const el = $("#xpChip");
  if (el) el.innerHTML = ic("star") + " " + S.xp;
  const el2 = $("#streakChip");
  if (el2) el2.innerHTML = ic("flame") + " " + S.streak;
}
function renderTopbar(back, title, sub) {
  const tb = $("#topbar");
  let html = "";
  if (back) html += '<button class="back" id="btnBack" aria-label="Назад">' + ic("back") + "</button>";
  html += '<div class="brand"><div class="logo">中</div><div><b>' + esc(title || "Китайский марафон") + "</b>" +
    (sub ? "<small>" + esc(sub) + "</small>" : "") + "</div></div>";
  if (!back) {
    html += '<button class="chip gold" id="streakChip" title="Огонёк — дни занятий подряд" aria-label="Дни занятий подряд">' + ic("flame") + " " + S.streak + "</button>";
    html += '<button class="chip" id="xpChip" title="Прогресс: уровень и статистика" aria-label="Прогресс">' + ic("star") + " " + S.xp + "</button>";
  }
  html += '<button class="icon-btn" id="btnTheme" aria-label="Тема">' + ic(document.documentElement.getAttribute("data-theme") === "dark" ? "sun" : "moon") + "</button>";
  if (!back) html += '<button class="icon-btn" id="btnSettings" aria-label="Настройки">' + ic("gear") + "</button>";
  tb.innerHTML = html;
  const b = $("#btnBack"); if (b) b.onclick = () => go(backPath());
  const th = $("#btnTheme"); if (th) th.onclick = cycleTheme;
  const st = $("#btnSettings"); if (st) st.onclick = openSettings;
  const sc = $("#streakChip"); if (sc) sc.onclick = () => toast("Огонёк — дни занятий подряд: " + S.streak + ". Занимайся каждый день — огонёк растёт!");
  const xc = $("#xpChip"); if (xc) xc.onclick = () => go("progress");
  updateTopbarChips();
  measureTopbar();
}
function backPath() { return ""; }

/* ============================================================
   10а. БОКОВОЕ МЕНЮ (как в Super Chinese): 3 кнопки сбоку
   ------------------------------------------------------------
   Круглые кнопки справа по центру высоты: Практика · Словарь · Иероглифы.
   Остальное — без меню: настройки живут в шестерёнке шапки,
   прогресс — за нажатием на значок опыта (XP) в шапке,
   назад к карте — кнопка «←» в шапке.
   Во время урока/упражнения меню прячется: интерфейс лёгкий,
   ничего не отвлекает от занятия.
   ============================================================ */
const DOCK_ITEMS = [
  { id: "practice", label: "Практика", icon: "blocks", act: () => go("practice") },
  { id: "vocab", label: "Словарь", icon: "book", act: () => go("vocab") },
  { id: "chars", label: "Иероглифы", icon: "brush", act: () => go("chars") }
];
function renderDock() {
  let nav = $("#dock");
  if (!nav) {
    nav = document.createElement("nav");
    nav.id = "dock";
    nav.className = "dock";
    nav.setAttribute("aria-label", "Быстрое меню");
    document.body.appendChild(nav);
  }
  /* только иконка: подпись убрана (текст был слишком длинным),
     название подсказывает всплывающая строка (title) и озвучка-screenreader */
  nav.innerHTML = DOCK_ITEMS.map(n =>
    '<button data-nav="' + n.id + '" title="' + n.label + '" aria-label="' + n.label + '">' +
    ic(n.icon) + "</button>"
  ).join("");
  $$("#dock [data-nav]").forEach(b => {
    b.onclick = () => { const n = DOCK_ITEMS.find(x => x.id === b.dataset.nav); if (n) n.act(); };
  });
  updateDockState();
}
function updateDockState() {
  const dock = $("#dock");
  if (!dock) return;
  const h = location.hash.replace(/^#\/?/, "");
  /* подсветка активной кнопки */
  let act = "";
  if (h === "practice" || /^m\//.test(h)) act = "practice";
  else if (h === "vocab") act = "vocab";
  else if (h === "chars" || /^w\//.test(h)) act = "chars";
  $$("#dock [data-nav]").forEach(b => b.classList.toggle("active", b.dataset.nav === act));
  /* на экранах урока/упражнения меню прячется — ничего не мешает занятию */
  const focused = /^(b|l|m|w)\//.test(h);
  dock.classList.toggle("hidden", focused);
  document.body.classList.toggle("with-dock", !focused);
}
/* пересчёт высоты шапки (используется CSS-переменная --tbH) */
function measureTopbar() {
  const tb = $("#topbar");
  if (tb) document.documentElement.style.setProperty("--tbH", tb.offsetHeight + "px");
}
window.addEventListener("resize", measureTopbar);
