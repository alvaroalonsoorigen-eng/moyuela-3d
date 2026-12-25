/** Parcelas sin casa del repaso de diciembre de 2026: suelos, huertos, setos y la boca de bodega de Malta.
 *  Contornos de la foto aérea del IGN y del Catastro; la boca de cueva y el jardín, de las fotos del Catastro de 2015 (versiones/lecturas-26.md). */
import { ShapeUtils, Vector2 } from 'three';
import { azar } from '../datos';
import { faldonCerrado } from './bordes';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { hojas } from './piezas';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
const ARRIBA: V3 = [0, 1, 0], CEMENTO = '#b9b2a6', CLARO = '#c9c3b8';

/** Suelos de obra: también quitan las matas de encima (Matas.tsx). */
export const SUELOS: { p: number[]; c: string; mat: number; sobre: number; bordillo?: boolean; junta?: number }[] = [
  // Terraza de 4451105, entre la nave y la cochera
  { p: [19.8, 193.9, 22, 195.7, 20.6, 199.3, 24.2, 201, 25.9, 197.9, 27.5, 194.3, 25.2, 193.1, 20.2, 190.6], c: CLARO, mat: MAT.hormigon, sobre: 0.14, junta: 2 },
  // Patio de 4451107
  { p: [7.5, 209.2, 10.2, 210.1, 15.8, 212.6, 13.1, 215.8, 6.3, 213.6], c: CEMENTO, mat: MAT.hormigon, sobre: 0.13 },
  // Patio de 4353712
  { p: [11.9, 46.1, 15.3, 44.1, 18.6, 41.5, 23.8, 46.5, 17.9, 53, 14.6, 49.3], c: CEMENTO, mat: MAT.hormigon, sobre: 0.13, junta: 3 },
  // Patio de 4652904: la mitad de la nave blanca
  { p: [242.6, 59.4, 247.9, 58.4, 248.6, 65.8, 243.9, 67.6], c: CEMENTO, mat: MAT.hormigon, sobre: 0.13 },
  // Patio de 4550319
  { p: [98.2, 201.7, 102.5, 205.2, 98, 212.4, 94.2, 208.9], c: CLARO, mat: MAT.hormigon, sobre: 0.13 },
  // Patio de 4248702: la banda de cemento junto a la calle
  { p: [-14, 268.9, -11.8, 269.2, -12.2, 275.3, -14.5, 275], c: CEMENTO, mat: MAT.hormigon, sobre: 0.13 },
  // Explanada de hormigón de 0015052, hecha entre los vuelos de 2018 y 2021
  { p: [-77, 17.4, -55, 39.6, -55.8, 41.2, -70, 40.2, -76.3, 34.2, -83.6, 28.2], c: CLARO, mat: MAT.hormigon, sobre: 0.24, bordillo: true, junta: 5 },
  // Isleta de cemento de Las Liebres (4552501), con su franja de plantas
  { p: [185, 11.5, 181.8, 8.3, 179, 5, 177.1, 2.3, 176.6, 0.6, 177.1, -1.1, 178.4, -1.4, 180, -1.1, 183.7, 1.6, 189.3, 5.8, 191.3, 7.6], c: CLARO, mat: MAT.hormigon, sobre: 0.3, bordillo: true, junta: 3 },
  // Cementerio: andador central y paso ante los bloques del oeste
  { p: [78.2, 589, 79.9, 588.4, 90.6, 613.2, 99.4, 634.4, 109.6, 654.2, 108, 655, 97.8, 635.2, 89, 614], c: '#cfc7b9', mat: MAT.hormigon, sobre: 0.12 },
  // Huerto de 4353701: tierra labrada
  { p: [-73, -13.5, -61.5, -19.8, -54.6, -13.2, -64.8, 0, -73.8, -4], c: '#8f7555', mat: MAT.enfoscado, sobre: 0.17 },
  // Jardín de 2100149: césped a los dos lados del camino de losas
  { p: [-237.4, 46, -228.8, 38.9, -225.9, 41, -233.7, 48.6], c: '#5c6838', mat: MAT.hierba, sobre: 0.12 },
  { p: [-224.6, 41.9, -220.2, 44.9, -225.6, 53, -231.9, 49.6], c: '#5c6838', mat: MAT.hierba, sobre: 0.12 },
  { p: [-233.5, 48.7, -225.7, 41.1, -224.7, 41.8, -232.1, 49.5], c: '#b5a68c', mat: MAT.losa, sobre: 0.13 },
  // Losa de hormigón al este de la nave 2200082
  { p: [-357.4, 5.6, -352.8, 3.2, -349.6, 8.8, -353.6, 11.4], c: CLARO, mat: MAT.hormigon, sobre: 0.13 },
];

const pares = (l: number[]) => Array.from({ length: l.length / 2 }, (_, k): P2 => [l[k * 2], l[k * 2 + 1]]);
const corta = (q: P2[], eje: 0 | 1, v: number, mayor: boolean): P2[] => { const o: P2[] = [], f = (p: P2) => (mayor ? p[eje] - v : v - p[eje]); q.forEach((p, k) => { const n = q[(k + 1) % q.length], a = f(p), b = f(n); if (a >= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } }); return o; };

/** Suelo de contorno cerrado que sigue el terreno, en paños de `C` metros; con junta, cada paño lleva su tono. */
function firme(m: Malla, suelo: Suelo, r: P2[], sobre: number, mat: number, c: string, recto: boolean, junta = 0) {
  faldonCerrado(m, r, suelo, sobre, c, mat, recto);
  const C = junta || 2;
  m.con(mat, () => { for (const t of ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), [])) { const T = t.map((k) => r[k]), xs = T.map((p) => p[0]), zs = T.map((p) => p[1]);
    for (let i = Math.floor(Math.min(...xs) / C); i * C < Math.max(...xs); i++) { const q0 = corta(corta(T, 0, i * C, true), 0, (i + 1) * C, false); if (q0.length < 3) continue;
      for (let j = Math.floor(Math.min(...zs) / C); j * C < Math.max(...zs); j++) { const q = corta(corta(q0, 1, j * C, true), 1, (j + 1) * C, false), tono = matiz(c, junta ? azar(i * 7 + j * 31) : 0.5, 0.05);
        for (let k = 1; k + 1 < q.length; k++) m.tri(...([q[0], q[k], q[k + 1]].map(([x, z]): V3 => [x, suelo(x, z) + sobre, z]) as [V3, V3, V3]), tono, ARRIBA); } } } });
}

/** Seto o hilera de hortaliza: hojas a lo largo de una línea, desde el suelo. */
function seto(m: Malla, suelo: Suelo, a: P2, b: P2, ancho: number, alto: number, n: number, tonos: string[], tam: number) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
  m.con(MAT.hoja, () => hojas(m, Math.round(L * n), a[0] * 7 + a[1], tam, tonos, (p, q) => {
    const g = q * Math.PI, o = Math.cos(g) * ancho * 0.5, x = a[0] + ux * L * p - uz * o, z = a[1] + uz * L * p + ux * o, h = Math.pow(Math.sin(g), 0.4) * alto * (0.85 + 0.25 * azar(Math.floor(p * L * 2) + a[0]));
    return { p: [x, suelo(x, z) + 0.12 + h * (0.35 + 0.65 * azar(p * 91 + q * 17)), z], n: [-uz * Math.cos(g), 0.5 + Math.sin(g), ux * Math.cos(g)] };
  }));
}

/** Roca de la bodega de Malta (0015088): sale de la boca encalada y se hunde en la ladera. */
function roca(m: Malla, suelo: Suelo) {
  // Contorno del Catastro: ancho de la boca (u) y fondo (v).
  const A: P2 = [-15.55, 218.6], B: P2 = [-11.85, 220.75], F: P2 = [4.4, -7.9], N = 8, K = 12;
  const y0 = Math.max(suelo(...A), suelo(...B)) + 2.75;
  const p = (i: number, j: number): V3 => { const u = i / N, v = j / K, x = A[0] + (B[0] - A[0]) * u + F[0] * v, z = A[1] + (B[1] - A[1]) * u + F[1] * v, s = suelo(x, z), r = (azar(i * 3.1 + j * 7.7) - 0.5) * 0.45;
    return [x, j === K ? s - 0.1 : s + Math.max(0.05, (y0 - s) * (1 - Math.pow(v, 1.7)) + r), z]; };
  const tono = (k: number, a: string) => matiz(a, azar(k), 0.14);
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) m.con(j < 2 ? MAT.piedra : MAT.tierra, () => m.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), tono(i * 13 + j, j < 2 ? '#c39a6c' : '#b39a74'), ARRIBA));
  // Costados y frente de roca hasta el suelo.
  m.con(MAT.piedra, () => {
    // Estratos de arenisca: cinco tongadas con salientes desiguales.
    const F5 = 5, CAPAS = ['#b98a5e', '#c79a6a', '#a97a50', '#c9a577', '#b58c60'];
    const e = (q: V3, t: number, n: V3): V3 => { const s = suelo(q[0], q[2]) - 0.4, d = t === 0 || t === F5 ? 0 : (azar(Math.round(q[0] * 9) + t * 5.3 + Math.round(q[2] * 9)) - 0.25) * 0.34; return [q[0] + n[0] * d, s + ((q[1] - s) * t) / F5, q[2] + n[2] * d]; };
    const lado = (a: V3, b: V3, n: V3, k: number) => { for (let h = 0; h < F5; h++) m.quad(e(a, h, n), e(b, h, n), e(b, h + 1, n), e(a, h + 1, n), tono(k + h * 5, CAPAS[h]), n); };
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
    for (let j = 0; j < K; j++) { lado(p(0, j), p(0, j + 1), [-u[0], 0, -u[1]], j); lado(p(N, j), p(N, j + 1), [u[0], 0, u[1]], j + 40); }
    for (let i = 0; i < N; i++) lado(p(i, 0), p(i + 1, 0), [-u[1], 0, u[0]], i + 80);
  });
  // Pasto seco de la coronación.
  m.con(MAT.hoja, () => hojas(m, 260, 88, 0.3, ['#a8955f', '#9b8a58', '#b8a66e', '#7f7a4a'], (a, b) => { const q = p(Math.floor(a * N), 1 + Math.floor(b * (K - 3))); return { p: [q[0] + azar(a * 99) * 0.4, q[1] + 0.03, q[2] - azar(b * 77) * 0.5], n: [0.2, 1, 0.1] }; }));
}

export function parcelas26(suelo: Suelo, m: Malla) {
  for (const s of SUELOS) firme(m, suelo, pares(s.p), s.sobre, s.mat, s.c, !!s.bordillo, s.junta);
  // Huerto de 4353701: surcos y siete hileras en la dirección que se ve en el vuelo de 2021
  const VERDE = ['#3f5a26', '#4b672e', '#365020', '#566f34'];
  for (let k = 0; k < 7; k++) seto(m, suelo, [-60.6 + k * 0.95, -18.2 + k * 0.95], [-69.6 + k * 0.95, -7.4 + k * 0.95], 0.55, 0.45, 26, VERDE, 0.2);
  // Plantas de la isleta de Las Liebres
  seto(m, suelo, [178.3, 1.2], [183.2, 7.6], 0.8, 0.55, 26, ['#46582a', '#536433', '#3b4d26'], 0.2);
  // Setos del jardín de 2100149
  const SETO = ['#3f5c2c', '#4d6d34', '#5a7a3c', '#36502a'];
  seto(m, suelo, [-237.8, 45.6], [-229.2, 38.3], 1.1, 1.7, 90, SETO, 0.2);
  seto(m, suelo, [-219.4, 45.4], [-225, 53.4], 1.1, 1.7, 90, SETO, 0.2);
  roca(m, suelo);
}
