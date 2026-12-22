import { SHADOW_SIZE, UNIT } from "./layout";

const setLinear = (gl: WebGL2RenderingContext, min: number) => {
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
};

export const createShadowTarget = (gl: WebGL2RenderingContext) => {
  const texture = gl.createTexture(), frame = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE0 + UNIT.shadow);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE);
  setLinear(gl, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return frame;
};

export interface IMirrorTarget {
  frame: WebGLFramebuffer;
  width: number;
  height: number;
  resize: (width: number, height: number) => void;
}

/** Отражение предметов в столешнице; размытие даёт цепочка уменьшенных копий. */
export const createMirrorTarget = (gl: WebGL2RenderingContext): IMirrorTarget => {
  const frame = gl.createFramebuffer(), depth = gl.createRenderbuffer();
  let texture: WebGLTexture | null = null;
  const target: IMirrorTarget = {
    frame, width: 0, height: 0,
    resize: (width, height) => {
      if (target.width === width && target.height === height) return;
      target.width = width; target.height = height;
      gl.deleteTexture(texture);
      texture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + UNIT.mirror);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(width, height))) + 1, gl.RGBA8, width, height);
      setLinear(gl, gl.LINEAR_MIPMAP_LINEAR);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, width, height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
  };
  return target;
};

export interface IScreenTarget {
  begin: (width: number, height: number) => void;
  /** Сводит сглаженный кадр в текстуру и оставляет её в блоке UNIT.screen. */
  resolve: () => void;
}

const SAMPLES = 4;

/** Кадр собирается вне экрана со сглаживанием: перед выводом его край нужно смягчить под видео. */
export const createScreenTarget = (gl: WebGL2RenderingContext): IScreenTarget => {
  const drawn = gl.createFramebuffer(), resolved = gl.createFramebuffer();
  const color = gl.createRenderbuffer(), depth = gl.createRenderbuffer();
  let texture: WebGLTexture | null = null, w = 0, h = 0;
  const allocate = () => {
    gl.bindRenderbuffer(gl.RENDERBUFFER, color);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, SAMPLES, gl.RGBA8, w, h);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, SAMPLES, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, drawn);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.deleteTexture(texture);
    texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + UNIT.screen);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    setLinear(gl, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, resolved);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  };
  return {
    begin: (width, height) => {
      if (w !== width || h !== height) { w = width; h = height; allocate(); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, drawn);
    },
    resolve: () => {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, drawn);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, resolved);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    },
  };
};

export const createLut = (gl: WebGL2RenderingContext, data: Uint8Array) => {
  const n = Math.round(Math.cbrt(data.length / 3));
  gl.activeTexture(gl.TEXTURE0 + UNIT.lut);
  gl.bindTexture(gl.TEXTURE_3D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGB8, n, n, n, 0, gl.RGB, gl.UNSIGNED_BYTE, data);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, axis, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
};
