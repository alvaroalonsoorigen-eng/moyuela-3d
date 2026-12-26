/** Isleta de los pares de Capitán Godoy (n.º 22 a 12) y farolas de la calle, vistas en Street View (enero de 2025).
 *  Situado con cuatro panorámicas puestas en planta sobre el relieve del modelo: error de 0,5 a 1 m. ESTIMADO: fondo de los parterres por el lado de las casas y especie de los arbolillos. */
import { Color } from 'three';
import { azar, dentro } from '../datos';
import { hojas } from './piezas';
import { MAT, type Malla, type V3 } from './malla';
import { tono, tubo, type P2 } from './taller';

type Suelo = (x: number, z: number) => number;
/** Cota de la acera de baldosa sobre el terreno. */
const ACERA = 0.305;
const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;
/** Parterre de las yucas (delante del 20 y el 18) y parterre de las cepas (delante del 14 y el 12). */
export const YUCAS: P2[] = [[103.8, 98.5], [104.9, 97.2], [107.1, 96.6], [109.8, 99.0], [113.1, 103.9], [112.7, 105.2], [109.9, 104.8], [107.1, 104.1], [106.2, 102.3], [105.0, 100.4]];
export const CEPAS: P2[] = [[111.7, 112.4], [114.6, 108.3], [117.0, 109.9], [118.9, 113.0], [119.8, 115.6], [117.2, 116.8], [114.4, 117.6], [113.2, 115.9], [112.4, 114.1]];
/** Los bancos leídos dentro de un parterre no se repiten: los pone este archivo. */
export const enParterre = (x: number, z: number) => dentro(x, z, YUCAS.flat()) || dentro(x, z, CEPAS.flat()) || dentro(x, z, [67.6, 63.3, 69.9, 60.95, 72.4, 64.7, 70.6, 66.1]);
/** El cerco de arquillos se interrumpe donde está el banco, como en las fotos. */
export const juntoABanco = (x: number, z: number) => BANCOS.some(([[a, b]]) => Math.hypot(a - x, b - z) < 1.15);
/** Bancos de listones con patas azules: centro y punto al que miran. */
const BANCOS: [P2, P2][] = [[[105.75, 100.95], [103, 102.7]], [[113.5, 114.75], [110.6, 116.2]], [[69.15, 64.35], [67.11, 66.54]]];

/** Azar por casilla sin rastro diagonal: el de datos.ts, con casillas seguidas, dibujaba espirales. */
const dado = (i: number, j: number, k: number) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
/** Ruido suave de 0 a 1 con manchas de p metros. */
export const ruido = (x: number, z: number, p: number) => { const i = Math.floor(x / p), k = Math.floor(z / p), a = x / p - i, b = z / p - k, r = (u: number, v: number) => dado(u, v, p), u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b); return mezcla(mezcla(r(i, k), r(i + 1, k), u), mezcla(r(i, k + 1), r(i + 1, k + 1), u), w); };
/** Tierra removida: terrón oscuro en lo hondo, claro en lo alto, y manchas anchas de humedad. */
export const terron = (A: Color, x: number, z: number) => { const g = ruido(x, z, 0.28); return { g, c: A.clone().lerp(HONDO, 0.55 * Math.max(0, 1 - g * 1.5) + 0.25 * ruido(x, z, 1.3)).lerp(SECO, Math.max(0, g - 0.55)) }; };
const HONDO = new Color('#4c3b2e'), SECO = new Color('#a3876a');
function tierra(m: Malla, suelo: Suelo, q: P2[], color: string, hierba: number) {
  const c: P2 = [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length], N = 12, A = new Color(color);
  const e = (i: number, j: number, n: number, t: number): { v: V3; c: Color } => { const a = q[i], b = q[(i + 1) % q.length], u = j / n, r = Math.pow(t / N, 0.8), x = mezcla(c[0], mezcla(a[0], b[0], u), r), z = mezcla(c[1], mezcla(a[1], b[1], u), r), k = terron(A, x, z); return { v: [x, suelo(x, z) + ACERA + (t === N ? 0.012 : 0.03 + 0.085 * k.g), z], c: k.c }; };
  m.con(MAT.barro, () => q.forEach((a, i) => { const b = q[(i + 1) % q.length], n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.3)), w: V3 = [0, 1, 0]; for (let t = 0; t < N; t++) for (let j = 0; j < n; j++) { const P = [e(i, j, n, t), e(i, j + 1, n, t), e(i, j + 1, n, t + 1), e(i, j, n, t + 1)]; if (t) m.triS(P[0].v, P[1].v, P[2].v, w, w, w, P[0].c, P[1].c, P[2].c); m.triS(P[0].v, P[2].v, P[3].v, w, w, w, P[0].c, P[2].c, P[3].c); } }));
  // terrones sueltos: pirámides bajas de 3 a 9 cm, más juntas donde el ruido es alto
  m.con(MAT.barro, () => { for (let k = 0; k < 3000; k++) { const h = dado(k, 1, 3) * q.length, i = Math.floor(h), o = q[(i + 1) % q.length], u = h % 1, r = Math.sqrt(dado(k, 2, 3)) * 0.96, x = mezcla(c[0], mezcla(q[i][0], o[0], u), r), z = mezcla(c[1], mezcla(q[i][1], o[1], u), r), g = terron(A, x, z); if (g.g < 0.3) continue; const t = 0.014 + 0.034 * dado(k, 3, 3) ** 3, y = suelo(x, z) + ACERA + 0.005 + 0.085 * g.g, a = dado(k, 4, 3) * 6.283, p = (n: number): V3 => [x + Math.cos(a + n * 2.094) * t * (0.8 + 0.5 * dado(k, n, 5)), y, z + Math.sin(a + n * 2.094) * t * (0.8 + 0.5 * dado(k, n, 5))], T: V3 = [x + t * 0.2, y + t * 0.8 + 0.025, z], col = `#${g.c.clone().lerp(dado(k, 6, 3) > 0.5 ? SECO : HONDO, 0.12).getHexString()}`; for (let n = 0; n < 3; n++) { const w = a + n * 2.094 + 1.047; m.tri(p(n), p((n + 1) % 3), T, col, [Math.cos(w) * 0.35, 0.93, Math.sin(w) * 0.35]); } } });
  if (hierba) m.con(MAT.hoja, () => hojas(m, hierba, c[0] * 3, 0.045, ['#6a7a3e', '#7b8748', '#5b6c36', '#8d8a52'], (a, b) => { const k = Math.floor(a * 140), h = azar('hg' + k) * q.length, r = Math.sqrt(azar('hr' + k)) * 0.9, i = Math.floor(h) % q.length, u = h % 1, o = q[(i + 1) % q.length], x = mezcla(c[0], mezcla(q[i][0], o[0], u), r) + (azar('hx' + a) - 0.5) * 0.42, z = mezcla(c[1], mezcla(q[i][1], o[1], u), r) + (azar('hz' + b) - 0.5) * 0.42; return { p: [x, suelo(x, z) + ACERA + 0.07 + 0.05 * b, z], n: [0.1, 1, 0.1] }; }));
}

/** Yuca: tronco corto y bola de hojas de espada; las de abajo, secas y caídas. */
function yuca(m: Malla, x: number, y: number, z: number, tr: number, r: number, n: number) {
  if (tr > 0.05) m.con(MAT.barro, () => tubo(m, [[x, y - 0.4, z], [x + 0.03, y + tr * 0.5, z - 0.02], [x, y + tr + 0.05, z]], 0.1, '#a98d68', 7, 0.075));
  m.con(MAT.hoja, () => { for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, a = k * 2.39996 + 0.4 * azar('yu' + x + k), el = mezcla(1.5, -0.75, f), l = r * (0.85 + 0.3 * azar('yl' + x + k)), w = 0.017 + 0.009 * azar('yw' + x + k), sx = -Math.sin(a), sz = Math.cos(a), seca = f > 0.88, col = tono(seca ? '#a08c5c' : ['#4f6a35', '#5d7a3d', '#6b8747', '#45602f'][k % 4], azar('yc' + x + k), 0.12);
    const p = (t: number, g: number, v: number): V3 => { const c = Math.cos(el - g), s = Math.sin(el - g); return [x + Math.cos(a) * c * l * t + sx * v, y + tr + s * l * t + (tr > 0.05 ? 0 : 0.12), z + Math.sin(a) * c * l * t + sz * v]; }, nn: V3 = [Math.cos(a) * 0.4, 0.8, Math.sin(a) * 0.4];
    m.quad(p(0, 0, -w * 0.6), p(0, 0, w * 0.6), p(0.55, 0.04, w), p(0.55, 0.04, -w), col, nn); m.tri(p(0.55, 0.04, -w), p(0.55, 0.04, w), p(1, 0.2, 0), col, nn); } });
}

/** Arbolillo de copa rala sobre un pie delgado. */
function arbolillo(m: Malla, x: number, y: number, z: number, h: number, r: number, cs: string[], n: number) {
  m.con(MAT.barro, () => { const c = h - r * 1.05; tubo(m, [[x, y - 0.45, z], [x + 0.04, y + c * 0.5, z], [x, y + c, z]], 0.055, '#6a5c4d', 7, 0.04); for (let k = 0; k < 5; k++) { const a = k * 1.257 + azar('ar' + x + k); tubo(m, [[x, y + c - 0.05, z], [x + Math.cos(a) * r * 0.55, y + c + r * 0.65, z + Math.sin(a) * r * 0.55]], 0.026, '#6a5c4d', 5, 0.012); } });
  m.con(MAT.hoja, () => hojas(m, n, x * 7 + z, 0.095, cs, (a, b) => { const g = a * 6.283, v = b * 1.8 - 0.8, s = Math.sqrt(Math.max(0, 1 - v * v)), e = 0.55 + 0.5 * azar(a * 91 + b * 37); return { p: [x + Math.cos(g) * s * r * e, y + h - r + v * r * 0.95 * e, z + Math.sin(g) * s * r * e], n: [Math.cos(g) * s, v + 0.2, Math.sin(g) * s] }; }));
}

/** Mata baja con flor amarilla, como las del borde de la calle. */
function mata(m: Malla, x: number, y: number, z: number, r: number, flor: boolean) {
  m.con(MAT.hoja, () => { hojas(m, 340, x * 11 + z * 3, 0.035, ['#46602f', '#567338', '#3f562b'], (a, b) => { const g = a * 6.283, s = Math.sqrt(b); return { p: [x + Math.cos(g) * s * r, y + r * 1.1 * Math.sqrt(1 - b) * (0.5 + 0.5 * azar(a * 53)), z + Math.sin(g) * s * r], n: [Math.cos(g) * s, 1, Math.sin(g) * s] }; });
    if (flor) hojas(m, 16, x * 5 + z, 0.036, ['#e2bd34', '#f0d264'], (a, b) => { const g = a * 6.283, s = Math.sqrt(b) * 0.9; return { p: [x + Math.cos(g) * s * r, y + r * 1.15 * Math.sqrt(1 - b * 0.8), z + Math.sin(g) * s * r], n: [0, 1, 0] }; }); });
}

function banco(m: Malla, suelo: Suelo, [x, z]: P2, [vx, vz]: P2, segs: number[][]) {
  const l = Math.hypot(vx - x, vz - z), n: P2 = [(vx - x) / l, (vz - z) / l], u: P2 = [-n[1], n[0]], y = suelo(x, z) + ACERA + 0.02, q = (s: number, h: number, d: number): V3 => [x + u[0] * s + n[0] * d, y + h, z + u[1] * s + n[1] * d];
  const caja = (a: number, b: number, h0: number, h1: number, d0: number, d1: number, c: string) => { const e: [V3, V3, V3, V3, V3][] = [[q(a, h1, d0), q(b, h1, d0), q(b, h1, d1), q(a, h1, d1), [0, 1, 0]], [q(a, h0, d0), q(b, h0, d0), q(b, h0, d1), q(a, h0, d1), [0, -1, 0]], [q(a, h0, d1), q(b, h0, d1), q(b, h1, d1), q(a, h1, d1), [n[0], 0, n[1]]], [q(a, h0, d0), q(b, h0, d0), q(b, h1, d0), q(a, h1, d0), [-n[0], 0, -n[1]]], [q(a, h0, d0), q(a, h0, d1), q(a, h1, d1), q(a, h1, d0), [-u[0], 0, -u[1]]], [q(b, h0, d0), q(b, h0, d1), q(b, h1, d1), q(b, h1, d0), [u[0], 0, u[1]]]]; for (const [A, B, C, D, w] of e) m.quad(A, B, C, D, c, w); };
  m.con(MAT.madera, () => { for (const [d, c] of [[-0.02, '#5d4034'], [0.14, '#664739'], [0.3, '#5a3d32']] as [number, string][]) caja(-1.02, 1.02, 0.42, 0.46, d, d + 0.14, c); caja(-1.02, 1.02, 0.6, 0.72, -0.12, -0.08, '#614337'); caja(-1.02, 1.02, 0.74, 0.86, -0.15, -0.11, '#5a3d32'); });
  m.con(MAT.metal, () => { for (const s of [-0.68, 0.68]) { caja(s - 0.025, s + 0.025, -0.45, 0.42, 0.34, 0.39, '#3f68a0'); caja(s - 0.025, s + 0.025, -0.45, 0.88, -0.08, -0.04, '#3f68a0'); caja(s - 0.025, s + 0.025, 0.38, 0.42, -0.06, 0.38, '#3f68a0'); } });
  const A = q(-1.02, 0, 0.44), B = q(1.02, 0, 0.44), C = q(1.02, 0, -0.14), D = q(-1.02, 0, -0.14); segs.push([A[0], A[2], B[0], B[2]], [B[0], B[2], C[0], C[2]], [C[0], C[2], D[0], D[2]], [D[0], D[2], A[0], A[2]]);
}

/** Lo llama detalles.ts en lugar de los parterres con encintado: tierra oscura, plantas y bancos. */
export function isleta(m: Malla, suelo: Suelo, choca: (x: number, z: number, r: number) => void, segs: number[][]) {
  const y = (x: number, z: number) => suelo(x, z) + ACERA + 0.05;
  tierra(m, suelo, YUCAS, '#7a624c', 0); tierra(m, suelo, CEPAS, '#7d6750', 1500);
  // yucas medidas en dos fotos: 1,6 m con dos cabezas, 1,3 m sin tronco y 2 m, la más tupida
  yuca(m, 106.15, y(106.15, 98.9), 98.9, 0.85, 0.72, 230); yuca(m, 105.75, y(105.75, 98.45), 98.45, 0.6, 0.6, 170); yuca(m, 108.85, y(108.85, 100.6), 100.6, 0, 0.95, 230); yuca(m, 108.75, y(108.75, 102.5), 102.5, 0.95, 1.0, 400);
  choca(106, 98.7, 0.25); choca(108.85, 100.6, 0.3); choca(108.75, 102.5, 0.25);
  arbolillo(m, 110.2, y(110.2, 102.3), 102.3, 2.45, 0.75, ['#5d6a40', '#6d784a', '#4d5a36'], 1250); arbolillo(m, 111.5, y(111.5, 103.6), 103.6, 2.75, 1.0, ['#66663f', '#7a6a44', '#59603a', '#8a6a4a'], 1900); choca(110.2, 102.3, 0.12); choca(111.5, 103.6, 0.12);
  // matas del borde de la calle y de la esquina con la jardinera
  for (const [i, t] of [[9, 0.2], [9, 0.55], [9, 0.9], [8, 0.95], [7, 0.3], [7, 0.62], [7, 0.95], [6, 0.35], [6, 0.8], [0, 0.4]] as P2[]) { const a = YUCAS[i], b = YUCAS[(i + 1) % YUCAS.length], x = mezcla(mezcla(a[0], b[0], t), 108.3, 0.06), z = mezcla(mezcla(a[1], b[1], t), 101, 0.06); mata(m, x, y(x, z) - 0.03, z, 0.24 + 0.1 * azar('mr' + i + t), i !== 6); }
  // cepas secas, podadas a ras
  m.con(MAT.barro, () => { for (let k = 0; k < 7; k++) { const x = 114.3 + 0.62 * k + 0.4 * azar('cx' + k), z = 110.6 + 0.8 * k * (k % 2 ? 0.75 : 0.95) + 0.3 * azar('cz' + k), g = y(x, z); tubo(m, [[x, g - 0.08, z], [x + 0.03, g + 0.2, z]], 0.04, '#4b3d31', 5, 0.035); for (let j = 0; j < 4; j++) { const a = j * 1.6 + azar('ca' + k); tubo(m, [[x + 0.03, g + 0.18, z], [x + Math.cos(a) * 0.2, g + 0.36 + 0.12 * azar('ch' + k + j), z + Math.sin(a) * 0.2]], 0.014, '#54453a', 4, 0.006); } } });
  // las dos matas secas del cerco del 38, detrás del banco
  for (const [x, z, R] of [[70.0, 62.9, 0.42], [71.3, 64.3, 0.34]]) m.con(MAT.barro, () => { const g = y(x, z); for (let k = 0; k < 16; k++) { const a = k * 2.4 + azar('sa' + x + k), l = R * (0.3 + 0.7 * azar('sl' + x + k)), h = R * (1.5 - 0.7 * azar('sh' + x + k)), P = (t: number, o = 0): V3 => [x + Math.cos(a + o) * l * t, g - 0.04 + h * t * (1.25 - 0.25 * t), z + Math.sin(a + o) * l * t]; const c = tono('#7b684f', azar('sc' + x + k), 0.12); tubo(m, [P(0), P(0.5), P(1)], 0.008, c, 3, 0.003); for (const o of [0.5, -0.45]) tubo(m, [P(0.55), P(0.95, o)], 0.005, c, 3, 0.002); } });
  for (const [p, v] of BANCOS) banco(m, suelo, p, v, segs);
}

const CALLE: P2[] = [[-54.5, -58.6], [-2.3, 11], [44.6, 46.4], [96.8, 91.7], [109.9, 113.7], [112.6, 126.7]];
/** Lado de Capitán Godoy en que está una farola: 1, impares; -1, pares; 0, otra calle. */
export function ladoGodoy(x: number, z: number) {
  let b = 13, l = 0; if (x < -30 || z > 128) return 0;
  for (let k = 0; k + 1 < CALLE.length; k++) { const [a, c] = [CALLE[k], CALLE[k + 1]], ex = c[0] - a[0], ez = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))), d = Math.hypot(a[0] + ex * t - x, a[1] + ez * t - z); if (d < b) { b = d; l = ex * (z - a[1]) - ez * (x - a[0]) > 0 ? 1 : -1; } }
  return l;
}
/** Farola de la calle: tubo cónico de 7,5 m con la pintura verde grisácea saltada sobre el acero claro, y luminaria ladeada en la punta. Las de los impares conservan más pintura y tienen el pie blanco. Lado 2: las de chapa galvanizada sin pintar, de unos 9 m (alto estimado). */
export function farolaGodoy(m: Malla, x: number, g: number, z: number, frente: P2, lado: number) {
  const H = lado === 2 ? 9 : 7.5, F = lado === 2 ? 30 : 84, N = 12, id = Math.round(x * 10) + Math.round(z * 10) * 0.37, PINT = new Color(lado === 2 ? '#a7adad' : lado > 0 ? '#465056' : '#5a6769'), ACERO = new Color('#c3c9c9'), CLARO = new Color('#e4e5e0'), R = (h: number) => mezcla(0.105, 0.05, Math.max(0, h) / H);
  // desconchado: manchas alargadas que dan la vuelta al tubo, con borde algo fundido
  const mancha = (j: number, h: number, an: number, al: number, k: number) => { const M = N / an, u = j / an, w = h / al, a = Math.floor(u), b = Math.floor(w), p = u - a, q = w - b, d = (r: number, t: number) => dado(((r % M) + M) % M, t, id + k), g = p * p * (3 - 2 * p), e = q * q * (3 - 2 * q); return mezcla(mezcla(d(a, b), d(a + 1, b), g), mezcla(d(a, b + 1), d(a + 1, b + 1), g), e); };
  const col = (_: number, j: number, h: number) => { const f = 0.6 * mancha(j, h, 3, 0.55, 1) + 0.4 * mancha(j, h, 1, 0.2, 7), u = lado > 0 ? 0.58 : 0.4, t = Math.max(0, Math.min(1, (f - u) / 0.12)), pie = lado === 2 ? 0 : lado > 0 ? Math.max(0, Math.min(0.9, (0.62 + 0.2 * mancha(j, h, 3, 0.3, 3) - h) * 6)) : 0.5 * Math.max(0, 1 - h / 1.3); return PINT.clone().lerp(ACERO, 0.12 * f + 0.72 * t).lerp(CLARO, pie); };
  const v = (i: number, j: number): { p: V3; n: V3; c: Color } => { const h = i === 0 ? -0.3 : (H * i) / F, a = (j / N) * 6.28319, r = R(h); return { p: [x + Math.cos(a) * r, g + h, z + Math.sin(a) * r], n: [Math.cos(a), 0, Math.sin(a)], c: col(i, j, h) }; };
  m.con(MAT.enfoscado, () => { for (let i = 0; i < F; i++) for (let j = 0; j < N; j++) { const A = v(i, j), B = v(i, j + 1), C = v(i + 1, j + 1), D = v(i + 1, j); m.triS(A.p, B.p, C.p, A.n, B.n, C.n, A.c, B.c, C.c); m.triS(A.p, C.p, D.p, A.n, C.n, D.n, A.c, C.c, D.c); } });
  // luminaria: carcasa gris alargada, levantada hacia la calle
  const l = Math.hypot(frente[0], frente[1]) || 1, n: P2 = [frente[0] / l, frente[1] / l], q = (d: number, s: number, h: number): V3 => [x + n[0] * d - n[1] * s, g + H + h + d * 0.3, z + n[1] * d + n[0] * s];
  m.con(MAT.metal, () => { const S: [number, number, number][] = [[-0.1, 0.06, 0.09], [0.18, 0.13, 0.15], [0.6, 0.15, 0.15], [0.8, 0.1, 0.07]]; for (let k = 0; k + 1 < S.length; k++) { const [a, w, h] = S[k], [b, w1, h1] = S[k + 1]; m.quad(q(a, -w, h), q(a, w, h), q(b, w1, h1), q(b, -w1, h1), '#cfd1cb', [0, 1, 0]); m.quad(q(a, -w, 0), q(a, w, 0), q(b, w1, 0), q(b, -w1, 0), k === 1 ? '#e9e3cf' : '#a5a8a4', [0, -1, 0]); for (const e of [1, -1]) m.quad(q(a, e * w, 0), q(b, e * w1, 0), q(b, e * w1, h1), q(a, e * w, h), '#bfc2bd', [-n[1] * e, 0, n[0] * e]); } m.quad(q(0.8, -0.1, 0), q(0.8, 0.1, 0), q(0.8, 0.1, 0.07), q(0.8, -0.1, 0.07), '#bfc2bd', [n[0], 0, n[1]]); m.quad(q(-0.1, -0.06, 0), q(-0.1, 0.06, 0), q(-0.1, 0.06, 0.09), q(-0.1, -0.06, 0.09), '#bfc2bd', [-n[0], 0, -n[1]]); });
}
