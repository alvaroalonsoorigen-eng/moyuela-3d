/** Cementerio de Moyuela. Por fuera, leído en Street View desde la A-2306 (agosto de 2023 y enero de 2025; la puerta, también en febrero de 2011): tapia blanca del norte con su
 *  hueco, pilares de ladrillo y verja oscura tras los árboles, edificio de teja con dos puertas, dos ventanas y espadañita, espaldas de los bloques y soportales de los del oeste, y peirón del camino.
 *  Por dentro, foto aérea del IGN (la actual y las de 2006 a 2021): bloques, paseo, placita y manchas de las sepulturas. El dibujo de los nichos, sus filas y las lápidas son
 *  genéricos y no llevan nombres. La tapia de piedra va en scripts/muros.json; el andador, la explanada y el camino, en parcelas26.ts. */
import { azar } from '../datos';
import type { Segmento } from './edificios';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { Pared } from './pared';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
type C = Parameters<Malla['quad']>[4];
const ARRIBA: V3 = [0, 1, 0], CAL = '#f5f2ec', NEGRO = '#2b2d30', LADRILLO = '#b3714e';
const entre = (a: P2, b: P2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return new Pared(a[0], a[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L, L); };

/** Caja con las seis caras: la de Pared deja abierta la de atrás. */
function bloque(m: Malla, P: Pared, s0: number, s1: number, y0: number, y1: number, d0: number, d1: number, c: C, abajo = false) {
  P.caja(m, s0, s1, y0, y1, d0, d1, c, abajo); m.quad(P.en(s0, y0, d0), P.en(s1, y0, d0), P.en(s1, y1, d0), P.en(s0, y1, d0), c, [-P.nx, 0, -P.nz]);
}
/** Lo que se dibuje dentro lleva el aparejo del pueblo: 3 enfoscado, 8 ladrillo. */
function aparejo(m: Malla, P: Pared, tipo: number, f: () => void) { m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo, L: P.L }; f(); m.marco = null; }
/** Cruz latina de brazos a lo ancho de la sepultura; `y` es el pie. */
function cruz(m: Malla, P: Pared, s: number, d: number, y: number, h: number, g: number, c: C) {
  const b = h * 0.29, y1 = y + h * 0.62; bloque(m, P, s - g / 2, s + g / 2, y, y + h, d - g / 2, d + g / 2, c);
  bloque(m, P, s - g / 2, s + g / 2, y1, y1 + g, d - b, d - g / 2, c, true); bloque(m, P, s - g / 2, s + g / 2, y1, y1 + g, d + g / 2, d + b, c, true);
}

/** Bloques de nichos. a y b: extremos de la espalda, con el frente a la derecha de la marcha; fondo del cuerpo y vuelo del soportal; altos de la espalda y del alero; filas; cubierta. */
type Nichos = { a: P2; b: P2; fondo: number; porche: number; atras: number; alero: number; filas: number; cub: string; teja?: boolean; cal?: string };
const BLOQUES: Nichos[] = [
  // oeste: espalda contra la tapia y soportal al paseo (se le ven los pilares desde la carretera)
  { a: [55.8, 586.85], b: [59.6, 595.65], fondo: 3.4, porche: 1.3, atras: 3.35, alero: 2.65, filas: 3, cub: '#9a6a60', teja: true },
  { a: [59.6, 595.65], b: [62.3, 603.85], fondo: 3.4, porche: 1.1, atras: 3.25, alero: 2.6, filas: 3, cub: '#b3a79d' },
  // suroeste
  { a: [76.4, 633.15], b: [81.25, 640.1], fondo: 2.8, porche: 0.95, atras: 3.35, alero: 2.65, filas: 3, cub: '#a87d76', teja: true },
  { a: [81.25, 640.1], b: [86.25, 647.1], fondo: 2.8, porche: 0.95, atras: 3.25, alero: 2.6, filas: 3, cub: '#b8a097', teja: true },
  { a: [86.25, 647.1], b: [90.5, 652.9], fondo: 2.8, porche: 0.95, atras: 3.25, alero: 2.6, filas: 3, cub: '#b5a098', teja: true },
  { a: [95.9, 661.3], b: [100.6, 667.8], fondo: 3, porche: 1.5, atras: 3.4, alero: 2.7, filas: 4, cub: '#e9e7e1' },
  // este: la espalda asoma de 1,1 a 1,9 m por encima de la tapia
  { a: [108.3, 631.6], b: [101.7, 619.8], fondo: 2.9, porche: 1.7, atras: 3.85, alero: 2.95, filas: 4, cub: '#b39a90', teja: true, cal: '#e6e2d9' },
  { a: [98.9, 612.1], b: [93.7, 600], fondo: 2.9, porche: 0.7, atras: 3.7, alero: 2.95, filas: 4, cub: '#9c7d77', teja: true, cal: '#d3cabb' },
  { a: [93.7, 600], b: [91.05, 592.95], fondo: 2.9, porche: 0.6, atras: 3.1, alero: 2.45, filas: 3, cub: '#a7a290', cal: '#cfc6b8' },
  { a: [91.05, 592.95], b: [88.4, 585.7], fondo: 2.9, porche: 0.6, atras: 3.1, alero: 2.45, filas: 3, cub: '#aeaaa1', cal: '#dcd6ca' },
  { a: [88.4, 585.7], b: [84.9, 576.1], fondo: 2.9, porche: 0.6, atras: 3.05, alero: 2.4, filas: 3, cub: '#b98a74', teja: true, cal: '#c5ad90' },
];
/** Lápidas de nicho: granitos, mármol y piedra. */
const LAPIDA = ['#dcd9d2', '#c4c0b9', '#8a898b', '#5f5e62', '#4a4a4e', '#b9ae9f'];

/** Sepulturas en tierra, una por cada mancha de la foto aérea (las claras, como losa): x, z y tipo: t túmulo de tierra, l losa. */
const TUMBAS: [number, number, 't' | 'l'][] = [
  [71.4, 614.85, 't'], [74.15, 615.2, 't'], [76.15, 614.75, 't'], [72.3, 616.7, 't'], [74.8, 616.7, 't'], [76.8, 616.65, 't'], [80.05, 616.25, 't'], [80.75, 617.65, 't'], [73.15, 618.55, 't'], [75.65, 619, 't'], [78.05, 618.95, 't'],
  [81.6, 619.65, 't'], [74.15, 620.75, 't'], [76.35, 621.2, 't'], [78.1, 620.4, 't'], [78.85, 622.7, 't'], [75.05, 623.05, 't'], [76.05, 625, 't'], [78.7, 625, 't'], [77.1, 627.15, 't'], [80.85, 627.95, 't'],
  [73.4, 620.05, 'l'], [71.7, 622.95, 'l'], [66.3, 604.85, 't'], [77.6, 610.35, 't'], [75.4, 612.25, 't'], [72.6, 612.9, 't'],
  [97.05, 627.05, 't'], [97.75, 628.65, 't'], [98.95, 630.85, 't'], [99.8, 632.85, 't'], [103.9, 634.6, 't'], [105.7, 636.5, 't'],
  [93.65, 637.85, 't'], [89, 640.5, 't'], [90.3, 642.1, 't'], [91.85, 641.65, 't'], [94, 642.75, 't'], [96.7, 642.95, 't'], [91.9, 645.3, 't'], [94.6, 646, 't'],
  [79.85, 590.5, 't'], [81.2, 589.5, 't'], [81.75, 591.1, 't'], [69, 591.8, 't'], [80.4, 593.4, 't'], [82.6, 593.9, 't'],
];
/** Las cuatro de losa del lado este del paseo, con la cabecera hacia él. */
const FILA: [number, number, string][] = [[76.6, 590.3, '#e6e3dc'], [77.2, 591.75, '#6c6b6e'], [77.85, 593.2, '#d9d5cc'], [78.5, 594.65, '#8b8987']];

function tumulo(m: Malla, suelo: Suelo, x: number, z: number, segs: Segmento[]) {
  const r = (k: number) => azar(x * 7.3 + z * 3.1 + k), g = 0.06 * (r(1) - 0.5), ux = 0.39 + g, uz = Math.sqrt(1 - ux * ux), P = new Pared(x - ux * 0.95, z - uz * 0.95, ux, uz, 1.9), h = 0.13 + r(2) * 0.09, NS = 7, ND = 4, c = matiz(r(3) < 0.4 ? '#8d8567' : '#96846a', r(4), 0.08).getStyle();
  // Lomo de tierra: nace del suelo por los cuatro lados.
  const e = (i: number, j: number): V3 => { const t = i / NS, w = (j / ND) * 2 - 1, a = 1 - Math.abs(t * 2 - 1) ** 4, q = P.en(t * 1.9, 0, w * 0.42 * (0.82 + 0.18 * a)); return [q[0], suelo(q[0], q[2]) - 0.02 + (h + 0.05) * Math.max(0, a) * (1 - w * w) ** 0.6 * (0.9 + 0.2 * azar(i * 5 + j + x)), q[2]]; };
  m.con(MAT.tierra, () => { for (let i = 0; i < NS; i++) for (let j = 0; j < ND; j++) m.quad(e(i, j), e(i + 1, j), e(i + 1, j + 1), e(i, j + 1), c, ARRIBA); });
  if (r(5) < 0.62) { const q = P.en(0.05, 0, 0), y = suelo(q[0], q[2]) - 0.2; if (r(6) < 0.5) m.con(MAT.metal, () => cruz(m, P, 0.05, 0, y, 0.85 + r(7) * 0.2, 0.035, NEGRO)); else m.con(MAT.enfoscado, () => cruz(m, P, 0.05, 0, y, 0.8 + r(7) * 0.2, 0.08, '#dedbd2')); segs.push([q[0] - P.nx * 0.15, q[2] - P.nz * 0.15, q[0] + P.nx * 0.15, q[2] + P.nz * 0.15]); }
}
function losa(m: Malla, suelo: Suelo, P: Pared, c: string, segs: Segmento[]) {
  const ys = [0, 1, 1.9].flatMap((s) => [-0.42, 0.42].map((d) => { const q = P.en(s, 0, d); return suelo(q[0], q[2]); })), lo = Math.min(...ys) - 0.15, g = Math.max(...ys), k = matiz(c, 0.2, 0.2).getStyle(), r = azar(P.x * 3 + P.z);
  m.con(MAT.piedra, () => {
    bloque(m, P, 0, 1.92, lo, g + 0.12, -0.44, 0.44, '#a39c90'); bloque(m, P, 0.04, 1.88, g + 0.12, g + 0.24, -0.4, 0.4, k); bloque(m, P, 0.02, 1.9, g + 0.24, g + 0.29, -0.42, 0.42, c, true);
    bloque(m, P, 0.06, 0.18, g + 0.29, g + 0.85 + r * 0.2, -0.34, 0.34, c); cruz(m, P, 0.12, 0, g + 0.85 + r * 0.2, 0.32, 0.055, k);
  });
  const a = P.en(0.15, 0, 0), b = P.en(1.75, 0, 0); segs.push([a[0], a[2], b[0], b[2]]);
}

/** Marco de los nichos y lápida metida 5 cm: la losa de cada uno, y su cruz pequeña. Sin floreros: ninguna foto los enseña. */
function frente(m: Malla, d: Malla, P: Pared, s0: number, s1: number, y0: number, y1: number, D: number, filas: number, cal: string) {
  const W = 0.82, n = Math.max(1, Math.floor((s1 - s0 - 0.24) / W)), mg = (s1 - s0 - n * W) / 2, H = Math.min(0.7, (y1 - y0 - 0.1) / filas), F = 0.06, e = (s: number, y: number, k: number) => P.en(s, y, k), N: V3 = [P.nx, 0, P.nz];
  aparejo(m, P, 3, () => {
    P.plano(m, s0, s0 + mg + 0.05, y0, y1, D, cal); P.plano(m, s1 - mg - 0.05, s1, y0, y1, D, cal); P.plano(m, s0 + mg + 0.05, s1 - mg - 0.05, y0 + H * filas, y1, D, cal);
    for (let j = 0; j < filas; j++) P.plano(m, s0 + mg + 0.05, s1 - mg - 0.05, y0 + j * H, y0 + j * H + 0.09, D, cal);
    for (let i = 1; i < n; i++) for (let j = 0; j < filas; j++) P.plano(m, s0 + mg + i * W - 0.05, s0 + mg + i * W + 0.05, y0 + j * H + 0.09, y0 + (j + 1) * H, D, cal);
  });
  for (let i = 0; i < n; i++) for (let j = 0; j < filas; j++) {
    const a = s0 + mg + i * W + 0.05, b = a + W - 0.1, u = y0 + j * H + 0.09, v = y0 + (j + 1) * H, r = (k: number) => azar(P.x * 3.1 + i * 13.7 + j * 7.3 + k), libre = r(1) < 0.14, c = libre ? '#d8d2c5' : LAPIDA[Math.floor(r(2) * LAPIDA.length)], oscura = c === '#5f5e62' || c === '#4a4a4e' || c === '#8a898b';
    m.con(MAT.enfoscado, () => { m.quad(e(a, u, D - F), e(b, u, D - F), e(b, u, D), e(a, u, D), cal, ARRIBA); m.quad(e(a, v, D - F), e(b, v, D - F), e(b, v, D), e(a, v, D), cal, [0, -1, 0]); m.quad(e(a, u, D - F), e(a, u, D), e(a, v, D), e(a, v, D - F), cal, [P.ux, 0, P.uz]); m.quad(e(b, u, D - F), e(b, u, D), e(b, v, D), e(b, v, D - F), cal, [-P.ux, 0, -P.uz]); });
    m.con(libre ? MAT.enfoscado : oscura ? MAT.liso : MAT.piedra, () => m.quad(e(a, u, D - F), e(b, u, D - F), e(b, v, D - F), e(a, v, D - F), matiz(c, r(3), 0.05), N));
    if (libre) continue;
    const t = oscura ? '#c9c6bf' : '#8b8478', x = (a + b) / 2, y = u + (v - u) * 0.5, D1 = D - F + 0.008;
    d.con(MAT.metal, () => { P.plano(d, x - 0.011, x + 0.011, y, y + 0.17, D1, t); P.plano(d, x - 0.05, x + 0.05, y + 0.105, y + 0.127, D1, t); });
  }
}
function nichos(m: Malla, d: Malla, suelo: Suelo, q: Nichos, segs: Segmento[]) {
  const P = entre(q.a, q.b), L = P.L, D0 = 0.22, D1 = q.fondo, D2 = q.fondo + q.porche, cal = q.cal ?? CAL, g = (s: number, k: number) => { const p = P.en(s, 0, k); return suelo(p[0], p[2]); };
  const fr = [0, 0.25, 0.5, 0.75, 1].map((t) => g(L * t, D1)), todo = [...fr, ...[0, 0.5, 1].flatMap((t) => [g(L * t, D0), g(L * t, D2)])], G = Math.max(...fr), pie = Math.min(...todo) - 0.35, A = G + q.atras, B = G + q.alero, y = (k: number) => A + ((B - A) * (k - D0)) / (D2 - D0), e = (s: number, h: number, k: number) => P.en(s, h, k);
  aparejo(m, P, 3, () => { m.quad(e(0, pie, D0), e(L, pie, D0), e(L, A, D0), e(0, A, D0), cal, [-P.nx, 0, -P.nz]); P.plano(m, 0, L, pie, G + 0.16, D1, matiz(cal, 0, 0.1)); });
  const Q = new Pared(P.x, P.z, P.nx, P.nz, D1);
  aparejo(m, Q, 3, () => { for (const [s, k] of [[0, -1], [L, 1]]) m.quad(e(s, pie, D0), e(s, pie, D1), e(s, y(D1), D1), e(s, A, D0), cal, [P.ux * k, 0, P.uz * k]); });
  frente(m, d, P, 0, L, G + 0.16, y(D1), D1, q.filas, cal);
  // Cubierta a un agua que cae hacia el paseo, con su canto; por debajo, el techo del soportal.
  m.con(q.teja ? MAT.teja : MAT.hormigon, () => m.quad(e(-0.04, A + 0.1, D0 - 0.05), e(L + 0.04, A + 0.1, D0 - 0.05), e(L + 0.04, B + 0.1, D2 + 0.12), e(-0.04, B + 0.1, D2 + 0.12), q.cub, [P.nx * 0.2, 1, P.nz * 0.2]));
  m.con(MAT.enfoscado, () => {
    m.quad(e(-0.04, B - 0.06, D2 + 0.12), e(L + 0.04, B - 0.06, D2 + 0.12), e(L + 0.04, B + 0.1, D2 + 0.12), e(-0.04, B + 0.1, D2 + 0.12), '#e4dfd4', [P.nx, 0, P.nz]); m.quad(e(-0.04, y(D1) - 0.02, D1), e(L + 0.04, y(D1) - 0.02, D1), e(L + 0.04, B - 0.06, D2 + 0.12), e(-0.04, B - 0.06, D2 + 0.12), '#d5cec1', [0, -1, 0]);
    m.quad(e(-0.04, A, D0 - 0.05), e(L + 0.04, A, D0 - 0.05), e(L + 0.04, A + 0.1, D0 - 0.05), e(-0.04, A + 0.1, D0 - 0.05), cal, [-P.nx, 0, -P.nz]);
    for (const [s, k] of [[-0.04, -1], [L + 0.04, 1]]) m.quad(e(s, A - 0.02, D0 - 0.05), e(s, B - 0.06, D2 + 0.12), e(s, B + 0.1, D2 + 0.12), e(s, A + 0.1, D0 - 0.05), cal, [P.ux * k, 0, P.uz * k]);
  });
  const esq = ([[0, D0], [L, D0], [L, D1], [0, D1]] as P2[]).map(([s, k]) => e(s, 0, k)); esq.forEach((a, i) => { const b = esq[(i + 1) % 4]; segs.push([a[0], a[2], b[0], b[2]]); });
  // Pilares solo donde el soportal es hondo; en los demás, el alero vuela.
  if (q.porche >= 0.9) { const n = Math.max(1, Math.round(L / 4.2)); for (let k = 0; k <= n; k++) { const s = 0.13 + ((L - 0.26) * k) / n, G2 = Math.min(g(s - 0.12, D2 - 0.12), g(s + 0.12, D2), g(s, D2)); m.con(MAT.enfoscado, () => bloque(m, P, s - 0.13, s + 0.13, G2 - 0.2, y(D2 - 0.13) + 0.03, D2 - 0.26, D2, '#e0dacd')); const a = e(s - 0.1, 0, D2 - 0.13), b = e(s + 0.1, 0, D2 - 0.13); segs.push([a[0], a[2], b[0], b[2]]); } }
}

/** Frente norte: s se cuenta desde la esquina noroeste; d positiva, hacia la explanada. */
const N0: P2 = [53.1, 580.15], N1: P2 = [80.5, 567.4];
function norte(m: Malla, d: Malla, suelo: Suelo, segs: Segmento[]) {
  const F = entre(N0, N1), g = (s: number, k = 0) => { const p = F.en(s, 0, k); return suelo(p[0], p[2]); }, e = (s: number, y: number, k: number) => F.en(s, y, k), T = 0.16, HM = 2.15;
  const choca = (s0: number, s1: number, k = 0) => { const a = e(s0, 0, k), b = e(s1, 0, k); segs.push([a[0], a[2], b[0], b[2]]); };
  /** Tapia encalada con el zócalo gastado; el remate sigue el terreno. */
  const tapia = (s0: number, s1: number, h = HM, pie = -0.35) => {
    const n = Math.max(1, Math.round((s1 - s0) / 2.4)), alto = (s: number) => g(s) + h;
    for (let k = 0; k < n; k++) { const a = s0 + ((s1 - s0) * k) / n, b = s0 + ((s1 - s0) * (k + 1)) / n; aparejo(m, F, 3, () => { for (const t of [T, -T]) m.quad(e(a, g(a, t) + pie, t), e(b, g(b, t) + pie, t), e(b, alto(b), t), e(a, alto(a), t), CAL, [F.nx * Math.sign(t), 0, F.nz * Math.sign(t)]); }); m.con(MAT.enfoscado, () => m.quad(e(a, alto(a), -T), e(b, alto(b), -T), e(b, alto(b), T), e(a, alto(a), T), '#cbc6bb', ARRIBA)); if (h === HM) m.con(MAT.enfoscado, () => m.quad(e(a, g(a, T) - 0.2, T + 0.008), e(b, g(b, T) - 0.2, T + 0.008), e(b, g(b, T) + 0.28, T + 0.008), e(a, g(a, T) + 0.28, T + 0.008), '#c9c3b6', [F.nx, 0, F.nz])); }
    m.con(MAT.enfoscado, () => { for (const [s, k] of [[s0, -1], [s1, 1]]) m.quad(e(s, g(s) - 0.35, -T), e(s, g(s) - 0.35, T), e(s, alto(s), T), e(s, alto(s), -T), CAL, [F.ux * k, 0, F.uz * k]); });
  };
  tapia(0, 1.9); tapia(3.1, 13.72); tapia(17.48, 18.98, 2); choca(0, 1.9); choca(3.1, 13.8); choca(17.4, 19);
  // Dintel del hueco pequeño (sin hoja en 2023 y 2025): da al recinto descubierto de la esquina.
  { const y0 = Math.max(g(1.9), g(3.1)) + 1.82; aparejo(m, F, 3, () => { for (const t of [T, -T]) m.quad(e(1.9, y0, t), e(3.1, y0, t), e(3.1, g(3.1) + HM, t), e(1.9, g(1.9) + HM, t), CAL, [F.nx * Math.sign(t), 0, F.nz * Math.sign(t)]); }); m.con(MAT.enfoscado, () => { m.quad(e(1.9, y0, -T), e(3.1, y0, -T), e(3.1, y0, T), e(1.9, y0, T), '#d6d0c3', [0, -1, 0]); m.quad(e(1.9, g(1.9) + HM, -T), e(3.1, g(3.1) + HM, -T), e(3.1, g(3.1) + HM, T), e(1.9, g(1.9) + HM, T), '#cbc6bb', ARRIBA); }); }
  // Pilares de ladrillo de la puerta.
  for (const [a, b] of [[13.7, 14.6], [16.6, 17.5]]) { const lo = Math.min(g(a), g(b)) - 0.35, y = Math.max(g(a), g(b)) + 2.45; aparejo(m, F, 8, () => { for (const t of [0.3, -0.3]) m.quad(e(a, lo, t), e(b, lo, t), e(b, y, t), e(a, y, t), LADRILLO, [F.nx * Math.sign(t), 0, F.nz * Math.sign(t)]); }); aparejo(m, new Pared(F.x, F.z, F.nx, F.nz, 0.6), 8, () => { for (const [s, k] of [[a, -1], [b, 1]]) m.quad(e(s, lo, -0.3), e(s, lo, 0.3), e(s, y, 0.3), e(s, y, -0.3), LADRILLO, [F.ux * k, 0, F.uz * k]); }); m.con(MAT.hormigon, () => bloque(m, F, a - 0.05, b + 0.05, y, y + 0.08, -0.35, 0.35, '#b9a48e', true)); choca(a, b, 0.2); choca(a, b, -0.2); }
  // Verja oscura de dos hojas, abiertas hacia dentro.
  for (const [s, k] of [[14.64, 1], [16.56, -1]]) {
    const o = e(s, 0, -0.12), a = 0.1 * k, H = new Pared(o[0], o[2], -F.nx * Math.cos(a) + F.ux * Math.sin(a), -F.nz * Math.cos(a) + F.uz * Math.sin(a), 0.95), f = H.en(0.95, 0, 0), y = Math.max(suelo(o[0], o[2]), suelo(f[0], f[2])) + 0.07;
    m.con(MAT.metal, () => { for (const u of [0, 0.91]) bloque(m, H, u, u + 0.04, y - 0.03, y + 2.02, -0.02, 0.02, NEGRO); for (const h of [0, 0.78, 1.98]) bloque(m, H, 0.04, 0.91, y + h, y + h + 0.04, -0.018, 0.018, NEGRO, true); bloque(m, H, 0.04, 0.91, y + 0.04, y + 0.78, -0.004, 0.004, '#34373a'); });
    d.con(MAT.metal, () => { for (let i = 1; i < 8; i++) bloque(d, H, 0.04 + i * 0.109 - 0.007, 0.04 + i * 0.109 + 0.007, y + 0.82, y + 1.98, -0.007, 0.007, NEGRO); });
    segs.push([o[0], o[2], f[0], f[2]]);
  }

  // Edificio de teja del extremo norte: dos puertas grises y dos ventanas enrejadas al camino. Uso sin confirmar.
  const S0 = 18.98, S1 = F.L, DF = -5, R = -2.3, gs = [S0, (S0 + S1) / 2, S1].flatMap((s) => [g(s, 0), g(s, DF)]), pie = Math.min(...gs) - 0.4, G = Math.max(g(S0), g(S1), g((S0 + S1) / 2)), Y = G + 3.1, K = Y + 1.05, W = '#f4f3f0';
  const HU: [number, number, number, number, boolean][] = [[S1 - 1.75, S1 - 0.93, -0.1, 2.02, true], [S1 - 3.72, S1 - 2.78, 1.33, 2.08, false], [S1 - 5.42, S1 - 4.6, -0.1, 2.02, true], [S1 - 7.35, S1 - 6.42, 1.33, 2.08, false]];
  aparejo(m, F, 3, () => {
    const c = [S0, ...HU.flatMap((h) => [h[0], h[1]]).sort((a, b) => a - b), S1];
    for (let k = 0; k + 1 < c.length; k++) { const h = HU.find((q) => q[0] === c[k]); if (!h) F.plano(m, c[k], c[k + 1], pie, Y, 0, W); else { F.plano(m, h[0], h[1], G + h[3], Y, 0, W); F.plano(m, h[0], h[1], pie, h[4] ? g(h[0]) - 0.02 : G + h[2], 0, W); } }
    m.quad(e(S0, pie, DF), e(S1, pie, DF), e(S1, Y, DF), e(S0, Y, DF), W, [-F.nx, 0, -F.nz]);
  });
  aparejo(m, new Pared(F.x, F.z, -F.nx, -F.nz, 5), 3, () => { for (const [s, k, c] of [[S0, -1, W], [S1, 1, '#cfc2ae']] as [number, number, string][]) { m.quad(e(s, pie, DF), e(s, pie, 0), e(s, Y, 0), e(s, Y, DF), c, [F.ux * k, 0, F.uz * k]); m.tri(e(s, Y, DF), e(s, Y, 0), e(s, K, R), c, [F.ux * k, 0, F.uz * k]); } });
  m.con(MAT.enfoscado, () => { for (const [a, b] of [[S0, HU[3][0]], [HU[3][0], HU[2][0]], [HU[2][1], HU[0][0]], [HU[0][1], S1]]) m.quad(e(a, pie, 0.012), e(b, pie, 0.012), e(b, G + 0.34, 0.012), e(a, G + 0.34, 0.012), '#aaa59b', [F.nx, 0, F.nz]); });
  for (const [a, b, h0, h1, puerta] of HU) {
    const y0 = puerta ? Math.max(g(a), g(b)) : G + h0, y1 = G + h1, D = -0.2;
    m.con(MAT.enfoscado, () => { for (const [s, k] of [[a, 1], [b, -1]]) m.quad(e(s, y0 - 0.1, D), e(s, y0 - 0.1, 0), e(s, y1, 0), e(s, y1, D), W, [F.ux * k, 0, F.uz * k]); m.quad(e(a, y1, D), e(b, y1, D), e(b, y1, 0), e(a, y1, 0), W, [0, -1, 0]); m.quad(e(a, y0, D), e(b, y0, D), e(b, y0, 0.03), e(a, y0, 0.03), '#b7b1a5', ARRIBA); });
    if (puerta) m.con(MAT.metal, () => { F.caja(m, a, b, y0, y1, D - 0.03, D, '#868d92'); for (const h of [0.12, 1.02]) F.caja(m, a + 0.09, b - 0.09, y0 + h, y0 + h + 0.8, D, D + 0.012, '#7a8187'); F.caja(m, b - 0.15, b - 0.11, y0 + 0.98, y0 + 1.1, D, D + 0.05, '#4b4f52'); });
    else { m.con(MAT.vidrio, () => F.plano(m, a, b, y0, y1, D, '#30353a')); m.con(MAT.metal, () => { for (let k = 1; k < 7; k++) { const s = a + ((b - a) * k) / 7; F.caja(m, s - 0.008, s + 0.008, y0, y1, -0.05, -0.034, '#4b4a47'); } for (const t of [0.33, 0.67]) { const y = y0 + (y1 - y0) * t; F.caja(m, a, b, y - 0.008, y + 0.008, -0.052, -0.032, '#4b4a47'); } }); }
  }
  m.con(MAT.enfoscado, () => F.caja(m, S0 - 0.03, S1 + 0.03, Y - 0.1, Y, 0, 0.09, '#8d5a45'));
  m.con(MAT.teja, () => { m.quad(e(S0 - 0.08, K + 0.09, R), e(S1 + 0.08, K + 0.09, R), e(S1 + 0.08, Y, 0.24), e(S0 - 0.08, Y, 0.24), '#a9806c', [F.nx, 2, F.nz]); m.quad(e(S0 - 0.08, K + 0.09, R), e(S1 + 0.08, K + 0.09, R), e(S1 + 0.08, Y, DF - 0.24), e(S0 - 0.08, Y, DF - 0.24), '#c08d74', [-F.nx, 2, -F.nz]); });
  m.con(MAT.barro, () => { for (const [k, D] of [[1, 0.24], [-1, DF - 0.24]]) m.quad(e(S0 - 0.08, Y - 0.05, D), e(S1 + 0.08, Y - 0.05, D), e(S1 + 0.08, Y, D), e(S0 - 0.08, Y, D), '#a0705a', [F.nx * k, 0, F.nz * k]); for (const s of [S0 - 0.08, S1 + 0.08]) for (const D of [0.24, DF - 0.24]) m.quad(e(s, K + 0.09, R), e(s, Y, D), e(s, Y - 0.06, D), e(s, K + 0.01, R), '#a0705a', [F.ux * (s > 20 ? 1 : -1), 0, F.uz * (s > 20 ? 1 : -1)]); });
  // Espadañita de ladrillo sobre el caballete, hueca y con tejadillo.
  { const s = S0 + 1.9, y = K - 0.12; m.con(MAT.barro, () => { bloque(m, F, s - 0.4, s - 0.2, y, y + 0.85, R - 0.2, R + 0.2, '#b5654a'); bloque(m, F, s + 0.2, s + 0.4, y, y + 0.85, R - 0.2, R + 0.2, '#b5654a'); bloque(m, F, s - 0.4, s + 0.4, y + 0.85, y + 1.02, R - 0.2, R + 0.2, '#b5654a', true); bloque(m, F, s - 0.2, s + 0.2, y, y + 0.32, R - 0.2, R + 0.2, '#ab5e45'); for (const k of [1, -1]) m.quad(e(s - 0.5, y + 1.02, R + 0.28 * k), e(s + 0.5, y + 1.02, R + 0.28 * k), e(s + 0.5, y + 1.24, R), e(s - 0.5, y + 1.24, R), '#c07a5e', [F.nx * k, 1, F.nz * k]); for (const k of [1, -1]) m.tri(e(s + 0.5 * k, y + 1.02, R - 0.28), e(s + 0.5 * k, y + 1.02, R + 0.28), e(s + 0.5 * k, y + 1.24, R), '#b5654a', [F.ux * k, 0, F.uz * k]); }); }
  { const q = ([[S0, 0], [S1, 0], [S1, DF], [S0, DF]] as P2[]).map(([s, k]) => e(s, 0, k)); q.forEach((a, i) => { const b = q[(i + 1) % 4]; segs.push([a[0], a[2], b[0], b[2]]); }); }
  // Contenedor verde, ante el tramo bajo de tapia.
  { const s = 18.4, k = 1.35, y = Math.max(g(s - 0.6, k), g(s + 0.6, k)), V = '#2f5a3b'; m.con(MAT.plastico, () => { bloque(m, F, s - 0.6, s + 0.6, y + 0.14, y + 0.95, k - 0.4, k + 0.4, V, true); bloque(m, F, s - 0.65, s + 0.65, y + 0.95, y + 1.02, k - 0.45, k + 0.45, '#274b32', true); bloque(m, F, s - 0.58, s + 0.58, y + 1.02, y + 1.12, k - 0.38, k + 0.38, '#34633f'); for (const a of [-0.45, 0.45]) for (const b of [-0.28, 0.28]) bloque(m, F, s + a - 0.04, s + a + 0.04, Math.min(g(s + a, k + b), y) - 0.02, y + 0.16, k + b - 0.07, k + b + 0.07, '#25272a'); }); choca(s - 0.6, s + 0.6, k); }
}

/** Cuerpos lisos: a, b (espalda, con el frente a la derecha), fondo, alto detrás y delante, color, cubierta. Sin huecos: ninguna foto los enseña. */
const LISOS: [P2, P2, number, number, number, string, string, number][] = [
  [[84.9, 576.1], [83.05, 572.6], 2.9, 2.5, 2.15, '#c9a78a', '#b98a72', MAT.teja], // entre el edificio de teja y el primer bloque del este
  [[61.45, 577.05], [57.5, 578.9], 2.7, 2, 1.8, '#e2dccf', '#c69079', MAT.teja], // tejadillo bajo contra la tapia blanca
  [[109.2, 633.3], [108.35, 631.75], 1.5, 2.6, 2.4, '#e4dfd4', '#d9d4c8', MAT.hormigon], // peldaño claro al sur del bloque rosado
  [[104.1, 673.1], [126.2, 662.8], 3.2, 1.55, 1.45, '#c6b9a3', '#a89a80', MAT.tierra], // cuerpo bajo y corrido de la tapia sur
];
function liso(m: Malla, suelo: Suelo, [a, b, f, h0, h1, c, t, mat]: (typeof LISOS)[number], segs: Segmento[]) {
  const P = entre(a, b), n = Math.max(1, Math.round(P.L / 5.5));
  for (let k = 0; k < n; k++) {
    const s0 = (P.L * k) / n, s1 = (P.L * (k + 1)) / n, D = 0.2, e = (s: number, y: number, d: number) => P.en(s, y, d), ys = [s0, (s0 + s1) / 2, s1].flatMap((s) => [D, f].map((d) => { const p = e(s, 0, d); return suelo(p[0], p[2]); })), lo = Math.min(...ys) - 0.35, G = Math.max(ys[1], ys[3], ys[5]), A = G + h0, B = G + h1;
    aparejo(m, P, 3, () => { P.plano(m, s0, s1, lo, B, f, c); m.quad(e(s0, lo, D), e(s1, lo, D), e(s1, A, D), e(s0, A, D), c, [-P.nx, 0, -P.nz]); });
    m.con(MAT.enfoscado, () => { for (const [s, g] of [[s0, -1], [s1, 1]]) m.quad(e(s, lo, D), e(s, lo, f), e(s, B, f), e(s, A, D), c, [P.ux * g, 0, P.uz * g]); P.caja(m, s0, s1, B - 0.02, B + 0.06, f, f + 0.1, matiz(c, 0, 0.1)); });
    m.con(mat, () => m.quad(e(s0, A + 0.06, D - 0.03), e(s1, A + 0.06, D - 0.03), e(s1, B + 0.065, f + 0.1), e(s0, B + 0.065, f + 0.1), t, ARRIBA));
    m.con(MAT.enfoscado, () => { m.quad(e(s0, A, D - 0.03), e(s1, A, D - 0.03), e(s1, A + 0.06, D - 0.03), e(s0, A + 0.06, D - 0.03), c, [-P.nx, 0, -P.nz]); for (const [s, g] of [[s0, -1], [s1, 1]]) m.quad(e(s, A - 0.01, D - 0.03), e(s, B - 0.01, f + 0.1), e(s, B + 0.065, f + 0.1), e(s, A + 0.06, D - 0.03), c, [P.ux * g, 0, P.uz * g]); });
    const q = ([[s0, D], [s1, D], [s1, f], [s0, f]] as P2[]).map(([s, d]) => e(s, 0, d)); q.forEach((u, i) => { const v = q[(i + 1) % 4]; segs.push([u[0], u[2], v[0], v[2]]); });
  }
}

/** Peirón de ladrillo del aparcamiento: basa, fuste, hornacina que mira al norte, tejadillo y cruz. La imagen no se distingue en la foto: la hornacina queda en sombra. */
function peiron(m: Malla, suelo: Suelo, segs: Segmento[]) {
  const P = new Pared(78.5, 532.09, 0.99, 0.14, 0.8), y = suelo(78.9, 532.15), e = (s: number, h: number, d: number) => P.en(s, y + h, d), caras = (s0: number, s1: number, h0: number, h1: number, d0: number, d1: number) => { for (const [d, k] of [[d1, 1], [d0, -1]]) m.quad(e(s0, h0, d), e(s1, h0, d), e(s1, h1, d), e(s0, h1, d), '#c08e68', [P.nx * k, 0, P.nz * k]); aparejo(m, new Pared(P.x, P.z, P.nx, P.nz, 0.8), 8, () => { for (const [s, k] of [[s0, -1], [s1, 1]]) m.quad(e(s, h0, d0), e(s, h0, d1), e(s, h1, d1), e(s, h1, d0), '#c08e68', [P.ux * k, 0, P.uz * k]); }); m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 8, L: P.L }; };
  m.con(MAT.piedra, () => { bloque(m, P, -0.6, 1.4, y - 0.4, y + 0.14, -1, 1, '#a39a8c'); bloque(m, P, -0.12, 0.92, y + 0.14, y + 0.26, -0.52, 0.52, '#b0a695'); });
  aparejo(m, P, 8, () => { caras(0, 0.8, 0.26, 1.72, -0.4, 0.4); caras(0, 0.16, 1.72, 2.42, -0.4, 0.4); caras(0.64, 0.8, 1.72, 2.42, -0.4, 0.4); caras(0.16, 0.64, 1.72, 2.42, -0.4, 0.12); caras(0, 0.8, 2.42, 2.58, -0.4, 0.4); });
  m.con(MAT.enfoscado, () => { m.quad(e(0.16, 1.72, 0.12), e(0.64, 1.72, 0.12), e(0.64, 1.72, 0.4), e(0.16, 1.72, 0.4), '#a8805f', ARRIBA); m.quad(e(0.16, 2.42, 0.12), e(0.64, 2.42, 0.12), e(0.64, 2.42, 0.4), e(0.16, 2.42, 0.4), '#8c6a4f', [0, -1, 0]); P.plano(m, 0.2, 0.6, y + 1.76, y + 2.38, 0.13, '#4b3d35'); P.plano(m, 0.25, 0.55, y + 0.34, y + 0.52, 0.412, '#e4e2dc'); });
  m.con(MAT.metal, () => { for (const s of [0.32, 0.48]) P.caja(m, s - 0.007, s + 0.007, y + 1.72, y + 2.42, 0.36, 0.374, '#4a423c'); for (const h of [1.95, 2.18]) P.caja(m, 0.16, 0.64, y + h - 0.007, y + h + 0.007, 0.358, 0.376, '#4a423c'); });
  m.con(MAT.piedra, () => { const o = 0.08, q: P2[] = [[-o, -0.4 - o], [0.8 + o, -0.4 - o], [0.8 + o, 0.4 + o], [-o, 0.4 + o]]; bloque(m, P, -o, 0.8 + o, y + 2.58, y + 2.65, -0.4 - o, 0.4 + o, '#c4a57c', true); for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4], n = (a[0] + b[0]) / 2 - 0.4, w = (a[1] + b[1]) / 2; m.tri(e(a[0], 2.65, a[1]), e(b[0], 2.65, b[1]), e(0.4, 2.9, 0), '#c4a57c', [P.ux * n + P.nx * w, 0.5, P.uz * n + P.nz * w]); } });
  m.con(MAT.metal, () => { bloque(m, P, 0.385, 0.415, y + 2.86, y + 3.18, -0.012, 0.012, '#5a5a58'); bloque(m, P, 0.3, 0.5, y + 3.06, y + 3.085, -0.01, 0.01, '#5a5a58', true); });
  for (const k of [-0.4, 0.4]) { const a = P.en(0, 0, k), b = P.en(0.8, 0, k); segs.push([a[0], a[2], b[0], b[2]]); }
}

export function mallaCementerio(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const segs: Segmento[] = [];
  norte(m, d, suelo, segs); for (const q of BLOQUES) nichos(m, d, suelo, q, segs); for (const q of LISOS) liso(m, suelo, q, segs); peiron(m, suelo, segs);
  // Recinto descubierto de la esquina noroeste: dos tapias y el cuerpo claro que lo cierra por el sur.
  for (const [a, b, h] of [[[57.05, 578.45], [59.15, 583.05], 1.9]] as [P2, P2, number][]) { const P = entre(a, b), g = [a, b].map((q) => suelo(...q)), y = Math.max(...g) + h; aparejo(m, P, 3, () => { for (const t of [0.13, -0.13]) m.quad(P.en(0, Math.min(...g) - 0.35, t), P.en(P.L, Math.min(...g) - 0.35, t), P.en(P.L, y, t), P.en(0, y, t), CAL, [P.nx * Math.sign(t), 0, P.nz * Math.sign(t)]); }); m.con(MAT.enfoscado, () => { m.quad(P.en(0, y, -0.13), P.en(P.L, y, -0.13), P.en(P.L, y, 0.13), P.en(0, y, 0.13), '#cbc6bb', ARRIBA); m.quad(P.en(P.L, g[1] - 0.35, -0.13), P.en(P.L, g[1] - 0.35, 0.13), P.en(P.L, y, 0.13), P.en(P.L, y, -0.13), CAL, [P.ux, 0, P.uz]); }); segs.push([...a, ...b]); }
  liso(m, suelo, [[59.95, 584.65], [55.35, 586.55], 1.75, 2.75, 2.65, '#ddd5c6', '#cdbfae', MAT.hormigon], segs);
  // Caseta exenta de teja, junto al paseo.
  { const P = new Pared(84.85, 624.55, 0.94, -0.34, 2.5), F = -3.1, e = (s: number, y: number, k: number) => P.en(s, y, k), ys = [0, 2.5].flatMap((s) => [0, F].map((k) => { const p = e(s, 0, k); return suelo(p[0], p[2]); })), lo = Math.min(...ys) - 0.35, Y = Math.max(...ys) + 2, K = Y + 0.55, c = '#ded6c7';
    aparejo(m, P, 3, () => { for (const [k, n] of [[0, 1], [F, -1]]) { m.quad(e(0, lo, k), e(2.5, lo, k), e(2.5, Y, k), e(0, Y, k), c, [P.nx * n, 0, P.nz * n]); m.tri(e(0, Y, k), e(2.5, Y, k), e(1.25, K, k), c, [P.nx * n, 0, P.nz * n]); } }); aparejo(m, new Pared(P.x, P.z, P.nx, P.nz, 3.1), 3, () => { for (const [s, n] of [[0, -1], [2.5, 1]]) m.quad(e(s, lo, F), e(s, lo, 0), e(s, Y, 0), e(s, Y, F), c, [P.ux * n, 0, P.uz * n]); });
    for (const [s, n] of [[-0.14, -1], [2.64, 1]]) { m.con(MAT.teja, () => m.quad(e(1.25, K + 0.08, F - 0.12), e(1.25, K + 0.08, 0.12), e(s, Y - 0.0, 0.12), e(s, Y - 0.0, F - 0.12), n > 0 ? '#c97a58' : '#d58560', [P.ux * n, 2, P.uz * n])); m.con(MAT.barro, () => { m.quad(e(s, Y - 0.05, F - 0.12), e(s, Y - 0.05, 0.12), e(s, Y, 0.12), e(s, Y, F - 0.12), '#b0674a', [P.ux * n, 0, P.uz * n]); for (const [k, g] of [[0.12, 1], [F - 0.12, -1]]) m.quad(e(1.25, K + 0.02, k), e(s, Y - 0.05, k), e(s, Y, k), e(1.25, K + 0.08, k), '#b0674a', [P.nx * g, 0, P.nz * g]); }); }
    const q = ([[0, 0], [2.5, 0], [2.5, F], [0, F]] as P2[]).map(([s, k]) => e(s, 0, k)); q.forEach((a, i) => { const b = q[(i + 1) % 4]; segs.push([a[0], a[2], b[0], b[2]]); }); }
  for (const [x, z, t] of TUMBAS) if (t === 't') tumulo(m, suelo, x, z, segs); else losa(m, suelo, new Pared(x - 0.39 * 0.95, z - 0.92 * 0.95, 0.39, 0.92, 1.9), '#dcd9d1', segs);
  for (const [x, z, c] of FILA) losa(m, suelo, new Pared(x, z, 0.92, -0.39, 1.9), c, segs);
  // Bordillos de los dos cuadros próximos a la entrada.
  const bordillo = (r: P2[], c: string) => { for (let k = 0; k + 1 < r.length; k++) { const P = entre(r[k], r[k + 1]), n = Math.max(1, Math.round(P.L / 1.1)); m.con(MAT.piedra, () => { for (let i = 0; i < n; i++) { const a = (P.L * i) / n, b = (P.L * (i + 1)) / n, y = (s: number) => { const q = P.en(s, 0, 0); return suelo(q[0], q[2]); }; bloque(m, P, a + 0.005, b - 0.005, Math.min(y(a), y(b)) - 0.15, Math.max(y(a), y(b)) + 0.16, -0.06, 0.06, matiz(c, azar(P.x + i), 0.1)); } }); } };
  bordillo([[72, 592.75], [73.6, 592.4], [74.85, 595.3]], '#9b8468'); bordillo([[73.8, 595.75], [71.7, 596.65]], '#9b8468'); bordillo([[79.1, 589.7], [80.7, 596.1], [83.4, 594.6]], '#a3937c');
  // Cruces y piezas blancas junto a la tapia este: asoman por encima vistas desde la carretera.
  for (const [x, z] of [[98.3, 614.6], [98.75, 615.7], [99.2, 616.8], [99.7, 617.9]]) { const P = new Pared(x, z, -0.92, 0.39, 1), y = suelo(x, z); m.con(MAT.enfoscado, () => { bloque(m, P, -0.18, 0.18, y - 0.2, y + 1.45, -0.18, 0.18, '#dedad0'); cruz(m, P, 0, 0, y + 1.45, 0.75, 0.09, '#eceae4'); }); segs.push([x - 0.15, z, x + 0.15, z]); }
  return segs;
}
