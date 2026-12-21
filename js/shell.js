/* ============================================================
   19. ГЛАВНЫЙ ЭКРАН: карта-путь на фоне гор
   ============================================================ */
function renderHome() {
  showScenery(true);
  renderScenery();
  renderTopbar(false, "Марафон", "китайский · HSK 1–2");
  const lvl = levelOf(S.xp);
  const inLvl = S.xp % 100;
  /* Блоки чередуются слева-направо, между ними — S-образная грунтовая дорога.
     Размах подстраивается под ширину экрана: подписи не выходят за край. */
  /* на узких экранах справа живёт боковое меню (3 крупные кнопки) — не даём узлам
     и подписям заезжать под него */
  const dockReserve = (document.body.classList.contains("with-dock") && window.innerWidth <= 900) ? 104 : 0;
  const W0 = Math.max(300, Math.min(560, Math.max(300, (($("#view").clientWidth || 360) - 32)) ) - dockReserve);
  const A = Math.max(24, Math.min(96, Math.round(W0 / 2 - 122)));
  const SPACING = 300, TOP = 26; // большой шаг тропы: узел + подпись + много воздуха
  const xsOf = i => (i % 2 === 0 ? -A : A); // чередование слева-направо
  const nodes = [];
  BLOCKS.forEach((b, i) => nodes.push({ b: b, i: i }));
  const nAll = nodes.length;
  const mapH = TOP + 112 + nAll * SPACING + 130; // хвост после кубка

  /* Позиции узлов */
  const pos = i => ({ x: xsOf(i), y: TOP + 112 + i * SPACING });
  const trophyP = { y: TOP + 112 + nAll * SPACING };

  let html = '<section class="card hero fade-up" style="margin-top:4px">' +
    '<h1>Привет! 加油！</h1><p>Путь по темам: Знакомство → Завод и офис → дни марафона. Все темы открыты — заходи в любую и учись в своём порядке.</p>' +
    '<div class="lvl-row"><div class="lvl-badge">' + lvl + "<small>УР.</small></div>" +
    '<div class="lvl-info"><small>Опыт: ' + S.xp + " XP · до уровня " + (lvl + 1) + " осталось " + (100 - inLvl) + " XP · курс: " + coursePct() + "%</small>" +
    '<div class="bar"><i style="width:' + inLvl + '%"></i></div></div></div></section>';

  html += '<div class="map" id="mapWrap" style="height:' + mapH + 'px">' +
    '<svg class="map-svg" id="mapTrack" style="height:' + mapH + 'px"></svg>';

  /* Узлы тем */
  let currentSet = false;
  nodes.forEach(nd => {
    const p = pos(nd.i);
    const rec = blockPct(nd.b);
    const unlocked = blockUnlocked(nd.i);
    const done = rec >= 100;
    const state = done ? "done" : (unlocked && !currentSet ? "cur" : "open");
    if (state === "cur") currentSet = true;
    const ring = rec > 0 && !done ?
      '<svg class="node-ring" viewBox="0 0 134 134"><circle class="bgc" cx="67" cy="67" r="62"/>' +
      '<circle class="fg" cx="67" cy="67" r="62" stroke-dasharray="' + (389.6 * rec / 100).toFixed(1) + ' 389.6"/></svg>' : "";
    const zhSize = nd.b.zh.length >= 4 ? 19 : 26; // длинные названия не ломаются в круге
    html += '<div class="map-node" style="left:calc(50% + ' + p.x + 'px);top:' + (p.y - 56) + 'px">' +
      '<button class="node-btn ' + state + '" data-b="' + nd.b.id + '" aria-label="' + esc(nd.b.title) + '">' + ring +
      '<span class="zh" style="font-size:' + zhSize + 'px">' + esc(nd.b.zh) + "</span>" +
      '<span class="node-badge">' + (done ? ic("check") : ic("play")) + "</span></button>" +
      '<div class="node-label">' + esc(nd.b.title) + "<small>" + nd.b.lessons.length + " урока · " + rec + "%</small></div></div>";
  });
  /* Кубок в конце пути */
  const allDone = coursePct() >= 100;
  html += '<div class="map-node small" style="left:calc(50% + ' + xsOf(nAll) + 'px);top:' + (trophyP.y - 40) + 'px">' +
    '<button class="node-btn ' + (allDone ? "done" : "locked") + '" id="trophyNode" style="pointer-events:none">' +
    '<span class="zh" style="color:' + (allDone ? "#fff" : "var(--warn)") + '">' + ic("trophy") + "</span></button>" +
    '<div class="node-label"><small>' + (allDone ? "Марафон пройден!" : "Финиш") + "</small></div></div>";
  html += "</div>";

  const view = $("#view");
  view.innerHTML = html;
  /* Дорога: гладкие S-кривые Безье между узлами, цельное полотно без пунктира.
     Три слоя: тёмная кромка снизу → основное полотно → светлая полоса сверху. */
  (function drawTrack() {
    const wrap = $("#mapWrap", view);
    const svgEl = $("#mapTrack", view);
    const W = Math.max(300, wrap.clientWidth || 360);
    const CX = W / 2;
    const pts = [];
    for (let i = 0; i < nAll; i++) pts.push({ x: CX + xsOf(i), y: pos(i).y });
    pts.push({ x: CX + xsOf(nAll), y: trophyP.y });
    let d = "";
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b2 = pts[i + 1];
      const dy = b2.y - a.y;
      if (i === 0) d += "M" + a.x.toFixed(1) + "," + a.y.toFixed(1);
      d += " C" + a.x.toFixed(1) + "," + (a.y + dy * 0.42).toFixed(1) +
        " " + b2.x.toFixed(1) + "," + (b2.y - dy * 0.42).toFixed(1) +
        " " + b2.x.toFixed(1) + "," + b2.y.toFixed(1);
    }
    svgEl.setAttribute("viewBox", "0 0 " + W + " " + mapH);
    svgEl.setAttribute("preserveAspectRatio", "none");
    svgEl.innerHTML =
      '<path class="track-road-edge" d="' + d + '"/>' +
      '<path class="track-road-main" d="' + d + '"/>' +
      '<path class="track-road-top" d="' + d + '"/>';
  })();
  $$(".node-btn[data-b]", view).forEach(btn => {
    btn.onclick = () => go("b/" + btn.dataset.b);
  });
}

/* ============================================================
   20а. БИБЛИОТЕКА ИЕРОГЛИФОВ: любой знак на написание
   ------------------------------------------------------------
   Писать можно ВСЕ иероглифы курса — из слов, фраз, диалогов
   и предложений (COURSE_CHARS). Черты для них встроены офлайн.
   Любой другой знак — через поле ввода: при интернете черты
   загрузятся и сохранятся в кэш браузера.
   ============================================================ */
function strokeWord(n) {
  const d = n % 10, d10 = n % 100;
  if (d10 >= 11 && d10 <= 14) return n + " черт";
  if (d === 1) return n + " черта";
  if (d >= 2 && d <= 4) return n + " черты";
  return n + " черт";
}
function fetchCharData(ch) {
  if (hasStrokeData(ch)) { go("w/" + ch); return; }
  toast("Загружаю черты «" + ch + "»…");
  fetch("https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/" + encodeURIComponent(ch) + ".json")
    .then(r => { if (!r.ok) throw new Error("http"); return r.json(); })
    .then(d => {
      if (!d || !d.strokes || !d.medians) throw new Error("data");
      hzCachePut(ch, d);
      go("w/" + ch);
    })
    .catch(() => toast("Нужен интернет, чтобы загрузить этот иероглиф — или выбери знак из курса"));
}
function renderCharLibrary() {
  showScenery(false);
  renderTopbar(true, "Иероглифы", "написание: весь курс + любой знак");
  $("#btnBack").onclick = () => go("practice");
  const view = $("#view");
  view.innerHTML =
    '<div class="card fade-up" style="padding:18px 16px">' +
    "<h3 style=\"margin:0 0 6px\">Написание иероглифов</h3>" +
    '<p style="color:var(--muted);font-size:14.5px;line-height:1.5;margin:0">Пиши любой иероглиф из курса — слова, фразы, диалоги и предложения (это ' + COURSE_CHARS.length + ' знаков, черты для всех встроены). Серый силуэт, номер и стрелка на каждой черте, проверка порядка. Другой иероглиф можно ввести в поле ниже — при интернете его черты загрузятся и сохранятся для офлайна.</p>' +
    '<div class="search-box" style="margin-top:14px"><input id="chInput" placeholder="Введи иероглиф, напр. 爱" autocomplete="off"></div>' +
    '<div class="voc-group" style="margin-top:16px">Из уроков и диалогов</div>' +
    '<div class="ch-grid" id="chGrid"></div>' +
    '<div class="voc-group" style="margin-top:16px">Загруженные из сети</div>' +
    '<div class="ch-grid" id="chGridCached"></div></div>';
  const grid = $("#chGrid", view), gridCached = $("#chGridCached", view);
  /* все иероглифы курса по порядку появления в материалах */
  let html = "";
  COURSE_CHARS.forEach(ch => {
    const m = CHARS_META[ch] || {};
    const ok = hasStrokeData(ch);
    html += '<button class="ch-chip ' + (ok ? "" : "need-net") + '" data-ch="' + ch + '">' + ch +
      '<small>' + (ok ? strokeWord(strokeCount(ch)) : "нужен интернет") + "</small></button>";
  });
  grid.innerHTML = html;
  const cached = hzCacheAll();
  let chHtml = "";
  Object.keys(cached).forEach(ch => {
    if (COURSE_CHARS.indexOf(ch) >= 0) return;
    chHtml += '<button class="ch-chip cached" data-ch="' + ch + '">' + ch + "<small>загружен</small></button>";
  });
  gridCached.innerHTML = chHtml || '<p class="foot-note" style="grid-column:1/-1">Пока ничего не загружено: введи свой иероглиф в поле выше</p>';
  $$(".ch-chip", view).forEach(b => b.onclick = () => fetchCharData(b.dataset.ch));
  const input = $("#chInput", view);
  input.oninput = () => {
    const mm = String(input.value || "").match(/[\u4e00-\u9fff]/);
    if (!mm) return;
    fetchCharData(mm[0]);
  };
}
function renderCharWrite(ch) {
  showScenery(false);
  const m = CHARS_META[ch] || {};
  renderTopbar(true, "Прописи: " + ch, (m.p || "") + (m.r ? " · " + m.r : ""));
  $("#btnBack").onclick = () => go("chars");
  const view = $("#view");
  const keys = COURSE_CHARS.filter(c => hasStrokeData(c));
  const idx = keys.indexOf(ch);
  view.innerHTML =
    '<div class="card fade-up" style="padding:16px"><div id="wrHost"></div>' +
    '<div class="ch-navrow" id="chNav"></div>' +
    '<div class="ex-actions" style="margin-top:14px">' +
    '<button class="btn ghost" id="cwAgain">' + ic("refresh") + " Ещё раз</button>" +
    '<button class="btn primary" id="cwLib">' + ic("book") + " Другой иероглиф</button></div></div>";
  const runEngine = () => renderWriteEngine($("#wrHost", view), ch, m, () => {});
  runEngine();
  $("#cwAgain", view).onclick = runEngine;
  $("#cwLib", view).onclick = () => go("chars");
  let nav = "";
  if (idx > 0) nav += '<button class="ch-nav" data-ch="' + keys[idx - 1] + '">← ' + keys[idx - 1] + "</button>";
  if (idx >= 0 && idx < keys.length - 1) nav += '<button class="ch-nav" data-ch="' + keys[idx + 1] + '">' + keys[idx + 1] + " →</button>";
  $("#chNav", view).innerHTML = nav;
  $$("#chNav .ch-nav", view).forEach(b => b.onclick = () => go("w/" + b.dataset.ch));
  window.scrollTo({ top: 0 });
}

/* ============================================================
   20. СЛОВАРЬ
   ============================================================ */
let vocQuery = "";
function renderVocab() {
  showScenery(false);
  renderTopbar(true, "Словарь марафона", VOCAB.length + " карточек · HSK 1–2");
  $("#btnBack").onclick = () => go("");
  const view = $("#view");
  view.innerHTML =
    '<div class="search-box"><input id="vocSearch" placeholder="Поиск: 你 / nǐ / перевод…" value="' + esc(vocQuery) + '" autocomplete="off"></div>' +
    '<div id="vocList"></div>';
  const draw = () => {
    const q = vocQuery.toLowerCase().trim();
    const list = VOCAB.filter(v =>
      !q || v.h.toLowerCase().includes(q) || v.p.toLowerCase().includes(q) || v.r.toLowerCase().includes(q) || (v.kg || "").replace(/\s+/g, "").includes(q.replace(/\s+/g, ""))
    );
    const byB = {};
    list.forEach(v => { (byB[v.bt] = byB[v.bt] || []).push(v); });
    let html = "";
    Object.keys(byB).forEach(bt => {
      html += '<div class="voc-group">' + esc(bt) + "</div>";
      byB[bt].forEach(v => {
        html += '<div class="voc-row"><div class="v-h">' +
          (v.kg && kgOn() ? '<span class="v-kg">' + esc(v.kg) + "</span>" : "") +
          esc(v.h) + "</div>" +
          '<div class="v-mid"><div class="v-p">' + esc(v.p) + "</div>" +
          '<div class="v-r">' + esc(v.r) + "</div></div>" +
          '<button class="say" data-say="' + esc(v.h) + '" aria-label="Прослушать">' + ic("volume") + "</button></div>";
      });
    });
    if (!list.length) html += '<p class="foot-note">Ничего не найдено</p>';
    $("#vocList", view).innerHTML = html;
    $$("#vocList [data-say]", view).forEach(b => b.onclick = () => speak(b.dataset.say));
  };
  draw();
  $("#vocSearch", view).oninput = e => { vocQuery = e.target.value; draw(); };
}

/* ============================================================
   20б. ПРОГРЕСС: уровень, огонёк, статистика, темы
   ============================================================ */
function renderProgress() {
  showScenery(false);
  renderTopbar(true, "Прогресс", "уровень, огонёк и статистика");
  $("#btnBack").onclick = () => go("");
  const lvl = levelOf(S.xp);
  const inLvl = S.xp % 100;
  const allLessons = BLOCKS.reduce((n, b) => n + b.lessons.length, 0);
  const doneLessons = BLOCKS.reduce((n, b) => n + b.lessons.filter(l => lessonRec(l.id).done).length, 0);
  const starsSum = BLOCKS.reduce((n, b) => n + b.lessons.reduce((m, l) => m + (lessonRec(l.id).stars || 0), 0), 0);
  let att = 0, cor = 0;
  Object.keys(S.items).forEach(k => { att += S.items[k].a; cor += S.items[k].c; });
  const acc = att ? Math.round(cor / att * 100) : 0;
  const cell = (v, t) => '<div class="stat-cell"><b>' + v + "</b><small>" + t + "</small></div>";
  let html = '<section class="card hero fade-up" style="margin-top:4px"><h1>Твой прогресс 加油！</h1>' +
    "<p>Курс пройден на <b>" + coursePct() + "%</b>. Смотри, что уже выучено, а что стоит повторить.</p>" +
    '<div class="lvl-row"><div class="lvl-badge">' + lvl + "<small>УР.</small></div>" +
    '<div class="lvl-info"><small>Опыт: ' + S.xp + " XP · до уровня " + (lvl + 1) + " осталось " + (100 - inLvl) + " XP</small>" +
    '<div class="bar"><i style="width:' + inLvl + '%"></i></div></div></div></section>';
  html += '<div class="stat-grid" style="margin-top:14px">' +
    cell(S.streak, "Дней подряд") + cell(S.xp + " XP", "Всего опыта") +
    cell(doneLessons + " из " + allLessons, "Уроков пройдено") + cell(acc + "%", "Точность ответов") +
    cell(starsSum + " / " + allLessons * 3, "Звёзд собрано") + cell(VOCAB.length, "Слов в словаре") +
    "</div>";
  html += '<div class="card" style="margin-top:14px"><h3 style="margin:0 0 4px">Темы курса</h3>';
  BLOCKS.forEach(b => {
    const pct = blockPct(b);
    html += '<div class="prog-row"><div class="prog-head"><b>' + esc(b.title) + "</b><small>" + pct + "%</small></div>" +
      '<div class="bar"><i style="width:' + pct + '%"></i></div></div>';
  });
  html += "</div>";
  html += '<button class="btn ghost" style="width:100%;margin-top:14px" id="pgMap">' + ic("map") + " Вернуться к карте</button>";
  const view = $("#view");
  view.innerHTML = html;
  $("#pgMap", view).onclick = () => go("");
}

/* ============================================================
   21. НАСТРОЙКИ + инструкция + «Копировать весь код»
   ============================================================ */
function copyCode() {
  let html = "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
  const done = () => toast("Код скопирован! Вставь его в Блокнот и сохрани как .html (UTF-8)");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(html).then(done).catch(() => copyFallback(html, done));
  } else copyFallback(html, done);
}
function copyFallback(text, done) {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus(); ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    if (ok) done(); else toast("Не удалось скопировать автоматически — открой файл и скопируй код вручную");
  } catch (e) {
    toast("Не удалось скопировать автоматически — открой файл и скопируй код вручную");
  }
}
function closeSettings() { $("#modalRoot").innerHTML = ""; }

function openSettings() {
  const themeBtn = (id, label) =>
    '<button class="' + (S.theme === id ? "active" : "") + '" data-th="' + id + '">' + label + "</button>";
  const zoomBtn = (v, label) =>
    '<button class="' + (S.zoom === v ? "active" : "") + '" data-zoom="' + v + '">' + label + "</button>";
  const bgBtn = (id, label) =>
    '<button class="' + (S.mapBg === id ? "active" : "") + '" data-bg="' + id + '">' + label + "</button>";
  const kgBtn = (id, label) =>
    '<button class="' + (S.kg === id ? "active" : "") + '" data-kg-mode="' + id + '">' + label + "</button>";
  const swatches = INK_PRESETS.map(p =>
    '<button class="swatch ' + (S.ink === p.id ? "active" : "") + '" data-ink="' + p.id + '" title="' + p.label + '" style="background:' + (p.color || "linear-gradient(135deg,#1b2130,#eceef4)") + '"></button>').join("");
  $("#modalRoot").innerHTML =
    '<div class="modal-overlay" id="setOverlay"><div class="modal modal-wrap">' +
    '<h2>Настройки</h2>' +
    '<div class="set-row"><div class="s-info"><b>Тема оформления</b><small>светлая, тёмная или как в системе</small></div>' +
    '<div class="seg" id="setTheme">' + themeBtn("auto", "Авто") + themeBtn("light", "Светлая") + themeBtn("dark", "Тёмная") + "</div></div>" +
    '<div class="set-row"><div class="s-info"><b>Фон карты</b><small>горный пейзаж на главном экране</small></div>' +
    '<div class="seg" id="setBg">' + bgBtn("day", "День") + bgBtn("dawn", "Рассвет") + bgBtn("dusk", "Закат") + bgBtn("night", "Ночь") + "</div></div>" +
    '<div class="set-row"><div class="s-info"><b>Размер текста</b><small>увеличение интерфейса</small></div>' +
    '<div class="seg" id="setZoom">' + zoomBtn(0.9, "A-") + zoomBtn(1, "A") + zoomBtn(1.15, "A+") + zoomBtn(1.3, "A++") + "</div></div>" +
    '<div class="set-row"><div class="s-info"><b>Цвет письма</b><small>цвет основного текста (в тёмной теме лучше «Авто»)</small></div>' +
    '<div class="swatches" id="setInk">' + swatches + "</div></div>" +
    '<div class="set-row"><div class="s-info"><b>Хангыль</b><small>≈ приближённая подсказка: цифра у слога — тон (0 — нейтральный), точное звучание — пиньинь</small></div>' +
    '<div class="seg" id="setKg">' + kgBtn("always", "Всегда") + kgBtn("tap", "По кнопке") + kgBtn("off", "Скрыть") + "</div></div>" +
    '<div class="set-row"><div class="s-info"><b>Автоозвучка диалогов</b><small>реплики носителя произносятся сами</small></div>' +
    '<button class="switch ' + (S.autoSpeak ? "on" : "") + '" id="setSpeak" aria-label="Автоозвучка"></button></div>' +
    '<div class="set-row"><div class="s-info"><b>Скорость озвучки</b><small>медленнее — легче повторять</small></div>' +
    '<select class="mini" id="setRate"><option value="0.7">медленно</option><option value="0.9">обычно</option><option value="1.1">быстро</option></select></div>' +
    '<div class="set-row"><div class="s-info"><b>Голос озвучки</b><small>китайские голоса этого браузера; «Авто» — лучший по умолчанию</small></div>' +
    '<select class="mini" id="setVoice" style="max-width:52%"></select></div>' +
    '<div class="set-row"><div class="s-info"><b>Проверить микрофон</b><small>доступ, запись 3 секунды и высота голоса</small></div>' +
    '<button class="btn soft small" id="setMic">' + ic("mic") + " Проверить</button></div>" +
    '<div class="set-row"><div class="s-info"><b>Инструкция</b><small>как сохранить, запускать и менять материал</small></div>' +
    '<button class="btn soft small" id="setHelp">' + ic("info") + " Открыть</button></div>" +
    '<div class="set-row"><div class="s-info"><b>Копировать весь код</b><small>весь HTML/CSS/JS в буфер обмена</small></div>' +
    '<button class="btn soft small" id="setCopy">' + ic("copy") + " Копировать</button></div>" +
    '<div class="set-row"><div class="s-info"><b>Сбросить прогресс</b><small>удалит XP, уроки и статистику из этого браузера</small></div>' +
    '<button class="btn ghost small" id="setReset">' + ic("trash") + " Сбросить</button></div>" +
    '<div class="set-row"><div class="s-info"><b>О приложении</b><small>Курс — объект BLOCKS, черты — STROKE_DATA (контуры + медианы). ' +
    'Прогресс и загруженные иероглифы — в localStorage.</small></div></div>' +
    '<div class="set-row" style="justify-content:center"><button class="btn primary" id="setClose">' + ic("check") + " Готово</button></div>" +
    "</div></div>";
  $("#setOverlay").onclick = e => { if (e.target.id === "setOverlay") closeSettings(); };
  $("#setClose").onclick = closeSettings;
  $$("#setTheme [data-th]").forEach(b => b.onclick = () => {
    S.theme = b.dataset.th; saveState(); applyTheme();
    $$("#setTheme [data-th]").forEach(x => x.classList.toggle("active", x.dataset.th === S.theme));
  });
  $$("#setBg [data-bg]").forEach(b => b.onclick = () => {
    S.mapBg = b.dataset.bg; saveState(); renderScenery();
    $$("#setBg [data-bg]").forEach(x => x.classList.toggle("active", x.dataset.bg === S.mapBg));
  });
  $$("#setZoom [data-zoom]").forEach(b => b.onclick = () => {
    S.zoom = parseFloat(b.dataset.zoom); saveState(); applyZoom();
    $$("#setZoom [data-zoom]").forEach(x => x.classList.toggle("active", parseFloat(x.dataset.zoom) === S.zoom));
  });
  $$("#setInk [data-ink]").forEach(b => b.onclick = () => {
    S.ink = b.dataset.ink; saveState(); applyInk();
    $$("#setInk [data-ink]").forEach(x => x.classList.toggle("active", x.dataset.ink === S.ink));
  });
  $$("#setKg [data-kg-mode]").forEach(b => b.onclick = () => {
    S.kg = b.dataset.kgMode; saveState();
    $$("#setKg [data-kg-mode]").forEach(x => x.classList.toggle("active", x.dataset.kgMode === S.kg));
    toast("Хангыль: " + b.textContent.toLowerCase() + " — применяется к новым экранам");
  });
  $("#setSpeak").onclick = e => {
    S.autoSpeak = !S.autoSpeak;
    e.currentTarget.classList.toggle("on", S.autoSpeak);
    saveState();
  };
  const rate = $("#setRate");
  rate.value = String(S.ttsRate);
  rate.onchange = () => { S.ttsRate = parseFloat(rate.value) || 0.9; saveState(); };
  /* список китайских голосов: Авто + все найденные в браузере */
  const voiceSel = $("#setVoice");
  if (canSpeak()) {
    if (!zhVoices.length) pickVoice();
    const opts = ['<option value="">Авто — лучший голос</option>'];
    zhVoices.forEach(v => {
      const cn = /zh-cn|zh-sg|^zh$/i.test(String(v.lang).toLowerCase().replace("_", "-"));
      opts.push('<option value="' + esc(v.name) + '">' + esc(v.name) + " · " + esc(v.lang) + (cn ? "" : " (не CN)") + "</option>");
    });
    voiceSel.innerHTML = opts.join("");
    if (!zhVoices.length) voiceSel.innerHTML =
      '<option value="">Голосов не нашлось</option>';
    voiceSel.value = S.ttsVoice || "";
    voiceSel.onchange = () => {
      S.ttsVoice = voiceSel.value;
      saveState();
      pickVoice();
      speak("你好！很高兴认识你！", null);   // пробуем выбранный голос
    };
  } else {
    voiceSel.innerHTML = '<option value="">Нет поддержки озвучки</option>';
  }
  $("#setCopy").onclick = copyCode;
  $("#setHelp").onclick = openHelp;
  $("#setMic").onclick = openMicDiagnostics;
  $("#setReset").onclick = () => {
    if (confirm("Точно сбросить весь прогресс?")) {
      try { localStorage.removeItem(LS_KEY); } catch (e) {}
      S = loadState();
      applyTheme(); applyZoom(); applyInk(); closeSettings(); go("");
      toast("Прогресс сброшен");
    }
  };
}

function openHelp() {
  $("#modalRoot").insertAdjacentHTML("beforeend",
    '<div class="modal-overlay" id="helpOverlay"><div class="modal modal-wrap">' +
    '<h2>Инструкция</h2>' +
    '<div class="fact-card" style="padding:6px 2px">' +
    "<h3>Как пользоваться</h3>" +
    "<p>1. Сохраните этот файл на телефон или компьютер как <b>марафон.html</b> (кодировка UTF-8).</p>" +
    "<p>2. Откройте файл в браузере — лучше всего Chrome, Edge или Safari. Интернет не нужен (кроме распознавания речи).</p>" +
    "<p>2а. Микрофон («Произнеси вслух», «Тон-тренажёр») работает по ссылке https://… или на localhost. Локальный файл (file://) доступ к микрофону не даёт — откройте игру по ссылке. Если игра не слышит вас: Настройки → «Проверить микрофон» — там пошаговая диагностика.</p>" +
    "<p>3. На карте выбирайте любую тему — все темы открыты сразу, порядок прохождения свободный. Внутри темы — уроки, внутри урока — шаги: слова → ключи → фразы → диалог → упражнения → прописи → тест.</p>" +
    "<p>3а. Раздел «Иероглифы» (на главном экране): пропиши любой иероглиф курса или введи свой — при интернете его черты загрузятся и сохранятся в кэш браузера.</p>" +
    "<h3>Прописи</h3>" +
    "<p>Иероглиф пишется по чертам: обведите рыжую подсказку в направлении точки с номером. Правильная черта закрепляется, неправильная — стирается с подсказкой. Кнопка «Показать черту» повторяет анимацию.</p>" +
    "<h3>Как заменить материал</h3>" +
    "<p>Все темы, уроки и слова — в объекте <b>BLOCKS</b> (js/data.js). Настоящие контуры черт — в <b>STROKE_DATA</b> (js/strokes-data.js: strokes — пути черт, medians — осевые линии, сетка 0–1024, ось Y вверх). Пиньинь/хангыль/смысл иероглифов — <b>CHARS_META</b>, хангыль слов — поле kg, перевод — поле r, пиньинь — поле p.</p>" +
    "<h3>Хангыль</h3>" +
    "<p>Хангыль — приближённая запись китайского звучания корейскими буквами, как в корейских учебниках. В настройках можно показывать его всегда, по кнопке или скрыть.</p>" +
    "</div>" +
    '<div class="set-row" style="justify-content:center"><button class="btn primary" id="helpClose">Понятно</button></div>' +
    "</div></div>");
  $("#helpOverlay").onclick = e => { if (e.target.id === "helpOverlay") $("#helpOverlay").remove(); };
  $("#helpClose").onclick = () => $("#helpOverlay").remove();
}

/* ============================================================
   22. РОУТЕР И ИНИЦИАЛИЗАЦИЯ
   ============================================================ */
function render() {
  updateDockState();
  let h = location.hash.replace(/^#\/?/, "");
  try { h = decodeURIComponent(h); } catch (e) { /* hash без кодирования */ }
  if (!h) { LP = null; renderHome(); return; }
  if (h === "vocab") { renderVocab(); return; }
  if (h === "practice") { renderPracticeHub(); return; }
  if (h === "chars") { renderCharLibrary(); return; }
  if (h === "progress") { renderProgress(); return; }
  let m = h.match(/^b\/([a-z0-9]+)$/);
  if (m) { renderBlockView(m[1]); return; }
  m = h.match(/^l\/([a-z0-9]+)$/);
  if (m) {
    const lessonId = m[1];
    for (const b of BLOCKS) {
      const les = b.lessons.find(l => l.id === lessonId);
      if (les) { renderLessonView(b.id, lessonId); return; }
    }
    go(""); return;
  }
  m = h.match(/^m\/([a-z]+)$/);
  if (m) { renderPracticeView(m[1]); return; }
  m = h.match(/^w\/(.+)$/);
  if (m) { renderCharWrite(m[1]); return; }
  go("");
}
function init() {
  applyTheme();
  applyZoom();
  applyInk();
  touchStreak();
  renderDock();
  measureTopbar();
  window.addEventListener("hashchange", render);
  render();
  /* поворот телефона / смена размера окна: карта пересчитывается,
     чтобы дорога и узлы всегда совпадали */
  let rszTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(rszTimer);
    rszTimer = setTimeout(() => {
      if (!location.hash.replace(/^#\/?/, "")) renderHome();
      measureTopbar();
    }, 220);
  });
  if (!srSupported()) {
    setTimeout(() => toast("Распознавание речи лучше всего работает в Chrome / Edge"), 1200);
  }
}
init();
