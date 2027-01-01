/* ============================================================
   ИЛЛЮСТРАЦИИ (img/ — папка рядом с index.html)
   ------------------------------------------------------------
   situ  — картинка-ситуация для каждого урока (обложка, карточки,
           задания). picto — пиктограммы-картинки для иероглифов,
           которые «рисуют» своё значение (как в SuperChinese).
   Для однофайловой сборки build.py заменяет пути "img/…"
   на data-URI, поэтому формат значений менять нельзя.
   ============================================================ */
const IMG = {
  bg: "img/bg.jpg",
  situ: {
    b1l1: "img/situ-b1l1.jpg",
    b1l2: "img/situ-b1l2.jpg",
    b1l3: "img/situ-b1l3.jpg",
    b2l1: "img/situ-b2l1.jpg",
    b2l2: "img/situ-b2l2.jpg",
    b2l3: "img/situ-b2l3.jpg",
    b3l1: "img/situ-b3l1.jpg",
    b3l2: "img/situ-b3l2.jpg",
    b3l3: "img/situ-b3l3.jpg",
    b4l1: "img/situ-b4l1.jpg",
    b4l2: "img/situ-b4l2.jpg",
    b4l3: "img/situ-b4l3.jpg",
    b5l1: "img/situ-b5l1.jpg",
    b5l2: "img/situ-b5l2.jpg",
    b5l3: "img/situ-b5l3.jpg",
    /* урок «Выжимка: суть теста» — новый акварельный рисунок «Погружение»:
       горы, туман, раскрытая книга и пузыри 你 / 好 / 茶 (замена старой
       плоской картинки с книгой) */
    b6l1: "img/b6-pogruzhenie.jpg",
    /* урок «Традиции: здоровье и долголетие» — акварельный «Новогодний Китай»:
       красные фонарики, персик долголетия 寿桃, свиток 寿 и лапша долголетия */
    b8l1: "img/situ-b8l1.jpg"
  },
  picto: {
    "人": "img/picto-ren.jpg",
    "大": "img/picto-da.jpg",
    "山": "img/picto-shan.jpg",
    "水": "img/picto-shui.jpg",
    "木": "img/picto-mu.jpg",
    "口": "img/picto-kou.jpg",
    "日": "img/picto-ri.jpg",
    "月": "img/picto-yue.jpg"
  }
};
/* Картинка-ситуация текущего урока; вне урока — осенний фон */
function curSitu() {
  return (typeof LP !== "undefined" && LP && LP.lesson && IMG.situ[LP.lesson.id]) || IMG.bg;
}
/* HTML блока с картинкой: big — обложка урока, banner — узкая полоса на задании */
function situImgHtml(src, cls) {
  return '<div class="situ-img ' + (cls || "") + '"><img src="' + src + '" alt="" ' +
    'onerror="this.parentNode.classList.add(\'noimg\')" draggable="false"></div>';
}
/* Узкая иллюстрация-ситуация сверху карточки задания */
function situBanner() { return situImgHtml(curSitu(), "banner"); }

/* Единая цепочка картинки слова: AI-иллюстрация слова →
   пиктограмма-иероглиф → SVG-мнемоника. Используется в карточке слова,
   тестах «что это значит» и «как сказать по-китайски». */
function wordImgHtml(h, cls) {
  if (IMG.word && IMG.word[h]) return situImgHtml(IMG.word[h], cls);
  if (IMG.picto[h]) return situImgHtml(IMG.picto[h], "picto");
  return wordArtHtml(h, cls) || null;
}

/* ============================================================
   SVG-ПОДСКАЗКИ БЛОКА «ПОГРУЖЕНИЕ» (b6)
   ------------------------------------------------------------
   Вместо осенней картинки — интуитивный рисунок к каждому
   вопросу теста и к каждой карточке выжимки. Рисунки встроены
   как SVG (работают офлайн, чёткие на любом экране).
   Ключ — иероглиф/фраза вопроса (q.zh в тесте, w.h в карточках).
   ============================================================ */
const DQ_SVG_OPEN = '<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">';

/* Карточки-«плитки» слов с подсветкой важной (для вопросов про порядок слов) */
function dqCardsSvg(list, hi, mark) {
  const n = list.length, gap = 8, x0 = 10, W = 180, y = 54, h = 40;
  const w = (W - (n - 1) * gap) / n;
  let s = "";
  list.forEach((t, k) => {
    const cx = x0 + k * (w + gap) + w / 2;
    const hiK = k === hi;
    s += '<rect x="' + (x0 + k * (w + gap)).toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) +
      '" height="' + h + '" rx="9" fill="' + (hiK ? "#ffdf8f" : "#fffdf8") + '" stroke="' +
      (hiK ? "#e4573d" : "#cbb088") + '" stroke-width="' + (hiK ? 2.6 : 1.5) + '"/>' +
      '<text x="' + cx.toFixed(1) + '" y="' + (y + 27) + '" text-anchor="middle" font-size="' +
      (t.length >= 3 ? 13 : t.length === 2 ? 16 : 20) + '" font-weight="700" fill="#4a3421">' + t + "</text>";
    if (hiK) {
      if (mark === "q") s += '<circle cx="' + cx.toFixed(1) + '" cy="36" r="9" fill="#e4573d"/>' +
        '<text x="' + cx.toFixed(1) + '" y="40.5" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">?</text>';
      else if (mark === "heart") s += '<path transform="translate(' + cx.toFixed(1) + ',37)" d="M0,-3 C-1,-8 -9,-8 -9,-2 C-9,3 -4,6 0,9 C4,6 9,3 9,-2 C9,-8 1,-8 0,-3 Z" fill="#e4573d"/>';
      else s += '<circle cx="' + cx.toFixed(1) + '" cy="36" r="9" fill="#ffb54d"/><circle cx="' + (cx + 4).toFixed(1) + '" cy="33" r="7.5" fill="#fdf2dd"/>';
    }
  });
  return DQ_SVG_OPEN + s +
    '<line x1="24" y1="106" x2="168" y2="106" stroke="#b59a76" stroke-width="3" stroke-linecap="round"/>' +
    '<polygon points="178,106 166,100 166,112" fill="#b59a76"/>' +
    '<text x="100" y="117" text-anchor="middle" font-size="10" fill="#b59a76">порядок слов слева направо</text></svg>';
}

const DQ_ART = {

  /* 哪里哪里 — скромный ответ на похвалу: bubble «你真棒!» и встречный пузырь-отмашка */
  "哪里哪里": DQ_SVG_OPEN +
    '<rect x="10" y="12" width="104" height="40" rx="12" fill="#e4573d"/>' +
    '<path d="M28 50 l6 14 11 -14 z" fill="#e4573d"/>' +
    '<text x="62" y="37" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">你真棒！</text>' +
    '<circle cx="42" cy="88" r="13" fill="#8a5a2e"/><rect x="24" y="98" width="38" height="16" rx="8" fill="#8a5a2e"/>' +
    '<path d="M63 78 q6 -5 0 -10 M67 90 q7 -6 0 -12" fill="none" stroke="#e4573d" stroke-width="2.5" stroke-linecap="round"/>' +
    '<rect x="88" y="62" width="104" height="42" rx="12" fill="#fffdf8" stroke="#8a5a2e" stroke-width="2"/>' +
    '<path d="M98 104 l-5 13 16 -12 z" fill="#fffdf8"/>' +
    '<text x="140" y="89" text-anchor="middle" font-size="18" font-weight="800" fill="#4a3421">哪里哪里</text>' +
    '<polygon points="124,14 127,22 135,25 127,28 124,36 121,28 113,25 121,22" fill="#ffb54d"/>' +
    "</svg>",

  /* 4-й тон — резкое падение голоса вниз */
  "4-й тон": DQ_SVG_OPEN +
    '<circle cx="30" cy="34" r="17" fill="#e4573d"/>' +
    '<text x="30" y="41" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">4</text>' +
    '<line x1="56" y1="28" x2="162" y2="90" stroke="#4a3421" stroke-width="7" stroke-linecap="round"/>' +
    '<polygon points="174,97 158,97 166,83" fill="#4a3421"/>' +
    '<text x="148" y="52" text-anchor="middle" font-size="24" font-weight="800" fill="#e4573d">mà</text>' +
    '<text x="46" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="#8a5a2e">резко вниз!</text>' +
    "</svg>",

  /* 吃豆腐 — «есть тофу»: кубик тофу, палочки и вопрос */
  "吃豆腐": DQ_SVG_OPEN +
    '<rect x="8" y="18" width="78" height="24" rx="10" fill="#e4573d"/>' +
    '<path d="M32 41 l4 12 10 -12 z" fill="#e4573d"/>' +
    '<text x="47" y="35" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">буквально?</text>' +
    '<ellipse cx="92" cy="94" rx="60" ry="11" fill="#ecd9b8"/>' +
    '<polygon points="56,58 72,44 132,44 116,58" fill="#fffef9" stroke="#d9c39a" stroke-width="2"/>' +
    '<polygon points="116,58 132,44 132,78 116,92" fill="#f1e4c8" stroke="#d9c39a" stroke-width="2"/>' +
    '<rect x="56" y="58" width="60" height="34" rx="4" fill="#fffdf8" stroke="#d9c39a" stroke-width="2"/>' +
    '<line x1="146" y1="18" x2="106" y2="70" stroke="#b07a3f" stroke-width="4" stroke-linecap="round"/>' +
    '<line x1="156" y1="24" x2="116" y2="76" stroke="#b07a3f" stroke-width="4" stroke-linecap="round"/>' +
    '<text x="92" y="115" text-anchor="middle" font-size="15" font-weight="800" fill="#4a3421">吃豆腐 «есть тофу»</text>' +
    "</svg>",

  /* 主谓宾 — порядок: кто → делает → что */
  "主谓宾": DQ_SVG_OPEN +
    '<rect x="14" y="28" width="52" height="42" rx="10" fill="#fffdf8" stroke="#8a5a2e" stroke-width="2"/>' +
    '<rect x="74" y="28" width="52" height="42" rx="10" fill="#fffdf8" stroke="#8a5a2e" stroke-width="2"/>' +
    '<rect x="134" y="28" width="52" height="42" rx="10" fill="#fffdf8" stroke="#8a5a2e" stroke-width="2"/>' +
    '<text x="40" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#4a3421">主</text>' +
    '<text x="100" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#4a3421">谓</text>' +
    '<text x="160" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#4a3421">宾</text>' +
    '<polygon points="72,49 66,46 66,52" fill="#b59a76"/><polygon points="132,49 126,46 126,52" fill="#b59a76"/>' +
    '<text x="40" y="86" text-anchor="middle" font-size="11" fill="#b59a76">кто</text>' +
    '<text x="100" y="86" text-anchor="middle" font-size="11" fill="#b59a76">делает</text>' +
    '<text x="160" y="86" text-anchor="middle" font-size="11" fill="#b59a76">что</text>' +
    '<rect x="30" y="93" width="140" height="20" rx="9" fill="#f3e2c4"/>' +
    '<text x="100" y="108" text-anchor="middle" font-size="14" font-weight="700" fill="#4a3421">我爱中国</text>' +
    "</svg>",

  /* 泪 = 氵вода + 目глаз */
  "泪": DQ_SVG_OPEN +
    '<text x="28" y="64" text-anchor="middle" font-size="30" font-weight="800" fill="#3a86c8">氵</text>' +
    '<text x="28" y="92" text-anchor="middle" font-size="12" fill="#b59a76">вода</text>' +
    '<text x="56" y="62" text-anchor="middle" font-size="20" font-weight="800" fill="#b59a76">+</text>' +
    '<path d="M74 52 q24 -18 48 0 q-24 18 -48 0 z" fill="#fffdf8" stroke="#4a3421" stroke-width="2.5"/>' +
    '<circle cx="98" cy="52" r="8" fill="#4a3421"/>' +
    '<text x="98" y="92" text-anchor="middle" font-size="12" fill="#b59a76">глаз</text>' +
    '<text x="130" y="62" text-anchor="middle" font-size="20" font-weight="800" fill="#b59a76">=</text>' +
    '<path d="M158 34 C152 50 145 58 145 67 a13 13 0 0 0 26 0 C171 58 164 50 158 34 z" fill="#6fb1e6"/>' +
    '<text x="158" y="92" text-anchor="middle" font-size="12" fill="#b59a76">слёзы</text>' +
    '<text x="100" y="112" text-anchor="middle" font-size="14" font-weight="800" fill="#4a3421">вода из глаз</text>' +
    "</svg>",

  /* 吃货 — «монстр-гурман»: миска лапши + счастливый едок */
  "吃货": DQ_SVG_OPEN +
    '<rect x="14" y="14" width="56" height="22" rx="9" fill="#3f9d5a"/>' +
    '<text x="42" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">吃货</text>' +
    '<path d="M52 40 q4 -7 0 -13 M64 40 q4 -7 0 -13" fill="none" stroke="#b59a76" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M26 62 h68 c0 22 -14 34 -34 34 s-34 -12 -34 -34 z" fill="#e4573d"/>' +
    '<ellipse cx="60" cy="62" rx="34" ry="9" fill="#ffd9c4"/>' +
    '<path d="M40 57 q5 -7 10 0 q5 7 10 0 q5 -7 10 0" fill="none" stroke="#ffb54d" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="140" cy="66" r="26" fill="#ffd9ab" stroke="#b07a3f" stroke-width="2"/>' +
    '<path d="M128 60 q5 -6 10 0 M144 60 q5 -6 10 0" fill="none" stroke="#4a3421" stroke-width="2.5" stroke-linecap="round"/>' +
    '<ellipse cx="139" cy="76" rx="6.5" ry="8" fill="#8a4a2b"/>' +
    '<line x1="160" y1="28" x2="142" y2="60" stroke="#b07a3f" stroke-width="3.5" stroke-linecap="round"/>' +
    '<line x1="168" y1="32" x2="148" y2="64" stroke="#b07a3f" stroke-width="3.5" stroke-linecap="round"/>' +
    '<text x="94" y="112" text-anchor="middle" font-size="13" font-weight="700" fill="#8a5a2e">поедатель всего!</text>' +
    "</svg>",

  /* p — придыхательный: губы + выдох + свеча гнётся */
  "p": DQ_SVG_OPEN +
    '<text x="34" y="72" text-anchor="middle" font-size="44" font-weight="800" fill="#4a3421">p</text>' +
    '<ellipse cx="84" cy="62" rx="13" ry="9" fill="#9c5533"/>' +
    '<path d="M100 55 q10 7 0 14 M110 51 q14 11 0 22 M122 47 q18 15 0 30" fill="none" stroke="#6fb1e6" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="160" y="54" width="11" height="34" rx="3" fill="#ffd9c4" stroke="#b07a3f" stroke-width="2"/>' +
    '<line x1="165.5" y1="47" x2="165.5" y2="54" stroke="#8a5a2e" stroke-width="2"/>' +
    '<path d="M166 50 c8 -7 3 -15 -5 -18 c5 7 0 13 -7 16 z" fill="#ffb54d"/>' +
    '<text x="110" y="106" text-anchor="middle" font-size="14" font-weight="700" fill="#8a5a2e">сильный выдох: pēn 喷</text>' +
    "</svg>",
  "p — придыхательный": null, /* заполнится ниже — тот же рисунок, что и «p» */

  /* 拿 — рука 手 держит 合 */
  "拿": DQ_SVG_OPEN +
    '<rect x="64" y="16" width="72" height="34" rx="8" fill="#ffd9ab" stroke="#b07a3f" stroke-width="2"/>' +
    '<text x="100" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#4a3421">合</text>' +
    '<line x1="100" y1="54" x2="100" y2="64" stroke="#e4573d" stroke-width="3.5" stroke-linecap="round"/>' +
    '<polygon points="100,74 93,63 107,63" fill="#e4573d"/>' +
    '<path d="M66 90 q6 -14 20 -12 h30 q16 2 20 10 l-2 8 q-26 10 -50 4 q-14 -3 -18 -10 z" fill="#e8b98a" stroke="#b07a3f" stroke-width="2"/>' +
    '<text x="100" y="116" text-anchor="middle" font-size="13" font-weight="700" fill="#8a5a2e">手 «рука» держит 合</text>' +
    "</svg>",

  /* 什么 — «что?»: удивлённое лицо и большой пузырь-вопрос */
  "什么": DQ_SVG_OPEN +
    '<circle cx="50" cy="80" r="21" fill="#ffd9ab" stroke="#b07a3f" stroke-width="2"/>' +
    '<path d="M29 76 a21 21 0 0 1 42 0 q-10 -8 -21 -8 q-11 0 -21 8 z" fill="#4a3421"/>' +
    '<circle cx="43" cy="84" r="2.4" fill="#4a3421"/><circle cx="57" cy="84" r="2.4" fill="#4a3421"/>' +
    '<ellipse cx="50" cy="95" rx="4" ry="5" fill="#8a4a2b"/>' +
    '<rect x="84" y="24" width="104" height="50" rx="14" fill="#fffdf8" stroke="#8a5a2e" stroke-width="2.5"/>' +
    '<path d="M98 72 l-8 18 20 -15 z" fill="#fffdf8"/>' +
    '<text x="136" y="58" text-anchor="middle" font-size="26" font-weight="800" fill="#4a3421">什么？</text>' +
    '<text x="192" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#e4573d">?</text>' +
    "</svg>",

  /* 还行 — «сойдет»: ровный рот и палец горизонтально */
  "还行": DQ_SVG_OPEN +
    '<rect x="130" y="14" width="58" height="22" rx="9" fill="#3f9d5a"/>' +
    '<text x="159" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">还行</text>' +
    '<circle cx="66" cy="62" r="30" fill="#ffd9ab" stroke="#b07a3f" stroke-width="2"/>' +
    '<path d="M52 56 h11 M70 56 h11" stroke="#4a3421" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M55 76 h22" stroke="#4a3421" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="118" y="52" width="22" height="24" rx="8" fill="#e8b98a" stroke="#b07a3f" stroke-width="2"/>' +
    '<rect x="138" y="56" width="34" height="13" rx="6.5" fill="#e8b98a" stroke="#b07a3f" stroke-width="2"/>' +
    '<text x="100" y="110" text-anchor="middle" font-size="12" fill="#8a5a2e">не восторг и не ужас</text>' +
    "</svg>",

  /* 闪 — человек мелькнул в двери: створка, силуэт, линии скорости */
  "闪": DQ_SVG_OPEN +
    '<rect x="100" y="20" width="58" height="78" rx="5" fill="none" stroke="#8a5a2e" stroke-width="3"/>' +
    '<path d="M100 20 L74 28 L74 100 L100 98 z" fill="#f3e2c4" stroke="#8a5a2e" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<circle cx="86" cy="46" r="8" fill="#4a3421"/>' +
    '<line x1="87" y1="54" x2="92" y2="74" stroke="#4a3421" stroke-width="5" stroke-linecap="round"/>' +
    '<line x1="92" y1="74" x2="86" y2="92" stroke="#4a3421" stroke-width="5" stroke-linecap="round"/>' +
    '<line x1="92" y1="74" x2="104" y2="90" stroke="#4a3421" stroke-width="5" stroke-linecap="round"/>' +
    '<line x1="88" y1="60" x2="76" y2="66" stroke="#4a3421" stroke-width="4" stroke-linecap="round"/>' +
    '<line x1="88" y1="60" x2="100" y2="64" stroke="#4a3421" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M26 46 h28 M18 58 h26 M28 70 h24" stroke="#b59a76" stroke-width="3" stroke-linecap="round"/>' +
    '<text x="129" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#4a3421">闪</text>' +
    '<text x="44" y="112" text-anchor="middle" font-size="12" font-weight="700" fill="#8a5a2e">вспышка!</text>' +
    "</svg>",

  /* 摸鱼 — «трогать рыбу»: спящий за столом и рыбка в воде */
  "摸鱼": DQ_SVG_OPEN +
    '<rect x="16" y="16" width="52" height="22" rx="9" fill="#e4573d"/>' +
    '<text x="42" y="32" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">摸鱼</text>' +
    '<line x1="14" y1="74" x2="138" y2="74" stroke="#b07a3f" stroke-width="6" stroke-linecap="round"/>' +
    '<circle cx="66" cy="56" r="17" fill="#ffd9ab" stroke="#b07a3f" stroke-width="2"/>' +
    '<path d="M54 52 q5 4 9 0 M69 52 q5 4 9 0" fill="none" stroke="#4a3421" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M60 66 q7 5 14 0" fill="none" stroke="#4a3421" stroke-width="2.5" stroke-linecap="round"/>' +
    '<rect x="96" y="54" width="30" height="20" rx="2" fill="#6d4325"/>' +
    '<text x="104" y="40" text-anchor="middle" font-size="15" font-weight="800" fill="#b59a76">z</text>' +
    '<text x="114" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#c9b393">z</text>' +
    '<text x="122" y="24" text-anchor="middle" font-size="10" font-weight="800" fill="#d9c9ad">z</text>' +
    '<path d="M8 96 q9 -8 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0" fill="none" stroke="#6fb1e6" stroke-width="3" stroke-linecap="round"/>' +
    '<ellipse cx="150" cy="84" rx="15" ry="8.5" fill="#3a86c8"/>' +
    '<polygon points="163,84 175,76 175,92" fill="#3a86c8"/>' +
    '<circle cx="142" cy="82" r="2.2" fill="#fff"/>' +
    '<text x="100" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="#8a5a2e">филонит, а не рыбачит!</text>' +
    "</svg>",

  /* 好久不见 — встреча после долгой разлуки: календарь «30 дней» */
  "好久不见": DQ_SVG_OPEN +
    '<rect x="58" y="12" width="100" height="34" rx="12" fill="#e4573d"/>' +
    '<path d="M78 44 l-4 12 14 -11 z" fill="#e4573d"/><path d="M138 44 l4 12 -14 -11 z" fill="#e4573d"/>' +
    '<text x="108" y="35" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">好久不见！</text>' +
    '<circle cx="40" cy="80" r="19" fill="#ffd9ab" stroke="#b07a3f" stroke-width="2"/>' +
    '<path d="M21 76 a19 19 0 0 1 38 0 q-9 -7 -19 -7 q-10 0 -19 7 z" fill="#4a3421"/>' +
    '<circle cx="160" cy="80" r="19" fill="#ffd9ab" stroke="#b07a3f" stroke-width="2"/>' +
    '<path d="M141 76 a19 19 0 0 1 38 0 q-9 -7 -19 -7 q-10 0 -19 7 z" fill="#6d4325"/>' +
    '<circle cx="33" cy="84" r="2.4" fill="#4a3421"/><circle cx="47" cy="84" r="2.4" fill="#4a3421"/>' +
    '<circle cx="153" cy="84" r="2.4" fill="#4a3421"/><circle cx="167" cy="84" r="2.4" fill="#4a3421"/>' +
    '<path d="M35 92 q5 4 10 0 M155 92 q5 4 10 0" fill="none" stroke="#4a3421" stroke-width="2.5" stroke-linecap="round"/>' +
    '<rect x="88" y="60" width="44" height="46" rx="6" fill="#fffdf8" stroke="#b07a3f" stroke-width="2"/>' +
    '<rect x="88" y="60" width="44" height="11" rx="4" fill="#e4573d"/>' +
    '<text x="110" y="90" text-anchor="middle" font-size="14" font-weight="800" fill="#4a3421">30天</text>' +
    '<line x1="95" y1="97" x2="125" y2="97" stroke="#d9c39a" stroke-width="2"/>' +
    "</svg>",

  /* 他很帅 — красавец-мужчина с искрами */
  "他很帅": DQ_SVG_OPEN +
    '<circle cx="94" cy="62" r="28" fill="#ffd9ab" stroke="#b07a3f" stroke-width="2"/>' +
    '<path d="M66 58 q4 -26 28 -26 q24 0 28 26 q-13 -10 -28 -10 q-15 0 -28 10 z" fill="#3a2c1e"/>' +
    '<path d="M80 64 q4 4 9 0 M99 64 q4 4 9 0" fill="none" stroke="#4a3421" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M85 78 q9 7 18 0" fill="none" stroke="#4a3421" stroke-width="2.5" stroke-linecap="round"/>' +
    '<polygon points="140,24 143,32 151,35 143,38 140,46 137,38 129,35 137,32" fill="#ffb54d"/>' +
    '<polygon points="160,52 162.5,58 168,60.5 162.5,63 160,69 157.5,63 152,60.5 157.5,58" fill="#ffd77e"/>' +
    '<polygon points="44,26 46.5,32 52,34.5 46.5,37 44,43 41.5,37 36,34.5 41.5,32" fill="#ffd77e"/>' +
    '<rect x="138" y="76" width="44" height="26" rx="10" fill="#e4573d"/>' +
    '<text x="160" y="94" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">帅</text>' +
    "</svg>",

  /* 绿帽子 — зелёная шапка под запретом */
  "绿帽子": DQ_SVG_OPEN +
    '<path d="M58 62 q0 -28 42 -28 q42 0 42 28 z" fill="#3f9d5a"/>' +
    '<circle cx="100" cy="34" r="4" fill="#2e7d40"/>' +
    '<ellipse cx="100" cy="64" rx="54" ry="9" fill="#2e7d40"/>' +
    '<circle cx="100" cy="58" r="40" fill="none" stroke="#e4573d" stroke-width="6"/>' +
    '<line x1="72" y1="30" x2="128" y2="86" stroke="#e4573d" stroke-width="6" stroke-linecap="round"/>' +
    '<text x="100" y="112" text-anchor="middle" font-size="14" font-weight="800" fill="#4a3421">нельзя дарить!</text>' +
    "</svg>",

  /* 3Q — «пасиб» в чате */
  "3Q": DQ_SVG_OPEN +
    '<rect x="62" y="12" width="76" height="94" rx="12" fill="#fffdf8" stroke="#8a5a2e" stroke-width="2.5"/>' +
    '<line x1="86" y1="22" x2="114" y2="22" stroke="#d9c39a" stroke-width="3" stroke-linecap="round"/>' +
    '<polygon points="78,58 74,66 84,62" fill="#e4573d"/>' +
    '<rect x="70" y="34" width="50" height="24" rx="9" fill="#e4573d"/>' +
    '<text x="95" y="51" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">3Q</text>' +
    '<polygon points="122,90 130,96 118,94" fill="#f3e2c4"/>' +
    '<rect x="80" y="66" width="46" height="24" rx="9" fill="#f3e2c4"/>' +
    '<text x="103" y="83" text-anchor="middle" font-size="13" font-weight="700" fill="#4a3421">谢谢</text>' +
    '<polygon points="156,44 159,52 167,55 159,58 156,66 153,58 145,55 153,52" fill="#ffb54d"/>' +
    '<text x="152" y="92" text-anchor="middle" font-size="11" fill="#8a5a2e">как thank you</text>' +
    "</svg>",

  /* — вопросы теста про порядок слов (карточки-плитки) — */
  "我晚上喝茶": dqCardsSvg(["我", "晚上", "喝", "茶"], 1, "moon"),
  "我明天去电影院": dqCardsSvg(["我", "明天", "去", "电影院"], 1, "moon"),
  "你看什么？": dqCardsSvg(["你", "看", "什么？"], 2, "q"),
  "我爱中国": dqCardsSvg(["我", "爱", "中国"], 1, "heart"),

  /* — обложка урока «Выжимка: суть теста»: погружение в книгу с иероглифами — */
  "b6intro": DQ_SVG_OPEN +
    '<text x="100" y="42" text-anchor="middle" font-size="28" font-weight="800" fill="#4a3421">沉浸</text>' +
    '<text x="100" y="60" text-anchor="middle" font-size="12" fill="#b59a76">погружение</text>' +
    '<circle cx="44" cy="70" r="13" fill="#fffdf8" stroke="#6fb1e6" stroke-width="2"/>' +
    '<text x="44" y="75" text-anchor="middle" font-size="11" font-weight="700" fill="#3a86c8">你</text>' +
    '<circle cx="156" cy="64" r="13" fill="#fffdf8" stroke="#6fb1e6" stroke-width="2"/>' +
    '<text x="156" y="69" text-anchor="middle" font-size="11" font-weight="700" fill="#3a86c8">好</text>' +
    '<circle cx="128" cy="44" r="8" fill="#fffdf8" stroke="#6fb1e6" stroke-width="1.6"/>' +
    '<text x="128" y="48" text-anchor="middle" font-size="9" font-weight="700" fill="#3a86c8">茶</text>' +
    '<path d="M102 76 q-26 -12 -52 -4 v24 q26 -8 52 4 z" fill="#fffdf8" stroke="#8a5a2e" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M102 76 q26 -12 52 -4 v24 q-26 -8 -52 4 z" fill="#fffdf8" stroke="#8a5a2e" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<line x1="102" y1="72" x2="102" y2="100" stroke="#8a5a2e" stroke-width="2.5"/>' +
    '<path d="M6 112 q9 -7 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0" fill="none" stroke="#6fb1e6" stroke-width="3" stroke-linecap="round"/>' +
    "</svg>",

  /* — обложка урока «Тест: 20 вопросов»: мишень + дротик — */
  "b6quiz": DQ_SVG_OPEN +
    '<circle cx="88" cy="60" r="34" fill="#fffdf8" stroke="#e4573d" stroke-width="3"/>' +
    '<circle cx="88" cy="60" r="22" fill="none" stroke="#e4573d" stroke-width="3" opacity=".55"/>' +
    '<circle cx="88" cy="60" r="10" fill="#e4573d"/>' +
    '<line x1="156" y1="14" x2="94" y2="56" stroke="#4a3421" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M156 14 l12 -4 M156 14 l4 -12" stroke="#4a3421" stroke-width="3" stroke-linecap="round"/>' +
    '<text x="152" y="86" text-anchor="middle" font-size="26" font-weight="800" fill="#e4573d">?</text>' +
    '<text x="100" y="112" text-anchor="middle" font-size="14" font-weight="800" fill="#3f9d5a">тест из 20 вопросов</text>' +
    "</svg>"
};
/* один рисунок для двух написаний карточки про придыхательный p */
DQ_ART["p — придыхательный"] = DQ_ART["p"];

/* HTML-обёртка рисунка-подсказки; null — если для ключа нет рисунка */
function dqArtHtml(key, cls) {
  const svg = DQ_ART[key];
  if (!svg) return null;
  return '<div class="situ-img ' + (cls || "") + ' dq-art">' + svg + "</div>";
}
/* Иллюстрация урока: своя картинка-ситуация → SVG-подсказка блока → осенний фон.
   idOverride — id урока, когда LP ещё не присвоен (обложка урока).
   У b6l1 теперь настоящая картинка-ситуация (Погружение) — она
   подставляется первой, старый SVG «книга с иероглифами» больше не нужен. */
function situBannerSmart(cls, idOverride) {
  const lid = idOverride || (typeof LP !== "undefined" && LP && LP.lesson && LP.lesson.id) || "";
  if (IMG.situ[lid]) return situImgHtml(IMG.situ[lid], cls);
  const art = lid === "b6l2" ? "b6quiz" : null;
  if (art && DQ_ART[art]) return dqArtHtml(art, cls);
  return situImgHtml(IMG.bg, cls);
}

/* AI-ИЛЛЮСТРАЦИИ СЛОВ (учебные картинки, wNN.jpg)
   Карточка слова берёт IMG.word[h] в первую очередь. */
IMG.word = {
  "你好": "img/w01.jpg",
  "您好": "img/w02.jpg",
  "哈喽": "img/w03.jpg",
  "喂": "img/w04.jpg",
  "大家好": "img/w05.jpg",
  "早上好": "img/w06.jpg",
  "晚上好": "img/w07.jpg",
  "再见": "img/w08.jpg",
  "明天见": "img/w09.jpg",
  "我": "img/w10.jpg",
  "你": "img/w11.jpg",
  "他": "img/w12.jpg",
  "她": "img/w13.jpg",
  "叫": "img/w14.jpg",
  "名字": "img/w15.jpg",
  "姓": "img/w16.jpg",
  "是": "img/w17.jpg",
  "老师": "img/w18.jpg",
  "学生": "img/w19.jpg",
  "中国人": "img/w20.jpg",
  "谢谢": "img/w21.jpg",
  "不客气": "img/w22.jpg",
  "哪里哪里": "img/w23.jpg",
  "对不起": "img/w24.jpg",
  "没关系": "img/w25.jpg",
  "太棒了": "img/w26.jpg",
  "工作": "img/w27.jpg",
  "工厂": "img/w28.jpg",
  "办公室": "img/w29.jpg",
  "同事": "img/w30.jpg",
  "经理": "img/w31.jpg",
  "工程师": "img/w32.jpg",
  "工人": "img/w33.jpg",
  "帮": "img/w34.jpg",
  "帮忙": "img/w35.jpg",
  "可以": "img/w36.jpg",
  "没问题": "img/w37.jpg",
  "需要": "img/w38.jpg",
  "给": "img/w39.jpg",
  "文件": "img/w40.jpg",
  "电脑": "img/w41.jpg",
  "打印": "img/w42.jpg",
  "开会": "img/w43.jpg",
  "邮件": "img/w44.jpg",
  "报告": "img/w45.jpg",
  "签字": "img/w46.jpg",
  "一": "img/w47.jpg",
  "二": "img/w48.jpg",
  "三": "img/w49.jpg",
  "四": "img/w50.jpg",
  "五": "img/w51.jpg",
  "六": "img/w52.jpg",
  "七": "img/w53.jpg",
  "八": "img/w54.jpg",
  "九": "img/w55.jpg",
  "十": "img/w56.jpg",
  "岁": "img/w57.jpg",
  "个": "img/w58.jpg",
  "杯": "img/w59.jpg",
  "本": "img/w60.jpg",
  "妈": "img/w61.jpg",
  "麻": "img/w62.jpg",
  "马": "img/w63.jpg",
  "骂": "img/w64.jpg",
  "喝": "img/w65.jpg",
  "买": "img/w66.jpg",
  "咖啡": "img/w67.jpg",
  "水": "img/w68.jpg",
  "茶": "img/w69.jpg",
  "果汁": "img/w70.jpg",
  "学习": "img/w71.jpg",
  "汉语": "img/w72.jpg",
  "木": "img/w73.jpg",
  "林": "img/w74.jpg",
  "森": "img/w75.jpg",
  "人": "img/w76.jpg",
  "众": "img/w77.jpg",
  "口": "img/w78.jpg",
  "休": "img/w79.jpg",
  "噪": "img/w80.jpg",
  "请问": "img/w81.jpg",
  "问": "img/w82.jpg",
  "这": "img/w83.jpg",
  "那": "img/w84.jpg",
  "什么": "img/w85.jpg",
  "知道": "img/w86.jpg",
  "明白": "img/w87.jpg",
  "你最近怎么样": "img/w88.jpg",
  "棒极了": "img/w89.jpg",
  "非常好": "img/w90.jpg",
  "还行吧": "img/w91.jpg",
  "不错": "img/w92.jpg",
  "一般": "img/w93.jpg",
  "很烂": "img/w94.jpg",
  "很惨": "img/w95.jpg",
  "今天": "img/w96.jpg",
  "明天": "img/w97.jpg",
  "后天": "img/w98.jpg",
  "星期三": "img/w99.jpg",
  "晚上": "img/w100.jpg",
  "早上": "img/w101.jpg",
  "打电话": "img/w102.jpg",
  "回来": "img/w103.jpg",
  "预订": "img/w104.jpg",
  "酒店": "img/w105.jpg",
  "生日": "img/w106.jpg",
  "快乐": "img/w107.jpg",
  "新年快乐": "img/w108.jpg",
  "春节": "img/w109.jpg",
  "恭喜": "img/w110.jpg",
  "恭喜发财": "img/w111.jpg",
  "红包": "img/w112.jpg",
  "祝": "img/w113.jpg",
  "加油": "img/w114.jpg",
  "吃豆腐": "img/w115.jpg",
  "吃货": "img/w116.jpg",
  "还行": "img/w117.jpg",
  "好久不见": "img/w118.jpg",
  "他很帅": "img/w119.jpg",
  "绿帽子": "img/w120.jpg",
  "摸鱼": "img/w121.jpg",
  "泪": "img/w122.jpg",
  "拿": "img/w123.jpg",
  "闪": "img/w124.jpg",
  "好": "img/w125.jpg",
  "见": "img/w126.jpg",
  "工": "img/w127.jpg",
  "厂": "img/w128.jpg",
  "作": "img/w129.jpg",
  "明": "img/w130.jpg",
  "回": "img/w131.jpg",
  "电": "img/w132.jpg",
  "火": "img/w133.jpg",
  "自行车": "img/w134.jpg",
  "熊猫": "img/w135.jpg",
  "主谓宾": "img/w136.jpg",
  "我明天去电影院": "img/w137.jpg",
  "拉": "img/w138.jpg",
  "发": "img/w139.jpg",
  "书": "img/w140.jpg",
  "吃": "img/w141.jpg",
  "天": "img/w142.jpg",
  "猫": "img/w143.jpg",
  "来": "img/w144.jpg",
  "没": "img/w145.jpg",
  "鱼": "img/w146.jpg",
  "年": "img/w147.jpg",
  "学": "img/w148.jpg",
  "直": "img/w149.jpg",
  "爬": "img/w150.jpg",
  "小": "img/w151.jpg",
  "早": "img/w152.jpg",
  "老": "img/w153.jpg",
  "冷": "img/w154.jpg",
  "雨": "img/w155.jpg",
  "狗": "img/w156.jpg",
  "很": "img/w157.jpg",
  "写": "img/w158.jpg",
  "米": "img/w159.jpg",
  "不": "img/w160.jpg",
  "下": "img/w161.jpg",
  "去": "img/w162.jpg",
  "做": "img/w163.jpg",
  "坐": "img/w164.jpg",
  "爱": "img/w165.jpg",
  "快": "img/w166.jpg",
  "慢": "img/w167.jpg",
  "字": "img/w168.jpg",
  "谢": "img/w169.jpg",
  "对": "img/w170.jpg",
  "热": "img/w171.jpg",
  "怕": "img/w172.jpg",
  "卖": "img/w173.jpg",
  "桌子": "img/w174.jpg",
  "健康": "img/w175.jpg",
  "寿": "img/w176.jpg",
  "寿桃": "img/w177.jpg",
  "长寿面": "img/w178.jpg",
  "五福": "img/w179.jpg",
  "人日": "img/w180.jpg",
  "看病": "img/w181.jpg",
  "一个愿望": "img/w182.jpg",
  "一碗长寿面": "img/w183.jpg",
  "一盏花灯": "img/w184.jpg",
  "一根葱": "img/w185.jpg",
  "一件红内衣": "img/w186.jpg",
  "一句祝福": "img/w187.jpg",
  "身体健康": "img/w188.jpg",
  "福寿双全": "img/w189.jpg",
  "心想事成": "img/w190.jpg",
  "生日快乐": "img/w191.jpg",
  "长命百岁": "img/w192.jpg",
  "干杯": "img/w193.jpg"
};
