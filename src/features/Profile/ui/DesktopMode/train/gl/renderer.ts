import { CABIN, type ICabinManifest, type ILightManifest, type IPropPart } from "../model";
import type { IBody } from "../lib/body";
import { add, composeMatrix, rotate } from "../lib/math";
import { glassAxis, offsetFromHolder, writeTeaMesh, type ITea } from "../lib/tea";
import { coverScale, createCameraMatrix, mirrorMatrix, sunMatrix } from "./camera";
import { createLight } from "./light";
import { MAX_OCCLUDERS, MIRROR_SCALE, SHADOW_SIZE, UNIT } from "./layout";
import { FALLBACK_SURFACE, SURFACES, type ISurface } from "./materials";
import { createMeshes, createSphere, createTeaMesh, type IMesh } from "./meshes";
import { CLEAR_FS } from "./clearShader";
import { createProgram, createTexture, type IProgram } from "./program";
import { DEPTH_FS, DEPTH_VS, PROP_FS, PROP_VS, RECEIVER_FS, SCREEN_FS, SCREEN_VS } from "./shaders";
import { createLut, createMirrorTarget, createScreenTarget, createShadowTarget } from "./targets";

export interface IRendererAssets {
  manifest: ICabinManifest;
  meshes: ArrayBuffer;
  lightManifest: ILightManifest;
  light: ArrayBuffer;
  lut: Uint8Array;
  images: Map<string, TexImageSource>;
}

interface IItem {
  body: IBody;
  index: number;
  mesh: IMesh;
  surface: ISurface;
  part?: IPropPart;
  matrix: Float32Array;
}

const KIND: Partial<Record<string, number>> = { cyl: 1, dish: 1, sphere: 2, lemon: 2, pen: 2, drop: 2 };

export const createRenderer = (gl: WebGL2RenderingContext, assets: IRendererAssets, bodies: IBody[], tea: ITea) => {
  const { manifest } = assets;
  const light = createLight(gl, assets.lightManifest, assets.light);
  createLut(gl, assets.lut);
  const solid = createProgram(gl, PROP_VS, PROP_FS), clear = createProgram(gl, PROP_VS, CLEAR_FS);
  const receiver = createProgram(gl, PROP_VS, RECEIVER_FS), depth = createProgram(gl, DEPTH_VS, DEPTH_FS);
  const output = createProgram(gl, SCREEN_VS, SCREEN_FS);
  const shadow = createShadowTarget(gl), mirror = createMirrorTarget(gl), screen = createScreenTarget(gl);
  const parts = manifest.bodies.flatMap((spec) => spec.parts.map((part) => ({ spec, part })));
  const meshes = createMeshes(gl, assets.meshes, [...parts.map((p) => p.part), manifest.occluders]);
  const cabinMesh = meshes[meshes.length - 1], teaMesh = createTeaMesh(gl), sphere = createSphere(gl);
  // Без своего блока картинки заняли бы блок карты теней, и солнечные тени пропали бы.
  gl.activeTexture(gl.TEXTURE0 + UNIT.albedo);
  const textures = new Map([...assets.images].map(([name, image]) => [name, createTexture(gl, image, false)] as const));
  const blank = gl.createTexture(), blankVao = gl.createVertexArray();
  gl.bindTexture(gl.TEXTURE_2D, blank);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));

  const index = new Map(bodies.map((b, i) => [b.spec.name, i]));
  const item = (body: IBody, mesh: IMesh, surface: ISurface, part?: IPropPart): IItem =>
    ({ body, index: index.get(body.spec.name) ?? -1, mesh, surface, part, matrix: new Float32Array(16) });
  const holder = bodies[index.get("holder") ?? 0];
  const items = parts.map(({ spec, part }, i) => item(bodies[index.get(spec.name) ?? 0], meshes[i], SURFACES[part.mat] ?? FALLBACK_SURFACE, part));
  const solids = items.filter((i) => i.surface.kind === "solid"), glass = items.filter((i) => i.surface.kind === "glass");
  const teaItem = item(holder, teaMesh.mesh, SURFACES.tea), drops = tea.drops.map((b) => item(b, sphere, SURFACES.tea));

  const camera = createCameraMatrix(manifest), mirrored = mirrorMatrix(camera, CABIN.tableTop);
  // Столешницу опускаем на миллиметр: билет и ложка лежат на ней вплотную и иначе мерцали бы.
  const cabinMatrix = composeMatrix([0, 0, -0.0012], [0, 0, 0, 1], new Float32Array(16));
  const pos = new Float32Array(MAX_OCCLUDERS * 4), rot = new Float32Array(MAX_OCCLUDERS * 4), half = new Float32Array(MAX_OCCLUDERS * 4);
  let sun = cabinMatrix, fit: [number, number, number, number] = [1, 1, 0, 0], isSunny = false;

  const writeOccluders = () => bodies.forEach((b, i) => {
    // У очков одна оправа: сплошная коробка на их месте затеняла бы книгу целиком.
    const s = b.spec.name === "glasses" ? 0 : b.size, [x, y, z] = b.spec.half, kind = KIND[b.spec.shape] ?? 0;
    // Сахар лежит внутри блюдца: в расчёт теней идёт только его дно, иначе кубики чернеют.
    const isDish = b.spec.shape === "dish", thin = isDish ? 0.35 : 1;
    const isGlass = b.spec.shape === "cyl";
    const p = isDish ? add(b.p, rotate(b.q, [0, 0, -0.65 * z])) : isGlass ? add(b.p, rotate(b.q, [...glassAxis(b.spec), 0])) : b.p;
    pos.set([...p, kind], i * 4);
    rot.set(b.q, i * 4);
    // Подушка и подстаканник заметно меньше своих габаритов: углы мягкие, а ручка тонкая.
    const k = b.spec.shape === "pillow" ? 0.84 : 1, r = isGlass ? 0.0345 : x * k;
    half.set([r * s, y * k * s, z * k * thin * s, (b.spec.shape === "pillow" ? z * 0.6 : 0.001) * s], i * 4);
  });

  const bindScene = (p: IProgram, viewProj: Float32Array, eyeZ: number, time: number) => {
    gl.useProgram(p.program);
    gl.uniformMatrix4fv(p.at("uViewProj"), false, viewProj);
    gl.uniform4fv(p.at("uFit"), fit);
    gl.uniform3f(p.at("uEye"), manifest.eye[0], manifest.eye[1], eyeZ);
    gl.uniform3fv(p.at("uSh"), light.sh);
    gl.uniform3fv(p.at("uSunDir"), light.sunDir);
    gl.uniform3fv(p.at("uSunColor"), light.sunColor);
    gl.uniformMatrix4fv(p.at("uShadowMat"), false, sun);
    gl.uniform1i(p.at("uCount"), bodies.length);
    gl.uniform4fv(p.at("uBodyPos"), pos);
    gl.uniform4fv(p.at("uBodyRot"), rot);
    gl.uniform4fv(p.at("uBodyHalf"), half);
    gl.uniform1f(p.at("uTime"), time);
    gl.uniform1i(p.at("uEnv"), UNIT.env);
    gl.uniform1i(p.at("uLut"), UNIT.lut);
    gl.uniform1i(p.at("uShadow"), UNIT.shadow);
    gl.uniform1i(p.at("uMirror"), UNIT.mirror);
    gl.uniform1i(p.at("uAlbedo"), UNIT.albedo);
    gl.uniform1i(p.at("uDetail"), UNIT.detail);
    gl.uniform1i(p.at("uMetalMap"), UNIT.metal);
  };

  const drawMesh = (p: IProgram, mesh: IMesh, matrix: Float32Array) => {
    gl.uniform3f(p.at("uLo"), mesh.lo[0], mesh.lo[1], mesh.lo[2]);
    gl.uniform3f(p.at("uSize"), mesh.sz[0], mesh.sz[1], mesh.sz[2]);
    gl.uniform4f(p.at("uUvRect"), mesh.uv[0], mesh.uv[1], mesh.uv[2], mesh.uv[3]);
    gl.uniformMatrix4fv(p.at("uModel"), false, matrix);
    gl.bindVertexArray(mesh.vao);
    gl.drawElements(gl.TRIANGLES, mesh.count, mesh.type, mesh.offset);
  };

  const bindMap = (unit: number, name?: string) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, (name && textures.get(name)) || blank);
  };

  const drawSolid = (i: IItem) => {
    const { surface: s, part } = i;
    gl.uniform3fv(solid.at("uTint"), s.tint);
    gl.uniform4f(solid.at("uSurface"), s.rough, s.metal, s.coat, s.soft);
    gl.uniform3f(solid.at("uMaps"), Number(Boolean(part?.a)), Number(Boolean(part?.nr)), Number(Boolean(part?.mt)));
    gl.uniform1f(solid.at("uBump"), s.bump);
    gl.uniform1i(solid.at("uSelf"), i.index);
    bindMap(UNIT.albedo, part?.a); bindMap(UNIT.detail, part?.nr); bindMap(UNIT.metal, part?.mt);
    drawMesh(solid, i.mesh, i.matrix);
  };

  const drawClear = (i: IItem, isLiquid: boolean, isTea: boolean) => {
    gl.uniform3fv(clear.at("uTint"), i.surface.tint);
    gl.uniform1f(clear.at("uLiquid"), Number(isLiquid));
    gl.uniform3f(clear.at("uTilt"), isTea ? tea.tilt[0] : 0, isTea ? tea.tilt[1] : 0, isTea ? tea.level : 0);
    gl.uniform1f(clear.at("uWobble"), isLiquid && !isTea ? 1 : 0);
    drawMesh(clear, i.mesh, i.matrix);
  };

  const placeItems = () => {
    [...items, ...drops].forEach((i) => composeMatrix(i.body.p, i.body.q, i.matrix));
    drops.forEach((i) => { const r = i.body.spec.half[0] * i.body.size; for (let k = 0; k < 12; k++) i.matrix[k] *= r; });
    composeMatrix(holder.p, holder.q, teaItem.matrix);
    const [ox, oy, oz] = offsetFromHolder(holder), m = teaItem.matrix;
    for (let k = 0; k < 3; k++) m[12 + k] += m[k] * ox + m[4 + k] * oy + m[8 + k] * oz;
  };

  const drawShadowMap = () => {
    sun = sunMatrix(light.sunDir);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadow);
    gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(depth.program);
    gl.uniformMatrix4fv(depth.at("uViewProj"), false, sun);
    [...solids, teaItem].forEach((i) => drawMesh(depth, i.mesh, i.matrix));
  };

  const drawMirror = (width: number, height: number, time: number) => {
    mirror.resize(Math.max(1, Math.round(width * MIRROR_SCALE)), Math.max(1, Math.round(height * MIRROR_SCALE)));
    gl.bindFramebuffer(gl.FRAMEBUFFER, mirror.frame);
    gl.viewport(0, 0, mirror.width, mirror.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    bindScene(solid, mirrored, 2 * CABIN.tableTop - manifest.eye[2], time);
    gl.uniform1f(solid.at("uClipZ"), CABIN.tableTop);
    gl.uniform1f(solid.at("uQuality"), 0);
    solids.forEach(drawSolid);
    gl.activeTexture(gl.TEXTURE0 + UNIT.mirror);
    gl.generateMipmap(gl.TEXTURE_2D);
  };

  const drawScreen = (width: number, height: number, time: number) => {
    screen.begin(width, height);
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    bindScene(receiver, camera, manifest.eye[2], time);
    gl.uniform4f(receiver.at("uMirrorRect"), 1 / width, 1 / height, 0, 0);
    drawMesh(receiver, cabinMesh, cabinMatrix);
    bindScene(solid, camera, manifest.eye[2], time);
    gl.uniform1f(solid.at("uClipZ"), -10);
    gl.uniform1f(solid.at("uQuality"), 1);
    solids.forEach(drawSolid);
    bindScene(clear, camera, manifest.eye[2], time);
    drawClear(teaItem, true, true);
    drops.filter((i) => i.body.size > 0.02).forEach((i) => drawClear(i, true, false));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    glass.forEach((i) => drawClear(i, false, false));
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    screen.resolve();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(output.program);
    gl.uniform1i(output.at("uImage"), UNIT.screen);
    gl.uniform2f(output.at("uPixel"), 1 / width, 1 / height);
    gl.bindVertexArray(blankVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);
  };

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  return {
    draw: (width: number, height: number, time: number) => {
      light.update(time);
      const [sx, sy] = coverScale(width, height), [dx, dy] = light.shake(time);
      fit = [sx, sy, dx * sx, dy * sy];
      placeItems();
      writeOccluders();
      writeTeaMesh(tea, teaMesh.data);
      teaMesh.upload();
      const wasSunny = isSunny;
      isSunny = Math.max(...light.sunColor) > 1e-3;
      if (isSunny || wasSunny) drawShadowMap();
      drawMirror(width, height, time);
      drawScreen(width, height, time);
    },
  };
};
