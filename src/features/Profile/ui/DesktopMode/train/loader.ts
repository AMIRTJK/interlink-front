import type { ICabinManifest, ILightManifest } from "./model";
import type { IRendererAssets } from "./gl/renderer";

const get = async (url: string, signal: AbortSignal) => {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Не загрузился файл сцены: ${url} (${response.status})`);
  return response;
};

const loadImage = async (url: string, signal: AbortSignal) =>
  // Переворот здесь, а не в WebGL: для ImageBitmap параметр UNPACK_FLIP_Y игнорируется.
  createImageBitmap(await (await get(url, signal)).blob(), { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });

/** Всё, что нужно живому слою: сетки, свет и текстуры. Грузится параллельно с началом видео. */
export const loadSceneAssets = async (base: string, signal: AbortSignal): Promise<IRendererAssets> => {
  const json = async <T>(name: string) => (await get(base + name, signal)).json() as Promise<T>;
  const bytes = async (name: string) => (await get(base + name, signal)).arrayBuffer();
  const manifest = await json<ICabinManifest>("props.json");
  const names = new Set(manifest.bodies.flatMap((b) => b.parts.flatMap((p) => [p.a, p.nr, p.mt])).filter((n): n is string => Boolean(n)));
  const [meshes, lightManifest, light, lut, images] = await Promise.all([
    bytes("props.bin"), json<ILightManifest>("light.json"), bytes("light.bin"), bytes("lut.bin"),
    Promise.all([...names].map(async (n) => [n, await loadImage(base + n, signal)] as const)),
  ]);
  return { manifest, meshes, lightManifest, light, lut: new Uint8Array(lut), images: new Map(images) };
};
