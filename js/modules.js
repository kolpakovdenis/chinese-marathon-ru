/* ============================================================
   18. ПРАКТИКА: модули-тренажёры (вне уроков)
   ============================================================ */
let PS = null; // сессия практики

const MODULE_ORDER = ["tones", "repeat", "speak", "build", "fill", "rad", "chat", "write", "clf"];
const MODULES = {};

function psBuildQueue(modId) {
  const M = MODULES[modId];
  let items = M.items();
  /* Тон теперь приходит из данных реального слова (TONE_WORDS):
     надпись, звук и правильный ответ всегда совпадают */
  if (modId === "tones") items = items.map(t => ({ syl: t.syl, tone: t.tone, h: t.h, p: t.p, r: t.r, key: t.h }));
  return shuffle(items);
}

MODULES.tones = {
  name: "Тоны на слух", icon: "wave", desc: "Услышь слог и выбери тон",
  items: () => PRACTICE.tones,
  render: EX.tones
};
MODULES.repeat = {
  name: "Тон-тренажёр", icon: "mic", desc: "Повтори слог за носителем — % попадания в тон",
  items: () => PRACTICE.tones,
  render: EX.repeat
};
MODULES.speak = {
  name: "Произношение", icon: "wave", desc: "Повтори фразу — % попадания в тоны",
  items: () => PRACTICE.speak,
  render: EX.speak
};
MODULES.build = {
  name: "Собери фразу", icon: "blocks", desc: "Кликай по словам в правильном порядке",
  items: () => PRACTICE.build,
  render: EX.build
};
MODULES.fill = {
  name: "Заполни пропуск", icon: "edit", desc: "Выбери верное слово для фразы",
  items: () => PRACTICE.fill,
  render: EX.fill
};
MODULES.rad = {
  name: "Ключи и слова", icon: "key", desc: "Выбери значение иероглифа",
  items: () => PRACTICE.rad,
  render: EX.radq
};
MODULES.chat = {
  name: "Диалоги", icon: "chat", desc: "Ответь носителю, как в чате",
  items: () => PRACTICE.chat,
  render: (el, item, ia, i, n) => EX.dialog(el, { d: item, title: item.title }, ia)
};
MODULES.write = {
  name: "Прописи", icon: "brush", desc: "Порядок черт с проверкой",
  items: () => PRACTICE.write,
  render: (el, item, ia, i, n) => EX.writeStepItem(el, item, ia, i, n)
};
MODULES.clf = {
  name: "Счётные слова", icon: "tag", desc: "Подбери классификатор к слову",
  items: () => PRACTICE.clf,
  render: EX.clf
};

/* Одиночное задание прописей для практики */
EX.writeStepItem = function (el, item, ia, i, n) {
  el.innerHTML =
    '<div class="step-title">Прописи</div>' + exHead(i, n) +
    '<div class="card fade-up" style="padding:16px"><div id="wrHost"></div>' +
    '<div class="ex-actions" style="margin-top:14px"><button class="btn primary hidden block" id="wrNextItem">Далее ' + ic("next") + "</button>" +
    '<button class="btn ghost" id="wrLib">' + ic("book") + " Библиотека</button>" +
    '<button class="btn ghost" id="wrSkipItem">' + ic("skip") + " Пропустить</button></div></div>";
  $("#wrLib", el).onclick = () => go("chars");
  renderWriteEngine($("#wrHost", el), item.h, CHARS_META[item.h] || { p: "", r: "" }, score => {
    ia.ok(score >= 70 ? 10 : 4);
    recordItem("write", item.h, score >= 70, score);
    $("#wrNextItem", el).classList.remove("hidden");
    $("#wrNextItem", el).onclick = () => ia.next();
  });
  $("#wrSkipItem", el).onclick = () => ia.skipCard(
    zhStackHtml(item.h, (CHARS_META[item.h] || {}).p, (CHARS_META[item.h] || {}).kg, (CHARS_META[item.h] || {}).r));
};

/* Диалог в практике: EX.dialog принимает шаг {d, title} — модуль передаёт сам */
function renderPracticeView(modId) {
  const M = MODULES[modId];
  if (!M) { go(""); return; }
  showScenery(false);
  LP = null; // практика вне урока — обложка-ситуация не применяется
  PS = { mod: modId, queue: psBuildQueue(modId), idx: 0, ok: 0, miss: 0, skip: 0, xp: 0 };
  renderTopbar(true, M.name, M.desc);
  $("#btnBack").onclick = () => go("practice");
  const view = $("#view");
  view.innerHTML = '<div id="psBody"></div>';
  psShow();
  window.scrollTo({ top: 0 });
}
function psShow() {
  const M = MODULES[PS.mod];
  const view = $("#view");
  const el = $("#psBody", view);
  const i = PS.idx, n = PS.queue.length;
  const ia = {
    ok(xp) { PS.ok++; if (xp) { PS.xp += xp; addXP(xp); } },
    miss() { PS.miss++; },
    skip() { PS.skip++; },
    next() {
      PS.idx++;
      if (PS.idx >= PS.queue.length) psSummary();
      else psShow();
    },
    skipCard(html) {
      PS.skip++;
      showAnswerCard(el, html, () => ia.next());
    }
  };
  M.render(el, PS.queue[i], ia, i, n);
}
function psSummary() {
  const M = MODULES[PS.mod];
  const total = PS.ok + PS.miss + Math.max(1, PS.skip);
  const pct = Math.round(PS.ok / Math.max(1, total) * 100);
  addXP(10);
  PS.xp += 10;
  const view = $("#view");
  view.innerHTML =
    '<div class="card summary fade-up">' +
    '<div class="sum-ring" style="--pct:' + pct + '"><b>' + pct + "%</b><small>верно</small></div>" +
    "<h2>Практика пройдена!</h2>" +
    "<p>" + esc(M.name) + " · +" + PS.xp + " XP</p>" +
    '<div class="ex-actions" style="justify-content:center">' +
    '<button class="btn ghost" id="psAgain">' + ic("refresh") + " Пройти снова</button>" +
    '<button class="btn primary" id="psHub">' + ic("home") + " К практике</button></div></div>";
  $("#psAgain", view).onclick = () => renderPracticeView(PS.mod);
  $("#psHub", view).onclick = () => go("practice");
}

/* --- Хаб практики: список модулей --- */
function modStat(modId) {
  const M = MODULES[modId];
  const all = M.items();
  const mst = all.filter(it => {
    const id = it.h || it.a || it.n || it.syl || it.s || it.title || "";
    return isMastered(modId, id);
  }).length;
  const pct = all.length ? Math.round(mst / all.length * 100) : 0;
  return { total: all.length, mst, pct };
}
function isMastered(mod, id) {
  const it = S.items[mod + ":" + id];
  if (!it) return false;
  return it.s >= 2 || it.best >= 70;
}
function renderPracticeHub() {
  showScenery(true);
  renderTopbar(true, "Практика", "свободные тренировки без урока");
  $("#btnBack").onclick = () => go("");
  let html = '<div class="grid" style="margin-top:4px">';
  MODULE_ORDER.forEach(id => {
    const M = MODULES[id];
    const st = modStat(id);
    html += '<button class="mod-card ' + (st.pct >= 100 && st.total > 0 ? "done" : "") + '" data-mod="' + id + '">' +
      '<span class="m-icon">' + ic(M.icon) + "</span>" +
      "<b>" + esc(M.name) + "</b><p>" + esc(M.desc) + "</p>" +
      '<div class="m-prog"><div class="bar"><i style="width:' + st.pct + '%"></i></div>' +
      "<small>" + st.mst + " / " + st.total + " освоено</small></div></button>";
  });
  html += "</div>";
  const view = $("#view");
  view.innerHTML = html;
  $$(".mod-card", view).forEach(b => b.onclick = () => go("m/" + b.dataset.mod));
}
