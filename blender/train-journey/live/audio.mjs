// Логика звука на поддельном AudioContext: включение до загрузки, выключение, сбой, свёрнутая вкладка, уход со сцены.
import { createTrainSound, levelAt, LAYERS, KINDS, VOICES, VARIANTS, SLOT } from "./out/audio.mjs";
import fs from "node:fs";
const S = { started: 0, played: [], state: [], fetched: [], ctx: 0, closed: 0 };
const param = (v = 0) => ({ value: v, setTargetAtTime(x) { this.value = x; }, cancelScheduledValues() {}, setValueAtTime(x) { this.value = x; }, linearRampToValueAtTime(x) { this.value = x; } });
const node = (o = {}) => ({ connect: (n) => n, disconnect() {}, ...o });
let gains = [], failNext = false;
globalThis.AudioContext = class { constructor() { S.ctx++; } currentTime = 0; destination = node();
  createGain() { const g = node({ gain: param(1) }); gains.push(g); return g; } createBiquadFilter() { return node({ frequency: param() }); } createStereoPanner() { return node({ pan: param() }); }
  createBufferSource() { return node({ playbackRate: param(1), start(w, off, dur) { if (this.loop) S.started++; else S.played.push([Math.round(off / SLOT / VARIANTS - 0.34), dur]); } }); }
  async decodeAudioData(b) { return { size: b.byteLength }; } async resume() { S.state.push("resume"); } async suspend() { S.state.push("suspend"); } async close() { S.closed++; } };
const dir = "D:/Разработка/Проекты/interlink-front/public";
globalThis.fetch = async (u) => { S.fetched.push(u); if (failNext) return { ok: false, status: 404 }; const b = fs.readFileSync(dir + u); return { ok: true, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
globalThis.window = globalThis; const L = new Set(); globalThis.document = { hidden: false, addEventListener: (_, f) => L.add(f), removeEventListener: (_, f) => L.delete(f) };
globalThis.HTMLMediaElement = { HAVE_CURRENT_DATA: 2 };
const video = { currentTime: 18, readyState: 4, paused: false, requestVideoFrameCallback: () => 1, cancelVideoFrameCallback() {} }, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (n, c) => console.log(c ? "ок " : "ОШИБКА", n); let failed = 0;
const s = createTrainSound({ video, onFail: () => failed++ }), apple = { spec: { name: "apple", mass: 0.5 }, p: [0.2, 0, 0] }, sugar = { spec: { name: "sugar1", mass: 0.12 }, p: [0, 0, 0] };
s.setEnabled(false); ok("до включения ничего не качается", S.ctx === 0 && S.fetched.length === 0);
s.setEnabled(true); s.hit({ body: apple, other: null, surface: "wood", speed: 1 }); await wait(150);
ok("5 файлов, 4 петли, громкость поднята", S.fetched.length === 5 && S.started === 4 && gains[0].gain.value === 0.8);
s.hit({ body: apple, other: null, surface: "wood", speed: 1 }); s.hit({ body: apple, other: sugar, surface: "prop", speed: 1 });
ok("яблоко о стол: фрукт и дерево; повтор ближе 45 мс молчит, сахар звучит: " + S.played.map((p) => KINDS[p[0]]), S.played.map((p) => KINDS[p[0]]).join() === "fruit,wood,sugar");
document.hidden = true; L.forEach((f) => f()); await wait(350); ok("свёрнутая вкладка молчит", gains[0].gain.value === 0 && S.state.at(-1) === "suspend"); document.hidden = false; L.forEach((f) => f()); ok("вернулись — звук снова есть", gains[0].gain.value === 0.8 && S.state.at(-1) === "resume");
s.setEnabled(false); await wait(350); const n = S.played.length; s.hit({ body: apple, other: null, surface: "wood", speed: 1 }); ok("выключено: тишина и сон", gains[0].gain.value === 0 && S.state.at(-1) === "suspend" && S.played.length === n);
s.dispose(); await wait(350); ok("после ухода всё закрыто", S.closed === 1 && L.size === 0);
failNext = true; console.error = () => {}; const b = createTrainSound({ video, onFail: () => failed++ }); b.setEnabled(true); await wait(100); ok("сбой загрузки возвращает кнопку", failed === 1); failNext = false; b.setEnabled(true); await wait(100); ok("повторное нажатие пробует снова", S.ctx === 3 && failed === 1); b.dispose();
console.log("громкость слоёв по секундам цикла:"); for (const t of [0, 30, 50, 57, 61, 61.6, 62.4, 63, 64, 66, 72, 79, 79.4, 80.2, 81, 83.9]) console.log(String(t).padStart(5), Object.entries(LAYERS).map(([k, l]) => `${k} ${levelAt(l.path, t).toFixed(2)}`).join("  "));
const props = JSON.parse(fs.readFileSync(new URL("./assets/props.json", import.meta.url))).bodies.map((x) => x.name); ok("голос есть у каждого предмета", props.every((p) => VOICES[p.replace(/\d+$/, "")]));
