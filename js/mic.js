/* ============================================================
   mic.js — МИКРОФОН: доступ, диагностика, запись, анализ тонов
   ------------------------------------------------------------
   Что умеет:
   1. Запрашивает доступ к микрофону (getUserMedia) и при отказе
      показывает пошаговую диагностику на русском — с учётом
      платформы (Android / Windows) и причины (локальный файл,
      запрещённый доступ, занятый микрофон, нет устройства).
   2. Записывает голос (MediaRecorder) с живым индикатором
      громкости и автостопом по тишине.
   3. Считает высоту голоса (автокорреляция, 60–500 Гц) и строит
      мелодическую кривую каждого слога.
   4. Делит запись на слоги по энергии, сравнивает кривую каждого
      слога с эталонной кривой тона (1–5) и выставляет ПРОЦЕНТ
      ПОПАДАНИЯ — работает офлайн, в любом браузере, без интернета.
   5. Учитывает сандхи (3-3 → 2-3, bù→bú, полутретий тон).

   Движок (раздел 2) — чистые функции, тестируются в Node.
   ============================================================ */

/* ============================================================
   1. КОНСТАНТЫ
   ============================================================ */
/* Эталонные контуры тонов по шкале Чао (1 низкий … 5 высокий).
   Как TONES в data.js, но с полутретьим и нейтральным. */
const MIC_CHAO = {
  1: [5, 5],            /* ровный высокий          */
  2: [3, 5],            /* восходящий              */
  3: [2, 1, 4],         /* полный третий (нырок)   */
  4: [5, 1],            /* нисходящий              */
  5: [3, 2.7]           /* нейтральный: низкий ровный */
};
const MIC_CHAO_HALF3 = [2, 1.15];   /* полутретий тон перед другим тоном */
/* Целевая высота ровных тонов относительно среднего голоса (в полутонах) */
const MIC_T1_ST = 4.8, MIC_T5_ST = -1.0;

const TONE_TIPS = {
  1: "1-й тон — ровный и высокий: тяни одну ноту, голос не должен падать или подниматься.",
  2: "2-й тон — подъём снизу вверх, как вопросительное «да-а?»",
  3: "3-й тон — нырок: голос опускается вниз и в конце возвращается вверх.",
  4: "4-й тон — резкий спад сверху вниз, как команда «Стоп!»",
  5: "Нейтральный тон — короткий и лёгкий, без своей мелодии."
};

/* ============================================================
   2. ЧИСТЫЙ ДВИЖОК (без DOM — тестируется в Node)
   ============================================================ */

/* ---------- математика ---------- */
function medianOf(arr) {
  if (!arr || !arr.length) return 0;
  const a = arr.slice().sort((x, y) => x - y);
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
/* Линейная интерполяция кривой к n точкам (как toneLevels в core.js) */
function resampleCurve(pts, n) {
  if (!pts || !pts.length) return [];
  if (n <= 1) return [pts[0]];
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) * (pts.length - 1);
    const k = Math.min(Math.floor(t), pts.length - 2);
    const f = t - k;
    out.push(pts[k] * (1 - f) + pts[k + 1] * f);
  }
  return out;
}
/* Контур тона: шкала Чао → полутона относительно середины (Чао 3 = 0 пт) */
function chaoToSt(pts, n) {
  return resampleCurve(pts, n).map(l => (l - 3) * 3);
}
function relCurve(stArr) {
  const m = medianOf(stArr);
  return stArr.map(x => x - m);
}
function micTemplateSt(tone, half) {
  const raw = chaoToSt(tone === 3 && half ? MIC_CHAO_HALF3 : MIC_CHAO[tone] || MIC_CHAO[3], 24);
  return relCurve(raw);
}

/* ---------- понижение частоты дискретизации до ~16 кГц ---------- */
function downsampleTo16k(samples, sr) {
  const m = Math.max(1, Math.round(sr / 16000));
  if (m === 1) return { data: samples, sr: sr };
  const n = Math.floor(samples.length / m);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    const b = i * m;
    for (let k = 0; k < m; k++) s += samples[b + k];
    out[i] = s / m;
  }
  return { data: out, sr: sr / m };
}

/* ---------- определение высоты голоса (автокорреляция) ---------- */
function autoCorrelate(frame, sr) {
  const n = frame.length;
  let mean = 0;
  for (let i = 0; i < n; i++) mean += frame[i];
  mean /= n;
  let e0 = 0;
  for (let i = 0; i < n; i++) { const v = frame[i] - mean; e0 += v * v; }
  if (e0 <= 0) return -1;
  const minLag = Math.max(2, Math.floor(sr / 500));
  const maxLag = Math.min(Math.floor(sr / 65), n - 2);
  if (maxLag <= minLag) return -1;
  const norm0 = e0 / n;
  const ac = new Float32Array(maxLag + 2);
  for (let lag = minLag; lag <= maxLag; lag++) {
    let s = 0;
    const lim = n - lag;
    for (let i = 0; i < lim; i++) s += (frame[i] - mean) * (frame[i + lag] - mean);
    ac[lag] = s / lim;
  }
  let best = -1, bestVal = 0.28;                 /* порог «ясности» тона */
  for (let lag = minLag; lag <= maxLag; lag++) {
    const v = ac[lag] / norm0;
    if (v > bestVal) { bestVal = v; best = lag; }
  }
  if (best < 0) return -1;
  /* защита от октавной ошибки: берём ПЕРВЫЙ сильный пик */
  const thresh = bestVal * 0.85;
  let chosen = best;
  for (let lag = minLag; lag < best; lag++) {
    if (ac[lag] / norm0 >= thresh) { chosen = lag; break; }
  }
  /* параболическое уточнение пика */
  const y1 = chosen > minLag ? ac[chosen - 1] : ac[chosen];
  const y2 = ac[chosen];
  const y3 = chosen + 1 <= maxLag ? ac[chosen + 1] : ac[chosen];
  let lagF = chosen;
  const a = (y1 + y3 - 2 * y2) / 2, b = (y3 - y1) / 2;
  if (a) lagF = chosen - b / (2 * a);
  const f0 = sr / lagF;
  return (f0 >= 60 && f0 <= 500) ? f0 : -1;
}

/* ---------- трек высоты: окно 40 мс, шаг 10 мс ---------- */
function pitchTrack(samples, sr) {
  const ds = downsampleTo16k(samples, sr);
  const data = ds.data, SR = ds.sr;
  const win = Math.round(SR * 0.04);
  const hop = Math.round(SR * 0.01);
  const frames = Math.max(0, Math.floor((data.length - win) / hop));
  const f0 = new Array(frames);
  const rms = new Array(frames);
  const buf = new Float32Array(win);
  for (let i = 0; i < frames; i++) {
    const off = i * hop;
    let r = 0;
    for (let k = 0; k < win; k++) { const v = data[off + k]; buf[k] = v; r += v * v; }
    r = Math.sqrt(r / win);
    rms[i] = r;
    f0[i] = r < 0.008 ? -1 : autoCorrelate(buf, SR);
  }
  return { f0: f0, rms: rms, hopSec: hop / SR };
}

/* ---------- «островки» голоса ( voiced-фреймы ) ---------- */
function collectIslands(tr, opts) {
  opts = opts || {};
  const f0 = tr.f0, rms = tr.rms, n = f0.length;
  let maxR = 0;
  for (let i = 0; i < n; i++) if (rms[i] > maxR) maxR = rms[i];
  const vThr = Math.max(opts.rmsAbs != null ? opts.rmsAbs : 0.01,
    (opts.rmsRel != null ? opts.rmsRel : 0.16) * maxR);
  const mask = new Array(n);
  for (let i = 0; i < n; i++) mask[i] = rms[i] >= vThr && f0[i] > 0;
  /* заклеить одиночные дырки */
  for (let i = 1; i < n - 1; i++) if (!mask[i] && mask[i - 1] && mask[i + 1]) mask[i] = true;
  const islands = [];
  let s = -1;
  for (let i = 0; i <= n; i++) {
    const v = i < n && mask[i];
    if (v && s < 0) s = i;
    if (!v && s >= 0) { islands.push({ i0: s, i1: i - 1 }); s = -1; }
  }
  /* слить близкие островки */
  const gf = opts.mergeGap != null ? opts.mergeGap : 3;
  const merged = [];
  for (const is of islands) {
    const last = merged[merged.length - 1];
    if (last && is.i0 - last.i1 <= gf) last.i1 = is.i1;
    else merged.push({ i0: is.i0, i1: is.i1 });
  }
  const minLen = opts.minLen != null ? opts.minLen : 7;
  return merged.filter(is => is.i1 - is.i0 + 1 >= minLen);
}
/* Найти самое глубокое «проваление» энергии внутри островка */
function splitIsland(tr, is) {
  const rms = tr.rms;
  const a = is.i0 + 3, b = is.i1 - 3;
  if (b - a < 4) return null;
  let pos = -1, val = 1e9;
  for (let i = a; i <= b; i++) if (rms[i] < val) { val = rms[i]; pos = i; }
  let peak = 0;
  for (let i = is.i0; i <= is.i1; i++) if (rms[i] > peak) peak = rms[i];
  if (val > 0.6 * peak) return null;
  return { first: { i0: is.i0, i1: pos }, second: { i0: pos + 1, i1: is.i1 } };
}
/* Разделить запись на expected слогов */
function syllableSegments(tr, target) {
  if (target < 1) return null;
  let islands = collectIslands(tr, {});
  /* слишком много → режем самые длинные по провалам энергии */
  for (let guard = 0; islands.length > target && guard < target * 3; guard++) {
    let idx = -1, sp = null, longest = -1;
    for (let i = 0; i < islands.length; i++) {
      const s2 = splitIsland(tr, islands[i]);
      const len = islands[i].i1 - islands[i].i0;
      if (s2 && len > longest) { longest = len; idx = i; sp = s2; }
    }
    if (idx < 0) break;
    const parts = [sp.first, sp.second];
    islands.splice(idx, 1);
    for (let k = 0; k < parts.length; k++) islands.push(parts[k]);
    islands.sort((x, y) => x.i0 - y.i0);
  }
  /* слишком мало → мягче пороги, чтобы отцепить слабые слоги */
  if (islands.length < target) {
    islands = collectIslands(tr, { rmsRel: 0.10, rmsAbs: 0.006, mergeGap: 2, minLen: 4 });
    for (let guard = 0; islands.length > target && guard < target * 3; guard++) {
      let idx = -1, sp = null, longest = -1;
      for (let i = 0; i < islands.length; i++) {
        const s2 = splitIsland(tr, islands[i]);
        const len = islands[i].i1 - islands[i].i0;
        if (s2 && len > longest) { longest = len; idx = i; sp = s2; }
      }
      if (idx < 0) break;
      const parts = [sp.first, sp.second];
      islands.splice(idx, 1);
      for (let k = 0; k < parts.length; k++) islands.push(parts[k]);
      islands.sort((x, y) => x.i0 - y.i0);
    }
  }
  /* всё ещё не совпало → попробовать слить близнецы (тон-3 «проваливается») */
  if (islands.length > target) {
    let changed = true;
    while (islands.length > target && changed) {
      changed = false;
      let bi = -1, bgap = 1e9;
      for (let i = 0; i < islands.length - 1; i++) {
        const gap = islands[i + 1].i0 - islands[i].i1;
        if (gap <= 12 && gap < bgap) { bgap = gap; bi = i; }
      }
      if (bi >= 0) {
        islands[bi] = { i0: islands[bi].i0, i1: islands[bi + 1].i1 };
        islands.splice(bi + 1, 1);
        changed = true;
      }
    }
  }
  if (islands.length !== target) return null;
  return islands;
}

/* ---------- пиньинь → слоги с тонами ---------- */
const MIC_PY_FINALS = [
  "iang", "iong", "uang", "ueng", "uai", "iao", "ia", "ian", "uan", "van", "ue", "ve",
  "ui", "un", "vn", "ua", "uo", "ie", "iu", "in", "ing", "ang", "eng", "ong",
  "ai", "ei", "ao", "ou", "an", "en", "er", "a", "o", "e", "i", "u", "v", "io"
];
const MIC_PY_INITIALS = ["zh", "ch", "sh", "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "r", "z", "c", "s", "y", "w", ""];
/* финали без инициали, существующие как самостоятельный слог
   (bàngōngshì → bàn|gōng|shì, не bang|ong|shi) */
const MIC_PY_STANDALONE = new Set(["a", "o", "e", "ai", "ei", "ao", "ou", "an", "en", "ang", "eng", "er"]);
function micBareChar(ch) {
  return String(ch).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
function micBareSyl(s) {
  let out = "";
  for (const ch of String(s)) out += micBareChar(ch);
  return out;
}
function micToneOf(s) {
  for (const ch of String(s)) { const t = TONE_MARKS[ch]; if (t) return t; }
  return 5; /* без диакритики — нейтральный */
}
function splitPinyinToken(tok) {
  const clean = tok.replace(/[^\p{L}]/gu, "");
  if (!clean) return [];
  const bare = micBareSyl(clean);
  const memo = {};
  function rec(pos) {
    if (pos >= bare.length) return [];
    if (memo[pos] !== undefined) return memo[pos];
    memo[pos] = null;
    for (const ini of MIC_PY_INITIALS) {
      if (!bare.startsWith(ini, pos)) continue;
      const p0 = pos + ini.length;
      for (const fin of MIC_PY_FINALS) {
        if (!bare.startsWith(fin, p0)) continue;
        if (!ini && !MIC_PY_STANDALONE.has(fin)) continue;
        const rest = rec(p0 + fin.length);
        if (rest && (ini || fin)) { memo[pos] = [ini + fin].concat(rest); break; }
      }
      if (memo[pos]) break;
    }
    return memo[pos];
  }
  const parts = rec(0);
  if (!parts) return null;
  /* сопоставить каждую «голую» длину с кусочком исходной записи и найти тон */
  const out = [];
  let pos = 0;
  for (const syl of parts) {
    const chunk = clean.slice(pos, pos + syl.length);
    pos += syl.length;
    out.push({ s: chunk, tone: micToneOf(chunk) });
  }
  return out;
}
function pinyinSyllables(p) {
  const out = [];
  String(p || "").split(/[\s，。！？、,.!?:;·()（）\-—…]+/).forEach(tok => {
    if (!tok) return;
    const syls = splitPinyinToken(tok);
    if (syls) out.push.apply(out, syls);
  });
  return out;
}
/* Слоги упражнения: иероглифы + пиньинь + тоны + флаги сандхи */
function prepareSyllables(item) {
  const chars = Array.from(String(item.h || "")).filter(c => /[\u4e00-\u9fff]/.test(c));
  const syls = pinyinSyllables(item.p);
  const len = Math.max(chars.length, syls.length);
  const out = [];
  for (let i = 0; i < len; i++) {
    out.push({
      ch: chars[i] || (syls[i] ? syls[i].s : ""),
      s: syls[i] ? syls[i].s : "",
      tone: syls[i] ? syls[i].tone : 5,
      half: false
    });
  }
  /* тоновое сандхи */
  for (let i = 0; i < out.length - 1; i++) {
    const cur = out[i], nxt = out[i + 1];
    const bare = micBareSyl(cur.s).replace(/[^a-zv]/g, "");
    if (cur.tone === 3 && nxt.tone === 3) cur.tone = 2;
    if (bare === "bu" && cur.tone === 4 && nxt.tone === 4) cur.tone = 2;
    if (bare === "yi" && cur.tone === 1 && nxt.tone === 4) cur.tone = 2;
  }
  /* полутретий тон: 3-й перед другим тоном произносится низко-нисходяще */
  out.forEach((s2, i) => {
    if (s2.tone === 3 && i < out.length - 1 && out[i + 1].tone !== 3) s2.half = true;
  });
  return out;
}

/* ---------- скоринг одного слога ---------- */
function bestShapeTone(st) {
  const cur = resampleCurve(st, 24);
  const cands = [[2, [3, 5]], [4, [5, 1]], [3, [2, 1, 4]], [3, MIC_CHAO_HALF3]];
  let bestT = 0, bestD = 1e9;
  cands.forEach(pair => {
    const rel = micTemplateSt(pair[0], pair[0] === 3 && pair[1] === MIC_CHAO_HALF3);
    const tc = resampleCurve(rel, 24);
    let d = 0;
    for (let i = 0; i < 24; i++) d += Math.abs(cur[i] - tc[i]);
    d /= 24;
    if (d < bestD) { bestD = d; bestT = pair[0]; }
  });
  return bestT;
}
function scoreSyllable(tr, seg, exp, baselineHz) {
  const f0 = tr.f0;
  const idx = [];
  for (let i = seg.i0; i <= seg.i1; i++) if (f0[i] > 0) idx.push(i);
  if (idx.length < 5) return null;
  /* подрезаем краевые фреймы — на атаке/затухании высота дрожит */
  if (idx.length > 9) { idx.shift(); idx.pop(); }
  else if (idx.length > 6) idx.shift();
  const cur = idx.map(i => f0[i]);
  const med = medianOf(cur);
  const st = cur.map(x => 12 * Math.log2(x / med));
  const tmpl = micTemplateSt(exp.tone, exp.half);
  const tc = resampleCurve(tmpl, st.length);
  let mad = 0;
  for (let i = 0; i < st.length; i++) mad += Math.abs(st[i] - tc[i]);
  mad /= st.length;
  let score = Math.max(0, 100 - 20 * Math.min(mad, 4.5));
  /* робастный размах: перцентили вместо min/max — вибрато и шум не мешают */
  const srt = st.slice().sort((a, b) => a - b);
  const p10 = srt[Math.floor(srt.length * 0.1)];
  const p90 = srt[Math.min(srt.length - 1, Math.floor(srt.length * 0.9))];
  const spread = p90 - p10;
  const flatTh = (exp.tone === 1 || exp.tone === 5) ? 2.0 : 1.3;
  let det;
  if (spread < flatTh) {
    /* ровный слог: различаем 1-й и нейтральный по высоте */
    if (baselineHz) {
      const relMed = 12 * Math.log2(med / baselineHz);
      if (exp.tone === 1 || exp.tone === 5) {
        const target = exp.tone === 1 ? MIC_T1_ST : MIC_T5_ST;
        score = Math.min(score, Math.max(0, 100 - 8 * Math.abs(relMed - target)));
      }
      det = relMed > 1.5 ? 1 : 5;
    } else {
      det = (exp.tone === 1 || exp.tone === 5) ? exp.tone : 5;
    }
  } else {
    det = bestShapeTone(st);
    if (exp.tone === 1 || exp.tone === 5) {
      /* ждали ровный тон, а получилась мелодия */
      score = Math.min(score, Math.max(0, 100 - 20 * (spread - flatTh)));
    }
  }
  return { score: Math.round(score), det: det, contour: cur };
}
/* Резерв: вся фраза целиком против склеенной эталонной кривой */
function wholeScore(tr, sylls) {
  const f0 = tr.f0;
  const voiced = [];
  for (let i = 0; i < f0.length; i++) if (f0[i] > 0) voiced.push(f0[i]);
  if (voiced.length < 10) return { ok: false, err: "novoice" };
  const med = medianOf(voiced);
  const st = voiced.map(x => 12 * Math.log2(x / med));
  let exp = [];
  sylls.forEach(s => {
    const t = micTemplateSt(s.tone, s.half);
    exp = exp.concat(resampleCurve(t, 24));
  });
  const tc = resampleCurve(relCurve(exp), st.length);
  let mad = 0;
  for (let i = 0; i < st.length; i++) mad += Math.abs(st[i] - tc[i]);
  mad /= st.length;
  return { ok: true, mode: "whole", overall: Math.max(0, Math.round(100 - 20 * Math.min(mad, 4.5))), syls: [] };
}

/* ---------- главный анализ: запись → процент попадания ---------- */
function analyzeUtterance(samples, sr, sylls) {
  if (!sylls || !sylls.length) return { ok: false, err: "nodata" };
  if (!samples || samples.length < sr * 0.25) return { ok: false, err: "short" };
  const tr = pitchTrack(samples, sr);
  const islands = syllableSegments(tr, sylls.length);
  if (!islands) return wholeScore(tr, sylls);
  /* медианы сегментов и базовая высота голоса */
  const meds = [];
  for (const is of islands) {
    const cur = [];
    for (let i = is.i0; i <= is.i1; i++) if (tr.f0[i] > 0) cur.push(tr.f0[i]);
    if (!cur.length) return wholeScore(tr, sylls);
    meds.push(medianOf(cur));
  }
  const allVoiced = [];
  for (let i = 0; i < tr.f0.length; i++) if (tr.f0[i] > 0) allVoiced.push(tr.f0[i]);
  const Futter = medianOf(allVoiced);
  /* базовая высота голоса — только из калибровки (S.micF0, ≥2 записей):
     без неё проверка высоты ровных тонов ненадёжна и отключается */
  const calibrated = (typeof S !== "undefined" && S && S.micF0 && (S.micF0N || 0) >= 2) ? S.micF0 : null;
  const syls = [];
  let wsum = 0, wtot = 0;
  for (let i = 0; i < islands.length; i++) {
    const r = scoreSyllable(tr, islands[i], sylls[i], calibrated);
    if (!r) return wholeScore(tr, sylls);
    const w = islands[i].i1 - islands[i].i0 + 1;
    wsum += r.score * w;
    wtot += w;
    syls.push({
      ch: sylls[i].ch, s: sylls[i].s, tone: sylls[i].tone, half: !!sylls[i].half,
      score: r.score, det: r.det, contour: r.contour
    });
  }
  return {
    ok: true, mode: "syl",
    overall: Math.max(0, Math.round(wsum / Math.max(1, wtot))),
    syls: syls, Fbase: Math.round(Futter)
  };
}

/* ============================================================
   3. ДОСТУП К МИКРОФОНУ + ДИАГНОСТИКА (RU)
   ============================================================ */
const MIC = { stream: null };

function micAvailable() {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}
async function requestMic() {
  if (!micAvailable()) {
    const isFile = location.protocol === "file:";
    return {
      ok: false,
      code: isFile ? "local-file" : "unsupported",
      msg: isFile
        ? "Страница открыта как локальный файл — в этом режиме браузер запрещает доступ к микрофону."
        : "Этот браузер не умеет работать с микрофоном (нет getUserMedia)."
    };
  }
  if (MIC.stream && MIC.stream.active) return { ok: true, stream: MIC.stream };
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 }
    });
    MIC.stream = stream;
    return { ok: true, stream: stream };
  } catch (e) {
    const name = (e && e.name) || "";
    let code = "other";
    if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") code = "denied";
    else if (name === "NotFoundError" || name === "DevicesNotFoundError") code = "nofound";
    else if (name === "NotReadableError" || name === "TrackStartError") code = "busy";
    else if (name === "OverconstrainedError") code = "constraints";
    return { ok: false, code: code, msg: (e && e.message) || "" };
  }
}
function micPlatform() {
  const ua = navigator.userAgent || "";
  return {
    android: /Android/i.test(ua),
    ios: /iPad|iPhone|iPod/.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1),
    win: /Windows/i.test(ua),
    browser: /SamsungBrowser/i.test(ua) ? "Samsung Internet"
      : /Edg\//.test(ua) ? "Edge"
      : /OPR\//.test(ua) ? "Opera"
      : /Firefox\//i.test(ua) ? "Firefox"
      : /Chrome\//.test(ua) ? "Chrome"
      : /Safari\//.test(ua) ? "Safari"
      : "браузер"
  };
}
function micHelpSteps(fail, P) {
  let inFrame = false;
  try { inFrame = window.self !== window.top; } catch (e) { inFrame = true; }
  const steps = [];
  if (inFrame) steps.push("Страница открыта внутри другого окна (предпросмотр). Открой её в отдельной вкладке — иначе доступ к микрофону может быть запрещён.");
  if (fail.code === "local-file") {
    steps.push("Открой игру по ссылке в интернете (https://…) — например, опубликовать её на GitHub Pages, Netlify или Vercel. По ссылке микрофон включится сразу.");
    steps.push("Или запусти мини-сервер на компьютере: в папке с игрой выполни <b>python -m http.server 8000</b> и открой <b>http://localhost:8000</b>.");
    steps.push("На телефоне локальный файл микрофон не даёт в любом случае — используй онлайн-ссылку.");
  } else if (fail.code === "denied") {
    if (P.android) {
      steps.push("Тапни по значку <b>🔒</b> или <b>ⓘ</b> слева в адресной строке → «Разрешения» → <b>Микрофон → Разрешить</b>.");
      steps.push("Или: меню браузера (⋮) → Настройки → Настройки сайтов → Микрофон — включи и удали эту страницу из «Заблокировано».");
      steps.push("Проверь само приложение: <b>Настройки Android → Приложения → " + P.browser + " → Разрешения → Микрофон</b>. Это самая частая причина!");
    } else {
      steps.push("Кликни значок замка или ⓘ слева в адресной строке → Микрофон → <b>Разрешить</b> → перезагрузи страницу.");
      steps.push("Chrome: открой <b>chrome://settings/content/microphone</b> и убери эту страницу из «Заблокировано».");
      if (P.win) steps.push("Проверь Windows: <b>Параметры → Конфиденциальность и защита → Микрофон</b> — включи «Доступ к микрофону» и «Разрешить классическим приложениям доступ к микрофону».");
    }
  } else if (fail.code === "nofound") {
    if (P.android) {
      steps.push("Проверь, слышит ли тебя диктофон телефона. Если нет — микрофон отключён или сломан.");
      steps.push("Перезагрузи телефон: после звонка микрофон иногда «залипает».");
      steps.push("Если микрофона нет — упражнение можно пройти кнопкой «Сказал верно».");
    } else {
      steps.push("Подключи микрофон и проверь, что он устройство по умолчанию: <b>Win+R → mmsys.cpl → вкладка «Запись»</b>.");
      steps.push("Проверь его в другом приложении (диктофон). Обнови драйвер, если его не слышно.");
    }
  } else if (fail.code === "busy") {
    steps.push("Микрофон занят другим приложением: закрой Zoom, Discord, Skype и другие вкладки браузера с микрофоном.");
    steps.push("На телефоне закрой недавние приложения и попробуй снова.");
  } else if (fail.code === "unsupported") {
    steps.push("Открой игру в свежем <b>Chrome, Edge, Firefox или Safari</b> — там микрофон поддерживается.");
  } else if (fail.code === "nospeech") {
    steps.push("Говори громче и ближе к микрофону (10–30 см).");
    steps.push("Проверь, что не выбран другой микрофон (например, наушники, лежащие рядом).");
    steps.push("Нажми кнопку ещё раз и произнеси фразу целиком.");
  } else if (fail.code === "noverdict") {
    steps.push("Запись вышла слишком короткой или тихой: произноси всю фразу одним дыханием.");
    steps.push("Проверь громкость микрофона в настройках системы.");
  } else {
    steps.push("Попробуй ещё раз: обнови страницу и нажми кнопку микрофона.");
    steps.push("Если не помогло — открой «Настройки → Проверить микрофон» и следуй шагам.");
  }
  if (fail.code !== "local-file" && fail.code !== "unsupported") {
    steps.push("После изменения разрешений обнови страницу и попробуй снова.");
  }
  return steps;
}
function showMicHelp(zone, fail, retry) {
  const P = micPlatform();
  const old = $("#micHelp", zone);
  if (old) old.remove();
  zone.insertAdjacentHTML("beforeend",
    '<div class="mic-help" id="micHelp">' +
    '<div class="mh-title">' + ic("info") + " Микрофон не заработал</div>" +
    (fail.msg ? '<div class="mh-cause">' + esc(fail.msg) + "</div>" : "") +
    '<ol class="mh-steps">' + micHelpSteps(fail, P).map(s => "<li><span>" + s + "</span></li>").join("") + "</ol>" +
    '<div class="mh-actions"><button class="btn soft small" id="mhRetry">' + ic("refresh") + " Проверить снова</button>" +
    '<button class="btn ghost small" id="mhDiag">' + ic("mic") + " Диагностика</button></div>" +
    "</div>");
  $("#mhRetry", zone).onclick = retry;
  $("#mhDiag", zone).onclick = () => openMicDiagnostics();
}

/* ============================================================
   4. ЗАПИСЬ ГОЛОСА
   ============================================================ */
function recordSpeech(stream, opts) {
  opts = opts || {};
  let stopFn = null;
  const promise = new Promise(resolve => {
    let mr;
    try { mr = new MediaRecorder(stream); } catch (e) { resolve({ blob: null, ms: 0, speech: false }); return; }
    const chunks = [];
    mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    let src = null, an = null;
    try {
      const ctx = getCtx();
      src = ctx.createMediaStreamSource(stream);
      an = ctx.createAnalyser();
      an.fftSize = 1024;
      src.connect(an);
    } catch (e) { an = null; }
    const td = an ? new Float32Array(an.fftSize) : null;
    const t0 = performance.now();
    let speech = false, lastVoice = performance.now(), stopped = false, timer = 0;
    const finish = () => {
      if (stopped) return;
      stopped = true;
      clearInterval(timer);
      if (src) { try { src.disconnect(); } catch (e) {} }
      if (mr.state !== "inactive") { try { mr.stop(); } catch (e) { resolveNow(); } }
      else resolveNow();
      function resolveNow() {
        const blob = new Blob(chunks, { type: mr.mimeType || "audio/webm" });
        resolve({ blob: blob, ms: performance.now() - t0, speech: speech });
      }
    };
    stopFn = finish;
    mr.onstop = () => {
      const blob = new Blob(chunks, { type: mr.mimeType || "audio/webm" });
      resolve({ blob: blob, ms: performance.now() - t0, speech: speech });
    };
    mr.onerror = finish;
    mr.start();
    const maxMs = opts.maxMs || 9000;
    timer = setInterval(() => {
      const now = performance.now();
      let level = 0;
      if (an && td) {
        an.getFloatTimeDomainData(td);
        let r = 0;
        for (let i = 0; i < td.length; i++) r += td[i] * td[i];
        level = Math.sqrt(r / td.length);
      }
      if (opts.onLevel) opts.onLevel(level);
      if (level > 0.04) { speech = true; lastVoice = now; }
      const elapsed = now - t0;
      if (!opts.noSilence) {
        if (speech && now - lastVoice > 1300) { if (opts.onStatus) opts.onStatus("silence"); finish(); return; }
        if (!speech && elapsed > 6000) { finish(); return; }
      }
      if (elapsed > maxMs) { if (opts.onStatus) opts.onStatus("max"); finish(); }
    }, 80);
  });
  return { promise: promise, stop: () => stopFn && stopFn() };
}
async function decodeBlob(blob) {
  const ctx = getCtx();
  const ab = await blob.arrayBuffer();
  return await new Promise((res, rej) => {
    try {
      const p = ctx.decodeAudioData(ab, res, rej);
      if (p && p.then) p.then(res, rej);
    } catch (e) { rej(e); }
  });
}

/* ============================================================
   5. UI-РЕНДЕР РЕЗУЛЬТАТА
   ============================================================ */
function toneBadge(tone) {
  const t = TONES[tone];
  if (!t) return "";
  return '<div style="display:flex;justify-content:center;align-items:center;gap:8px;margin-top:8px">' +
    '<span class="wcard-badge">' + tone + toneSvg(tone, 20, 9, "tone-svg") + "</span>" +
    "<small style='color:var(--muted)'>" + esc(t.name + " · " + t.short) + "</small></div>";
}
function contourDualSvg(s) {
  if (!s || !s.contour || s.contour.length < 4) return "";
  const med = medianOf(s.contour);
  const st = s.contour.map(f => 12 * Math.log2(f / med));
  const tmpl = micTemplateSt(s.tone, s.half);
  const tc = resampleCurve(tmpl, st.length);
  const W = 70, H = 30;
  const line = arr => {
    let mn = Math.min.apply(null, arr), mx = Math.max.apply(null, arr);
    if (mx - mn < 0.8) { mn -= 0.4; mx += 0.4; }
    return arr.map((v, i) =>
      (3 + i / (arr.length - 1) * (W - 6)).toFixed(1) + "," +
      (3 + (1 - (v - mn) / (mx - mn)) * (H - 6)).toFixed(1)).join(" ");
  };
  return '<svg class="tone-dual" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true">' +
    '<polyline class="td-ref" points="' + line(tc) + '"/>' +
    '<polyline class="td-user" points="' + line(st) + '"/></svg>';
}
function renderSylChips(res) {
  if (!res || !res.syls || !res.syls.length) return "";
  return '<div class="syl-chips">' + res.syls.map(s => {
    const good = s.score >= 70;
    const detWrong = s.det && s.det !== s.tone && s.tone <= 4;
    return '<span class="syl-chip ' + (good ? "good" : "bad") + '" title="' +
      esc((TONES[s.tone] ? TONES[s.tone].name : "нейтральный тон") + " · ты получил похоже " +
        (s.det ? (TONES[s.det] ? TONES[s.det].name : s.det) : "?")) + '">' +
      "<b>" + esc(s.ch || s.s) + "</b>" +
      '<small class="pt t' + s.tone + '">' + s.tone + "</small>" +
      '<span class="sc-pct">' + s.score + "%</span>" +
      contourDualSvg(s) +
      (detWrong ? '<small class="sc-det">→ ' + s.det + "-й?</small>" : "") +
      "</span>";
  }).join("") + "</div>";
}
function renderSpeakResult(box, finalScore, tone, heard, rec) {
  const cls = scoreClass(finalScore);
  let html = '<div class="score-num ' + cls + ' pop">' + finalScore + "%</div>" +
    '<div class="score-bar"><i class="' + cls + '" style="width:' + finalScore + '%"></i></div>';
  /* разбор оценки: что именно повлияло на процент */
  const toneScore = (tone && tone.ok && typeof tone.overall === "number") ? tone.overall : null;
  const srScore = rec && typeof rec.srScore === "number" ? rec.srScore : null;
  const parts = [];
  if (toneScore !== null) parts.push({ label: "Мелодия тонов", v: toneScore });
  if (srScore !== null) parts.push({ label: "Слова распознаны", v: srScore });
  if (parts.length) {
    html += '<div class="score-break">' + parts.map(p =>
      '<div class="break-row"><small>' + esc(p.label) + "</small>" +
      '<div class="break-bar"><i class="' + scoreClass(p.v) + '" style="width:' + p.v + '%"></i></div>' +
      "<b>" + p.v + "%</b></div>").join("") + "</div>";
  } else {
    html += '<div class="rec-line">Тон-анализ и распознавание слов не сработали — проверь микрофон в настройках.</div>';
  }
  if (tone && tone.ok && tone.mode === "syl") html += renderSylChips(tone);
  if (tone && tone.ok && tone.mode === "whole") {
    html += '<div class="rec-line">Мелодия фразы: ' + tone.overall + "%. Слоги слились в один поток — произноси чуть раздельнее, тогда покажу каждый слог.</div>";
  }
  if (heard) html += '<div class="rec-line">Распознано: <b>' + esc(heard) + "</b></div>";
  if (tone && tone.ok && tone.mode === "syl") {
    const worst = tone.syls.slice().sort((a, b) => a.score - b.score)[0];
    if (worst && worst.score < 70 && TONE_TIPS[worst.tone]) {
      html += '<div class="tone-tip">' + ic("bulb") + " " + esc(TONE_TIPS[worst.tone]) + "</div>";
    }
  }
  /* прослушать свою запись и сравнить с носителем */
  if (rec && rec.blob) {
    try {
      if (box._recUrl) { try { URL.revokeObjectURL(box._recUrl); } catch (e) {} }
      box._recUrl = URL.createObjectURL(rec.blob);
      html += '<div class="rec-audio"><div class="rec-audio-label">' + ic("wave") +
        " Твоя запись — сравни себя с носителем:</div>" +
        '<audio controls src="' + box._recUrl + '" class="rec-player"></audio></div>';
    } catch (e) { /* приватный режим / нет Blob URL */ }
  }
  html += '<div class="score-msg">' + scoreWord(finalScore) + "</div>";
  box.classList.remove("hidden");
  box.innerHTML = html;
}

/* ============================================================
   6. ПОТОК УПРАЖНЕНИЯ: доступ → запись → анализ → процент
   ============================================================ */
const MicFlow = (() => {
  let activeRec = null;
  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }
  function available() { return micAvailable(); }
  function abort() { if (activeRec) { try { activeRec.stop(); } catch (e) {} } }
  function updateBaseline(res) {
    if (!res || !res.ok || !res.Fbase) return;
    try {
      S.micF0 = S.micF0 ? Math.round(S.micF0 * 0.75 + res.Fbase * 0.25) : res.Fbase;
      S.micF0N = (S.micF0N || 0) + 1;
      saveState();
    } catch (e) { /* приватный режим */ }
  }
  async function runExercise(env) {
    const item = env.item, mic = env.mic, hint = env.hint, zone = env.zone;
    const old = $("#micHelp", zone);
    if (old) old.remove();
    const oldRes = $(".score-box", zone.parentElement || zone);
    hint.textContent = "Проверяю микрофон…";
    const perm = await requestMic();
    if (!perm.ok) return { ok: false, fail: perm };
    hint.textContent = "Слушаю… говори!";
    zone.insertAdjacentHTML("beforeend", '<div class="mic-meter" id="micMeter"><i></i></div>');
    /* параллельно можно запускать распознавание речи (если поддерживается) */
    let srDone = Promise.resolve(null);
    if (typeof srSupported === "function" && srSupported()) {
      srDone = new Promise(res => {
        let settled = false;
        const fin = v => { if (!settled) { settled = true; res(v); } };
        let rec = null;
        try { rec = startSR(item.h, r => fin(r), () => fin(null)); } catch (e) { fin(null); }
        if (!rec) fin(null);
        setTimeout(() => fin(null), 6500);
      });
    }
    const rec = recordSpeech(perm.stream, {
      maxMs: 9000,
      onLevel: v => {
        const m = $("#micMeter i", zone);
        if (m) m.style.width = Math.min(100, v * 380).toFixed(0) + "%";
      },
      onStatus: s => { if (s === "silence") hint.textContent = "Записал, разбираю…"; }
    });
    activeRec = rec;
    const out = await rec.promise;
    activeRec = null;
    const meter = $("#micMeter", zone);
    if (meter) meter.remove();
    /* распознавание обычно заканчивается сразу после речи — подождём чуть-чуть */
    const srRes = await Promise.race([srDone, wait(2600).then(() => null)]);
    hint.textContent = "Нажми и произнеси фразу";
    if (!out.speech || !out.blob || out.ms < 400) {
      return { ok: false, fail: { code: "nospeech", msg: "Я тебя не услышал." } };
    }
    /* анализ тонов */
    let tone = null;
    try {
      const buf = await decodeBlob(out.blob);
      const sylls = prepareSyllables(item);
      if (env.forceTone && sylls[0]) sylls[0].tone = env.forceTone;
      tone = analyzeUtterance(buf.getChannelData(0), buf.sampleRate, sylls);
      if (tone && tone.ok) updateBaseline(tone);
    } catch (e) { tone = null; }
    /* объединяем: тоны — главный процент, распознавание — подтверждение слов.
       В результат уходит и сама запись (blob) — её можно прослушать. */
    if (tone && tone.ok) {
      let score = tone.overall;
      if (srRes && typeof srRes.score === "number") {
        score = Math.round(0.55 * tone.overall + 0.45 * srRes.score);
      }
      return { ok: true, score: score, tone: tone, heard: srRes ? srRes.heard : null,
               srScore: srRes && typeof srRes.score === "number" ? srRes.score : null,
               blob: out.blob, ms: out.ms };
    }
    if (srRes && typeof srRes.score === "number") {
      return { ok: true, score: srRes.score, tone: null, heard: srRes.heard,
               srScore: srRes.score, blob: out.blob, ms: out.ms };
    }
    return { ok: false, fail: { code: "noverdict", msg: "Запись вышла слишком короткой или тихой." } };
  }
  return { available: available, runExercise: runExercise, abort: abort, updateBaseline: updateBaseline,
           renderResult: function (box, score, tone, heard, rec) { return renderSpeakResult(box, score, tone, heard, rec); },
           showHelp: function (zone, fail, retry) { return showMicHelp(zone, fail, retry); } };
})();

/* ============================================================
   7. ТОН-ТРЕНАЖЁР: повтори слог за носителем — % попадания
   ============================================================ */
EX.repeat = function (el, item, ia, i, n) {
  el.innerHTML =
    '<div class="step-title">Повтори за носителем</div>' + exHead(i, n) +
    '<div class="card ex-card fade-up">' +
    (wordImgHtml(item.h, "banner") || situBanner()) +
    zhStackHtml(item.h, item.p, item.kg, item.r, { big: true }) +
    toneBadge(item.tone) +
    '<div class="tone-tip">' + esc(TONE_TIPS[item.tone] || "") + "</div>" +
    '<div style="margin-top:12px;display:flex;gap:8px;justify-content:center">' +
    '<button class="btn ghost small" id="rpListen">' + ic("volume") + " Послушать</button>" +
    '<button class="btn ghost small" id="rpSlow">' + ic("turtle") + " Медленно</button></div>" +
    '<div class="mic-zone" id="rpZone"><button class="mic-btn" id="rpMic" aria-label="Повтори">' + ic("mic") + "</button>" +
    '<div class="mic-hint" id="rpHint">Нажми и повтори слог</div></div>' +
    '<div class="score-box hidden" id="rpRes"></div>' +
    '<div class="tone-tip" id="rpBest"></div></div>' +
    '<div class="ex-actions"><button class="btn ghost" id="rpSkip">' + ic("skip") + " Пропустить</button>" +
    '<button class="btn primary hidden" id="rpNext">Далее ' + ic("next") + "</button></div>";
  bindKg(el);
  $("#rpListen", el).onclick = () => speak(item.h);
  $("#rpSlow", el).onclick = () => speak(item.h, 0.6);
  setTimeout(() => speak(item.h), 350);
  const key = "repeat:" + item.h;
  const rec = (typeof S !== "undefined" && S.items && S.items[key]) || null;
  if (rec && rec.best) $("#rpBest", el).textContent = "Лучший результат: " + rec.best + "%";
  const showResult = out => {
    const box = $("#rpRes", el);
    renderSpeakResult(box, out.score, out.tone, out.heard, out);
    ia.ok(out.score >= 60 ? 10 : 4);
    recordItem("repeat", item.h, out.score >= 60, out.score);
    const it = S.items[key];
    if (it && it.best) $("#rpBest", el).textContent = "Лучший результат: " + it.best + "%";
    $("#rpNext", el).classList.remove("hidden");
  };
  const mic = $("#rpMic", el), hint = $("#rpHint", el), zone = $("#rpZone", el);
  if (!MicFlow.available()) {
    mic.style.display = "none";
    hint.textContent = "Микрофон недоступен — послушай и повтори вслух без проверки:";
    zone.insertAdjacentHTML("beforeend",
      '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px">' +
      '<button class="btn soft small" id="rpDiag">' + ic("info") + " Что не так с микрофоном</button>" +
      '<button class="btn ok small" id="rpSelfOk">' + ic("check") + " Повторил верно</button>" +
      '<button class="btn ghost small" id="rpSelfNo">Повторю позже</button></div>');
    $("#rpDiag", el).onclick = () => openMicDiagnostics();
    $("#rpSelfOk", el).onclick = () => { ia.ok(10); recordItem("repeat", item.h, true, 100); $("#rpNext", el).classList.remove("hidden"); };
    $("#rpSelfNo", el).onclick = () => { $("#rpNext", el).classList.remove("hidden"); };
    return;
  }
  let busy = false;
  mic.onclick = async () => {
    if (busy) { MicFlow.abort(); return; }
    busy = true;
    mic.classList.add("listening");
    const out = await MicFlow.runExercise({
      item: { h: item.h, p: item.p },
      el: el, mic: mic, hint: hint, zone: zone, forceTone: item.tone
    });
    mic.classList.remove("listening");
    busy = false;
    if (out && out.ok) { hint.textContent = "Нажми и повтори слог"; showResult(out); }
    else {
      hint.textContent = "Нажми и повтори слог";
      MicFlow.showHelp(zone, out && out.fail ? out.fail : { code: "other" },
        () => { const c = $("#micHelp", zone); if (c) c.remove(); mic.click(); });
    }
  };
  $("#rpSkip", el).onclick = () => ia.skipCard(zhStackHtml(item.h, item.p, item.kg, item.r));
  $("#rpNext", el).onclick = () => ia.next();
};

/* ============================================================
   8. ДИАГНОСТИКА МИКРОФОНА (из настроек и из упражнений)
   ============================================================ */
function openMicDiagnostics() {
  $("#modalRoot").insertAdjacentHTML("beforeend",
    '<div class="modal-overlay" id="micDiagOverlay"><div class="modal modal-wrap">' +
    "<h2>Проверка микрофона</h2>" +
    '<p class="mh-cause">Проверим доступ, запишем 3 секунды и измерим твой голос.</p>' +
    '<div id="micDiagOut" style="margin-top:10px"></div>' +
    '<div class="set-row" style="justify-content:center;gap:8px">' +
    '<button class="btn primary" id="micDiagGo">' + ic("mic") + " Записать 3 секунды</button>" +
    '<button class="btn ghost" id="micDiagClose">Закрыть</button></div>' +
    "</div></div>");
  const overlay = $("#micDiagOverlay");
  overlay.onclick = e => { if (e.target === overlay) overlay.remove(); };
  $("#micDiagClose").onclick = () => overlay.remove();
  const out = $("#micDiagOut");
  const go = async () => {
    out.innerHTML = '<p class="mh-cause">Проверяю доступ к микрофону…</p>';
    const perm = await requestMic();
    if (!perm.ok) {
      out.innerHTML = "";
      showMicHelp(out, perm, () => { overlay.remove(); openMicDiagnostics(); });
      return;
    }
    out.innerHTML = '<p class="mh-cause">Записываю 3 секунды — скажи что-нибудь по-китайски, например 你好！</p>' +
      '<div class="mic-meter" style="width:100%"><i id="micDiagMeter"></i></div>';
    const rec = recordSpeech(perm.stream, {
      maxMs: 3200, noSilence: true,
      onLevel: v => {
        const m = $("#micDiagMeter");
        if (m) m.style.width = Math.min(100, v * 380).toFixed(0) + "%";
      }
    });
    const r = await rec.promise;
    if (!r.blob || !r.speech) {
      showMicHelp(out, { code: "nospeech", msg: "Запись есть, но голос не слышен." },
        () => { overlay.remove(); openMicDiagnostics(); });
      return;
    }
    try {
      const buf = await decodeBlob(r.blob);
      const tr = pitchTrack(buf.getChannelData(0), buf.sampleRate);
      const voiced = [];
      let maxR = 0;
      for (let i = 0; i < tr.f0.length; i++) {
        if (tr.rms[i] > maxR) maxR = tr.rms[i];
        if (tr.f0[i] > 0) voiced.push(tr.f0[i]);
      }
      const f0 = voiced.length ? Math.round(medianOf(voiced)) : 0;
      const loud = maxR >= 0.05 ? "хорошая" : maxR >= 0.02 ? "тихая" : "очень тихая";
      const url = URL.createObjectURL(r.blob);
      out.innerHTML =
        '<div class="score-num high pop">✓ Микрофон работает</div>' +
        '<div class="rec-line">Громкость записи: <b>' + loud + "</b></div>" +
        (f0 ? '<div class="rec-line">Средняя высота голоса: <b>' + f0 + " Гц</b>" +
          (S && S.micF0 ? " · калибровка: " + S.micF0 + " Гц" : "") + "</div>" : "") +
        '<div class="rec-line">Процент попадания в тон считается в упражнениях «Произнеси вслух» и «Тон-тренажёр».</div>' +
        '<audio controls src="' + url + '" style="width:100%;margin-top:8px"></audio>';
    } catch (e) {
      showMicHelp(out, { code: "noverdict", msg: "Запись не удалось разобрать." },
        () => { overlay.remove(); openMicDiagnostics(); });
    }
  };
  $("#micDiagGo").onclick = go;
}
