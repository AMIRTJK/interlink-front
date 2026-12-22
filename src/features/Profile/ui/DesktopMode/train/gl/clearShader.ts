import { DEVELOP, HEADER, LIGHT, NEARBY, SHADOW } from "./chunks";

/** Стекло и чай: луч преломляется и попадает в настоящий стол и стенку за стаканом. */
export const CLEAR_FS = `${HEADER}${LIGHT}${SHADOW}${NEARBY}${DEVELOP}
in vec3 vPos;
centroid in vec3 vNormal;
in vec2 vUv;
centroid in float vAo;
uniform vec3 uTint;
uniform float uLiquid;
out vec4 oColor;
void main() {
  vec3 v = normalize(uEye - vPos), n = normalize(vNormal);
  // Верх чая — плоский круг с нормалями, скруглёнными к краю: по ним видна сетка треугольников, берём наклон самой плоскости.
  vec3 plane = normalize(cross(dFdx(vPos), dFdy(vPos)));
  if (uLiquid > 0.5 && abs(plane.z) > 0.8 && abs(dot(plane, n)) < 0.995 && n.z > 0.2) n = plane * sign(plane.z);
  float facing = dot(n, v);
  if (facing < 0.0) n = -n;
  float nv = max(abs(facing), 0.02), ior = uLiquid > 0.5 ? 1.33 : 1.47;
  float f0 = pow((ior - 1.0) / (ior + 1.0), 2.0), f = f0 + (1.0 - f0) * pow(1.0 - nv, 5.0);
  float open = isSunny() ? sunThroughWindow(vPos) * sunShadow(vPos + uSunDir * (uLiquid > 0.5 ? 0.10 : 0.045)) : 0.0;
  vec3 h = normalize(v + uSunDir);
  vec3 spark = open * uSunColor * f * min(pow(max(dot(n, h), 0.0), 900.0) * 140.0, 30.0);
  if (uLiquid < 0.5) {
    // На самом краю луч идёт вдоль стенки и видит то же, что и без стекла: белой каймы там нет, край темнеет.
    float edge = pow(1.0 - nv, 3.0), gloss = min(f, 0.30) * (1.0 - 0.75 * smoothstep(0.75, 1.0, 1.0 - nv));
    vec3 rgb = develop(sceneAt(vPos, reflect(-v, n), 2.0) * gloss + spark);
    rgb *= smoothstep(0.0, 0.06, max(rgb.r, max(rgb.g, rgb.b)));
    oColor = vec4(rgb * 0.85, clamp(edge * 0.62 + gloss * 0.5, 0.0, 0.8));
    return;
  }
  vec3 mirror = sceneAt(vPos, reflect(-v, n), 2.0) * min(f, 0.30) * 0.18 + spark;
  // Стакан с чаем — цилиндрическая линза: у краёв луч уходит в сторону, путь в жидкости короче, цвет светлее.
  vec3 t = refract(-v, n, 1.0 / ior), side = normalize(vec3(n.xy, 0.0) + 1e-5);
  float path = clamp(-dot(t, n), 0.05, 1.0);
  vec3 back = normalize(reflect(n, normalize(cross(side, vec3(0.0, 0.0, 1.0)))));
  vec3 through = refract(t, normalize(mix(-n, -back, 0.5) * vec3(1.0, 1.0, 0.0) + vec3(0.0, 0.0, 1e-3)), ior);
  // Сквозь поверхность чая взгляд уходит в глубину стакана.
  float top = smoothstep(0.5, 0.9, n.z);
  if (dot(through, through) < 0.1 || top > 0.5) through = t;
  path = mix(path, 1.0, top);
  vec3 absorb = pow(uTint, vec3(0.35 + 1.9 * path));
  vec3 inner = sceneAt(vPos + t * 0.056 * path, through, 2.0) * absorb * mix(0.62, 0.42, top);
  inner += irradiance(vPos, n) / PI * uTint * uTint * 0.03;
  inner += open * uSunColor * absorb * (0.02 + 0.5 * pow(max(dot(through, uSunDir), 0.0), 8.0)) * 0.3;
  oColor = vec4(develop(inner * (1.0 - f) + mirror), 1.0);
}`;
