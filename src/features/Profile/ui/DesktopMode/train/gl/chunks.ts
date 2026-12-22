import { CABIN } from "../model";
import { MAX_OCCLUDERS } from "./layout";

/** Общие куски шейдеров: свет купе, поля расстояний предметов, проявка кадра. */
export const HEADER = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
precision highp sampler3D;
`;

export const LIGHT = `
uniform sampler2D uEnv;            // окружение у столика; уровни — шероховатость
uniform vec3 uSh[27];              // рассеянный свет: столик, левый и правый диван
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uEye;
const float PI = 3.14159265;

vec3 envAt(vec3 d, float lod) {
  vec2 uv = vec2(atan(d.x, d.y) / (2.0 * PI) + 0.5, asin(clamp(d.z, -1.0, 1.0)) / PI + 0.5);
  float h = 48.0 / exp2(lod);
  uv.y = clamp(uv.y, 0.5 / h, 1.0 - 0.5 / h);
  return max(textureLod(uEnv, uv, lod).rgb, 0.0);
}

vec3 shAt(int o, vec3 n) {
  vec3 c = 0.886227 * uSh[o];
  c += 1.023328 * (uSh[o + 1] * n.y + uSh[o + 2] * n.z + uSh[o + 3] * n.x);
  c += 0.858086 * (uSh[o + 4] * n.x * n.y + uSh[o + 5] * n.y * n.z + uSh[o + 7] * n.x * n.z);
  c += 0.247708 * uSh[o + 6] * (3.0 * n.z * n.z - 1.0) + 0.429043 * uSh[o + 8] * (n.x * n.x - n.y * n.y);
  return max(c, 0.0);
}

/** Рассеянная освещённость в точке: между столиком и диванами плавно переходит. */
vec3 irradiance(vec3 p, vec3 n) {
  float k = smoothstep(0.38, 0.66, abs(p.x));
  vec3 c = shAt(0, n);
  if (k > 0.0) c = mix(c, shAt(p.x < 0.0 ? 9 : 18, n), k);
  return c;
}

/** Откуда приходит основная часть рассеянного света: от окна или от ламп; w — насколько он направленный. */
vec4 mainLight(vec3 p) {
  int o = abs(p.x) < 0.52 ? 0 : (p.x < 0.0 ? 9 : 18);
  vec3 w = vec3(0.3, 0.5, 0.2);
  vec3 d = vec3(dot(uSh[o + 3], w), dot(uSh[o + 1], w), dot(uSh[o + 2], w));
  float l = length(d);
  // Снизу светит сама столешница: тень от неё не падает, поэтому направление берём только из верхней половины.
  vec3 up = vec3(d.xy, max(d.z, 0.0) + 0.55 * length(d.xy));
  return vec4(normalize(up + 1e-6), clamp(l / max(dot(uSh[o], w), 1e-5) * 0.62, 0.0, 0.85));
}

/** Проходит ли солнце через проём окна: скруглённый прямоугольник с полутенью. */
float sunThroughWindow(vec3 p) {
  if (uSunDir.y <= 0.02) return 0.0;
  float m = 1.0;
  for (int i = 0; i < 2; i++) {
    float t = ((i == 0 ? 0.0 : 0.09) - p.y) / uSunDir.y;
    vec3 q = p + uSunDir * t;
    vec2 a = abs(q.xz - vec2(0.0, 1.30)) - vec2(0.80, 0.49) + 0.10;
    float d = length(max(a, 0.0)) + min(max(a.x, a.y), 0.0) - 0.10;
    float s = 0.004 + t * 0.014;
    m = min(m, 1.0 - smoothstep(-s, s, d));
  }
  return m;
}
`;

export const FIELDS = `
uniform int uCount;
uniform vec4 uBodyPos[${MAX_OCCLUDERS}];     // центр и вид формы
uniform vec4 uBodyRot[${MAX_OCCLUDERS}];
uniform vec4 uBodyHalf[${MAX_OCCLUDERS}];    // полуразмеры и скругление

vec3 unrotate(vec4 q, vec3 v) { vec3 t = 2.0 * cross(-q.xyz, v); return v + q.w * t + cross(-q.xyz, t); }

float bodyDistance(int i, vec3 p) {
  vec3 l = p - uBodyPos[i].xyz;
  vec4 h = uBodyHalf[i];
  float far = length(l) - length(h.xyz);
  if (far > 0.12) return far;
  l = unrotate(uBodyRot[i], l);
  float kind = uBodyPos[i].w;
  if (kind < 0.5) { vec3 q = abs(l) - h.xyz + h.w; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - h.w; }
  if (kind < 1.5) { vec2 q = vec2(length(l.xy) - h.x, abs(l.z) - h.z) + h.w; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - h.w; }
  l.z -= clamp(l.z, -h.z + h.x, h.z - h.x);
  return length(l) - h.x;
}

float sceneDistance(vec3 p, int self) {
  float d = 1.0;
  for (int i = 0; i < uCount; i++) if (i != self) d = min(d, bodyDistance(i, p));
  return d;
}

/** Затенение соседними предметами: x — рассеянное у поверхности, y — мягкая тень от окна или лампы. */
vec2 occlusion(vec3 p, vec3 n, vec3 l, int self) {
  float ao = 0.0, k = 1.0;
  for (int i = 0; i < 4; i++) {
    float h = 0.004 + 0.012 * float(i * i);
    ao += k * clamp((h - sceneDistance(p + n * h, self)) / h, 0.0, 1.0);
    k *= 0.72;
  }
  float s = 1.0, t = 0.008;
  for (int i = 0; i < 7; i++) {
    float d = sceneDistance(p + n * 0.002 + l * t, self);
    s = min(s, clamp(0.5 + 1.5 * d / t, 0.0, 1.0));
    t += clamp(d, 0.010, 0.045);
  }
  return vec2(clamp(1.0 - 0.36 * ao, 0.22, 1.0), smoothstep(0.0, 1.0, s));
}
`;

export const SHADOW = `
uniform sampler2DShadow uShadow;
uniform mat4 uShadowMat;
float softShadow(vec3 p, float r) {
  vec3 q = (uShadowMat * vec4(p, 1.0)).xyz * 0.5 + 0.5;
  if (any(lessThan(q, vec3(0.0))) || any(greaterThan(q, vec3(1.0)))) return 1.0;
  float s = 0.0;
  for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) s += texture(uShadow, vec3(q.xy + vec2(x, y) * r, q.z - 0.0010));
  return s / 25.0;
}
float sunShadow(vec3 p) { return softShadow(p, 0.00055); }
`;

const { tableTop, tableHalfW, tableFront, tableBack, wallY } = CABIN;
const glsl = (n: number) => n.toFixed(4);

/** Ближняя обстановка: столешница и стенка под окном. Карта света снята в одной точке и не знает, где именно на столе солнце. */
export const NEARBY = `
const float TABLE_Z = ${glsl(tableTop)};
const vec3 TABLE_BASE = vec3(0.72, 0.60, 0.53);
const vec3 WALL_BASE = vec3(0.075, 0.052, 0.036);
const vec2 PROBE = vec2(0.0, -0.27);
const vec3 UP = vec3(0.0, 0.0, 1.0);

float onTable(vec2 q) {
  vec2 a = abs(q - vec2(0.0, ${glsl((tableFront + tableBack) / 2)})) - vec2(${glsl(tableHalfW)}, ${glsl((tableBack - tableFront) / 2)});
  return 1.0 - smoothstep(-0.015, 0.015, max(a.x, a.y));
}

float sunOnTable(vec2 q) { return sunThroughWindow(vec3(q, TABLE_Z)); }

bool isSunny() { return max(uSunColor.r, uSunColor.g) > 1e-3 && uSunDir.y > 0.02; }

/** Поправка к рассеянному свету снизу: у предмета в тени стол не светится, у предмета на солнце светится сильнее. */
vec3 bounceFix(vec3 p, vec3 n, float ao) {
  float h = max(p.z - TABLE_Z, 0.0), k = 0.42 * (1.0 - n.z) * exp(-h / 0.16) * onTable(p.xy);
  if (k < 0.004) return vec3(0.0);
  float far = 0.0, near = 0.0;
  if (isSunny()) {
    vec2 c = PROBE + n.xy * 0.12;
    far = (sunOnTable(c - vec2(0.16, 0.0)) + sunOnTable(c) + sunOnTable(c + vec2(0.16, 0.0))) / 3.0;
    for (int i = 0; i < 3; i++) {
      vec3 q = vec3(p.xy + n.xy * (0.012 + 0.5 * h + 0.022 * float(i)), TABLE_Z + 0.001);
      near += sunThroughWindow(q) * sunShadow(q) / 3.0;
    }
  }
  return k * TABLE_BASE * (shAt(0, UP) * (ao - 1.0) + uSunColor * uSunDir.z * (near - far));
}

/** Что видно по лучу сквозь стекло и чай: стол, стенка под окном или то, что снято картой света. */
vec3 sceneAt(vec3 p, vec3 d, float lod) {
  float tz = d.z < -1e-3 ? (TABLE_Z - p.z) / d.z : 1e4, ty = d.y > 1e-3 ? (${glsl(wallY)} - p.y) / d.y : 1e4;
  if (tz < ty) {
    vec3 q = p + d * max(tz, 0.0);
    float lit = isSunny() ? sunThroughWindow(q) * sunShadow(q + vec3(0.0, 0.0, 0.0015)) : 0.0;
    // Сквозь чай граница солнца на столе размыта, иначе внутри стакана видны острые треугольники.
    lit = mix(lit, 0.45 * float(isSunny()), smoothstep(1.0, 2.0, lod));
    // Вплотную к столу предмет сам закрывает небо: в месте касания отражение тёмное.
    vec3 e = shAt(0, UP) * mix(0.12, 1.0, smoothstep(0.0, 0.05, tz)) + uSunColor * uSunDir.z * lit;
    return TABLE_BASE * e / PI * mix(0.12, 1.0, onTable(q.xy));
  }
  float z = p.z + d.z * ty, k = smoothstep(0.80, 0.84, z);
  return ty > 1e3 ? envAt(d, lod) : mix(WALL_BASE * shAt(0, UP), envAt(d, lod), k);
}
`;

/** Та же проявка, что у видео: насыщенность, логарифм, таблица AgX. Иначе предметы выглядели бы вклеенными. */
export const DEVELOP = `
uniform sampler3D uLut;
in vec2 vFrame;
vec3 develop(vec3 c) {
  vec2 q = vFrame * vec2(1.0, 0.85);
  c *= 1.0 - 0.20 * smoothstep(0.45, 1.55, length(q));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = max(vec3(l) + (c - l) * 1.10, 0.0);
  vec3 e = clamp((log2(c + exp2(-10.0)) + 10.0) / 16.5, 0.0, 1.0);
  return texture(uLut, e * (32.0 / 33.0) + 0.5 / 33.0).rgb;
}
`;
