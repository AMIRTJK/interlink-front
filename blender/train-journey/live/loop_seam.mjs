// Стык видео без браузера: в конце файла браузер перематывает на начало и несколько кадров данных нет (readyState падает).
// Предметы, сдвинутые рукой, должны остаться там, где были, а время — не прыгать.
import { createClock, createPropWorld } from "./out/clock.mjs";
import fs from "node:fs";
globalThis.HTMLMediaElement = { HAVE_CURRENT_DATA: 2 };
let clockMs = 0; globalThis.performance = { now: () => clockMs };
const m = JSON.parse(fs.readFileSync(new URL("./assets/props.json", import.meta.url))), DUR = 84;
let cb = null; const video = { readyState: 0, paused: true, currentTime: 0, requestVideoFrameCallback: (f) => ((cb = f), 1), cancelVideoFrameCallback() {} };
const clock = createClock(video), W = createPropWorld(m.bodies), by = (n) => W.bodies.find((b) => b.spec.name === n);
let real = 0, base = 18, gap = 0, last = -1, times = [], worst = 0, prev = null;
const gapFrames = Number(process.argv[2] ?? 4), startGap = 6;
const frame = () => {
  clockMs += 1000 / 60; real++;
  if (real < startGap) { /* файл ещё грузится */ } else if (real === startGap) { video.readyState = 4; video.paused = false; video.currentTime = 18; }
  else if (real > startGap + 2) {
    if (gap > 0) { if (--gap === 0) { video.readyState = 4; video.currentTime = 0; } }
    else { video.currentTime += 1 / 60; if (video.currentTime >= DUR) { video.currentTime = 0; video.readyState = 1; gap = gapFrames; } }
    if (gap === 0 && cb && real % 1 === 0) { const f = cb; cb = null; f(clockMs, { mediaTime: video.currentTime, expectedDisplayTime: clockMs }); }
  }
  const t = clock.now(); if (last >= 0) { const d = Math.abs(((t - last + 42 + 84) % 84) - 42); if (d > 0.3) times.push(`кадр ${real}: ${last.toFixed(2)} → ${t.toFixed(2)}`); } last = t;
  W.advance(t, 1 / 60);
};
while (real < 60 * 62) frame();                                            // до космоса: файл 80 с, цикл 66 с
const a = by("apple"), c = by("book1"); W.grab(a, [...a.p]);
for (let i = 0; i < 60; i++) { W.grip.target = [a.homeP[0] - 0.45, a.p[1], 1.5]; frame(); } W.release();
W.nudge(c, [0.05, 0, 0.12]);
for (let i = 0; i < 360; i++) { prev = W.bodies.map((b) => [...b.p]); frame(); W.bodies.forEach((b, k) => { const d = Math.hypot(...b.p.map((x, j) => x - prev[k][j])); if (d > worst) { worst = d; by.who = `${b.spec.name} кадр ${real}`; } }); }
console.log("скачки времени:", times.length ? times.join("; ") : "нет"); console.log("наибольший сдвиг предмета за кадр:", (worst * 1000).toFixed(1), "мм", by.who);
