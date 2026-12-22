import { CABIN } from "../model";
import { DEVELOP, FIELDS, HEADER, LIGHT, NEARBY, SHADOW } from "./chunks";

const VERTEX_IN = `
layout(location = 0) in vec4 aPos;
layout(location = 1) in vec4 aNormal;     // w — самозатенение, запечённое в Blender
layout(location = 2) in vec2 aUv;
uniform vec3 uLo, uSize;
uniform vec4 uUvRect;
uniform mat4 uModel, uViewProj;
`;

/** Сдвиг кадра вибрацией и подгонка под object-fit: cover — одинаково для всех слоёв. */
const PLACE = `
uniform vec4 uFit;
vec4 place(vec4 clip) { return vec4(clip.xy * uFit.xy + uFit.zw * clip.w, clip.zw); }
`;

export const PROP_VS = `${HEADER}${VERTEX_IN}${PLACE}
uniform vec3 uTilt;                       // наклон поверхности чая и высота её уровня
uniform float uWobble, uTime;
out vec3 vPos;
// centroid: на краю модели нормаль берётся внутри треугольника, иначе по контуру бегут случайные светлые пиксели.
centroid out vec3 vNormal;
out vec2 vUv, vFrame;
centroid out float vAo;
void main() {
  vec3 l = uLo + aPos.xyz * uSize, n = aNormal.xyz;
  if (uTilt.z > 0.0) {
    float k = smoothstep(uTilt.z - 0.02, uTilt.z, l.z) * (1.0 - smoothstep(uTilt.z + 0.004, uTilt.z + 0.03, l.z));
    l.z += dot(l.xy, uTilt.xy) * k;
    n.xy -= uTilt.xy * k * step(0.5, n.z);
  }
  if (uWobble > 0.0) {
    float s = uWobble * (0.10 * sin(2.2 * uTime + 2.0 * n.x) * n.z * n.z + 0.08 * cos(1.9 * uTime + 3.0 * n.z) * n.y * n.y);
    l *= 1.0 + s;
  }
  vec4 w = uModel * vec4(l, 1.0);
  vPos = w.xyz; vNormal = mat3(uModel) * n; vAo = aNormal.w; vUv = uUvRect.xy + aUv * uUvRect.zw;
  vec4 c = uViewProj * w;
  vFrame = c.xy / c.w;
  gl_Position = place(c);
}`;

export const DEPTH_VS = `${HEADER}${VERTEX_IN}
void main() { gl_Position = uViewProj * uModel * vec4(uLo + aPos.xyz * uSize, 1.0); }`;
export const DEPTH_FS = `${HEADER}
void main() {}`;

export const PROP_FS = `${HEADER}${LIGHT}${FIELDS}${SHADOW}${NEARBY}${DEVELOP}
in vec3 vPos;
centroid in vec3 vNormal;
in vec2 vUv;
centroid in float vAo;
uniform sampler2D uAlbedo, uDetail, uMetalMap;
uniform vec3 uTint;
uniform vec4 uSurface;      // шероховатость, металл, лак, рассеяние
uniform vec3 uMaps;         // есть ли цвет, рельеф, карта металла
uniform float uBump, uClipZ, uQuality;
uniform int uSelf;
const float SEAT_Z = ${CABIN.seatTop.toFixed(4)};
out vec4 oColor;

vec3 bumpNormal(vec3 n, out float rough) {
  vec3 m = texture(uDetail, vUv).xyz;
  rough = m.z;
  vec3 dx = dFdx(vPos), dy = dFdy(vPos);
  vec2 ux = dFdx(vUv), uy = dFdy(vUv);
  vec3 t = dx * uy.y - dy * ux.y, b = dy * ux.x - dx * uy.x;
  float s = inversesqrt(max(max(dot(t, t), dot(b, b)), 1e-20));
  vec2 k = (m.xy * 2.0 - 1.0) * uBump;
  return normalize(t * s * k.x + b * s * k.y + n);
}

vec2 envBrdf(float r, float nv) {
  vec4 c = r * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
  float a = min(c.x * c.x, exp2(-9.28 * nv)) * c.x + c.y;
  return vec2(-1.04, 1.04) * a + c.zw;
}

float specular(float r, vec3 n, vec3 h, float nl, float nv) {
  float a = r * r, a2 = a * a, nh = max(dot(n, h), 0.0), d = nh * nh * (a2 - 1.0) + 1.0;
  float g = nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2);
  return min(a2 / (PI * d * d) * 0.5 / max(g, 1e-4) * nl, 24.0);
}

void main() {
  if (vPos.z < uClipZ) discard;
  vec3 v = normalize(uEye - vPos), n = normalize(vNormal);
  if (dot(n, v) < -0.05 && !gl_FrontFacing) n = -n;
  vec3 nx = dFdx(n), ny = dFdy(n);
  float bend = min(0.5 * (dot(nx, nx) + dot(ny, ny)), 0.25);
  float rough = uSurface.x;
  if (uMaps.y > 0.5) { float r; n = bumpNormal(n, r); rough = clamp(r * uSurface.x, 0.06, 1.0); }
  vec3 base = uMaps.x > 0.5 ? pow(texture(uAlbedo, vUv).rgb, vec3(2.2)) * uTint : uTint;
  float metal = uMaps.z > 0.5 ? texture(uMetalMap, vUv).r : uSurface.y;
  // Тонкий изогнутый металл меняет наклон внутри одного пикселя: блик размываем на эту величину, иначе он идёт ступеньками.
  rough = pow(min(rough * rough * rough * rough + bend, 1.0), 0.25);
  float nv = clamp(dot(n, v), 0.10, 1.0);

  vec4 key = mainLight(vPos);
  vec2 occ = uQuality > 0.5 ? occlusion(vPos, n, key.xyz, uSelf) : vec2(1.0);
  float ambient = vAo * occ.x * mix(1.0, occ.y, key.w);
  // Светлые и просвечивающие предметы сами подсвечивают свои складки: затенение на них слабее.
  ambient = pow(ambient, 1.0 - 0.5 * max(base.r, max(base.g, base.b)) * (1.0 - metal) - 0.25 * uSurface.w);
  // Подушка утоплена в диван: нижние складки света почти не получают.
  float seat = smoothstep(0.44, 0.50, abs(vPos.x)) * smoothstep(0.24, 0.0, vPos.z - SEAT_Z);
  ambient *= 1.0 - seat * clamp(0.9 - n.z, 0.0, 0.96);
  // Сахар, яблоко и бумага пропускают свет: нормаль для рассеянной части сглажена, терминатор мягкий.
  vec3 soft = normalize(mix(n, key.xyz, uSurface.w * 0.35));
  vec3 sky = irradiance(vPos, soft);
  sky = max(sky + bounceFix(vPos, soft, occ.x), sky * (0.06 + 0.7 * uSurface.w * uSurface.w));
  vec3 diffuse = base * (1.0 - metal) * sky / PI * ambient;

  vec3 f0 = mix(vec3(0.04), base, metal), r = reflect(-v, n);
  float glossOcc = clamp(pow(nv + ambient, 0.4 + 1.6 * rough) - 1.0 + ambient, 0.0, 1.0);
  vec2 ab = envBrdf(rough, nv);
  float low = r.z < 0.0 ? onTable(vPos.xy) * exp(-max(vPos.z - TABLE_Z, 0.0) / 0.12) : 0.0;
  vec3 seen = envAt(r, rough * 4.2);
  if (low > 0.02) seen = mix(seen, sceneAt(vPos, r, rough * 4.2), low);
  vec3 light = diffuse + seen * (f0 * ab.x + ab.y) * glossOcc;
  float coatF = (0.04 + 0.96 * pow(1.0 - nv, 5.0)) * uSurface.z;
  light = light * (1.0 - coatF) + (low > 0.02 ? seen : envAt(r, 0.3)) * coatF * glossOcc;

  float power = max(uSunColor.r, uSunColor.g);
  if (power > 1e-3) {
    float raw = dot(n, uSunDir), nl = max(raw, 0.0), wrap = uSurface.w * 0.5;
    float open = sunThroughWindow(vPos) * sunShadow(vPos + n * 0.0012);
    vec3 h = normalize(v + uSunDir);
    vec3 f = f0 + (1.0 - f0) * pow(1.0 - max(dot(h, v), 0.0), 5.0);
    float lit = max((raw + wrap) / ((1.0 + wrap) * (1.0 + wrap)), 0.0);
    // Сахар и мякоть светятся изнутри: солнце, вошедшее сзади, выходит на теневой стороне.
    light += sunThroughWindow(vPos) * sunShadow(vPos + uSunDir * 0.021) * uSunColor * base * uSurface.w * uSurface.w * 0.18 / PI;
    light += open * uSunColor * (base * (1.0 - metal) * lit / PI + f * specular(max(rough, 0.09), n, h, nl, nv)
      + uSurface.z * 0.04 * specular(0.10, n, h, nl, nv));
  }
  oColor = vec4(develop(light), 1.0);
}`;

/**
 * Приёмник: купе уже есть в видео, поэтому рисуем только то, что добавили предметы, — тень и отражение.
 * Тень холоднее света: солнце закрыто, а небо нет. Считаем её отношением двух проявленных цветов, а остаток тона добавляем поверх.
 */
export const RECEIVER_FS = `${HEADER}${LIGHT}${FIELDS}${SHADOW}${NEARBY}${DEVELOP}
in vec3 vPos;
centroid in vec3 vNormal;
in vec2 vUv;
centroid in float vAo;
uniform sampler2D uMirror;
uniform vec4 uMirrorRect;
const vec3 SEAT_BASE = vec3(0.02, 0.07, 0.08);
out vec4 oColor;
void main() {
  vec3 n = normalize(vNormal);
  bool isTable = n.z > 0.9 && abs(vPos.z - TABLE_Z) < 0.004;
  vec4 key = mainLight(vPos);
  // Под столешницей предметов нет: луч к свету прошёл бы сквозь стол и нашёл бы книги над ним.
  bool isUnder = abs(vPos.x) < 0.46 && vPos.z < TABLE_Z - 0.004;
  vec2 occ = isUnder ? vec2(1.0) : occlusion(vPos, n, key.xyz, -1);
  vec3 sky = irradiance(vPos, n), sun = vec3(0.0);
  float seen = 1.0;
  if (isSunny()) {
    sun = uSunColor * max(dot(n, uSunDir), 0.0) * sunThroughWindow(vPos);
    // До дивана тень летит далеко, и край у неё шире: солнце не точка.
    seen = isUnder ? 1.0 : softShadow(vPos + n * 0.0015, isTable ? 0.00055 : 0.0015);
  }
  vec3 base = (isTable ? TABLE_BASE : SEAT_BASE) / PI;
  // Сгущение у самого касания: узкая щель под предметом не видит ни окна, ни ламп.
  float gap = isUnder ? 1.0 : max(sceneDistance(vPos + n * 0.007, -1), 0.0);
  // Билет, ручка и ложка тоньше этой щели: вокруг них сгущение узкое, иначе видно тёмный ореол.
  float thin = smoothstep(0.002, 0.010, sceneDistance(vPos + n * 0.020, -1) - gap);
  float contact = 1.0 - mix(0.72 * exp(-gap / 0.010) + 0.16 * exp(-gap / 0.035), 0.42 * exp(-gap / 0.0035), thin);
  occ.x *= contact;
  seen *= mix(1.0, contact, 0.6);
  // Отблеск окна на лаке остаётся и в тени: без него тень выходит слишком глухой.
  vec3 v = normalize(uEye - vPos);
  float fresnel = 0.05 + 0.95 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  vec3 sheen = isTable ? envAt(reflect(-v, n), 2.5) * fresnel * 0.8 : vec3(0.0);
  vec3 full = develop(base * (sky + sun) + sheen), dim = develop(base * (sky * occ.x * mix(1.0, occ.y, key.w) + sun * seen) + sheen * mix(1.0, occ.y, 0.5) * contact);
  // Цвет обивки в каждой точке свой, поэтому за пределами стола тень только гасит, без оттенка.
  vec3 keep = clamp(isTable ? dim / max(full, 0.004) : vec3(dot(dim, vec3(1.0)) / max(dot(full, vec3(1.0)), 0.012)), 0.0, 1.0);
  float low = min(keep.r, min(keep.g, keep.b));
  vec4 mirror = vec4(0.0);
  if (isTable) {
    vec2 uv = gl_FragCoord.xy * uMirrorRect.xy;
    vec4 a = textureLod(uMirror, uv, 1.6) * 0.5 + textureLod(uMirror, uv, 3.0) * 0.5;
    mirror = a * fresnel * 0.7;
  }
  float veil = mirror.a * 0.7;
  oColor = vec4(mirror.rgb + full * (keep - low) * (1.0 - veil), veil + (1.0 - low) * (1.0 - veil));
}`;

/** Вывод на экран: край предмета смягчается до резкости видео, иначе слой выглядит вырезанным ножницами. */
export const SCREEN_VS = `${HEADER}
out vec2 vUv;
void main() {
  vUv = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0);
}`;
export const SCREEN_FS = `${HEADER}
in vec2 vUv;
uniform sampler2D uImage;
uniform vec2 uPixel;
out vec4 oColor;
void main() {
  vec2 d = uPixel * 0.42;
  oColor = 0.25 * (texture(uImage, vUv + d) + texture(uImage, vUv - d) + texture(uImage, vUv + vec2(d.x, -d.y)) + texture(uImage, vUv + vec2(-d.x, d.y)));
}`;
