/* ============================================================
   19. ГЛАВНЫЙ ЭКРАН: карта-постер из макета PSD (9 уровней)
   ------------------------------------------------------------
   Арт-карта рисована в макете пользователя: пейзаж с горами,
   террасами и рекой, зигзаг-дорога, все иконки тем с подписями.
   Поверх картинки — прозрачные кнопки-хотспоты точно на узлах:
   8 тем курса + Практика/Словарь/Иероглифы + Финальный Кубок.
   Текущий уровень подсвечивается кольцом прогресса,
   завершённые — зелёной галочкой.
   ============================================================ */
/* Центры узлов измерены по макету 416×3008 (топ-пилюля 61px и
   нижний бар срезаны). cy здесь — координата ПОСТЕРА. */
const MAP_NODES = [
  /* узел b1: центр и радиус измерены по новому PSD («Иконка Уровень 1 Знакомства»):
     иконка стала меньше и сдвинулась вниз, кольцо прогресса теперь по её краю */
  { id: "b1",       label: "Знакомства",                     cx: 191, cy: 277,  r: 61 },
  { id: "practice", label: "Практика",       nav: "practice", cx: 347.5, cy: 90,   r: 48 },
  { id: "vocab",    label: "Словарь",        nav: "vocab",    cx: 347.5, cy: 220,  r: 48 },
  { id: "chars",    label: "Иероглифы",      nav: "chars",    cx: 347.5, cy: 346,  r: 46 },
  { id: "b2",       label: "Помогаю по работе: завод и офис", cx: 106.5, cy: 602,  r: 64 },
  { id: "b3",       label: "1 день марафона",                 cx: 224.5, cy: 827,  r: 64 },
  { id: "b4",       label: "2 день марафона",                 cx: 128.5, cy: 1118, r: 64 },
  { id: "b5",       label: "3 день марафона",                 cx: 330,   cy: 1353, r: 64 },
  { id: "b6",       label: "Погружение",                      cx: 218.5, cy: 1591, r: 64 },
  /* центры измерены по слоям нового макета: круги иконок 250–266px (2×) */
  { id: "b7",       label: "Живой китайский",                 cx: 135.5, cy: 1811, r: 64 },
  { id: "b8",       label: "Новогодний Китай",                cx: 299.5, cy: 2037, r: 64 },
  { id: "cup",      label: "Финальный Кубок",  cup: true,    cx: 224.5, cy: 2367, r: 86 }
];
const POSTER_W = 416, POSTER_H = 2779;
function renderHome() {
  showScenery(false);                       // фон — сам постер, пейзаж подтем не нужен
  renderTopbar(false, "", "");
  const view = $("#view");
  view.classList.add("home-view");
  const curId = curBlockId();
  let hs = "";
  MAP_NODES.forEach(n => {
    const left = ((n.cx - n.r) / POSTER_W * 100).toFixed(2);
    const top = ((n.cy - n.r) / POSTER_H * 100).toFixed(2);
    const w = (n.r * 2 / POSTER_W * 100).toFixed(2);
    const h = (n.r * 2 / POSTER_H * 100).toFixed(2);
    const target = n.cup ? "#cup" : (n.nav ? "nav/" + n.nav : "b/" + n.id);
    let cls = "hs";
    let extra = "";
    let tip = n.label;
    if (n.cup) {
      const pct = coursePct();
      extra = '<span class="hs-cup">' + ic("trophy") + "</span>";
      tip += pct >= 100 ? " — марафон пройден!" : " — пройди все " + BLOCKS.length + " тем (" + pct + "%)";
    } else if (n.nav) {
      tip += " — откроется раздел";
    } else {
      const b = BLOCKS.find(x => x.id === n.id);
      const rec = b ? blockPct(b) : 0;
      const done = rec >= 100;
      const isCur = n.id === curId;
      if (done) { cls += " hs-done-n"; extra = '<span class="hs-badge">' + ic("check") + "</span>"; }
      if (rec > 0 && !done || isCur) {
        /* кольцо прогресса: зелёное, плавное, без мигания */
        const C = 2 * Math.PI * 55;
        const dash = (C * rec / 100).toFixed(1);
        extra += '<svg class="hs-ring' + (isCur ? " cur" : "") + '" viewBox="0 0 120 120" aria-hidden="true">' +
          '<circle class="rbg" cx="60" cy="60" r="55"/>' +
          '<circle class="rfg" cx="60" cy="60" r="55" style="stroke-dasharray:' + dash + " " + C.toFixed(1) + '"/></svg>';
      }
      tip += " — " + b.lessons.length + " " + (b.lessons.length % 10 === 1 && b.lessons.length !== 11 ? "урок" : "уроков") + " · " + rec + "% · " + blockScore(b) + "/50 баллов";
    }
    hs += '<button class="' + cls + '" data-go="' + target + '" aria-label="' + esc(tip) + '" title="' + esc(tip) + '" ' +
      'style="left:' + left + "%;top:" + top + "%;width:" + w + "%;height:" + h + '%">' + extra + "</button>";
  });
  view.innerHTML =
    '<div class="map-poster fade-up" id="mapPoster">' +
    '<img class="map-img" src="img/map/map.jpg" alt="Карта марафона: путь по темам от «Знакомства» через «Новогодний Китай» до «Живого китайского» и Финального Кубка" draggable="false">' +
    hs +
    "</div>";
  $$(".hs[data-go]", view).forEach(btn => {
    btn.onclick = () => {
      const t = btn.dataset.go;
      if (t === "#cup") {
        const pct = coursePct();
        toast(pct >= 100 ? "Финальный Кубок твой! Марафон пройден на 100%" :
          "Финальный Кубок — пройди все " + BLOCKS.length + " тем. Пока " + pct + "% · " + doneBlocksCount() + " из " + BLOCKS.length);
        return;
      }
      if (t.indexOf("nav/") === 0) { go(t.slice(4)); return; }
      /* выбранный уровень — для алмаза и панели «0/50 баллов» */
      S.curBlock = t.slice(2);
      saveState();
      updateTopbarChips();
      go(t);
    };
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
          '<div class="v-acts">' + copyBtnHtml(v.r || v.h) + favBtnHtml(v.h, { p: v.p, kg: v.kg, r: v.r, bt: v.bt }) +
          '<button class="say" data-say="' + esc(v.h) + '" aria-label="Прослушать">' + ic("volume") + "</button></div></div>";
      });
    });
    if (!list.length) html += '<p class="foot-note">Ничего не найдено</p>';
    $("#vocList", view).innerHTML = html;
    $$("#vocList [data-say]", view).forEach(b => b.onclick = () => speak(b.dataset.say));
    bindFav($("#vocList", view));
  };
  draw();
  bindCopy($("#vocList", view));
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
    cell(fmtTime(totalTimeSec()), "Время в марафоне") + cell(favCount() + " ★", "Закреплено в «Поиске»") +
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
   21а. ПОИСК И ЗАКРЕПЛЕНИЕ ★
   ------------------------------------------------------------
   Собирает всё, что отмечено звёздочкой во всех 7 уровнях.
   Поле поиска ищет по всей базе: иероглиф / пиньинь / перевод —
   результаты появляются прямо под полем.
   Кнопка «Проверь себя» — мини-тест по закреплённому материалу.
   ============================================================ */
function searchRowHtml(v, cls) {
  /* старые закрепления могли сохраниться без перевода — достраиваем из базы */
  v = (typeof favResolved === "function") ? favResolved(v.h, v) : v;
  return '<div class="voc-row ' + (cls || "") + '"><div class="v-h">' +
    (v.kg && kgOn() ? '<span class="v-kg">' + esc(v.kg) + "</span>" : "") +
    esc(v.h) + "</div>" +
    '<div class="v-mid"><div class="v-p">' + esc(v.p || "") + "</div>" +
    (v.r ? '<div class="v-r">' + esc(v.r) + "</div>" : "") +
    (v.bt ? '<div class="v-src-line"><small class="v-src">· ' + esc(v.bt) + "</small></div>" : "") + "</div>" +
    '<div class="v-acts">' + copyBtnHtml(v.r || v.h) + favBtnHtml(v.h, { p: v.p, kg: v.kg, r: v.r, bt: v.bt }) +
    (canSpeak() ? '<button class="say" data-say="' + esc(v.h) + '" aria-label="Прослушать">' + ic("volume") + "</button>" : "") +
    "</div></div>";
}
let searchQuery = "";
function renderSearch() {
  showScenery(false);
  renderTopbar(true, "Поиск и закрепление", "звёздочки ★ из всех 7 уровней + вся база");
  $("#btnBack").onclick = () => go("");
  const view = $("#view");
  view.innerHTML =
    '<div class="card fade-up" style="margin-top:4px">' +
    '<h3 style="margin:0 0 6px">Поиск по всей базе</h3>' +
    '<p class="foot-note" style="margin:0">Введи иероглиф (你), пиньинь (ni hao) или перевод — совпадения появятся под полем. Всё, что отмечено ★ в уроках и практике, живёт ниже — в разделе «Закреплено».</p>' +
    '<div class="search-box" style="margin-top:12px"><input id="srq" placeholder="你 / ni hao / спасибо…" value="' + esc(searchQuery) + '" autocomplete="off"></div>' +
    '<div id="srRes"></div></div>' +
    '<div class="card fade-up" style="margin-top:14px">' +
    '<h3 style="margin:0 0 4px">Закреплено ★ <small style="color:var(--muted);font-weight:600">' + favCount() + "</small></h3>" +
    '<p class="foot-note" style="margin:0 0 8px">Из всех 7 уровней. Нажми ★ — вернёшь в урок.</p>' +
    '<div id="srFav"></div>' +
    '<button class="btn primary block" id="srQuiz" style="margin-top:10px">' + ic("play") + " Проверь себя — мини-тест по закреплённому</button></div>";
  /* --- поиск по базе: VOCAB + отдельные иероглифы CHARS_META --- */
  const drawRes = () => {
    const q = searchQuery.toLowerCase().trim();
    const qz = q.replace(/\s+/g, "");
    const host = $("#srRes", view);
    if (!q) { host.innerHTML = ""; return; }
    const wordHits = VOCAB.filter(v =>
      v.h.toLowerCase().includes(q) || v.p.toLowerCase().includes(q) ||
      v.r.toLowerCase().includes(q) || (v.kg || "").replace(/\s+/g, "").includes(qz)
    ).slice(0, 24);
    const charHits = COURSE_CHARS.filter(ch => {
      if (wordHits.some(v => v.h.indexOf(ch) >= 0)) return false;
      const m = CHARS_META[ch] || {};
      return ch === q || (m.p || "").toLowerCase().includes(q) || (m.r || "").toLowerCase().includes(q);
    }).slice(0, 12);
    let html = "";
    if (charHits.length) {
      html += '<div class="voc-group">Иероглифы</div>';
      charHits.forEach(ch => {
        const m = CHARS_META[ch] || {};
        html += searchRowHtml({ h: ch, p: m.p || "", kg: m.kg || "", r: m.r || "иероглиф курса", bt: "иероглиф" });
      });
    }
    if (wordHits.length) {
      html += '<div class="voc-group">Слова и выражения</div>';
      wordHits.forEach(v => html += searchRowHtml(v));
    }
    if (!html) html = '<p class="foot-note" style="margin-top:10px">Ничего не нашлось — попробуй другой запрос</p>';
    host.innerHTML = '<div style="margin-top:10px">' + html + "</div>";
    bindFav(host);
    bindCopy(host);
    $$("[data-say]", host).forEach(b => b.onclick = () => speak(b.dataset.say));
  };
  /* --- закреплённое по уровням --- */
  const drawFav = () => {
    const host = $("#srFav", view);
    const favs = Object.keys(S.fav).map(h => favResolved(h, Object.assign({ bt: "уроки" }, S.fav[h])));
    if (!favs.length) {
      host.innerHTML = '<p class="foot-note">Пока пусто. Открой любой урок и нажми ★ рядом со словом, фразой или иероглифом — появится здесь.</p>';
      return;
    }
    const byB = {};
    favs.forEach(v => { (byB[v.bt || "уроки"] = byB[v.bt || "уроки"] || []).push(v); });
    let html = "";
    Object.keys(byB).forEach(bt => {
      html += '<div class="voc-group">' + esc(bt) + "</div>";
      byB[bt].forEach(v => html += searchRowHtml(v));
    });
    host.innerHTML = html;
    bindFav(host);
    bindCopy(host);
    $$("[data-say]", host).forEach(b => b.onclick = () => speak(b.dataset.say));
    updateBottomPanel();
  };
  drawRes();
  drawFav();
  $("#srq", view).oninput = e => { searchQuery = e.target.value; drawRes(); };
  $("#srQuiz", view).onclick = () => searchQuizRun(view);
}
/* Мини-тест по закреплённому: zh → выбор перевода.
   Логика гарантированно содержит правильный ответ:
   • берём только элементы, у которых есть реальный перевод (r);
     у старых закреплений перевод достраивается из базы (favResolved);
   • правильный вариант определяется по индексу (data-k), а не строкой —
     он всегда есть среди кнопок и всегда подсвечивается зелёным.
   РОТАЦИЯ СЛОВ (чтобы тест не был «одним и тем же»):
   • набор собирается заново на каждый прогон: до 4 закреплённых слов
     (сначала те, что давно не показывались) + 2–3 новых слова из базы курса;
   • слово с двумя верными ответами подряд «уходит в запас» — его метка
     времени сдвигается на 2 суток, и оно возвращается позже остальных;
   • ошибка, наоборот, возвращает слово в ближайший прогон;
   • слова прошлого прогона пропускаются, если есть чем заменить. */
function searchQuizRun(view) {
  const qlog = S.quiz || (S.quiz = {});
  const lastAt = h => (qlog[h] && qlog[h].at) || 0;
  const unseen = h => !qlog[h];
  const mastered = h => !!(qlog[h] && qlog[h].streak >= 2);
  const favs = shuffle(Object.keys(S.fav)
    .map(h => favResolved(h, S.fav[h]))
    .filter(it => it.r && it.r !== "—"));
  /* база курса без текущих закреплений — источник новых слов */
  const base = VOCAB.filter(v => v.r && v.r !== "—" && !S.fav[v.h]);
  const N = Math.min(6, favs.length + base.length);
  if (N < 2) { toast("База пуста — тест не из чего собирать"); return; }
  /* закреплённые: освоенные — в конец очереди, дальше — по давности показа */
  const favQueue = favs.slice().sort((a, b) =>
    ((mastered(a.h) ? 1 : 0) - (mastered(b.h) ? 1 : 0)) || (lastAt(a.h) - lastAt(b.h)));
  const prev = S.quizLast || [];
  const wantFav = Math.min(favs.length, Math.min(4, N));
  let picked = favQueue.filter(it => prev.indexOf(it.h) < 0).slice(0, wantFav);
  if (picked.length < wantFav) picked = favQueue.slice(0, wantFav);
  const haveFav = picked.length;
  /* новые слова: сначала ни разу не показанные, потом самые давние */
  const fresh = shuffle(base.filter(v => unseen(v.h) && picked.every(p => p.h !== v.h)));
  const stale = base.filter(v => !unseen(v.h) && picked.every(p => p.h !== v.h))
    .sort((a, b) => lastAt(a.h) - lastAt(b.h));
  picked = picked.concat(fresh, stale).slice(0, N);
  picked = shuffle(picked);
  const newCount = picked.filter(it => unseen(it.h)).length;
  S.quizLast = picked.map(it => it.h);
  saveState();
  /* пул неверных вариантов: все переводы базы, без дублей и без правильного */
  const rSeen = {}, rPool = [];
  VOCAB.forEach(v => { const k = String(v.r || "").trim(); if (k && !rSeen[k]) { rSeen[k] = 1; rPool.push(v.r); } });
  Object.keys(S.fav).forEach(h => { const it = favResolved(h, S.fav[h]); const k = String(it.r || "").trim(); if (k && !rSeen[k]) { rSeen[k] = 1; rPool.push(it.r); } });
  const st = { ok: 0, miss: 0 };
  /* отметка «слово показано» — момент показа идёт в ротацию */
  function markShown(it) {
    const q = qlog[it.h] || (qlog[it.h] = { at: 0, ok: 0, miss: 0, streak: 0, seen: 0 });
    q.at = Date.now(); q.seen = (q.seen || 0) + 1;
    saveState();
  }
  /* отметка ответа: верно ×2 подряд — слово уходит в запас (на 2 суток);
     ошибка — слово возвращается в ближайший прогон */
  function markAnswer(it, ok) {
    const q = qlog[it.h] || (qlog[it.h] = { at: Date.now(), ok: 0, miss: 0, streak: 0, seen: 1 });
    if (ok) {
      q.ok++; q.streak++;
      if (q.streak >= 2) q.at = Date.now() + 2 * 864e5;
    } else {
      q.miss++; q.streak = 0; q.at = 0;
    }
    saveState();
  }
  let i = 0, ok = 0;
  function show() {
    const it = picked[i];
    markShown(it);
    const wrong = shuffle(rPool.filter(r => String(r).trim() !== String(it.r).trim())).slice(0, 3);
    const opts = shuffle([it.r].concat(wrong));
    const okIdx = opts.findIndex(o => String(o) === String(it.r));   // правильный всегда среди вариантов
    let solved = false;
    view.innerHTML =
      '<div class="card ex-card fade-up" style="margin-top:4px">' +
      '<div class="q-meta"><span class="chip">Закрепление ' + (i + 1) + " / " + N + "</span>" +
      '<span class="score-chip" id="sqScore">' + scoreChipHtml(st) + "</span></div>" +
      zhStackHtml(it.h, it.p, it.kg, "", { big: true }) +
      '<div class="opts one" id="sqOpts">' + opts.map((o, k) =>
        '<button class="opt" data-k="' + k + '">' + esc(o) + "</button>").join("") + "</div>" +
      '<div id="sqRes"></div></div>' +
      '<div class="ex-actions"><button class="btn primary hidden block" id="sqNext">Далее ' + ic("next") + "</button></div>";
    if (it.h) speak(it.h);
    $("#sqOpts", view).querySelectorAll("[data-k]").forEach(b => {
      b.onclick = () => {
        if (solved) return;
        solved = true;
        const k = +b.dataset.k;
        if (k === okIdx) {
          b.classList.add("correct");
          ok++; st.ok++;
          markAnswer(it, true);
          speak(it.h);
        } else {
          b.classList.add("wrong");
          st.miss++;
          markAnswer(it, false);
          const okBtn = $("#sqOpts", view).querySelector('[data-k="' + okIdx + '"]');
          if (okBtn) okBtn.classList.add("correct");
        }
        $("#sqOpts", view).querySelectorAll(".opt").forEach(x => x.disabled = true);
        const sc = $("#sqScore", view); if (sc) sc.innerHTML = scoreChipHtml(st);
        $("#sqNext", view).classList.remove("hidden");
      };
    });
    $("#sqNext", view).onclick = () => {
      i++;
      if (i >= N) {
        const bonus = 10 + ok * 2;
        addXP(bonus);
        view.innerHTML =
          '<div class="card summary fade-up"><h2>Мини-тест пройден!</h2>' +
          "<p>Верно: " + ok + " из " + N + (st.miss ? " · ошибок: " + st.miss : " · без ошибок") + " · +" + bonus + " XP</p>" +
          (newCount ? '<p class="foot-note">Новых слов в наборе: ' + newCount + " — освоишь их, и они тоже уйдут в запас, а придут следующие</p>" : "") +
          '<div class="ex-actions" style="justify-content:center">' +
          '<button class="btn ghost" id="sqAgain">' + ic("refresh") + " Ещё раз</button>" +
          '<button class="btn primary" id="sqBack">' + ic("search") + " К поиску</button></div></div>";
        $("#sqAgain", view).onclick = () => searchQuizRun(view);
        $("#sqBack", view).onclick = () => go("search");
      } else show();
    };
  }
  show();
}

/* ============================================================
   21б. ПРОФИЛЬ: анкета + растущий уровень языка + достижения
   ------------------------------------------------------------
   Анкета заполняется один раз и правится в любой момент.
   Показатели знания языка (курс, XP, звания, HSK-оценка,
   достижения) растут автоматически по мере прохождения.
   ============================================================ */
const PROFILE_RANKS = [
  [0, "Новичок"], [100, "Ученик"], [300, "Стажёр"], [600, "Наставник"],
  [1000, "Мастер"], [1500, "Легенда марафона"]
];
const PROFILE_GOALS = [
  ["work", "Работа и бизнес"], ["travel", "Путешествия"], ["family", "Семья и друзья"],
  ["culture", "Культура и кино"], ["hsk", "Экзамен HSK"]
];
const PROFILE_MINUTES = [10, 15, 30, 60];
const PROFILE_LEVELS = [
  ["start", "С нуля"], ["pinyin", "Читаю пиньинь"], ["100", "Знаю ~100 слов"], ["300", "Знаю ~300 слов"]
];
function profileHsk(pct) {
  if (pct >= 85) return "HSK 2 — готов к среднему уровню";
  if (pct >= 60) return "HSK 1+ — крепкая база";
  if (pct >= 35) return "HSK 1 — уверенный старт";
  if (pct >= 10) return "Первые слова HSK 1";
  return "Начинающий";
}
function profileAchievements() {
  const done7 = doneBlocksCount();
  const allLessons = BLOCKS.reduce((n, b) => n + b.lessons.length, 0);
  const doneLessons = BLOCKS.reduce((n, b) => n + b.lessons.filter(l => lessonRec(l.id).done).length, 0);
  const tonesSt = modStat("tones"), writeSt = modStat("write");
  const b7 = BLOCKS[6];
  const b7Done = b7.lessons.filter(l => lessonRec(l.id).done).length;
  return [
    { icon: "flag", name: "Старт дан", desc: "Пройди первый урок марафона", ok: doneLessons >= 1 },
    { icon: "star", name: "Три звезды", desc: "Пройди любой урок без пропусков (★★★)", ok: BLOCKS.some(b => b.lessons.some(l => (lessonRec(l.id).stars || 0) >= 3)) },
    { icon: "flame", name: "Неделя подряд", desc: "Занимайся 7 дней подряд", ok: S.streak >= 7 },
    { icon: "gem", name: "200 XP", desc: "Набери 200 очков опыта", ok: S.xp >= 200 },
    { icon: "wave", name: "Тон-профи", desc: "80% тонов на слух (практика)", ok: tonesSt.total > 0 && tonesSt.pct >= 80 },
    { icon: "brush", name: "Иероглифомания", desc: "Освой прописи 15 знаков", ok: writeSt.total > 0 && writeSt.mst >= 15 },
    { icon: "key", name: "Ключник", desc: "Пройди 3 урока «Живого китайского»", ok: b7Done >= 3 },
    { icon: "bulb", name: "Коллекционер ★", desc: "Закрепи 15 элементов в «Поиске»", ok: favCount() >= 15 },
    { icon: "check", name: "Живой китайский", desc: "Заверши все 7 уроков уровня 7", ok: b7.lessons.every(l => lessonRec(l.id).done) },
    { icon: "trophy", name: "Марафонец", desc: "Пройди все темы курса", ok: done7 >= BLOCKS.length }
  ];
}
function renderProfile() {
  showScenery(false);
  renderTopbar(true, "Профиль", "анкета и рост уровня знания языка");
  $("#btnBack").onclick = () => go("");
  const P = S.profile;
  const pct = coursePct();
  const lvl = levelOf(S.xp);
  let rank = PROFILE_RANKS[0][1], nextR = null;
  PROFILE_RANKS.forEach(r => { if (S.xp >= r[0]) rank = r[1]; });
  nextR = PROFILE_RANKS.find(r => r[0] > S.xp);
  const rankPct = nextR ? Math.round((S.xp - (PROFILE_RANKS.filter(r => r[0] <= S.xp).pop()[0] || 0)) / (nextR[0] - (PROFILE_RANKS.filter(r => r[0] <= S.xp).pop()[0] || 0)) * 100) : 100;
  const acc = (() => {
    let att = 0, cor = 0;
    Object.keys(S.items).forEach(k => { att += S.items[k].a; cor += S.items[k].c; });
    return att ? Math.round(cor / att * 100) : 0;
  })();
  const achs = profileAchievements();
  const achDone = achs.filter(a => a.ok).length;
  const goalLabel = (PROFILE_GOALS.find(g => g[0] === P.goal) || ["", "не выбрана"])[1];
  const minLabel = P.minutes ? (P.minutes + " мин/день") : "не выбрано";
  const lvlLabel = (PROFILE_LEVELS.find(l => l[0] === P.level) || ["", "—"])[1];
  const view = $("#view");
  /* --- шапка профиля: аватар-печать + звание --- */
  let html = '<div class="card prof-hero fade-up" style="margin-top:4px">' +
    '<div class="prof-ava">' + (P.name ? esc(P.name.trim()[0] || "中") : "中") + "</div>" +
    '<div class="prof-main"><b class="prof-name">' + (P.name ? esc(P.name) : "Китаец-марафонец") + "</b>" +
    '<div class="prof-rank">' + ic("gem") + " Звание: <b>" + esc(rank) + "</b></div>" +
    '<div class="bar" style="margin-top:6px"><i style="width:' + rankPct + '%"></i></div>' +
    (nextR ? '<small style="color:var(--muted)">до звания «' + esc(nextR[1]) + "» — " + (nextR[0] - S.xp) + " XP</small>"
      : '<small style="color:var(--ok)">высшее звание получено!</small>') +
    "</div></div>";
  /* --- уровень знания языка (растёт автоматически) --- */
  html += '<div class="card fade-up" style="margin-top:14px">' +
    "<h3 style=\"margin:0 0 6px\">Уровень знания китайского</h3>" +
    '<div class="prog-row"><div class="prog-head"><b>' + esc(profileHsk(pct)) + "</b><small>" + pct + "% курса</small></div>" +
    '<div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
    '<small style="color:var(--muted);display:block;margin-top:6px">Оценка растёт по мере завершения заданий всех 7 уровней. Считается автоматически.</small></div>';
  /* --- анкета --- */
  html += '<div class="card fade-up" style="margin-top:14px">' +
    "<h3 style=\"margin:0 0 4px\">Анкета</h3>" +
    '<p class="foot-note" style="margin:0">Базовые данные о тебе — можно менять в любой момент.</p>' +
    '<div class="set-row"><div class="s-info"><b>Имя или ник</b><small>как обращаться в игре</small></div>' +
    '<input id="pfName" class="mini" style="max-width:52%" placeholder="Напр. Денис" value="' + esc(P.name || "") + '" autocomplete="off"></div>' +
    '<div class="set-row"><div class="s-info"><b>Цель изучения</b><small>под неё подбираются акценты практики</small></div>' +
    '<select id="pfGoal" class="mini" style="max-width:52%">' +
    PROFILE_GOALS.map(g => '<option value="' + g[0] + '"' + (P.goal === g[0] ? " selected" : "") + ">" + esc(g[1]) + "</option>").join("") +
    '<option value=""' + (!P.goal ? " selected" : "") + ">Пока не решил</option></select></div>" +
    '<div class="set-row"><div class="s-info"><b>Время в день</b><small>план занятий марафона</small></div>' +
    '<select id="pfMin" class="mini" style="max-width:52%">' +
    PROFILE_MINUTES.map(m => '<option value="' + m + '"' + (P.minutes === m ? " selected" : "") + ">" + m + " минут</option>").join("") +
    "</select></div>" +
    '<div class="set-row"><div class="s-info"><b>Стартовый уровень</b><small>что ты знал до марафона</small></div>' +
    '<select id="pfLvl" class="mini" style="max-width:52%">' +
    PROFILE_LEVELS.map(l => '<option value="' + l[0] + '"' + (P.level === l[0] ? " selected" : "") + ">" + esc(l[1]) + "</option>").join("") +
    "</select></div>" +
    '<div class="set-row" style="justify-content:flex-end"><button class="btn primary small" id="pfSave">' + ic("check") + " Сохранить анкету</button></div></div>";
  /* --- статистика-показатели --- */
  const cell = (v, t) => '<div class="stat-cell"><b>' + v + "</b><small>" + t + "</small></div>";
  html += '<div class="stat-grid" style="margin-top:14px">' +
    cell(lvl + " ур.", "Уровень марафона") + cell(S.xp + " XP", "Опыт") +
    cell(S.streak, "Дней подряд") + cell(fmtTime(totalTimeSec()), "Время в марафоне") +
    cell(doneBlocksCount() + " / 7", "Тем завершено") + cell(acc + "%", "Точность ответов") +
    cell(favCount() + " ★", "Закреплено ★") + cell(goalLabel, "Цель") +
    "</div>";
  /* --- достижения --- */
  html += '<div class="card fade-up" style="margin-top:14px">' +
    "<h3 style=\"margin:0 0 4px\">Достижения <small style=\"color:var(--muted);font-weight:600\">" + achDone + " из " + achs.length + "</small></h3>" +
    '<p class="foot-note" style="margin:0">Открываются сами по мере прохождения.</p>' +
    '<div class="ach-list">' +
    achs.map(a =>
      '<div class="ach-row ' + (a.ok ? "done" : "") + '"><span class="ach-ic">' + ic(a.icon) + "</span>" +
      '<div class="ach-txt"><b>' + esc(a.name) + "</b><small>" + esc(a.desc) + "</small></div>" +
      '<span class="ach-mark">' + (a.ok ? ic("check") : ic("lock")) + "</span></div>").join("") +
    "</div></div>";
  view.innerHTML = html;
  $("#pfSave", view).onclick = () => {
    P.name = ($("#pfName", view).value || "").trim().slice(0, 24);
    P.goal = $("#pfGoal", view).value;
    P.minutes = parseInt($("#pfMin", view).value, 10) || 15;
    P.level = $("#pfLvl", view).value;
    saveState();
    toast("Анкета сохранена " + (P.name ? "— привет, " + P.name + "!" : ""));
    renderProfile();
  };
}

/* ============================================================
   22. РОУТЕР И ИНИЦИАЛИЗАЦИЯ
   ============================================================ */
function render() {
  updateDockState();
  $("#view").classList.remove("home-view");   // главная ставит его обратно
  let h = location.hash.replace(/^#\/?/, "");
  try { h = decodeURIComponent(h); } catch (e) { /* hash без кодирования */ }
  if (!h) { LP = null; renderHome(); return; }
  if (h === "vocab") { renderVocab(); return; }
  if (h === "practice") { renderPracticeHub(); return; }
  if (h === "chars") { renderCharLibrary(); return; }
  if (h === "progress") { renderProgress(); return; }
  if (h === "search") { renderSearch(); return; }
  if (h === "profile") { renderProfile(); return; }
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
  renderBottomNav();
  measureTopbar();
  startTimeClock();   // секундомер в верхнем меню: общее время в игре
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
