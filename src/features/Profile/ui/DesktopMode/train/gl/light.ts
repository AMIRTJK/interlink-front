import { FRAME_H, FRAME_W, type ILightManifest, type TVec3 } from "../model";
import { UNIT } from "./layout";

export interface ILight {
  sunDir: TVec3;
  sunColor: TVec3;
  sh: Float32Array;
  update: (time: number) => void;
  /** Сдвиг кадра вибрацией в координатах экрана от −1 до 1. */
  shake: (time: number) => [number, number];
}

const SH_FLOATS = 81;

/** Свет за окном и в купе в момент цикла: складывается из нескольких заранее найденных компонент. */
export const createLight = (gl: WebGL2RenderingContext, m: ILightManifest, buffer: ArrayBuffer): ILight => {
  const { frames, rank, levels, scale, vib } = m;
  const texels = levels.reduce((s, [w, h]) => s + w * h, 0);
  let at = 0;
  const floats = (n: number) => { const a = new Float32Array(buffer, at, n); at += n * 4; return a; };
  const weights = floats(frames * rank), sun = floats(frames * 6), shBasis = floats(rank * SH_FLOATS), shakes = floats(vib * 2);
  const basis = new Int16Array(buffer, at, rank * texels * 3);
  const pixels = new Float32Array(texels * 4).fill(1);

  gl.activeTexture(gl.TEXTURE0 + UNIT.env);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texStorage2D(gl.TEXTURE_2D, levels.length, gl.RGBA16F, ...levels[0]);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  const k = new Float32Array(rank);
  const light: ILight = {
    sunDir: [0, 0, 1], sunColor: [0, 0, 0], sh: new Float32Array(SH_FLOATS),
    update: (time) => {
      const x = (time / m.duration) * frames, i = Math.floor(x) % frames, j = (i + 1) % frames, f = x - Math.floor(x);
      const mix = (a: Float32Array, n: number, c: number) => (a[i * n + c] ?? 0) * (1 - f) + (a[j * n + c] ?? 0) * f;
      for (let r = 0; r < rank; r++) k[r] = mix(weights, rank, r);
      light.sh.fill(0);
      for (let r = 0; r < rank; r++) for (let c = 0; c < SH_FLOATS; c++) light.sh[c] = (light.sh[c] ?? 0) + (k[r] ?? 0) * (shBasis[r * SH_FLOATS + c] ?? 0);
      light.sunDir = [mix(sun, 6, 0), mix(sun, 6, 1), mix(sun, 6, 2)];
      light.sunColor = [mix(sun, 6, 3), mix(sun, 6, 4), mix(sun, 6, 5)];

      for (let p = 0; p < texels * 4; p += 4) { pixels[p] = 0; pixels[p + 1] = 0; pixels[p + 2] = 0; }
      for (let r = 0; r < rank; r++) {
        const g = ((k[r] ?? 0) * (scale[r] ?? 0)) / 32767, o = r * texels * 3;
        for (let p = 0, q = o; p < texels * 4; p += 4, q += 3) {
          // Индексы в пределах массивов, поэтому «?? 0» движок отбрасывает: чтение из типизированного массива всегда число.
          pixels[p] = (pixels[p] ?? 0) + (basis[q] ?? 0) * g;
          pixels[p + 1] = (pixels[p + 1] ?? 0) + (basis[q + 1] ?? 0) * g;
          pixels[p + 2] = (pixels[p + 2] ?? 0) + (basis[q + 2] ?? 0) * g;
        }
      }
      gl.activeTexture(gl.TEXTURE0 + UNIT.env);
      let o = 0;
      levels.forEach(([w, h], l) => {
        gl.texSubImage2D(gl.TEXTURE_2D, l, 0, 0, w, h, gl.RGBA, gl.FLOAT, pixels, o * 4);
        o += w * h;
      });
    },
    shake: (time) => {
      const x = (time / m.duration) * vib, i = Math.floor(x) % vib, j = (i + 1) % vib, f = x - Math.floor(x);
      const at2 = (c: number) => (shakes[i * 2 + c] ?? 0) * (1 - f) + (shakes[j * 2 + c] ?? 0) * f;

      return [(at2(0) * 2) / FRAME_W, (-at2(1) * 2) / FRAME_H];
    },
  };
  return light;
};
