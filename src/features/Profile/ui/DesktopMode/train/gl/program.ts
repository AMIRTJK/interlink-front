export interface IProgram {
  program: WebGLProgram;
  /** Адреса uniform-переменных; отсутствующая в шейдере даёт null, и WebGL её молча пропускает. */
  at: (name: string) => WebGLUniformLocation | null;
}

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("WebGL: шейдер не создан");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "WebGL: ошибка шейдера");
  return shader;
};

export const createProgram = (gl: WebGL2RenderingContext, vs: string, fs: string): IProgram => {
  const program = gl.createProgram();
  const parts = [compile(gl, gl.VERTEX_SHADER, vs), compile(gl, gl.FRAGMENT_SHADER, fs)];
  parts.forEach((s) => gl.attachShader(program, s));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "WebGL: ошибка сборки");
  parts.forEach((s) => gl.deleteShader(s));
  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    program,
    at: (name) => {
      if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
      return cache.get(name) ?? null;
    },
  };
};

export const createTexture = (gl: WebGL2RenderingContext, source: TexImageSource, isRepeat: boolean) => {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  const wrap = isRepeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  // Билет и обложки видны почти с ребра: без анизотропной фильтрации текст на них расплывается.
  const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
  if (anisotropy) gl.texParameteri(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return texture;
};
