/* ============================================================
   КАРТИНКИ-ПОДСКАЗКИ К СЛОВАМ (блоки b1 «Знакомство» и
   b2 «Помогаю по работе») + ключи с разбором
   ------------------------------------------------------------
   Каждое слово получает свой рисунок, который изображает
   его смысл: слово → картинка → память. Всё — офлайн-SVG
   (чётко на любом экране, работает без интернета).
   Ключ — иероглифы слова ровно как в data.js (w.h).
   ============================================================ */
(function () {
  "use strict";
  const OPEN = '<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">';
  /* палитра совпадает с дизайн-системой приложения */
  const C = {
    red: "#e4573d", orange: "#ffb54d", yel: "#ffdf8f", cream: "#fffdf8",
    dark: "#4a3421", brown: "#8a5a2e", line: "#b59a76", green: "#3f9d5a",
    blue: "#6fb1e6", skin: "#ffd9ab", skst: "#b07a3f", grey: "#c9c2b8"
  };
  const BG = "#fdf2dd"; /* фон контейнера .dq-art — им «стираем» части фигур */

  function svg(s) { return OPEN + s + "</svg>"; }
  /* земля / горизонт */
  function ground(y, w0, w1) {
    return '<line x1="' + (w0 || 20) + '" y1="' + (y || 100) + '" x2="' + (w1 || 180) + '" y2="' + (y || 100) +
      '" stroke="' + C.line + '" stroke-width="3" stroke-linecap="round" opacity=".5"/>';
  }
  /* подпись слова внизу рисунка */
  function cap(t, x, y, fs, col) {
    return '<text x="' + (x || 100) + '" y="' + (y || 113) + '" text-anchor="middle" font-size="' + (fs || 15) +
      '" font-weight="800" fill="' + (col || C.dark) + '">' + t + "</text>";
  }
  /* речевой пузырь с текстом; tail: down | up | left */
  function bubble(cx, cy, w, h, txt, o) {
    o = o || {};
    const f = o.fill || C.red, tx = o.tx || "#fff", fs = o.fs || 15;
    const x = cx - w / 2, y = cy - h / 2;
    let s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + f + '"/>';
    const t = o.tail;
    if (t === "down") s += '<polygon points="' + (x + 10) + "," + (y + h - 1) + " " + (x + 24) + "," + (y + h - 1) + " " + (x + 13) + "," + (y + h + 8) + '" fill="' + f + '"/>';
    if (t === "up") s += '<polygon points="' + (x + 10) + "," + (y + 1) + " " + (x + 24) + "," + (y + 1) + " " + (x + 13) + "," + (y - 7) + '" fill="' + f + '"/>';
    if (t === "left") s += '<polygon points="' + (x - 8) + "," + (y + h / 2) + " " + (x + 2) + "," + (y + h / 2 - 7) + " " + (x + 2) + "," + (y + h / 2 + 7) + '" fill="' + f + '"/>';
    s += '<text x="' + cx + '" y="' + (cy + h * 0.28) + '" text-anchor="middle" font-size="' + fs +
      '" font-weight="800" fill="' + tx + '">' + txt + "</text>";
    return s;
  }
  /* голова с лицом; hair: short|long|bun|grey; hat: hard (каска) */
  function head(cx, cy, o) {
    o = o || {};
    const r = o.r || 10;
    let s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="1.6"/>';
    const hc = o.hcol || C.dark, H = o.hair;
    if (H === "short" || H === "grey" || H === "long" || H === "bun") {
      s += '<path d="M ' + (cx - r - 0.5) + " " + (cy + 0.5) + " a " + (r + 0.5) + " " + (r + 0.5) + " 0 0 1 " + (2 * (r + 0.5)) + " 0 z" +
        '" fill="' + (H === "grey" ? C.grey : hc) + '"/>';
    }
    if (H === "long") {
      s += '<rect x="' + (cx - r - 3) + '" y="' + (cy - 2) + '" width="4.5" height="' + (r + 8) + '" rx="2.2" fill="' + hc + '"/>' +
        '<rect x="' + (cx + r - 1.5) + '" y="' + (cy - 2) + '" width="4.5" height="' + (r + 8) + '" rx="2.2" fill="' + hc + '"/>';
    }
    if (H === "bun") s += '<circle cx="' + cx + '" cy="' + (cy - r - 3.5) + '" r="4.5" fill="' + hc + '"/>';
    if (o.hat === "hard") {
      const hw = r + 2, by = cy - r * 0.35;
      s += '<path d="M ' + (cx - hw) + " " + by + " a " + hw + " " + hw + " 0 0 1 " + (2 * hw) + " 0 z" +
        '" fill="' + (o.hatcol || C.yel) + '"/>' +
        '<rect x="' + (cx - hw - 3) + '" y="' + (by - 3.5) + '" width="' + (2 * hw + 6) + '" height="5" rx="2.5" fill="' + (o.hatcol || C.yel) + '"/>';
    }
    if (o.face !== false) {
      const ex = r * 0.38, ey = cy + r * 0.18;
      s += '<circle cx="' + (cx - ex) + '" cy="' + ey + '" r="' + (r * 0.13 + 0.7) + '" fill="' + C.dark + '"/>' +
        '<circle cx="' + (cx + ex) + '" cy="' + ey + '" r="' + (r * 0.13 + 0.7) + '" fill="' + C.dark + '"/>' +
        '<path d="M ' + (cx - ex * 0.9) + " " + (cy + r * 0.5) + " q " + ex * 0.9 + " " + r * 0.32 + " " + ex * 1.8 + " 0" +
        '" stroke="' + C.dark + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
    }
    return s;
  }
  /* туловище-«капсула» */
  function body(cx, topY, w, h, fill) {
    return '<rect x="' + (cx - w / 2) + '" y="' + topY + '" width="' + w + '" height="' + h +
      '" rx="' + (w / 2 - 0.5) + '" fill="' + fill + '"/>';
  }
  /* рука: линия цвета одежды + ладонь */
  function arm(x1, y1, x2, y2, col, sw) {
    const s = sw || 5;
    return '<path d="M ' + x1 + " " + y1 + " L " + x2 + " " + y2 + '" stroke="' + col + '" stroke-width="' + s +
      '" stroke-linecap="round" fill="none"/>' +
      '<circle cx="' + x2 + '" cy="' + y2 + '" r="' + (s * 0.62) + '" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="1.2"/>';
  }
  /* ноги */
  function legs(cx, topY, len, col) {
    return '<path d="M ' + (cx - 4) + " " + topY + " v " + (len || 10) + " M " + (cx + 4) + " " + topY + " v " + (len || 10) +
      '" stroke="' + (col || C.dark) + '" stroke-width="4" stroke-linecap="round" fill="none"/>';
  }
  /* звёздочка-искра */
  function spark(x, y, s, col) {
    const k = s || 6;
    const p = function (dx, dy) { return (x + dx) + "," + (y + dy); };
    return '<polygon points="' + p(0, -k) + " " + p(k * 0.3, -k * 0.3) + " " + p(k, 0) + " " + p(k * 0.3, k * 0.3) + " " +
      p(0, k) + " " + p(-k * 0.3, k * 0.3) + " " + p(-k, 0) + " " + p(-k * 0.3, -k * 0.3) + '" fill="' + (col || C.orange) + '"/>';
  }
  function heart(x, y, s) {
    return '<path transform="translate(' + x + "," + y + ") scale(" + (s || 1) +
      ')" d="M0,-3 C-1,-8 -9,-8 -9,-2 C-9,3 -4,6 0,9 C4,6 9,3 9,-2 C9,-8 1,-8 0,-3 Z" fill="' + C.red + '"/>';
  }
  /* стрелка из (x1,y1) в (x2,y2) */
  function arrow(x1, y1, x2, y2, col, sw) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    const ux = dx / len, uy = dy / len, px = -uy, py = ux, s = 7;
    const bx = x2 - ux * s, by = y2 - uy * s;
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + bx + '" y2="' + by + '" stroke="' + (col || C.brown) +
      '" stroke-width="' + (sw || 3) + '" stroke-linecap="round"/>' +
      '<polygon points="' + x2 + "," + y2 + " " + (bx + px * s * 0.6) + "," + (by + py * s * 0.6) + " " +
      (bx - px * s * 0.6) + "," + (by - py * s * 0.6) + '" fill="' + (col || C.brown) + '"/>';
  }

  /* ============================================================
     b1l1 — ПЕРВЫЕ ПРИВЕТСТВИЯ
     ============================================================ */
  const WORD_ART = {

  /* 你好 — двое здороваются, между ними пузырь 你好 */
  "你好": svg(
    bubble(100, 34, 62, 26, "你好", { tail: "down" }) +
    head(52, 66, { hair: "short" }) + body(52, 77, 18, 20, C.blue) +
    arm(58, 80, 70, 64, C.blue) +
    head(148, 66, { hair: "long", hcol: "#5b3b23" }) + body(148, 77, 18, 20, C.red) +
    arm(142, 80, 130, 64, C.red) +
    ground() + spark(28, 44, 6) + spark(172, 46, 6, C.blue) +
    cap("你好")
  ),

  /* 您好 — вежливое приветствие старшему: пожилой с тростью */
  "您好": svg(
    bubble(100, 30, 58, 24, "您好", { fs: 14 }) +
    head(56, 60, { hair: "grey" }) + body(56, 71, 21, 23, C.brown) +
    '<line x1="68" y1="80" x2="68" y2="98" stroke="' + C.dark + '" stroke-width="3" stroke-linecap="round"/>' +
    head(142, 62, { hair: "short" }) + body(142, 73, 20, 23, C.green) +
    arm(136, 80, 122, 86, C.green) +
    spark(100, 58, 6, C.red) +
    ground() + cap("您好")
  ),

  /* 哈喽 — неформальное: молодой машет рукой, пузырь 哈喽 */
  "哈喽": svg(
    head(66, 62, { hair: "short" }) + body(66, 73, 20, 24, C.orange) +
    arm(72, 78, 88, 56, C.orange) + arm(60, 80, 46, 88, C.orange) +
    bubble(142, 40, 54, 24, "哈喽", { fill: C.green, fs: 14, tail: "left" }) +
    spark(32, 44, 7, C.blue) +
    ground() + cap("哈喽")
  ),

  /* 喂 — «алло»: телефон в руке, на экране 喂, волны звонка */
  "喂": svg(
    '<rect x="80" y="26" width="40" height="70" rx="9" fill="' + C.dark + '"/>' +
    '<rect x="85" y="36" width="30" height="50" rx="3" fill="' + C.cream + '"/>' +
    '<text x="100" y="70" text-anchor="middle" font-size="22" font-weight="800" fill="' + C.dark + '">喂</text>' +
    '<path d="M72 86 q 10 -7 20 -1" stroke="' + C.skin + '" stroke-width="7" stroke-linecap="round" fill="none"/>' +
    '<path d="M128 85 q 10 -7 20 1" stroke="' + C.skin + '" stroke-width="7" stroke-linecap="round" fill="none"/>' +
    '<path d="M68 46 q -10 13 0 26 M58 42 q -15 17 0 30" stroke="' + C.blue + '" stroke-width="3" stroke-linecap="round" fill="none"/>' +
    '<path d="M132 46 q 10 13 0 26 M142 42 q 15 17 0 30" stroke="' + C.blue + '" stroke-width="3" stroke-linecap="round" fill="none"/>' +
    cap("喂")
  ),

  /* 大家好 — приветствие группе: трое и пузырь 大家好 */
  "大家好": svg(
    bubble(100, 28, 76, 24, "大家好", { fs: 14, tail: "down" }) +
    head(40, 68, { hair: "bun", hcol: "#5b3b23" }) + body(40, 79, 17, 18, C.green) +
    head(100, 64, { hair: "short" }) + body(100, 75, 19, 21, C.orange) +
    arm(106, 80, 118, 68, C.orange) +
    head(160, 68, { hair: "short" }) + body(160, 79, 17, 18, C.blue) +
    ground() + cap("大家好")
  ),

  /* 早上好 — доброе утро: восходящее солнце, человек потягивается */
  "早上好": svg(
    '<path d="M74 96 a 26 26 0 0 1 52 0 z" fill="' + C.orange + '"/>' +
    '<line x1="100" y1="62" x2="100" y2="52" stroke="' + C.orange + '" stroke-width="3.5" stroke-linecap="round"/>' +
    '<line x1="128" y1="80" x2="138" y2="74" stroke="' + C.orange + '" stroke-width="3.5" stroke-linecap="round"/>' +
    '<line x1="72" y1="80" x2="62" y2="74" stroke="' + C.orange + '" stroke-width="3.5" stroke-linecap="round"/>' +
    head(160, 60, { hair: "short" }) + body(160, 71, 17, 22, C.green) +
    arm(154, 76, 142, 58, C.green) + arm(166, 76, 178, 58, C.green) +
    '<path d="M30 40 q 5 -6 10 0 q 5 -6 10 0" stroke="' + C.brown + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    ground(96) + cap("早上好")
  ),

  /* 晚上好 — добрый вечер: месяц, звёзды, светящееся окно */
  "晚上好": svg(
    '<circle cx="76" cy="42" r="20" fill="' + C.yel + '"/>' +
    '<circle cx="85" cy="36" r="16" fill="' + BG + '"/>' +
    spark(120, 30, 6) + spark(140, 48, 5, C.yel) + spark(34, 66, 5, C.yel) +
    '<polygon points="132,62 158,44 184,62" fill="' + C.red + '"/>' +
    '<rect x="138" y="62" width="40" height="32" rx="3" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2"/>' +
    '<rect x="148" y="70" width="13" height="13" rx="2" fill="' + C.yel + '"/>' +
    cap("晚上好")
  ),

  /* 再见 — до свидания: человек машет и уходит, след-линии */
  "再见": svg(
    bubble(58, 36, 54, 24, "再见", { tail: "left", fs: 14 }) +
    head(124, 56, { hair: "long", hcol: "#5b3b23" }) + body(124, 67, 18, 22, C.blue) +
    arm(120, 72, 104, 54, C.blue) + arm(130, 76, 142, 86, C.blue) +
    '<path d="M118 89 l -5 11 M130 89 l 3 11" stroke="' + C.dark + '" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M84 72 h 12 M88 80 h 12 M92 88 h 12" stroke="' + C.line + '" stroke-width="2.5" stroke-linecap="round"/>' +
    ground() + cap("再见")
  ),

  /* 明天见 — до завтра: календарь со 明 и солнце через стрелку */
  "明天见": svg(
    '<rect x="32" y="42" width="52" height="46" rx="6" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2.5"/>' +
    '<rect x="32" y="42" width="52" height="13" rx="6" fill="' + C.red + '"/>' +
    '<rect x="32" y="49" width="52" height="6" fill="' + C.red + '"/>' +
    '<line x1="43" y1="35" x2="43" y2="45" stroke="' + C.dark + '" stroke-width="3" stroke-linecap="round"/>' +
    '<line x1="73" y1="35" x2="73" y2="45" stroke="' + C.dark + '" stroke-width="3" stroke-linecap="round"/>' +
    '<text x="58" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="' + C.dark + '">明</text>' +
    arrow(92, 58, 116, 56, C.orange) +
    '<circle cx="140" cy="56" r="15" fill="' + C.orange + '"/>' +
    '<line x1="140" y1="36" x2="140" y2="30" stroke="' + C.orange + '" stroke-width="3" stroke-linecap="round"/>' +
    '<line x1="158" y1="44" x2="164" y2="38" stroke="' + C.orange + '" stroke-width="3" stroke-linecap="round"/>' +
    '<line x1="122" y1="44" x2="116" y2="38" stroke="' + C.orange + '" stroke-width="3" stroke-linecap="round"/>' +
    cap("明天见")
  ),

  /* ============================================================
     b1l2 — КАК ТЕБЯ ЗОВУТ
     ============================================================ */

  /* 我 — «я»: человек показывает на себя, кольцо + стрелка к нему */
  "我": svg(
    '<circle cx="104" cy="72" r="34" fill="none" stroke="' + C.orange + '" stroke-width="2.5" stroke-dasharray="5 6"/>' +
    head(104, 50, { hair: "short" }) + body(104, 61, 24, 28, C.red) +
    arrow(52, 36, 88, 56, C.orange, 3.5) +
    cap("我")
  ),

  /* 你 — «ты»: один показывает пальцем на другого (силуэт) */
  "你": svg(
    head(52, 62, { hair: "short" }) + body(52, 73, 20, 24, C.blue) +
    arm(60, 78, 84, 68, C.blue) +
    arrow(90, 68, 118, 64, C.brown, 3) +
    '<circle cx="146" cy="60" r="11" fill="none" stroke="' + C.line + '" stroke-width="2.5" stroke-dasharray="4 4"/>' +
    '<rect x="136" y="73" width="20" height="22" rx="9" fill="none" stroke="' + C.line + '" stroke-width="2.5" stroke-dasharray="4 4"/>' +
    cap("你")
  ),

  /* 他 — «он»: парень */
  "他": svg(
    head(100, 50, { hair: "short" }) + body(100, 61, 22, 26, C.blue) +
    arm(92, 68, 80, 78, C.blue) + arm(108, 68, 120, 78, C.blue) +
    legs(100, 87, 11) +
    ground() + cap("他")
  ),

  /* 她 — «она»: девушка с хвостиком, платье */
  "她": svg(
    head(100, 50, { hair: "long", hcol: "#5b3b23" }) + body(100, 61, 22, 20, C.red) +
    '<path d="M89 81 h 22 l 7 14 h -36 z" fill="' + C.red + '"/>' +
    arm(92, 66, 82, 76, C.red) + arm(108, 66, 118, 76, C.red) +
    '<circle cx="114" cy="38" r="3.5" fill="' + C.orange + '"/>' +
    cap("她")
  ),

  /* 叫 — «звать»: человек называет имя в пузыре */
  "叫": svg(
    head(52, 58, { hair: "short" }) + body(52, 69, 20, 24, C.green) +
    arm(60, 76, 78, 70, C.green) +
    bubble(128, 44, 62, 28, "王明", { tail: "left" }) +
    ground() + cap("叫")
  ),

  /* 名字 — «имя»: бейдж с фото и строчками */
  "名字": svg(
    '<line x1="78" y1="16" x2="88" y2="40" stroke="' + C.brown + '" stroke-width="3"/>' +
    '<line x1="122" y1="16" x2="112" y2="40" stroke="' + C.brown + '" stroke-width="3"/>' +
    '<rect x="62" y="40" width="76" height="48" rx="8" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2.5"/>' +
    '<rect x="70" y="48" width="24" height="24" rx="4" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="1.5"/>' +
    '<line x1="102" y1="54" x2="128" y2="54" stroke="' + C.line + '" stroke-width="3" stroke-linecap="round"/>' +
    '<line x1="102" y1="64" x2="122" y2="64" stroke="' + C.line + '" stroke-width="3" stroke-linecap="round"/>' +
    '<line x1="70" y1="80" x2="128" y2="80" stroke="' + C.red + '" stroke-width="3" stroke-linecap="round"/>' +
    cap("名字")
  ),

  /* 姓 — «фамилия»: одна семья под одной крышей, табличка 王 */
  "姓": svg(
    '<polygon points="34,44 100,20 166,44" fill="' + C.red + '"/>' +
    head(76, 62, { hair: "short" }) + '<rect x="66" y="71" width="20" height="18" rx="8" fill="' + C.blue + '"/>' +
    head(124, 62, { hair: "long", hcol: "#5b3b23" }) + '<rect x="114" y="71" width="20" height="18" rx="8" fill="' + C.orange + '"/>' +
    '<rect x="86" y="86" width="28" height="14" rx="4" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2"/>' +
    '<text x="100" y="97" text-anchor="middle" font-size="11" font-weight="800" fill="' + C.dark + '">王</text>' +
    cap("姓")
  ),

  /* 是 — «быть»: равенство 我 = 学生 */
  "是": svg(
    '<rect x="26" y="44" width="46" height="38" rx="8" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2.5"/>' +
    '<text x="49" y="70" text-anchor="middle" font-size="20" font-weight="800" fill="' + C.dark + '">我</text>' +
    '<line x1="82" y1="58" x2="118" y2="58" stroke="' + C.dark + '" stroke-width="4" stroke-linecap="round"/>' +
    '<line x1="82" y1="68" x2="118" y2="68" stroke="' + C.dark + '" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="128" y="44" width="46" height="38" rx="8" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2.5"/>' +
    '<text x="151" y="69" text-anchor="middle" font-size="15" font-weight="800" fill="' + C.dark + '">学生</text>' +
    spark(151, 32, 7, C.green) +
    cap("是")
  ),

  /* 老师 — «учитель»: доска 你好 и учитель с указкой */
  "老师": svg(
    '<rect x="22" y="26" width="102" height="56" rx="6" fill="' + C.green + '" stroke="' + C.brown + '" stroke-width="2.5"/>' +
    '<text x="73" y="52" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">你好</text>' +
    '<line x1="52" y1="62" x2="94" y2="62" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
    head(158, 50, { hair: "bun" }) + body(158, 61, 20, 28, C.brown) +
    arm(152, 68, 134, 56, C.brown) +
    '<line x1="134" y1="57" x2="114" y2="46" stroke="' + C.dark + '" stroke-width="2.5" stroke-linecap="round"/>' +
    ground() + cap("老师")
  ),

  /* 学生 — «студент»: рюкзак и книга в руке */
  "学生": svg(
    head(84, 52, { hair: "short" }) + body(84, 63, 21, 25, C.orange) +
    '<rect x="66" y="66" width="13" height="18" rx="5" fill="' + C.red + '"/>' +
    arm(92, 70, 106, 62, C.orange) +
    '<rect x="104" y="56" width="20" height="14" rx="2" fill="' + C.cream + '" stroke="' + C.blue + '" stroke-width="2"/>' +
    '<line x1="114" y1="56" x2="114" y2="70" stroke="' + C.blue + '" stroke-width="2"/>' +
    legs(84, 88, 10) +
    ground() + cap("学生")
  ),

  /* 中国人 — «китаец»: флаг с звёздами и человек машет */
  "中国人": svg(
    '<line x1="52" y1="22" x2="52" y2="96" stroke="' + C.brown + '" stroke-width="3.5" stroke-linecap="round"/>' +
    '<rect x="54" y="24" width="48" height="30" rx="3" fill="' + C.red + '"/>' +
    spark(66, 34, 7, C.yel) + spark(80, 42, 4, C.yel) + spark(86, 32, 4, C.yel) +
    head(138, 54, { hair: "short" }) + body(138, 65, 21, 26, C.green) +
    arm(144, 70, 158, 56, C.green) +
    legs(138, 91, 9) +
    ground() + cap("中国人")
  ),

  /* ============================================================
     b1l3 — СПАСИБО И ПОХВАЛА + ключи (разбор иероглифов)
     ============================================================ */

  /* 谢谢 — «спасибо»: лёгкий поклон, руки вместе, сердечки */
  "谢谢": svg(
    head(100, 54, { hair: "short" }) + body(100, 65, 22, 24, C.orange) +
    arm(92, 72, 100, 82, C.orange) + arm(108, 72, 100, 82, C.orange) +
    heart(58, 40, 1.2) + heart(140, 36, 1.5) +
    ground() + cap("谢谢")
  ),

  /* 不客气 — «не за что»: отмахивается, «пустяки!» */
  "不客气": svg(
    head(96, 54, { hair: "long", hcol: "#5b3b23" }) + body(96, 65, 22, 25, C.green) +
    arm(104, 72, 124, 62, C.green) +
    '<path d="M130 56 q 8 8 0 16 M138 52 q 11 11 0 22" stroke="' + C.line + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    spark(52, 44, 7, C.blue) +
    ground() + cap("不客气")
  ),

  /* 对不起 — «извините»: глубокий поклон, капля смущения */
  "对不起": svg(
    head(123, 58, { hair: "short" }) +
    '<rect x="94" y="66" width="20" height="26" rx="9" fill="' + C.blue + '" transform="rotate(38 104 79)"/>' +
    arm(106, 78, 124, 84, C.blue) +
    '<path d="M132 32 c -4 7 -8 10 -8 15 a 8 8 0 0 0 16 0 c 0 -5 -4 -8 -8 -15 z" fill="' + C.blue + '"/>' +
    '<text x="58" y="50" text-anchor="middle" font-size="22" font-weight="800" fill="' + C.red + '">!</text>' +
    '<text x="50" y="70" text-anchor="middle" font-size="22" font-weight="800" fill="' + C.red + '">!</text>' +
    ground() + cap("对不起")
  ),

  /* 没关系 — «ничего страшного»: улыбка + рука гладит по плечу */
  "没关系": svg(
    '<circle cx="70" cy="56" r="24" fill="' + C.yel + '" stroke="' + C.brown + '" stroke-width="2.5"/>' +
    '<path d="M60 50 q 4 -5 9 0 M73 50 q 4 -5 9 0" stroke="' + C.dark + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<path d="M61 62 q 9 9 19 0" stroke="' + C.dark + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<path d="M150 76 L 106 62" stroke="' + C.orange + '" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="100" cy="60" r="7" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="1.5"/>' +
    spark(140, 34, 7, C.blue) +
    cap("没关系")
  ),

  /* 太棒了 — «супер!»: большой палец вверх и звёзды */
  "太棒了": svg(
    '<rect x="78" y="56" width="30" height="30" rx="9" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="2"/>' +
    '<rect x="84" y="32" width="13" height="27" rx="6.5" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="2" transform="rotate(-6 90 45)"/>' +
    '<rect x="70" y="64" width="10" height="22" rx="4" fill="' + C.blue + '"/>' +
    '<line x1="87" y1="65" x2="99" y2="65" stroke="' + C.skst + '" stroke-width="2"/>' +
    spark(56, 42, 8) + spark(140, 36, 8, C.red) + spark(148, 62, 6, C.blue) +
    cap("太棒了")
  ),

  /* ---------- ключи: картинка = примечание из урока ---------- */

  /* 好 = 女 женщина + 子 ребёнок: женщина с ребёнком — это хорошо */
  "好": svg(
    head(72, 52, { hair: "long", hcol: "#5b3b23" }) + body(72, 63, 24, 22, C.red) +
    '<path d="M60 85 h 24 l 7 12 h -38 z" fill="' + C.red + '"/>' +
    arm(80, 70, 102, 72, C.red) +
    head(112, 62, { r: 8, hair: "short" }) + '<rect x="103" y="69" width="17" height="17" rx="7" fill="' + C.blue + '"/>' +
    heart(146, 44, 1.3) +
    cap("好")
  ),

  /* 见 = 目 глаз + 儿 ноги: глаз, который ходит */
  "见": svg(
    '<path d="M50 52 q 34 -26 68 0 q -34 26 -68 0 z" fill="' + C.cream + '" stroke="' + C.dark + '" stroke-width="2.5"/>' +
    '<circle cx="84" cy="52" r="11" fill="' + C.blue + '"/>' +
    '<circle cx="84" cy="52" r="5" fill="' + C.dark + '"/>' +
    '<path d="M78 70 l -8 16 M92 70 l 8 14" stroke="' + C.dark + '" stroke-width="4" stroke-linecap="round"/>' +
    spark(140, 34, 7) +
    cap("见")
  ),

  /* 工 = инструмент между двумя уровнями земли */
  "工": svg(
    '<rect x="36" y="34" width="128" height="12" rx="4" fill="' + C.brown + '"/>' +
    '<rect x="36" y="72" width="128" height="12" rx="4" fill="' + C.brown + '"/>' +
    '<rect x="92" y="34" width="16" height="50" rx="4" fill="' + C.orange + '"/>' +
    spark(140, 26, 6) + spark(60, 58, 5, C.blue) +
    cap("工")
  ),

  /* 厂 = навес у скалы — мастерская, завод */
  "厂": svg(
    '<path d="M46 32 h 108" stroke="' + C.brown + '" stroke-width="10" stroke-linecap="round"/>' +
    '<path d="M46 32 q -8 40 8 62" stroke="' + C.brown + '" stroke-width="10" stroke-linecap="round" fill="none"/>' +
    '<rect x="76" y="56" width="54" height="36" rx="4" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2.5"/>' +
    '<rect x="88" y="70" width="13" height="12" rx="2" fill="' + C.blue + '"/>' +
    '<rect x="108" y="70" width="13" height="12" rx="2" fill="' + C.yel + '"/>' +
    cap("厂")
  ),

  /* 作 = 亻 человек + делает: человек стучит молотком */
  "作": svg(
    head(58, 56, { hair: "short" }) + body(58, 67, 21, 22, C.blue) +
    arm(66, 74, 86, 62, C.blue) +
    '<line x1="86" y1="62" x2="102" y2="50" stroke="' + C.brown + '" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="98" y="40" width="18" height="12" rx="3" fill="' + C.orange + '"/>' +
    spark(128, 42, 7) +
    '<rect x="118" y="78" width="46" height="10" rx="3" fill="' + C.brown + '"/>' +
    ground() + cap("作")
  ),

  /* ============================================================
     b2l1 — ЛЮДИ И МЕСТА (завод и офис)
     ============================================================ */

  /* 工作 — «работа»: стол с ноутбуком и человек за ним */
  "工作": svg(
    '<rect x="26" y="74" width="88" height="8" rx="3" fill="' + C.brown + '"/>' +
    '<line x1="36" y1="82" x2="36" y2="98" stroke="' + C.brown + '" stroke-width="4"/>' +
    '<line x1="104" y1="82" x2="104" y2="98" stroke="' + C.brown + '" stroke-width="4"/>' +
    '<rect x="40" y="56" width="26" height="18" rx="3" fill="' + C.dark + '"/>' +
    '<rect x="44" y="60" width="18" height="11" rx="2" fill="' + C.blue + '"/>' +
    head(140, 50, { hair: "short" }) + body(140, 61, 22, 30, C.green) +
    arm(132, 68, 110, 72, C.green) +
    '<circle cx="168" cy="40" r="10" fill="' + C.line + '"/>' +
    '<circle cx="168" cy="40" r="4" fill="' + BG + '"/>' +
    '<rect x="166" y="26" width="4" height="7" rx="1.5" fill="' + C.line + '"/>' +
    '<rect x="166" y="47" width="4" height="7" rx="1.5" fill="' + C.line + '"/>' +
    '<rect x="151" y="38" width="7" height="4" rx="1.5" fill="' + C.line + '"/>' +
    '<rect x="178" y="38" width="7" height="4" rx="1.5" fill="' + C.line + '"/>' +
    ground() + cap("工作")
  ),

  /* 工厂 — «завод»: корпус с пилообразной крышей, труба, дым */
  "工厂": svg(
    '<path d="M30 92 L30 62 L50 50 L50 62 L70 50 L70 62 L90 50 L90 92 Z" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2.5"/>' +
    '<rect x="108" y="42" width="13" height="28" rx="2" fill="' + C.line + '"/>' +
    '<circle cx="115" cy="34" r="6" fill="' + BG + '" stroke="' + C.line + '" stroke-width="2"/>' +
    '<circle cx="127" cy="26" r="8" fill="' + BG + '" stroke="' + C.line + '" stroke-width="2"/>' +
    '<rect x="40" y="72" width="14" height="14" fill="' + C.blue + '"/>' +
    '<rect x="62" y="72" width="14" height="14" fill="' + C.blue + '"/>' +
    '<rect x="82" y="72" width="13" height="20" rx="2" fill="' + C.brown + '"/>' +
    ground() + cap("工厂")
  ),

  /* 办公室 — «офис»: стол, монитор, лампа, кружка */
  "办公室": svg(
    '<rect x="26" y="72" width="148" height="8" rx="3" fill="' + C.brown + '"/>' +
    '<line x1="36" y1="80" x2="36" y2="98" stroke="' + C.brown + '" stroke-width="4"/>' +
    '<line x1="164" y1="80" x2="164" y2="98" stroke="' + C.brown + '" stroke-width="4"/>' +
    '<rect x="44" y="44" width="36" height="26" rx="4" fill="' + C.dark + '"/>' +
    '<rect x="49" y="49" width="26" height="16" rx="2" fill="' + C.blue + '"/>' +
    '<rect x="58" y="70" width="8" height="3" fill="' + C.dark + '"/>' +
    '<path d="M108 72 v-10 l 14 -12" stroke="' + C.dark + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
    '<path d="M116 44 l 17 10 l -8 9 z" fill="' + C.orange + '"/>' +
    '<rect x="142" y="62" width="13" height="10" rx="2" fill="' + C.red + '"/>' +
    '<rect x="84" y="62" width="16" height="10" rx="2" fill="' + C.cream + '" stroke="' + C.line + '" stroke-width="1.5"/>' +
    ground() + cap("办公室")
  ),

  /* 同事 — «коллеги»: двое жмут руки */
  "同事": svg(
    head(58, 56, { hair: "short" }) + body(58, 67, 21, 24, C.blue) +
    head(142, 56, { hair: "long", hcol: "#5b3b23" }) + body(142, 67, 21, 24, C.red) +
    arm(66, 74, 92, 84, C.blue) + arm(134, 74, 108, 84, C.red) +
    spark(100, 64, 7) +
    ground() + cap("同事")
  ),

  /* 经理 — «менеджер»: костюм, галстук, планшет со списком */
  "经理": svg(
    spark(100, 20, 8, C.yel) +
    head(100, 46, { hair: "short" }) + body(100, 57, 26, 30, C.dark) +
    '<polygon points="100,58 96,64 100,76 104,64" fill="' + C.red + '"/>' +
    arm(112, 66, 128, 72, C.dark) +
    '<rect x="126" y="62" width="18" height="23" rx="3" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2"/>' +
    '<line x1="130" y1="70" x2="140" y2="70" stroke="' + C.line + '" stroke-width="2"/>' +
    '<line x1="130" y1="76" x2="140" y2="76" stroke="' + C.line + '" stroke-width="2"/>' +
    ground() + cap("经理")
  ),

  /* 工程师 — «инженер»: каска и рулон чертежа */
  "工程师": svg(
    head(74, 54, { hair: "short", hat: "hard" }) + body(74, 65, 22, 26, C.blue) +
    arm(82, 72, 100, 66, C.blue) +
    '<rect x="102" y="58" width="42" height="13" rx="6.5" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2"/>' +
    '<circle cx="104" cy="64.5" r="6" fill="' + C.orange + '" stroke="' + C.brown + '" stroke-width="2"/>' +
    '<circle cx="142" cy="64.5" r="6" fill="' + C.orange + '" stroke="' + C.brown + '" stroke-width="2"/>' +
    ground() + cap("工程师")
  ),

  /* 工人 — «рабочий»: жилет с полоской, каска, гаечный ключ */
  "工人": svg(
    head(100, 50, { hair: "short", hat: "hard", hatcol: C.orange }) + body(100, 61, 24, 27, C.orange) +
    '<line x1="90" y1="70" x2="110" y2="70" stroke="' + C.cream + '" stroke-width="3"/>' +
    arm(112, 68, 128, 60, C.orange) +
    '<line x1="128" y1="60" x2="142" y2="46" stroke="' + C.line + '" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="146" cy="42" r="6" fill="none" stroke="' + C.line + '" stroke-width="4"/>' +
    arm(88, 68, 74, 76, C.orange) +
    ground() + cap("工人")
  ),

  /* ============================================================
     b2l2 — ПОМОГАЮ КОЛЛЕГАМ
     ============================================================ */

  /* 帮 — «помогать»: ладонь подхватывает человечка */
  "帮": svg(
    '<rect x="116" y="66" width="46" height="24" rx="12" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="2"/>' +
    '<rect x="120" y="56" width="9" height="15" rx="4.5" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="1.5"/>' +
    '<rect x="133" y="54" width="9" height="17" rx="4.5" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="1.5"/>' +
    '<rect x="146" y="56" width="9" height="15" rx="4.5" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="1.5"/>' +
    head(94, 44, { hair: "short" }) + body(94, 55, 17, 22, C.red) +
    legs(94, 77, 8) +
    heart(126, 34, 1.2) +
    cap("帮")
  ),

  /* 帮忙 — «помочь»: двое передают друг другу коробку */
  "帮忙": svg(
    '<rect x="76" y="52" width="34" height="28" rx="4" fill="' + C.orange + '"/>' +
    '<line x1="93" y1="52" x2="93" y2="80" stroke="' + C.cream + '" stroke-width="3"/>' +
    arm(38, 84, 72, 68, C.green) + arm(148, 84, 114, 68, C.blue) +
    spark(100, 38, 6) +
    cap("帮忙")
  ),

  /* 可以 — «можно»: жест «о,кей» — кольцо из пальцев */
  "可以": svg(
    '<circle cx="86" cy="62" r="15" fill="none" stroke="' + C.skin + '" stroke-width="9"/>' +
    '<rect x="98" y="34" width="11" height="26" rx="5.5" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="1.5" transform="rotate(10 103 47)"/>' +
    '<rect x="110" y="38" width="11" height="24" rx="5.5" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="1.5" transform="rotate(22 115 50)"/>' +
    '<rect x="121" y="46" width="11" height="22" rx="5.5" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="1.5" transform="rotate(36 126 57)"/>' +
    '<path d="M72 88 q 16 10 34 2" stroke="' + C.skin + '" stroke-width="8" fill="none" stroke-linecap="round"/>' +
    spark(154, 40, 7, C.green) +
    cap("可以")
  ),

  /* 没问题 — «без проблем»: палец вверх + зелёная галочка */
  "没问题": svg(
    '<rect x="46" y="52" width="27" height="27" rx="8" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="2"/>' +
    '<rect x="52" y="30" width="12" height="25" rx="6" fill="' + C.skin + '" stroke="' + C.skst + '" stroke-width="2"/>' +
    '<rect x="38" y="60" width="9" height="19" rx="4" fill="' + C.blue + '"/>' +
    '<circle cx="134" cy="58" r="22" fill="' + C.green + '"/>' +
    '<path d="M123 58 l 8 9 l 15 -18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    cap("没问题")
  ),

  /* 需要 — «нужно»: человек и облако мысли с гаечным ключом */
  "需要": svg(
    head(46, 60, { hair: "short" }) + body(46, 71, 20, 22, C.blue) +
    arm(54, 76, 68, 70, C.blue) +
    '<circle cx="74" cy="54" r="4" fill="' + C.cream + '" stroke="' + C.line + '" stroke-width="1.5"/>' +
    '<circle cx="85" cy="44" r="6" fill="' + C.cream + '" stroke="' + C.line + '" stroke-width="1.5"/>' +
    '<rect x="98" y="22" width="72" height="36" rx="16" fill="' + C.cream + '" stroke="' + C.line + '" stroke-width="2"/>' +
    '<circle cx="116" cy="40" r="6" fill="none" stroke="' + C.dark + '" stroke-width="4"/>' +
    '<line x1="121" y1="44" x2="138" y2="49" stroke="' + C.dark + '" stroke-width="5" stroke-linecap="round"/>' +
    spark(154, 32, 5, C.orange) +
    ground() + cap("需要")
  ),

  /* 给 — «давать»: одна рука даёт яблоко, другая принимает */
  "给": svg(
    arm(28, 66, 56, 62, C.green) +
    '<circle cx="74" cy="58" r="12" fill="' + C.red + '"/>' +
    '<path d="M74 46 q 2 -6 8 -8" stroke="' + C.brown + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<path d="M78 42 q 11 -7 13 2 q -9 6 -13 -2 z" fill="' + C.green + '"/>' +
    arm(110, 84, 92, 66, C.orange) +
    cap("给")
  ),

  /* 文件 — «документ»: листы с текстом и папка */
  "文件": svg(
    '<rect x="78" y="32" width="46" height="54" rx="4" fill="' + C.yel + '" transform="rotate(7 101 59)"/>' +
    '<rect x="56" y="36" width="50" height="56" rx="4" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2.5"/>' +
    '<line x1="64" y1="50" x2="98" y2="50" stroke="' + C.line + '" stroke-width="3" stroke-linecap="round"/>' +
    '<line x1="64" y1="60" x2="94" y2="60" stroke="' + C.line + '" stroke-width="3" stroke-linecap="round"/>' +
    '<line x1="64" y1="70" x2="90" y2="70" stroke="' + C.line + '" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M116 40 h 16 l 6 8 h 28 v 42 h -50 z" fill="' + C.orange + '"/>' +
    cap("文件")
  ),

  /* ============================================================
     b2l3 — ОФИС И ТЕХНИКА
     ============================================================ */

  /* 电脑 — «компьютер»: монитор, экран, клавиатура */
  "电脑": svg(
    '<rect x="52" y="24" width="96" height="58" rx="7" fill="' + C.dark + '"/>' +
    '<rect x="59" y="31" width="82" height="44" rx="3" fill="' + C.blue + '"/>' +
    '<rect x="66" y="38" width="30" height="8" rx="2" fill="#fff"/>' +
    '<rect x="66" y="52" width="46" height="6" rx="2" fill="#fff" opacity=".7"/>' +
    '<rect x="94" y="82" width="12" height="7" fill="' + C.dark + '"/>' +
    '<rect x="76" y="89" width="48" height="6" rx="3" fill="' + C.dark + '"/>' +
    '<rect x="56" y="97" width="88" height="9" rx="3" fill="' + C.line + '"/>' +
    cap("电脑")
  ),

  /* 打印 — «печатать»: принтер, лист входит и выходит */
  "打印": svg(
    '<rect x="76" y="28" width="48" height="12" rx="2" fill="' + C.cream + '" stroke="' + C.line + '" stroke-width="1.5"/>' +
    '<rect x="70" y="36" width="60" height="14" rx="3" fill="' + C.dark + '"/>' +
    '<rect x="52" y="48" width="96" height="38" rx="8" fill="' + C.line + '"/>' +
    '<rect x="78" y="80" width="44" height="22" rx="2" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2"/>' +
    '<line x1="86" y1="88" x2="114" y2="88" stroke="' + C.line + '" stroke-width="2.5" stroke-linecap="round"/>' +
    '<line x1="86" y1="94" x2="106" y2="94" stroke="' + C.line + '" stroke-width="2.5" stroke-linecap="round"/>' +
    '<circle cx="134" cy="66" r="4" fill="' + C.green + '"/>' +
    cap("打印")
  ),

  /* 开会 — «собрание»: стол и трое, у одного реплика */
  "开会": svg(
    '<ellipse cx="100" cy="72" rx="52" ry="15" fill="' + C.yel + '" stroke="' + C.line + '" stroke-width="2.5"/>' +
    head(58, 54, { hair: "bun" }) + '<rect x="48" y="63" width="20" height="14" rx="7" fill="' + C.red + '"/>' +
    head(100, 46, { hair: "short" }) + '<rect x="90" y="55" width="20" height="14" rx="7" fill="' + C.green + '"/>' +
    head(142, 54, { hair: "short" }) + '<rect x="132" y="63" width="20" height="14" rx="7" fill="' + C.blue + '"/>' +
    bubble(100, 26, 42, 20, "…", { fill: C.red, fs: 16, tail: "down" }) +
    cap("开会")
  ),

  /* 邮件 — «почта»: конверт и значок отправки */
  "邮件": svg(
    '<rect x="44" y="42" width="96" height="52" rx="6" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2.5"/>' +
    '<path d="M44 48 L92 78 L140 48" stroke="' + C.brown + '" stroke-width="2.5" fill="none"/>' +
    '<circle cx="154" cy="34" r="14" fill="' + C.red + '"/>' +
    '<polygon points="147,34 158,27 158,41" fill="#fff"/>' +
    '<path d="M20 58 h 12 M16 68 h 14" stroke="' + C.line + '" stroke-width="2.5" stroke-linecap="round"/>' +
    cap("邮件")
  ),

  /* 报告 — «отчёт»: лист со столбцами и растущая стрелка */
  "报告": svg(
    '<rect x="40" y="26" width="80" height="68" rx="6" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2.5"/>' +
    '<rect x="52" y="64" width="12" height="18" rx="2" fill="' + C.blue + '"/>' +
    '<rect x="69" y="54" width="12" height="28" rx="2" fill="' + C.orange + '"/>' +
    '<rect x="86" y="42" width="12" height="40" rx="2" fill="' + C.red + '"/>' +
    '<line x1="50" y1="82" x2="110" y2="82" stroke="' + C.line + '" stroke-width="2.5" stroke-linecap="round"/>' +
    arrow(116, 84, 146, 42, C.green, 3.5) +
    cap("报告")
  ),

  /* 签字 — «подписать»: документ, подпись и ручка */
  "签字": svg(
    '<rect x="38" y="30" width="76" height="60" rx="6" fill="' + C.cream + '" stroke="' + C.brown + '" stroke-width="2.5"/>' +
    '<line x1="50" y1="44" x2="102" y2="44" stroke="' + C.line + '" stroke-width="3" stroke-linecap="round"/>' +
    '<line x1="50" y1="54" x2="94" y2="54" stroke="' + C.line + '" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M50 76 q 7 -10 14 0 q 7 10 14 0 q 7 -10 14 0 q 5 7 10 3" stroke="' + C.blue + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<g transform="rotate(24 140 56)">' +
    '<rect x="120" y="52" width="36" height="9" rx="4.5" fill="' + C.red + '"/>' +
    '<polygon points="156,52 166,56.5 156,61" fill="' + C.dark + '"/>' +
    '<rect x="116" y="50" width="6" height="13" rx="2" fill="' + C.dark + '"/>' +
    "</g>" +
    cap("签字")
  )
  };
  /* экспорт: WORD_ART + обёртка wordArtHtml(key, cls) */
  window.WORD_ART = WORD_ART;
  window.wordArtHtml = function (key, cls) {
    const svgStr = WORD_ART[key] || (typeof DQ_ART !== "undefined" && DQ_ART[key]) || null;
    if (!svgStr) return null;
    return '<div class="situ-img ' + (cls || "") + ' dq-art">' + svgStr + "</div>";
  };
})();
