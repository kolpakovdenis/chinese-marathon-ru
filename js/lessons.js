/* ============================================================
   11. ОБЩИЕ ЧАСТИ УПРАЖНЕНИЙ (используются уроком и практикой)
   ============================================================ */
let LP = null; // состояние проигрывателя урока

function exHead(i, n) {
  return '<div class="ex-head"><span class="count">Задание ' + (i + 1) + " из " + n + "</span></div>";
}
/* Универсальный ряд действий: Повторить · Пропустить · Далее */
function exActions(prefix, opts) {
  opts = opts || {};
  let h = '<div class="ex-actions">';
  if (opts.replay !== false) h += '<button class="btn ghost" id="' + prefix + 'Retry">' + ic("refresh") + " Повторить</button>";
  if (opts.skip !== false) h += '<button class="btn ghost" id="' + prefix + 'Skip">' + ic("skip") + " Пропустить</button>";
  h += '<button class="btn primary' + (opts.nextHidden ? " hidden" : "") + '" id="' + prefix + 'Next">' +
    esc(opts.nextLabel || "Далее") + " " + ic("next") + "</button></div>";
  return h;
}
/* Карточка «вот правильный ответ» после пропуска */
function showAnswerCard(el, html, onNext) {
  el.innerHTML = '<div class="card ex-card fade-up" style="border-color:var(--warn)">' +
    '<div class="chip" style="margin-bottom:8px">Пропущено — вот ответ</div>' + html +
    '<div class="ex-actions"><button class="btn primary block" id="skNext">Дальше ' + ic("next") + "</button></div></div>";
  bindKg(el);
  $("#skNext", el).onclick = onNext;
}
/* --- Живой счёт правильных/неправильных ответов (чип рядом с «Задание 1 из N») --- */
function scoreChipHtml(st) {
  return '<span class="sc-ok">' + ic("check") + " " + (st.ok || 0) + "</span>" +
    '<span class="sc-miss' + (st.miss ? "" : " zero") + '">' + ic("x") + " " + (st.miss || 0) + "</span>";
}
function updateScoreChip(el, st, id) {
  /* чип «✔ N ✖ M» рядом с «Задание 1 из N»; создаётся автоматически
     в любом шаге, где есть .ex-head — карточки, тесты, аудирование */
  const head = $(".ex-head", el);
  if (!head) return;
  let chip = head.querySelector(".score-chip");
  if (!chip) {
    head.insertAdjacentHTML("beforeend", '<span class="score-chip">' + scoreChipHtml(st) + "</span>");
    chip = head.querySelector(".score-chip");
  }
  chip.innerHTML = scoreChipHtml(st);
}
/* Запуск очереди заданий шага.
   ok/miss учитываются и в итогах урока (LP), чтобы финальный экран
   показывал честный процент и явные счётчики «Верно / Ошибок».
   Важно: LP — глобальная let-переменная (не window.LP), поэтому
   проверяем просто существование ссылки. */
function qRun(el, items, renderer, onDone, headPrefix) {
  let qi = 0;
  const st = { ok: 0, miss: 0, skip: 0, xp: 0 };
  function show() {
    const ia = {
      ok(xp) {
        st.ok++; if (typeof LP !== "undefined" && LP) LP.ok++;
        if (xp) { st.xp += xp; addXP(xp); }
        updateScoreChip(el, st);
      },
      miss() {
        st.miss++;
        if (typeof LP !== "undefined" && LP) LP.miss++;
        updateScoreChip(el, st);
      },
      skip() { st.skip++; if (typeof LP !== "undefined" && LP) LP.skip++; },
      next() { qi++; if (qi >= items.length) onDone(st); else show(); },
      skipCard(html) {
        st.skip++;
        if (typeof LP !== "undefined" && LP) LP.skip++;
        showAnswerCard(el, html, () => ia.next());
      }
    };
    renderer(el, items[qi], ia, qi, items.length);
  }
  show();
  return st;
}
function answerHtmlItem(it) {
  return zhStackHtml(it.h, it.p, it.kg, it.r) +
    (it.note ? '<div class="phr-note">' + esc(it.note) + "</div>" : "");
}

/* ============================================================
   12. РЕНДЕРЕРЫ УПРАЖНЕНИЙ
   ============================================================ */
const EX = {};

/* Пагинация больших материалов: по N карточек на страницу —
   чтобы на экране не было перегруза, только то, что учим сейчас */
function pageNavHtml(page, pages) {
  let dots = "";
  for (let k = 0; k < pages; k++) dots += '<i class="' + (k <= page ? "on" : "") + '"></i>';
  return '<div class="page-nav"><span class="pg-num">Страница ' + (page + 1) + " из " + pages + "</span>" +
    '<div class="card-dots pg">' + dots + "</div></div>";
}

/* --- Карточки слов 2.0: мнемоника → иероглиф → пиньинь с тонами →
       хангыль → перевод → пример из курса. Под карточкой — трафарет:
       прописи этого же слова, чтобы закрепить написание.
       Сборка — wordCardHtml() в core.js --- */
EX.cards = function (el, step, api) {
  const words = step.words;
  let i = 0;
  function show() {
    const w = words[i];
    const traceOk = /[\u4e00-\u9fff]/.test(String(w.h || ""));
    el.innerHTML =
      '<div class="step-title">' + esc(step.title) + "</div>" +
      '<div class="card-dots">' + words.map((_, k) => '<i class="' + (k <= i ? "on" : "") + '"></i>').join("") + "</div>" +
      wordCardHtml(w, { example: true }) +
      (traceOk ?
        '<div class="wc-trace fade-up"><div class="wc-trace-title">' + ic("edit") +
        " Трафарет: пропиши «" + esc(w.h) + "», чтобы запомнить написание</div>" +
        '<div id="wcPad"></div></div>' : "") +
      '<div class="ex-actions"><button class="btn primary block" id="wcNext">' +
      (i + 1 < words.length ? "Понятно, дальше" : "Закончить слова") + " " + ic("next") + "</button></div>";
    bindKg(el);
    bindFav(el);
    bindCopy(el);
    $$('[data-wsay]', el).forEach(b => b.onclick = () => speak(b.dataset.wsay));
    $$('[data-say]', el).forEach(b => b.onclick = () => speak(b.dataset.say));
    if (/[\u4e00-\u9fff]/.test(w.h)) speak(w.h);
    /* трафарет-прописи этого же слова прямо под карточкой */
    if (traceOk) {
      const padHost = $("#wcPad", el);
      if (padHost) renderTracePad(padHost, { zh: w.h, p: w.p, kg: w.kg, r: w.r, who: "трафарет" });
    }
    $("#wcNext", el).onclick = () => {
      i++;
      if (i >= words.length) api.next();
      else show();
    };
  }
  show();
};

/* --- Фразы-таблица: хангыль НАД каждым иероглифом → 中文 →
       пиньинь → русский (та же стопка, что в карточке слова).
       У каждой фразы — кнопка копирования перевода 📋 → ✅
       и трафарет-прописи под иероглифами: обводи фразу,
       чтобы закрепить написание. --- */
EX.phrase = function (el, step, api) {
  const items = step.items;
  const PER = 3;
  const pages = Math.ceil(items.length / PER);
  let page = 0;
  function show() {
    const slice = items.slice(page * PER, page * PER + PER);
    const last = page === pages - 1;
    el.innerHTML =
      '<div class="step-title">' + esc(step.title) + "</div>" +
      (pages > 1 ? pageNavHtml(page, pages) : "") +
      '<div class="card fade-up" style="padding:6px 14px">' +
      situBanner() +
      slice.map((it, k) =>
        '<div class="phr-row">' +
        (canSpeak() ? '<button class="say phr-say" data-say="' + esc(it.h) + '" aria-label="Прослушать">' + ic("volume") + "</button>" : "") +
        '<span class="phr-acts">' + copyBtnHtml(it.r) + favBtnHtml(it.h, it) + "</span>" +
        zhStackHtml(it.h, it.p, it.kg, it.r, { cls: "zstack-phr" }) +
        (it.note ? '<div class="phr-note">' + esc(it.note) + "</div>" : "") +
        '<div class="phr-trace"><div class="phr-trace-title">' + ic("edit") + " Трафарет — пропиши эту фразу</div>" +
        '<div id="phPad' + k + '"></div></div>' +
        "</div>").join("") + "</div>" +
      '<p class="foot-note">Порядок: хангыль над иероглифом · 中文 · пиньинь · русский · 📋 копирует перевод · ✍ трафарет — прописи</p>' +
      '<div class="ex-actions"><button class="btn primary block" id="phNext">' +
      (pages > 1 && !last ? "Дальше" : "Понятно") + " " + ic("next") + "</button></div>";
    $$("[data-say]", el).forEach(b => b.onclick = () => speak(b.dataset.say));
    bindFav(el);
    bindCopy(el);
    bindKg(el);
    /* трафареты-прописи под каждой фразой */
    slice.forEach((it, k) => {
      const host = $("#phPad" + k, el);
      if (host && /[\u4e00-\u9fff]/.test(String(it.h || "")))
        renderTracePad(host, { zh: it.h, p: it.p, kg: it.kg, r: it.r, who: "трафарет" });
    });
    $("#phNext", el).onclick = () => {
      if (pages > 1 && !last) { page++; show(); window.scrollTo({ top: 0 }); }
      else api.next();
    };
  }
  show();
};

/* --- Разбор по ключам (карточка 2.0 + чипы составных частей) --- */
EX.keys = function (el, step, api) {
  const items = step.items;
  let i = 0;
  function show() {
    const it = items[i];
    el.innerHTML =
      '<div class="step-title">' + esc(step.title) + "</div>" +
      wordCardHtml(it, { example: true, picto: true, parts: it.parts }) +
      '<div class="ex-actions"><button class="btn primary block" id="kyNext">' +
      (i + 1 < items.length ? "Понятно, дальше" : "Закончить разбор") + " " + ic("next") + "</button></div>";
    bindKg(el);
    bindFav(el);
    bindCopy(el);
    $$('[data-wsay]', el).forEach(b => b.onclick = () => speak(b.dataset.wsay));
    $$('[data-say]', el).forEach(b => b.onclick = () => speak(b.dataset.say));
    speak(it.h);
    $("#kyNext", el).onclick = () => {
      i++;
      if (i >= items.length) api.next();
      else show();
    };
  }
  show();
};

/* Китайские фрагменты внутри русского текста — для кнопки «Прослушать» */
function chineseRuns(text) {
  const runs = String(text || "").match(/[\u4e00-\u9fff][\u4e00-\u9fff，。！？、·…\s]*[\u4e00-\u9fff，。！？]|[\u4e00-\u9fff]+/g) || [];
  return runs.map(s => s.replace(/[\s·…]+$/, "").trim()).filter(s => /[\u4e00-\u9fff]/.test(s));
}
/* Кнопка повторного прослушивания китайских выражений из текста карточки */
function factsSayHtml(text) {
  if (!canSpeak()) return "";
  const runs = chineseRuns(text);
  if (!runs.length) return "";
  const say = runs.join("，");
  return '<div class="facts-say"><button class="btn ghost small" data-say="' + esc(say) + '">' +
    ic("volume") + " Прослушать китайские выражения</button></div>";
}
/* --- Факты: по 2 карточки на страницу --- */
EX.facts = function (el, step, api) {
  const items = step.f;
  const PER = 2;
  const pages = Math.ceil(items.length / PER);
  let page = 0;
  function show() {
    const slice = items.slice(page * PER, page * PER + PER);
    const last = page === pages - 1;
    el.innerHTML =
      '<div class="step-title">' + esc(step.title) + "</div>" +
      (pages > 1 ? pageNavHtml(page, pages) : "") +
      situBannerSmart("banner wide") +
      slice.map(f =>
        '<div class="card fact-card fade-up" style="margin-bottom:10px"><h3>' + esc(f.h3) + "</h3>" +
        "<p>" + esc(f.p) + "</p>" + factsSayHtml(f.h3 + " " + f.p) + "</div>").join("") +
      '<div class="ex-actions"><button class="btn primary block" id="ftNext">' +
      (pages > 1 && !last ? "Дальше" : "Понятно") + " " + ic("next") + "</button></div>";
    $$("[data-say]", el).forEach(b => b.onclick = () => speak(b.dataset.say));
    $("#ftNext", el).onclick = () => {
      if (pages > 1 && !last) { page++; show(); window.scrollTo({ top: 0 }); }
      else api.next();
    };
  }
  show();
};

/* --- Собери фразу (с кнопкой-подсказкой: лампочка подставляет следующее слово) --- */
EX.build = function (el, item, ia, i, n) {
  const order = shuffle(item.w.map((_, k) => k));
  let picked = [], solved = false, hints = 0;
  el.innerHTML =
    '<div class="step-title">Собери фразу</div>' + exHead(i, n) +
    '<div class="card ex-card fade-up">' +
    situBanner() +
    '<div class="hint-ru">Перевод: <b>' + esc(item.r) + "</b></div>" +
    '<div class="slots" id="bdSlots"></div><div class="bank" id="bdBank"></div>' +
    '<div id="bdMeta">' +
    (item.kg && kgOn() ? '<div class="kg" style="margin-top:10px">' + esc(item.kg) + "</div>" : "") +
    '<div class="pinyin" style="margin-top:2px">Пиньинь: ' + esc(item.p) + "</div></div>" +
    '<div class="ex-actions"><button class="btn ghost" id="bdHint">' + ic("bulb") + " Подсказка</button>" +
    '<button class="btn ghost" id="bdRetry">' + ic("refresh") + " Повторить</button>" +
    '<button class="btn ghost" id="bdSkip">' + ic("skip") + " Пропустить</button>" +
    '<button class="btn primary hidden" id="bdNext">Далее ' + ic("next") + "</button>" +
    '<button class="btn primary" id="bdGo" disabled>' + ic("check") + " Проверить</button></div>";
  const slotsEl = $("#bdSlots", el), bankEl = $("#bdBank", el);
  const goBtn = $("#bdGo", el), nextBtn = $("#bdNext", el);
  const chipKg = item.w.map(t => chipKgFor(item.a, t, item.kg));
  function chipHtml(k, cls) {
    return '<button class="' + cls + '" data-k="' + k + '">' +
      (chipKg[k] && kgOn() ? '<small>' + esc(chipKg[k]) + "</small>" : "") +
      "<b>" + esc(item.w[k]) + "</b></button>";
  }
  function renderChips() {
    slotsEl.innerHTML = picked.length
      ? picked.map(k => chipHtml(k, "slot-chip")).join("")
      : '<span style="color:var(--muted);font-size:13px;align-self:center">нажимай слова снизу по порядку</span>';
    bankEl.innerHTML = order.map(k =>
      '<button class="word-chip ' + (picked.indexOf(k) >= 0 ? "used" : "") + '" data-k="' + k + '">' +
      (chipKg[k] && kgOn() ? '<small>' + esc(chipKg[k]) + "</small>" : "") +
      "<b>" + esc(item.w[k]) + "</b></button>").join("");
    slotsEl.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      if (solved) return;
      picked = picked.filter(x => x !== +b.dataset.k);
      renderChips();
    });
    bankEl.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      if (solved) return;
      const k = +b.dataset.k;
      if (picked.indexOf(k) < 0) { picked.push(k); renderChips(); }
    });
    goBtn.disabled = !(picked.length === item.w.length && !solved);
  }
  renderChips();
  $("#bdHint", el).onclick = () => {
    if (solved) return;
    let at = -1;
    for (let k = 0; k < picked.length; k++) if (picked[k] !== k) { at = k; break; }
    if (at < 0 && picked.length < item.w.length) at = picked.length;
    if (at < 0) return;
    picked = picked.slice(0, at);
    picked.push(at);
    hints++;
    renderChips();
    const chip = slotsEl.querySelector('[data-k="' + at + '"]');
    if (chip) { chip.classList.add("hint-pop"); setTimeout(() => chip && chip.classList.remove("hint-pop"), 900); }
    toast("Подсказка: слово поставлено на своё место");
  };
  $("#bdSkip", el).onclick = () => ia.skipCard(answerHtmlItem({ h: item.a, p: item.p, kg: item.kg, r: item.r }));
  $("#bdRetry", el).onclick = () => { if (!solved) { picked = []; renderChips(); } };
  goBtn.onclick = () => {
    const ans = picked.map(k => item.w[k]).join("");
    if (ans === item.a) {
      solved = true;
      slotsEl.style.borderColor = "var(--ok)";
      recordItem("build", item.a, true);
      ia.ok(hints === 0 ? 8 : hints <= 2 ? 6 : 4);
      goBtn.classList.add("hidden");
      nextBtn.classList.remove("hidden");
      /* ответ-стопка повторяет хангыль и пиньинь — прячем нижние подсказки */
      const meta = $("#bdMeta", el);
      if (meta) meta.classList.add("hidden");
      $("#bdSlots", el).insertAdjacentHTML("afterend",
        '<div class="fade-up" style="margin-top:10px">' +
        zhStackHtml(item.a, item.p, item.kg, item.r, { cls: "zstack-mini" }) + "</div>");
      speak(item.a);
    } else {
      ia.miss();
      slotsEl.classList.remove("shake"); void slotsEl.offsetWidth; slotsEl.classList.add("shake");
      toast("Порядок не тот — попробуй ещё или нажми подсказку");
    }
  };
  nextBtn.onclick = () => ia.next();
};

/* --- Заполни пропуск --- */
EX.fill = function (el, item, ia, i, n) {
  let solved = false;
  el.innerHTML =
    '<div class="step-title">Вставь слово</div>' + exHead(i, n) +
    '<div class="card ex-card fade-up">' +
    situBanner() +
    '<div class="q-text">' + esc(item.q).replace("___", '<span class="blank" id="flBlank">?</span>') + "</div>" +
    '<div class="hint-ru">Фраза: <b>' + esc(item.r) + "</b></div>" +
    '<div class="opts" id="flOpts">' + shuffle(item.opts).map(o => {
      const okg = kgOfWord(o.t);
      return '<button class="opt zh" data-t="' + esc(o.t) + '">' +
        (okg && kgOn() ? '<span class="o-kg">' + esc(okg) + "</span>" : "") +
        esc(o.t) +
        "<small>" + esc(o.r) + "</small></button>";
    }).join("") + "</div>" +
    '<div id="flRes"></div>' +
    (item.kg && kgOn() ? '<div class="kg" style="margin-top:8px">' + esc(item.kg) + "</div>" : "") +
    '<div class="pinyin" style="margin-top:2px">Пиньинь: ' + esc(item.p) + "</div></div>" +
    '<div class="ex-actions"><button class="btn ghost" id="flSkip">' + ic("skip") + " Пропустить</button>" +
    '<button class="btn primary hidden block" id="flNext">Далее ' + ic("next") + "</button></div>";
  $("#flOpts", el).querySelectorAll("[data-t]").forEach(b => {
    b.onclick = () => {
      if (solved) return;
      if (b.dataset.t === item.a) {
        solved = true;
        b.classList.add("correct");
        $("#flOpts", el).querySelectorAll(".opt").forEach(x => x.disabled = true);
        const blank = $("#flBlank", el);
        blank.textContent = item.a;
        blank.classList.add("filled");
        const aOpt = item.opts.find(o => o.t === item.a);
        /* кг и пиньинь уже показаны внизу карточки — повторяем только перевод */
        $("#flRes", el).innerHTML =
          '<div class="ru fade-up" style="font-weight:700">' + (aOpt ? esc(aOpt.t) + " — " + esc(aOpt.r) : "") + "</div>";
        speak(item.q.replace("___", item.a));
        recordItem("fill", item.q, true);
        ia.ok(8);
        $("#flNext", el).classList.remove("hidden");
      } else {
        ia.miss();
        b.classList.add("wrong");
        /* подсвечиваем правильное слово зелёным и показываем перевод */
        const aOptW = item.opts.find(o => o.t === item.a);
        $("#flOpts", el).querySelectorAll(".opt").forEach(x => {
          x.disabled = true;
          if (x.dataset.t === item.a) x.classList.add("correct");
        });
        const blank = $("#flBlank", el);
        blank.textContent = item.a;
        $("#flRes", el).innerHTML =
          '<div class="ru fade-up" style="font-weight:700">' +
          (aOptW ? "Правильный ответ: " + esc(aOptW.t) + " — " + esc(aOptW.r) : "") + "</div>";
        speak(item.q.replace("___", item.a));
        $("#flNext", el).classList.remove("hidden");
      }
    };
  });
  $("#flSkip", el).onclick = () => ia.skipCard(answerHtmlItem({ h: item.q.replace("___", item.a), p: item.p, kg: item.kg, r: item.r }));
  $("#flNext", el).onclick = () => ia.next();
};

/* --- Угадай значение (ключи/иероглифы) --- */
EX.radq = function (el, item, ia, i, n) {
  let solved = false;
  const parts = item.parts
    ? '<div class="parts-chips">' + item.parts.map(pt =>
        '<span class="chip"><b>' + esc(pt.h) + "</b> " + esc(pt.p || "") + " · " + esc(pt.r) + "</span>").join("") + "</div>"
    : "";
  el.innerHTML =
    '<div class="step-title">Что это значит?</div>' + exHead(i, n) +
    '<div class="card ex-card fade-up">' +
    (wordImgHtml(item.h, "banner") || situImgHtml(curSitu(), "banner")) +
    zhStackHtml(item.h, item.p, item.kg, "", { big: true }) + parts +
    '<div class="ru q-question">Угадаете значение иероглифа?</div>' +
    '<div class="opts one" id="rdOpts">' + shuffle(item.opts).map(o =>
      '<button class="opt" data-o="' + esc(o) + '">' + esc(o) + "</button>").join("") + "</div>" +
    '<div id="rdRes"></div></div>' +
    '<div class="ex-actions"><button class="btn ghost" id="rdSkip">' + ic("skip") + " Пропустить</button>" +
    '<button class="btn primary hidden block" id="rdNext">Далее ' + ic("next") + "</button></div>";
  bindKg(el);
  $("#rdOpts", el).querySelectorAll("[data-o]").forEach(b => {
    b.onclick = () => {
      if (solved) return;
      if (b.dataset.o === item.a) {
        solved = true;
        b.classList.add("correct");
        $("#rdOpts", el).querySelectorAll(".opt").forEach(x => x.disabled = true);
        $("#rdRes", el).innerHTML =
          '<div class="card fade-up" style="margin-top:10px;background:var(--accent-soft);border:none">' +
          '<div class="ru" style="margin:0">' + esc(item.note || item.a) + "</div></div>";
        if (item.h) speak(item.h);
        recordItem("rad", item.h, true);
        ia.ok(8);
        $("#rdNext", el).classList.remove("hidden");
      } else {
        ia.miss();
        b.classList.add("wrong");
        /* подсвечиваем правильный вариант зелёным — ошибка сразу учит */
        $("#rdOpts", el).querySelectorAll(".opt").forEach(x => {
          x.disabled = true;
          if (x.dataset.o === item.a) x.classList.add("correct");
        });
        $("#rdRes", el).innerHTML =
          '<div class="card fade-up" style="margin-top:10px;background:var(--ok-soft);border:none">' +
          '<div class="listen-hint">' + ic("bulb") + " Правильный ответ подсвечен зелёным</div>" +
          '<div class="ru" style="margin:0">' + esc(item.note || item.a) + "</div></div>";
        if (item.h) speak(item.h);
        $("#rdNext", el).classList.remove("hidden");
      }
    };
  });
  $("#rdSkip", el).onclick = () => ia.skipCard(answerHtmlItem({ h: item.h, p: item.p, kg: item.kg, r: item.a, note: item.note }));
  $("#rdNext", el).onclick = () => ia.next();
};

/* --- Тоны на слух: настоящий голос + кнопка-черепаха --- */
/* Хангыль для слогов тональной разминки (единый стиль с data.js) */
const KG_SYL = { ma:"마", ta:"타", la:"라", fa:"파", ba:"파", shu:"슈", chi:"치", tian:"텐", mao:"마오", shan:"산", san:"썬", qi:"치", ren:"런", shi:"스", lai:"라이", mei:"메이", cha:"차", yu:"위", nian:"니엔", hui:"후이", xue:"쉐", zhi:"쯔", pa:"파", wo:"워", ni:"니", hao:"하오", xiao:"샤오", shui:"슈이", wu:"우", jiu:"쪼", zao:"짜오", lao:"라오", mai:"마이", leng:"렁", gou:"꺼우", hen:"헌", xie:"셰", mi:"미", bu:"부", er:"얼", si:"스", da:"따", xia:"샤", qu:"취", zuo:"쭤", ai:"아이", kuai:"쿠아이", man:"만", zi:"쯔", dui:"둬이", liu:"류", yue:"위에", re:"러", jia:"쟈", guan:"관", you:"유", ban:"반", ming:"밍", li:"리", zhu:"쭈", ku:"쿠", xin:"신" };
function kgOfToneWord(w) { return w.kg || KG_SYL[w.syl] || ""; }
EX.tones = function (el, item, ia, i, n) {
  let answered = false;
  const w = item.h ? item : toneWordFor(item.syl, item.tone); // слово для звука
  el.innerHTML =
    '<div class="step-title">Тоны на слух</div>' + exHead(i, n) +
    '<div class="card ex-card fade-up">' +
    (wordImgHtml(w.h, "banner") || situBanner()) +
    '<p style="margin:0;color:var(--muted);font-size:14px">Послушай слово и выбери тон</p>' +
    '<div class="hanzi-big" style="letter-spacing:0">' + esc(w.syl) + "</div>" +
    '<div class="audio-pair">' +
      '<button class="play-big" id="tnPlay" aria-label="Прослушать">' + ic("volume") + "</button>" +
      '<button class="play-slow" id="tnSlow" aria-label="Прослушать медленно">' + ic("turtle") + "</button></div>" +
    '<p class="mic-hint">Динамик — обычный звук · черепаха — медленно</p>' +
    '<div class="tone-btns" id="tnBtns">' + [1, 2, 3, 4].map(t =>
      '<button class="opt tone-btn" data-tone="' + t + '"><span class="tnum">' + t + "</span>" +
      '<span class="tname"><b>' + TONES[t].name + "</b><small>" + TONES[t].short + "</small></span>" +
      toneSvg(t, 44, 22) + "</button>").join("") + "</div>" +
    '<div class="tone-result" id="tnRes"></div></div>' +
    '<div class="ex-actions"><button class="btn ghost" id="tnRetry">' + ic("refresh") + " Повторить</button>" +
    '<button class="btn ghost" id="tnSkip">' + ic("skip") + " Пропустить</button>" +
    '<button class="btn primary hidden" id="tnNext">Далее ' + ic("next") + "</button></div>";
  const play = () => { if (canSpeak()) speak(w.h, S.ttsRate || 0.9); else playTone(w.tone); };
  const playSlow = () => { if (canSpeak()) speak(w.h, 0.6); else playTone(w.tone); };
  $("#tnPlay", el).onclick = play;
  $("#tnSlow", el).onclick = playSlow;
  setTimeout(play, 350);
  function mark() {
    $("#tnBtns", el).querySelector('[data-tone="' + w.tone + '"]').classList.add("correct");
    $("#tnBtns", el).querySelectorAll(".opt").forEach(x => x.disabled = true);
    $("#tnRes", el).innerHTML =
      '<div class="fade-up">' +
      zhStackHtml(w.h, markPinyin(w.syl, w.tone), kgOfToneWord(w), w.r, { big: true }) +
      '<div class="pinyin">' + TONES[w.tone].name + " — " + TONES[w.tone].short + "</div>" +
      '<div style="display:flex;justify-content:center;color:var(--accent)">' + toneSvg(w.tone, 90, 30, "contour-svg") + "</div></div>";
  }
  $("#tnBtns", el).querySelectorAll("[data-tone]").forEach(b => {
    b.onclick = () => {
      if (answered) return;
      answered = true;
      const t = +b.dataset.tone;
      const correct = t === w.tone;
      if (!correct) { b.classList.add("wrong"); ia.miss(); } else ia.ok(6);
      mark();
      $("#tnNext", el).classList.remove("hidden");
    };
  });
  $("#tnRetry", el).onclick = () => {
    if (!answered) { play(); return; }
    answered = false;
    $("#tnRes", el).innerHTML = "";
    $("#tnNext", el).classList.add("hidden");
    $("#tnBtns", el).querySelectorAll(".opt").forEach(x => { x.disabled = false; x.classList.remove("correct", "wrong"); });
    play();
  };
  $("#tnSkip", el).onclick = () => {
    if (!answered) { answered = true; ia.skip(); mark(); $("#tnNext", el).classList.remove("hidden"); }
    else ia.next();
  };
  $("#tnNext", el).onclick = () => ia.next();
};

/* Пиньинь с тоновым знаком */
const PMARK = { a: ["ā","á","ǎ","à"], o: ["ō","ó","ǒ","ò"], e: ["ē","é","ě","è"], i: ["ī","í","ǐ","ì"], u: ["ū","ú","ǔ","ù"] };
function markPinyin(syl, tone) {
  for (const ch of ["a", "o", "e"]) {
    if (syl.indexOf(ch) >= 0) return syl.replace(ch, PMARK[ch][tone - 1]);
  }
  if (syl.indexOf("i") >= 0) return syl.replace("i", PMARK.i[tone - 1]);
  if (syl.indexOf("u") >= 0) return syl.replace("u", PMARK.u[tone - 1]);
  return syl;
}

/* --- Произношение --- */
EX.speak = function (el, item, ia, i, n) {
  el.innerHTML =
    '<div class="step-title">Произнеси вслух</div>' + exHead(i, n) +
    '<div class="card ex-card fade-up">' +
    (wordImgHtml(item.h, "banner") || situBanner()) +
    zhStackHtml(item.h, item.p, item.kg, "", { big: true }) +
    '<div class="ru" style="font-weight:700">' + esc(item.r) + "</div>" +
    '<div style="margin-top:10px;display:flex;gap:8px;justify-content:center"><button class="btn ghost small" id="spListen">' + ic("volume") + " Послушать</button>" +
    '<button class="btn ghost small" id="spSlow">' + ic("turtle") + " Медленно</button></div>" +
    '<div class="mic-zone" id="spZone"><button class="mic-btn" id="spMic" aria-label="Произнеси">' + ic("mic") + "</button>" +
    '<div class="mic-hint" id="spHint">Нажми и произнеси фразу</div></div>' +
    '<div class="score-box hidden" id="spRes"></div></div>' +
    '<div class="ex-actions"><button class="btn ghost" id="spSkip">' + ic("skip") + " Пропустить</button>" +
    '<button class="btn primary hidden" id="spNext">Далее ' + ic("next") + "</button></div>";
  bindKg(el);
  const listen = () => speak(item.h);
  $("#spListen", el).onclick = listen;
  $("#spSlow", el).onclick = () => speak(item.h, 0.6);
  setTimeout(listen, 350);
  const showResult = (finalScore, out) => {
    MicFlow.renderResult($("#spRes", el), finalScore, out && out.tone, out && out.heard, out);
    ia.ok(finalScore >= 60 ? 10 : 4);
    recordItem("speak", item.h, finalScore >= 60, finalScore);
    $("#spNext", el).classList.remove("hidden");
  };
  const mic = $("#spMic", el), hint = $("#spHint", el), zone = $("#spZone", el);
  if (!MicFlow.available()) {
    /* микрофона нет совсем: самопроверка + диагностика */
    mic.style.display = "none";
    hint.textContent = "Микрофон недоступен — оцени себя честно:";
    zone.insertAdjacentHTML("beforeend",
      '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px">' +
      '<button class="btn soft small" id="spDiag">' + ic("info") + " Что не так с микрофоном</button>" +
      '<button class="btn ok small" id="spSelfOk">' + ic("check") + " Сказал верно</button>" +
      '<button class="btn ghost small" id="spSelfNo">Повторю позже</button></div>');
    $("#spDiag", el).onclick = () => openMicDiagnostics();
    $("#spSelfOk", el).onclick = () => { ia.ok(10); recordItem("speak", item.h, true, 100); $("#spNext", el).classList.remove("hidden"); };
    $("#spSelfNo", el).onclick = () => { $("#spNext", el).classList.remove("hidden"); };
    return;
  }
  let busy = false;
  mic.onclick = async () => {
    if (busy) { MicFlow.abort(); return; }
    busy = true;
    mic.classList.add("listening");
    hint.textContent = "Проверяю микрофон…";
    const out = await MicFlow.runExercise({ item: item, mic: mic, hint: hint, zone: zone });
    mic.classList.remove("listening");
    busy = false;
    if (out && out.ok) {
      hint.textContent = "Нажми и произнеси фразу";
      showResult(out.score, out);
    } else {
      hint.textContent = "Нажми и произнеси фразу";
      MicFlow.showHelp(zone, out && out.fail ? out.fail : { code: "other" },
        () => { const c = $("#micHelp", zone); if (c) c.remove(); mic.click(); });
    }
  };
  $("#spSkip", el).onclick = () => ia.skipCard(answerHtmlItem(item));
  $("#spNext", el).onclick = () => ia.next();
};

/* --- Хангыль по иероглифам: разбор реплик на части --- */
const HANZI_KG = {
  "你": "니", "好": "하오", "叫": "쟈오", "什": "선", "么": "머", "名": "밍", "字": "쯔",
  "我": "워", "李": "리", "明": "밍", "很": "헌", "高": "가오", "兴": "싱", "认": "런",
  "识": "스", "也": "예", "再": "짜이", "见": "졘", "天": "텐", "嗨": "하이", "久": "지우",
  "不": "부", "漂": "퍄오", "亮": "량", "谢": "셰", "的": "더", "汉": "한", "语": "위",
  "真": "전", "哪": "나", "里": "리", "客": "커", "气": "치", "可": "커", "以": "이",
  "帮": "방", "吗": "마", "没": "메이", "问": "원", "题": "티", "请": "칭", "给": "게이",
  "一": "이", "份": "펀", "文": "원", "件": "졘", "太": "타이", "了": "러", "今": "진",
  "下": "샤", "午": "우", "们": "먼", "开": "카이", "会": "회", "打": "다", "印": "인",
  "这": "저", "马": "마", "上": "상", "忙": "망", "是": "스", "杯": "베이",
  "水": "쇠", "喽": "로우", "最": "쬐", "近": "진", "样": "양", "非": "페이", "常": "창",
  "哈": "하", "怎": "쩐", "工": "궁", "作": "쭤", "错": "춰", "那": "나", "星": "싱", "期": "치", "三": "산",
  "生": "성", "日": "리", "晚": "완", "起": "치", "喝": "허", "大": "다", "喜": "시",
  "咖": "카", "啡": "페이", "新": "신", "年": "니엔", "恭": "궁", "发": "파",
  "财": "차이",
  /* дополнение: привязка по данным курса (сборка фраз, чипы, примеры) */
  "您": "닌", "喂": "외", "家": "쟈", "早": "짜오", "烂": "란", "他": "타", "她": "타",
  "姓": "싱", "老": "라오", "师": "스", "学": "쉬에", "中": "중", "国": "궈", "王": "왕",
  "对": "되", "关": "관", "系": "시", "棒": "방", "口": "코우", "香": "샹", "糖": "탕",
  "惨": "찬", "只": "즈", "熊": "슝", "猫": "마오", "厂": "창", "办": "반", "公": "궁",
  "室": "스", "同": "퉁", "事": "스", "经": "징", "理": "리", "程": "청", "在": "짜이",
  "需": "쉬", "要": "야오", "助": "주", "去": "취", "快": "콰이", "乐": "러", "电": "덴",
  "脑": "나오", "邮": "요우", "报": "바오", "告": "가오", "签": "쳰", "知": "즈", "道": "다오",
  "二": "얼", "四": "쓰", "五": "우", "六": "리우", "七": "치", "八": "바", "九": "지우",
  "十": "스", "岁": "쇠", "个": "거", "本": "번", "几": "지", "有": "요우", "妈": "마",
  "麻": "마", "骂": "마", "买": "마이", "茶": "차", "果": "궈", "汁": "즈", "习": "시",
  "写": "셰", "木": "무", "林": "린", "森": "선", "众": "중", "休": "시우", "噪": "짜오",
  "白": "바이", "说": "숴", "遍": "변", "极": "지", "还": "하이", "行": "싱", "吧": "바",
  "般": "반", "辆": "량", "自": "쯔", "车": "처", "后": "호우", "话": "화", "回": "회",
  "来": "라이", "预": "위", "订": "딩", "酒": "지우", "店": "덴", "春": "춘", "节": "졔",
  "红": "훙", "包": "바오", "祝": "주", "加": "쟈", "油": "요우", "吃": "츠", "豆": "도우",
  "腐": "푸", "货": "훠", "帅": "솨이", "绿": "뤼", "帽": "마오", "子": "쯔", "摸": "모",
  "鱼": "위", "主": "주", "谓": "외", "宾": "빈", "影": "잉", "院": "위안", "泪": "레이",
  "拿": "나", "闪": "산", "人": "런", "月": "위에", "山": "산", "火": "훠",
  "书": "슈", "桌": "줘", "谁": "세이", "都": "도우", "多": "둬", "父": "푸", "母": "무", "点": "덴"
};
/* Слова, чей хангыль не делится по иероглифам */
const KG_WORDS = { "知道": "즈다오", "快乐": "콰이러" };
const KG_PUNCT = /[！？。，、!?,.·—]/;
function kgSegments(zh, kg) {
  const chars = Array.from(zh || "");
  const target = (kg || "").replace(/\s+/g, "");
  if (!target) return null;
  /* 1) точная побуквенная таблица (когда вся фраза известна по буквам) */
  const exact = [];
  const acc = [];
  let ok = true;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (KG_PUNCT.test(ch)) { exact.push({ ch: ch, kg: "" }); continue; }
    if (i + 1 < chars.length && !KG_PUNCT.test(chars[i + 1]) && KG_WORDS[ch + chars[i + 1]]) {
      const w = KG_WORDS[ch + chars[i + 1]];
      exact.push({ ch: ch + chars[i + 1], kg: w });
      acc.push(w);
      i++;
      continue;
    }
    const k = HANZI_KG[ch];
    if (!k) { ok = false; break; } /* нет в таблице — перейдём к пропорциям */
    exact.push({ ch: ch, kg: k });
    acc.push(k);
  }
  if (ok && acc.join("") === target) return exact;
  /* 2) пропорциональное распределение слогов хангыля по иероглифам:
     сколько слогов в записи — столько и раздаём, чтобы хангыль
     стоял над КАЖДЫМ иероглифом, даже если точной таблицы нет */
  const toks = (kg || "").trim().split(/\s+/);
  const zi = chars.filter(ch => !KG_PUNCT.test(ch));
  if (!toks.length || !zi.length) return null;
  const out = [];
  let ti = 0, ziLeft = zi.length;
  for (const ch of chars) {
    if (KG_PUNCT.test(ch)) { out.push({ ch: ch, kg: "" }); continue; }
    let take = 0;
    if (ti < toks.length) {
      take = Math.max(1, Math.round((toks.length - ti) / Math.max(1, ziLeft)));
      if (ti + take > toks.length) take = toks.length - ti;
    }
    out.push({ ch: ch, kg: toks.slice(ti, ti + take).join("") });
    ti += take;
    ziLeft--;
  }
  return out;
}
function kgSpaced(zh, kg) {
  /* Хангыль в data.js уже разбит пробелами по слогам (как в учебнике:
     «니 하오»), поэтому выводим поле как есть. kgSegments остаётся
     только для полосы иероглиф↔хангыль в полях обводки. */
  return kg || "";
}
/* Хангыль для отдельного слова-чипа сборки фразы («니하오» над 你好) */
function chipKgFor(a, w, kg) {
  const segs = kgSegments(a, kg);
  if (!segs) return "";
  const byCh = {};
  segs.forEach(s => { if (s.kg) byCh[s.ch] = s.kg; });
  let out = "";
  for (const ch of Array.from(w || "")) {
    if (KG_PUNCT.test(ch)) continue;
    if (!byCh[ch]) return "";
    out += byCh[ch];
  }
  return out;
}

/* --- Поле обводки диалога: трафарет-иероглифы + письмо стилусом --- */
function traceInkColor() {
  const p = INK_PRESETS.find(x => x.id === S.ink) || INK_PRESETS[0];
  if (p.color) return p.color;
  return document.documentElement.getAttribute("data-theme") === "dark" ? "#e8e8e8" : "#232323";
}
function renderTracePad(host, line) {
  const chars = Array.from(line.zh || "");
  if (!chars.length) return;
  /* крупные клетки для прописей: на телефоне ~3 знака в ряду с переносом на 2–3 строки,
     на широком экране до 5; ряды выравниваем, чтобы не оставлять одиноких клеток.
     Сложные иероглифы из 2–3 ключей получают клетку почти вдвое крупнее прежней. */
  const n = chars.length;
  const boxW = Math.max(280, Math.min(host.clientWidth || 360, 560));
  const gap = 8, pad = 14;
  const want = boxW >= 470 ? 100 : boxW >= 400 ? 92 : 82;
  let perRow = Math.floor((boxW - pad * 2 + gap) / (want + gap));
  perRow = Math.max(1, Math.min(perRow, n, 5));
  let rows = Math.ceil(n / perRow);
  if (rows > 1 && n % perRow === 1 && perRow >= 3 && Math.floor(n / perRow) >= 2 && n % (perRow - 1) !== 1) perRow -= 1;
  else if (rows > 1 && n % perRow && perRow - (n % perRow) >= 2) perRow = Math.ceil(n / rows);
  rows = Math.ceil(n / perRow);
  let cell = Math.floor((boxW - pad * 2 - gap * (perRow - 1)) / perRow);
  cell = Math.min(cell, n <= 2 ? 132 : n <= 4 ? 116 : 108);
  const W = Math.min(boxW, perRow * (cell + gap) - gap + pad * 2);
  const H = rows * (cell + gap) - gap + pad * 2;

  const root = document.createElement("div");
  root.className = "tp-pad";
  const segs = kgSegments(line.zh, line.kg);
  /* тоны по колонкам полосы: пиньинь строки → слоги → тон каждого иероглифа */
  const pysT = line.p ? zsPinyinSyllables(line.p) : [];
  const ziN = segs ? segs.reduce((a, s) => a + Array.from(s.ch).filter(c => !ZS_PUNCT.test(c)).length, 0) : 0;
  const tOk = pysT.length > 0 && pysT.length === ziN;
  let siT = 0;
  const strip = segs
    ? '<div class="kg-strip">' + segs.map(s => {
        let sup = "";
        if (s.kg && tOk) {
          let t = 0;
          Array.from(s.ch).filter(c => !ZS_PUNCT.test(c)).forEach(() => { if (siT < pysT.length) t = pysT[siT++].tone; });
          sup = toneSup(t);
        }
        return s.kg ? '<span class="kgc"><i>' + esc(s.kg) + sup + "</i><b>" + esc(s.ch) + "</b></span>"
                    : '<span class="kgc kgc-p"><b>' + esc(s.ch) + "</b></span>";
      }).join("") + "</div>"
    : (line.kg ? '<div class="kg-strip kg-plain">' + esc(line.kg) + "</div>" : "");
  root.innerHTML =
    '<div class="tp-head"><span class="tp-who">' + esc(line.who) + "</span>" +
    '<span class="tp-mid"><span class="tp-p">' + esc(line.p || "") + "</span>" +
    (line.r ? '<span class="tp-r">' + esc(line.r) + "</span>" : "") + "</span>" +
    (canSpeak() ? '<button class="tp-say" data-say="' + esc(line.zh) + '" aria-label="Прослушать">' + ic("volume") + "</button>" : "") +
    "</div>" + strip +
    '<canvas aria-label="Обведи иероглифы стилусом"></canvas>' +
    '<div class="tp-tools">' +
    '<button class="btn ghost tp-undo">' + ic("undo") + " Отменить</button>" +
    '<button class="btn ghost tp-clear">' + ic("trash") + " Стереть всё</button>" +
    '<button class="btn ghost tp-ghost on">' + ic("eye") + " Трафарет</button>" +
    "</div>" +
    '<div class="tp-hint">Веди стилусом или пальцем по серым иероглифам — обводи их, чтобы запомнить написание</div>';
  host.appendChild(root);

  const cv = root.querySelector("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  cv.style.width = W + "px";
  cv.style.height = H + "px";
  const ctx = cv.getContext("2d");

  let strokes = [], ghost = true, raf = 0, drawing = false, curPts = null;

  function repaint() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    /* клетки-клеточки с пунктирными направляющими (田字格) */
    ctx.lineWidth = 1;
    ctx.strokeStyle = dark ? "rgba(233,224,206,.26)" : "rgba(72,56,40,.20)";
    for (let i = 0; i < chars.length; i++) {
      const row = (i / perRow) | 0, col = i % perRow;
      const x = pad + col * (cell + gap), y = pad + row * (cell + gap);
      ctx.beginPath();
      if (ctx.roundRect) { ctx.roundRect(x + .5, y + .5, cell - 1, cell - 1, 10); ctx.stroke(); }
      else ctx.rect(x + .5, y + .5, cell - 1, cell - 1), ctx.stroke();
      ctx.save();
      ctx.setLineDash([3.5, 5]);
      ctx.beginPath();
      ctx.moveTo(x + cell / 2, y + 4); ctx.lineTo(x + cell / 2, y + cell - 4);
      ctx.moveTo(x + 4, y + cell / 2); ctx.lineTo(x + cell - 4, y + cell / 2);
      ctx.stroke();
      ctx.restore();
    }
    /* трафарет: полупрозрачные контуры иероглифов */
    if (ghost) {
      ctx.font = '600 ' + Math.round(cell * .8) + 'px "Noto Sans SC","PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = dark ? "rgba(238,230,214,.15)" : "rgba(72,56,40,.10)";
      ctx.strokeStyle = dark ? "rgba(238,230,214,.55)" : "rgba(72,56,40,.42)";
      ctx.lineWidth = 1.3;
      for (let i = 0; i < chars.length; i++) {
        const row = (i / perRow) | 0, col = i % perRow;
        const cx = pad + col * (cell + gap) + cell / 2;
        const cy = pad + row * (cell + gap) + cell / 2 + cell * .04;
        ctx.fillText(chars[i], cx, cy);
        ctx.strokeText(chars[i], cx, cy);
      }
    }
    /* чернила пользователя */
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const ink = traceInkColor();
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    const seg = (a, b) => {
      ctx.lineWidth = (a.w + b.w) / 2;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    };
    strokes.forEach(s => {
      if (s.length === 1) { ctx.beginPath(); ctx.arc(s[0].x, s[0].y, s[0].w / 2, 0, 6.284); ctx.fill(); return; }
      for (let i = 1; i < s.length; i++) seg(s[i - 1], s[i]);
    });
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; repaint(); }); }

  function pos(e) {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height)];
  }
  function penW(e) {
    const pr = e.pressure || 0;
    if (e.pointerType === "pen") return 2.8 + Math.max(.18, pr) * 9;
    if (pr > 0 && pr < 1) return 4.5 + pr * 6;
    return 6;
  }
  cv.addEventListener("pointerdown", e => {
    if (!e.isPrimary) return;
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    drawing = true;
    const p = pos(e);
    curPts = [{ x: p[0], y: p[1], w: penW(e) }];
    strokes.push(curPts);
    schedule();
  });
  cv.addEventListener("pointermove", e => {
    if (!drawing || !curPts) return;
    e.preventDefault();
    const p = pos(e), l = curPts[curPts.length - 1];
    if (Math.hypot(p[0] - l.x, p[1] - l.y) < 1.6) return;
    curPts.push({ x: p[0], y: p[1], w: penW(e) });
    schedule();
  });
  const up = () => { drawing = false; curPts = null; };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);

  const bUndo = root.querySelector(".tp-undo");
  const bClear = root.querySelector(".tp-clear");
  const bGhost = root.querySelector(".tp-ghost");
  bUndo.onclick = () => { strokes.pop(); schedule(); };
  bClear.onclick = () => { strokes = []; schedule(); };
  bGhost.onclick = () => { ghost = !ghost; bGhost.classList.toggle("on", ghost); schedule(); };
  const say = root.querySelector(".tp-say");
  if (say) say.onclick = () => speak(say.dataset.say);

  repaint();
}

/* --- Диалог (чат) --- */
EX.dialog = function (el, step, api) {
  const item = step.d;
  let ti = 0, wrongs = 0, finished = false;
  let dlgGen = 0;   // поколение диалога: «Заново»/«Пропустить» обрывают очередь речи
  el.innerHTML =
    '<div class="step-title">Диалог: ' + esc(item.title) + "</div>" +
    '<div class="card ex-card fade-up" style="text-align:left;padding:14px">' +
    situBanner() +
    '<div class="chat" id="chBox"></div>' +
    '<div class="chat-opts" id="chOpts"></div></div>' +
    '<div class="ex-actions"><button class="btn ghost" id="chRetry">' + ic("refresh") + " Заново</button>" +
    '<button class="btn ghost" id="chWriteBtn">' + ic("edit") + " Прописать</button>" +
    '<button class="btn ghost" id="chSkip">' + ic("skip") + " Пропустить</button>" +
    '<button class="btn primary hidden" id="chNext">Далее ' + ic("next") + "</button></div>";
  const actions = el.querySelector(".ex-actions");
  const box = $("#chBox", el), optsEl = $("#chOpts", el);
  function bindSay(scope) {
    scope.querySelectorAll("[data-say]").forEach(b => b.onclick = () => speak(b.dataset.say));
  }
  function renderOpts(turn) {
    optsEl.innerHTML = "";
    shuffle(turn.opts).forEach(o => {
      const b = document.createElement("button");
      b.className = "opt";
      const okg = kgOn() && o.kg ? '<span class="o-kg">' + esc(o.kg) + "</span>" : "";
      b.innerHTML = okg +
        '<span class="o-zh">' + esc(o.t) + "</span>" +
        '<span class="o-sub">' + esc(o.p || "") + "</span>" +
        (o.r ? '<span class="o-ru">' + esc(o.r) + "</span>" : "");
      b.onclick = () => {
        if (b.classList.contains("dim")) return;
        if (o.ok) pick(b, o);
        else {
          wrongs++;
          b.classList.add("wrong", "dim");
          toast("Носитель не понял — выбери другой вариант");
        }
      };
      optsEl.appendChild(b);
    });
  }
  function pick(btn, o) {
    dlgGen++;
    const gen = dlgGen;
    optsEl.innerHTML = "";
    const b = document.createElement("div");
    b.className = "bubble user";
    b.innerHTML = zhStackHtml(o.t, o.p, o.kg, o.r, { cls: "zstack-bub" }) +
      (canSpeak() ? '<button class="say" data-say="' + esc(o.t) + '">' + ic("volume") + "</button>" : "");
    box.appendChild(b);
    bindSay(b);
    if (btn) btn.classList.add("correct");
    ti++;
    if (ti >= item.turns.length) {
      finishDialogue();
      if (canSpeak() && S.autoSpeak) speak(o.t);   // озвучиваем и свою карточку
    } else {
      /* своя реплика звучит первой, реплика собеседника — после неё */
      const next = () => { if (gen !== dlgGen) return; setTimeout(() => addBot(item.turns[ti]), 350); };
      if (canSpeak() && S.autoSpeak) speak(o.t, null, next);
      else setTimeout(() => addBot(item.turns[ti]), 650);
    }
    setTimeout(() => b.scrollIntoView({ behavior: "smooth", block: "end" }), 60);
  }
  /* --- Секция прописи диалога: трафарет каждой реплики --- */
  function renderDialogWriting(scroll) {
    let sec = $("#chWrite", el);
    if (!sec) {
      const lines = [];
      item.turns.forEach(t => {
        lines.push({ zh: t.bot, p: t.p, kg: t.kg, r: t.r, who: "носитель" });
        if (t.opts) {
          const ok = t.opts.find(o => o.ok);
          if (ok) lines.push({ zh: ok.t, p: ok.p, kg: ok.kg, r: ok.r, who: "ты" });
        }
      });
      sec = document.createElement("div");
      sec.className = "card fade-up dw-card";
      sec.id = "chWrite";
      sec.innerHTML =
        '<div class="dw-title">' + ic("edit") + " Пропиши весь диалог</div>" +
        '<div class="dw-sub">Под каждой репликой — трафарет: обведи иероглифы стилусом, чтобы запомнить, как они пишутся</div>';
      el.insertBefore(sec, actions);
      lines.forEach(L => {
        const host = document.createElement("div");
        sec.appendChild(host);
        renderTracePad(host, L);
      });
    }
    if (scroll) setTimeout(() => sec.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }
  function finishDialogue() {
    if (finished) return;
    finished = true;
    api.ok(wrongs === 0 ? 12 : 6);
    const b = document.createElement("div");
    b.className = "bubble bot fade-up";
    b.innerHTML = "对话结束！ " + (wrongs === 0 ? "Диалог пройден идеально!" : "Диалог пройден, ошибок: " + wrongs);
    box.appendChild(b);
    $("#chNext", el).classList.remove("hidden");
    $("#chRetry", el).classList.add("hidden");
    $("#chSkip", el).classList.add("hidden");
    setTimeout(() => b.scrollIntoView({ behavior: "smooth", block: "end" }), 60);
    renderDialogWriting(false);
  }
  function addBot(turn) {
    const t = document.createElement("div");
    t.className = "typing";
    t.textContent = "…";
    box.appendChild(t);
    setTimeout(() => {
      t.className = "bubble bot fade-up";
      t.innerHTML = zhStackHtml(turn.bot, turn.p, turn.kg, turn.r, { cls: "zstack-bub" }) +
        (canSpeak() ? '<button class="say" data-say="' + esc(turn.bot) + '">' + ic("volume") + "</button>" : "") +
        favBtnHtml(turn.bot, { p: turn.p, kg: turn.kg, r: turn.r }, "bubble-fav");
      bindSay(t);
      bindFav(t);
      if (S.autoSpeak) speak(turn.bot);
      if (turn.opts) renderOpts(turn);
      else finishDialogue();
      setTimeout(() => t.scrollIntoView({ behavior: "smooth", block: "end" }), 60);
    }, 500);
  }
  $("#chRetry", el).onclick = () => { dlgGen++; ti = 0; wrongs = 0; finished = false; box.innerHTML = ""; optsEl.innerHTML = ""; const wr = $("#chWrite", el); if (wr) wr.remove(); $("#chNext", el).classList.add("hidden"); $("#chRetry", el).classList.remove("hidden"); $("#chSkip", el).classList.remove("hidden"); addBot(item.turns[0]); };
  $("#chWriteBtn", el).onclick = () => renderDialogWriting(true);
  $("#chSkip", el).onclick = () => {
    dlgGen++;
    api.ok(4);
    box.innerHTML = "";
    optsEl.innerHTML = "";
    item.turns.forEach(t => {
      box.insertAdjacentHTML("beforeend",
        '<div class="bubble bot">' + zhStackHtml(t.bot, t.p, t.kg, t.r, { cls: "zstack-bub" }) + "</div>");
      if (t.opts) {
        const ok = t.opts.find(o => o.ok);
        if (ok) box.insertAdjacentHTML("beforeend",
          '<div class="bubble user">' + zhStackHtml(ok.t, ok.p, ok.kg, ok.r, { cls: "zstack-bub" }) + "</div>");
      }
    });
    $("#chNext", el).classList.remove("hidden");
    $("#chSkip", el).classList.add("hidden");
    $("#chRetry", el).classList.add("hidden");
    renderDialogWriting(false);
  };
  $("#chNext", el).onclick = () => api.next();
  addBot(item.turns[0]);
};

/* --- Счётные слова --- */
EX.clf = function (el, item, ia, i, n) {
  let solved = false;
  el.innerHTML =
    '<div class="step-title">Счётное слово</div>' + exHead(i, n) +
    '<div class="card ex-card fade-up">' +
    situBanner() +
    '<div class="q-text">一 <span class="blank" id="cfBlank">?</span> ' + esc(item.n) + "</div>" +
    '<div class="hint-ru">Слово: <b>' + esc(item.r) + "</b></div>" +
    '<div class="pinyin" style="margin-top:2px">' + esc(item.p) + (item.kg ? " · " + esc(item.kg) : "") + "</div>" +
    '<div class="opts" id="cfOpts">' + shuffle(item.opts).map(o => {
        const ci = CLASSIFIER_INFO[o] || {};
        return '<button class="opt zh" data-t="' + esc(o) + '">' +
          (ci.kg && kgOn() ? '<span class="o-kg">' + esc(ci.kg) + "</span>" : "") +
          esc(o) +
          "<small>" + esc(ci.r || "") + "</small></button>";
      }).join("") + "</div>" +
    '<div id="cfRes"></div></div>' +
    '<div class="ex-actions"><button class="btn ghost" id="cfSkip">' + ic("skip") + " Пропустить</button>" +
    '<button class="btn primary hidden block" id="cfNext">Далее ' + ic("next") + "</button></div>";
  $("#cfOpts", el).querySelectorAll("[data-t]").forEach(b => {
    b.onclick = () => {
      if (solved) return;
      if (b.dataset.t === item.a) {
        solved = true;
        b.classList.add("correct");
        $("#cfOpts", el).querySelectorAll(".opt").forEach(x => x.disabled = true);
        const bl = $("#cfBlank", el);
        bl.textContent = item.a;
        bl.classList.add("filled");
        const ci = CLASSIFIER_INFO[item.a] || {};
        const clfNote = "Счётное слово " + item.a + " («" + (ci.p || "") + " · " + (ci.kg || "") + "») — " + (ci.r || "");
        $("#cfRes", el).innerHTML =
          '<div class="hanzi-mid fade-up" style="margin-top:10px">一' + esc(item.a) + esc(item.n) + "</div>" +
          '<div class="pinyin fade-up">Звучание: ' + esc((ci.c || "yì") + " " + (ci.p || "") + " " + item.p) + "</div>" +
          '<div class="kg fade-up">Хангыль: ' + esc(["이", ci.kg || "", item.kg || ""].filter(Boolean).join(" ")) + "</div>" +
          '<div class="ru fade-up">' + esc(item.note) + "</div>" +
          '<div class="hint-ru fade-up" style="margin-top:10px">' + esc(clfNote) + "</div>";
        speak("一" + item.a + item.n);
        ia.ok(8);
        $("#cfNext", el).classList.remove("hidden");
      } else {
        ia.miss();
        b.classList.add("wrong");
        b.disabled = true;
      }
    };
  });
  $("#cfSkip", el).onclick = () => {
    const ci = CLASSIFIER_INFO[item.a] || {};
    ia.skipCard(
      '<div class="hanzi-mid">一' + esc(item.a) + esc(item.n) + "</div>" +
      '<div class="pinyin">Звучание: ' + esc((ci.c || "yì") + " " + (ci.p || "") + " " + item.p) + "</div>" +
      kgBlock(["이", ci.kg || "", item.kg || ""].filter(Boolean).join(" ")) +
      '<div class="ru">' + esc(item.note) + "</div>");
  };
  $("#cfNext", el).onclick = () => ia.next();
};

/* ============================================================
   12б. НОВЫЕ ШАГИ УРОВНЯ 7 «ЖИВОЙ КИТАЙСКИЙ»
   ------------------------------------------------------------
   listen   — аудирование: опорное слово подсвечивается во фразе,
              смысл выбирается без дословного перевода.
   keybuild — мини-игра «собери значение по ключу»: два ключа
              из банка складываются в иероглиф, смысл выводится.
   situ     — подбор уместной фразы под ситуацию + культурный
              подтекст (почему носитель говорит именно так).
   ============================================================ */

/* --- Аудирование с подсветкой опорного слова --- */
EX.listen = function (el, step, api) {
  const items = step.items;
  const st = { ok: 0, miss: 0 };
  let i = 0;
  function show() {
    const it = items[i];
    let solved = false;
    const opts = shuffle(it.opts); // перемешанный массив смыслов
    /* правильный смысл ищем ПО ЗНАЧЕНИЮ: индекс it.a — из исходного
       массива, а после перемешивания позиция меняется. Так клик по
       верному смыслу всегда засчитывается, а при ошибке зелёным
       подсвечивается настоящий правильный вариант. */
    const okMeaning = it.opts[it.a];
    const okIdx = opts.findIndex(o => String(o) === String(okMeaning));
    /* фраза с подсветкой опорного слова */
    const zh = String(it.h || "");
    const key = String(it.key || "");
    let zhHtml = esc(zh);
    if (key && zh.indexOf(key) >= 0) zhHtml = zhHtml.replace(esc(key), '<mark class="listen-key">' + esc(key) + "</mark>");
    el.innerHTML =
      '<div class="step-title">' + esc(step.title) + "</div>" + exHead(i, items.length) +
      '<div class="card ex-card fade-up listen-card">' +
      '<p class="mic-hint">Слушай фразу и найди опорное слово — оно задаёт смысл всего разговора</p>' +
      '<div class="hanzi-big listen-zh">' + zhHtml + "</div>" +
      (kgOn() && it.kg ? '<div class="kg">' + esc(it.kg) + "</div>" : "") +
      '<div class="audio-pair">' +
        '<button class="play-big" id="lsPlay" aria-label="Прослушать">' + ic("volume") + "</button>" +
        '<button class="play-slow" id="lsSlow" aria-label="Прослушать медленно">' + ic("turtle") + "</button></div>" +
      '<p class="mic-hint">Выбери смысл фразы — без дословного перевода</p>' +
      '<div class="opts one" id="lsOpts">' + opts.map((o, k) =>
        '<button class="opt" data-k="' + k + '">' + esc(o) + "</button>").join("") + "</div>" +
      '<div id="lsRes"></div></div>' +
      '<div class="ex-actions"><button class="btn ghost" id="lsSkip">' + ic("skip") + " Пропустить</button>" +
      '<button class="btn primary hidden block" id="lsNext">Далее ' + ic("next") + "</button></div>";
    updateScoreChip(el, st);
    const listenResultHtml = () =>
      '<div class="fade-up listen-note">' +
      '<div class="listen-key-line"><b class="listen-chip">' + esc(it.key) + "</b>" +
      '<span class="pinyin">' + esc(it.keyP || "") + "</span>" +
      (canSpeak() ? '<button class="say" data-say="' + esc(it.key) + '">' + ic("volume") + "</button>" : "") + "</div>" +
      '<div class="ru">' + esc(it.keyR || "") + "</div>" +
      '<div class="listen-fav">' + favBtnHtml(it.h, { p: it.p, kg: it.kg, r: it.r }) +
      '<small>звёздочка — в блок «Поиск»</small></div></div>';
    const play = () => speak(it.h);
    setTimeout(play, 350);
    $("#lsPlay", el).onclick = play;
    $("#lsSlow", el).onclick = () => speak(it.h, 0.6);
    $("#lsOpts", el).querySelectorAll("[data-k]").forEach(b => {
      b.onclick = () => {
        if (solved) return;
        solved = true;
        const k = +b.dataset.k;
        $("#lsOpts", el).querySelectorAll(".opt").forEach(x => x.disabled = true);
        if (k === okIdx) {
          b.classList.add("correct");
          st.ok++;
          api.ok(10);
          recordItem("listen", it.h, true);
          $("#lsRes", el).innerHTML = '<div class="fade-up listen-note">' + listenResultHtml() + "</div>";
          speak(it.key);
        } else {
          b.classList.add("wrong");
          st.miss++;
          api.miss();
          recordItem("listen", it.h, false);
          /* подсвечиваем правильный вариант зелёным и даём подсказку
             в тексте: смысл + опорное слово, чтобы привыкать к написаному */
          const okBtn = $("#lsOpts", el).querySelector('[data-k="' + okIdx + '"]');
          if (okBtn) okBtn.classList.add("correct");
          $("#lsRes", el).innerHTML =
            '<div class="fade-up listen-note listen-miss">' +
            '<div class="listen-hint">' + ic("bulb") + " Правильный ответ подсвечен зелёным — прочитай его, чтобы привыкнуть к смыслу фразы</div>" +
            '<div class="ru listen-ok-line">' + esc(okMeaning) + "</div>" +
            listenResultHtml() + "</div>";
          speak(it.key);
        }
        updateScoreChip(el, st);
        bindFav(el);          // звёздочка в результате появилась сейчас — привязываем
        $("#lsNext", el).classList.remove("hidden");
      };
    });
    bindFav(el);
    $("#lsSkip", el).onclick = () => api.skipCard(answerHtmlItem({ h: it.h, p: it.p, kg: it.kg, r: it.r }));
    $("#lsNext", el).onclick = () => { i++; if (i >= items.length) api.next(); else show(); window.scrollTo({ top: 0 }); };
  }
  show();
};

/* --- Мини-игра «собери значение по ключу» --- */
EX.keybuild = function (el, step, api) {
  const items = step.items;
  let i = 0;
  function show() {
    const it = items[i];
    let picked = [], solved = false, hinted = false;
    el.innerHTML =
      '<div class="step-title">' + esc(step.title) + "</div>" + exHead(i, items.length) +
      '<div class="card ex-card fade-up kb-card">' +
      '<p class="mic-hint">Собери иероглиф из двух ключей — смысл сложится из деталей</p>' +
      '<div class="kb-slots" id="kbSlots">' +
        '<span class="kb-slot" data-p="0"><b>?</b></span>' +
        '<span class="kb-plus">+</span>' +
        '<span class="kb-slot" data-p="1"><b>?</b></span>' +
        '<span class="kb-eq">=</span>' +
        '<span class="kb-target">' + esc(it.h) + "</span></div>" +
      '<div class="kb-bank" id="kbBank">' + shuffle(it.bank).map(k =>
        '<button class="word-chip kb-chip" data-k="' + esc(k) + '">' +
        (kgOn() && kgOfWord(k) ? "<small>" + esc(kgOfWord(k)) + "</small>" : "") +
        "<b>" + esc(k) + "</b></button>").join("") + "</div>" +
      '<div id="kbRes"></div></div>' +
      '<div class="ex-actions"><button class="btn ghost" id="kbHint">' + ic("bulb") + " Подсказка</button>" +
      '<button class="btn ghost" id="kbSkip">' + ic("skip") + " Пропустить</button>" +
      '<button class="btn primary hidden block" id="kbNext">Далее ' + ic("next") + "</button></div>";
    const slots = $("#kbSlots", el), bank = $("#kbBank", el);
    function refresh() {
      slots.querySelectorAll(".kb-slot").forEach(s => {
        const p = +s.dataset.p;
        s.innerHTML = "<b>" + (picked[p] ? esc(picked[p]) : "?") + "</b>";
        s.classList.toggle("filled", !!picked[p]);
      });
      bank.querySelectorAll("[data-k]").forEach(b => b.classList.toggle("used", picked.indexOf(b.dataset.k) >= 0));
    }
    function finish() {
      solved = true;
      const kgHtml = kgOn() && it.kg ? '<div class="kg">' + esc(it.kg) + "</div>" : "";
      $("#kbRes", el).innerHTML =
        '<div class="fade-up" style="margin-top:12px">' + kgHtml +
        '<div class="pinyin">Пиньинь: ' + esc(it.p) + " · " + esc(it.r) + "</div>" +
        '<div class="ru kb-note">' + esc(it.note || "") + "</div>" +
        '<div class="listen-fav">' + favBtnHtml(it.h, { p: it.p, kg: it.kg, r: it.r }) +
        '<small>звёздочка — в блок «Поиск»</small></div></div>';
      speak(it.h);
      recordItem("keybuild", it.h, true);
      api.ok(hinted ? 6 : 10);
      $("#kbNext", el).classList.remove("hidden");
      bindFav(el);
    }
    bank.querySelectorAll("[data-k]").forEach(b => {
      b.onclick = () => {
        if (solved) return;
        const k = b.dataset.k;
        if (picked.indexOf(k) >= 0) return;
        const need = it.keys[picked.length];
        if (k === need) {
          picked.push(k);
          refresh();
          if (picked.length === 2) finish();
        } else {
          api.miss();
          b.classList.add("shake");
          setTimeout(() => b.classList.remove("shake"), 600);
          toast("Этот ключ не подходит — посмотри на форму иероглифа");
        }
      };
    });
    $("#kbHint", el).onclick = () => {
      if (solved) return;
      hinted = true;
      const need = it.keys[picked.length];
      const chip = bank.querySelector('[data-k="' + need + '"]');
      if (chip) { chip.classList.add("hint-pop"); setTimeout(() => chip && chip.classList.remove("hint-pop"), 900); }
      toast("Подсказка: следующий ключ — " + need);
    };
    $("#kbSkip", el).onclick = () => api.skipCard(answerHtmlItem({ h: it.h, p: it.p, kg: it.kg, r: it.r, note: it.note }));
    $("#kbNext", el).onclick = () => { i++; if (i >= items.length) api.next(); else show(); window.scrollTo({ top: 0 }); };
  }
  show();
};

/* --- Подбор фразы под ситуацию + культурный подтекст --- */
EX.situ = function (el, step, api) {
  const items = step.items;
  const st = { ok: 0, miss: 0 };
  let i = 0;
  function show() {
    const it = items[i];
    let solved = false;
    const opts = shuffle(it.opts); // перемешанный массив — индексы кликов смотрят в него
    el.innerHTML =
      '<div class="step-title">' + esc(step.title) + "</div>" + exHead(i, items.length) +
      '<div class="card ex-card fade-up situ-card">' +
      '<div class="situ-q">' + ic("chat") + " " + esc(it.q) + "</div>" +
      '<div class="opts one" id="stOpts">' + opts.map((o, k) =>
        '<button class="opt situ-opt" data-k="' + k + '">' +
        (kgOn() && kgOfWord(o.t) ? '<span class="o-kg">' + esc(kgOfWord(o.t)) + "</span>" : "") +
        '<span class="o-zh">' + esc(o.t) + "</span>" +
        '<span class="o-sub">' + esc(o.r) + "</span></button>").join("") + "</div>" +
      '<div id="stRes"></div></div>' +
      '<div class="ex-actions"><button class="btn ghost" id="stSkip">' + ic("skip") + " Пропустить</button>" +
      '<button class="btn primary hidden block" id="stNext">Далее ' + ic("next") + "</button></div>";
    updateScoreChip(el, st);
    $("#stOpts", el).querySelectorAll("[data-k]").forEach(b => {
      b.onclick = () => {
        if (solved) return;
        solved = true;
        const k = +b.dataset.k;
        const o = opts[k];
        if (o.ok) {
          b.classList.add("correct");
          $("#stOpts", el).querySelectorAll(".opt").forEach(x => x.disabled = true);
          st.ok++;
          api.ok(10);
          recordItem("situ", it.q, true);
          const okOpt = o;
          $("#stRes", el).innerHTML =
            '<div class="fade-up situ-note">' +
            '<div class="situ-note-title">' + ic("bulb") + " Культурный подтекст</div>" +
            '<div class="ru">' + esc(it.note || "") + "</div>" +
            '<div class="listen-fav">' + favBtnHtml(okOpt.t, { p: "", kg: kgOfWord(okOpt.t), r: okOpt.r }) +
            '<small>звёздочка — в блок «Поиск»</small></div></div>';
          speak(okOpt.t.replace(/[！。？，]/g, " "));
        } else {
          b.classList.add("wrong");
          st.miss++;
          api.miss();
          recordItem("situ", it.q, false);
          /* подсвечиваем правильный вариант зелёным + объясняем, почему
             носитель скажет именно так — ошибка сразу превращается в урок */
          const okOpt = opts.find(x => x.ok);
          const okBtn = $("#stOpts", el).querySelectorAll("[data-k]")[opts.indexOf(okOpt)];
          if (okBtn) okBtn.classList.add("correct");
          $("#stOpts", el).querySelectorAll(".opt").forEach(x => x.disabled = true);
          $("#stRes", el).innerHTML =
            '<div class="fade-up situ-note situ-miss">' +
            '<div class="listen-hint">' + ic("bulb") + " Правильный ответ подсвечен зелёным — в этой ситуации носитель скажет " +
            (okOpt ? "<b>" + esc(okOpt.t) + "</b> (" + esc(okOpt.r) + ")" : "по-другому") + "</div>" +
            '<div class="situ-note-title">' + ic("bulb") + " Культурный подтекст</div>" +
            '<div class="ru">' + esc(it.note || "") + "</div></div>";
          if (okOpt) speak(okOpt.t.replace(/[！。？，]/g, " "));
        }
        updateScoreChip(el, st);
        bindFav(el);          // звёздочка в результате появилась сейчас — привязываем
        $("#stNext", el).classList.remove("hidden");
      };
    });
    bindFav(el);
    $("#stSkip", el).onclick = () => {
      const ok = it.opts.find(o => o.ok) || it.opts[0];
      api.skipCard(answerHtmlItem({ h: ok.t, p: "", kg: kgOfWord(ok.t), r: ok.r, note: it.note }));
    };
    $("#stNext", el).onclick = () => { i++; if (i >= items.length) api.next(); else show(); window.scrollTo({ top: 0 }); };
  }
  show();
};

/* --- Переключатель регистров: «Офис ↔ Дружеская вечеринка».
       Одна мысль — как меняется фраза с сменой обстановки.
       Мягкая смена: плавное растворение, без мигания --- */
EX.regs = function (el, step, api) {
  const scenes = step.scenes;
  let si = 0;
  let party = false;   // false = Офис, true = Дружеская вечеринка
  function show() {
    const sc = scenes[si];
    const side = party ? sc.on : sc.off;
    el.innerHTML =
      '<div class="step-title">' + esc(step.title) + "</div>" + exHead(si, scenes.length) +
      '<div class="card regs-card fade-up">' +
      '<div class="regs-kicker">' + esc(sc.label) + " · одна мысль — два регистра" + "</div>" +
      '<div class="regs-switch' + (party ? " party" : "") + '" id="rgSwitch">' +
      '<button class="' + (!party ? "on" : "") + '" data-r="off">Офис</button>' +
      '<button class="' + (party ? "on" : "") + '" data-r="on">Дружеская вечеринка</button></div>' +
      '<div class="regs-scene"><div class="regs-bubble" id="rgBubble">' +
      '<div class="rb-zh">' + esc(side.h) + "</div>" +
      '<div class="rb-p">' + esc(side.p) + (kgOn() && side.kg ? " · " + esc(side.kg) : "") + "</div>" +
      '<div class="rb-r">' + esc(side.r) + "</div></div>" +
      (canSpeak() ? '<div class="ex-actions" style="justify-content:center;margin-top:10px"><button class="btn ghost small" data-say="' + esc(side.h) + '">' + ic("volume") + " Прослушать</button></div>" : "") +
      "</div>" +
      '<div class="regs-note">' + ic("bulb") + " " + esc(sc.note) + "</div>" +
      '<div class="ex-actions"><button class="btn ghost" id="rgSkip">' + ic("skip") + " Пропустить</button>" +
      '<button class="btn primary block" id="rgNext">' + (si + 1 < scenes.length ? "Дальше" : "Закончить") + " " + ic("next") + "</button></div></div>";
    $$("#rgSwitch [data-r]", el).forEach(b => {
      b.onclick = () => {
        const want = b.dataset.r === "on";
        if (want === party) return;
        party = want;
        api.ok(4);
        const bub = $("#rgBubble", el);
        if (bub) bub.classList.add("swap");
        setTimeout(show, 260);          // плавная смена фразы
        recordItem("regs", sc.label, true);
      };
    });
    $$("[data-say]", el).forEach(b => b.onclick = () => speak(b.dataset.say));
    $("#rgNext", el).onclick = () => { si++; if (si >= scenes.length) api.next(); else { show(); window.scrollTo({ top: 0 }); } };
    $("#rgSkip", el).onclick = () => api.skipCard("");
  }
  show();
};

/* --- Мини-практика «Босс-уровень»: услышь слово → дострой смысл.
       Режим «без текста»: играет аудио, на экране — только
       карточки-реакции с иероглифами и переводом (без пиньиня).
       Тренирует понимание беглой речи без опоры на текст --- */
EX.listenboss = function (el, step, api) {
  const items = step.items;
  const st = { ok: 0, miss: 0 };
  let i = 0;
  function show() {
    const it = items[i];
    let solved = false;
    const opts = shuffle(it.opts); // [{t, r, ok}]
    el.innerHTML =
      '<div class="step-title">' + esc(step.title) + "</div>" + exHead(i, items.length) +
      '<div class="card ex-card fade-up lb-card listen-card">' +
      '<p class="lb-q">' + ic("wave") + " Услышь фразу и выбери правильную реакцию — без текста и пиньиня</p>" +
      '<div class="audio-pair" style="justify-content:center">' +
      '<button class="play-big" id="lbPlay" aria-label="Прослушать">' + ic("volume") + "</button>" +
      '<button class="play-slow" id="lbSlow" aria-label="Прослушать медленно">' + ic("turtle") + "</button></div>" +
      '<div class="lb-opts" id="lbOpts">' + opts.map((o, k) =>
        '<button class="opt" data-k="' + k + '">' +
        (kgOn() ? '<span class="o-kg">' + esc(kgOfWord(o.t) || "") + "</span>" : "") +
        '<span class="o-zh">' + esc(o.t) + "</span>" +
        '<span class="o-sub">' + esc(o.r) + "</span></button>").join("") + "</div>" +
      '<div id="lbRes"></div></div>' +
      '<div class="ex-actions"><button class="btn ghost" id="lbSkip">' + ic("skip") + " Пропустить</button>" +
      '<button class="btn primary hidden block" id="lbNext">Далее ' + ic("next") + "</button></div>";
    updateScoreChip(el, st);
    const play = () => speak(it.audio);
    setTimeout(play, 400);
    $("#lbPlay", el).onclick = play;
    $("#lbSlow", el).onclick = () => speak(it.audio, 0.6);
    $("#lbOpts", el).querySelectorAll("[data-k]").forEach(b => {
      b.onclick = () => {
        if (solved) return;
        solved = true;
        const k = +b.dataset.k;
        const o = opts[k];
        if (o.ok) {
          b.classList.add("correct");
          $("#lbOpts", el).querySelectorAll(".opt").forEach(x => x.disabled = true);
          st.ok++;
          api.ok(10);
          recordItem("listenboss", it.audio, true);
          $("#lbRes", el).innerHTML =
            '<div class="fade-up lb-reveal">' +
            '<div class="rb-zh">' + esc(it.audio) + "</div>" +
            '<div class="pinyin">' + esc(it.p || "") + "</div>" +
            '<div class="ru">' + esc(it.exp || "") + "</div>" +
            '<div class="listen-fav">' + favBtnHtml(it.audio, { p: it.p, kg: "", r: it.exp }) +
            "<small>звёздочка — в блок «Поиск»</small></div></div>";
          speak(it.audio);
        } else {
          b.classList.add("wrong");
          st.miss++;
          api.miss();
          recordItem("listenboss", it.audio, false);
          /* правильная реакция подсвечивается зелёным и раскрывается
             текстом — так ошибка сразу учит, а не только отмахивается */
          const okOpt = opts.find(x => x.ok);
          const okBtn = $("#lbOpts", el).querySelector('[data-k="' + opts.indexOf(okOpt) + '"]');
          if (okBtn) okBtn.classList.add("correct");
          $("#lbOpts", el).querySelectorAll(".opt").forEach(x => x.disabled = true);
          $("#lbRes", el).innerHTML =
            '<div class="fade-up lb-reveal lb-miss">' +
            '<div class="listen-hint">' + ic("bulb") + " Правильная реакция подсвечена зелёным: " +
            (okOpt ? "<b>" + esc(okOpt.t) + "</b> (" + esc(okOpt.r) + ")" : "") + "</div>" +
            '<div class="rb-zh">' + esc(it.audio) + "</div>" +
            '<div class="pinyin">' + esc(it.p || "") + "</div>" +
            '<div class="ru">' + esc(it.exp || "") + "</div>" +
            '<div class="listen-fav">' + favBtnHtml(it.audio, { p: it.p, kg: "", r: it.exp }) +
            "<small>звёздочка — в блок «Поиск»</small></div></div>";
          speak(it.audio);
        }
        updateScoreChip(el, st);
        bindFav(el);
        $("#lbNext", el).classList.remove("hidden");
      };
    });
    bindFav(el);
    $("#lbSkip", el).onclick = () => api.skipCard(answerHtmlItem({ h: it.audio, p: it.p, kg: "", r: it.exp }));
    $("#lbNext", el).onclick = () => { i++; if (i >= items.length) api.next(); else show(); window.scrollTo({ top: 0 }); };
  }
  show();
};

/* --- Тест-погружение: вопрос из 20, после ответа — выжимка с пояснением --- */
EX.deepquizItem = function (el, q, ia, i, n) {
  let solved = false;
  const zhCjk = /[\u4e00-\u9fff]/.test(q.zh);
  el.innerHTML =
    '<div class="step-title">Тест-погружение</div>' + exHead(i, n) +
    '<div class="card ex-card fade-up">' +
    (wordImgHtml(q.zh, "banner") || situBanner()) +
    '<div class="q-text dq-q">' + esc(q.q) + "</div>" +
    '<div class="opts one" id="dqOpts">' + q.opts.map((o, k) =>
      '<button class="opt" data-k="' + k + '">' + esc(o) + "</button>").join("") + "</div>" +
    '<div id="dqRes"></div></div>' +
    '<div class="ex-actions"><button class="btn ghost" id="dqSkip">' + ic("skip") + " Пропустить</button>" +
    '<button class="btn primary hidden block" id="dqNext">Дальше ' + ic("next") + "</button></div>";
  bindKg(el);
  function reveal(chooseIdx) {
    $("#dqOpts", el).querySelectorAll(".opt").forEach((x, k) => {
      x.disabled = true;
      if (k === q.ok) x.classList.add("correct");
      else if (k === chooseIdx) x.classList.add("wrong");
    });
    $("#dqRes", el).innerHTML =
      '<div class="dq-answer fade-up">' +
      zhStackHtml(q.zh, q.p, q.kg, "") +
      (zhCjk && canSpeak() ? '<div class="dq-listen"><button class="btn ghost small" id="dqSay">' +
        ic("volume") + " Прослушать выражение ещё раз</button></div>" : "") +
      '<div class="dq-exp">' + esc(q.exp) + "</div></div>";
    if (zhCjk) {
      const b = $("#dqSay", el);
      if (b) b.onclick = () => speak(q.zh);
      speak(q.zh);
    }
    $("#dqNext", el).classList.remove("hidden");
  }
  $("#dqOpts", el).querySelectorAll("[data-k]").forEach(b => {
    b.onclick = () => {
      if (solved) return;
      solved = true;
      const k = +b.dataset.k;
      if (k === q.ok) { ia.ok(8); recordItem("deep", q.zh, true); }
      else { ia.miss(); recordItem("deep", q.zh, false); }
      reveal(k);
    };
  });
  $("#dqSkip", el).onclick = () => {
    if (!solved) { solved = true; ia.skip(); reveal(-1); }
    else ia.next();
  };
  $("#dqNext", el).onclick = () => ia.next();
};

/* ============================================================
   13. ПРОПИСИ (Hanzi Hero: порядок черт + проверка)
   ============================================================ */
function svgPts(pts, w, h) {
  return pts.map(p => (p[0] * w / 100).toFixed(2) + "," + (p[1] * h / 100).toFixed(2)).join(" ");
}
function distToSeg(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  if (!l2) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}
function distToPoly(p, poly) {
  let m = Infinity;
  for (let i = 0; i < poly.length - 1; i++) m = Math.min(m, distToSeg(p, poly[i], poly[i + 1]));
  if (poly.length === 1) m = Math.hypot(p[0] - poly[0][0], p[1] - poly[0][1]);
  return m;
}
function polyLen(poly) {
  let s = 0;
  for (let i = 0; i < poly.length - 1; i++) s += Math.hypot(poly[i + 1][0] - poly[i][0], poly[i + 1][1] - poly[i][1]);
  return s;
}
function polyPointAt(poly, frac) {
  let total = 0;
  for (let i = 0; i < poly.length - 1; i++) total += Math.hypot(poly[i + 1][0] - poly[i][0], poly[i + 1][1] - poly[i][1]);
  let want = frac * total;
  for (let i = 0; i < poly.length - 1; i++) {
    const seg = Math.hypot(poly[i + 1][0] - poly[i][0], poly[i + 1][1] - poly[i][1]);
    if (want <= seg || i === poly.length - 2) {
      const t = seg ? Math.min(1, want / seg) : 0;
      return [poly[i][0] + t * (poly[i + 1][0] - poly[i][0]), poly[i][1] + t * (poly[i + 1][1] - poly[i][1])];
    }
    want -= seg;
  }
  return poly[poly.length - 1];
}

/* Рисовалка одного иероглифа: настоящие контуры черт (Hanzi Writer data).
   Серый силуэт (обводи по нему), рыжая черта-подсказка с номером и стрелкой,
   анимация черты через маску по осевой линии, проверка начала/направления/покрытия. */
function renderWriteEngine(root, ch, meta, onDone) {
  const D = getStrokeData(ch);
  if (!D) {
    root.innerHTML = '<div class="hint-ru">Для «' + esc(ch) + '» пока нет данных черт. Загрузи его в разделе «Иероглифы» при интернете — черты сохранятся в кэш.</div>';
    if (onDone) onDone(0);
    return;
  }
  const strokes = D.strokes; // контуры черт (координаты 0–1024, Y вверх)
  const medV = D.medians.map(m => m.map(p => [p[0], 900 - p[1]])); // медианы в экранных координатах
  const medD = D.medians;    // медианы в координатах данных (для маски)
  const N = strokes.length;
  let cur = 0, wrongs = 0, firstTry = 0, peek = false, anim = null, flash = false;
  let userPts = [];

  root.innerHTML =
    '<div class="wr-head">' +
    '<div class="wr-zhcol">' +
    (meta.kg && S.kg !== "off" ? '<div class="kg wr-kg">' + esc(meta.kg) + "</div>" : "") +
    '<div class="hanzi-mid" style="font-size:40px">' + esc(ch) + "</div></div>" +
    '<div style="flex:1;min-width:0">' +
    '<div class="pinyin" style="text-align:left">' + esc(meta.p || "") + "</div>" +
    '<div class="ru" style="text-align:left;font-weight:700">' + esc(meta.r || "") + "</div></div>" +
    '<button class="btn ghost small" id="wrSay">' + ic("volume") + "</button></div>" +
    '<div class="wr-stage" id="wrStage">' +
    '<svg id="wrSvg" viewBox="0 0 1024 1024" preserveAspectRatio="xMidYMid meet">' +
    '<defs><marker id="wrArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto">' +
    '<path d="M0,1.2 L9,5 L0,8.8 z" fill="#fff"/></marker>' +
    '<mask id="wrMask" maskUnits="userSpaceOnUse" x="-140" y="-140" width="1304" height="1304">' +
    '<path id="wrMaskPath" d="" fill="none" stroke="#fff" stroke-width="250" stroke-linecap="round" stroke-linejoin="round"/></mask></defs>' +
    '<rect class="wr-grid-b" x="10" y="10" width="1004" height="1004" rx="34"/>' +
    '<line class="wr-grid-c" x1="512" y1="10" x2="512" y2="1014"/>' +
    '<line class="wr-grid-c" x1="10" y1="512" x2="1014" y2="512"/>' +
    '<line class="wr-grid-d" x1="62" y1="62" x2="962" y2="962"/>' +
    '<line class="wr-grid-d" x1="962" y1="62" x2="62" y2="962"/>' +
    '<g id="wrSil" class="wr-sil" transform="scale(1,-1) translate(0,-900)"></g>' +
    '<g id="wrDone" class="wr-done" transform="scale(1,-1) translate(0,-900)"></g>' +
    '<g id="wrCur" transform="scale(1,-1) translate(0,-900)"></g>' +
    '<path id="wrUser" fill="none" stroke="var(--accent)" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" d=""/>' +
    '<g id="wrBadge"></g></svg></div>' +
    '<div class="wr-count" id="wrCount"></div>' +
    '<div class="wr-msg" id="wrMsg"></div>' +
    '<div class="wr-example" id="wrExample"></div>' +
    '<div class="hint-ru" style="text-align:center;margin-top:4px">Обведи рыжую черту одним движением: начни в точке с номером и веди по стрелке</div>' +
    '<div class="wr-tools">' +
    '<button class="btn ghost small" id="wrShow">' + ic("play") + " Показать</button>" +
    '<button class="btn ghost small" id="wrPeek">' + ic("eye") + " Весь знак</button>" +
    '<button class="btn ghost small" id="wrUndo">' + ic("undo") + " Очистить</button>" +
    '<button class="btn ghost small" id="wrRestart">Заново</button></div>';

  const svg = $("#wrSvg", root);
  const gSil = $("#wrSil", root), gDone = $("#wrDone", root), gCur = $("#wrCur", root);
  const userPath = $("#wrUser", root), gBadge = $("#wrBadge", root), stage = $("#wrStage", root);
  const maskPath = $("#wrMaskPath", root);
  let maskLen = 1;

  function svgPath(pts) {
    return "M" + pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" L");
  }
  function draw() {
    let sil = "";
    strokes.forEach(d => { sil += '<path d="' + d + '"/>'; });
    gSil.innerHTML = sil;
    let done = "";
    strokes.forEach((d, i) => { if (i < cur) done += '<path d="' + d + '"/>'; });
    gDone.innerHTML = done;
    if (cur < N) {
      gCur.innerHTML = '<path d="' + strokes[cur] + '" fill="var(--accent)" opacity=".5" mask="url(#wrMask)"/>';
      maskPath.setAttribute("d", svgPath(medD[cur]));
      maskLen = polyLen(medD[cur]) || 1;
      maskPath.style.strokeDasharray = maskLen + " " + maskLen;
      maskPath.style.strokeDashoffset = maskLen;
      drawBadge();
    } else {
      gCur.innerHTML = "";
      gBadge.innerHTML = "";
    }
    $("#wrCount", root).textContent = cur >= N ? "Все черты готовы" : (N > 1 ? "Черта " + (cur + 1) + " из " + N : "Одна черта");
    userPath.setAttribute("d", "");
  }
  function drawBadge() {
    const M = medV[cur];
    if (!M) return;
    const sLen = polyLen(M) || 1;
    const p0 = polyPointAt(M, Math.min(0.2, 160 / sLen));
    const p1 = polyPointAt(M, Math.min(0.55, 340 / sLen));
    gBadge.innerHTML =
      '<polyline points="' + M.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ") +
      '" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="20 16" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>' +
      '<circle cx="' + M[0][0] + '" cy="' + M[0][1] + '" r="46" fill="var(--accent)" stroke="var(--surface)" stroke-width="10"/>' +
      '<text x="' + M[0][0] + '" y="' + (M[0][1] + 17) + '" text-anchor="middle" font-size="54" fill="#fff" font-weight="700">' + (cur + 1) + "</text>" +
      '<path d="M' + p0[0].toFixed(1) + "," + p0[1].toFixed(1) + " L" + p1[0].toFixed(1) + "," + p1[1].toFixed(1) +
      '" stroke="#fff" stroke-width="12" marker-end="url(#wrArrow)" fill="none" opacity=".95"/>';
  }
  function animateStroke(cb) {
    const t0 = performance.now(), dur = 720;
    const fr = now => {
      const f = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - f, 2);
      maskPath.style.strokeDashoffset = String(maskLen * (1 - e));
      if (f < 1) anim = requestAnimationFrame(fr);
      else { anim = null; if (cb) cb(); }
    };
    anim = requestAnimationFrame(fr);
  }
  function showHint() {
    if (anim || cur >= N) return;
    maskPath.style.strokeDashoffset = String(maskLen);
    animateStroke();
  }
  function setPeek(v) {
    peek = v;
    stage.classList.toggle("peek", v);
  }
  function pos(e) {
    const r = svg.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * 1024, (e.clientY - r.top) / r.height * 1024];
  }
  let drawing = false;
  svg.addEventListener("pointerdown", e => {
    if (anim || flash || cur >= N) return;
    e.preventDefault();
    try { svg.setPointerCapture(e.pointerId); } catch (err) {}
    drawing = true;
    userPts = [pos(e)];
    userPath.setAttribute("d", svgPath(userPts));
  });
  svg.addEventListener("pointermove", e => {
    if (!drawing || anim || flash) return;
    const p = pos(e);
    const l = userPts[userPts.length - 1];
    if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 12) {
      userPts.push(p);
      userPath.setAttribute("d", svgPath(userPts));
    }
  });
  function finish() {
    if (!drawing || anim || flash) return;
    drawing = false;
    if (userPts.length < 3) { userPts = []; userPath.setAttribute("d", ""); return; }
    const verdict = validate(userPts, medV[cur]);
    const msg = $("#wrMsg", root);
    if (verdict.ok) {
      if (wrongs === 0) firstTry++;
      msg.className = "wr-msg ok";
      msg.textContent = ["Отлично! Черта верная", "Верно! Так и в тетради пишут", "Есть! Продолжай"][Math.floor(Math.random() * 3)];
      cur++;
      wrongs = 0;
      userPts = [];
      if (cur >= N) {
        const score = Math.round(firstTry / N * 100);
        msg.textContent = "Иероглиф " + ch + " написан! " + (score >= 80 ? "Почти без ошибок — 好棒!" : "Есть над чем поработать.");
        draw();
        speak(ch);
        onDone(score);
      } else draw();
    } else {
      wrongs++;
      msg.className = "wr-msg bad";
      msg.textContent = verdict.msg;
      stage.classList.remove("shake"); void stage.offsetWidth; stage.classList.add("shake");
      flash = true;
      userPath.setAttribute("stroke", "var(--bad)");
      setTimeout(() => {
        flash = false;
        userPts = [];
        userPath.setAttribute("d", "");
        userPath.setAttribute("stroke", "var(--accent)");
      }, 520);
    }
  }
  svg.addEventListener("pointerup", finish);
  svg.addEventListener("pointercancel", finish);
  function validate(u, T) {
    const dStart = Math.hypot(u[0][0] - T[0][0], u[0][1] - T[0][1]);
    const dEnd = Math.hypot(u[u.length - 1][0] - T[T.length - 1][0], u[u.length - 1][1] - T[T.length - 1][1]);
    const ux = u[u.length - 1][0] - u[0][0], uy = u[u.length - 1][1] - u[0][1];
    const tx = T[T.length - 1][0] - T[0][0], ty = T[T.length - 1][1] - T[0][1];
    if (ux * tx + uy * ty < 0 && Math.hypot(ux, uy) > 90)
      return { ok: false, msg: "Направление черты другое — начни от точки с номером и веди по стрелке" };
    if (dStart > 260) return { ok: false, msg: "Начни черту рядом с точкой-номером" };
    if (dEnd > 330) return { ok: false, msg: "Доведи черту до конца подсказки" };
    if (polyLen(u) < polyLen(T) * 0.55) return { ok: false, msg: "Черта слишком короткая — веди одним движением до конца" };
    let cov = 0;
    const MS = 24;
    for (let j = 0; j <= MS; j++) {
      const pt = polyPointAt(T, j / MS);
      if (distToPoly(pt, u) <= 115) cov++;
    }
    cov /= (MS + 1);
    let meanD = 0;
    u.forEach(p => { meanD += distToPoly(p, T); });
    meanD /= u.length;
    if (cov < 0.7) return { ok: false, msg: cov < 0.4 ? "Черта мимо — обведи рыжую черту" : "Почти! Веди точно по рыжей линии" };
    if (meanD > 165) return { ok: false, msg: "Держись рыжей линии, не вылезай за края" };
    return { ok: true };
  }
  $("#wrSay", root).onclick = () => speak(ch);
  $("#wrShow", root).onclick = showHint;
  $("#wrUndo", root).onclick = () => { userPts = []; userPath.setAttribute("d", ""); };
  $("#wrRestart", root).onclick = () => {
    cur = 0; wrongs = 0; firstTry = 0;
    $("#wrMsg", root).textContent = "";
    draw(); animateStroke();
  };
  /* пример слова с этим иероглифом */
  const w = (typeof VOCAB !== "undefined") && VOCAB.find(v => (v.h || "").indexOf(ch) >= 0 && v.h !== ch);
  if (w) $("#wrExample", root).innerHTML =
    '<span class="w-cap">в слове:</span><b class="w-zh">' + esc(w.h) + "</b>" +
    '<span class="w-p">' + esc(w.p) + "</span>" +
    '<span class="w-r">' + esc(w.r) + "</span>";
  draw();
  setPeek(true);
  setTimeout(() => { if (root.isConnected) { setPeek(false); if (cur < N) animateStroke(); } }, 950);
}

/* --- Шаг «Прописи» (серия иероглифов) --- */
EX.write = function (el, step, api) {
  const chars = step.chars.filter(h => hasStrokeData(h));
  let ci = 0;
  const results = [];
  function show() {
    const ch = chars[ci];
    el.innerHTML =
      '<div class="step-title">' + esc(step.title) + " · " + (ci + 1) + " из " + chars.length + "</div>" +
      '<div class="card fade-up" style="padding:16px"><div id="wrHost"></div>' +
      '<div class="ex-actions" style="margin-top:14px"><button class="btn primary hidden block" id="wrNextChar">Следующий иероглиф ' + ic("next") + "</button></div></div>";
    renderWriteEngine($("#wrHost", el), ch, CHARS_META[ch] || {}, score => {
      results.push(score);
      api.ok(score >= 70 ? 10 : 4);
      $("#wrNextChar", el).classList.remove("hidden");
      $("#wrNextChar", el).onclick = () => {
        ci++;
        if (ci >= chars.length) api.next();
        else show();
      };
    });
  }
  show();
};

/* --- Шаг «Трафарет»: прописи фраз-примеров темы.
       Каждая фраза — отдельное поле обводки: стилусом или пальцем
       веди по серым иероглифам. Порядок: 中文 → пиньинь → хангыль
       над каждым знаком → русский перевод. --- */
EX.trace = function (el, step, api) {
  const items = step.items.filter(it => /[\u4e00-\u9fff]/.test(String(it.h || "")));
  let i = 0;
  function show() {
    const it = items[i];
    const last = i === items.length - 1;
    el.innerHTML =
      '<div class="step-title">' + esc(step.title) + " · " + (i + 1) + " из " + items.length + "</div>" +
      '<div class="trace-step-card fade-up"><div id="trHost"></div></div>' +
      '<div class="ex-actions"><button class="btn ghost" id="trSkip">' + ic("skip") + " Пропустить</button>" +
      '<button class="btn primary block" id="trNext">' +
      (last ? "Закончить прописи" : "Прописал, дальше") + " " + ic("next") + "</button></div>";
    renderTracePad($("#trHost", el), { zh: it.h, p: it.p, kg: it.kg, r: it.r, who: "трафарет" });
    api.ok(3);
    $("#trNext", el).onclick = () => {
      i++;
      if (i >= items.length) api.next();
      else show();
    };
    $("#trSkip", el).onclick = () => api.skipCard(answerHtmlItem(it));
    window.scrollTo({ top: 0 });
  }
  show();
};

/* --- Письменный перевод: предложения и диалог (как в домашней практике) ---
   Пишем перевод по-китайски: печатью в поле (проверка иероглифов и пиньиня)
   или от руки — тогда сверяем с ответом кнопкой «Написал от руки». */
EX.transl = function (el, item, ia, i, n) {
  let solved = false;
  const vocab = item.vocab || [];
  el.innerHTML =
    '<div class="step-title">' + esc(item.stepTitle || "Письменный перевод") + "</div>" + exHead(i, n) +
    '<div class="card ex-card fade-up transl-card">' +
    '<div class="chip">' + (item.dialog ? "Реплика " + esc(item.dialog) : "Письменный перевод") + "</div>" +
    '<div class="transl-prompt">' + esc(item.q) + "</div>" +
    (vocab.length ?
      '<div class="transl-vocab"><small>Словарик</small><div class="tv-chips">' + vocab.map(w =>
        '<span class="tv-chip"><b>' + esc(w.h) + "</b><span class='tv-py'>" + esc(w.p) + "</span><small>" + esc(w.r) + "</small></span>"
      ).join("") + "</div></div>" : "") +
    '<textarea class="transl-area" id="tlArea" rows="2" placeholder="Напиши перевод иероглифами — или введи пиньинь"></textarea>' +
    '<div id="tlRes"></div>' +
    '<div class="transl-btns">' +
    '<button class="btn primary small" id="tlCheck">' + ic("check") + " Проверить</button>" +
    '<button class="btn ghost small" id="tlHand">Написал от руки</button>' +
    '<button class="btn ghost small" id="tlShow">Показать ответ</button></div></div>' +
    '<div class="ex-actions"><button class="btn ghost" id="tlSkip">' + ic("skip") + " Пропустить</button>" +
    '<button class="btn primary hidden" id="tlNext">Далее ' + ic("next") + "</button></div>";
  const deTone = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-zü]+/g, "");
  const answer = () =>
    '<div class="transl-answer">' +
    '<small>Верный перевод</small>' +
    zhStackHtml(item.a, item.p, item.kg, "") +
    '<div class="transl-btns"><button class="btn ghost small" id="tlListen">' + ic("volume") + " Послушать</button></div></div>";
  const showAnswer = () => {
    $("#tlRes", el).insertAdjacentHTML("beforeend", answer());
    bindKg(el);
    $("#tlListen", el).onclick = () => speak(item.a);
  };
  const finish = () => { $("#tlNext", el).classList.remove("hidden"); };
  $("#tlCheck", el).onclick = () => {
    if (solved) return;
    const typed = String($("#tlArea", el).value || "");
    if (!typed.trim()) { toast("Сначала напиши перевод"); return; }
    solved = true;
    const zhSim = simZh(typed, item.a);
    const hasLatin = /[a-zü]/i.test(deTone(typed));
    const pySim = hasLatin ? simZh(deTone(typed), deTone(item.p)) : 0;
    const res = $("#tlRes", el);
    if (zhSim >= 0.8) {
      res.innerHTML = '<div class="transl-verdict ok">' + ic("check") + " Иероглифы совпадают — верно!</div>";
      ia.ok(10);
      recordItem("transl", item.a, true, Math.round(zhSim * 100));
      speak(item.a);
    } else if (pySim >= 0.75) {
      res.innerHTML = '<div class="transl-verdict mid">' + ic("bulb") + " Звучание совпадает по пиньиню — сверь написание иероглифов.</div>";
      ia.ok(6);
      recordItem("transl", item.a, true, Math.round(zhSim * 100));
    } else {
      res.innerHTML = '<div class="transl-verdict bad">Пока не совпадает. Сравни с верным переводом:</div>';
      ia.miss();
      recordItem("transl", item.a, false, Math.round(zhSim * 100));
    }
    showAnswer();
    finish();
  };
  $("#tlHand", el).onclick = () => {
    if (solved) return;
    solved = true;
    $("#tlRes", el).innerHTML = '<div class="transl-verdict mid">' + ic("check") + " Проверь себя по образцу — иероглифы, порядок слов, тоны.</div>";
    showAnswer();
    ia.ok(8);
    finish();
  };
  $("#tlShow", el).onclick = () => {
    if (solved) return;
    solved = true;
    $("#tlRes", el).innerHTML = "";
    showAnswer();
    ia.skip();
    finish();
  };
  $("#tlSkip", el).onclick = () => { if (!solved) { ia.skip(); finish(); } else finish(); };
  $("#tlNext", el).onclick = () => ia.next();
};

/* ============================================================
   14. АВТО-ТЕСТ УРОКА
   ============================================================ */
function lessonCards(lesson) {
  const out = [];
  lesson.steps.forEach(st => { if (st.t === "cards") out.push(...st.words); });
  return out;
}
function stepItems(lesson, t) {
  const out = [];
  lesson.steps.forEach(st => { if (st.t === t) out.push(...st.items); });
  return out;
}
function lessonQuiz(lesson) {
  const qs = [];
  const cards = lessonCards(lesson);
  const fills = stepItems(lesson, "fill");
  const rads = stepItems(lesson, "radq");
  const keys = [];
  lesson.steps.forEach(st => { if (st.t === "keys") keys.push(...st.items); });
  const tonesStep = lesson.steps.find(st => st.t === "tones");
  shuffle(fills).slice(0, 2).forEach(f => qs.push({ t: "fill", it: f }));
  /* карточки без перевода (старые данные) в тест не попадают —
     чтобы правильный ответ всегда был среди вариантов */
  shuffle(cards.filter(c => c.r)).slice(0, 2).forEach(c => {
    const wrong = shuffle(VOCAB.map(v => v.r).filter(r => r && String(r).trim() !== String(c.r).trim())).slice(0, 3);
    qs.push({ t: "zh2ru", it: c, opts: shuffle([c.r].concat(wrong)) });
  });
  if (cards.length) {
    const c = pick(cards);
    const wrong = shuffle(VOCAB.map(v => v.h).filter(h => h !== c.h)).slice(0, 3);
    qs.push({ t: "ru2zh", it: c, opts: shuffle([c.h].concat(wrong)) });
  }
  if (rads.length) {
    const r = pick(rads);
    qs.push({ t: "rad", it: r });
  } else if (keys.length) {
    const k = pick(keys);
    const wrong = shuffle(VOCAB.map(v => v.r).filter(r => r !== k.r)).slice(0, 3);
    qs.push({ t: "rad", it: { h: k.h, p: k.p, kg: k.kg, opts: shuffle([k.r].concat(wrong)), a: k.r, note: k.note } });
  }
  if (tonesStep) {
    const it = pick(tonesStep.items);
    const w = toneWordFor(it.s, it.d);
    qs.push({ t: "tone", it: { syl: w.syl, tone: w.tone, h: w.h, p: w.p, r: w.r } });
  }
  return shuffle(qs).slice(0, 6);
}
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

EX.quizQ = function (el, q, ia, i, n) {
  if (q.t === "fill") return EX.fill(el, q.it, ia, i, n);
  if (q.t === "rad") return EX.radq(el, q.it, ia, i, n);
  if (q.t === "tone") return EX.tones(el, q.it, ia, i, n);
  if (q.t === "zh2ru") {
    const item = q.it;
    let solved = false;
    el.innerHTML =
      '<div class="step-title">Тест</div>' + exHead(i, n) +
      '<div class="card ex-card fade-up">' +
      (wordImgHtml(item.h, "banner") || situImgHtml(curSitu(), "banner")) +
      '<div class="q-meta"><span class="chip">Что это значит?</span></div>' +
      zhStackHtml(item.h, item.p, item.kg, "", { big: true }) +
      '<div class="opts one" id="zrOpts">' + q.opts.map(o =>
        '<button class="opt" data-o="' + esc(o) + '">' + esc(o) + "</button>").join("") + "</div>" +
      '<div id="zrRes"></div></div>' +
      '<div class="ex-actions"><button class="btn ghost" id="zrSkip">' + ic("skip") + " Пропустить</button>" +
      '<button class="btn primary hidden block" id="zrNext">Далее ' + ic("next") + "</button></div>";
    bindKg(el);
    $("#zrOpts", el).querySelectorAll("[data-o]").forEach(b => {
      b.onclick = () => {
        if (solved) return;
        solved = true;
        if (b.dataset.o === item.r) {
          b.classList.add("correct");
          $("#zrOpts", el).querySelectorAll(".opt").forEach(x => x.disabled = true);
          speak(item.h);
          ia.ok(8);
        } else {
          ia.miss();
          b.classList.add("wrong");
          $("#zrOpts", el).querySelectorAll("[data-o]").forEach(x => {
            if (x.dataset.o === item.r) x.classList.add("correct");
            x.disabled = true;
          });
        }
        $("#zrNext", el).classList.remove("hidden");
      };
    });
    $("#zrSkip", el).onclick = () => ia.skipCard(answerHtmlItem(item));
    $("#zrNext", el).onclick = () => ia.next();
    return;
  }
  if (q.t === "ru2zh") {
    const item = q.it;
    let solved = false;
    el.innerHTML =
      '<div class="step-title">Тест</div>' + exHead(i, n) +
      '<div class="card ex-card fade-up">' +
      situBanner() +
      '<div class="q-meta"><span class="chip">Как сказать по-китайски?</span></div>' +
      '<div class="q-text" style="font-size:20px">' + esc(item.r) + "</div>" +
      '<div class="opts" id="rzOpts">' + q.opts.map(o =>
        '<button class="opt zh" data-o="' + esc(o) + '">' + esc(o) + "</button>").join("") + "</div>" +
      '<div id="rzRes"></div></div>' +
      '<div class="ex-actions"><button class="btn ghost" id="rzSkip">' + ic("skip") + " Пропустить</button>" +
      '<button class="btn primary hidden block" id="rzNext">Далее ' + ic("next") + "</button></div>";
    $("#rzOpts", el).querySelectorAll("[data-o]").forEach(b => {
      b.onclick = () => {
        if (solved) return;
        solved = true;
        if (b.dataset.o === item.h) {
          b.classList.add("correct");
          $("#rzOpts", el).querySelectorAll(".opt").forEach(x => x.disabled = true);
          speak(item.h);
          $("#rzRes", el).innerHTML = '<div class="kg fade-up" style="font-weight:700">' + esc(item.kg || "") + "</div>" +
            '<div class="pinyin fade-up">' + esc(item.p) + "</div>";
          ia.ok(8);
        } else {
          ia.miss();
          b.classList.add("wrong");
          $("#rzOpts", el).querySelectorAll("[data-o]").forEach(x => {
            if (x.dataset.o === item.h) x.classList.add("correct");
            x.disabled = true;
          });
        }
        $("#rzNext", el).classList.remove("hidden");
      };
    });
    $("#rzSkip", el).onclick = () => ia.skipCard(answerHtmlItem(item));
    $("#rzNext", el).onclick = () => ia.next();
    return;
  }
};

/* ============================================================
   15. ПРОИГРЫВАТЕЛЬ УРОКА (по шагам)
   ============================================================ */
const STEP_TITLE = {
  cards: "Слова", phrase: "Фразы", keys: "Ключи", facts: "Знаете ли вы",
  dialog: "Диалог", build: "Собери фразу", fill: "Заполни пропуск",
  radq: "Угадай значение", tones: "Тоны", speak: "Произношение",
  write: "Прописи", trace: "Трафарет-прописи", clf: "Счётные слова", quiz: "Тест урока",
  transl: "Письменный перевод",
  deepquiz: "Тест-погружение",
  listen: "Аудирование", keybuild: "Конструктор ключей", situ: "Фраза под ситуацию",
  regs: "Регистр речи", listenboss: "Мини-практика: на слух"
};
function renderLessonView(blockId, lessonId) {
  const b = BLOCKS.find(x => x.id === blockId);
  const lesson = b && b.lessons.find(x => x.id === lessonId);
  if (!b || !lesson) { go(""); return; }
  showScenery(false);
  const rec = lessonRec(lessonId);
  LP = { b: b, lesson: lesson, idx: rec.done ? 0 : Math.min(rec.stepIdx || 0, lesson.steps.length - 1), ok: 0, miss: 0, skip: 0, xp: 0 };
  if (typeof loadLessonBank === "function") loadLessonBank(lessonId);   // офлайн-аудио урока — к первому нажатию
  renderTopbar(true, lesson.title, b.title);
  $("#btnBack").onclick = () => go("b/" + b.id);
  showCover();
}
/* --- Обложка урока: большая картинка-ситуация, план и кнопка старта --- */
function showCover() {
  const b = LP.b, lesson = LP.lesson;
  const rec = lessonRec(lesson.id);
  const resume = rec.stepIdx > 0 && !rec.done;
  const stepNames = lesson.steps.map(s => STEP_TITLE[s.t] || s.t);
  const unique = stepNames.filter((v, k) => stepNames.indexOf(v) === k);
  const view = $("#view");
  view.innerHTML =
    '<div class="card lesson-cover fade-up">' +
    situBannerSmart("big", lesson.id) +
    '<div class="cover-kicker">' + esc(b.zh) + " · " + esc(b.title) + "</div>" +
    "<h1>" + esc(lesson.title) + "</h1>" +
    '<div class="cover-meta">' + lesson.steps.length + " шагов · примерно " + lesson.min + " мин</div>" +
    '<div class="cover-chips">' + unique.map(t => '<span class="chip">' + esc(t) + "</span>").join("") + "</div>" +
    (resume ? '<div class="chip gold cover-resume">Продолжаем с шага ' + Math.min(rec.stepIdx + 1, lesson.steps.length) + "</div>" : "") +
    '<div class="ex-actions"><button class="btn primary block" id="cvStart">' +
    (resume ? "Продолжить урок" : "Начать урок") + " " + ic("next") + "</button></div></div>";
  $("#cvStart", view).onclick = () => showStep();
  window.scrollTo({ top: 0 });
}
function showStep() {
  const lesson = LP.lesson;
  const step = lesson.steps[LP.idx];
  renderTopbar(true, lesson.title, LP.b.title + " · шаг " + (LP.idx + 1) + " из " + lesson.steps.length);
  $("#btnBack").onclick = () => go("b/" + LP.b.id);
  const view = $("#view");
  let bar = '<div class="steps-bar">';
  lesson.steps.forEach((s, k) => {
    bar += '<i class="' + (k < LP.idx ? "done" : k === LP.idx ? "cur" : "") + '" title="' + esc(STEP_TITLE[s.t] || s.t) + '"></i>';
  });
  bar += "</div>";
  view.innerHTML = bar + '<div id="stepBody"></div>';
  const el = $("#stepBody", view);
  const api = {
    ok(xp) { LP.ok++; if (xp) { LP.xp += xp; addXP(xp); } },
    miss() { LP.miss++; },
    skip() { LP.skip++; },
    next() {
      LP.idx++;
      const rec = lessonRec(LP.lesson.id);
      const pct = Math.min(100, Math.round(LP.idx / LP.lesson.steps.length * 100));
      setLesson(LP.lesson.id, Object.assign(rec, { pct: Math.max(rec.pct, pct), stepIdx: LP.idx }));
      if (LP.idx >= LP.lesson.steps.length) renderLessonSummary();
      else showStep();
    }
  };
  const renderer = {
    cards: (el, st) => EX.cards(el, st, api),
    phrase: (el, st) => EX.phrase(el, st, api),
    keys: (el, st) => EX.keys(el, st, api),
    facts: (el, st) => EX.facts(el, st, api),
    dialog: (el, st) => EX.dialog(el, st, api),
    write: (el, st) => EX.write(el, st, api),
    trace: (el, st) => EX.trace(el, st, api),
    build: (el, st) => qRun(el, st.items, EX.build, () => api.next()),
    fill: (el, st) => qRun(el, st.items, EX.fill, () => api.next()),
    radq: (el, st) => qRun(el, st.items, EX.radq, () => api.next()),
    tones: (el, st) => qRun(el, st.items.map(it => { const w = toneWordFor(it.s, it.d); return { syl: w.syl, tone: w.tone, h: w.h, p: w.p, r: w.r }; }), EX.tones, () => api.next()),
    speak: (el, st) => qRun(el, st.items, EX.speak, () => api.next()),
    transl: (el, st) => {
      const items = st.items
        ? st.items.map(it => Object.assign({ stepTitle: st.title }, it))
        : st.d.lines.map(ln => Object.assign({ stepTitle: st.title, dialog: st.d.title, vocab: st.d.vocab, line: true }, ln));
      qRun(el, items, EX.transl, () => api.next());
    },
    clf: (el, st) => qRun(el, st.items, EX.clf, () => api.next()),
    deepquiz: (el, st) => qRun(el, st.qs, EX.deepquizItem, () => api.next()),
    listen: (el, st) => EX.listen(el, st, api),
    keybuild: (el, st) => EX.keybuild(el, st, api),
    situ: (el, st) => EX.situ(el, st, api),
    regs: (el, st) => EX.regs(el, st, api),
    listenboss: (el, st) => EX.listenboss(el, st, api),
    quiz: (el, st) => {
      const qs = lessonQuiz(LP.lesson);
      qRun(el, qs, EX.quizQ, () => api.next());
    }
  }[step.t];
  if (renderer) renderer(el, step, api);
  else { toast("Неизвестный шаг"); api.next(); }
  window.scrollTo({ top: 0 });
}
function renderLessonSummary() {
  const lesson = LP.lesson;
  const total = LP.ok + LP.miss + Math.max(1, LP.skip);
  const pct = Math.round(LP.ok / Math.max(1, total) * 100);
  const stars = pct >= 90 && LP.skip === 0 ? 3 : pct >= 70 ? 2 : 1;
  const bonus = 15 + stars * 5;
  addXP(bonus);
  LP.xp += bonus;
  const rec = lessonRec(lesson.id);
  setLesson(lesson.id, { pct: 100, stepIdx: LP.idx, done: true, stars: Math.max(rec.stars || 0, stars) });
  const view = $("#view");
  view.innerHTML =
    '<div class="card summary fade-up">' +
    '<div class="sum-ring" style="--pct:' + pct + '"><b>' + pct + "%</b><small>верно</small></div>" +
    '<div class="stars">' + [1, 2, 3].map(k => ic("star", k <= stars ? "on" : "")).join("") + "</div>" +
    "<h2>Урок пройден!</h2>" +
    "<p>" + esc(lesson.title) + " · +" + LP.xp + " XP</p>" +
    /* явный счёт правильных и неправильных ответов за весь урок */
    '<div class="sum-counts">' +
    '<span class="sc-ok">' + ic("check") + " Верно: " + LP.ok + "</span>" +
    '<span class="sc-miss' + (LP.miss ? "" : " zero") + '">' + ic("x") + " Ошибок: " + LP.miss + "</span>" +
    (LP.skip ? '<span class="sc-skip">' + ic("skip") + " Пропущено: " + LP.skip + "</span>" : "") +
    "</div>" +
    '<div class="ex-actions" style="justify-content:center">' +
    '<button class="btn ghost" id="lsAgain">' + ic("refresh") + " Пройти снова</button>" +
    '<button class="btn primary" id="lsMap">' + ic("home") + " На карту</button></div></div>";
  $("#lsAgain", view).onclick = () => renderLessonView(LP.b.id, lesson.id);
  $("#lsMap", view).onclick = () => go("");
}

/* ============================================================
   16. ЭКРАН ТЕМЫ (список уроков)
   ============================================================ */
function renderBlockView(blockId) {
  const b = BLOCKS.find(x => x.id === blockId);
  if (!b) { go(""); return; }
  /* уровень открыт с карты — алмаз и панель баллов показывают его */
  if (S.curBlock !== blockId) { S.curBlock = blockId; saveState(); updateTopbarChips(); }
  showScenery(true);
  renderTopbar(true, b.title, b.desc);
  $("#btnBack").onclick = () => go("");
  const pct = blockPct(b);
  /* тонкая линия прогресса уровня — растёт по мере прохождения блоков */
  let html = '<div class="lvl-progress" aria-hidden="true"><i style="width:' + pct + '%"></i></div>';
  html +=
    '<div class="card block-hero fade-up">' +
    '<div class="bh-zh">' + esc(b.zh) + "</div>" +
    '<div style="flex:1"><b style="font-size:17px">' + esc(b.title) + "</b>" +
    '<div class="lvl-info"><small>Прогресс темы: ' + pct + "%</small>" +
    '<div class="bar"><i style="width:' + pct + '%"></i></div></div></div></div>';
  html += '<div style="margin-top:14px">';
  b.lessons.forEach((l, i) => {
    const rec = lessonRec(l.id);
    html += '<button class="lesson-row ' + (rec.done ? "done" : "") + ' fade-up" data-l="' + l.id + '">' +
      '<span class="l-num">' + (rec.done ? ic("check") : i + 1) + "</span>" +
      '<span class="l-mid"><b>' + esc(l.title) + "</b>" +
      "<small>" + l.steps.length + " шагов · ~" + l.min + " мин · " + esc(l.steps.map(s => STEP_TITLE[s.t]).slice(0, 4).join(" · ")) + "</small></span>" +
      '<span class="l-prog">' + (rec.done ? "★" + rec.stars : rec.pct + "%") + "</span></button>";
  });
  html += "</div>";
  const view = $("#view");
  view.innerHTML = html;
  $$(".lesson-row", view).forEach(btn => btn.onclick = () => go("l/" + btn.dataset.l));
}

/* ============================================================
   17. ФОН: показ/скрытие пейзажа
   ============================================================ */
function showScenery(on) {
  const el = $("#scenery");
  if (!el) return;
  el.classList.toggle("hidden", !on);
  if (on) renderScenery();
}
