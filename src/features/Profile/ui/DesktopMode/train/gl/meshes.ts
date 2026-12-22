import type { IMeshRange } from "../model";
import { TEA_BOX, TEA_MESH } from "../lib/tea";
import { ATTR, VERTEX_BYTES } from "./layout";

export interface IMesh {
  vao: WebGLVertexArrayObject;
  count: number;
  type: number;
  offset: number;
  lo: readonly number[];
  sz: readonly number[];
  uv: readonly number[];
}

const describe = (gl: WebGL2RenderingContext, offset: number) => {
  gl.enableVertexAttribArray(ATTR.position);
  gl.vertexAttribPointer(ATTR.position, 4, gl.UNSIGNED_SHORT, true, VERTEX_BYTES, offset);
  gl.enableVertexAttribArray(ATTR.normal);
  gl.vertexAttribPointer(ATTR.normal, 4, gl.BYTE, true, VERTEX_BYTES, offset + 8);
  gl.enableVertexAttribArray(ATTR.uv);
  gl.vertexAttribPointer(ATTR.uv, 2, gl.UNSIGNED_SHORT, true, VERTEX_BYTES, offset + 12);
};

/** Все сетки лежат в одном файле; вершины и индексы WebGL требует держать в разных буферах. */
export const createMeshes = (gl: WebGL2RenderingContext, data: ArrayBuffer, ranges: IMeshRange[]): IMesh[] => {
  const vertices = gl.createBuffer(), indices = gl.createBuffer();
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return ranges.map((r) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
    describe(gl, r.vo);
    return { vao, count: r.n, type: r.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, offset: r.io, lo: r.lo, sz: r.sz, uv: r.uv };
  });
};

const gridIndices = (rows: number, segments: number) => {
  const out = new Uint16Array((rows - 1) * segments * 6);
  let k = 0;
  for (let i = 0; i < rows - 1; i++)
    for (let s = 0; s < segments; s++) {
      const a = i * (segments + 1) + s, b = a + segments + 1;
      out.set([a, a + 1, b + 1, a, b + 1, b], k);
      k += 6;
    }
  return out;
};

const createGrid = (gl: WebGL2RenderingContext, rows: number, segments: number, lo: readonly number[], sz: readonly number[]) => {
  const vao = gl.createVertexArray(), buffer = gl.createBuffer(), index = gridIndices(rows, segments);
  const data = new ArrayBuffer(rows * (segments + 1) * VERTEX_BYTES);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  describe(gl, 0);
  const mesh: IMesh = { vao, count: index.length, type: gl.UNSIGNED_SHORT, offset: 0, lo, sz, uv: [0, 0, 1, 1] };
  return { mesh, data, upload: () => { gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); } };
};

export const createTeaMesh = (gl: WebGL2RenderingContext) =>
  createGrid(gl, TEA_MESH.rows, TEA_MESH.segments, TEA_BOX.lo, TEA_BOX.sz);

/** Единичный шар для капель: реальный радиус приходит с матрицей. */
export const createSphere = (gl: WebGL2RenderingContext) => {
  const rows = 25, segments = 32, grid = createGrid(gl, rows, segments, [-1, -1, -1], [2, 2, 2]);
  const u16 = new Uint16Array(grid.data), i8 = new Int8Array(grid.data);
  for (let i = 0; i < rows; i++)
    for (let s = 0; s <= segments; s++) {
      const a = (i / (rows - 1)) * Math.PI, b = (s / segments) * 2 * Math.PI, v = i * (segments + 1) + s;
      const n = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), -Math.cos(a)];
      n.forEach((x, c) => { u16[v * 8 + c] = ((x + 1) / 2) * 65535; i8[v * 16 + 8 + c] = x * 127; });
      i8[v * 16 + 11] = 127;
    }
  grid.upload();
  return grid.mesh;
};
