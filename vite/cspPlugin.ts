import type { Plugin } from "vite";

// В dev Vite вставляет inline-скрипт React Refresh, а script-src 'self' его
// запретил бы, поэтому политику добавляем только в прод-сборку.
// unpkg нужен воркеру pdf.js в DocView.
// connect-src открыт по схемам: адреса API и Reverb приходят из env и на этапе
// сборки неизвестны.
const POLICY = [
  "default-src 'self'",
  "script-src 'self' https://unpkg.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "media-src 'self' blob: https://videos.pexels.com",
  "connect-src 'self' http: https: ws: wss:",
  "worker-src 'self' blob: https://unpkg.com",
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
