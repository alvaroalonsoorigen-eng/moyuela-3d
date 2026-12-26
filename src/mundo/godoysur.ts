/** Calle Capitán Godoy, del n.º 24 hacia el sureste: pares 22 a 12, impares 15 a 5, medianera del n.º 38 de Ferial y arquillos de la isleta.
 *  Leído en once panorámicas de Street View (enero de 2025) situadas con las esquinas del Catastro y enderezadas en metros.
 *  `s` va de izquierda a derecha mirando la fachada; las alturas, desde la acera al pie de cada casa.
 *  ESTIMADO: fondos y vuelos, lo que tapan los árboles (ventana baja derecha del 18, puerta del 11, ventana baja del costado del 5) y las alturas de los impares, donde dos vistas difieren hasta un 8 %.
 *  El linde real del 5 con el 7 va 1,6 m más al norte que el del Catastro: aquí se conserva la planta y los huecos se reparten en proporción. */
import { mataRala } from './godoyverde';
import { hojas } from './piezas';
import { Color } from 'three';
import { azar } from '../datos';
import type { Hueco } from './carpinteria';
import { abanico, aire, balc, caja, casaGodoy, chapa, hilo, libres, lienzo, losas, mazo, placa, plaquetas, portal, pta, pz, rombos, roto, sardinel, tubería, vana, type Casa, type Cuatro, type Pz } from './godoydetalle';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { CORRO, PALMERA } from './remates';
import { CEPAS, YUCAS, juntoABanco, ruido } from './isleta';
import { tubo, type P2 } from './obra';
import type { Pared } from './pared';
import { antepecho, letras, rejilla as reja } from './plazapiedad';

const ALU = '#e4e3df', HIERRO = '#26272a', PARDA = '#745646';
/** Paño de otro color sobre la fachada, abierto en los huecos. */
const pano = (a: number, b: number, y0: number, y1: number, c: string, v = 0.012, tipo = 3): Pz => pz((a + b) / 2, ({ P, m, vanos }, y) => lienzo(P, m, tipo, { a, b, y0: y + y0, y1: y + y1 }, v, c, vanos as Cuatro[]));
/** Cerco pintado: jambas y dintel de ancho `w`, con antepecho si `ab`. */
const cerco = (h: Cuatro, w: number, c: string, ab = true, v = 0.024): Pz[] => { const [a, b, y0, y1] = h, s = ab ? y0 - w : y0; return [placa(a - w, a, s, y1 + w, v, c), placa(b, b + w, s, y1 + w, v, c), placa(a, b, y1, y1 + w, v, c), ...(ab ? [placa(a, b, s, y0, v, c)] : [])]; };
/** Dintel con orejeras cortas, como los del n.º 5. */
const orejas = (a: number, b: number, y1: number, cae = 0.5): Pz[] => [placa(a - 0.34, b + 0.34, y1, y1 + 0.24, 0.02, '#cfcbc3'), placa(a - 0.34, a - 0.1, y1 - cae, y1, 0.02, '#cfcbc3'), placa(b + 0.1, b + 0.34, y1 - cae, y1, 0.02, '#cfcbc3')];
/** Balcón de losa con barandilla clara de barrotes. */
const claro = (a: number, b: number, h: number, v: number): Pz => pz((a + b) / 2, ({ P, m, d }, y) => { m.con(MAT.hormigon, () => P.caja(m, a - 0.03, b + 0.03, y + h - 0.13, y + h, 0, v + 0.04, '#b9b6ae')); antepecho(P, d, a, b, y + h, 1.05, '#d2cdc2', false, v); d.con(MAT.metal, () => { for (const s of [a, b - 0.02]) for (let q = 0.12; q < v; q += 0.13) P.caja(d, s, s + 0.014, y + h, y + h + 1.03, q, q + 0.014, '#d2cdc2'); }); });
const baranda = (alto: number, c = HIERRO) => (P: Pared, d: Malla, q: Hueco) => antepecho(P, d, q.a, q.b, q.y0, alto, c, false, 0.04);
const barrotes = (c: string, paso = 0.12, cuadros = false) => (P: Pared, d: Malla, q: Hueco) => reja(P, d, q, 0.05, c, paso, cuadros, 0.0);
/** Tubos cruzados delante de una ventana. */
const tubos = (hs: number[]) => (P: Pared, d: Malla, q: Hueco) => d.con(MAT.metal, () => { for (const h of hs) P.caja(d, q.a, q.b, q.y0 + h, q.y0 + h + 0.024, -0.02, 0.01, HIERRO); });
/** Número en azulejo blanco. */
const num = (s: number, h: number, t: string, sale = 0): Pz => pz(s, ({ P, d }, y) => { d.con(MAT.plastico, () => P.caja(d, s - 0.08, s + 0.08, y + h - 0.08, y + h + 0.08, 0, sale + 0.012, '#e9e7df')); letras(d, P, t, s, y + h - 0.045, 0.09, 0.06 * t.length, sale + 0.0145, '#2c2f38'); });
/** Palomilla de hierro del tendido viejo. */
const palomilla = (s: number, h: number, g: number): Pz => pz(s, ({ P, d }, y) => d.con(MAT.metal, () => { tubo(d, [P.en(s, y + h, 0.03), P.en(s, y + h + 0.8, 0.03)], 0.02, '#4a3f38', 5); for (const q of [0.15, 0.68]) tubo(d, [P.en(s, y + h + q, 0.03), P.en(s + g * 0.18, y + h + q + 0.04, 0.6)], 0.016, '#4a3f38', 5); }));
/** Juntas del aplacado: hiladas de 0,3 m con piezas desiguales. */
const juntas = (a: number, b: number, y0: number, y1: number, c: string): Pz => pz((a + b) / 2, ({ P, d, vanos }, y) => d.con(MAT.enfoscado, () => { const V = vanos as Cuatro[], r = (s0: number, s1: number, h0: number, h1: number) => { for (const z of libres(s0, s1, h0, h1, V)) P.plano(d, z.a, z.b, z.y0, z.y1, 0.006, c); };
  for (let h = y0, k = 0; h < y1; h += 0.3, k++) { r(a, b, y + h, y + h + 0.008); for (let s = a + 0.12 + 0.3 * azar(k * 7 + a), i = 0; s < b - 0.02; i++) { r(s, s + 0.008, y + h, y + Math.min(y1, h + 0.3)); s += 0.26 + 0.34 * azar(k * 13 + i); } } }));
/** Zócalo verde de casetones pintados del n.º 5. */
const casetones = (a: number, b: number): Pz[] => [pano(a, b, -0.25, 1.45, '#7f9a8d', 0.016), pz((a + b) / 2, ({ P, m, vanos }, y) => m.con(MAT.enfoscado, () => { const V = vanos as Cuatro[], q = (s0: number, s1: number, h0: number, h1: number) => { for (const z of libres(s0, s1, y + h0, y + h1, V)) P.plano(m, z.a, z.b, z.y0, z.y1, 0.026, '#a7bab0'); };
  q(a, b, 1.36, 1.45); q(a, b, 0.58, 0.66); const n = Math.max(1, Math.round((b - a) / 1.15)); for (let k = 0; k <= n; k++) { const s = a + 0.05 + ((b - a - 0.1) * k) / n; q(s - 0.05, s + 0.05, 0.62, 1.4); } }))];
/** Remiendo de cemento de borde superior irregular. */
const remiendo = (l: P2[]): Pz => pz(l[l.length - 1][0] / 2, ({ P, m }, y) => m.con(MAT.hormigon, () => { for (let k = 0; k + 1 < l.length; k++) { const [a, h] = l[k], [b, i] = l[k + 1], n = 4, e = (t: number) => h + (i - h) * t + (t > 0 && t < 1 ? 0.12 * (azar(k * 5 + t * 9 + a) - 0.5) : 0); for (let q = 0; q < n; q++) { const u = q / n, v = (q + 1) / n, s = (t: number) => a + (b - a) * t; m.quad(P.en(s(u), y - 0.3, 0.016), P.en(s(v), y - 0.3, 0.016), P.en(s(v), y + e(v), 0.016), P.en(s(u), y + e(u), 0.016), '#b9b4aa', [P.nx, 0, P.nz]); } } }));
/** Cabezas de viga cortadas. */
const vigas = (l: P2[]): Pz[] => l.map(([s, h], k) => pz(s, ({ P, m }, y) => m.con(MAT.madera, () => { const r = 0.075 + 0.035 * azar(s + k); P.caja(m, s - r, s + r, y + h - r, y + h + r, 0, 0.16, '#7d6552'); })));
const muro = (a: number, b: number, h: number, cs: string[]) => losas(a, b, h, cs, '#8b867c', 0.34);

const GRIS = '#99968e', LILA = '#aeb1ba', CELESTE = '#c0d7e2', PARDO = '#93796a', PIED = ['#a5a092', '#b1ab9b', '#98948a', '#bdb5a2', '#8f9190'], PIED7 = ['#c2ac84', '#b39a70', '#d0bd98', '#a8926c', '#bfa57a'], OLIVA = '#86835d', MARCO7 = '#bfaf92', LADR = '#a48570';
let CASAS: Casa[] | null = null;
const casas = (): Casa[] => (CASAS ??= [
  // 22: balcón corrido, tendedero de hierro, hornacina y zócalo pardo
  { ids: ['4552821XL7545B_part1'], a: [105.3, 88.4], b: [110.3, 94.8], p: [
    pano(0, 8.12, -0.3, 1.0, PARDO, 0.02), pano(0, 0.2, 1.0, 8.35, PARDO, 0.02), pano(0, 8.12, 8.12, 8.5, PARDO, 0.016),
    ...cerco([1.55, 3.1, 0.92, 2.42], 0.2, PARDO, false), vana([1.55, 3.1, 0.92, 2.42], { jamba: '#ece6d8', carp: '#6b5a4c', per: 0.99, cPer: '#8a7362', alf: '#d8d1c3', prof: 0.16 }, barrotes('#6d6f70', 0.13)),
    ...cerco([4.94, 6.65, 0.06, 2.5], 0.26, PARDO, false), chapa([4.94, 6.65, 0.06, 2.5], '#989a86', '#e8e2d4', { hojas: [6.2], greca: 0.075, prof: 0.18, marco: '#8b8e79' }), portal(5.72, 2.86, '22'),
    ...cerco([1.76, 2.78, 3.42, 5.2], 0.25, PARDO, false), vana([1.76, 2.78, 3.42, 5.2], { jamba: PARDO, carp: '#7d6a5c', per: 0.92, cPer: '#a08877', prof: 0.24 }), ...cerco([5.2, 6.2, 3.42, 5.35], 0.25, PARDO, false), vana([5.2, 6.2, 3.42, 5.35], { jamba: PARDO, carp: '#7d6a5c', per: 0.92, cPer: '#a08877', prof: 0.24 }),
    balc(0.85, 6.7, 3.4, 0.72, 1.05, '#a88e7e'), pz(3.8, ({ P, m }, y) => m.con(MAT.enfoscado, () => P.caja(m, 0.82, 6.73, y + 3.12, y + 3.33, 0, 0.72, '#a58b7b'))),
    ...([[2.85, 1], [4.72, -1]] as P2[]).map(([s, g]) => pz(s, ({ P, d }, y) => d.con(MAT.metal, () => { tubo(d, [P.en(s, y + 3.45, 0.74), P.en(s, y + 5.72, 0.74), P.en(s - g * 0.12, y + 5.68, 0.66), P.en(s - g * 0.3, y + 5.2, 0.03)], 0.022, '#54565a', 6); }))),
    { s: 7.25, h: [7.05, 7.45, 4.05, 4.76], f: ({ P, m, d }, y) => { m.con(MAT.madera, () => P.plano(m, 7.05, 7.45, y + 4.05, y + 4.76, -0.03, '#b98a5c')); d.con(MAT.madera, () => { for (const [a, b, i, j] of [[7.03, 7.08, 4.03, 4.78], [7.42, 7.47, 4.03, 4.78], [7.05, 7.45, 4.72, 4.78], [7.05, 7.45, 4.03, 4.08]]) P.caja(d, a, b, y + i, y + j, -0.03, 0.02, '#a87a50'); }); } },
    ...([[1.65, 2.62], [5.15, 6.1]] as P2[]).flatMap(([a, b]): Pz[] => [...cerco([a, b, 6.98, 7.98], 0.14, PARDO), vana([a, b, 6.98, 7.98], { jamba: '#ece9e1', carp: '#a59c86', per: 0.85, cPer: '#b3aa94', prof: 0.24 }, baranda(0.42))]),
    mazo(0.05, 8.1, 6.62, 6.75, 3), mazo(0.05, 8.1, 3.02, 3.16, 2), caja(7.3, 3.55, 0.14, 0.22, 0.09, '#dedbd2'), caja(7.5, 1.85, 0.3, 0.4, 0.02, '#a9aca8'), hilo([[7.3, 3.42], [7.28, 2.35]], 0.009), tubería(8.04, 0.03, 8.4, '#4b3b36', 0.05) ] },
  // 20: dos puertas entre rejas, recercos y dinteles de ladrillo, barandillas a paño
  { ids: ['4552820XL7545B_part3'], a: [110.3, 94.8], b: [113.7, 99.2], p: [
    pano(0, 5.56, -0.3, 1.16, '#999488', 0.018, 7), pano(5.34, 5.56, 1.16, 9.1, '#a3a096', 0.018, 7),
    ...([[0.62, 1.38], [4.4, 5.1]] as P2[]).flatMap(([a, b]): Pz[] => [...cerco([a, b, 1.25, 2.5], 0.11, LADR, false), sardinel(a - 0.13, b + 0.13, 2.52, 0.3, LADR, 0.03), vana([a, b, 1.25, 2.5], { jamba: LADR, carp: '#5a463a', per: 0.99, cPer: '#7b6555', alf: '#e2dccf', prof: 0.14 }, barrotes('#5b4a3e', 0.1))]),
    ...([[1.73, 2.53, 0], [3.02, 3.98, 1]] as V3[]).flatMap(([a, b, k]): Pz[] => [...cerco([a, b, 0.32, 2.55], 0.12, LADR, false), sardinel(a - 0.14, b + 0.14, 2.6, 0.3, LADR, 0.03), pta(a, b, 2.55, 0, '#4f3a2c', LADR, { y0: 0.32, cortina: k ? '#8b8266' : '#9a8468' }), pz((a + b) / 2, ({ P, m }, y) => m.con(MAT.piedra, () => P.caja(m, a - 0.1, b + 0.1, y - 0.12, y + 0.32, 0, 0.05, '#a89c8a')))]),
    portal(3.47, 2.98, '20', 0.02), pz(2.76, ({ P, d }, y) => d.con(MAT.metal, () => P.caja(d, 2.63, 2.89, y + 1.72, y + 2.03, 0.02, 0.13, '#33343a'))), caja(5.3, 1.95, 0.24, 0.3, 0.02, '#b9b6ad'), caja(0.12, 1.88, 0.24, 0.36, 0.02, '#b9b6ad'),
    ...([[0.93, 1.72], [4.0, 4.82]] as P2[]).flatMap(([a, b]): Pz[] => [...cerco([a, b, 3.86, 5.9], 0.11, LADR, false), sardinel(a - 0.13, b + 0.13, 5.95, 0.26, LADR, 0.03), vana([a, b, 3.86, 5.9], { jamba: LADR, carp: ALU, per: 0.72, cPer: '#a98a78', prof: 0.16 }, baranda(0.98))]),
    pz(1.32, ({ P, m, d }, y) => { m.con(MAT.plastico, () => P.caja(m, 1.0, 1.66, y + 3.9, y + 4.42, -0.08, 0.2, '#dcdad3')); d.con(MAT.plastico, () => { for (let k = 0; k < 9; k++) P.plano(d, 1.05 + k * 0.066, 1.075 + k * 0.066, y + 3.95, y + 4.37, 0.204, '#6c6d6b'); }); }),
    ...([[0.93, 1.84], [3.83, 4.76]] as P2[]).flatMap(([a, b]): Pz[] => [...cerco([a, b, 7.96, 8.92], 0.12, LADR), vana([a, b, 7.96, 8.92], { jamba: LADR, carp: ALU, per: a < 1 ? 0.99 : 0.1, cPer: '#b79c8c', prof: 0.14 }, baranda(0.42))]),
    mazo(0, 5.56, 6.3, 6.2, 3), mazo(0, 5.56, 3.72, 3.78), mazo(0, 5.56, 3.08, 3.0, 1), hilo([[1.55, 3.75], [1.55, 2.95], [1.75, 2.9]], 0.02), hilo([[5.2, 3.0], [5.22, 2.3]], 0.02) ] },
  // 18, y a la derecha la ventana baja del 16, que se mete en su planta
  { ids: ['4552819XL7545B_part1', '4552818XL7545B_part5'], a: [113.7, 99.2], b: [118.1, 104.7], p: [
    pano(0, 0.22, -0.3, 7.7, GRIS, 0.018, 7), pano(0.22, 4.0, -0.3, 0.75, GRIS, 0.018, 7), pano(6.62, 7.04, 3.55, 7.7, LILA, 0.018), pano(4.1, 7.04, 1.1, 3.4, '#eff0f2', 0.014), placa(4.02, 7.04, 3.4, 3.58, 0.02, LILA), placa(4.02, 4.24, 1.18, 3.4, 0.02, LILA), muro(4.06, 7.02, 1.18, PIED),
    ...cerco([0.28, 1.4, 0.05, 2.45], 0.2, GRIS, false), chapa([0.28, 1.4, 0.05, 2.45], '#c8c3b7', GRIS, { hojas: [1.12], greca: 0.085, prof: 0.1, marco: '#b9b4a8' }), portal(0.76, 2.76, '18'), caja(0.12, 3.42, 0.3, 0.36, 0.14, '#ecebe6'),
    ...cerco([2.1, 3.3, 0.78, 2.45], 0.2, GRIS, false), vana([2.1, 3.3, 0.78, 2.45], { jamba: GRIS, carp: '#b9b09c', per: 0.99, cPer: '#c9c0aa', prof: 0.12 }, barrotes('#8d8a80', 0.13)),
    ...cerco([1.48, 2.64, 3.52, 5.6], 0.24, GRIS, false), vana([1.48, 2.64, 3.52, 5.6], { jamba: '#e6d6bd', carp: '#8a6a55', per: 0.99, cPer: '#a98c75', prof: 0.22 }, (P, d, q) => reja(P, d, { ...q, y1: q.y0 + 1.1 }, 0.03, '#5a4a40', 0.13, true, 0)),
    ...cerco([4.9, 5.92, 4.2, 5.5], 0.2, GRIS), vana([4.9, 5.92, 4.2, 5.5], { jamba: '#e6d6bd', carp: '#8a6a55', per: 0.99, cPer: '#a98c75', prof: 0.24 }, (P, d, q) => reja(P, d, { ...q, y1: q.y0 + 0.42 }, 0.03, '#6b5548', 0.13, true, 0)),
    ...([[1.92, 2.68, 6.6, 7.32], [4.82, 5.56, 6.5, 7.22]] as Cuatro[]).flatMap((h): Pz[] => [...cerco(h, 0.15, GRIS), vana(h, { jamba: '#e6d6bd', carp: '#5b3a2c', per: 0, prof: 0.2, metal: false })]),
    ...cerco([4.66, 6.04, 1.26, 2.7], 0.12, CELESTE), vana([4.66, 6.04, 1.26, 2.7], { jamba: '#eef0f3', carp: '#d5d7d6', per: 0.62, cPer: '#e3e3df', prof: 0.22 }, barrotes('#4a4d52', 0.135)), aire(6.2, 2.95),
    palomilla(0.24, 4.15, 1), mazo(0, 7.04, 6.05, 5.85, 3), mazo(0, 7.04, 3.45, 3.42), hilo([[0.05, 3.4], [0.02, 2.75], [0.3, 2.7]], 0.014) ] },
  // 16: el paño que gira
  { ids: ['4552818XL7545B_part3'], a: [118.1, 104.7], b: [118.7, 106.6], p: [
    muro(1.36, 1.99, 1.18, PIED), ...cerco([0.2, 1.22, 0.06, 2.35], 0.15, CELESTE, false), pta(0.2, 1.22, 2.35, 0, '#8a6b4c', '#eef0f3', { cortina: '#a38462' }), portal(0.72, 2.66, '16'),
    ...cerco([0.12, 1.24, 3.48, 5.55], 0.12, LILA, false), vana([0.12, 1.24, 3.48, 5.55], { jamba: '#eef0f3', carp: '#4b4a48', per: 0.99, cPer: '#66645f', prof: 0.24 }), balc(0.03, 1.5, 3.46, 0.36, 1.08, '#b3b1ae'), ...cerco([0.36, 1.16, 6.65, 7.28], 0.12, LILA), vana([0.36, 1.16, 6.65, 7.28], { jamba: '#eef0f3', carp: '#2f4a78', per: 0, prof: 0.26 }), mazo(0, 2, 5.86, 5.84, 3), mazo(0, 2, 3.3, 3.28) ] },
  // 16 (blanco) y 14 (crema arriba, blanco abajo), sobre la misma parcela
  { ids: ['4552817XL7545B_part1'], a: [118.7, 106.6], b: [120.7, 113.2], p: [
    pano(1.76, 6.9, 3.24, 7.5, '#e8d5b4', 0.012), placa(1.55, 1.78, 1.2, 7.5, 0.018, LILA), muro(0.01, 1.66, 1.2, PIED), muro(3.2, 6.7, 1.2, PIED), pano(6.7, 6.9, -0.3, 7.5, '#e8d0ad', 0.014), placa(0.56, 1.02, 0.2, 0.62, 0.05, '#8f9a9f', MAT.metal, true),
    ...cerco([1.92, 2.95, 0.08, 2.42], 0.24, LILA, false), pta(1.92, 2.95, 2.42, 0, '#7d6552', '#d7b98f', { cortina: '#c9bdb6' }), pz(2.44, ({ P, d }, y) => d.con(MAT.tela, () => { for (let k = 0; k < 7; k++) P.plano(d, 1.98 + k * 0.14, 2.03 + k * 0.14, y + 0.14, y + 2.38, -0.06, '#8d7f7c'); })), portal(2.45, 2.74, '14'), caja(3.5, 1.78, 0.32, 0.32, 0.02, '#a99c80'),
    ...cerco([4.28, 5.62, 1.24, 2.64], 0.17, LILA, false), vana([4.28, 5.62, 1.24, 2.64], { jamba: '#eceef1', carp: '#3e3630', per: 0.99, cPer: '#554b42', alf: '#8a6f5c', prof: 0.24 }, barrotes('#2c2b2b', 0.14)),
    ...cerco([3.7, 4.76, 3.46, 5.5], 0.2, GRIS), vana([3.7, 4.76, 3.46, 5.5], { jamba: '#f0efec', carp: ALU, per: 0.98, cPer: '#e6e6e2', prof: 0.24 }, (P, d, q) => { reja(P, d, { ...q, y1: q.y0 + 1.05 }, 0.03, '#3a3a3a', 0.2, true, 0); rombos('#3a3a3a')(P, d, { ...q, y1: q.y0 + 1.05 }); }),
    ...cerco([3.76, 4.6, 6.58, 7.3], 0.15, GRIS), vana([3.76, 4.6, 6.58, 7.3], { jamba: '#f0efec', carp: '#8d918f', per: 0, prof: 0.26 }), caja(1.32, 3.7, 0.28, 0.36, 0.1, '#eceae6'), hilo([[1.3, 3.9], [1.24, 4.9], [1.3, 5.7]], 0.01), mazo(0, 6.9, 5.84, 5.82, 3), mazo(0, 6.9, 3.27, 3.25), mazo(0.05, 1.5, 2.82, 2.84, 1), tubería(6.76, 0.03, 7.5, '#4b3b36', 0.05) ] },
  // 12
  { ids: ['4552816XL7545B_part1'], a: [120.7, 113.2], b: [122.2, 118.3], p: [
    pano(0, 5.3, -0.3, 1.25, '#979087', 0.018, 7), placa(5.12, 5.31, 1.25, 7.4, 0.018, GRIS), placa(0, 5.3, 7.18, 7.42, 0.018, '#ad926e'),
    vana([0.65, 2.15, 1.0, 2.6], { jamba: '#ece9e2', carp: ALU, per: 0.98, cPer: '#e9e8e3', prof: 0.14 }, barrotes('#4b4c4e', 0.16, true)), placa(2.17, 2.34, 0.95, 2.76, 0.02, GRIS), placa(0.55, 2.17, 2.62, 2.76, 0.02, GRIS),
    ...cerco([3.42, 4.66, 0.1, 2.35], 0.2, GRIS, false), pta(3.42, 4.66, 2.35, 0, '#c9cbd2', '#eceae6', { cortina: '#ccced9' }), portal(4.08, 2.68, '12'),
    ...cerco([1.42, 2.34, 3.44, 5.3], 0.2, GRIS, false), vana([1.42, 2.34, 3.44, 5.3], { jamba: '#efede8', carp: ALU, per: 0.72, cPer: '#ecebe7', prof: 0.24 }), balc(0.93, 2.62, 3.42, 0.38, 1.06, '#cbb390'),
    ...cerco([3.16, 4.23, 3.98, 5.36], 0.16, GRIS), vana([3.16, 4.23, 3.98, 5.36], { jamba: '#efede8', carp: ALU, per: 0.98, cPer: '#ecebe7', prof: 0.24 }, tubos([0.16, 0.4])),
    ...cerco([1.98, 2.78, 6.42, 7.02], 0.15, GRIS), vana([1.98, 2.78, 6.42, 7.02], { jamba: '#efede8', carp: '#6d7072', per: 0, prof: 0.26 }), aire(2.66, 2.52), palomilla(0.25, 4.3, 1), roto(3.7, 3.55, 0.5, 0.16, '#d9b287', 5), mazo(0, 5.3, 5.75, 5.7, 3), mazo(0, 5.0, 3.26, 3.24), hilo([[4.95, 3.26], [5.0, 4.1], [5.12, 4.3], [5.28, 4.25]], 0.03) ] },
  // medianera del 38 de Ferial sobre el solar: cal vieja, remiendo de cemento y cabezas de viga (dos paños que no están en línea)
  { ids: ['4452613XL7545C_part2'], a: [92.9, 76.2], b: [96.7, 80.8], p: [remiendo([[0, 6.0], [1.2, 6.45], [2.4, 6.8], [3.6, 6.95], [4.8, 6.75], [5.96, 6.5]]), ...vigas([[0.75, 5.95], [1.62, 6.2], [3.25, 6.6], [5.05, 6.25]])] },
  { ids: ['4452613XL7545C_part1'], a: [96.7, 80.8], b: [101.5, 86.3], p: [remiendo([[0, 6.5], [1.1, 6.15], [2.4, 5.9], [3.6, 5.6], [4.9, 5.2], [5.8, 5.0], [6.3, 4.5], [6.5, 3.4]]), ...vigas([[0.75, 5.85], [2.43, 5.5], [3.13, 5.28], [4.08, 5.08], [4.93, 4.92], [5.53, 4.7]]),
    ...([[1.28, 1.93, 6.75, 7.4], [0.5, 1.1, 8.2, 8.85]] as Cuatro[]).map((h): Pz => ({ s: (h[0] + h[1]) / 2, h, f: ({ P, m, d }, y) => { const [a, b, i, j] = h; m.con(MAT.madera, () => P.plano(m, a, b, y + i, y + j, -0.16, '#6b5040')); d.con(MAT.enfoscado, () => { for (const [u, v] of [[j, j + 0.06], [i - 0.06, i]]) P.caja(d, a - 0.05, b + 0.05, y + u, y + v, -0.16, 0.03, '#b7a288'); for (const q of [a - 0.05, b]) P.caja(d, q, q + 0.05, y + i, y + j, -0.16, 0.02, '#b7a288'); }); } }))] },
  // cochera del 24: persiana blanca y ventanuco sobre la tapia del portón
  { ids: ['4452617XL7545C_part4'], a: [78.9, 70.9], b: [80.6, 72.4], p: [placa(0.06, 1.6, 3.05, 4.3, 0.04, '#efeeea', MAT.plastico), pz(0.83, ({ P, d }, y) => d.con(MAT.plastico, () => { for (let k = 1; k < 15; k++) P.plano(d, 0.08, 1.58, y + 3.05 + k * 0.083, y + 3.06 + k * 0.083, 0.045, '#cfcdc6'); })), vana([1.78, 2.14, 3.5, 4.1], { jamba: '#cbb99d', carp: '#5b5047', per: 0, prof: 0.16 })] },
  // 5, costado que mira al sur
  { ids: ['4452711XL7545A_part2'], a: [101.5, 135.6], b: [101.8, 131.2], p: [
    ...casetones(0, 4.41), vana([1.9, 2.65, 1.25, 2.5], { jamba: '#dcd7cd', carp: '#5b5a55', per: 0.6, cPer: '#c9c5ba', prof: 0.2 }, barrotes('#3a3b3c', 0.12, true)), ...orejas(1.85, 2.75, 5.7), vana([1.85, 2.75, 3.52, 5.7], { jamba: '#e6e0d6', carp: '#7d4531', per: 0.99, cPer: '#74483a', prof: 0.24 }), balc(0.75, 2.95, 3.5, 0.45, 0.98, '#cfc8b8'),
    ...orejas(1.9, 2.32, 7.66, 0.4), vana([1.9, 2.32, 7.2, 7.66], { jamba: '#dcd7cd', carp: '#4d4a46', per: 0, prof: 0.26, sem: 9 }), caja(0.36, 0.6, 0.5, 0.4, 0.04, '#dddcd6'), mazo(0, 4.41, 6.25, 6.2, 3), mazo(0, 4.41, 3.26, 3.22) ] },
  // 5: balcones, casetones verdes y cortina en la puerta
  { ids: ['4452711XL7545A_part2'], a: [101.8, 131.2], b: [99.8, 121.2], p: [
    ...casetones(0, 10.2), tubería(0.08, 0.03, 7.7, '#5a4038', 0.055), placa(0, 10.2, 7.72, 7.98, 0.02, '#bab098'),
    ...([[1.42, 2.36], [8.7, 9.5]] as P2[]).flatMap(([a, b]): Pz[] => [...orejas(a, b, 2.55, 0.4), vana([a, b, 1.2, 2.55], { jamba: '#dcd7cd', carp: '#5b5a55', per: 0.5, cPer: '#c9c5ba', prof: 0.2 }, abanico((a + b) / 2))]),
    placa(5.0, 6.7, 2.55, 2.76, 0.02, '#cfcbc2'), pta(5.1, 6.6, 2.55, 0, '#8d8a84', '#dcd7cd', { y0: 0.2, cortina: '#c8c4be' }), num(5.86, 2.93, '5'),
    ...([[1.37, 2.47, 0.85, 2.8], [5.24, 6.44, 4.98, 6.66], [8.5, 9.45, 8.12, 9.95]] as Cuatro[]).flatMap(([a, b, i, j]): Pz[] => [...orejas(a, b, 5.7), vana([a, b, 3.52, 5.7], { jamba: '#e6e0d6', carp: '#7d4531', per: 0.99, cPer: '#74483a', prof: 0.24 }), balc(i, j, 3.5, 0.45, 0.98, '#cfc8b8')]),
    ...([[1.86, 2.3], [5.86, 6.3], [9.4, 9.82]] as P2[]).flatMap(([a, b]): Pz[] => [...orejas(a, b, 7.66, 0.4), vana([a, b, 7.2, 7.66], { jamba: '#dcd7cd', carp: '#4d4a46', per: 0, prof: 0.26, sem: 9 })]), placa(0, 10.2, 6.26, 6.42, 0.014, '#cfcbc3'), mazo(0, 10.2, 6.2, 6.18, 3), mazo(0, 10.2, 3.24, 3.2) ] },
  // cochera verde del 5
  { ids: ['4452711XL7545A_part1'], a: [99.8, 121.2], b: [99.2, 118.2], p: [
    placa(2.9, 3.06, -0.2, 1.45, 0.014, '#a9a59b'), placa(0, 3.06, 7.72, 7.98, 0.02, '#bab098'), chapa([0.13, 2.89, 0.05, 2.62], '#28443a', '#cfcac0', { hojas: [1.5], greca: 0.11, prof: 0.08, paso: [1.7, 2.45, 0.12, 2.1], marco: '#213a31' }),
    ...orejas(1.55, 2.45, 5.62), vana([1.55, 2.45, 3.52, 5.62], { jamba: '#e6e0d6', carp: '#7d4531', per: 0.99, cPer: '#74483a', prof: 0.24 }), balc(1.05, 2.78, 3.5, 0.45, 0.98, '#cfc8b8'), placa(0, 3.06, 6.2, 6.34, 0.014, '#cfcbc3'), mazo(0, 3.0, 6.16, 6.12, 3), mazo(0, 3.0, 3.18, 3.1), hilo([[2.98, 6.1], [2.94, 4.8], [2.98, 3.3]], 0.02), caja(2.86, 5.05, 0.3, 0.26, 0.02, '#c9c7c0') ] },
  // 7, primer paño
  { ids: ['4452710XL7545A_part4'], a: [99.2, 118.2], b: [96.6, 111.8], p: [
    muro(0.03, 6.88, 0.86, PIED7), pano(0, 6.91, 7.78, 8.1, '#98775a', 0.016), placa(3.42, 3.92, 0.18, 0.5, 0.05, '#d9d7d0', MAT.plastico, true),
    ...([[3.4, 4.4, 1.15, 2.32], [3.4, 4.42, 4.38, 5.42]] as Cuatro[]).flatMap((h): Pz[] => [...cerco(h, 0.13, MARCO7), vana(h, { jamba: MARCO7, carp: '#6b4033', per: 0.99, cPer: PARDA, prof: 0.2 })]), ...cerco([3.18, 3.86, 7.0, 7.62], 0.13, MARCO7), vana([3.18, 3.86, 7.0, 7.62], { jamba: MARCO7, carp: '#5b3a2c', per: 0, prof: 0.18, metal: false }),
    caja(0.45, 3.42, 0.22, 0.34, 0.08, '#e3dcc6'), mazo(0, 6.91, 6.3, 6.28, 2), mazo(0, 6.91, 3.22, 3.2, 2), tubería(6.84, 0.03, 7.9, '#33302f', 0.05) ] },
  // 7, paño de la puerta azul
  { ids: ['4452710XL7545A_part4', '4452710XL7545A_part6'], a: [96.6, 111.8], b: [92.1, 106.8], p: [
    muro(0.03, 1.02, 0.9, PIED7), muro(1.02, 1.44, 3.2, PIED7), muro(2.96, 3.36, 3.2, PIED7), muro(3.36, 6.5, 0.9, PIED7), placa(1.44, 2.96, 2.84, 3.2, 0.03, '#bfa984', MAT.piedra), pano(0, 6.72, 7.78, 8.1, '#98775a', 0.016),
    pta(1.44, 2.96, 2.52, 0, '#2f4aa6', '#c9b28c', { y0: 0.22 }), pz(2.2, ({ P, m, d }, y) => { m.con(MAT.vidrio, () => P.plano(m, 1.46, 2.94, y + 2.58, y + 2.82, 0.004, '#8f938c')); d.con(MAT.plastico, () => P.caja(d, 1.44, 2.96, y + 2.52, y + 2.58, 0, 0.03, '#e8e8e6')); d.con(MAT.metal, () => P.caja(d, 1.38, 1.52, y + 1.95, y + 2.2, 0.03, 0.12, '#6b2f33')); }), num(3.5, 2.78, '7'), caja(3.68, 2.0, 0.58, 0.34, 0.02, '#8d8a80'),
    ...([[1.5, 2.76, 4.38, 5.42], [5.12, 6.34, 4.38, 5.42], [5.14, 6.26, 1.15, 2.32]] as Cuatro[]).flatMap((h): Pz[] => [...cerco(h, 0.14, MARCO7), vana(h, { jamba: MARCO7, carp: '#6b4033', per: 0.99, cPer: PARDA, prof: 0.2 })]), ...cerco([1.82, 2.56, 7.0, 7.62], 0.15, MARCO7), vana([1.82, 2.56, 7.0, 7.62], { jamba: MARCO7, carp: '#5b3a2c', per: 0, prof: 0.18, metal: false }),
    placa(6.56, 6.72, -0.1, 6.0, 0.03, '#989dab'), mazo(0, 6.72, 6.3, 6.32, 2), mazo(0, 6.72, 3.3, 3.42, 2) ] },
  // paño aplacado junto al 9: puerta parda y placa enmarcada bajo la ventana alta
  { ids: ['4452714XL7545A_part4'], a: [92.1, 106.8], b: [89.7, 103.8], p: [
    pano(0, 3.84, 6.02, 8.2, '#efe2c6', 0.01), juntas(0, 3.84, 0.86, 6.0, '#a8946e'), pano(0.98, 3.84, -0.3, 0.84, '#a5665b', 0.018), pano(0, 0.98, -0.3, 0.2, '#b9a99a', 0.018), pano(0, 3.84, 7.8, 8.1, '#98775a', 0.016),
    ...cerco([0.08, 0.95, 0.2, 2.5], 0.08, OLIVA, false), pta(0.08, 0.95, 2.5, 0, '#5a3a30', '#cdbf97', { y0: 0.2 }), ...cerco([1.35, 2.58, 0.98, 2.32], 0.1, OLIVA), vana([1.35, 2.58, 0.98, 2.32], { jamba: '#cdbf97', carp: '#8d8a84', per: 0.99, cPer: '#a29a90', prof: 0.14 }, rombos('#8f9298')),
    ...cerco([1.28, 2.1, 4.24, 5.72], 0.09, OLIVA), vana([1.28, 2.1, 4.24, 5.72], { jamba: '#cdbf97', carp: '#8f8878', per: 0.99, cPer: '#b3aa9a', prof: 0.14 }, baranda(0.28, '#8f9298')), placa(1.25, 2.02, 6.3, 6.86, 0.03, '#c9c4b8', MAT.piedra), placa(1.31, 1.96, 6.36, 6.8, 0.036, '#e0dcd2', MAT.piedra),
    ...cerco([1.38, 2.06, 7.14, 7.7], 0.1, MARCO7), vana([1.38, 2.06, 7.14, 7.7], { jamba: '#ecdcbc', carp: '#8a7a66', per: 0.4, cPer: '#c9b99c', prof: 0.24, metal: false }), caja(0.12, 3.0, 0.2, 0.26, 0.09, '#dcdad2'), caja(3.3, 3.72, 0.22, 0.34, 0.09, '#dcdad2'), mazo(0, 3.84, 6.0, 5.98, 3), mazo(0, 3.84, 3.34, 3.36), hilo([[3.42, 6.0], [3.44, 3.4], [3.4, 2.7], [2.7, 2.62], [2.62, 2.45]], 0.016) ] },
  // 9: aplacado, cornisa en hiladas y machón a la derecha
  { ids: ['4452709XL7545A_part3'], a: [89.7, 103.8], b: [86.2, 100.5], p: [
    juntas(0, 4.36, 0.86, 7.5, '#a8946e'), pano(0, 4.81, -0.3, 0.84, '#a5665b', 0.018), pz(4.58, ({ P, m }, y) => m.con(MAT.enfoscado, () => { P.caja(m, 4.36, 4.81, y - 0.2, y + 0.84, 0, 0.14, '#a5665b'); P.caja(m, 4.36, 4.81, y + 0.84, y + 4.9, 0, 0.12, '#d0bb98'); })), ...[0, 1, 2].map((k) => sardinel(0, 4.81, 7.5 + k * 0.15, 0.09, '#c1b184', 0.07 + k * 0.08)),
    ...cerco([0.42, 1.38, 0.16, 2.5], 0.08, OLIVA, false), pta(0.42, 1.38, 2.5, 0, '#3a332e', '#cdbf97', { y0: 0.16 }), num(0.86, 2.76, '9', 0.03), ...cerco([2.86, 4.02, 1.0, 2.32], 0.1, OLIVA), vana([2.86, 4.02, 1.0, 2.32], { jamba: '#cdbf97', carp: '#8d8a84', per: 0.99, cPer: '#7f7b74', prof: 0.14 }, rombos('#b9bcc2')),
    ...cerco([1.82, 2.98, 3.74, 5.8], 0.09, OLIVA, false), vana([1.82, 2.98, 3.74, 5.8], { jamba: '#cdbf97', carp: '#8f8878', per: 0.82, cPer: '#9a9184', prof: 0.26 }, baranda(1.02, '#b9bcc2')), placa(1.5, 3.25, 3.62, 3.73, 0.12, '#ddd8ca', MAT.piedra), ...cerco([2.02, 2.58, 6.86, 7.4], 0.07, OLIVA), vana([2.02, 2.58, 6.86, 7.4], { jamba: '#cdbf97', carp: '#6b5a48', per: 0, prof: 0.24, metal: false, sem: 9 }),
    palomilla(0.55, 6.62, -1), pz(4.1, ({ P, d }, y) => d.con(MAT.metal, () => tubo(d, [P.en(4.1, y + 7.0, 0), P.en(4.0, y + 6.85, 0.4)], 0.04, '#a9a69c', 8))), mazo(0, 4.81, 6.0, 5.95, 3), mazo(0, 4.81, 3.36, 3.3, 3) ] },
  // 11: ladrillo claro sobre dos parcelas
  { ids: ['4452708XL7545A_part8', '4452708XL7545A_part2'], a: [86.2, 100.5], b: [77.2, 92.5], p: [
    plaquetas(0.02, 12.02, 0.82, ['#8f8676', '#7f776a', '#a39884', '#6f6a62', '#9a8a72'], '#6b655b', 0.34, 0.1), sardinel(0, 12.04, 7.98, 0.2, '#d9c099', 0.05),
    ...([[1.78, 2.98], [9.58, 10.76]] as P2[]).map(([a, b]) => vana([a, b, 1.0, 2.7], { jamba: '#cfb287', carp: '#d8d2c6', per: 0.99, cPer: '#cbb9a4', alf: '#e0d6c2', prof: 0.12 }, rombos('#a4968a'))), pta(5.42, 6.76, 2.72, 0, '#d9d8d4', '#cfb287', { y0: 0.3 }),
    pz(6.09, ({ P, m, d }, y) => { m.con(MAT.vidrio, () => { P.plano(m, 5.54, 6.64, y + 0.98, y + 2.08, 0.006, '#4b4f50'); P.plano(m, 5.48, 6.7, y + 2.24, y + 2.66, 0.006, '#4b4f50'); }); reja(P, d, { a: 5.54, b: 6.64, y0: y + 0.98, y1: y + 2.08 }, 0.02, '#e6e4de', 0.13, false, 0); d.con(MAT.metal, () => { for (let k = 0; k < 3; k++) { const c = 5.75 + k * 0.34; tubo(d, [[-0.15, 0], [0, 0.17], [0.15, 0], [0, -0.17], [-0.15, 0]].map(([a, b]) => P.en(c + a, y + 2.45 + b, 0.02)), 0.009, '#e6e4de', 4); } }); m.con(MAT.piedra, () => { P.caja(m, 5.25, 6.95, y - 0.15, y + 0.16, 0, 0.3, '#a99c86'); P.caja(m, 5.36, 6.82, y + 0.1, y + 0.3, 0, 0.05, '#b8ab94'); }); }), portal(6.14, 3.06, '11'),
    ...([[1.72, 2.98, 1.3, 3.5], [5.52, 6.86, 5.2, 7.35], [9.46, 10.8, 9.08, 11.35]] as Cuatro[]).flatMap(([a, b, i, j]): Pz[] => [vana([a, b, 3.62, 5.9], { jamba: '#cfb38b', carp: '#bd9560', per: 0.97, cPer: '#d2b083', prof: 0.3 }), placa(a - 0.1, b + 0.1, 5.9, 5.98, 0.03, '#ddd3bd', MAT.hormigon), claro(i, j, 3.6, 0.5)]),
    ...([[2.24, 2.78], [5.98, 6.52], [9.92, 10.46]] as P2[]).map(([a, b]) => vana([a, b, 7.32, 7.86], { jamba: '#cfb38b', carp: '#5a4a3a', per: 0, alf: '#e0d6c2', prof: 0.26, metal: false, sem: 9 })), palomilla(7.9, 6.35, -1), caja(8.18, 3.72, 0.24, 0.36, 0.12, '#dcdad2'), caja(7.94, 1.95, 0.3, 0.3, 0.02, '#8f9a8c'), placa(11.05, 11.6, 0.14, 0.46, 0.09, '#e2e0da', MAT.plastico, true),
    mazo(0, 12.0, 6.18, 6.2, 3), mazo(0, 12.0, 3.36, 3.38, 3), hilo([[7.84, 3.38], [7.82, 5.0], [7.84, 6.18]], 0.024), hilo([[8.2, 3.5], [8.2, 3.1], [8.02, 3.06]], 0.018), hilo([[11.95, 6.18], [12.02, 5.4]], 0.03) ] },
  // 13: crema arriba y cal rugosa abajo
  { ids: ['4452707XL7545A_part2'], a: [77.2, 92.5], b: [74.7, 89.7], p: [
    pano(0, 3.74, -0.3, 2.96, '#ece9e2', 0.016, 7), pta(0.6, 1.5, 2.12, 0, '#3f302b', '#dcd8cf'), num(1.05, 2.42, '13', 0.016), vana([1.22, 2.16, 3.32, 4.78], { jamba: '#efeae0', carp: '#4a3f3a', per: 0.9, cPer: '#5b4d46', prof: 0.18 }, tubos([0.12, 0.34])), vana([1.32, 2.08, 5.72, 6.7], { jamba: '#e4d9c6', carp: '#b0aca2', per: 0, alf: '#ece9e2', prof: 0.16 }),
    roto(2.6, 0.35, 0.9, 0.3, '#cfc4b1', 2), roto(0.3, 0.3, 0.26, 0.3, '#cbbfab', 6), mazo(0.2, 3.74, 5.25, 5.22, 3), mazo(0.1, 3.74, 3.06, 3.02, 3), hilo([[0.02, 6.2], [0.1, 5.4], [0.3, 5.26]], 0.028), hilo([[2.3, 4.95], [2.36, 3.9], [2.2, 3.1]], 0.008) ] },
  // 15: cemento visto
  { ids: ['4452706XL7545A_part1'], a: [74.7, 89.7], b: [72, 86.7], p: [
    pano(0, 4.04, -0.3, 0.8, '#7b766f', 0.016, 7), vana([1.36, 2.62, 0.85, 2.05], { jamba: '#a19c94', carp: '#5a5a58', per: 0, prof: 0.2 }, barrotes('#efeee9', 0.15)), pta(2.76, 3.66, 2.05, 0, '#5b2f22', '#87827b'), pz(3.2, ({ P, m }, y) => m.con(MAT.piedra, () => P.caja(m, 2.68, 3.72, y - 0.12, y + 0.06, 0, 0.32, '#bdb7ac'))), num(3.2, 2.26, '15'),
    vana([1.24, 2.3, 3.58, 4.72], { jamba: '#dcdad3', carp: ALU, per: 0.99, cPer: '#efeeea', prof: 0.06 }), ...cerco([1.4, 2.14, 5.68, 6.62], 0.05, '#e6e3da', false), vana([1.4, 2.14, 5.68, 6.62], { jamba: '#efede6', carp: '#7fa0c9', per: 0, prof: 0.24 }), caja(0.4, 3.48, 0.26, 0.42, 0.12, '#e6e4de'), placa(0.27, 0.63, 1.46, 2.0, 0.03, '#d9d7d0', MAT.plastico, true), placa(1.66, 2.08, 0.2, 0.52, 0.03, '#b7b3aa', MAT.plastico, true),
    mazo(0, 4.04, 5.16, 5.1, 3), mazo(0, 3.8, 2.96, 2.92, 2), hilo([[0.12, 5.1], [0.14, 3.6], [0.3, 3.3]], 0.024), hilo([[3.8, 2.92], [3.9, 2.5], [4.02, 2.4]], 0.02) ] },
]);

/** Lo llama edificios.ts detrás de casaGodoy: el mismo motor con estas casas. */
export const casaGodoySur: typeof casaGodoy = (id, W, m, d, cortes, g) => casaGodoy(id, W, m, d, cortes, g, casas());

/** Contornos de los parterres de la isleta (los de detalles.ts) y corro de la palmera. */
const ISLETA: P2[][] = [
  YUCAS, CEPAS,
  CORRO,
];
/** (Acabado de barro y no MAT.tierra, que toma el color de la foto aérea y salía casi blanco.) Franja de tierra entre la acera de baldosa y el bordillo de los impares: borde de fuera y de dentro, a partir del bordillo de detalles.ts. */
const BORDILLO: P2[] = [[75.4, 83.4], [78.3, 86.5], [85.3, 93.5], [90.9, 98], [98, 106.5], [100.6, 113], [103.8, 122], [104.5, 129.5]];
/** Pasos que la cortan, vistos en las fotos: [punto del bordillo, ancho, con peldaño]. */
const PASOS: [P2, number, boolean][] = [[[82.9, 91.1], 2.0, true], [[95.9, 104.0], 2.1, true], [[102.2, 117.4], 3.3, false]];
const LIMO = new Color('#5c5148'), HUMEDA = new Color('#483f36');
export function franja(m: Malla, suelo: (x: number, z: number) => number, bordillo: P2[] = BORDILLO, pasos: [P2, number, boolean][] = PASOS) {
  const T: { p: P2; n: P2; s: number }[] = []; let s = 0;
  bordillo.forEach((a, k) => { const b = bordillo[k + 1]; if (!b) return; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = Math.ceil(L / 0.35); for (let i = 0; i < N + (k === bordillo.length - 2 ? 1 : 0); i++) { const t = i / N; T.push({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n: [-u[1], u[0]], s: s + L * t }); } s += L; });
  // la normal se suaviza en los quiebros para que la franja no se pise
  const R = T.map((q, i) => { let x = 0, z = 0; for (let j = Math.max(0, i - 4); j <= Math.min(T.length - 1, i + 4); j++) { x += T[j].n[0]; z += T[j].n[1]; } const l = Math.hypot(x, z); return { ...q, n: [x / l, z / l] as P2 }; });
  const C = pasos.map(([q, w, e]) => { const k = R.reduce((b, r, i) => (Math.hypot(r.p[0] - q[0], r.p[1] - q[1]) < Math.hypot(R[b].p[0] - q[0], R[b].p[1] - q[1]) ? i : b), 0); return { s: R[k].s, w, e }; });
  const D = [0.02, 0.7, 1.4, 2.1], en = (r: (typeof R)[0], d: number, h: number): V3 => { const x = r.p[0] + r.n[0] * d, z = r.p[1] + r.n[1] * d; return [x, suelo(x, z) + ACERA + h, z]; };
  // arbustos ralos arrimados a la acera, como los de las fotos de enero de 2025
  for (const t of [0.28, 0.47, 0.66]) { const q = R[Math.round(t * (R.length - 1))]; if (!C.some((k) => Math.abs(k.s - q.s) < k.w / 2 + 0.7)) mataRala(m, en(q, 1.6, 0.1), 0.62 + 0.2 * azar(q.s)); }
  for (let i = 0; i + 1 < R.length; i++) { const a = R[i], b = R[i + 1], c = C.find((q) => Math.abs((a.s + b.s) / 2 - q.s) < q.w / 2);
    // tierra parda casi desnuda: terrones, piedrecillas, hojarasca y alguna mata de hierba suelta, como en las fotos de enero de 2025
    if (!c) { const M = 7, un = (q: (typeof R)[0], r: (typeof R)[0], t: number) => ({ ...q, p: [q.p[0] + (r.p[0] - q.p[0]) * t, q.p[1] + (r.p[1] - q.p[1]) * t] as P2, n: [q.n[0] + (r.n[0] - q.n[0]) * t, q.n[1] + (r.n[1] - q.n[1]) * t] as P2 });
      const alto = (x: number, z: number, u: number) => 0.045 + 0.045 * ruido(x, z, 0.28) + 0.05 * u, z0 = (k: number) => azar('fr' + a.s.toFixed(2) + '-' + k);
      const f = (t: number, k: number) => { const q = un(a, b, t), o = 0.02 + (2.08 * k) / M + (k === M ? 0.11 * ruido(q.p[0] + 9, q.p[1], 0.45) - 0.02 : 0), x = q.p[0] + q.n[0] * o, z = q.p[1] + q.n[1] * o; return { v: en(q, o, k === 0 ? 0.035 : k === M ? 0.122 : alto(x, z, k / M)), c: LIMO.clone().lerp(HUMEDA, (k >= M - 1 ? 0.5 : 0) + 0.35 * ruido(x + 40, z, 0.4)) }; }, w: V3 = [0, 1, 0];
      m.con(MAT.suelo, () => { for (const t of [0, 0.5]) for (let k = 0; k < M; k++) { const A = f(t, k), B = f(t + 0.5, k), E = f(t + 0.5, k + 1), F = f(t, k + 1); m.triS(A.v, B.v, E.v, w, w, w, A.c, B.c, E.c); m.triS(A.v, E.v, F.v, w, w, w, A.c, E.c, F.c); }
        // terrones: bultos bajos de cinco lados, del mismo color que la tierra
        for (let k = 0; k < 11; k++) { const u = z0(k + 100), o = 0.08 + 1.96 * z0(k + 200), q = un(a, b, u), t = 0.01 + 0.032 * z0(k + 300) ** 3, y = alto(q.p[0] + q.n[0] * o, q.p[1] + q.n[1] * o, o / 2.1) - 0.006, p0 = en(q, o, y), g = z0(k + 400) * 6.283, l = z0(k + 600), p = (n: number): V3 => { const e = t * (0.75 + 0.5 * z0(k * 5 + (n % 5) + 500)); return [p0[0] + Math.cos(g + n * 1.2566) * e, p0[1], p0[2] + Math.sin(g + n * 1.2566) * e]; }, T: V3 = [p0[0] + t * 0.15, p0[1] + t * 0.55 + 0.006, p0[2]], cT = l > 0.94 ? new Color('#8d857a') : LIMO.clone().multiplyScalar(1.02 + 0.3 * l), cP = cT.clone().multiplyScalar(0.78);
          for (let n = 0; n < 5; n++) { const v = p(n), e = p(n + 1), N = (h: V3): V3 => [(h[0] - p0[0]) * 0.5, t, (h[2] - p0[2]) * 0.5]; m.triS(v, e, T, N(v), N(e), w, cP, cP, cT); } } });
      m.con(MAT.hoja, () => {
        hojas(m, 3 + Math.round(5 * z0(1)), a.s * 13, 0.042, ['#5e4a34', '#7a6446', '#4d3e2e', '#8c795a'], (r, t) => { const q = un(a, b, r), o = 0.1 + 1.95 * Math.sqrt(t); return { p: en(q, o, alto(q.p[0] + q.n[0] * o, q.p[1] + q.n[1] * o, o / 2.1) + 0.004), n: [0.2 * (r - 0.5), 1, 0.2 * (t - 0.5)] }; });
        // matas de hierba: solo en los bordes y salteadas
        for (let k = 0; k < 2; k++) { if (z0(k + 10) > 0.34) continue; const q = un(a, b, z0(k + 12)), o = k ? 1.98 - 0.3 * z0(14) : 0.1 + 0.3 * z0(15) ** 2, r = 0.05 + 0.06 * z0(k + 16), p = en(q, o, alto(q.p[0] + q.n[0] * o, q.p[1] + q.n[1] * o, o / 2.1) - 0.01);
          for (let j = 0; j < 16; j++) { const g = j * 2.4, d = r * Math.sqrt((j + 0.5) / 16), h = 0.05 + 0.07 * z0(j + 30 + k * 20), x = p[0] + Math.cos(g) * d, z = p[2] + Math.sin(g) * d, l = 0.004, i = g + 1.57 + z0(j + 70); m.tri([x - Math.cos(i) * l, p[1], z - Math.sin(i) * l], [x + Math.cos(i) * l, p[1], z + Math.sin(i) * l], [x + Math.cos(g) * h * 0.6, p[1] + h, z + Math.sin(g) * h * 0.6], ['#4f5a35', '#5d6640', '#6f6c48', '#465030'][j % 4], [Math.cos(g) * 0.3, 1, Math.sin(g) * 0.3]); } } }); }
    for (let k = 0; c && k + 1 < D.length; k++) m.con(c ? MAT.hormigon : MAT.barro, () => m.quad(en(a, D[k], k ? 0.1 : 0.04), en(b, D[k], k ? 0.1 : 0.04), en(b, D[k + 1], 0.1), en(a, D[k + 1], 0.1), matiz(c ? '#7d766e' : '#5f5344', azar(i * 3 + k), 0.025), [0, 1, 0]));
    if (c?.e) m.con(MAT.piedra, () => { const p = (r: (typeof R)[0], d: number, h: number) => en(r, d, h); m.quad(p(a, 1.2, 0.14), p(b, 1.2, 0.14), p(b, 1.36, 0.14), p(a, 1.36, 0.14), '#aaa397', [0, 1, 0]); m.quad(p(a, 1.2, 0), p(b, 1.2, 0), p(b, 1.2, 0.14), p(a, 1.2, 0.14), '#99928a', [-a.n[0], 0, -a.n[1]]); });
    // cantos de piedra a los lados de cada paso y encintado contra la acera
    const z = i ? C.find((q) => Math.abs((R[i - 1].s + a.s) / 2 - q.s) < q.w / 2) : c;
    if (!z !== !c) m.con(MAT.piedra, () => { const l = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]), P = (d: number, h: number, o: number): V3 => { const v = en(a, d, h); return [v[0] + ((b.p[0] - a.p[0]) / l) * o, v[1], v[2] + ((b.p[1] - a.p[1]) / l) * o]; }, t: V3 = [(b.p[0] - a.p[0]) / l, 0, (b.p[1] - a.p[1]) / l], g = matiz('#a09888', azar(i + 0.7), 0.05);
      m.quad(P(0.02, 0.17, -0.06), P(0.02, 0.17, 0.06), P(2.1, 0.17, 0.06), P(2.1, 0.17, -0.06), g, [0, 1, 0]); m.quad(P(0.02, 0, 0.06), P(2.1, 0, 0.06), P(2.1, 0.17, 0.06), P(0.02, 0.17, 0.06), '#8d867b', t); m.quad(P(0.02, 0, -0.06), P(2.1, 0, -0.06), P(2.1, 0.17, -0.06), P(0.02, 0.17, -0.06), '#8d867b', [-t[0], 0, -t[2]]); m.quad(P(0.02, 0, -0.06), P(0.02, 0, 0.06), P(0.02, 0.17, 0.06), P(0.02, 0.17, -0.06), '#8d867b', [-a.n[0], 0, -a.n[1]]); });
    if (!c) m.con(MAT.piedra, () => { m.quad(en(a, 2.1, 0.12), en(b, 2.1, 0.12), en(b, 2.22, 0.12), en(a, 2.22, 0.12), ruido(...a.p, 0.9) > 0.56 ? '#7b7660' : matiz('#a09888', azar(i + 0.5), 0.05), [0, 1, 0]); m.quad(en(a, 2.1, 0), en(b, 2.1, 0), en(b, 2.1, 0.12), en(a, 2.1, 0.12), '#989187', [-a.n[0], 0, -a.n[1]]); });
  }
}
const ACERA = 0.305;
/** Lo llama monumentos.ts: franja de tierra de los impares y arquillos blancos de alambre alrededor de los parterres. */
export function mallaGodoySur(m: Malla, d: Malla, suelo: (x: number, z: number) => number): [] {
  franja(m, suelo);
  ISLETA.forEach((q, i) => { const alto = 0.31;
    if (i === 2) m.con(MAT.barro, () => q.forEach((p, k) => { const o = q[(k + 1) % q.length]; m.tri([PALMERA[0], suelo(...PALMERA) + 0.4, PALMERA[1]], [p[0], suelo(...p) + 0.317, p[1]], [o[0], suelo(...o) + 0.317, o[1]], '#6b5a48', [0, 1, 0]); }));
    d.con(MAT.metal, () => q.forEach((p, k) => { const o = q[(k + 1) % q.length], n = Math.max(1, Math.round(Math.hypot(o[0] - p[0], o[1] - p[1]) / 0.36));
      for (let j = 0; j < n; j++) { const e = (t: number, h: number): V3 => { const x = p[0] + ((o[0] - p[0]) * (j + t)) / n, z = p[1] + ((o[1] - p[1]) * (j + t)) / n; return [x, suelo(x, z) + alto + h, z]; };
        { const c = e(0.5, 0); if (juntoABanco(c[0], c[2])) continue; }
        tubo(d, [e(0.06, -0.06), e(0.06, 0.24), e(0.18, 0.36), e(0.36, 0.42), e(0.64, 0.42), e(0.82, 0.36), e(0.94, 0.24), e(0.94, -0.06)], 0.011, '#eeede9', 4); } })); });
  return [];
}
