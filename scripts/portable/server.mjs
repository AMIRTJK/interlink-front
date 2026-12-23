import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";

const HOST = "127.0.0.1";
// Порт постоянный: вход и настройки браузер хранит отдельно для каждого порта.
const FIRST_PORT = 4180;
const LAST_PORT = 4189;
const CONTROL_PATH = "/__interlink";
// Чужой сайт не может послать такой заголовок без разрешения сервера,
// поэтому остановить систему из браузера он не сумеет.
const CONTROL_HEADER = "x-interlink-control";
const ROOT = path.join(import.meta.dirname, "dist");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".flac": "audio/flac",
  ".wav": "audio/wav",
  ".pdf": "application/pdf",
  ".wasm": "application/wasm",
};

const findFile = async (pathname) => {
  const file = path.join(ROOT, pathname);
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return null;
  const info = await stat(file).catch(() => null);
  return info?.isFile() ? { file, size: info.size } : null;
};

// Перемотка видео в браузере работает только с ответами по частям.
const parseRange = (header, size) => {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header ?? "");
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(size - Number(match[2]), 0);
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return { start, end, isValid: start <= end && start < size };
};

const sendFile = (req, res, { file, size }, pathname) => {
  const headers = {
    "Content-Type": MIME_TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream",
    "Accept-Ranges": "bytes",
    "Cache-Control": pathname.startsWith("/assets/")
      ? "public, max-age=31536000, immutable"
      : "no-cache",
  };
  const range = parseRange(req.headers.range, size);
  if (range && !range.isValid) {
    res.writeHead(416, { "Content-Range": `bytes */${size}` }).end();
    return;
  }
  const { start, end } = range ?? { start: 0, end: size - 1 };
  if (range) headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
  res.writeHead(range ? 206 : 200, { ...headers, "Content-Length": end - start + 1 });
  if (req.method === "HEAD" || size === 0) {
    res.end();
    return;
  }
  const stream = createReadStream(file, { start, end });
  stream.on("error", () => res.destroy());
  res.on("close", () => stream.destroy());
  stream.pipe(res);
};

const handleRequest = async (req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, `http://${HOST}`).pathname);
    if (pathname.includes("\0")) throw new Error("Недопустимый путь");
  } catch {
    res.writeHead(400).end();
    return;
  }

  if (pathname === CONTROL_PATH && req.headers[CONTROL_HEADER]) {
    res.writeHead(200, { "Content-Type": "application/json", Connection: "close" });
    res.end(JSON.stringify({ app: "interlink" }));
    if (req.method === "POST") {
      server.close();
      server.closeAllConnections();
      setTimeout(() => process.exit(0), 100);
    }
    return;
  }

  const found = await findFile(pathname);
  if (found) {
    sendFile(req, res, found, pathname);
    return;
  }
  // Адреса страниц разбирает сам портал, поэтому на них отдаём index.html.
  const index = path.extname(pathname) ? null : await findFile("/index.html");
  if (index) sendFile(req, res, index, "/index.html");
  else res.writeHead(404).end();
};

const server = createServer((req, res) => {
  handleRequest(req, res).catch(() => res.destroy());
});

const isInterlink = async (port, method) => {
  try {
    const response = await fetch(`http://${HOST}:${port}${CONTROL_PATH}`, {
      method,
      headers: { [CONTROL_HEADER]: "1" },
      signal: AbortSignal.timeout(1500),
    });
    return (await response.json()).app === "interlink";
  } catch {
    return false;
  }
};

const listen = (port) =>
  new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, HOST, () => {
      server.off("error", reject);
      resolve();
    });
  });

const start = async () => {
  for (let port = FIRST_PORT; port <= LAST_PORT; port += 1) {
    // Прежний запуск мог остаться от старой версии — заменяем его собой.
    if (await isInterlink(port, "GET")) {
      await isInterlink(port, "POST");
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    try {
      await listen(port);
      return port;
    } catch (error) {
      if (error.code !== "EADDRINUSE" && error.code !== "EACCES") throw error;
    }
  }
  throw new Error("Нет свободного порта");
};

try {
  const url = `http://${HOST}:${await start()}/`;
  console.log(`\n  Interlink работает: ${url}\n\n  Не закрывайте это окно, пока пользуетесь системой.\n`);
  if (!process.env.INTERLINK_NO_BROWSER) {
    spawn("rundll32", ["url.dll,FileProtocolHandler", url], { stdio: "ignore" });
  }
} catch (error) {
  console.error(`\n  Не удалось запустить Interlink: ${error.message}\n`);
  setTimeout(() => process.exit(1), 60_000);
}
