import fs from "node:fs";
import { createMock } from "./mockgl.mjs";
import { createPropWorld, createTea, createRenderer } from "../out/live.mjs";
const A = new URL("../assets/", import.meta.url), rd = (n) => { const b = fs.readFileSync(new URL(n, A)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const L = process.env.LIGHT ?? "light_test", dir = process.argv[2], W = +process.argv[3], H = +process.argv[4], script = process.argv[5];
fs.mkdirSync(dir, { recursive: true });
const manifest = JSON.parse(fs.readFileSync(new URL("props.json", A))), lightManifest = JSON.parse(fs.readFileSync(new URL(L + ".json", A)));
const images = new Map(); for (const f of fs.readdirSync(new URL("rgba/", A))) { const [n, w, h] = f.split("@"); images.set(n, { width: +w, height: parseInt(h), pixels: new Uint8Array(rd("rgba/" + f)) }); }
const world = createPropWorld(manifest.bodies), tea = createTea(world.bodies.find((b) => b.spec.name === "holder"));
world.bodies.push(...tea.drops);
const { gl, mark, save } = createMock(dir);
const R = createRenderer(gl, { manifest, meshes: rd("props.bin"), lightManifest, light: rd(L + ".bin"), lut: new Uint8Array(rd("lut.bin")), images }, world.bodies, tea);
const S = { t: 0, world, tea, by: (n) => world.bodies.find((b) => b.spec.name === n),
  run(s, cb) { const n = Math.round(s * 60); for (let i = 0; i < n; i++) { S.t += 1 / 60; cb?.(i / n); world.advance(S.t % 84, 1 / 60); tea.update(S.t % 84, 1 / 60); } },
  shot(name, lt = S.t % 84) { gl.enable(gl.DEPTH_TEST); R.draw(W, H, lt); mark(`${dir}/${name}`); } };
await (await import("file:///" + script)).default(S);
save();
