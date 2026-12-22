// Записывает вызовы WebGL2 в файл: их проигрывает replay.py на настоящем OpenGL, без браузера.
import fs from "node:fs";
const dts = fs.readFileSync("D:/Разработка/Проекты/interlink-front/node_modules/typescript/lib/lib.dom.d.ts", "utf8");
const K = {};
for (const m of dts.matchAll(/readonly ([A-Z][A-Z0-9_]+): (0x[0-9A-Fa-f]+|\d+);/g)) K[m[1]] = Number(m[2]);
export const createMock = (dir) => {
  const calls = [], blobs = []; let size = 0, id = 1;
  const put = (v) => {
    if (v === null || v === undefined) return null;
    if (v.__id) return { o: v.__id };
    if (v.__u) return { u: v.__u };
    if (ArrayBuffer.isView(v) || v instanceof ArrayBuffer) {
      const b = v instanceof ArrayBuffer ? Buffer.from(v.slice(0)) : Buffer.from(v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength));
      blobs.push(b); const r = { b: [size, b.length] }; size += b.length; return r;
    }
    if (Array.isArray(v)) return put(Float32Array.from(v));
    if (v.pixels) return { img: [v.width, v.height], ...put(v.pixels) };
    return v;
  };
  const gl = new Proxy({}, {
    get: (_, k) => {
      if (k in K) return K[k];
      if (k === "getShaderParameter" || k === "getProgramParameter") return () => true;
      if (k === "getExtension") return (n) => (n === "EXT_texture_filter_anisotropic" ? { TEXTURE_MAX_ANISOTROPY_EXT: 0x84FE } : null);
      if (k === "getUniformLocation") return (p, n) => ({ __u: [p.__id, n] });
      return (...a) => {
        const e = [k, a.map((x, i) => (k === "texSubImage2D" && a.length === 10 && i === 8 ? null : x)).map(put)];
        if (k === "texSubImage2D" && a.length === 10) { const s = a[8], w = a[4], h = a[5]; e[1] = [...a.slice(0, 8), put(s.subarray(a[9], a[9] + w * h * 4))]; }
        if (k.startsWith("create")) { e.push(id); calls.push(e); return { __id: id++ }; }
        calls.push(e);
      };
    },
  });
  return { gl, mark: (name) => calls.push(["__frame", [name]]), save: () => { fs.writeFileSync(dir + "/calls.json", JSON.stringify(calls)); fs.writeFileSync(dir + "/blobs.bin", Buffer.concat(blobs)); console.log("calls", calls.length, "blob MB", (size / 1e6).toFixed(1)); } };
};
