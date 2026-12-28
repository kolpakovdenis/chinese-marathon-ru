/* ============================================================
   server.js — мини-сервер для игры «Китайский марафон»
   ------------------------------------------------------------
   Зачем: браузеры запрещают доступ к микрофону локальным файлам
   (file://). Запусти этот сервер — и открой http://localhost:3000 :
   игра откроется как «настоящий сайт», и микрофон в упражнениях
   «Произнеси вслух» и «Тон-тренажёр» заработает.

   Запуск:  node server.js        (нужен установленный Node.js)
   Без Node: python -m http.server 8000  →  http://localhost:8000
   ============================================================ */
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;           // папка, где лежит этот файл и index.html
const PORT = process.env.PORT || 3000;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".json": "application/json",
  ".mp3": "audio/mpeg", ".wav": "audio/wav", ".woff2": "font/woff2"
};

http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(req.url.split("?")[0]); } catch (e) { p = "/"; }
  if (p === "/" || p === "") p = "/index.html";
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(path.normalize(ROOT))) { res.writeHead(403); res.end("403"); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); res.end("404 — файл не найден"); return; }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    res.end(data);
  });
}).listen(PORT, "0.0.0.0", () => {
  console.log("");
  console.log("  Китайский марафон запущен!");
  console.log("  Открой в браузере:  http://localhost:" + PORT);
  console.log("  (оставь это окно открытым, пока играешь)");
  console.log("");
});
