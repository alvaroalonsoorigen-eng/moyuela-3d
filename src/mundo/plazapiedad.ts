/** Plaza de la iglesia de Nuestra Señora de la Piedad: suelo impreso, casas de alrededor, garaje blanco, farola, banco y piezas pequeñas.
 *  Leído en dos panorámicas de Street View (enero de 2025) puestas en su sitio con las esquinas de la planta del Catastro, y en las fotos de fachada del Catastro (2015).
 *  `s` va de izquierda a derecha mirando la fachada; `Y` es cota absoluta. ESTIMADO: la cámara a 2,5 m del suelo, los fondos de los huecos, el tamaño del dibujo del suelo y el garaje, que no sale en la planta. */
import { azar } from '../datos';
import { anotaHueco } from './bordes';
import { barra, caja_, pintarForja, recercado, teja, ventanaR, type Hueco } from './carpinteria';
import { casasClemente } from './clementedetalle';
import type { Segmento } from './edificios';
import { GLIFOS, glifo } from './detalles';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { esfera, obra, type P2, Plano, tono, torno, tubo, voluta } from './obra';
import { Pared } from './pared';

type Suelo = (x: number, z: number) => number;
const ARRIBA: V3 = [0, 1, 0], HIERRO = '#26272a', CAL = '#e9e6df';

/** Una fachada: `m` se ve siempre, `d` solo de cerca, y `pie(s)` es la cota de la acera. */
export type Ctx = { P: Pared; Q: Plano; m: Malla; d: Malla; pie: (s: number) => number; vanos: [number, number, number, number][] };
export type Pieza = { s: number; h?: [number, number, number, number]; puerta?: 1; f?: (k: Ctx) => void };
export type Cara = { ids: string[]; a: P2; b: P2; extra?: 1; piezas: Pieza[] };

export const linea = (a: P2, b: P2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), p = new Pared(a[0], a[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L, L); p.nx = -p.uz; p.nz = p.ux; return p; };
export const H = (h: [number, number, number, number]): Hueco => ({ a: h[0], b: h[1], y0: h[2], y1: h[3] });
const sombra = (c: string, k: number) => matiz(c, 0.5, 0).multiplyScalar(k);

// ---------- piezas de fachada ----------
/** Mancha de revoco caído o remiendo: contorno irregular en columnas estrechas, recortado alrededor de los huecos. */
const mancha = (s: number, y: number, rx: number, ry: number, c: string, n = 0, v = 0.004, mat: number = MAT.enfoscado): Pieza => ({ s, f: ({ P, m, vanos }) => m.con(mat, () => {
  v += (n % 7) * 0.0009; const on = (t: number, k: number) => 0.5 * Math.sin(t * 5.1 + n * 1.7 + k) + 0.3 * Math.sin(t * 11.3 + n * 2.9 + k * 2) + 0.2 * Math.sin(t * 23 + n * 4.1 + k * 5), hu = vanos.filter((h) => h[1] > s - rx && h[0] < s + rx);
  const xs = [...Array.from({ length: 25 }, (_, k) => s + rx * (k / 12 - 1)), ...hu.flatMap((h) => [h[0], h[1]]).filter((x) => x > s - rx && x < s + rx)].sort((a, b) => a - b);
  const alto = (x: number, k: number) => { const u = Math.min(1, Math.abs(x - s) / rx); return y + (k ? 1 : -1) * ry * Math.sqrt(1 - u * u) * (0.8 + 0.26 * on((x - s) / rx, k * 3)); };
  for (let k = 0; k + 1 < xs.length; k++) { const a = xs[k], b = xs[k + 1]; if (b - a < 1e-4) continue; let l: [number, number, number, number][] = [[alto(a, 0), alto(b, 0), alto(a, 1), alto(b, 1)]];
    for (const h of hu) if (h[0] < (a + b) / 2 && h[1] > (a + b) / 2) l = l.flatMap(([p, q, r, t]): [number, number, number, number][] => [[p, q, Math.min(r, h[2]), Math.min(t, h[2])], [Math.max(p, h[3]), Math.max(q, h[3]), r, t]]);
    for (const [p, q, r, t] of l) if (r > p + 0.005 && t > q + 0.005) m.quad(P.en(a, p, v), P.en(b, q, v), P.en(b, t, v), P.en(a, r, v), c, [P.nx, 0, P.nz]); } }) });
export const plancha = (a: number, b: number, y0: number, y1: number, v: number, c: string, mat: number = MAT.enfoscado, detalle = false): Pieza => ({ s: (a + b) / 2, f: ({ P, m, d }) => { const M = detalle ? d : m; M.con(mat, () => P.caja(M, a, b, y0, y1, 0, v, c)); } });
export const letras = (M: Malla, P: Pared, t: string, s: number, y: number, h: number, w: number, v: number, c: string) => { const e = w / [...t].reduce((q, x) => q + (GLIFOS[x]?.[0] ?? 0.4), 0); let x = s - w / 2; M.con(MAT.plastico, () => { for (const ch of t) { for (const f of glifo(ch)) { const [a, b, q] = f.map(([p, r]) => P.en(x + p * e, y + r * h, v)); M.tri(a, b, q, c, [P.nx, 0, P.nz]); } x += (GLIFOS[ch]?.[0] ?? 0.4) * e; } }); };
/** Azulejo de portal blanco con cifras azules. */
export const numero = (s: number, y: number, n: string, w = 0.15): Pieza => ({ s, f: ({ P, d }) => { d.con(MAT.plastico, () => { P.caja(d, s - w / 2, s + w / 2, y - 0.075, y + 0.075, 0, 0.012, '#3d5a8f'); P.plano(d, s - w / 2 + 0.01, s + w / 2 - 0.01, y - 0.065, y + 0.065, 0.014, '#eeece4'); }); letras(d, P, n, s, y - 0.04, 0.08, 0.05 * n.length, 0.017, '#2c4a86'); } });
export const cajita = (s: number, y: number, w: number, h: number, v: number, c: string): Pieza => ({ s, f: ({ P, d }) => d.con(MAT.plastico, () => { P.caja(d, s - w / 2, s + w / 2, y - h / 2, y + h / 2, 0, v, c); P.caja(d, s - w / 2 + 0.03, s + w / 2 - 0.03, y + h * 0.05, y + h * 0.38, v, v + 0.006, '#6b6e70'); }) });
const bajante = (s: number, y0: number, y1: number, c: string): Pieza => ({ s, f: ({ P, m, d }) => { m.con(MAT.metal, () => tubo(m, [P.en(s, y1, 0.07), P.en(s, y0 + 0.12, 0.07), P.en(s, y0, 0.16)], 0.042, c, 8)); d.con(MAT.metal, () => { for (let y = y0 + 0.7; y < y1; y += 1.6) P.caja(d, s - 0.055, s + 0.055, y, y + 0.03, 0, 0.118, tono(c, 0.2, 0.3)); }); } });
const hilo = (l: P2[], r = 0.011, c = '#1c1b1b'): Pieza => ({ s: l.reduce((q, p) => q + p[0], 0) / l.length, f: ({ P, d }) => d.con(MAT.plastico, () => tubo(d, l.map(([s, y]) => P.en(s, y, 0.03)), r, c, 5)) });
/** Barandilla a paño: pasamanos, pletinas y barrotes; con cenefa abajo si la lleva. */
export const antepecho = (P: Pared, M: Malla, a: number, b: number, y: number, alto: number, c: string, cenefa = false, v = 0.05) => M.con(MAT.metal, () => {
  const n = Math.max(4, Math.round((b - a) / 0.115)); for (const [h, g] of [[0.03, 0.01], [alto - 0.02, 0.016], ...(cenefa ? [[0.24, 0.008]] : [])]) P.caja(M, a - 0.03, b + 0.03, y + h, y + h + g * 1.6, v - 0.014, v + 0.014, c);
  for (const s of [a - 0.03, b + 0.01]) for (const h of [0.04, alto - 0.03]) P.caja(M, s, s + 0.02, y + h, y + h + 0.02, 0, v, c);
  for (let k = 0; k <= n; k++) barra(M, P, a + ((b - a) * k) / n, y + 0.03, y + alto, v, 0.0065, c);
  if (cenefa) for (let k = 0; k < n; k++) { const s0 = a + ((b - a) * k) / n, w = (b - a) / n; for (const g of [1, -1]) tubo(M, [0, 0.25, 0.5, 0.75, 1].map((t) => P.en(s0 + w * t, y + 0.14 + g * 0.075 * Math.cos(t * 6.283), v)), 0.0045, c, 3); }
});
/** Hueco con persiana, carpintería y vierteaguas; el derrame toma el color `jamba`. */
type OpV = { jamba: string; carp?: string; per?: number; cPer?: string; prof?: number; reja?: string; alf?: string; dintel?: string; cenefa?: boolean; bar?: [number, string]; rec?: [number, string]; metal?: boolean; sem?: number };
export const ventana = (h: [number, number, number, number], o: OpV): Pieza => ({ s: (h[0] + h[1]) / 2, h, f: ({ P, m, d }) => {
  const q = H(h); if (o.rec) recercado(d, P, q, o.rec[0], o.rec[1], false, 0.02);
  ventanaR(m, d, P, q, { carp: o.carp ?? '#dedbd3', pared: o.jamba, prof: o.prof ?? 0.2, persiana: o.per ?? 0, colorPersiana: o.cPer, alfeizar: o.alf, metal: o.metal ?? true, sem: o.sem ?? 5.5 });
  if (o.dintel) d.con(MAT.piedra, () => P.caja(d, q.a - 0.12, q.b + 0.12, q.y1, q.y1 + 0.06, -0.02, 0.035, o.dintel!));
  if (o.reja) rejilla(P, d, q, 0.06, o.reja);
  if (o.bar) antepecho(P, d, q.a, q.b, q.y0, o.bar[0], o.bar[1], o.cenefa); } });
/** Reja de barrotes con travesaños; `cuadros` la hace de cuadrícula. */
export const rejilla = (P: Pared, M: Malla, h: Hueco, v: number, c: string, paso = 0.12, cuadros = false, sale = 0.05) => M.con(MAT.metal, () => {
  const a = h.a - sale, b = h.b + sale, y0 = h.y0 - sale, y1 = h.y1 + sale, n = Math.max(3, Math.round((b - a) / paso)), f = cuadros ? Math.round((y1 - y0) / 0.16) : 2;
  for (let k = 0; k <= n; k++) barra(M, P, a + ((b - a) * k) / n, y0, y1, v, 0.0072, c);
  for (let k = 0; k <= f; k++) { const y = y0 + 0.02 + ((y1 - y0 - 0.05) * k) / f; P.caja(M, a, b, y, y + 0.013, v - 0.013, v + 0.013, c); if (k % 3 === 0 || k === f) for (const s of [a, b - 0.015]) P.caja(M, s, s + 0.015, y, y + 0.015, 0, v, c); } });
/** Balcón de losa fina con barandilla de forja que vuela; `centro` añade el adorno de volutas. */
export const balcon = (P: Pared, m: Malla, d: Malla, a: number, b: number, y: number, v: number, alto: number, losa: string, centro = false) => {
  m.con(MAT.piedra, () => { P.caja(m, a - 0.03, b + 0.03, y - 0.07, y, 0, v + 0.03, losa); P.caja(m, a + 0.03, b - 0.03, y - 0.12, y - 0.07, 0, v - 0.04, losa); });
  d.con(MAT.metal, () => { for (const [h, g] of [[alto, 0.028], [0.07, 0.014]]) { P.caja(d, a, b, y + h - g, y + h, v - 0.018, v + 0.018, HIERRO); for (const s of [a, b - 0.028]) P.caja(d, s, s + 0.028, y + h - g, y + h, 0, v, HIERRO); }
    const n = Math.round((b - a) / 0.125), medio = (a + b) / 2; for (let k = 0; k <= n; k++) { const s = a + 0.014 + ((b - a - 0.028) * k) / n; if (centro && Math.abs(s - medio) < 0.2) continue; barra(d, P, s, y + 0.01, y + alto, v, k % n ? 0.007 : 0.012, HIERRO); }
    for (const s of [a + 0.014, b - 0.014]) for (let q = 0.1; q < v - 0.06; q += 0.12) barra(d, P, s, y + 0.01, y + alto, q, 0.007, HIERRO);
    if (centro) { const V = (s: number, h: number, r: number, a0: number, g: number) => tubo(d, voluta(s, h, 0.008, r, a0, g, 12).map(([p, q]) => P.en(p, y + q, v)), 0.007, HIERRO, 4); for (const e of [-1, 1]) { V(medio + e * 0.085, alto * 0.72, 0.075, e > 0 ? 3.1 : 0, e * 1.2); V(medio + e * 0.075, alto * 0.24, 0.065, e > 0 ? 3.1 : 0, -e * 1.2); tubo(d, [[0.155, 0.7], [0.12, 0.55], [0.02, 0.42], [0.11, 0.33], [0.135, 0.22]].map(([p, q]) => P.en(medio + e * p, y + alto * q, v)), 0.007, HIERRO, 4); } barra(d, P, medio, y + 0.05, y + alto, v, 0.007, HIERRO); } });
};
/** Puerta balconera de dos hojas de madera, con cristal arriba y tablero abajo. */
const balconera = (h: [number, number, number, number], jamba: string, carp: string): Pieza => ({ s: (h[0] + h[1]) / 2, h, f: ({ P, m, d }) => {
  const q = H(h), v = -0.24, M = (q.a + q.b) / 2, zo = q.y0 + (q.y1 - q.y0) * 0.27, tr = q.y0 + (q.y1 - q.y0) * 0.78; caja_(m, P, q, 0.25, jamba, '#39434a', MAT.vidrio, '#a89a88');
  d.con(MAT.madera, () => { P.caja(d, q.a, q.a + 0.06, q.y0, q.y1, v, v + 0.07, carp); P.caja(d, q.b - 0.06, q.b, q.y0, q.y1, v, v + 0.07, carp); P.caja(d, q.a, q.b, q.y1 - 0.06, q.y1, v, v + 0.07, carp); P.caja(d, q.a, q.b, tr, tr + 0.05, v, v + 0.06, carp);
    for (const [a, b] of [[q.a + 0.06, M - 0.004], [M + 0.004, q.b - 0.06]]) { P.caja(d, a, b, q.y0 + 0.02, zo, v, v + 0.03, sombra(carp, 1.18)); P.caja(d, a + 0.07, b - 0.07, q.y0 + 0.1, zo - 0.08, v + 0.03, v + 0.045, sombra(carp, 1.3)); for (const [x0, x1] of [[a, a + 0.06], [b - 0.06, b]]) P.caja(d, x0, x1, q.y0 + 0.02, tr, v, v + 0.045, carp); P.caja(d, a, b, zo, zo + 0.06, v, v + 0.045, carp); P.caja(d, a, b, (zo + tr) / 2, (zo + tr) / 2 + 0.03, v, v + 0.04, carp); } });
  d.con(MAT.tela, () => { for (const [a, b] of [[q.a + 0.13, M - 0.07], [M + 0.07, q.b - 0.13]]) P.plano(d, a, b, zo + 0.06, zo + (tr - zo) * 0.46, v + 0.008, '#cfcabd'); }); } });
/** Portón o puerta de tablas viejas. */
const tablas = (h: [number, number, number, number], jamba: string, c: string, prof: number, ancho = 0.15, sem = 1): Pieza => ({ s: (h[0] + h[1]) / 2, h, puerta: 1, f: ({ P, m, d }) => {
  const q = H(h), n = Math.max(3, Math.round((q.b - q.a) / ancho)), w = (q.b - q.a) / n; caja_(m, P, q, prof, jamba, c, MAT.madera, '#9a948a');
  d.con(MAT.madera, () => { for (let k = 0; k < n; k++) P.caja(d, q.a + k * w + 0.005, q.a + (k + 1) * w - 0.005, q.y0 + 0.02 + 0.05 * azar(sem + k), q.y1 - 0.03, -prof + 0.005, -prof + 0.03 + 0.008 * azar(sem * 3 + k), matiz(c, azar(sem * 7 + k), 0.16)); const M = (q.a + q.b) / 2; P.caja(d, M - 0.035, M + 0.035, q.y0 + 0.03, q.y1 - 0.03, -prof + 0.038, -prof + 0.055, sombra(c, 0.85)); P.caja(d, q.a, q.b, q.y1 - 0.05, q.y1, -prof + 0.005, -prof + 0.05, sombra(c, 0.7)); }); } });
/** Puerta de casa: hoja de cuarterones, lisa o con cortina de calle por delante. */
const puerta = (a: number, b: number, y1: number, jamba: string, c: string, tipo: 'cuarterones' | 'lisa' | 'cuerdas', prof = 0.24): Pieza => ({ s: (a + b) / 2, puerta: 1, h: [a, b, NaN, y1], f: ({ P, m, d, pie }) => {
  const y0 = pie((a + b) / 2) + 0.1, q: Hueco = { a, b, y0, y1 }, v = -prof, alto = y1 - y0; caja_(m, P, q, prof, jamba, c, MAT.madera, '#a49d92');
  d.con(MAT.madera, () => { P.caja(d, a, a + 0.055, y0, y1, v, v + 0.07, sombra(c, 0.85)); P.caja(d, b - 0.055, b, y0, y1, v, v + 0.07, sombra(c, 0.85)); P.caja(d, a, b, y1 - 0.055, y1, v, v + 0.07, sombra(c, 0.85)); P.caja(d, a + 0.06, b - 0.06, y0 + 0.015, y1 - 0.06, v, v + 0.035, c);
    if (tipo === 'cuarterones') for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) { const w = (b - a - 0.2) / 2, s0 = a + 0.1 + i * w + 0.02, s1 = s0 + w - 0.04, h0 = y0 + 0.1 + (j * (alto - 0.24)) / 5 + 0.02, h1 = h0 + (alto - 0.24) / 5 - 0.05; P.caja(d, s0, s1, h0, h1, v + 0.035, v + 0.042, sombra(c, 0.62)); P.caja(d, s0 + 0.025, s1 - 0.025, h0 + 0.025, h1 - 0.025, v + 0.042, v + 0.056, tono(c, azar(i * 3 + j), 0.1)); } });
  d.con(MAT.metal, () => { P.caja(d, a + 0.09, a + 0.13, y0 + alto * 0.46, y0 + alto * 0.53, v + 0.035, v + 0.05, '#a48c55'); esfera(d, P.en(a + 0.11, y0 + alto * 0.52, v + 0.075), 0.022, '#b59b60', 8); });
  // cortina de cordones: cae suelta y se enreda abajo
  if (tipo === 'cuerdas') d.con(MAT.tela, () => { P.caja(d, a, b, y1 - 0.06, y1 - 0.02, -0.06, -0.03, '#d9d5cb'); const n = Math.round((b - a) / 0.034); for (let k = 0; k < n; k++) { const s = a + 0.03 + ((b - a - 0.06) * k) / (n - 1), t = azar(k * 5 + 2), lio = 0.16 * (t - 0.5); if (azar(k * 11) < 0.08) continue; tubo(d, [[0, y1 - 0.05], [lio * 0.2, y1 - alto * 0.35], [lio * 0.9, y1 - alto * 0.68], [lio * 0.6, y0 + 0.05 + 0.1 * azar(k * 3)]].map(([o, y], i) => P.en(Math.max(a + 0.02, Math.min(b - 0.02, s + o)), y, -0.045 + 0.012 * Math.sin(k * 2 + i))), 0.009, matiz('#e4e0d6', t, 0.14), 4); } }); } });
/** Zócalo de losas irregulares con la junta clara. */
const mamposteria = (a: number, b: number, y1: number, cs: string[], junta: string, tam = 0.36): Pieza => ({ s: (a + b) / 2, f: ({ Q, m, d, pie }) => { const y0 = Math.min(pie(a + 0.05), pie(b - 0.05)) - 0.12; obra(m, d).losas(Q, a, b, y0 - Q.y, y1 - Q.y, 0.006, cs, tam, 0.012, junta); } });
/** Hilada de ladrillos de pie. */
const sardinel = (a: number, b: number, y: number, c: string, junta: string, h = 0.23): Pieza => ({ s: (a + b) / 2, f: ({ P, m, d }) => { m.con(MAT.enfoscado, () => P.caja(m, a, b, y, y + h, 0, 0.006, junta)); const n = Math.round((b - a) / 0.066), w = (b - a) / n; d.con(MAT.barro, () => { for (let k = 0; k < n; k++) P.plano(d, a + k * w + 0.006, a + (k + 1) * w - 0.006, y + 0.008, y + h - 0.008, 0.011, matiz(c, azar(k * 3 + y), 0.16)); }); } });

// ---------- las casas ----------
const ROSA = '#c59080', GRIS_R = '#7f7a71', AZULADO = '#8b90a0', PIEDRAS = ['#c9b79c', '#bba687', '#d3c4aa', '#b7a08a', '#c4ab8d', '#ad9b86', '#cdbba6'];
const vano = (a: number, b: number, y0: number, y1: number): [number, number, number, number] => [a, b, y0, y1];
/** Postigos o contraventanas de madera tras una reja de cuadrícula. */
const enrejada = (h: [number, number, number, number], c: string, verde: boolean): Pieza => ({ s: (h[0] + h[1]) / 2, h, f: ({ P, m, d }) => { const q = H(h), M = (q.a + q.b) / 2, me = q.y0 + (q.y1 - q.y0) * 0.55; caja_(m, P, q, 0.22, '#d3b79b', '#262a2b', MAT.vidrio, '#cbb196');
  d.con(MAT.madera, () => { for (const [a, b] of [[q.a, M - 0.004], [M + 0.004, q.b]]) { P.caja(d, a, b, q.y0, verde ? me : q.y1, -0.2, -0.17, c); for (const [y0, y1] of verde ? [[q.y0 + 0.07, me - 0.07]] : [[q.y0 + 0.07, q.y0 + (q.y1 - q.y0) * 0.46], [q.y0 + (q.y1 - q.y0) * 0.54, q.y1 - 0.07]]) P.caja(d, a + 0.06, b - 0.06, y0, y1, -0.17, -0.155, sombra(c, 1.2)); } });
  if (verde) d.con(MAT.metal, () => { for (let k = 1; k < 5; k++) P.caja(d, q.a, q.b, me + ((q.y1 - me) * k) / 5, me + ((q.y1 - me) * k) / 5 + 0.03, -0.16, -0.15, '#3c5a4a'); });
  rejilla(P, d, q, verde ? 0.09 : 0.04, verde ? '#4a4c4a' : HIERRO, verde ? 0.14 : 0.13, verde, verde ? 0.07 : 0.03); } });

const CASAS: Cara[] = [
  // Barrio Verde 46: ladrillo rosado
  { ids: ['4553805XL7545D_part5'], a: [115.5, 8.3], b: [121.3, 13], piezas: [
    mamposteria(0, 5.49, 4.64, PIEDRAS, '#d9cdbb'), mamposteria(6.33, 7.46, 4.6, PIEDRAS, '#d9cdbb'), sardinel(0, 7.46, 6.5, '#c08672', '#d8c4b6'), sardinel(0, 7.46, 9.18, '#c08672', '#d8c4b6', 0.2),
    ventana(vano(2.24, 3.34, 4.68, 6.2), { jamba: ROSA, per: 0.99, cPer: '#e8e5de', reja: '#d9d6ce', alf: '#d8cfc0', dintel: '#e3ddd0' }),
    puerta(5.5, 6.32, 6.22, ROSA, '#a3602c', 'cuarterones', 0.2), plancha(5.38, 6.44, 6.22, 6.29, 0.05, '#e3ddd0', MAT.piedra),
    ventana(vano(1.53, 2.74, 6.93, 9), { jamba: ROSA, per: 0.99, cPer: '#efede8', dintel: '#e3ddd0', bar: [1.02, '#4b4c50'], cenefa: true }), plancha(1.34, 2.93, 6.79, 6.92, 0.13, '#b3654a', MAT.barro),
    ventana(vano(5.52, 6.58, 6.95, 8.92), { jamba: ROSA, per: 0.99, cPer: '#efede8', dintel: '#e3ddd0', bar: [1.02, '#4b4c50'], cenefa: true }), plancha(5.36, 6.75, 6.81, 6.94, 0.13, '#b3654a', MAT.barro),
    ventana(vano(1.77, 2.44, 10.09, 10.62), { jamba: ROSA, carp: '#7a3b30', dintel: '#e3ddd0', metal: false, sem: 9 }), ventana(vano(5.61, 6.24, 10.05, 10.58), { jamba: ROSA, carp: '#7a3b30', dintel: '#e3ddd0', metal: false, sem: 9 }),
    numero(5.95, 6.66, '46', 0.16), numero(5.95, 6.46, '27', 0.16), cajita(6.52, 5.55, 0.13, 0.22, 0.03, '#a3a5a4') ] },
  // Barrio Verde 44: revoco tostado con recercados y zócalo de garbancillo gris
  { ids: ['4553806XL7545D_part3'], a: [121.3, 13], b: [125.9, 16.7], piezas: [
    ventana(vano(1.56, 2.29, 9.98, 10.68), { jamba: '#ddd6ca', carp: '#e8e6df', rec: [0.22, GRIS_R], sem: 2 }),
    ventana(vano(1.22, 2.53, 6.88, 8.56), { jamba: '#e2ddd2', carp: '#7b5038', per: 0.93, cPer: '#b17f5f', rec: [0.24, GRIS_R], bar: [0.98, HIERRO], metal: false }),
    puerta(1.26, 2.06, 6, '#e2ddd2', '#4b3428', 'cuarterones'), { s: 1.66, f: ({ P, d, pie }) => { recercado(d, P, { a: 1.26, b: 2.06, y0: pie(1.6), y1: 6 }, 0.26, GRIS_R, true, 0.02); } },
    ventana(vano(3.04, 4.38, 4.72, 6.22), { jamba: GRIS_R, carp: '#6d4631', per: 0.9, cPer: '#8a5a3e', rec: [0.13, GRIS_R], reja: HIERRO, metal: false }),
    numero(1.66, 6.4, '44'), plancha(0.3, 0.6, 5.66, 5.86, 0.02, '#b23a35', MAT.plastico, true), bajante(0.12, 4.0, 11.2, '#a5a8aa'), cajita(5.72, 7.85, 0.22, 0.4, 0.1, '#b9b8b2') ] },
  // Barrio Verde 42: revoco crema con el arco de ladrillo pintado de granate
  { ids: ['4553807XL7545D_part1'], a: [125.9, 16.7], b: [128.9, 19.1], piezas: [
    puerta(1.18, 1.94, 5.96, '#e4cfa8', '#6a4a2e', 'lisa'), { s: 1.56, f: ({ P, m, d }) => { const G = '#7c3738', n = 26, S = 1.56, Y = 6.12, e = (t: number, r: number, v: number) => P.en(S + Math.cos(t) * r, Y + Math.sin(t) * r, v); m.con(MAT.barro, () => { for (let k = 0; k < n; k++) { const a = 0.12 + (2.9 * k) / n, b = a + 2.9 / n - 0.02, c = matiz(G, azar(k * 3), 0.14), v = 0.05 + 0.02 * (k % 2); m.quad(e(a, 0.72, v), e(b, 0.72, v), e(b, 1.02, v), e(a, 1.02, v), c, [P.nx, 0, P.nz]); d.quad(e(a, 1.02, 0), e(b, 1.02, 0), e(b, 1.02, v), e(a, 1.02, v), c, ARRIBA); d.quad(e(a, 0.72, 0), e(b, 0.72, 0), e(b, 0.72, v), e(a, 0.72, v), c, [0, -1, 0]); for (const t of [a, b]) d.quad(e(t, 0.72, 0), e(t, 1.02, 0), e(t, 1.02, v), e(t, 0.72, v), c, P.en(Math.sin(t), 0, 0)); } }); } },
    ventana(vano(1.75, 2.72, 7.82, 9.06), { jamba: '#e4cfa8', per: 0.94, cPer: '#2e2826', carp: '#4a3a32', alf: '#d9c6a4' }), ventana(vano(0.95, 3.15, 10.55, 11.6), { jamba: '#e4cfa8', carp: '#8f8c86', per: 0.99, cPer: '#8a807c' }),
    numero(1.56, 6.6, '42'), cajita(0.55, 4.5, 0.34, 0.42, 0.02, '#d8d5cd'), mancha(3.3, 7.6, 0.35, 0.5, '#b0705a', 3), mancha(0.4, 7.1, 0.3, 0.35, '#b0705a', 8) ] },
  // Casona de la plaza (Apaolaza esquina): dos balcones, tres rejas y zócalo de cemento
  { ids: ['4552401XL7545D_part3'], a: [112.4, 27], b: [105.5, 33.3], piezas: [
    balconera(vano(2.08, 3.32, 5.66, 7.77), '#d8b594', '#7a5334'), balconera(vano(5.01, 6.23, 5.66, 7.75), '#d8b594', '#7a5334'),
    { s: 2.6, f: ({ P, m, d }) => balcon(P, m, d, 1.71, 3.5, 5.66, 0.36, 1.0, '#a08a76') }, { s: 5.6, f: ({ P, m, d }) => balcon(P, m, d, 4.5, 6.67, 5.66, 0.42, 1.0, '#a08a76', true) },
    enrejada(vano(1.95, 3.05, 4.08, 5.13), '#5b3b2b', false), enrejada(vano(3.74, 4.58, 4.36, 5.4), '#8b4a30', true), enrejada(vano(5.14, 6.0, 4.06, 5.08), '#8b4a30', true),
    mancha(2.5, 4.78, 0.9, 0.6, '#dcc4ac', 1), mancha(5.55, 4.76, 0.8, 0.58, '#d8bda4', 4), mancha(4.15, 4.9, 0.72, 0.8, '#d0ac90', 9), mancha(1.8, 7.2, 0.5, 1.0, '#cfa88c', 12), mancha(3.75, 7.2, 0.5, 0.9, '#cba287', 17), mancha(4.7, 7.5, 0.45, 0.8, '#d2ad92', 21), mancha(6.6, 7.35, 0.6, 0.9, '#cfa88c', 25), mancha(8.3, 6.6, 0.95, 1.5, '#c69d86', 31), mancha(8.55, 5.1, 0.7, 0.55, '#bd9179', 37), mancha(1.0, 9.3, 0.7, 0.8, '#cfa78b', 41), mancha(7.4, 9.0, 1.1, 0.6, '#bf9983', 45), mancha(7.32, 4.62, 0.72, 0.36, '#a59f96', 51, 0.007, MAT.hormigon),
    ...[[2.4, 2.9], [5.54, 5.98]].map(([a, b]): Pieza => ({ s: (a + b) / 2, h: vano(a, b, 9.62, 10.14), f: ({ P, m }) => caja_(m, P, H(vano(a, b, 9.62, 10.14)), 0.12, '#b98a6a', '#c39474', MAT.enfoscado) })),
    // cornisa de yeso en tres molduras, bajo el alero
    ...[[10.24, 10.32, 0.05], [10.32, 10.42, 0.12], [10.42, 10.56, 0.2]].map(([a, b, v]) => plancha(0, 9.34, a, b, v, '#c6a18b', MAT.enfoscado)),
    bajante(0.86, 3.12, 10.5, '#3b2c28'), { s: 0.55, f: ({ P, d }) => d.con(MAT.metal, () => { P.caja(d, 0.5, 0.56, 9.86, 9.98, 0, 0.14, HIERRO); P.caja(d, 0.36, 0.7, 9.76, 10.02, 0.14, 0.24, HIERRO); P.plano(d, 0.39, 0.67, 9.79, 9.99, 0.245, '#dcdccf'); }) },
    hilo([[1.0, 8.12], [2.4, 8.08], [4.2, 8.05], [6.2, 8.02], [7.9, 7.99], [9.3, 7.98]], 0.014), hilo([[0.62, 8.1], [0.6, 7.2], [0.66, 6.3], [0.6, 5.5]]), plancha(0.45, 0.6, 5.36, 5.6, 0.08, '#8f8b84', MAT.plastico, true), plancha(0.5, 0.66, 8.06, 8.24, 0.09, '#d7d4cb', MAT.plastico, true) ] },
  // Muro blanco de la casona hacia Barrio Verde: una ventana de lamas y la franja de cemento de la esquina
  { ids: ['4552401XL7545D_part1'], a: [121.3, 17.6], b: [112.4, 27], piezas: [
    { s: 10.46, h: vano(9.78, 11.13, 7.82, 8.94), f: ({ P, m, d }) => { const q = H(vano(9.78, 11.13, 7.82, 8.94)); caja_(m, P, q, 0.18, '#cfcac2', '#2b2523', MAT.madera, '#a08e7c'); d.con(MAT.madera, () => { for (let k = 0; k < 10; k++) { const y = 7.85 + k * 0.107; d.quad(P.en(9.8, y, -0.12), P.en(10.86, y, -0.12), P.en(10.86, y + 0.085, -0.16), P.en(9.8, y + 0.085, -0.16), tono('#4a332a', azar(k), 0.1), [P.nx, 0.4, P.nz]); } P.caja(d, 10.86, 10.9, 7.82, 8.94, -0.16, -0.1, '#5b4034'); }); rejilla(P, d, { a: 10.9, b: 11.13, y0: 7.82, y1: 8.94 }, -0.03, '#3a3836', 0.11, true, 0); d.con(MAT.enfoscado, () => { P.caja(d, 9.7, 11.21, 7.74, 7.82, 0, 0.03, '#9c8a78'); }); } },
    plancha(12.36, 12.95, 2.95, 9.5, 0.014, '#97918a', MAT.hormigon), { s: 9.8, f: ({ P, m, pie }) => m.con(MAT.hormigon, () => { for (let k = 0; k < 9; k++) { const a = 7.57 + k * 0.532, b = a + 0.532, y = Math.min(pie(a), pie(b)) - 0.1, h = (s: number) => 3.98 + (12.36 - s) * 0.012 + 0.05 * azar(k + s); m.quad(P.en(a, y, 0.01), P.en(b, y, 0.01), P.en(b, h(b), 0.01), P.en(a, h(a), 0.01), '#7d7469', [P.nx, 0, P.nz]); } }) },
    hilo([[7.7, 6.52], [8.8, 6.5], [10, 6.46], [11.2, 6.42], [12.4, 6.4], [12.75, 6.42], [12.75, 7.4]]) ] },
  // Apaolaza 11: casa blanca con zócalo azulado, repartida en tres piezas del Catastro
  { ids: ['4452605XL7545C_part1', '4452605XL7545C_part10', '4452605XL7545C_part5'], a: [97.4, 32.1], b: [93, 27], piezas: [
    puerta(0.38, 1.66, 4.86, AZULADO, '#6a5a4c', 'cuerdas'), numero(1.02, 5.0, '11', 0.17), tablas(vano(3.58, 5.84, NaN, 5.22), AZULADO, '#4a372e', 0.34, 0.2, 3), { s: 4.4, f: ({ P, m, pie }) => m.con(MAT.madera, () => P.caja(m, 4.08, 4.14, pie(4.4) + 0.1, 5.22, -0.34, 0.004, '#4a372e')) }, { s: 3.72, f: ({ P, d }) => d.con(MAT.metal, () => { P.caja(d, 3.63, 3.83, 4.2, 4.33, -0.3, -0.24, '#a8322d'); P.caja(d, 3.66, 3.8, 4.28, 4.295, -0.24, -0.235, '#2a1513'); }) },
    cajita(2.18, 4.5, 0.27, 0.3, 0.03, '#9a8a72'), hilo([[2.18, 4.66], [2.18, 5.24], [1.3, 5.28], [0.5, 5.3]], 0.012, '#d9d7d2'),
    ventana(vano(1.22, 2.23, 5.84, 7.96), { jamba: '#dcdad6', carp: '#7c8f78', per: 0.99, cPer: '#7f9a78' }),
    // barandilla gris de adorno, a paño
    { s: 1.73, f: ({ P, d }) => { const G = '#8f9698', y = 5.86; d.con(MAT.metal, () => { for (const h of [0.02, 0.88]) P.caja(d, 1.2, 2.25, y + h, y + h + 0.022, 0.02, 0.045, G); for (const s of [1.2, 2.23]) P.caja(d, s, s + 0.02, y, y + 0.9, 0, 0.045, G); for (let k = 0; k < 6; k++) { const s = 1.31 + k * 0.168; barra(d, P, s, y, y + 0.9, 0.033, 0.006, G); for (const [h, g] of [[0.68, 1], [0.24, -1]]) for (const e of [-1, 1]) tubo(d, voluta(s + e * 0.04, y + h, 0.006, 0.038, e > 0 ? 3.1 : 0, e * g * 1.1, 9).map(([p, q]) => P.en(p, q, 0.033)), 0.005, G, 3); tubo(d, Array.from({ length: 11 }, (_, i) => P.en(s + 0.04 * Math.sin(i * 0.628), y + 0.46 + 0.09 * Math.cos(i * 0.628), 0.033)), 0.005, G, 3); } }); } },
    ventana(vano(5.27, 5.88, 6.66, 7.6), { jamba: '#dcdad6', carp: '#7d6656', per: 0.99, cPer: '#b79a86', dintel: '#b9a48e' }),
    ventana(vano(1.92, 2.36, 9.78, 10.3), { jamba: '#cfccc6', carp: '#7a5b42', metal: false, sem: 7 }), ventana(vano(4.77, 5.15, 9.62, 10.14), { jamba: '#cfccc6', carp: '#7a5b42', metal: false, sem: 7 }),
    // cordones de cal que marcan los pisos
    ...[[5.72, 5.66], [9.36, 9.16]].map(([a, b]): Pieza => ({ s: 2.9, f: ({ P, m }) => m.con(MAT.enfoscado, () => { for (let k = 0; k < 8; k++) { const y = a + ((b - a) * k) / 8, z = a + ((b - a) * (k + 1)) / 8, s = k * 0.842, t = s + 0.842; m.quad(P.en(s, y - 0.035, 0.028), P.en(t, z - 0.035, 0.028), P.en(t, z + 0.02, 0.022), P.en(s, y + 0.02, 0.022), '#e3e0da', [P.nx, 0.2, P.nz]); m.quad(P.en(s, y + 0.02, 0.022), P.en(t, z + 0.02, 0.022), P.en(t, z + 0.045, 0), P.en(s, y + 0.045, 0), '#eeece7', ARRIBA); m.quad(P.en(s, y - 0.06, 0), P.en(t, z - 0.06, 0), P.en(t, z - 0.035, 0.028), P.en(s, y - 0.035, 0.028), '#bdbab4', [0, -1, 0]); } }) })),
    { s: 3.05, f: ({ P, d }) => { d.con(MAT.plastico, () => { P.caja(d, 2.87, 3.23, 5.88, 6.1, 0, 0.014, '#efeeea'); P.plano(d, 2.9, 2.96, 6.0, 6.07, 0.016, '#2f4a3c'); }); letras(d, P, 'CALLE', 3.08, 6.01, 0.05, 0.2, 0.017, '#2b3f6b'); letras(d, P, 'APAOLAZA', 3.05, 5.92, 0.05, 0.3, 0.017, '#2b3f6b'); } },
    cajita(0.18, 6.5, 0.17, 0.26, 0.08, '#dcdad4'), hilo([[0.18, 9.3], [0.14, 7.6], [0.18, 6.64]]), hilo([[0.18, 6.36], [0.1, 6.0], [0.35, 5.8], [1.1, 5.78]]) ] },
  // Apaolaza 13: bajo encalado sobre arcos de ladrillo, planta alta con el revoco perdido
  { ids: ['4452604XL7545C_part1'], a: [93, 27], b: [89.8, 23.5], piezas: [
    ventana(vano(0.68, 1.52, 3.3, 4.52), { jamba: '#dcd6ca', carp: '#5b4636', per: 0.5, cPer: '#a08b72', reja: '#6e6d69', metal: false }), puerta(2.58, 3.3, 4.54, '#e4dfd4', '#5a4a3c', 'cuarterones', 0.34), numero(2.94, 4.78, '13'),
    ventana(vano(2.1, 3.04, 5.84, 7.94), { jamba: '#d9d0c1', carp: '#6b4630', per: 0.5, cPer: '#c9b299', bar: [0.94, '#3f3b38'], metal: false }), ventana(vano(1.82, 2.1, 8.72, 9.14), { jamba: '#8f745c', carp: '#3a2f28', metal: false }),
    mancha(0.8, 7.5, 0.7, 1.4, '#d9ccb8', 2), mancha(1.7, 6.5, 0.5, 0.7, '#c6b196', 6), mancha(3.7, 6.3, 0.6, 0.8, '#d2c5b0', 11), mancha(0.45, 6.25, 0.45, 0.45, '#a8927b', 14), mancha(3.6, 8.6, 0.8, 0.45, '#b99a7c', 19), mancha(2.0, 4.1, 0.3, 0.75, '#c3b6a4', 22), mancha(2.0, 3.05, 0.55, 0.3, '#b0a494', 27), arcoLadrillo(2.94, 4.6, 0.62, 0.36) ] },
  // Apaolaza 15
  { ids: ['4452603XL7545C_part2'], a: [89.8, 23.5], b: [86.9, 20.4], piezas: [
    puerta(0.09, 0.88, 4.58, '#e2ddd2', '#4d4a40', 'cuarterones', 0.34), numero(0.5, 4.8, '15'), ventana(vano(2.15, 3.17, 3.38, 4.6), { jamba: '#dcd6ca', carp: '#3f5a5c', per: 0.6, cPer: '#5b7f86', reja: '#4d6c70' }),
    ventana(vano(0.26, 1.02, 5.9, 7.68), { jamba: '#a8403f', carp: '#5b6a45', per: 0.95, cPer: '#8a9a63', bar: [0.94, '#3f3b38'] }), ventana(vano(2.86, 3.16, 6.8, 7.62), { jamba: '#a8403f', carp: '#7c3634', per: 0.95, cPer: '#8b4a45' }), ventana(vano(1.68, 2.02, 8.8, 9.16), { jamba: '#b98f68', carp: '#a87b52', per: 0.98, cPer: '#b3865d' }),
    mancha(-0.02, 6.95, 0.24, 0.5, '#9a5b3f', 5, 0.005, MAT.barro), mancha(1.6, 6.6, 0.45, 0.6, '#cdb796', 8), mancha(2.4, 8.2, 0.7, 0.4, '#bd9f7c', 13),
    { s: 2.7, f: ({ P, d }) => d.con(MAT.metal, () => { tubo(d, [P.en(2.7, 5.6, 0.05), P.en(2.68, 8.0, 0.05)], 0.02, '#3b3330', 6); for (const y of [7.55, 8.0]) tubo(d, [P.en(2.68, y, 0.05), P.en(2.5, y + 0.12, 0.6)], 0.014, '#5a4038', 5); }) } ] },
  // Apaolaza 7: a la casa de ladrillo claro le faltaban el pavés, el aire y la maceta
  { ids: ['4452606XL7545C_part1'], a: [107.8, 42.3], b: [97.4, 32.1], extra: 1, piezas: [
    ...[[5.18, 5.62], [8.6, 9.04]].map(([a, b]): Pieza => ({ s: (a + b) / 2, f: ({ P, m, d, pie }) => { const y0 = pie(a) + 0.25, y1 = pie(a) + 2.65, n = 2, f = 10; m.con(MAT.enfoscado, () => P.caja(m, a, b, y0, y1, 0, 0.012, '#8d8a80')); d.con(MAT.vidrio, () => { for (let i = 0; i < n; i++) for (let j = 0; j < f; j++) { const w = (b - a) / n, h = (y1 - y0) / f; P.caja(d, a + i * w + 0.012, a + (i + 1) * w - 0.012, y0 + j * h + 0.012, y0 + (j + 1) * h - 0.012, 0.01, 0.02, tono('#4a585c', azar(i * 5 + j), 0.2)); } }); } })),
    { s: 10.95, f: ({ P, m, d, pie }) => { const y = pie(10.95) + 5.95; m.con(MAT.plastico, () => P.caja(m, 10.52, 11.4, y, y + 0.62, 0.08, 0.4, '#dfddd6')); d.con(MAT.plastico, () => { for (let k = 0; k < 9; k++) { const r = 0.06 + k * 0.022; tubo(d, Array.from({ length: 17 }, (_, i) => P.en(10.84 + Math.cos(i * 0.3927) * r, y + 0.31 + Math.sin(i * 0.3927) * r, 0.406)), 0.004, '#8c8c88', 3); } P.caja(d, 9.4, 10.55, y - 0.12, y - 0.05, 0, 0.06, '#e3e1da'); }); d.con(MAT.metal, () => { for (const s of [10.62, 11.3]) P.caja(d, s - 0.02, s + 0.02, y - 0.05, y, 0, 0.42, '#b9b8b2'); }); } },
    { s: 9.3, f: ({ P, m, d, pie }) => { const c = P.en(9.3, pie(9.3), 0.3); m.con(MAT.barro, () => torno(m, c, [[0.1, 0], [0.16, 0.24], [0.18, 0.24], [0.18, 0.29], [0.14, 0.29], [0.13, 0.2]], 14, '#a8583c')); d.con(MAT.hoja, () => { for (let k = 0; k < 46; k++) { const t = azar(k * 3) * 6.283, l = 0.22 + 0.2 * azar(k * 7), h = 0.2 + 0.34 * azar(k * 5), w = 0.022, q = (r: number, y: number, o: number): V3 => [c[0] + Math.cos(t) * r - Math.sin(t) * o, c[1] + y, c[2] + Math.sin(t) * r + Math.cos(t) * o]; d.quad(q(0.03, 0.27, -w * 0.5), q(0.03, 0.27, w * 0.5), q(l * 0.6, 0.27 + h, w), q(l * 0.6, 0.27 + h, -w), tono('#55753a', azar(k), 0.25), ARRIBA); d.tri(q(l * 0.6, 0.27 + h, -w), q(l * 0.6, 0.27 + h, w), q(l, 0.27 + h * 0.8, 0), tono('#5f8242', azar(k), 0.25), ARRIBA); } }); } } ] },
];
/** Arco de ladrillo que se adivina bajo la cal. */
function arcoLadrillo(s: number, y: number, r: number, g: number): Pieza { return { s, f: ({ P, d }) => d.con(MAT.enfoscado, () => { const n = Math.round((r * 2.3) / 0.07); for (let k = 0; k < n; k++) { const a = 0.42 + (2.3 * k) / n, b = a + 2.3 / n - 0.03, e = (t: number, q: number, v: number) => P.en(s + Math.cos(t) * q, y - r * 0.55 + Math.sin(t) * q, v), c = matiz('#e0dacd', azar(k * 3 + s), 0.05); d.quad(e(a, r, 0.007), e(b, r, 0.007), e(b, r + g, 0.007), e(a, r + g, 0.007), c, [P.nx, 0, P.nz]); } }) }; }

/** Lo llama edificios.ts en cada pared: abre los huecos y dibuja las piezas que caen en ella. Devuelve true si la fachada ya no necesita la ficha. */
export function casaPiedad(id: string, W: Pared, m: Malla, d: Malla, cortes: Hueco[], g: (s: number) => number): boolean {
  let hecha = false; const LISTA = [...CASAS, ...casasClemente()]; if (!LISTA.some((c) => c.ids.includes(id))) return false;
  for (const c of LISTA) {
    if (!c.ids.includes(id)) continue; const P = linea(c.a, c.b), s = (x: number, z: number) => (x - P.x) * P.ux + (z - P.z) * P.uz, v = (x: number, z: number) => (x - P.x) * P.nx + (z - P.z) * P.nz, fin = W.en(W.L, 0, 0);
    if (Math.abs(v(W.x, W.z)) > 0.35 || Math.abs(v(fin[0], fin[2])) > 0.35 || W.nx * P.nx + W.nz * P.nz < 0.95) continue;
    // La pared del edificio corre de derecha a izquierda: s1 es su principio visto desde la calle.
    const s1 = s(W.x, W.z), s0 = s(fin[0], fin[2]); if (s1 - s0 < 0.5) continue;
    const pie = (q: number) => g(Math.max(0.05, Math.min(W.L - 0.05, s1 - q))), y = pie((s0 + s1) / 2), k: Ctx = { P, Q: new Plano(c.a, c.b, y), m, d, pie, vanos: c.piezas.flatMap((p) => (p.h && !Number.isNaN(p.h[2]) ? [p.h] : [])) }; pintarForja(HIERRO);
    // Las tres piezas de la casa blanca no son del todo rectas: cada una dibuja lo suyo pegado a su propia pared.
    const corre = v(W.en(W.L / 2, 0, 0)[0], W.en(W.L / 2, 0, 0)[2]); if (Math.abs(corre) > 0.01) { P.x += P.nx * corre; P.z += P.nz * corre; k.Q = new Plano([P.x, P.z], [c.b[0] + P.nx * corre, c.b[1] + P.nz * corre], y); }
    for (const p of c.piezas) {
      if (p.h) { const [a, b, h0, h1] = p.h, y0 = Number.isNaN(h0) ? pie((a + b) / 2) + 0.1 : h0; if (b > s0 && a < s1) { cortes.push({ a: Math.max(0, s1 - b), b: Math.min(W.L, s1 - a), y0, y1: h1 }); if (Number.isNaN(h0)) p.h[2] = y0; anotaHueco(W, s1 - (a + b) / 2, b - a, y0, h1, !!p.puerta); } }
      if (p.f && p.s >= s0 && p.s < s1) p.f(k);
    }
    if (!c.extra) hecha = true;
  }
  return hecha;
}

// ---------- suelo de la plaza ----------
const EJE = -0.7203; // rumbo de la fachada de la iglesia en planta
export const MEDIO: P2 = [108.7, 20.4], OCHO: P2[] = [[95.8, 23.6], [104.2, 15.95], [111.1, 9.8], [115.6, 13.5], [119.2, 17], [112.6, 25.0], [104.7, 32.9], [101.0, 28.95]];
const PIE_IGLESIA: P2 = [109.6, 7.75], ESQUINA: P2 = [94.0, 21.3];
type Firme = (r: P2[], sobre: number, mat: number, c: string, C?: number) => void;
type Cinta = (l: P2[], w: number, sobre: number, mat: number, c: string, paso?: number, v?: number) => void;
export function sueloPiedad(m: Malla, suelo: Suelo, firme: Firme, cinta: Cinta, choca: (x: number, z: number, r: number) => void) {
  const T = 0.19;
  m.giro = EJE; firme(OCHO, T, MAT.cola, '#c9a08c', 1.6);
  // Franja roja de ladrillo impreso entre la plaza y el muro, y el parche rosa liso ante la portada.
  firme([ESQUINA, OCHO[0], OCHO[1], OCHO[2], PIE_IGLESIA], T, MAT.impreso, '#b98775', 1.6); m.giro = 0;
  const F = (s: number, t: number): P2 => [77.4 + 0.752 * s + 0.66 * t, 3.9 - 0.66 * s + 0.752 * t];
  firme([F(6.4, 24.6), F(9.9, 24.5), F(9.9, 26.05), F(6.9, 25.9)], T + 0.005, MAT.hormigon, '#c4958a', 1);
  // Aceras de las casas: hormigón claro con su bordillo gris.
  const acera = (b: P2[], w: P2[]) => { firme([...b, ...[...w].reverse()], 0.225, MAT.hormigon, '#b3a797', 1.4); cinta(b, 0.13, 0.232, MAT.piedra, '#a39a8d', 0.9, 0.1); };
  acera([[104.95, 32.95], [111.75, 26.1], [112.8, 25.2], [119.35, 17.2], [120.9, 16.9]], [[105.5, 33.3], [112.3, 27.05], [112.45, 26.95], [121.1, 17.8], [121.35, 17.65]]);
  // Bandas de losas grises: ocho radios y el contorno, con la junta entre losas.
  const losa = (a: P2, b: P2, w: number, h: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.62)), u: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], e = (s: number, o: number, y: number): V3 => { const x = a[0] + u[0] * s - u[1] * o, z = a[1] + u[1] * s + u[0] * o; return [x, suelo(x, z) + y, z]; };
    cinta([a, b], w, h, MAT.hormigon, '#5f5e60', 0.8, 0); for (let k = 0; k < n; k++) { const s0 = (l * k) / n + 0.007, s1 = (l * (k + 1)) / n - 0.007, c = matiz('#8d8c8f', azar(k * 3 + a[0] * 7 + b[1]), 0.12), o = w / 2 - 0.007; m.con(MAT.hormigon, () => m.quad(e(s0, -o, h + 0.0035), e(s1, -o, h + 0.0035), e(s1, o, h + 0.0035), e(s0, o, h + 0.0035), c, ARRIBA)); } };
  OCHO.forEach((p, k) => { losa(MEDIO, p, 0.36, 0.2 + (k % 2) * 0.0012); });
  const vuelta = [...OCHO, OCHO[0]]; for (let k = 0; k + 1 < vuelta.length; k++) losa(vuelta[k], vuelta[k + 1], 0.36, 0.2025 + (k % 2) * 0.0012); losa(OCHO[2], PIE_IGLESIA, 0.3, 0.2025); losa(ESQUINA, OCHO[0], 0.3, 0.2025);
  const chapa = (x: number, z: number, a: number, b: number, c: string, n: number) => m.con(MAT.metal, () => { const co = Math.cos(EJE), si = Math.sin(EJE), e = (p: number, q: number, h: number): V3 => { const X = x + p * co - q * si, Z = z + p * si + q * co; return [X, suelo(X, Z) + h, Z]; }, y = 0.203; m.quad(e(-a, -b, y), e(a, -b, y), e(a, b, y), e(-a, b, y), '#2b2725', ARRIBA); for (let k = 0; k < n; k++) { const p = -a + 0.02 + ((2 * a - 0.04) * k) / n, w = ((2 * a - 0.04) / n) * 0.62; m.quad(e(p, -b + 0.02, y + 0.003), e(p + w, -b + 0.02, y + 0.003), e(p + w, b - 0.02, y + 0.003), e(p, b - 0.02, y + 0.003), c, ARRIBA); } });
  chapa(...F(19.0, 24.3), 0.17, 0.13, '#6b625c', 7); chapa(113.3, 8.0, 0.36, 0.14, '#77716b', 14);
  // Tapas redondas de la calle y de Apaolaza, con su dibujo.
  for (const [x, z] of [[112.24, 9.3], [97.3, 28.25]]) { const y = suelo(x, z) + 0.203, e = (t: number, r: number, h = 0): V3 => [x + Math.cos(t) * r, y + h, z + Math.sin(t) * r]; m.con(MAT.metal, () => { for (let k = 0; k < 28; k++) { const a = (k / 28) * 6.28319, b = ((k + 1) / 28) * 6.28319; m.quad(e(a, 0.37), e(b, 0.37), e(b, 0.32), e(a, 0.32), '#8b857d', ARRIBA); m.tri(e(a, 0.32), e(b, 0.32), [x, y, z], '#4a4644', ARRIBA); for (const r of [0.08, 0.16, 0.24]) if (k % 2) m.quad(e(a, r, 0.004), e(b, r, 0.004), e(b, r + 0.045, 0.004), e(a, r + 0.045, 0.004), '#6c6662', ARRIBA); } }); }

  // ---------- al pie de la iglesia ----------
  const S = new Plano(F(0, 23.95), F(25, 23.95), 0), pie = (s: number, v: number) => { const q = S.en(s, 0, v); return suelo(q[0], q[2]) + T; };
  // Banco de piedra: una losa sobre dos apoyos en trapecio, arrimado al muro.
  { const a = 14.35, b = 16.75, y = Math.max(pie(a, 0.4), pie(b, 0.4)); S.con(m, 43, () => { S.caja(m, a, b, y + 0.38, y + 0.5, 0.14, 0.66, '#d3c4ad', 0.018); for (const s of [a + 0.55, b - 0.55]) { const g = pie(s, 0.4) - 0.08, q = (o: number, h: number, v: number) => S.en(s + o, h, v), w0 = 0.21, w1 = 0.15, h = y + 0.38; for (const v of [0.2, 0.6]) m.quad(q(-w0, g, v), q(w0, g, v), q(w1, h, v), q(-w1, h, v), '#c9b89f', v > 0.4 ? S.n : S.dir(0, 0, -1)); for (const e of [-1, 1]) m.quad(q(w0 * e, g, 0.2), q(w0 * e, g, 0.6), q(w1 * e, h, 0.6), q(w1 * e, h, 0.2), '#bfae95', S.dir(e, 0.1, 0)); } }); for (const s of [a + 0.3, (a + b) / 2, b - 0.3]) { const q = S.en(s, 0, 0.4); choca(q[0], q[2], 0.26); } }
  const O = obra(m, m);
  // Farola fernandina de fundición, como la de la otra punta.
  { const s = 18.9, v = 1.15, y = pie(s, v), c = S.en(s, y, v); m.con(MAT.metal, () => torno(m, c, [[0.2, -0.3], [0.2, 0.04], [0.165, 0.09], [0.15, 0.16], [0.125, 0.55], [0.15, 0.6], [0.11, 0.68], [0.095, 1.02], [0.125, 1.06], [0.125, 1.12], [0.07, 1.2], [0.055, 2.9], [0.08, 2.94], [0.08, 2.99], [0.045, 3.04], [0.04, 3.2], [0.09, 3.25], [0.03, 3.3]], 14, HIERRO)); O.farol([c[0], y + 3.36, c[2]], S.u, S.n, 1.12); choca(c[0], c[2], 0.17); }
  // Papelera basculante de chapa sobre dos patas.
  { const s = 20.7, v = 0.55, y = pie(s, v), c = S.en(s, y, v); m.con(MAT.metal, () => { torno(m, c, [[0.13, 0.36], [0.165, 0.38], [0.18, 0.84], [0.195, 0.85], [0.195, 0.89], [0.16, 0.89], [0.15, 0.46]], 14, '#4c5058'); for (const e of [-1, 1]) { tubo(m, [S.en(s + e * 0.17, y - 0.02, v + 0.1), S.en(s + e * 0.205, y + 0.12, v), S.en(s + e * 0.215, y + 0.86, v)], 0.017, HIERRO, 6); tubo(m, [S.en(s + e * 0.205, y + 0.62, v), S.en(s + e * 0.17, y + 0.62, v)], 0.013, HIERRO, 5); } tubo(m, [S.en(s - 0.205, y + 0.13, v), S.en(s + 0.205, y + 0.13, v)], 0.013, HIERRO, 5); }); choca(c[0], c[2], 0.2); }
  // Cruz de hierro clavada en el muro.
  { const s = 16.2, y = pie(16, 0.2) + 3.7, v = 0.05; m.con(MAT.metal, () => { S.caja(m, s - 0.02, s + 0.02, y - 0.36, y + 0.3, 0.02, v, '#2d2624', 0.004); S.caja(m, s - 0.24, s + 0.24, y + 0.03, y + 0.07, 0.02, v, '#2d2624', 0.004); for (const [p, q] of [[-0.24, 0.05], [0.24, 0.05], [0, 0.3], [0, -0.36]]) esfera(m, S.en(s + p, y + q, 0.04), 0.026, '#2d2624', 8); }); }
}

/** Garaje blanco pegado a la casona: tapia encalada, puerta de chapa con su vado y tejadillo a un agua. No sale en la planta del Catastro. */
export function garajePiedad(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const A: P2 = [121.3, 17.6], B: P2 = [116.1, 23.1], C: P2 = [119.9, 25.9], D: P2 = [123.1, 20.4], P = linea(A, B), Q = linea(D, A), g = (s: number, W = P) => { const q = W.en(s, 0, 0.3); return suelo(q[0], q[2]) + 0.2; }, h = 6.38, hi = 7.2, a = 4.1, b = 7.0, y0 = g(5.5), y1 = 5.85, seg: Segmento[] = [[...A, ...B], [...D, ...A]];
  const muro = (W: Pared, s0: number, s1: number, z0: number, z1: number, t0: number, t1: number, c: string) => { m.marco = { ox: W.x, oz: W.z, ux: W.ux, uz: W.uz, tipo: 3, L: W.L, g: g(W.L / 2, W) }; m.quad(W.en(s0, z0, 0), W.en(s1, z1, 0), W.en(s1, t1, 0), W.en(s0, t0, 0), c, [W.nx, 0, W.nz]); m.marco = null; };
  muro(P, 0, a, 2.8, 2.8, h, h, CAL); muro(P, b, P.L, 2.8, 2.8, h, h, CAL); muro(P, a, b, y1, y1, h, h, CAL); muro(P, a, b, 2.8, 2.8, y0, y0, '#a79c8c'); muro(Q, 0, Q.L, 2.8, 2.8, hi, h, CAL);
  const k: Ctx = { P, Q: new Plano(A, B, y0), m, d, pie: g, vanos: [[a, b, y0 - 0.2, y1]] };
  mancha(0.95, g(1) + 0.4, 1.0, 0.75, '#b99a80', 6).f!(k); mancha(3.45, g(3.4) + 0.2, 0.7, 0.45, '#c4b6a4', 10).f!(k); mancha(2.6, g(2.6) + 0.12, 1.4, 0.34, '#bdae9b', 15).f!(k);
  // Puerta: chapa plegada en crema, postigo a la derecha, tres rejillas redondas y el disco de vado.
  { const h_: Hueco = { a, b, y0, y1 }, v = -0.34, CR = '#d8d2bf'; caja_(m, P, h_, 0.35, '#dcd7cc', CR, MAT.metal, '#a9a294'); const n = 25, w = (b - a - 0.12) / n;
    d.con(MAT.metal, () => { for (let i = 0; i < n; i++) P.caja(d, a + 0.06 + i * w + 0.008, a + 0.06 + (i + 1) * w - 0.008, y0 + 0.05, y1 - 0.09, v, v + 0.016, tono(CR, azar(i), 0.04)); for (const [s, t] of [[a, a + 0.06], [b - 0.06, b]]) P.caja(d, s, t, y0, y1, v, v + 0.05, '#a89a7c'); P.caja(d, a, b, y1 - 0.09, y1, v, v + 0.05, '#a89a7c');
      const p0 = b - 0.95, p1 = b - 0.22, q1 = y1 - 0.45; for (const [s0, s1, h0, h1] of [[p0, p0 + 0.022, y0 + 0.08, q1], [p1 - 0.022, p1, y0 + 0.08, q1], [p0, p1, q1 - 0.022, q1]]) P.caja(d, s0, s1, h0, h1, v + 0.016, v + 0.026, '#a39b85'); });
    const redondo = (s: number, y: number, r: number, e: number, c: string, z: number) => { for (let i = 0; i < 20; i++) { const t = (i / 20) * 6.28319, u = ((i + 1) / 20) * 6.28319; d.tri(P.en(s, y, z), P.en(s + Math.cos(t) * r * e, y + Math.sin(t) * r, z), P.en(s + Math.cos(u) * r * e, y + Math.sin(u) * r, z), c, [P.nx, 0, P.nz]); } };
    d.con(MAT.plastico, () => { redondo(a + 1.45, y0 + 1.42, 0.085, 1.25, '#2c2927', v + 0.024); redondo(b - 0.62, y0 + 0.98, 0.085, 1, '#2c2927', v + 0.03); P.caja(d, a + 1.36, a + 1.5, y0 + 0.38, y0 + 0.42, v + 0.016, v + 0.024, '#2c2927');
      const s = a + 1.46, y = y1 - 0.42; P.caja(d, s - 0.15, s + 0.15, y - 0.25, y + 0.17, v + 0.016, v + 0.022, '#e6c531'); redondo(s, y + 0.02, 0.13, 1, '#b8322c', v + 0.024); redondo(s, y + 0.02, 0.098, 1, '#2d4f93', v + 0.026); const t = (p: number, q: number): V3 => P.en(s + (p - q) * 0.707, y + 0.02 + (p + q) * 0.707, v + 0.028); d.quad(t(-0.013, -0.1), t(0.013, -0.1), t(0.013, 0.1), t(-0.013, 0.1), '#b8322c', [P.nx, 0, P.nz]); }); }
  // Cubierta: teja vieja en los dos tercios de fuera y chapa junto al muro blanco.
  { const F = (s: number, q: number): V3 => { const f = s / P.L, x0 = A[0] + (B[0] - A[0]) * f, z0 = A[1] + (B[1] - A[1]) * f, x1 = D[0] + (C[0] - D[0]) * f, z1 = D[1] + (C[1] - D[1]) * f, e = -0.09 + q * 1.09; return [x0 + (x1 - x0) * e, h + 0.06 + (hi - h) * e, z0 + (z1 - z0) * e]; }, X = P.L * 0.56;
    m.con(MAT.barro, () => m.quad(F(-0.1, 0), F(X, 0), F(X, 1), F(-0.1, 1), '#9d7f68', ARRIBA)); m.con(MAT.metal, () => { m.quad(F(X, 0), F(P.L, 0), F(P.L, 1), F(X, 1), '#8f9296', ARRIBA); }); m.con(MAT.enfoscado, () => { const y = 0.07; const e = (s: number, q: number, u: number): V3 => { const p = F(s, q); return [p[0], p[1] - u, p[2]]; }; m.quad(e(-0.1, 0, 0), e(P.L, 0, 0), e(P.L, 0, y), e(-0.1, 0, y), '#8d7c6b', [P.nx, 0, P.nz]); m.quad(e(-0.1, 0, y), e(P.L, 0, y), e(P.L, 0.09, y), e(-0.1, 0.09, y), '#9c8d7c', [0, -1, 0]); m.quad(e(-0.1, 0, 0), e(-0.1, 1, 0), e(-0.1, 1, y), e(-0.1, 0, y), '#8d7c6b', [Q.nx, 0, Q.nz]); });
    d.con(MAT.metal, () => { for (let i = 0; i < 16; i++) { const s = X + ((P.L - X) * (i + 0.5)) / 16; tubo(d, [F(s, 0), F(s, 1)], 0.018, '#9ea1a4', 4); } const up = (p: V3, u: number): V3 => [p[0], p[1] + u, p[2]]; d.quad(up(F(X + 0.6, 0.93), 0.02), up(F(P.L, 0.93), 0.02), up(F(P.L, 1), 0.16), up(F(X + 0.6, 1), 0.16), '#9b3a32', [P.nx, 0.5, P.nz]); });
    d.con(MAT.barro, () => { const n = Math.round(X / 0.23), f = 7; for (let i = 0; i < n; i++) for (let j = 0; j < f; j++) { const s = ((i + 0.5) * X) / n + 0.02 * (azar(i * 7 + j) - 0.5), p = F(s, j / f - 0.01), q = F(s, (j + 1) / f + 0.03); p[1] += 0.03; q[1] += 0.015; teja(d, p, q, 0.092, tono(['#b28d70', '#9a7760', '#c09c7e', '#85705f'][Math.floor(azar(i * 5 + j * 3) * 4)], azar(i + j * 9), 0.15), 5, j === 0); } }); }
  return seg;
}
