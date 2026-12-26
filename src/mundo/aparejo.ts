import { baja } from '../baja';
import { DataArrayTexture, DoubleSide, LinearMipmapLinearFilter, MeshStandardMaterial, RGBAFormat, RepeatWrapping, SRGBColorSpace, Texture, UnsignedByteType, Vector4, type WebGLRenderer } from 'three';

import ORTO from './orto.json';
import { TACTIL } from '../entrada';
import Apila from './apila.worker?worker&inline';

/** Capas fotográficas de Poly Haven (CC0), en el mismo orden que scripts/materiales.py. */
const CAPAS = 14;

export type Materiales = { grano: DataArrayTexture; relieve: DataArrayTexture; cielo: Texture; orto: Texture; lejos: Texture };

const GLSL_V = `
// Formato compacto de scripts/cocer.mjs: tipo de material, giro del suelo y, en los muros, sus metros a lo largo y a lo alto.
attribute float tipo;
attribute float giro;
attribute vec4 muro;
varying vec4 vAsp;
varying vec3 vMun;
varying vec3 vNor;
`;

const GLSL = `
precision highp sampler2DArray;
varying vec4 vAsp;
varying vec3 vMun;
varying vec3 vNor;
uniform sampler2DArray tGrano;
uniform sampler2DArray tRelieve;
uniform sampler2D tOrto;
uniform vec4 uOrto;
uniform sampler2D tLejos;
uniform vec4 uLejos;
uniform sampler2DArray tGrano2;
uniform sampler2DArray tRelieve2;
uniform float u2k;
// Capas que tienen versión de alta definición: revoco, mampostería, hormigón y enfoscado gris.
float fina(float c) { return c == 2. ? 0. : c == 3. ? 1. : c == 8. ? 2. : c == 0. ? 3. : -1.; }
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y);
}
float nubes(vec2 p) { return ruido(p) * 0.5 + ruido(p * 2.1 + 7.) * 0.3 + ruido(p * 4.3 + 19.) * 0.2; }
#ifdef LIGERO
#define nubes(p) ruido((p) * 1.3)
#endif
uniform float uT;
// Piezas de w x h metros: xy dentro de la pieza, z cercanía a la junta (0 junta, 1 pieza), w número al azar.
vec4 pieza(vec2 p, vec2 t, float junta) {
  vec2 q = p / t, id = floor(q), f = (q - id) * t, b = min(f, t - f);
  float e = min(b.x, b.y), g = max(fwidth(p.x), fwidth(p.y));
  float k = smoothstep(junta * 0.5 - g * 0.5, junta * 0.5 + g * 0.8 + 0.002, e);
  return vec4(f, mix(k, 0.88, smoothstep(0.02, 0.09, g)), h21(id));
}
vec2 gira(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x + s * p.y, -s * p.x + c * p.y); }
struct Sup { vec3 c; vec3 rel; float fuerza; float rug; float met; vec2 uv; };
vec3 grano(vec2 uv, float capa, float fuerza) {
  vec3 g; float k2 = u2k > 0.5 ? fina(capa) : -1.;
  if (k2 >= 0.) g = texture(tGrano2, vec3(uv, k2)).rgb; else g = texture(tGrano, vec3(uv, capa)).rgb;
  g = 2.5 * pow(g, vec3(2.2));
  return mix(vec3(1.), g, fuerza);
}
// Como grano() y relie(), con la derivada dada desde fuera: cada sillar lee un trozo distinto de la foto sin que se marque su canto.
vec3 granoSillar(vec2 uv, float capa, vec2 dx, vec2 dy) {
  float k2 = u2k > 0.5 ? fina(capa) : -1.;
  return 2.5 * pow(k2 >= 0. ? textureGrad(tGrano2, vec3(uv, k2), dx, dy).rgb : textureGrad(tGrano, vec3(uv, capa), dx, dy).rgb, vec3(2.2));
}
vec3 relieSillar(vec2 uv, float capa, vec2 dx, vec2 dy) {
  float k2 = u2k > 0.5 ? fina(capa) : -1.;
  return k2 >= 0. ? textureGrad(tRelieve2, vec3(uv, k2), dx, dy).rgb : textureGrad(tRelieve, vec3(uv, capa), dx, dy).rgb;
}
vec3 relie(vec2 uv, float capa) {
  float k2 = u2k > 0.5 ? fina(capa) : -1.;
  return k2 >= 0. ? texture(tRelieve2, vec3(uv, k2)).rgb : texture(tRelieve, vec3(uv, capa)).rgb;
}
// Mezcla dos encuadres de la misma foto con una máscara lenta: así no se nota que se repite.
vec3 granoVario(vec2 uv, float capa, float fuerza) {
  float k = smoothstep(0.35, 0.65, ruido(uv * 0.63 + 3.));
  return mix(grano(uv, capa, fuerza), grano(uv.yx * vec2(0.83, -0.83) + 0.37, capa, fuerza), k);
}
// Materiales de la iglesia de la Piedad (tipos 41 a 45): solo los usa src/mundo/iglesia.ts. a.w es la cota de la calle.
Sup iglesia(vec3 c, vec4 a, vec3 w, vec3 n, float tipo) {
  Sup s; s.rel = vec3(0.5, 0.5, 0.9); s.fuerza = 0.; s.rug = 0.93; s.met = 0.; s.uv = a.xy;
  float u = a.x, v = a.y, fb = max(fwidth(u), fwidth(v)) * 0.7; vec2 q = a.xy;
  if (tipo > 45.5) {
    // Ladrillo cara vista del Ayuntamiento (46, a soga; 47, a sardinel): 24 x 5 cm, esmaltado, con llaga clara rehundida.
    bool de = tipo > 46.5 && tipo < 47.5; float hil = 0.06, fila = de ? 0. : floor(v / hil), lar = de ? hil : 0.25, uu = u + mod(fila, 2.) * 0.125;
    vec2 id = vec2(floor(uu / lar), fila), f2 = vec2(fract(uu / lar) * lar, de ? 0.03 : fract(v / hil) * hil), bo = min(f2, vec2(lar, hil) - f2);
    float nit = smoothstep(0.024, 0.006, fb), lad = smoothstep(0.0035 - fb, 0.0065 + fb, min(bo.x, bo.y) + 0.0015 * (ruido(q * 60.) - 0.5)), r1 = h21(id + 3.), r2 = h21(id + 17.);
    vec3 cl = c * mix(vec3(0.72, 0.7, 0.72), vec3(1.2, 1.16, 1.1), r1) * mix(vec3(1.), vec3(0.62, 0.6, 0.66), step(0.94, r2)) * (0.92 + 0.16 * ruido(q * vec2(22., 60.)));
    vec3 mo = (tipo > 47.5 ? vec3(0.62, 0.52, 0.44) : vec3(0.42, 0.33, 0.23)) * (0.85 + 0.3 * ruido(q * 24.));
    s.c = mix(mix(c, mo, 0.24), mix(mo, cl, lad), nit) * (0.86 + 0.26 * nubes(q * 0.45));
    s.rel = vec3(0.5 + 0.34 * nit * (f2.x < 0.0095 ? -1. : f2.x > lar - 0.0095 ? 1. : 0.) + nit * 0.05 * (r1 - 0.5), 0.5 + (de ? 0. : 0.34 * nit * (f2.y < 0.0095 ? -1. : f2.y > hil - 0.0095 ? 1. : 0.)) + nit * 0.05 * (r2 - 0.5), 0.9); s.fuerza = 0.9; s.rug = mix(0.6, mix(0.95, 0.46, lad), nit);
    return s;
  }
  if (tipo < 41.5) {
    // Sillería de arenisca: dos hiladas por cada 92 cm, llagas desiguales y cada bloque con su propio encuadre del grano.
    float par = floor(v / 0.92), alt = 0.4 + 0.12 * h21(vec2(par, 5.)), vv = v - par * 0.92, arriba = step(alt, vv);
    float fila = par * 2. + arriba, hf = arriba > 0.5 ? 0.92 - alt : alt, y = arriba > 0.5 ? vv - alt : vv;
    float an = 0.68 + 0.32 * h21(vec2(fila, 3.)), uu = u / an + 7. * h21(vec2(fila, 7.)), k = floor(uu);
    float j0 = k + 0.5 * (h21(vec2(k, fila)) - 0.5), j1 = k + 1. + 0.5 * (h21(vec2(k + 1., fila)) - 0.5);
    if (uu < j0) { k -= 1.; j1 = j0; j0 = k + 0.5 * (h21(vec2(k, fila)) - 0.5); }
    else if (uu > j1) { k += 1.; j0 = j1; j1 = k + 1. + 0.5 * (h21(vec2(k + 1., fila)) - 0.5); }
    vec2 id = vec2(k, fila), xy = vec2((uu - j0) * an, y), tam = vec2((j1 - j0) * an, hf), bo = min(xy, tam - xy);
    float r1 = h21(id + 1.7), r2 = h21(id + 9.3), r3 = h21(id + 4.1), nit = smoothstep(0.14, 0.02, fb);
    float abre = 0.004 + 0.007 * smoothstep(0.62, 0.8, ruido(q * 1.1 + 5.)), dj = min(bo.x, bo.y) + 0.012 * (ruido(q * 9.) - 0.5) * smoothstep(0.03, 0., min(bo.x, bo.y)) - 0.012 * smoothstep(0.7, 0.86, ruido(q * 3.7 + 2.)) * smoothstep(0.05, 0., min(bo.x, bo.y));
    float pz = smoothstep(abre - fb, abre + 0.008 + fb, dj);
    vec3 to = mix(vec3(0.88, 0.84, 0.8), vec3(1.1, 1.08, 1.04), r1);
    to = mix(to, to * vec3(1.03, 0.94, 0.88), step(0.78, r2)); to = mix(to, to * vec3(1.05, 1.06, 1.05), step(r2, 0.16));
    vec2 gq = (r3 > 0.5 ? xy : -xy) + vec2(r1, r2) * 23.;
    float veta = ruido(vec2(gq.x * 1.3, gq.y * 13.)), mancha = nubes(gq * 2.3), poro = smoothstep(0.7, 0.88, ruido(gq * 34.)) * smoothstep(0.02, 0.004, fb);
    vec3 cl = c * mix(vec3(1.), to, 0.35 + 0.65 * nit) * (0.86 + 0.2 * mancha + 0.09 * veta) * mix(vec3(1.), grano(gq / 1.3, 8., 0.55), nit);
    cl *= 1. - 0.13 * poro; cl *= 0.93 + 0.12 * nubes(q * 0.28 + 3.);
    s.c = mix(cl * 0.96, mix(c * vec3(0.5, 0.46, 0.42), cl, pz), nit);
    vec2 g = vec2(xy.x < tam.x * 0.5 ? -1. : 1., y < hf * 0.5 ? -1. : 1.) * step(bo, vec2(0.02)) * nit;
    s.rel = vec3(0.5 + 0.34 * g + 0.16 * vec2(ruido(gq * 21.) - 0.5, ruido(gq * 21. + 9.) - 0.5) * smoothstep(0.03, 0.006, fb), 0.9); s.fuerza = 0.9;
    float h = v - a.w, pieS = smoothstep(1.3, 0.1, h - 0.7 * nubes(vec2(u * 0.8, v * 0.7)));
    float pat = smoothstep(0.52, 0.74, nubes(q * 0.55 + 11.)) * (0.35 + 0.65 * ruido(q * 6.)); s.c *= mix(vec3(1.), vec3(0.8, 0.77, 0.75), pat * 0.7); s.c *= mix(vec3(1.), vec3(0.68, 0.64, 0.61), pieS * (0.55 + 0.5 * ruido(q * vec2(2.3, 3.1)))); s.c *= mix(0.78, 1., smoothstep(-0.02, 0.16, h));
    return s;
  }
  if (tipo < 42.5) {
    // Ladrillo aragonés: 30 x 4,2 cm con tendel claro de yeso.
    float hil = 0.056, fila = floor(v / hil), uu = u + mod(fila, 2.) * 0.15 + 0.03 * h21(vec2(fila, 2.));
    vec2 id = vec2(floor(uu / 0.31), fila), f2 = vec2(fract(uu / 0.31) * 0.31, fract(v / hil) * hil), bo = min(f2, vec2(0.31, hil) - f2);
    float nit = smoothstep(0.022, 0.005, fb), lad = smoothstep(0.0035 - fb, 0.008 + fb, min(bo.x, bo.y) + 0.003 * (ruido(q * 30.) - 0.5)), r1 = h21(id + 3.);
    vec3 cl = c * mix(vec3(0.84, 0.8, 0.78), vec3(1.12, 1.1, 1.06), r1) * (0.9 + 0.2 * ruido(q * vec2(16., 40.)));
    vec3 mo = mix(c, vec3(0.6, 0.49, 0.37), 0.6) * 0.92;
    s.c = mix(mix(c, mo, 0.18) * (0.9 + 0.2 * ruido(q * vec2(4., 16.))), mix(mo, cl, lad), nit) * (0.8 + 0.34 * nubes(q * 0.6));
    s.rel = vec3(0.5, 0.5 + 0.3 * nit * (f2.y < 0.009 ? -1. : f2.y > hil - 0.009 ? 1. : 0.), 0.9); s.fuerza = 0.8;
    return s;
  }
  if (tipo < 43.5) {
    // Piedra labrada de la portada: grano fino, tono vivo, líquenes en lo que mira al cielo y sombra bajo los vuelos.
    float m1 = 0.5 * (nubes(w.xy * 2.1) + nubes(w.zy * 2.1 + 5.)), m2 = 0.5 * (ruido(w.xy * 17.) + ruido(w.zy * 17. + 3.));
    s.c = c * (0.8 + 0.3 * m1 + 0.1 * m2) * grano(vec2(w.x - w.z, w.y * 1.4) / 1.5, 8., 0.4);
    s.c *= 1. - 0.12 * smoothstep(0.62, 0.8, 0.5 * (ruido(w.xy * 42.) + ruido(w.zy * 42.))) * smoothstep(0.02, 0.004, fb);
    s.c = mix(s.c, s.c * vec3(0.66, 0.64, 0.6), smoothstep(0.45, 0.9, n.y) * (0.45 + 0.75 * m1)); s.c *= 1. - 0.16 * smoothstep(0.3, 0.9, -n.y);
    s.c *= mix(vec3(0.8, 0.76, 0.72), vec3(1.), smoothstep(0.05, 0.8, v - a.w + 0.5 * m1));
    return s;
  }
  if (tipo < 44.5) {
    // Tablón de madera: vetas a lo largo, alguna aguada más oscura y nudos sueltos.
    float t0 = floor(u * 5.) * 3.7, v1 = ruido(vec2(u * 62. + 1.6 * ruido(vec2(u * 6., v * 1.7)), v * 1.6 + t0)), v2 = ruido(vec2(u * 170., v * 4. + t0));
    vec2 nq = vec2(u * 5., v * 0.95 + t0), ni = floor(nq), nf = (fract(nq) - vec2(0.3 + 0.4 * h21(ni), 0.5)) * vec2(1., 3.2); float nudo = step(0.62, h21(ni + 8.)) * smoothstep(0.13, 0.05, length(nf));
    float cer = smoothstep(0.02, 0.004, fb);
    s.c = c * mix(1., 0.72 + 0.4 * v1 + 0.14 * v2, 0.35 + 0.65 * cer) * (0.88 + 0.22 * nubes(vec2(u * 3., v * 0.7) + t0));
    s.c = mix(s.c, s.c * vec3(0.5, 0.42, 0.36), nudo * 0.8);
    s.rel = vec3(0.5 + 0.22 * (v1 - 0.5) * cer, 0.5, 0.7); s.fuerza = 0.7; s.rug = 0.72;
    return s;
  }
  // Cornisa de piezas aplantilladas puestas de canto: junta fina cada 7 cm.
  float ps = 0.072, k = floor(u / ps), x = fract(u / ps) * ps, nit = smoothstep(0.03, 0.006, fb), ju = smoothstep(0.002 - fb, 0.008 + fb, min(x, ps - x));
  float m1 = 0.5 * (nubes(w.xy * 1.7) + nubes(w.zy * 1.7 + 5.));
  s.c = c * (0.82 + 0.28 * m1) * mix(1., 0.82 + 0.3 * h21(vec2(k, 3.)), nit) * mix(1. - 0.08, mix(0.52, 1., ju), nit) * (0.94 + 0.1 * ruido(vec2(u * 40., v * 25.)));
  s.c = mix(s.c, s.c * vec3(0.66, 0.64, 0.6), smoothstep(0.5, 0.95, n.y) * (0.4 + 0.7 * m1)); s.c *= 1. - 0.12 * smoothstep(0.3, 0.9, -n.y);
  s.rel = vec3(0.5 + 0.3 * nit * (x < 0.011 ? -1. : x > ps - 0.011 ? 1. : 0.), 0.5, 0.9); s.fuerza = 0.8;
  return s;
}
vec2 h22(vec2 p) { return vec2(h21(p + 1.3), h21(p + 7.9)); }
/** Mampostería irregular de un muro de contención largo: cada piedra tiene su forma, su tono y su trozo de foto, así que no se repite. a.w es la cota del pie. */
Sup mampuesto(vec3 c, vec4 a, vec3 w) {
  Sup s; s.met = 0.; s.rug = 0.94; /* el largo llega a tramos de 60 m: se recompone con la z para que no haya costura */ float u = a.x + 60. * floor(((w.z - 92.6) * 1.25 - a.x) / 60. + 0.5), v = a.y, h = v - a.w; vec2 q = vec2(u, v); s.uv = q / 1.7;
  float fb = max(fwidth(u), fwidth(v)), zona = nubes(q * 0.17 + 3.), nit = smoothstep(0.28, 0.09, fb);
  // Algo tumbadas, con el contorno roto y el tamaño estirado por zonas.
  vec2 e = vec2(0.36, 0.25);
  vec2 p = q / e + 0.34 * vec2(ruido(q * 1.9), ruido(q * 1.9 + 31.)) + 1.1 * vec2(ruido(q * 0.42 + 17.), ruido(q * 0.42 + 53.)) + 0.1 * vec2(ruido(q * 7.), ruido(q * 7. + 9.)), b = floor(p), f = p - b, mg = vec2(0.), mr = vec2(0.); float md = 9.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), r = g + 0.12 + 0.76 * h22(b + g) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
  float bo = 9.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), r = g + 0.12 + 0.76 * h22(b + g) - f, k = r - mr; if (dot(k, k) > 1e-4) bo = min(bo, dot(0.5 * (mr + r), normalize(k))); }
  vec2 id = b + mg; float r1 = h21(id + 1.7), r2 = h21(id + 9.3), r3 = h21(id + 4.1), dj = bo * 0.27 + 0.012 * (ruido(q * 19.) - 0.5), ju = 0.008 + 0.014 * r3, pz = smoothstep(ju - fb * 0.6, ju + 0.012 + fb * 0.6, dj);
  vec2 dx = dFdx(q) / 1.7, dy = dFdy(q) / 1.7; vec3 g = max(granoSillar(q / 1.7 + vec2(r2, r1) * 7., 0., dx, dy), vec3(0.35));
  // Tonos leídos de la foto: beige rosado, pardo arena, una de cada cinco casi crema y una de cada siete más teja; hacia el norte (u menor), más teja.
  float teja = 0.14 + 0.12 * smoothstep(125., 100., w.z);
  vec3 to = mix(vec3(0.84, 0.82, 0.8), vec3(1.04, 1.03, 1.02), r1); to = mix(to, vec3(1.16, 1.17, 1.18), step(0.8, r2)); to = mix(to, vec3(0.93, 0.76, 0.66), step(r2, teja)); to = mix(to, vec3(0.86, 0.9, 0.95), step(0.965, r3));
  vec3 cl = c * to * mix(vec3(1.), g, 0.8) * (0.82 + 0.36 * ruido(q * 5. + r2 * 30.)), mo = mix(c, vec3(0.258, 0.202, 0.159), 0.52) * (0.74 + 0.36 * ruido(q * 9.)) * mix(vec3(1.), g, 0.3);
  s.c = mix(mix(c * vec3(0.82, 0.77, 0.72), mo, 0.25), mix(mo, cl * (0.93 + 0.07 * smoothstep(0., 0.09, dj)), pz), nit) * (0.78 + 0.44 * zona);
  // Liquen negro en juntas y caras, marcado en el tramo de la escalera y sobre todo en la mitad alta; el tramo sur sale casi limpio. En la foto no hay chorretones ni franja húmeda.
  float zl = 0.12 + 0.88 * smoothstep(150., 128., w.z), li = smoothstep(0.42, 0.62, nubes(q * 0.9 + 21.) * 0.75 + 0.25 * ruido(q * 7. + 4.)) * mix(0.45, 1., smoothstep(1.2, 3.6, h)) * zl;
  s.c *= mix(vec3(1.), vec3(0.42, 0.4, 0.39), li * (0.5 + 0.45 * ruido(q * 23.))); s.c *= 1. - 0.18 * smoothstep(0.35, 0., h);
  s.rel = vec3(0.5 - 0.17 * normalize(mr + 1e-4) * (1. - smoothstep(0.01, 0.06, dj)) * nit * vec2(-1.) * pz, 0.7 + 0.25 * pz); s.fuerza = 1.1;
  return s;
}
Sup superficie(vec3 c, vec4 a, vec3 w, vec3 n) {
  Sup s; s.c = c; s.rel = vec3(0.5, 0.5, 0.9); s.fuerza = 0.; s.rug = 0.9; s.met = 0.; s.uv = vec2(0.);
  float tipo = floor(a.z + 0.5);
  if (tipo > 51.5) return mampuesto(c, a, w);
  if (tipo > 40.5) return iglesia(c, a, w, n, tipo);
  if (tipo > 0.5) {
    float u = a.x, v = a.y, pie = a.w, L = 1e3;
    float esq = floor(tipo / 10.); tipo -= esq * 10.;
    if (esq > 0.5) { L = a.w; pie = -999.; }
    vec2 q = vec2(u, v);
    float capa = 0., t = 2.4, f = 0.9, rel = 0.8;
    bool sillar = tipo == 1. && esq < 0.5;
    if (tipo == 1.) { capa = 0.; t = 1.7; f = 1.; rel = 0.9; }
    else if (tipo == 2.) { capa = 3.; t = 2.3; f = 1.0; rel = 1.3; }
    else if (tipo == 4.) { capa = 4.; t = 1.9; f = 0.85; rel = 0.9; }
    else if (tipo == 5.) { capa = 5.; t = 2.6; rel = 0.8; }
    else if (tipo == 6.) { capa = 13.; t = 2.1; f = 0.95; rel = 1.1; }
    if (esq > 0.5) {
      float fila = floor(v / 0.34), ancho = mod(fila, 2.) < 1. ? 0.5 : 0.28;
      bool ini = mod(esq, 2.) > 0.5, fin = esq > 1.5;
      float d = min(ini ? u : 1e3, fin ? L - u : 1e3);
      if (d < ancho) {
        c = vec3(0.55, 0.42, 0.24) * (0.88 + 0.2 * h21(vec2(fila, step(L * 0.5, u))));
        if (fract(v / 0.34) < 0.07 || ancho - d < 0.025) c *= 0.7;
        capa = 0.; f = 1.; tipo = 1.;
      }
    }
    s.uv = q / t; s.fuerza = rel;
    bool revoco = tipo == 3. || tipo == 7.;
    // Reparto de sillares: hiladas de alto variable y piezas de ancho distinto. Va antes de leer la foto porque cada pieza lee su propio trozo.
    float fila = 0., hf = 1., y = 0., an = 1., x = 0.; vec2 id = vec2(0.), gx = vec2(0.), gy = vec2(0.), us = s.uv, vuelta = vec2(1.);
    if (sillar) {
      float par = floor(v / 0.72), alt = 0.3 + 0.12 * h21(vec2(par, 5.)), vv = v - par * 0.72, arriba = step(alt, vv);
      fila = par * 2. + arriba; hf = arriba > 0.5 ? 0.72 - alt : alt; y = arriba > 0.5 ? vv - alt : vv;
      an = 0.46 + 0.42 * h21(vec2(fila, 3.)); float uu = u + an * h21(vec2(fila, 7.)); id = vec2(floor(uu / an), fila); x = fract(uu / an) * an;
      // Trozo, vuelta y tamaño propios de cada pieza: los desconchones de la foto ya no caen en fila.
      float az = h21(id + 5.3), tam = 0.88 + 0.26 * h21(id + 2.9);
      vuelta = vec2(az > 0.5 ? 1. : -1., fract(az * 2.) > 0.5 ? 1. : -1.);
      gx = dFdx(s.uv) * tam; gy = dFdy(s.uv) * tam; us = s.uv * tam * vuelta + vec2(h21(id + 13.1), h21(id + 27.7));
    }
    vec3 g = sillar ? granoSillar(us, capa, gx, gy) : revoco ? granoVario(s.uv, capa, 0.5) : grano(s.uv, capa, f);
    // Los agujeros negros de la foto (un 0,5 % de ella) se quedan en picaduras del tono de la piedra.
    if (tipo == 1.) g = max(g, vec3(0.3));
    s.c = c * g;
    s.rel = sillar ? relieSillar(us, capa, gx, gy) : relie(s.uv, capa).rgb;
    if (sillar) s.rel.xy = 0.5 + (s.rel.xy - 0.5) * vuelta;
    if (revoco) {
      s.c *= 0.93 + 0.13 * nubes(q * 0.7);
      if (tipo == 7.) {
        // Revoco viejo: desconchones escasos, casi todos en el pie húmedo y en la esquina; primero asoma la torta de barro y, en el centro, la mampostería.
        float hs = pie > -900. ? v - pie : 3., baja = smoothstep(1.7, 0.1, hs), canto = smoothstep(0.8, 0.05, u) * smoothstep(4.2, 1., hs);
        vec2 qd = q * vec2(0.8, 1.05) + 11.; float mella = 0.2 * (ruido(q * 2.7 + 5.) - 0.5) + 0.07 * (ruido(q * 9.) - 0.5) + 0.025 * (ruido(q * 26.) - 0.5), sesgo = mella + 0.34 * baja + 0.2 * canto - 0.36;
        float k = ruido(qd) + sesgo, kArr = ruido(qd + vec2(0., 0.05)) + sesgo;
        float af = max(fwidth(k), 0.014), borde = smoothstep(0.6 - af, 0.6 + af, k), hondo = smoothstep(0.7, 0.78, k + 0.05 * (ruido(q * 5. + 3.) - 0.5));
        float labio = borde * (1. - smoothstep(0.6, 0.6 + 2. * af, kArr)), filo = smoothstep(0.55, 0.595, k) * (1. - borde);
        vec3 torta = mix(c, vec3(0.36, 0.26, 0.17), 0.62) * grano(q / 1.3, 2., 0.7) * (0.85 + 0.3 * ruido(q * 13.));
        vec3 piedra = mix(vec3(0.42, 0.34, 0.24), c, 0.2) * grano(q / 2.3, 3., 0.9);
        // Remiendos de mortero y cerco de humedad: cambios de tono suaves, sin recorte.
        s.c *= mix(1., 0.9, smoothstep(0.55, 0.62, nubes(q * 0.55 + 41.))) * mix(vec3(1.), vec3(0.84, 0.81, 0.77), baja * smoothstep(0.35, 0.7, k + 0.1));
        s.c = mix(s.c * (1. + 0.1 * filo), mix(torta, piedra, hondo), borde) * (1. - 0.24 * labio);
        s.rel = mix(s.rel, mix(relie(q / 1.3, 2.).rgb, relie(q / 2.3, 3.).rgb, hondo), borde); s.rel.y = clamp(s.rel.y + 0.22 * filo - 0.18 * labio, 0., 1.);
        s.fuerza = mix(s.fuerza, 1.2, borde);
      }
      // Churretes verticales bajo aleros y alféizares.
      float ch = ruido(vec2(u * 5., v * 0.35)) * ruido(vec2(u * 1.3 + 5., v * 0.2));
      s.c *= 1. - 0.15 * smoothstep(0.35, 0.75, ch);
    }
    if (sillar) {
      // Tono propio de cada sillar y junta rehundida.
      vec2 bo = min(vec2(x, y), vec2(an, hf) - vec2(x, y));
      float irr = 0.004 * (ruido(q * 14.) - 0.5), fb = max(fwidth(u), fwidth(v)) * 0.7, dj = min(bo.x, bo.y) + irr, nit = smoothstep(0.12, 0.02, fb);
      float pz = smoothstep(0.005 - fb, 0.013 + fb, dj), r1 = h21(id + 1.7), r2 = h21(id + 9.3);
      vec3 to = mix(vec3(0.86, 0.8, 0.72), vec3(1.16, 1.1, 1.0), r1); to = mix(to, vec3(1.12, 0.86, 0.68), step(0.84, r2)); to = mix(to, vec3(0.8, 0.82, 0.84), step(r2, 0.1));
      vec3 cl = s.c * mix(vec3(1.), to, nit) * (0.84 + 0.3 * nubes(q * 2.2 + r1 * 20.));
      cl *= 1. - 0.16 * smoothstep(0.55, 0.75, ruido(q * 9. + r2 * 30.));
      s.c = mix(mix(cl, c * 0.62, 0.12), mix(c * 0.52, cl, pz), nit);
      vec2 g = vec2(x < an * 0.5 ? -1. : 1., y < hf * 0.5 ? -1. : 1.) * step(bo, vec2(0.016)) * nit;
      s.rel = vec3(s.rel.xy + 0.35 * g, 0.9); s.fuerza = 1.;
    }
    if (tipo == 8.) {
      // Ladrillo cara vista: soga de 24 cm y tendel oscuro rehundido.
      float hil = 0.064, fila = floor(v / hil), uu = u + mod(fila, 2.) * 0.125;
      vec2 id = vec2(floor(uu / 0.25), fila), f2 = vec2(fract(uu / 0.25) * 0.25, fract(v / hil) * hil);
      float nit = smoothstep(0.02, 0.005, fwidth(v)), fb = max(fwidth(u), fwidth(v)) * 0.6;
      vec2 bo = min(f2, vec2(0.25, hil) - f2);
      float lad = smoothstep(0.002 - fb, 0.0065 + fb, min(bo.x, bo.y));
      vec3 cl = c * (0.86 + 0.26 * h21(id)) * mix(vec3(1.), grano(q / 1.1, 0., 1.), 0.6);
      vec3 mo = c.r > 0.25 && c.r > c.g * 2.5 ? vec3(0.62, 0.55, 0.46) : mix(c * 0.45, vec3(0.2, 0.18, 0.16), 0.4);
      s.c = mix(mix(cl, mo, 0.2), mix(mo, cl, lad), nit);
      vec2 g = vec2(f2.x < 0.0065 ? -1. : f2.x > 0.2435 ? 1. : 0., f2.y < 0.0065 ? -1. : f2.y > hil - 0.0065 ? 1. : 0.);
      s.rel = vec3(0.5 + 0.4 * g * nit, 0.82); s.fuerza = 1.;
    }
    if (tipo == 9.) {
      // Bloque de hormigón: piezas de 40 x 20 cm a rompejuntas, con la junta rehundida.
      float fila = floor(v / 0.2), uu = u + mod(fila, 2.) * 0.2;
      vec2 id = vec2(floor(uu / 0.4), fila), f2 = vec2(fract(uu / 0.4) * 0.4, fract(v / 0.2) * 0.2);
      float nit = smoothstep(0.06, 0.015, fwidth(v)), fb = max(fwidth(u), fwidth(v)) * 0.6;
      vec2 bo = min(f2, vec2(0.4, 0.2) - f2);
      float lad = smoothstep(0.003 - fb, 0.01 + fb, min(bo.x, bo.y));
      vec3 cl = c * (0.88 + 0.2 * h21(id)) * mix(vec3(1.), grano(q / 1.1, 0., 1.), 0.6) * (0.86 + 0.24 * nubes(q * 1.1));
      s.c = mix(cl * 0.96, mix(c * 0.66, cl, lad), nit);
      vec2 g = vec2(f2.x < 0.01 ? -1. : f2.x > 0.39 ? 1. : 0., f2.y < 0.01 ? -1. : f2.y > 0.19 ? 1. : 0.);
      s.rel = vec3(0.5 + 0.35 * g * nit, 0.9); s.fuerza = 1.;
    }
    if (pie > -900.) {
      float h = v - pie;
      float sucio = smoothstep(0.75, 0., h - 0.35 * nubes(vec2(u * 1.4, 0.)));
      s.c *= mix(vec3(1.), vec3(0.62, 0.57, 0.5), sucio * 0.75);
      s.c *= mix(0.72, 1., smoothstep(-0.02, 0.14, h));
    }
    s.rug = s.rel.b;
    return s;
  }
  if (tipo > -0.5) { s.c *= 0.95 + 0.08 * ruido(w.xz * 3. + w.y * 5.); return s; }
  int m = int(-tipo + 0.5);
  // Coordenadas sobre la propia cara: a lo largo (horizontal) y a favor de la pendiente.
  vec2 hz = length(n.xz) > 0.02 ? normalize(n.xz) : vec2(0., 1.);
  float ny = abs(n.y);
  vec2 plano = ny > 0.98 ? w.xz : vec2(dot(w.xz, vec2(-hz.y, hz.x)), ny > 0.05 && ny < 0.98 && m == 1 ? dot(w.xz, hz) / max(ny, 0.2) : w.y);
  if (ny > 0.7 && m != 1) plano = m == 2 && length(n.xz) > 0.02 ? vec2(dot(w.xz, vec2(-hz.y, hz.x)), dot(w.xz, hz)) : w.xz;
  float capa = 0., t = 2., f = 0.8, rel = 0.6;
  float gir = a.y / 40., dis = distance(w, cameraPosition);
  if (m == 7) {
    // Adoquín de doble T a ras de calle: cada pieza con su tono y la junta con tierra.
    vec2 p = gira(w.xz, gir); float fila = floor(p.y / 0.1);
    p.x += mod(fila, 2.) * 0.1 + 0.014 * (abs(fract(p.y / 0.1) - 0.5) * 4. - 1.);
    vec4 z = pieza(p, vec2(0.2, 0.1), 0.007);
    s.uv = w.xz / 1.1;
    vec3 t1 = c * (0.76 + 0.42 * z.w) * mix(vec3(1.), vec3(1.08, 0.97, 0.9), h21(vec2(z.w, 3.)));
    t1 *= grano(s.uv, 8., 0.85) * (0.84 + 0.3 * nubes(w.xz * 0.5));
    s.c = mix(vec3(0.17, 0.145, 0.115), t1, z.z);
    vec2 g = (z.xy / vec2(0.2, 0.1) - 0.5) * 2.;
    s.rel = vec3(0.5 + 0.42 * sign(g) * smoothstep(0.82, 1., abs(g)), relie(s.uv, 8.).b);
    s.fuerza = 0.9 * smoothstep(30., 8., dis); s.uv = p; s.rug = 0.93; return s;
  }
  if (m == 18 || m == 19) {
    // Baldosa de la plaza (25 cm, con sus cuatro pastillas) y losa abujardada de la acera (60 x 40 cm).
    vec2 p = gira(w.xz, gir), t = m == 18 ? vec2(0.25) : vec2(0.6, 0.4);
    if (m == 19) p.x += mod(floor(p.y / t.y), 2.) * 0.3;
    vec4 z = pieza(p, t, m == 18 ? 0.006 : 0.011);
    s.uv = w.xz / (m == 18 ? 0.9 : 1.2);
    vec3 fo = grano(s.uv, 8., 0.9);
    float mota = h21(floor(w.xz * 240.));
    vec3 t1 = c * (0.86 + 0.24 * z.w) * fo * mix(1., 0.86 + 0.28 * mota, smoothstep(9., 2., dis));
    if (m == 18) { vec4 z2 = pieza(p, vec2(0.125), 0.004); t1 *= mix(1., 0.8 + 0.2 * z2.z, smoothstep(14., 5., dis)); }
    // Desgaste, cercos de agua y alguna pieza cambiada.
    float n1 = nubes(w.xz * 0.45 + 9.);
    t1 *= 0.82 + 0.34 * n1; t1 = mix(t1, t1 * vec3(0.72, 0.7, 0.66), smoothstep(0.6, 0.78, nubes(w.xz * 1.3 + 40.)) * 0.7);
    if (z.w > 0.965) t1 *= vec3(1.16, 1.12, 1.08);
    s.c = mix(c * vec3(0.3, 0.29, 0.27), t1, z.z);
    vec2 g = (z.xy / t - 0.5) * 2., bo = 1. - 0.02 / t;
    vec3 rr = relie(s.uv, 8.).rgb;
    s.rel = vec3(0.5 + (rr.xy - 0.5) * 0.8 + 0.4 * sign(g) * smoothstep(bo, vec2(1.), abs(g)), rr.b);
    s.fuerza = 0.75 * smoothstep(40., 8., dis); s.rug = 0.88; return s;
  }
  if (m == 25 || m == 26) {
    // Hormigón impreso de la plaza de la Piedad: abanicos de adoquín (cola de pavo) y, junto a la iglesia, ladrillo a rompejuntas.
    vec2 p = gira(w.xz, gir); float an = max(fwidth(p.x), fwidth(p.y)), ju, id, nit = smoothstep(0.075, 0.018, an);
    if (m == 25) {
      const float R = 0.7; float j = floor(p.x / R), i0 = floor(p.y / (2. * R) - 0.5 * mod(j, 2.) + 0.5); vec2 ce = vec2(j * R, (i0 + 0.5 * mod(j, 2.)) * 2. * R), q = p - ce;
      if (length(q) > R) { j += 1.; i0 = floor(p.y / (2. * R) - 0.5 * mod(j, 2.) + 0.5); ce = vec2(j * R, (i0 + 0.5 * mod(j, 2.)) * 2. * R); q = p - ce; }
      // Las hiladas son arcos con centro en la punta del abanico, todos hacia el mismo lado.
      q.x += R; float ro = length(q), k = floor(ro / 0.14), n = max(3., floor(3.2 * (k + 0.5))), t = (atan(q.y, q.x) / 3.1416 + 0.5) * n + 0.5 * mod(k, 2.);
      float dr = min(ro - k * 0.14, (k + 1.) * 0.14 - ro), dt = min(fract(t), 1. - fract(t)) / n * 3.1416 * ro, bo = abs(length(p - ce) - R);
      ju = min(min(dr, dt), bo); id = h21(vec2(floor(t) + k * 31., j * 7. + i0 * 13.));
    } else { float fi = floor(p.y / 0.155), x = p.x / 0.32 + 0.5 * mod(fi, 2.); vec2 f2 = vec2(fract(x) * 0.32, fract(p.y / 0.155) * 0.155), bo = min(f2, vec2(0.32, 0.155) - f2); ju = min(bo.x, bo.y); id = h21(vec2(floor(x), fi)); }
    ju += 0.0035 * (ruido(p * 23.) - 0.5);
    float pz = smoothstep(0.003 - an * 0.5, 0.0105 + an * 0.7, ju), usa = nubes(w.xz * 0.35 + 4.);
    vec3 cl = c * (0.9 + 0.17 * id * nit) * grano(w.xz / 1.4, 8., 0.75) * (0.8 + 0.34 * usa);
    // Donde más se pisa, el color se ha ido y asoma el cemento.
    cl = mix(cl, vec3(dot(cl, vec3(0.3, 0.59, 0.11))) * vec3(1.16, 1.04, 0.95), smoothstep(0.42, 0.72, nubes(w.xz * 0.6 + 17.)) * 0.5);
    s.c = mix(cl * 0.94, mix(cl * vec3(0.72, 0.66, 0.64), cl, pz), nit); s.uv = w.xz / 1.4; vec3 rr = relie(s.uv, 8.);
    s.rel = vec3(rr.xy, 0.92); s.fuerza = 0.55 * smoothstep(35., 8., dis); s.rug = 0.9; return s;
  }
  if (m == 20) {
    // Agua: fondo claro de gresite, reflejos que se mueven y superficie rizada.
    vec2 p = w.xz * 1.7 + 0.35 * vec2(sin(uT * 0.7 + w.z * 1.3), cos(uT * 0.6 + w.x * 1.1));
    float k1 = abs(ruido(p + uT * 0.12) - 0.5), k2 = abs(ruido(p * 1.9 - uT * 0.17 + 5.) - 0.5);
    float ca = pow(1. - min(1., (k1 + k2) * 1.7), 3.);
    vec4 z = pieza(w.xz + 0.012 * vec2(k1, k2) * 10., vec2(0.05), 0.004);
    s.c = c * mix(1., 0.9 + 0.1 * z.z, smoothstep(12., 3., dis)) * (0.82 + 0.1 * z.w) + ca * vec3(0.2, 0.27, 0.25);
    s.uv = w.xz; s.rel = vec3(0.5 + 0.13 * vec2(ruido(p * 2.3 + uT * 0.5) - 0.5, ruido(p * 2.1 - uT * 0.45 + 9.) - 0.5), 0.05); s.fuerza = 1.; s.rug = 0.07; return s;
  }
  // Orilla del agua: el borde se deshace en manchas del propio terreno, sin línea recta.
  if (m == 22 && c.g - 0.3 > 0.5 * nubes(w.xz * 1.3) + 0.12 * ruido(w.xz * 7.)) { m = 9; c = vec3(0.4, 0.31, 0.23); s.c = c; }
  if (m == 22) {
    // Agua somera del río: el color del vértice manda la hondura; debajo se ve la grava y encima, un rizo suave.
    float hon = clamp((0.3 - c.g) * 5., 0., 1.), k = smoothstep(0.4, 0.62, hon + (nubes(w.xz * 1.5) - 0.5) * 1.1);
    vec3 lecho = vec3(0.4, 0.31, 0.23) * granoVario(w.xz / 1.1, 11., 1.) * (0.72 + 0.5 * nubes(w.xz * 0.9 + 5.));
    vec2 p = w.xz * 2.6 + vec2(uT * 0.35, -uT * 0.3);
    float bri = smoothstep(0.7, 0.92, ruido(p * 2.2)) * smoothstep(20., 4., dis);
    s.c = mix(lecho * mix(1., 0.6, smoothstep(0.1, 0.45, hon)), lecho * vec3(0.4, 0.45, 0.38) + vec3(0.012, 0.018, 0.016) + bri * 0.07, k);
    s.uv = w.xz / 1.1; s.rel = mix(texture(tRelieve, vec3(s.uv, 11.)).rgb, vec3(0.5 + 0.16 * vec2(ruido(p) - 0.5, ruido(p + 31.) - 0.5), 0.1), k); s.fuerza = 1.; s.rug = mix(0.85, 0.1, k); return s;
  }
  if (m == 21) {
    vec2 q = fract(plano / vec2(0.166)); float li = step(0.05, min(q.x, q.y));
    s.c = mix(vec3(0.16, 0.18, 0.22), c, li); s.rug = 0.12; s.met = 0.2; return s;
  }
  if (m == 1) { capa = 6.; t = 2.2; f = 0.95; rel = 1.6; s.c *= 0.8 + 0.4 * nubes(w.xz * 0.5); }
  else if (m == 2) { capa = 7.; t = 1.6; f = 0.75; rel = 0.7; }
  else if (m == 3) { s.rug = 0.42; s.met = 0.35; s.c *= 0.9 + 0.2 * ruido(w.xz * 6. + w.y * 9.); return s; }
  else if (m == 23) {
    // Cubierta de chapa: grecas de 25 cm en la dirección de la caída, planchas de un metro con su tono y lluvia escurrida. Mate, para que no se queme al sol.
    vec2 cae = length(n.xz) > 0.02 ? normalize(n.xz) : vec2(1., 0.); float a0 = dot(w.xz, vec2(-cae.y, cae.x)), b0 = dot(w.xz, cae), g = fract(a0 / 0.25), nit = smoothstep(0.7, 0.2, fwidth(a0 / 0.25));
    float sube = smoothstep(0.08, 0.2, g) - smoothstep(0.42, 0.54, g), canto = max(1. - abs(g - 0.14) / 0.07, 0.) - max(1. - abs(g - 0.48) / 0.07, 0.);
    s.c *= mix(0.93, 0.84 + 0.18 * sube, nit) * (0.94 + 0.12 * h21(vec2(floor(a0), 3.))) * (0.9 + 0.2 * nubes(vec2(a0 * 1.4, b0 * 0.16)));
    if (fract(a0) < 0.02) s.c *= mix(1., 0.72, nit);
    s.uv = vec2(a0, b0); s.rel = vec3(0.5 - 0.3 * canto * nit, 0.5, 0.75); s.fuerza = nit; s.rug = 0.75; return s;
  }
  else if (m == 4) { s.rug = 0.06; s.met = 0.; s.c *= 0.7 + 0.6 * nubes(plano * 0.8); return s; }
  else if (m == 5) { capa = 0.; t = 2.4; }
  else if (m == 6) { vec2 h6 = ny > 0.6 ? w.xz : plano; // en los cantos, el dibujo sigue la cara: con la planta salían rayas verticales
    capa = 8.; t = 3.; f = 0.7; rel = 0.5;
    float p = nubes(h6 * 0.16); s.c *= 0.86 + 0.26 * p; s.c *= 1. - 0.16 * smoothstep(0.56, 0.62, nubes(h6 * 0.55 + 31.));
    s.c *= grano(h6 / 4.6, 9., 0.32) * mix(1., 0.9, smoothstep(0.4, 0.75, ruido(h6 * 1.7)));
    s.c *= mix(vec3(1.), vec3(0.8, 0.77, 0.72), smoothstep(0.52, 0.75, nubes(h6 * 0.09 + 77.)));
    if (dis < 45.) {
      // Grietas finas, árido visto y parches de cemento, como en las losas reales.
      float nn = smoothstep(45., 18., dis), an = max(fwidth(h6.x), fwidth(h6.y));
#ifndef LIGERO
      // La grieta sigue el borde entre celdas irregulares: tramos casi rectos y quebrados, solo en algunas losas.
      float zona = smoothstep(0.54, 0.64, ruido(h6 * 0.21 + 61.));
      if (zona > 0.01 && dis < 26.) {
        vec2 pg = h6 * 0.38 + 0.05 * vec2(ruido(h6 * 5.), ruido(h6 * 5. + 31.)) + 0.1 * vec2(ruido(h6 * 1.3), ruido(h6 * 1.3 + 17.)), ig = floor(pg);
        float d1 = 9., d2 = 9.;
        for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
          vec2 q = ig + vec2(i, j); float dd = distance(pg, q + vec2(h21(q), h21(q + 57.)));
          if (dd < d1) { d2 = d1; d1 = dd; } else d2 = min(d2, dd);
        }
        s.c *= 1. - 0.45 * zona * smoothstep(26., 12., dis) * smoothstep(0.0035 + an * 0.6, 0.0005, (d2 - d1) * 0.5) * smoothstep(0.35, 0.6, ruido(h6 * 0.9 + 3.));
      }
#endif
      float par = step(0.8, h21(floor(h6 / vec2(2.3, 1.9) + 0.35 * ruido(h6 * 0.6))));
      s.c *= mix(1., 0.9, par * nn);
      s.c *= mix(1., 0.84 + 0.32 * h21(floor(h6 * 170.)), smoothstep(8., 1.5, dis));
      rel = 0.9;
    } }
  else if (m == 8) { capa = 9.; t = 3.; f = 0.7; rel = 0.6; s.c *= 0.88 + 0.22 * nubes(w.xz * 0.2); }
  else if (m == 9) {
    vec2 uo = (w.xz - uOrto.xy) / uOrto.zw;
    float enO = step(0., uo.x) * step(uo.x, 1.) * step(0., uo.y) * step(uo.y, 1.);
    float cerca = smoothstep(120., 15., distance(w, cameraPosition));
    vec3 o1 = textureGrad(tOrto, uo, dFdx(uo), dFdy(uo)).rgb;
    vec2 ul = (w.xz - uLejos.xy) / uLejos.zw;
    vec3 o = mix(texture(tLejos, ul).rgb, o1, enO);
    // De cerca la foto aérea solo da el tono general: sus manchas borrosas se cambian por grano nítido, y se templan blancos y amarillos.
    vec3 lisa = mix(textureLod(tLejos, ul, 1.).rgb, textureLod(tOrto, uo, 5.).rgb, enO);
    o = mix(o, mix(o, lisa, 0.62), cerca);
    float lu = dot(o, vec3(0.3, 0.6, 0.1)); o *= mix(1., min(1., 0.36 / max(lu, 0.01)), cerca * 0.8);
    o = mix(o, vec3(lu * 1.02, lu, lu * 0.8) * min(1., 0.36 / max(lu, 0.01)), smoothstep(0.55, 0.75, 1. - o.b / max(o.r, 0.01)) * 0.7);
    // Azules y violetas de la foto aérea (sombras, coches, toldos): a gris tierra.
    o = mix(o, dot(o, vec3(0.3, 0.6, 0.1)) * vec3(1.08, 1., 0.86), smoothstep(-0.01, 0.03, o.b - min(o.r, o.g) * 0.97));
    s.c = mix(o, mix(o * 1.12, c, 0.14), cerca) * 0.95;
    s.c *= mix(1., 0.8 + 0.22 * nubes(w.xz * 0.9) + 0.2 * nubes(w.xz * 3.1 + 9.), cerca);
    { float l = dot(s.c, vec3(.3, .59, .11)); s.c *= 1. - 0.42 * smoothstep(.22, .6, l); s.c.b *= 1. - 0.1 * smoothstep(.22, .6, l); } // la foto aérea quema la tierra seca
    float verde = smoothstep(0.0, 0.09, s.c.g - max(s.c.r, s.c.b) * 0.97);
    s.uv = w.xz / 2.;
    float lej = smoothstep(90., 10., distance(w, cameraPosition));
    s.c *= mix(granoVario(s.uv, 11., 0.75 * lej), granoVario(s.uv, 12., 0.95 * lej), verde);
#ifndef LIGERO
    s.c *= mix(vec3(1.), granoVario(w.xz / 0.62 + 3.7, 12., 0.8), verde * smoothstep(16., 3., distance(w, cameraPosition)));
#endif
    s.rel = mix(texture(tRelieve, vec3(s.uv, 11.)).rgb, texture(tRelieve, vec3(s.uv, 12.)).rgb, verde);
    s.fuerza = 0.9 * lej; s.rug = 0.95; return s;
  }
  else if (m == 10) {
    // Hierba: la foto da la hebra y casi nada de color (su tierra naranja la hacía parecer una alfombra); el tono lo pone cada paño.
    s.uv = plano / 1.7; vec3 g = granoVario(s.uv, 12., 0.95); g = mix(dot(g, vec3(0.3, 0.59, 0.11)) * vec3(1.04, 1.02, 0.72), g, 0.3);
    s.c *= g * (0.9 + 0.2 * nubes(w.xz * 0.35)) * mix(vec3(1.), vec3(1.1, 1.03, 0.9), smoothstep(0.4, 0.75, nubes(w.xz * 0.6 + 5.)) * 0.6);
    s.rel = relie(s.uv, 12.).rgb; s.fuerza = 0.9; s.rug = s.rel.b; return s;
  }
  else if (m == 15) { s.rug = 0.8; s.c *= 0.75 + 0.5 * nubes(w.xz * 3. + w.y * 2.); return s; }
  else if (m == 11) { capa = 8.; t = 1.3; f = 0.6; rel = 0.4; }
  else if (m == 12) { s.rug = 0.5; s.c *= 0.96 + 0.06 * ruido(w.xz * 3. + w.y); return s; }
  else if (m == 13) { s.rug = 0.95; s.c *= 0.88 + 0.2 * sin(plano.x * 55.); return s; }
  else if (m == 16 || m == 17) {
    // Lamas: perfil curvo y ranura oscura, sin gastar geometría.
    float paso = m == 16 ? 0.052 : 0.085, y = w.y / paso, f1 = fract(y), nit = smoothstep(0.7, 0.2, fwidth(y));
    s.c *= mix(0.9, (0.55 + 0.5 * smoothstep(0.02, 0.22, f1)) * (0.94 + 0.1 * f1), nit);
    s.c *= 0.95 + 0.07 * ruido(vec2(plano.x * 0.7, floor(y)));
    s.uv = vec2(plano.x, y); s.rel = vec3(0.5, 0.5 + 0.38 * (f1 - 0.45) * 1.4, 0.5); s.fuerza = nit; s.rug = 0.5; return s;
  }
  else if (m == 24) {
    // Tierra suelta: foto de tierra con piedrecillas y, de cerca, migas de uno a tres centímetros.
    s.uv = w.xz / 0.9; s.c *= granoVario(s.uv, 11., 0.9) * (0.93 + 0.14 * ruido(w.xz * 5.));
    float ce = smoothstep(11., 2.5, distance(w, cameraPosition));
#ifdef LIGERO
    s.c *= mix(1., 0.66 + 0.68 * ruido(w.xz * 52.), ce);
#else
    s.c *= mix(1., 0.5 + 0.62 * ruido(w.xz * 34.) + 0.38 * ruido(w.zx * 83. + 5.), ce);
#endif
    s.rel = relie(s.uv, 11.).rgb; s.fuerza = 1.1; s.rug = 0.97; return s;
  }
  else if (m == 14) { capa = 8.; t = 0.9; f = 0.75; rel = 0.5; }
  s.uv = plano / t;
  s.c *= m == 1 || m == 2 || m == 7 ? grano(s.uv, capa, f) : max(granoVario(s.uv, capa, f), vec3(capa == 0. ? 0.44 : 0.));
  s.rel = relie(s.uv, capa).rgb;
  s.fuerza = rel; s.rug = s.rel.b;
  return s;
}
vec3 relieve(vec3 N, vec3 p, vec2 uv, vec3 t, float fuerza) {
  vec3 q0 = dFdx(p), q1 = dFdy(p); vec2 s0 = dFdx(uv), s1 = dFdy(uv);
  vec3 q1p = cross(q1, N), q0p = cross(N, q0);
  vec3 T = q1p * s0.x + q0p * s1.x, B = q1p * s0.y + q0p * s1.y;
  float det = max(dot(T, T), dot(B, B));
  if (det < 1e-12) return N;
  vec3 m = vec3((t.xy * 2. - 1.) * fuerza, 1.);
  float k = inversesqrt(det);
  return normalize(T * m.x * k + B * m.y * k + N);
}
Sup sup;
`;

const hueca = () => { const t = new DataArrayTexture(new Uint8Array(4), 1, 1, 1); t.needsUpdate = true; return t; };
/** Valores que comparten todos los materiales: reloj del agua y texturas de alta definición (se cargan al acercarse). */
export const comunes = { uT: { value: 0 }, u2k: { value: 0 }, tGrano2: { value: hueca() }, tRelieve2: { value: hueca() } };

/** Un único material para todo lo que sale de Malla. `capa` separa superficies casi coplanares. */
export function materialMuros(mats: Materiales, capa = 0) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, comunes); s.uniforms.uCapa = { value: capa * 0.0012 };
    s.uniforms.tGrano = foto('tGrano', mats.grano);
    s.uniforms.tRelieve = foto('tRelieve', mats.relieve);
    s.uniforms.tOrto = foto('tOrto', mats.orto);
    s.uniforms.uOrto = { value: new Vector4(...(ORTO.casco as [number, number, number, number])) };
    s.uniforms.tLejos = foto('tLejos', mats.lejos);
    s.uniforms.uLejos = { value: new Vector4(...(ORTO.lejos as [number, number, number, number])) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uCapa;\n' + GLSL_V)
      // Adelanta la profundidad en proporción a la distancia. Con polygonOffset, el canto de los postes asomaba por delante de las señales.
      .replace('#include <project_vertex>', '#include <project_vertex>\nif (uCapa > 0.) { vec4 ade = projectionMatrix * vec4(mvPosition.xyz * (1. - uCapa), 1.); gl_Position.z = ade.z / ade.w * gl_Position.w; }')
      .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb *= vColor.rgb;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAsp = tipo > 0.5 ? vec4(muro.xy / 400., tipo, muro.z < -32700. ? -999. : muro.z / 400.) : vec4(0., giro, tipo, 0.); vMun = (modelMatrix * vec4(position, 1.)).xyz; vNor = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL)
      .replace('#include <color_fragment>', '#include <color_fragment>\nsup = superficie(diffuseColor.rgb, vAsp, vMun, normalize(vNor)); diffuseColor.rgb = sup.c;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(sup.rug, 0.05, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = sup.met;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (sup.fuerza > 0.) normal = relieve(normal, -vViewPosition, sup.uv, sup.rel, sup.fuerza);');
  };
  if (TACTIL) m.defines = { ...m.defines, LIGERO: '' };
  m.customProgramCacheKey = () => 'muros9';
  return m;
}

// En el archivo único, `data-de` apunta a la copia ligera ya incrustada para no repetirla.
const incrustado = (id: string): string | undefined => { const e = document.getElementById(id); return e?.dataset.de ? incrustado(e.dataset.de) : e?.textContent || undefined; };
const ruta = (n: string) => incrustado('mat-' + n.replace(/\W/g, '-')) || `${import.meta.env.BASE_URL}mat/${n}${import.meta.env.MARCA}`;

async function imagen(n: string): Promise<HTMLImageElement> {
  const i = new Image(), u = URL.createObjectURL(new Blob([await baja(ruta(n))], { type: 'image/webp' }));
  try { i.src = u; await i.decode(); return i; } finally { URL.revokeObjectURL(u); }
}

/** Descomprime y apila las fotos en otro hilo, para que la página no se quede parada. */
function apilada(data: Uint8Array<ArrayBuffer>, talla: number, capas: number, anis: number) {
  const t = new DataArrayTexture(data, talla, talla, capas);
  t.format = RGBAFormat; t.type = UnsignedByteType; t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = 1006;
  t.generateMipmaps = true; t.anisotropy = anis; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null as unknown as Uint8Array<ArrayBuffer>; t.onUpdate = null; };
  return t;
}
/** Todas las fotos de materiales en pequeño, en una sola hoja. */
function hoja(anis: number): Promise<[DataArrayTexture, DataArrayTexture]> {
  const T = 256, n = T * T * 4 * CAPAS;
  return new Promise((ok, mal) => {
    const w = new Apila(); w.onerror = (e) => { w.terminate(); mal(new Error(e.message)); };
    w.onmessage = ({ data }: MessageEvent<ArrayBuffer | string>) => { w.terminate(); if (typeof data === 'string') mal(new Error(data)); else ok([apilada(new Uint8Array(data, 0, n), T, CAPAS, anis), apilada(new Uint8Array(data, n, n), T, CAPAS, anis)]); };
    w.postMessage({ talla: T, urls: [new URL(ruta('ini/hoja.webp'), location.href).href], hoja: CAPAS * 2 });
  });
}
function pila(talla: number, letra: string, anis: number, capas = Array.from({ length: CAPAS }, (_, i) => i)): Promise<DataArrayTexture> {
  return new Promise((ok, mal) => {
    const w = new Apila();
    w.onerror = (e) => { w.terminate(); mal(new Error(e.message)); };
    w.onmessage = ({ data }: MessageEvent<ArrayBuffer | string>) => {
      w.terminate();
      if (typeof data === 'string') return mal(new Error(data));
      const t = new DataArrayTexture(new Uint8Array(data), talla, talla, capas.length);
      t.format = RGBAFormat; t.type = UnsignedByteType;
      t.wrapS = t.wrapT = RepeatWrapping;
      t.minFilter = LinearMipmapLinearFilter; t.magFilter = 1006;
      t.generateMipmaps = true; t.anisotropy = anis; t.needsUpdate = true;
      t.onUpdate = () => { t.image.data = null as unknown as Uint8Array<ArrayBuffer>; t.onUpdate = null; };
      ok(t);
    };
    w.postMessage({ talla, urls: capas.map((i) => new URL(ruta(`${talla}/${letra}${i}.webp`), location.href).href) });
  });
}

/** Fotos que comparten todos los materiales: se entra con las ligeras y las nítidas ocupan su sitio al llegar. */
const FOTOS: Record<string, { value: Texture }> = {};
const foto = (k: string, t: Texture) => { if (FOTOS[k]) FOTOS[k].value = t; else FOTOS[k] = { value: t }; return FOTOS[k]; };
/** Subir fotos a la tarjeta gráfica cuesta un tirón: se hace de una en una y mientras la persona está parada (como mucho 20 s de espera). */
const parada = (quieto: () => boolean) => new Promise<void>((ok) => { const t0 = performance.now(); let n = 0; const mira = () => { n = quieto() ? n + 1 : 0; if (n >= 4 || performance.now() - t0 > 20000) ok(); else setTimeout(mira, 100); }; mira(); });
export async function cargarNitidas(gl: WebGLRenderer, quieto: () => boolean, pinta: () => void) {
  if (document.getElementById('datos-pueblo')) return;
  for (;;) try {
    const m = await plenas(TACTIL, gl);
    for (const [k, t] of [['tGrano', m.grano], ['tRelieve', m.relieve], ['tOrto', m.orto], ['tLejos', m.lejos]] as const) { await parada(quieto); gl.initTexture(t); const vieja = FOTOS[k]?.value; foto(k, t); vieja?.dispose(); pinta(); }
    m.cielo.dispose(); return;
  } catch { await new Promise((ok) => setTimeout(ok, 15000)); }
}

let fina: Promise<void> | null = null;
/** Santiago Mínguez y la plaza: revoco, piedra, hormigón y enfoscado a 2048 píxeles (1024 en el móvil). */
export function cargarFina(gl: WebGLRenderer, quieto: () => boolean) {
  if (fina || document.getElementById('datos-pueblo')) return;
  const talla = TACTIL ? 1024 : 2048;
  // Subir estas fotos a la tarjeta gráfica cuesta un tirón: se hace de una en una y mientras la persona está parada (como mucho 20 s de espera).
  const pausa = () => new Promise<void>((ok) => { const t0 = performance.now(); let n = 0; const mira = () => { n = quieto() ? n + 1 : 0; if (n >= 4 || performance.now() - t0 > 20000) ok(); else setTimeout(mira, 100); }; mira(); });
  fina = (async () => {
    const a = await pila(talla, 'c', 8, [2, 3, 8, 0]); await pausa(); gl.initTexture(a);
    const b = await pila(talla, 'n', 8, [2, 3, 8, 0]); await pausa(); gl.initTexture(b);
    comunes.tGrano2.value = a; comunes.tRelieve2.value = b; comunes.u2k.value = 1;
  })().catch(() => { /* sin alta definición se sigue con la normal */ });
}

/** Lo justo para entrar: la hoja de materiales y el terreno en pequeño. En el archivo de doble clic van ya las de siempre. */
export async function cargarMateriales(ligero: boolean): Promise<Materiales> {
  if (document.getElementById('datos-pueblo')) return plenas(ligero);
  const una = async (n: string, flip: boolean) => { const t = new Texture(await imagen(n)); t.colorSpace = SRGBColorSpace; t.flipY = flip; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const [[grano, relieve], cielo, orto, lejos] = await Promise.all([hoja(4), una('512/cielo.webp', true), una('ini/orto.webp', false), una('ini/lejos.webp', false)]);
  return { grano, relieve, cielo, orto, lejos };
}

async function plenas(ligero: boolean, gl?: WebGLRenderer): Promise<Materiales> {
  const talla = ligero || document.getElementById('datos-pueblo') ? 512 : 1024, anis = ligero ? 4 : Math.min(8, gl?.capabilities.getMaxAnisotropy() ?? 8);
  const foto = async (n: string, flip: boolean) => {
    const t = new Texture(await imagen(`${talla}/${n}.webp`));
    t.colorSpace = SRGBColorSpace; t.flipY = flip; t.anisotropy = anis; t.needsUpdate = true;
    return t;
  };
  const [grano, relieve, cielo, orto, lejos] = await Promise.all([pila(talla, 'c', anis), pila(talla, 'n', anis), foto('cielo', true), foto('orto', false), foto('lejos', false)]);
  return { grano, relieve, cielo, orto, lejos };
}
