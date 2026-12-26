/** Copa de los aligustres podados de Capitán Godoy, según Street View (enero de 2025): penachos pequeños, densos y oscuros en las puntas de la poda; unos árboles más vestidos y otros casi pelados. */
import { azar } from '../datos';
import { MAT, type Malla, type V3 } from './malla';
import { tubo } from './obra';
import { bola, hojas } from './piezas';

const VERDES = ['#36442a', '#42532f', '#4f6138', '#5d6b42', '#6b5f43'];
/** Los penachos nacen en las puntas de los seis brazos de `troncoPodado` (remates.ts): mismas cuentas, mismos sitios. */
export function copaPodada(m: Malla, x: number, y: number, z: number, h: number) {
  const id = x * 13.7 + z * 5.3, r = (k: number) => azar('tp' + id.toFixed(1) + '-' + k), F = r(3) * 6.28, CR = h * 0.63, hx = x + (r(1) - 0.5) * 0.14, hz = z + (r(2) - 0.5) * 0.14, vida = 0.45 + 0.55 * r(70);
  const penacho = (c: V3, R: number, n: number, k: number) => {
    if (R > 0.19) bola(m, c[0], c[1], c[2], R * 0.34, '#34402a');
    hojas(m, n, id + k * 41, 0.068, VERDES, (a, b) => { const g = a * 6.283, v = b * 1.9 - 0.9, s = Math.sqrt(Math.max(0, 1 - v * v)), e = R * (0.5 + 0.6 * azar(a * 77 + b * 31 + k)); return { p: [c[0] + Math.cos(g) * s * e, c[1] + v * e * 0.95, c[2] + Math.sin(g) * s * e], n: [Math.cos(g) * s, v + 0.25, Math.sin(g) * s] }; });
  };
  m.con(MAT.hoja, () => { for (let k = 0; k < 6; k++) {
    const a = k * 1.047 + F + 0.4 * (r(20 + k) - 0.5), l = 0.5 + 0.2 * r(30 + k), sube = 0.55 + 0.3 * r(40 + k), q = vida * (0.7 + 0.5 * r(80 + k)), R = 0.14 + 0.18 * q;
    penacho([hx + Math.cos(a) * l * 1.02, y + CR + sube + 0.1, hz + Math.sin(a) * l * 1.02], R, Math.round(24 + 185 * q), k);
    if (q > 0.55) penacho([hx + Math.cos(a + 0.4) * l * 0.55, y + CR + sube * 0.72, hz + Math.sin(a + 0.4) * l * 0.55], R * 0.8, Math.round(95 * q), k + 9); // brotes del nudo de en medio
  }
  if (vida > 0.6) penacho([hx, y + CR + 0.72, hz], 0.3 * vida, Math.round(120 * vida), 20); }); // brotes del centro: cierran la copa en los más vestidos
}

/** Arbusto bajo y ralo: varas que se abren desde el pie y hoja menuda, más junta arriba. */
export function mataRala(m: Malla, o: V3, R: number) {
  const id = o[0] * 3.1 + o[2] * 7.7, r = (k: number) => azar('mr' + id.toFixed(1) + '-' + k), N = 19;
  const punta = (k: number, t: number): V3 => { const a = k * 2.4 + r(k), l = R * (0.35 + 0.65 * r(k + 20)) * t, h = R * (1.25 - 0.5 * r(k + 20)) * t * (1.25 - 0.25 * t); return [o[0] + Math.cos(a) * l, o[1] - 0.03 + h, o[2] + Math.sin(a) * l]; };
  m.con(MAT.hoja, () => {
    for (let k = 0; k < N; k++) tubo(m, [punta(k, 0), punta(k, 0.5), punta(k, 1)], 0.007, '#5b4d3c', 3);
    hojas(m, Math.round(900 * R), id, 0.045, VERDES, (a, b) => { const k = Math.floor(a * N * 0.999), p = punta(k, 0.35 + 0.7 * Math.sqrt(b)), e = (q: number) => (azar(a * 91 + b * 37 + q) - 0.5) * 0.26 * R; return { p: [p[0] + e(1), p[1] + e(2), p[2] + e(3)], n: [p[0] - o[0], 0.4 * R + p[1] - o[1], p[2] - o[2]] }; });
  });
}
