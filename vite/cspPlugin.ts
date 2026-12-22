import type { Plugin } from "vite";

// В dev Vite вставляет inline-скрипт React Refresh, а script-src 'self' его
// запретил бы, поэтому политику добавляем только в прод-сборку.
// Внешних источников кода, стилей, шрифтов и видео нет намеренно: система
// работает на серверах без интернета, всё нужное лежит в сборке.
// blob: во frame-src нужен просмотру PDF: вложение открывается в iframe.
// connect-src и img-src открыты по схемам: адреса API и Reverb приходят из env и
// на этапе сборки неизвестны. http — для серверов клиентов без https: иначе
// браузер блокирует фото пользователей.
const POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: http: https:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "connect-src 'self' http: https: ws: wss:",
  "worker-src 'self' blob:",
  "frame-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export const cspPlugin = (): Plugin => ({
  name: "interlink-csp",
  apply: "build",
  transformIndexHtml: () => [
    {
      tag: "meta",
      attrs: { "http-equiv": "Content-Security-Policy", content: POLICY },
      injectTo: "head-prepend",
    },
    {
      tag: "meta",
      attrs: { name: "referrer", content: "strict-origin-when-cross-origin" },
      injectTo: "head-prepend",
    },
  ],
});
