/** Calle Capitán Godoy, tramo del lavadero a la calle Moyuela y al n.º 24: fachadas pieza a pieza, arquillos de los parterres, tapas y panel de acero.
 *  Leído en diecisiete panorámicas de Street View (enero de 2025) puestas en su sitio con las esquinas de la planta del Catastro y enderezadas en metros; las fotos del Catastro (2015) solo resuelven lo que tapa la interfaz.
 *  `s` va de izquierda a derecha mirando la fachada y las alturas se miden desde la acera al pie de cada casa.
 *  ESTIMADO: los fondos de los huecos, los vuelos de balcones, el reparto del n.º 46 (dos vistas difieren hasta 0,4 m), la mitad izquierda del n.º 58 y los dibujos menudos de la forja. */
import { azar } from '../datos';
import { anotaHueco } from './bordes';
import { juntoABanco } from './isleta';
import { barra, caja_, pintarForja, puertaR, recercado, type Hueco } from './carpinteria';
import type { Segmento } from './edificios';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { obra, type P2, Plano, tono, tubo } from './obra';
import { Pared } from './pared';
import { antepecho, balcon, cajita, letras, linea, rejilla, ventana, type Ctx } from './plazapiedad';

type Suelo = (x: number, z: number) => number;
export type Cuatro = [number, number, number, number];
type Zona = { a: number; b: number; y0: number; y1: number };
export type Pz = { s: number; h?: Cuatro; puerta?: 1; f?: (k: Ctx, y: number) => void };
export type Casa = { ids: string[]; a: P2; b: P2; extra?: 1; p: Pz[] };
const ARRIBA: V3 = [0, 1, 0], HIERRO = '#26272a', CABLE = '#1f1d1d', ALU = '#dcddda';

const atras = (P: Pared, v: number) => { const q = new Pared(P.x + P.nx * v, P.z + P.nz * v, P.ux, P.uz, P.L); q.nx = P.nx; q.nz = P.nz; return q; };
/** Parte un paño en rectángulos que dejan libres los huecos. */
export const libres = (a: number, b: number, y0: number, y1: number, v: Cuatro[]): Zona[] => { let l: Zona[] = [{ a, b, y0, y1 }];
  for (const [p, q, r, t] of v) l = l.flatMap((z) => (q <= z.a || p >= z.b || t <= z.y0 || r >= z.y1 ? [z] : [{ ...z, b: p }, { ...z, a: q }, { a: Math.max(z.a, p), b: Math.min(z.b, q), y0: z.y0, y1: r }, { a: Math.max(z.a, p), b: Math.min(z.b, q), y0: t, y1: z.y1 }].filter((c) => c.b - c.a > 0.004 && c.y1 - c.y0 > 0.004)));
  return l; };
/** Paño con el aparejo del pueblo (48 ladrillo de junta clara, 8 ladrillo) a `v` metros de la fachada, abierto en los huecos. */
export const lienzo = (P: Pared, M: Malla, tipo: number, z: Zona, v: number, c: string, vanos: Cuatro[] = []) => { const q = atras(P, v); M.marco = { ox: q.x, oz: q.z, ux: q.ux, uz: q.uz, tipo, L: q.L, g: undefined as unknown as number }; for (const r of libres(z.a, z.b, z.y0, z.y1, vanos)) q.plano(M, r.a, r.b, r.y0, r.y1, 0, c); M.marco = null; };
export const pz = (s: number, f: (k: Ctx, y: number) => void): Pz => ({ s, f });
const en = (h: Cuatro, y: number): Cuatro => [h[0], h[1], h[2] + y, h[3] + y];
const hueco = (h: Cuatro): Hueco => ({ a: h[0], b: h[1], y0: h[2], y1: h[3] });

// ---------- piezas ----------
const LADC = '#d9c9ab', PARDO = '#8d6450', PARDO2 = '#7a6047';
/** Tablero de ladrillo claro con su marco de ladrillo pardo a sardinel. */
export const tablero = (a: number, b: number, y0: number, y1: number, c = LADC, cm = PARDO, w = 0.13): Pz => pz((a + b) / 2, ({ P, m, d, vanos }, y) => { lienzo(P, m, 48, { a, b, y0: y + y0, y1: y + y1 }, 0.014, c, vanos as Cuatro[]); orla(P, m, d, a, b, y + y0, y + y1, w, cm, vanos as Cuatro[]); });
const orla = (P: Pared, m: Malla, d: Malla, a: number, b: number, y0: number, y1: number, w: number, c: string, vanos: Cuatro[] = []) => { const L: [Zona, boolean][] = [[{ a, b, y0: y1 - w, y1 }, true], [{ a, b, y0, y1: y0 + w }, true], [{ a, b: a + w, y0: y0 + w, y1: y1 - w }, false], [{ a: b - w, b, y0: y0 + w, y1: y1 - w }, false]];
  for (const [z, h] of L) for (const r of libres(z.a, z.b, z.y0, z.y1, vanos)) { m.con(MAT.barro, () => P.caja(m, r.a, r.b, r.y0, r.y1, 0, 0.034, c)); const l = h ? r.b - r.a : r.y1 - r.y0, n = Math.max(1, Math.round(l / 0.075)); d.con(MAT.enfoscado, () => { for (let k = 1; k < n; k++) { const t = (l * k) / n; if (h) P.plano(d, r.a + t - 0.004, r.a + t + 0.004, r.y0, r.y1, 0.0405, '#b9a58f'); else P.plano(d, r.a, r.b, r.y0 + t - 0.004, r.y0 + t + 0.004, 0.0405, '#b9a58f'); } }); } };
/** Hilada de ladrillos salientes alternos, como almenas. */
const almenado = (a: number, b: number, y0: number, c: string, h = 0.13, paso = 0.42, v = 0.06): Pz => pz((a + b) / 2, ({ P, m }, y) => m.con(MAT.barro, () => { const n = Math.max(1, Math.round((b - a) / paso)); for (let k = 0; k < n; k++) { const s = a + ((b - a) * (k + 0.5)) / n; P.caja(m, s - 0.12, s + 0.12, y + y0, y + y0 + h, 0, v, matiz(c, azar(k * 3 + a), 0.14)); } }));
/** Banda de ladrillo a sardinel. */
export const sardinel = (a: number, b: number, y0: number, h: number, c: string, v = 0.012): Pz => pz((a + b) / 2, ({ P, m, d, vanos }, y) => { for (const r of libres(a, b, y + y0, y + y0 + h, vanos as Cuatro[])) { m.con(MAT.barro, () => P.caja(m, r.a, r.b, r.y0, r.y1, 0, v, c)); const n = Math.max(1, Math.round((r.b - r.a) / 0.075)); d.con(MAT.enfoscado, () => { for (let k = 1; k < n; k++) { const s = r.a + ((r.b - r.a) * k) / n; P.plano(d, s - 0.004, s + 0.004, r.y0, r.y1, v + 0.0065, '#cdbfa6'); } }); } });
export const placa = (a: number, b: number, y0: number, y1: number, v: number, c: string, mat: number = MAT.enfoscado, cerca = false): Pz => pz((a + b) / 2, ({ P, m, d }, y) => { const M = cerca ? d : m; M.con(mat, () => P.caja(M, a, b, y + y0, y + y1, 0, v, c)); });
type OpV = { jamba: string; carp?: string; per?: number; cPer?: string; prof?: number; reja?: string; alf?: string; bar?: [number, string]; rec?: [number, string]; metal?: boolean; sem?: number };
/** Ventana; `mas` añade una reja o una barandilla dibujada. */
export const vana = (h: Cuatro, o: OpV, mas?: (P: Pared, d: Malla, q: Hueco) => void): Pz => ({ s: (h[0] + h[1]) / 2, h, f: (k, y) => { const g = en(h, y); ventana(g, { sem: 5.5, ...o }).f!(k); mas?.(k.P, k.d, hueco(g)); } });
/** Puerta de casa; el umbral queda a ras de la acera. */
export const pta = (a: number, b: number, y1: number, tipo: number, c: string, jamba: string, o: { y0?: number; cortina?: string; rec?: [number, string] } = {}): Pz => ({ s: (a + b) / 2, puerta: 1, h: [a, b, o.y0 ?? 0.06, y1], f: ({ P, m, d }, y) => { const q: Hueco = { a, b, y0: y + (o.y0 ?? 0.06), y1: y + y1 }; if (o.rec) recercado(d, P, q, o.rec[0], o.rec[1], true, 0.02); puertaR(m, d, P, q, tipo, c, jamba, a * 7 + b, o.cortina); } });
/** Portón de chapa grecada: hojas, puerta de paso, montante de cristales y pernios. */
export const chapa = (h: Cuatro, c: string, jamba: string, o: { hojas?: number[]; paso?: Cuatro; montante?: [number, number]; lisa?: number; greca?: number; prof?: number; marco?: string } = {}): Pz => ({ s: (h[0] + h[1]) / 2, h, puerta: 1, f: ({ P, m, d }, y) => { const [a, b, y0, y1] = en(h, y), D = o.prof ?? 0.12, q = atras(P, -D), osc = tono(c, 0.5, 0).multiplyScalar(0.72), mt = o.montante, t = mt ? y1 - mt[0] : y1, ba = y0 + (o.lisa ?? 0);
  caja_(m, P, { a, b, y0, y1 }, D, jamba, c, MAT.plastico, '#9b9488');
  const g = o.greca ?? 0.12, n = Math.round((b - a - 0.08) / g); if (g) d.con(MAT.metal, () => { for (let k = 0; k < n; k++) { const s = a + 0.04 + ((b - a - 0.08) * (k + 0.5)) / n, w = g * 0.24, c2 = matiz(c, azar(k * 3 + a), 0.05), z = 0.026, L = (s0: number, v0: number, s1: number, v1: number, l: number) => d.quad(q.en(s0, ba + 0.03, v0), q.en(s1, ba + 0.03, v1), q.en(s1, t - 0.03, v1), q.en(s0, t - 0.03, v0), c2, [P.nx + P.ux * l, 0, P.nz + P.uz * l]); L(s - w - 0.012, 0.002, s - w, z, -1.4); L(s - w, z, s + w, z, 0); L(s + w, z, s + w + 0.012, 0.002, 1.4); } });
  d.con(MAT.metal, () => { const M = o.marco ?? c; for (const [s0, s1, i, j] of [[a, a + 0.05, y0, y1], [b - 0.05, b, y0, y1], [a, b, y1 - 0.05, y1], [a, b, t - 0.04, t]]) q.caja(d, s0, s1, i, j, 0, 0.045, M); if (o.lisa) q.caja(d, a, b, y0 + 0.01, ba, 0, 0.03, tono(c, 0.5, 0).multiplyScalar(0.86));
    for (const s of o.hojas ?? [(a + b) / 2]) { q.caja(d, s - 0.022, s + 0.022, y0 + 0.02, t - 0.04, 0, 0.04, M); q.plano(d, s - 0.004, s + 0.004, y0 + 0.02, t - 0.04, 0.046, osc); }
    for (const s of [a + 0.012, b - 0.012]) for (const f of [0.14, 0.5, 0.86]) q.caja(d, s - 0.014, s + 0.014, y0 + (t - y0) * f - 0.05, y0 + (t - y0) * f + 0.05, 0.04, 0.066, osc);
    if (o.paso) { const [e, f, i, j] = en(o.paso, y); for (const [s0, s1, u, w] of [[e, e + 0.02, i, j], [f - 0.02, f, i, j], [e, f, j - 0.02, j], [e, f, i, i + 0.02]]) q.caja(d, s0, s1, u, w, 0.02, 0.036, osc); q.caja(d, e + 0.06, e + 0.1, i + 0.92, i + 1.06, 0.03, 0.05, '#3b3a38'); tubo(d, [q.en(e + 0.08, i + 1.0, 0.05), q.en(e + 0.08, i + 1.0, 0.08), q.en(e + 0.2, i + 1.0, 0.08)], 0.009, '#8f8c84', 5); } });
  if (mt) { m.con(MAT.vidrio, () => q.plano(m, a + 0.05, b - 0.05, t, y1 - 0.05, 0.006, '#39434a')); d.con(MAT.metal, () => { for (let k = 1; k < mt[1]; k++) { const s = a + ((b - a) * k) / mt[1]; q.caja(d, s - 0.02, s + 0.02, t, y1 - 0.04, 0, 0.04, o.marco ?? c); } }); } } });
export const hilo = (l: P2[], r = 0.011, v = 0.03): Pz => pz(l.reduce((q, p) => q + p[0], 0) / l.length, ({ P, d }, y) => d.con(MAT.plastico, () => tubo(d, l.map(([s, h]) => P.en(s, y + h, v)), r, CABLE, 5)));
/** Mazo de cables grapado, con su comba. */
export const mazo = (a: number, b: number, h0: number, h1: number, n = 2): Pz => pz((a + b) / 2, ({ P, d }, y) => d.con(MAT.plastico, () => { const N = Math.max(4, Math.round((b - a) / 0.4)); for (let c = 0; c < n; c++) tubo(d, Array.from({ length: N + 1 }, (_, i) => P.en(a + ((b - a) * i) / N, y + h0 + ((h1 - h0) * i) / N + c * 0.026 - 0.025 * Math.abs(Math.sin(i * 1.3 + c)), 0.028 + 0.012 * (c % 2))), 0.011, CABLE, 4); for (let i = 1; i < N; i += 2) P.caja(d, a + ((b - a) * i) / N - 0.012, a + ((b - a) * i) / N + 0.012, y + h0 + ((h1 - h0) * i) / N - 0.05, y + h0 + ((h1 - h0) * i) / N + 0.05, 0, 0.014, '#6b665f'); }));
export const tubería = (s: number, y0: number, y1: number, c: string, r = 0.045): Pz => pz(s, ({ P, m, d }, y) => { m.con(MAT.metal, () => tubo(m, [P.en(s, y + y1, 0.075), P.en(s, y + y0 + 0.13, 0.075), P.en(s, y + y0, 0.17)], r, c, 8)); d.con(MAT.metal, () => { for (let h = y0 + 0.7; h < y1; h += 1.6) P.caja(d, s - r - 0.014, s + r + 0.014, y + h, y + h + 0.03, 0, 0.128, tono(c, 0.3, 0.1)); }); });
export const portal = (s: number, h: number, t: string): Pz => pz(s, ({ P, d }, y) => { const w = 0.06 * t.length + 0.07; d.con(MAT.plastico, () => { P.caja(d, s - w / 2, s + w / 2, y + h - 0.075, y + h + 0.075, 0, 0.012, '#4a639a'); P.plano(d, s - w / 2 + 0.012, s + w / 2 - 0.012, y + h - 0.063, y + h + 0.063, 0.019, '#eeece4'); }); letras(d, P, t, s, y + h - 0.042, 0.084, 0.055 * t.length, 0.0255, '#2f4a86'); });
export const caja = (s: number, h: number, w: number, a: number, v: number, c: string): Pz => pz(s, (k, y) => cajita(s, y + h, w, a, v, c).f!(k));
/** Buzón de chapa con su tejadillo. */
export const buzon = (s: number, h: number, c: string): Pz => pz(s, ({ P, d }, y) => d.con(MAT.metal, () => { P.caja(d, s - 0.14, s + 0.14, y + h - 0.17, y + h + 0.14, 0, 0.1, c); P.caja(d, s - 0.16, s + 0.16, y + h + 0.14, y + h + 0.165, 0, 0.13, tono(c, 0.2, 0.1)); P.plano(d, s - 0.09, s + 0.09, y + h + 0.06, y + h + 0.085, 0.107, '#1d1c1b'); }));
/** Rosetón de abanico de una reja: radios desde el centro de abajo. */
export const abanico = (sb: number) => (P: Pared, d: Malla, q: Hueco) => { const c = '#5b534c', v = 0.05, R = Math.max(q.b - q.a, q.y1 - q.y0), cy = q.y0 + 0.16; d.con(MAT.metal, () => { for (const [a, b, i, j] of [[q.a, q.b, q.y0 + 0.02, q.y0 + 0.045], [q.a, q.b, q.y1 - 0.045, q.y1 - 0.02], [q.a, q.a + 0.025, q.y0, q.y1], [q.b - 0.025, q.b, q.y0, q.y1]]) P.caja(d, a, b, i, j, v - 0.012, v + 0.012, c);
  for (let k = 0; k <= 18; k++) { const t = (Math.PI * k) / 18, x = Math.cos(t), z = Math.sin(t), l = Math.min(R, x > 0.01 ? (q.b - sb) / x : x < -0.01 ? (sb - q.a) / -x : 9, z > 0.01 ? (q.y1 - 0.03 - cy) / z : 9); if (l > 0.25) tubo(d, [P.en(sb + x * 0.13, cy + z * 0.13, v), P.en(sb + x * l, cy + z * l, v)], 0.0075, c, 4); }
  for (const r of [0.08, 0.13]) tubo(d, Array.from({ length: 13 }, (_, i) => P.en(sb + Math.cos((Math.PI * i) / 12) * r, cy + Math.sin((Math.PI * i) / 12) * r, v)), 0.0075, c, 4); }); };
/** Reja de barrotes con rizos: `n` parejas de volutas a media altura. */
const rizada = (c: string, n: number, paso = 0.11) => (P: Pared, d: Malla, q: Hueco) => { rejilla(P, d, q, 0.055, c, paso, false, 0.03); d.con(MAT.metal, () => { const my = (q.y0 + q.y1) / 2; for (let k = 0; k < n; k++) for (const [e, f] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const s = q.a + ((q.b - q.a) * (k + 0.5)) / n; tubo(d, Array.from({ length: 11 }, (_, i) => { const t = (i / 10) * 4.6, r = 0.085 * (1 - i / 13); return P.en(s + e * (0.09 + Math.cos(t + 3.14) * r), my + f * (0.17 + Math.sin(t) * r), 0.066); }), 0.006, c, 4); } }); };
/** Reja de cuadros con rombos en la faja de en medio. */
export const rombos = (c: string) => (P: Pared, d: Malla, q: Hueco) => { rejilla(P, d, q, 0.055, c, 0.13, false, 0.02); d.con(MAT.metal, () => { const my = (q.y0 + q.y1) / 2; for (const f of [0.35, 0.65]) { const s = q.a + (q.b - q.a) * f; tubo(d, [[0, 0.13], [0.13, 0], [0, -0.13], [-0.13, 0], [0, 0.13]].map(([x, z]) => P.en(s + x, my + z, 0.07)), 0.007, c, 4); } }); };
/** Balcón o antepecho de barrotes abombados. */
export const abombado = (P: Pared, d: Malla, a: number, b: number, y: number, alto: number, v: number, costados: boolean) => d.con(MAT.metal, () => { const p = (t: number) => 0.13 * Math.sin(Math.PI * Math.min(1, (1 - t) * 1.45)) * (t < 0.98 ? 1 : 0), H = [0, 0.12, 0.25, 0.4, 0.6, 0.8, 1]; const una = (s: number, w: number, dir: [number, number]) => tubo(d, H.map((t) => P.en(s + dir[0] * p(t), y + 0.05 + t * (alto - 0.08), w + dir[1] * p(t))), 0.0085, HIERRO, 4);
  const n = Math.round((b - a) / 0.135); for (let k = 0; k <= n; k++) { const s = a + ((b - a) * k) / n; una(s, v, [0, 1]); if (k < n) tubo(d, [P.en(s + 0.012, y + 0.05 + alto * 0.42, v + 0.13), P.en(s + (b - a) / n / 2, y + 0.05 + alto * 0.5, v + 0.12), P.en(s + (b - a) / n - 0.012, y + 0.05 + alto * 0.42, v + 0.13)], 0.006, HIERRO, 3); }
  if (costados) for (const [s, e] of [[a, -1], [b, 1]]) for (let q = 0.1; q < v - 0.05; q += 0.135) una(s, q, [e * 0.6, 0]);
  for (const h of [0.03, alto - 0.03]) { P.caja(d, a - 0.02, b + 0.02, y + h, y + h + 0.03, v - 0.018, v + 0.018, HIERRO); if (costados) for (const s of [a - 0.02, b - 0.01]) P.caja(d, s, s + 0.03, y + h, y + h + 0.03, 0, v, HIERRO); else for (const s of [a - 0.02, b]) P.caja(d, s, s + 0.02, y + h, y + h + 0.03, 0, v, HIERRO); } });
/** Zócalo de plaquetas de piedra en hiladas, con la junta a la vista. */
export const plaquetas = (a: number, b: number, h: number, cs: string[], junta: string, an = 0.3, al = 0.15): Pz => pz((a + b) / 2, ({ P, m, vanos, pie }, y) => { const y0 = Math.min(pie(a + 0.05), pie(b - 0.05)) - 0.1, V = [...(vanos as Cuatro[])]; m.con(MAT.enfoscado, () => { for (const r of libres(a, b, y0, y + h, V)) P.caja(m, r.a, r.b, r.y0, r.y1, 0, 0.012, junta); }); m.con(MAT.piedra, () => { const F = Math.max(1, Math.round((y + h - y0) / al)), g = (y + h - y0) / F; for (let f = 0; f < F; f++) for (let s = a - an * azar(f * 7 + a), k = 0; s < b; k++) { const w = an * (0.6 + 0.8 * azar(k * 5 + f * 11 + a)); for (const r of libres(Math.max(a, s), Math.min(b, s + w), y0 + f * g, y0 + (f + 1) * g, V)) if (r.b - r.a > 0.04 && r.y1 - r.y0 > 0.04) P.caja(m, r.a + 0.006, r.b - 0.006, r.y0 + 0.006, r.y1 - 0.006, 0.01, 0.022 + 0.008 * azar(k * 3 + f), matiz(cs[Math.floor(azar(k * 13 + f * 5 + a) * cs.length)], azar(k + f * 3), 0.1)); s += w; } }); });
/** Zócalo de losas irregulares. */
export const losas = (a: number, b: number, h: number, cs: string[], junta: string, tam = 0.36): Pz => pz((a + b) / 2, ({ Q, m, d, pie }, y) => { const y0 = Math.min(pie(a + 0.05), pie(b - 0.05)) - 0.12; obra(m, d).losas(Q, a, b, y0 - Q.y, y + h - Q.y, 0.006, cs, tam, 0.012, junta); });
/** Aparato de aire acondicionado sobre palomillas. */
export const aire = (s: number, h: number): Pz => pz(s, ({ P, m, d }, y) => { const q = y + h; m.con(MAT.plastico, () => P.caja(m, s - 0.42, s + 0.42, q, q + 0.58, 0.1, 0.4, '#e2e0da')); d.con(MAT.plastico, () => { for (let k = 0; k < 8; k++) { const r = 0.05 + k * 0.024; tubo(d, Array.from({ length: 17 }, (_, i) => P.en(s - 0.1 + Math.cos(i * 0.3927) * r, q + 0.29 + Math.sin(i * 0.3927) * r, 0.407)), 0.004, '#8c8c88', 3); } }); d.con(MAT.metal, () => { for (const t of [s - 0.3, s + 0.3]) { P.caja(d, t - 0.018, t + 0.018, q - 0.04, q, 0, 0.42, '#b9b8b2'); tubo(d, [P.en(t, q - 0.02, 0.4), P.en(t, q - 0.3, 0.01)], 0.012, '#b9b8b2', 4); } }); });
/** Desconchón o remiendo de contorno irregular. */
export const roto = (s: number, h: number, rx: number, ry: number, c: string, n: number): Pz => pz(s, ({ P, m, vanos }, y) => { const p = (k: number): P2 => { const t = (k / 18) * 6.2832, r = 0.72 + 0.4 * azar((k % 18) * 3.7 + n); return [s + Math.cos(t) * rx * r, y + h + Math.sin(t) * ry * r]; }; if ((vanos as Cuatro[]).some((v) => v[0] < s + rx && v[1] > s - rx && v[2] < y + h + ry && v[3] > y + h - ry)) return; m.con(MAT.enfoscado, () => { for (let k = 0; k < 18; k++) { const [a, b] = p(k), [e, f] = p(k + 1); m.tri(P.en(s, y + h, 0.004 + (n % 5) * 0.0012), P.en(a, b, 0.004 + (n % 5) * 0.0012), P.en(e, f, 0.004 + (n % 5) * 0.0012), c, [P.nx, 0, P.nz]); } }); });
export const balc = (a: number, b: number, h: number, v: number, alto: number, losa: string, centro = false): Pz => pz((a + b) / 2, ({ P, m, d }, y) => balcon(P, m, d, a, b, y + h, v, alto, losa, centro));
/** Marco pintado alrededor de una ventana solo en parte: dintel y jambas cortas. */
const franja = placa;

// ---------- las casas ----------
const PIED = ['#cbb79a', '#bfa484', '#d8cbb2', '#b88f66', '#c9ad8a', '#a8977f'], PLAQ = ['#e0cfab', '#d3b98f', '#c9a877', '#e6dac0', '#bf9a6a', '#d8c6a4'], AZUL = ['#8d949c', '#9c9a90', '#7f8891', '#a89f8f', '#949083'];
const VERDE = '#a7b292', ROJO = '#da9890', CREMA = '#f3e9cf', BLANCO = '#f7f5f1', GRANA = '#b7625e', NARANJA = '#d69f86';
let CASAS: Casa[] | null = null;
const casas = (): Casa[] => (CASAS ??= [
  // 58: planta alta verde con tableros de ladrillo claro y balcón corrido; portón verde liso
  { ids: ['4453237XL7545C_part1'], a: [-27.4, -28.1], b: [-19.9, -19.2], p: [
    vana([0.6, 1.2, 1.65, 2.65], { jamba: BLANCO, carp: '#8c8f8c', alf: '#b58c74', prof: 0.16 }, rizada('#4a4744', 1)), franja(0.5, 1.3, 2.66, 2.76, 0.03, '#b58c74', MAT.barro),
    pta(2.34, 3.3, 2.3, 3, '#6b4a34', BLANCO, { cortina: '#ad8a68' }), portal(2.82, 2.42, '58'), buzon(1.7, 1.58, '#3b3a36'),
    chapa([3.75, 7.22, 0.03, 2.92], '#2f5d50', '#d8bda2', { hojas: [4.62, 5.45], paso: [6.0, 6.8, 0.12, 2.0], greca: 0, marco: '#2a5347' }),
    { s: 9.22, h: [8.72, 9.76, 1.47, 2.2], f: ({ P, m, d }, y) => { const J = '#d6ad8c', c: Hueco = { a: 8.72, b: 9.76, y0: y + 1.47, y1: y + 2.2 }; caja_(m, P, c, 0.24, J, '#3b3f3f', MAT.vidrio); d.con(MAT.metal, () => { for (let k = 0; k <= 6; k++) barra(d, P, 8.8 + k * 0.105, y + 1.5, y + 2.18, -0.16, 0.008, '#5a4238'); }); m.con(MAT.enfoscado, () => { for (let k = 0; k < 12; k++) { const e = (t: number): V3 => P.en(9.24 + Math.cos(t) * 0.52, y + 2.2 + Math.sin(t) * 0.36, 0.006), A = (k * Math.PI) / 12; m.tri(P.en(9.24, y + 2.2, 0.006), e(A), e(A + Math.PI / 12), J, [P.nx, 0, P.nz]); } P.caja(m, 8.66, 8.72, y + 1.42, y + 2.2, 0, 0.012, J); P.caja(m, 9.76, 9.82, y + 1.42, y + 2.2, 0, 0.012, J); }); } },
    caja(8.6, 1.74, 0.2, 0.32, 0.03, '#a9aca8'), caja(8.66, 3.06, 0.2, 0.32, 0.1, '#e4e2dc'), hilo([[8.62, 1.9], [8.62, 2.9]]), mazo(8.7, 11.6, 3.1, 3.12), hilo([[8.76, 2.9], [8.95, 2.75], [9.0, 3.1]]),
    // balcón corrido con pilarillo de ladrillo a la derecha
    pz(4, ({ P, m, d }, y) => { m.con(MAT.enfoscado, () => { P.caja(m, 0.02, 7.95, y + 3.22, y + 3.62, 0, 0.82, VERDE); m.quad(P.en(0.02, y + 3.215, 0), P.en(7.95, y + 3.215, 0), P.en(7.95, y + 3.215, 0.82), P.en(0.02, y + 3.215, 0.82), '#bcc4a8', [0, -1, 0]); }); m.con(MAT.barro, () => { P.caja(m, 0.02, 7.95, y + 3.62, y + 3.69, 0, 0.85, PARDO); P.caja(m, 7.66, 7.95, y + 3.69, y + 4.86, 0.5, 0.82, PARDO); P.caja(m, 7.6, 8.01, y + 4.86, y + 4.94, 0.44, 0.88, '#9a6e58'); });
      antepecho(P, d, 0.05, 7.64, y + 3.7, 1.02, HIERRO, false, 0.76); d.con(MAT.metal, () => { for (let s = 0.62; s < 7.4; s += 0.62) tubo(d, [[0, 0.16], [0.055, 0.32], [0.055, 0.62], [0, 0.8], [-0.055, 0.62], [-0.055, 0.32], [0, 0.16]].map(([x, z]) => P.en(s + x, y + 3.72 + z, 0.78)), 0.008, HIERRO, 4); }); }),
    tablero(0.18, 3.28, 3.7, 5.62), tablero(3.72, 7.42, 3.7, 5.62), tablero(7.9, 11.36, 3.34, 5.6),
    vana([0.42, 1.0, 4.25, 5.2], { jamba: PARDO, carp: ALU, per: 0.2, cPer: '#c9d3da' }), vana([1.72, 2.82, 3.74, 5.24], { jamba: PARDO, carp: ALU, per: 0.45, cPer: '#c9d3da' }), vana([4.18, 5.38, 4.22, 5.22], { jamba: PARDO, carp: ALU, per: 0.3, cPer: '#c9d3da' }), vana([5.9, 7.12, 3.74, 5.24], { jamba: PARDO, carp: ALU, per: 0.45, cPer: '#c9d3da' }), vana([9.42, 10.56, 4.14, 5.14], { jamba: PARDO, carp: ALU, per: 0.5, cPer: '#c9d3da', alf: PARDO }),
    sardinel(9.38, 10.6, 3.5, 0.55, PARDO, 0.03), sardinel(9.38, 10.6, 5.2, 0.26, PARDO, 0.03), sardinel(4.14, 5.42, 3.84, 0.34, PARDO, 0.03), sardinel(0.4, 2.86, 5.27, 0.22, PARDO, 0.03), sardinel(4.14, 7.16, 5.27, 0.22, PARDO, 0.03),
    pz(5.8, ({ P, m }, y) => lienzo(P, m, 48, { a: 0, b: 11.6, y0: y + 6.05, y1: y + 6.72 }, 0.02, LADC)), sardinel(0, 11.6, 5.98, 0.11, PARDO, 0.045), almenado(0.1, 11.5, 6.34, PARDO), tubería(11.5, 0.02, 6.2, '#4b3b36', 0.04) ] },
  // 56: cemento visto, cierre blanco, porche alto con baranda amarilla
  { ids: ['4453233XL7545C_part1'], a: [-19.9, -19.2], b: [-17.7, -16.2], p: [
    placa(0.62, 0.94, 0.1, 2.36, 0.012, '#ddd6c8'), placa(3.12, 3.42, 0.1, 2.3, 0.012, '#e3ded3'), placa(0.62, 3.42, 2.3, 2.4, 0.012, '#cfc5b3'),
    chapa([0.94, 3.12, 0.04, 2.28], '#a3705c', '#c9bba6', { montante: [0.34, 2], lisa: 0.5, greca: 0.2, marco: '#6b3530' }),
    placa(0.98, 2.98, 3.42, 4.9, 0.03, '#efeee9', MAT.plastico), placa(0.95, 3.01, 4.84, 4.92, 0.05, '#d9d8d2', MAT.metal), pz(1.98, ({ P, d }, y) => d.con(MAT.plastico, () => { for (let k = 1; k < 26; k++) P.plano(d, 1.0, 2.96, y + 3.42 + k * 0.055, y + 3.428 + k * 0.055, 0.0365, '#d3d1ca'); })),
    { s: 2.04, h: [1.08, 3.0, 5.93, 6.3], f: ({ P, m, d }, y) => { caja_(m, P, { a: 1.08, b: 3.0, y0: y + 5.93, y1: y + 6.3 }, 0.55, '#a3957f', '#5a5148', MAT.enfoscado); d.con(MAT.metal, () => { for (const h of [6.02, 6.26]) P.caja(d, 1.08, 3.0, y + h, y + h + 0.03, -0.06, -0.03, '#c9b04a'); for (const s of [1.7, 2.35]) P.caja(d, s, s + 0.025, y + 5.93, y + 6.26, -0.06, -0.03, '#c9b04a'); }); } },
    portal(0.74, 1.9, '56'), caja(0.74, 1.62, 0.09, 0.09, 0.02, '#3d3d3d'), placa(0.42, 0.88, 0.62, 0.96, 0.03, '#d9d3cb', MAT.plastico, true), placa(3.16, 3.36, 1.68, 1.72, 0.03, '#2b2a29', MAT.metal, true),
    tubería(0.3, 0.03, 5.5, '#a7a59f', 0.05), mazo(0, 3.72, 3.18, 3.15), hilo([[3.62, 2.5], [3.6, 3.3], [3.66, 4.4], [3.6, 5.8]], 0.02), roto(3.2, 2.42, 0.13, 0.12, '#b0664c', 3) ] },
  // 54: cal vieja, portón de chapa verdosa y ventana honda de cuarterones
  { ids: ['4453232XL7545C_part1'], a: [-17.7, -16.2], b: [-15.1, -12.8], p: [
    placa(0.0, 4.0, 2.76, 3.02, 0.014, '#a39c90', MAT.hormigon), placa(0.0, 0.33, 0.0, 2.76, 0.014, '#a39c90', MAT.hormigon), placa(3.72, 4.0, 0.0, 2.76, 0.014, '#a39c90', MAT.hormigon),
    chapa([0.34, 3.71, 0.04, 2.75], '#b3c283', '#a39c90', { hojas: [1.32, 2.24], greca: 0.075, prof: 0.08, marco: '#a3b176' }),
    { s: 2.13, h: [1.55, 2.7, 3.94, 5.04], f: ({ P, m, d }, y) => { const q: Hueco = { a: 1.55, b: 2.7, y0: y + 3.94, y1: y + 5.04 }, v = -0.36; caja_(m, P, q, 0.4, '#d9d3c6', '#30373b', MAT.vidrio); d.con(MAT.madera, () => { for (const [a, b] of [[1.55, 2.12], [2.13, 2.7]]) { for (const [s, t] of [[a, a + 0.06], [b - 0.06, b]]) P.caja(d, s, t, q.y0, q.y1, v, v + 0.05, '#5d4438'); for (const h of [0, 0.44, 1.02]) P.caja(d, a, b, q.y0 + h, q.y0 + h + 0.07, v, v + 0.05, '#5d4438'); } P.caja(d, 2.19, 2.64, q.y0 + 0.5, q.y0 + 1.02, v, v + 0.03, '#6b5042'); P.caja(d, 2.24, 2.59, q.y0 + 0.57, q.y0 + 0.95, v + 0.03, v + 0.045, '#7a5d4c'); }); d.con(MAT.metal, () => P.caja(d, 1.52, 2.73, q.y0 + 0.06, q.y0 + 0.085, 0.01, 0.035, '#5b5550')); } },
    { s: 2.12, h: [1.9, 2.35, 5.68, 5.98], f: ({ P, m }, y) => caja_(m, P, { a: 1.9, b: 2.35, y0: y + 5.68, y1: y + 5.98 }, 0.25, '#a59a8a', '#27231f', MAT.madera) },
    caja(0.14, 3.13, 0.28, 0.3, 0.1, '#ddd9d0'), caja(0.5, 3.14, 0.14, 0.2, 0.08, '#8fa8bf'), mazo(0, 4.28, 3.36, 3.33, 3), hilo([[0.1, 3.3], [0.04, 3.9], [0.1, 4.6], [0.2, 4.2], [0.18, 3.35]]), hilo([[1.4, 5.3], [2.4, 5.15], [4.2, 4.92]], 0.007),
    roto(0.35, 5.45, 0.13, 0.22, '#c9a98f', 2), roto(2.2, 3.1, 0.05, 0.05, '#4a3a30', 4) ] },
  // 52: ocre con recercados y esquinas blancos, reja rizada blanca y zócalo de losas
  { ids: ['4453231XL7545C_part1'], a: [-15.1, -12.8], b: [-13.6, -10.7], p: [
    losas(0.02, 2.56, 0.84, PIED, '#c4b59b', 0.34), placa(0, 0.2, 0.84, 5.95, 0.016, BLANCO), placa(2.4, 2.58, 2.55, 5.95, 0.016, BLANCO), placa(2.2, 2.58, 0.84, 2.55, 0.02, BLANCO), placa(0.2, 2.4, 5.7, 5.78, 0.016, '#d3a964'),
    vana([0.78, 1.46, 3.84, 4.76], { jamba: BLANCO, carp: '#c9bdb4', per: 0.97, cPer: '#cdbcb4', rec: [0.13, BLANCO], alf: '#d9d3c8', prof: 0.16 }), vana([0.45, 1.5, 0.95, 2.02], { jamba: BLANCO, carp: ALU, per: 0.3, cPer: '#dfe0df', rec: [0.13, BLANCO], prof: 0.2 }, rizada('#dfe3e4', 3, 0.15)),
    placa(0.42, 0.84, 0.4, 0.7, 0.045, '#efeeea', MAT.plastico, true), mazo(0, 2.58, 3.33, 3.3, 1), hilo([[1.25, 3.3], [1.9, 4.4], [2.45, 5.3]], 0.008), hilo([[2.44, 5.6], [2.42, 3.3]]) ] },
  { ids: ['4453231XL7545C_part3'], a: [-13.6, -10.7], b: [-12, -9], p: [
    pz(1.1, ({ P, m }, y) => m.con(MAT.piedra, () => { for (let k = 0; k < 3; k++) P.caja(m, 0.55 - (k < 1 ? 0.12 : 0), 1.42 + (k < 1 ? 0.06 : 0), y - 0.15, y + 0.15 * (k + 1), 0, 0.42 - k * 0.14, ['#77736c', '#827d75', '#8b867d'][k]); })),
    pta(0.6, 1.35, 2.1, 2, '#8fa3b5', BLANCO, { y0: 0.46 }), losas(1.45, 2.3, 0.66, PIED, '#c4b59b', 0.32), portal(0.98, 2.28, '52'), buzon(1.5, 1.72, '#f0efec'), caja(0.4, 1.9, 0.12, 0.26, 0.04, '#d8b56c') ] },
  // 50 bajo: plaqueta de ladrillo, cenefa cerámica y losas claras
  { ids: ['4453230XL7545C_part1'], a: [-12, -9], b: [-8.7, -5.6], p: [
    losas(0.03, 4.7, 1.02, ['#d9c7ab', '#c79f74', '#e2d6c2', '#b98458', '#cfc3b0', '#d2b48d'], '#cfc6b4', 0.42),
    placa(0.04, 4.7, 2.1, 2.27, 0.02, '#e9e6de', MAT.plastico), pz(2.3, ({ P, d }, y) => d.con(MAT.plastico, () => { for (const h of [2.13, 2.23]) P.plano(d, 0.04, 4.7, y + h, y + h + 0.018, 0.0265, '#5d6670'); for (let k = 0; k < 31; k++) { const s = 0.12 + k * 0.15; d.tri(P.en(s - 0.05, y + 2.16, 0.0265), P.en(s + 0.05, y + 2.16, 0.0265), P.en(s, y + 2.22, 0.0265), '#7e8a94', [P.nx, 0, P.nz]); } })),
    { s: 0.72, h: [0.28, 1.14, 0.08, 2.04], puerta: 1, f: ({ P, m, d }, y) => { const q: Hueco = { a: 0.28, b: 1.14, y0: y + 0.08, y1: y + 2.04 }, v = -0.1; caja_(m, P, q, 0.12, '#b98a6c', '#f0efec', MAT.plastico, '#b0674a'); d.con(MAT.vidrio, () => { for (let k = 0; k < 4; k++) P.plano(d, 0.42 + k * 0.155, 0.51 + k * 0.155, y + 0.8, y + 1.95, v + 0.004, '#2c3437'); }); d.con(MAT.plastico, () => { for (const [a, b, i, j] of [[0.28, 0.34, 0.08, 2.04], [1.08, 1.14, 0.08, 2.04], [0.34, 1.08, 1.97, 2.04], [0.34, 1.08, 0.08, 0.2]]) P.caja(d, a, b, y + i, y + j, v, v + 0.04, '#f4f3f0'); }); d.con(MAT.metal, () => P.caja(d, 1.0, 1.03, y + 1.02, y + 1.16, v, v + 0.05, '#a8a9a7')); } },
    vana([2.4, 3.42, 1.04, 2.02], { jamba: '#b98a6c', carp: '#8a6a3c', per: 0.99, cPer: '#c79a3c', alf: '#b0563f', prof: 0.14 }, rizada('#3a3432', 3, 0.13)), caja(4.58, 1.56, 0.2, 0.28, 0.05, '#e6e5e0'), caja(4.6, 2.86, 0.22, 0.4, 0.12, '#e6e5e0'), placa(3.72, 4.12, 0.36, 0.66, 0.045, '#b9b6ae', MAT.metal, true) ] },
  // 50: bloque rojo con tableros de ladrillo claro y balcón corrido de fábrica
  { ids: ['4453229XL7545C_part2'], a: [-5.5, -2.1], b: [0.6, 4], p: [
    chapa([0.62, 3.56, 0.03, 2.72], '#e6e5e0', CREMA, { greca: 0.11, prof: 0.1, paso: [2.25, 3.05, 0.12, 1.9] }), chapa([5.5, 8.34, 0.03, 2.75], '#dddcd7', CREMA, { greca: 0.2, hojas: [6.35, 7.4], paso: [6.4, 7.35, 0.1, 2.0], prof: 0.14, marco: '#cfcdc6' }),
    { s: 4.55, h: [4.2, 4.88, 0.12, 2.86], puerta: 1, f: ({ P, m, d }, y) => { const q: Hueco = { a: 4.2, b: 4.88, y0: y + 0.12, y1: y + 2.86 }, v = -0.22; caja_(m, P, q, 0.26, CREMA, '#4b443a', MAT.vidrio, '#a65f50'); m.con(MAT.metal, () => P.caja(m, 4.2, 4.88, y + 0.12, y + 0.66, v, v + 0.04, '#dcdad3')); d.con(MAT.metal, () => { for (let k = 0; k <= 7; k++) P.caja(d, 4.22 + k * 0.088, 4.245 + k * 0.088, y + 0.66, y + 2.05, v, v + 0.03, '#7a5a40'); P.caja(d, 4.2, 4.88, y + 2.05, y + 2.15, v, v + 0.05, '#e4e2dc'); for (const s of [4.2, 4.84]) P.caja(d, s, s + 0.04, y + 0.12, y + 2.86, v, v + 0.05, '#e4e2dc'); });
      d.con(MAT.vidrio, () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) P.caja(d, 4.25 + i * 0.148, 4.385 + i * 0.148, y + 2.17 + j * 0.168, y + 2.325 + j * 0.168, v, v + 0.03, matiz(['#8f8a4e', '#a39a63', '#7c7a49'][(i + j * 3) % 3], azar(i * 5 + j), 0.2)); }); } },
    portal(4.66, 3.0, '50'), buzon(3.94, 1.52, '#8c4034'), caja(3.78, 2.95, 0.22, 0.36, 0.1, '#e8e4d6'), mazo(0.3, 8.4, 3.08, 3.1),
    // balcón de fábrica: losa roja, antepecho de ladrillo con almenas y albardilla
    pz(4.3, ({ P, m }, y) => { const V = 0.82, q = atras(P, V); m.con(MAT.enfoscado, () => { P.caja(m, 0.0, 8.6, y + 3.26, y + 3.55, 0, V + 0.02, ROJO); m.quad(P.en(0, y + 3.255, 0), P.en(8.6, y + 3.255, 0), P.en(8.6, y + 3.255, V), P.en(0, y + 3.255, V), CREMA, [0, -1, 0]); }); m.con(MAT.barro, () => P.caja(m, 0.0, 8.6, y + 3.55, y + 4.5, V - 0.12, V - 0.005, LADC)); lienzo(P, m, 48, { a: 0, b: 8.6, y0: y + 3.55, y1: y + 4.5 }, V + 0.002, LADC); m.con(MAT.barro, () => { for (const s of [0.0, 8.48]) P.caja(m, s, s + 0.12, y + 3.55, y + 4.5, 0, V, LADC); q.caja(m, 0, 8.6, 3.55 + y, y + 3.66, 0, 0.03, PARDO2); q.caja(m, -0.02, 8.62, y + 4.46, y + 4.55, -0.14, 0.04, PARDO2); for (const s of [-0.02, 8.5]) P.caja(m, s, s + 0.12, y + 4.46, y + 4.55, 0, V, PARDO2); for (const h of [3.7, 4.32]) for (let k = 0; k < 14; k++) q.caja(m, 0.2 + k * 0.61, 0.45 + k * 0.61, y + h, y + h + 0.1, 0, 0.045, matiz(PARDO2, azar(k * 3 + h), 0.15)); }); }),
    tablero(0.3, 3.86, 3.56, 5.66, LADC, PARDO2), tablero(4.16, 5.02, 3.56, 5.66, LADC, PARDO2), tablero(5.42, 8.56, 3.56, 5.6, LADC, PARDO2), tablero(0.28, 3.86, 6.16, 8.24, LADC, PARDO2), tablero(4.16, 5.04, 6.16, 8.24, LADC, PARDO2), tablero(5.4, 8.56, 6.12, 8.2, LADC, PARDO2),
    vana([0.98, 1.76, 3.6, 5.28], { jamba: PARDO2, carp: '#cfcabd', per: 0.9, cPer: '#c2a670' }), vana([2.36, 3.6, 3.6, 5.2], { jamba: PARDO2, carp: '#cfcabd', per: 0.99, cPer: '#c2a670' }), vana([5.6, 6.72, 3.6, 5.22], { jamba: PARDO2, carp: ALU }), vana([7.32, 8.2, 3.6, 5.22], { jamba: PARDO2, carp: ALU, sem: 9 }),
    vana([0.5, 1.48, 7.06, 8.06], { jamba: PARDO2, carp: '#cfcabd', per: 0.99, cPer: '#c2a670', alf: '#d8cfbc' }), vana([2.62, 3.7, 7.06, 8.02], { jamba: PARDO2, carp: '#cfcabd', per: 0.99, cPer: '#c2a670', alf: '#d8cfbc' }), vana([5.56, 6.5, 6.98, 7.98], { jamba: PARDO2, carp: ALU, alf: '#d8cfbc' }), vana([7.56, 8.42, 6.98, 7.98], { jamba: PARDO2, carp: ALU, alf: '#d8cfbc', sem: 9 }),
    aire(4.42, 5.62), tubería(8.55, 0.03, 8.2, '#e3e1da') ] },
  // 48: crema con recercados tostados
  { ids: ['4453228XL7545C_part3'], a: [0.6, 4], b: [4, 7.4], p: [
    pta(0.4, 1.76, 2.3, 3, '#6b5548', '#c9a58c', { rec: [0.14, '#b98368'], cortina: '#80593f' }), placa(0.42, 1.74, 0.06, 0.66, -0.03, '#8d8077', MAT.metal), pz(1.08, ({ P, d }, y) => d.con(MAT.metal, () => { P.caja(d, 0.42, 1.74, y + 0.07, y + 0.64, -0.04, -0.022, '#8d8077'); P.caja(d, 0.4, 1.76, y + 0.62, y + 0.66, -0.05, 0.0, '#75695f'); })), portal(1.08, 2.58, '48'), buzon(0.22, 1.52, '#5c7468'),
    vana([2.38, 3.5, 0.84, 2.14], { jamba: '#c9a58c', carp: ALU, per: 0.98, cPer: '#eeece6', rec: [0.13, '#b98368'] }, (P, d, q) => rejilla(P, d, q, 0.07, '#8f9493', 0.1, false, 0.02)), vana([1.2, 2.4, 3.62, 4.8], { jamba: '#e8dcc0', carp: '#b98f7a', per: 0.92, cPer: '#b9917c', rec: [0.12, '#b98368'] }, (P, d, q) => antepecho(P, d, q.a, q.b, q.y0, 0.42, '#6d625b', true, 0.03)), vana([0.8, 1.38, 6.62, 7.0], { jamba: '#e8dcc0', carp: '#5f5a50', rec: [0.12, '#b98368'], sem: 9 }),
    mazo(0.1, 4.8, 3.2, 3.16), hilo([[0.7, 3.15], [1.5, 2.86], [2.6, 2.85], [3.6, 3.12]], 0.007), hilo([[4.08, 3.2], [4.12, 5.2], [4.1, 6.6]], 0.016), tubería(0.07, 0.03, 7.1, '#efeee9') ] },
  // cochera blanca con montante de siete cristales
  { ids: ['4453208XL7545C_part2'], a: [4, 7.4], b: [6.8, 9.9], p: [
    chapa([0.28, 3.46, 0.04, 3.14], '#ccd6da', BLANCO, { montante: [0.42, 7], hojas: [1.5, 2.1], paso: [1.52, 2.08, 0.06, 2.6], greca: 0, prof: 0.1, marco: '#dbe0e1' }), pz(1.87, ({ P, d }, y) => d.con(MAT.metal, () => { for (const [a, b] of [[0.3, 1.48], [2.12, 3.44]]) P.caja(d, a, b, y + 1.36, y + 1.4, -0.1, -0.075, '#b6c0c4'); })),
    { s: 1.86, h: [1.46, 2.26, 3.72, 4.18], f: ({ P, m, d }, y) => { const q: Hueco = { a: 1.46, b: 2.26, y0: y + 3.72, y1: y + 4.18 }; caja_(m, P, q, 0.4, BLANCO, '#6b7274', MAT.vidrio); d.con(MAT.metal, () => P.caja(d, 1.9, 1.93, q.y0, q.y1, -0.39, -0.36, '#9a9c98')); } }, mazo(0, 3.75, 3.32, 3.36, 1) ] },
  // 46: revoco tostado con cenefas de árido y recercados blancos
  { ids: ['4453227XL7545C_part2'], a: [10.3, 13.1], b: [15.5, 18], p: [
    pz(3.5, ({ P, m, vanos, pie }, y) => m.con(MAT.hormigon, () => { for (const [a, b] of [[0.04, 3.85], [5.2, 6.95]]) for (const r of libres(a, b, Math.min(pie(a), pie(b)) - 0.1, y + 0.95, vanos as Cuatro[])) P.caja(m, r.a, r.b, r.y0, r.y1, 0, 0.018, '#a3927a'); })),
    vana([0.75, 1.98, 3.62, 4.98], { jamba: '#cdb698', carp: '#dedcd5', per: 0.95, cPer: '#ecebe7', alf: '#b08a6c' }, (P, d, q) => antepecho(P, d, q.a, q.b, q.y0, 0.36, '#e8e6e0', true, 0.06)), vana([4.5, 5.9, 3.62, 5.3], { jamba: '#cdb698', carp: '#dedcd5', per: 0.98, cPer: '#ecebe7', alf: '#b08a6c' }, (P, d, q) => antepecho(P, d, q.a, q.b, q.y0, 0.42, '#e8e6e0', true, 0.06)),
    placa(0.42, 0.7, 4.5, 5.2, 0.008, '#ddd0b8', MAT.hormigon), placa(2.03, 2.28, 4.5, 5.2, 0.008, '#ddd0b8', MAT.hormigon), placa(0.42, 2.28, 5.0, 5.2, 0.009, '#ddd0b8', MAT.hormigon),
    placa(1.35, 1.55, 0.86, 2.7, 0.022, BLANCO), placa(2.8, 3.02, 0.86, 2.7, 0.022, BLANCO), placa(1.55, 2.8, 2.5, 2.7, 0.022, BLANCO), placa(1.55, 2.8, 0.86, 1.02, 0.022, BLANCO), vana([1.55, 2.8, 1.02, 2.5], { jamba: BLANCO, carp: '#d8cfbd', per: 0.96, cPer: '#e2d3b0' }, (P, d, q) => rejilla(P, d, q, 0.05, '#b9793f', 0.13, true, 0.02)),
    placa(3.85, 4.1, 0.0, 2.36, 0.022, BLANCO), placa(4.96, 5.2, 0.0, 2.36, 0.022, BLANCO), placa(4.1, 4.96, 2.06, 2.36, 0.022, BLANCO), pta(4.1, 4.96, 2.06, 1, '#73828b', BLANCO), portal(4.5, 2.52, '46'), caja(4.05, 1.72, 0.24, 0.52, 0.06, '#e9e7e1'),
    { s: 1.22, h: [0.82, 1.65, 5.95, 6.42], f: ({ P, m }, y) => caja_(m, P, { a: 0.82, b: 1.65, y0: y + 5.95, y1: y + 6.42 }, 0.28, '#bda88c', '#6e685b', MAT.tela) }, { s: 5.3, h: [4.9, 5.7, 5.95, 6.42], f: ({ P, m }, y) => caja_(m, P, { a: 4.9, b: 5.7, y0: y + 5.95, y1: y + 6.42 }, 0.28, '#bda88c', '#453f38', MAT.madera) },
    mazo(0, 6.1, 3.42, 3.44, 3), hilo([[3.7, 2.3], [3.7, 2.85], [3.82, 2.92], [6.2, 2.9], [6.62, 2.94], [6.62, 6.4]], 0.018), caja(6.25, 3.4, 0.28, 0.52, 0.12, '#d5d3cc'), roto(3.35, 3.25, 0.2, 0.22, '#d9c7ab', 3), roto(5.6, 2.05, 0.2, 0.18, '#efe8da', 7), ...([[0, 1.34], [3.03, 3.84], [5.21, 7.1]] as P2[]).map(([a, b]) => placa(a, b, 1.0, 1.14, 0.007, '#dccfb7', MAT.hormigon)) ] },
  // 44: blanca y roja, balcón corrido con cenefa
  { ids: ['4453212XL7545C_part4'], a: [16.6, 16.7], b: [22.7, 20.1], p: [
    placa(0, 0.3, 1.0, 6.5, 0.012, GRANA), placa(6.68, 6.98, 1.0, 6.5, 0.012, GRANA),
    pta(1.56, 3.02, 2.3, 4, '#a3aba6', '#e6d8cc', { rec: [0.19, GRANA] }), pz(2.29, ({ P, d }, y) => d.con(MAT.tela, () => { for (let k = 0; k < 26; k++) P.caja(d, 1.6 + k * 0.054, 1.645 + k * 0.054, y + 0.12, y + 2.26, -0.09 + 0.012 * (k % 2), -0.07 + 0.012 * (k % 2), matiz('#9da5a0', azar(k * 3), 0.1)); })),
    placa(4.08, 4.28, 1.0, 2.7, 0.02, GRANA), placa(6.04, 6.24, 1.0, 2.7, 0.02, GRANA), placa(4.28, 6.04, 2.52, 2.7, 0.02, GRANA), vana([4.28, 6.04, 0.78, 2.52], { jamba: GRANA, carp: '#a08a5e', per: 0.97, cPer: '#ddcb97', alf: '#e2d8c8' }, rizada(HIERRO, 2, 0.13)),
    ...([[1.58, 2.9], [4.28, 5.62]] as P2[]).flatMap(([a, b]): Pz[] => [placa(a - 0.2, a, 3.06, 5.74, 0.018, GRANA), placa(b, b + 0.22, 3.06, 5.74, 0.018, GRANA), placa(a, b, 5.22, 5.74, 0.018, GRANA), vana([a, b, 3.04, 5.22], { jamba: '#e9e4dc', carp: '#5e564d', per: 0.97, cPer: '#e0cf9f', prof: 0.24 })]),
    balc(1.05, 6.45, 3.03, 0.55, 1.12, '#6f7678'), pz(3.75, ({ P, d }, y) => d.con(MAT.metal, () => { P.caja(d, 1.05, 6.45, y + 3.3, y + 3.314, 0.54, 0.56, HIERRO); for (let k = 0; k < 24; k++) { const s = 1.16 + k * 0.225; tubo(d, Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * 6.283; return P.en(s + Math.sin(t * 2) * 0.05, y + 3.18 + Math.cos(t) * 0.075, 0.55); }), 0.005, HIERRO, 3); } })),
    ...([[2.02, 2.56], [4.68, 5.2]] as P2[]).map(([a, b]) => vana([a, b, 6.0, 6.45], { jamba: '#e9e4dc', carp: '#5e564d', rec: [0.15, GRANA], sem: 9 })), pz(3.6, ({ P, d }, y) => d.con(MAT.metal, () => tubo(d, [[3.45, 4.1], [3.48, 4.9], [3.6, 5.1], [3.68, 5.3], [3.78, 5.34], [3.84, 5.2], [3.84, 4.2]].map(([s, h]) => P.en(s, y + h, 0.05)), 0.014, '#8d9294', 6))),
    portal(2.3, 2.66, '44'), buzon(1.12, 1.6, '#e8dc9a'), mazo(0, 6.98, 2.84, 2.7), hilo([[6.3, 2.75], [6.62, 3.6], [6.66, 4.6]]) ] },
  // 42: dos balcones pequeños y dos rejas
  { ids: ['4453226XL7545C_part1'], a: [22.7, 20.1], b: [28.8, 23.7], p: [
    pta(0.75, 1.62, 2.0, 3, '#7b5c46', '#d9c3a0', { cortina: '#a3805f' }), portal(1.15, 2.2, '42'), vana([3.8, 5.42, 0.8, 1.9], { jamba: '#d9c3a0', carp: '#b8ab8a', per: 0.97, cPer: '#e8dfbd' }, rombos(HIERRO)), placa(2.04, 2.42, 0.42, 0.72, 0.02, '#d9d6cf', MAT.plastico, true),
    ...([[1.8, 2.66, 1.26, 2.92], [4.06, 5.14, 3.74, 5.42]] as Cuatro[]).flatMap(([a, b, e, f]): Pz[] => [vana([a, b, 2.42, 4.34], { jamba: '#ddc9a8', carp: '#6b5a48', per: 0.98, cPer: '#e8dfbd', prof: 0.26 }), balc(e, f, 2.4, 0.42, 1.0, '#c7ab88', true)]),
    vana([1.8, 2.9, 5.55, 6.4], { jamba: '#ddc9a8', carp: '#8a7a64', per: 0.98, cPer: '#e8dfbd', prof: 0.26 }), vana([4.3, 5.5, 5.55, 6.4], { jamba: '#ddc9a8', carp: '#8a7a64', per: 0.98, cPer: '#e8dfbd', prof: 0.26 }),
    tubería(0.32, 0.03, 6.5, '#dcc7a2', 0.05), mazo(0, 6.9, 4.86, 4.82), mazo(0.2, 6.4, 2.26, 2.24, 1), hilo([[2.7, 4.34], [3.06, 4.3], [3.06, 2.3]], 0.008), hilo([[6.4, 2.24], [6.65, 2.6], [6.65, 2.95]]), caja(6.72, 3.12, 0.22, 0.26, 0.1, '#d6d3cb'), roto(0.5, 0.7, 0.14, 0.2, '#c9c4b8', 4), roto(0.55, 1.2, 0.1, 0.25, '#a7a3a0', 8) ] },
  // 40: ladrillo claro con balcón de losa corrido arriba y barrotes abombados
  { ids: ['4453225XL7545C_part3'], a: [27.2, 26], b: [30.7, 28.1], p: [
    losas(0.02, 3.0, 0.72, AZUL, '#8f8a7f', 0.4), sardinel(0.02, 4.06, 2.02, 0.3, '#c9ac83'), sardinel(0.75, 2.25, 4.22, 0.22, '#c09f78'), sardinel(0.02, 4.06, 4.62, 0.2, '#c9ac83'),
    vana([0.96, 2.04, 0.76, 1.94], { jamba: '#bf9f78', carp: '#d8d2c2', per: 0.6, cPer: '#e6dccb', alf: '#c9b390' }, (P, d, q) => abombado(P, d, q.a, q.b, q.y0, q.y1 - q.y0, 0.05, false)), vana([0.96, 2.04, 2.4, 4.2], { jamba: '#bf9f78', carp: '#d8c9b4', per: 0.5, cPer: '#ddc3a6' }, (P, d, q) => abombado(P, d, q.a, q.b, q.y0, 0.96, 0.05, false)),
    pta(3.04, 3.86, 1.98, 4, '#80604a', '#bf9f78'), pz(3.45, ({ P, d }, y) => { d.con(MAT.metal, () => P.caja(d, 3.02, 3.88, y + 0.04, y + 0.7, -0.05, -0.03, '#c4c6c4')); }), portal(3.44, 2.44, '40'), caja(3.86, 2.98, 0.24, 0.36, 0.11, '#efeeea'),
    pz(2, ({ P, m, d }, y) => { m.con(MAT.hormigon, () => { P.caja(m, 0.0, 4.08, y + 5.06, y + 5.3, 0, 0.95, '#b09b7f'); P.caja(m, 0.1, 3.98, y + 4.94, y + 5.06, 0, 0.8, '#bba486'); }); m.con(MAT.piedra, () => P.caja(m, 0, 4.08, y + 5.08, y + 5.27, 0.94, 0.965, '#a89f8b')); abombado(P, d, 0.05, 4.03, y + 5.3, 1.1, 0.8, true); }), vana([1.7, 2.92, 5.32, 6.75], { jamba: '#bf9f78', carp: '#e6e4dd', per: 0.55, cPer: '#efeeea' }),
    tubería(0.0, 0.03, 6.9, '#efeee9'), hilo([[3.95, 2.8], [4.02, 2.4], [3.96, 3.4], [4.03, 4.7]], 0.02) ] },
  // 38: cal con zócalo de plaqueta, balcón y puerta de cristales
  { ids: ['4453224XL7545C_part3'], a: [30.7, 28.1], b: [33.9, 29.9], p: [
    plaquetas(0.02, 3.65, 0.76, PLAQ, '#d9d3c4'), pta(2.14, 2.98, 1.76, 2, '#dcdcd8', '#e9e5dd'), vana([2.0, 2.92, 2.4, 4.1], { jamba: '#ddd6c9', carp: ALU, per: 0.98, cPer: '#e6e6e4', prof: 0.24 }), balc(1.4, 3.44, 2.36, 0.52, 1.14, '#b3aa9b'), vana([2.1, 2.8, 5.14, 5.66], { jamba: '#ddd6c9', carp: '#d6d0c4', per: 0.7, cPer: '#e3dccf', prof: 0.22 }),
    mazo(0, 3.67, 4.26, 4.62, 3), mazo(0, 1.35, 2.24, 2.2), hilo([[0.05, 2.15], [0.6, 1.85], [1.5, 2.1]], 0.007), hilo([[2.8, 5.1], [3.2, 4.0], [3.62, 2.4]], 0.006) ] },
  // entre el 38 y el 36: balconcillo, reja baja y ventanuco (anchos repartidos en el metro y medio de frente que da el Catastro)
  { ids: ['4453224XL7545C_part4'], a: [34.7, 29], b: [36, 29.8], p: [
    plaquetas(0.02, 1.5, 0.72, PLAQ, '#d9d3c4'), vana([0.42, 1.14, 1.0, 1.84], { jamba: '#e4ddd0', carp: '#c9b8a8', per: 0.98, cPer: '#d3b7a3' }, rizada('#a98f82', 1, 0.13)), vana([0.24, 0.84, 2.5, 4.16], { jamba: '#ddd6c9', carp: ALU, per: 0.98, cPer: '#e6e6e4', prof: 0.24 }), balc(0.1, 0.98, 2.44, 0.42, 0.94, '#b3aa9b'), vana([0.28, 0.8, 5.04, 5.52], { jamba: '#ddd6c9', carp: '#d6d0c4', per: 0.7, cPer: '#e3dccf', prof: 0.22 }), mazo(0, 1.53, 4.42, 4.52, 3), hilo([[1.05, 2.3], [1.1, 2.72], [1.5, 2.76]]) ] },
  // 36: gran reja de barrotes torneados
  { ids: ['4453223XL7545C_part4'], a: [36, 29.8], b: [39.1, 31.5], p: [
    plaquetas(0.02, 3.5, 0.7, PLAQ, '#d9d3c4'), { s: 1.6, h: [0.34, 2.86, 0.12, 1.94], puerta: 1, f: ({ P, m, d }, y) => { const q: Hueco = { a: 0.34, b: 2.86, y0: y + 0.12, y1: y + 1.94 }; caja_(m, P, q, 0.3, '#e4ddd0', '#c9b377', MAT.tela, '#a8593f'); d.con(MAT.metal, () => { for (const s of [0.36, 0.9, 1.48]) P.caja(d, s, s + 0.05, q.y0, q.y1, -0.28, -0.24, '#e6e4de'); for (let k = 0; k <= 20; k++) { const s = 0.38 + k * 0.122; tubo(d, [P.en(s, q.y0 + 0.03, 0.03), P.en(s, q.y1 - 0.03, 0.03)], 0.009, '#8a6a45', 4); for (const f of [0.25, 0.5, 0.75]) P.caja(d, s - 0.016, s + 0.016, q.y0 + 1.82 * f - 0.03, q.y0 + 1.82 * f + 0.03, 0.014, 0.046, '#8a6a45'); } for (const h of [0.04, 0.9, 1.76]) P.caja(d, 0.34, 2.86, q.y0 + h, q.y0 + h + 0.025, 0.018, 0.042, '#7a5c3b'); }); } },
    vana([0.84, 1.82, 3.32, 4.4], { jamba: '#e4ddd0', carp: ALU, per: 0.98, cPer: '#e6e6e4', prof: 0.22 }), vana([1.0, 1.72, 5.06, 5.54], { jamba: '#ddd6c9', carp: '#d6d0c4', per: 0.8, cPer: '#e3dccf', prof: 0.22 }), mazo(0, 3.1, 4.5, 4.62, 3), mazo(0, 3.0, 2.76, 2.9), hilo([[3.12, 2.85], [3.12, 5.1], [3.5, 5.16]], 0.02), caja(2.95, 3.12, 0.26, 0.28, 0.1, '#ddd9d0'), hilo([[3.1, 2.86], [3.2, 2.7], [3.45, 2.66], [3.48, 2.1]]) ] },
  // 34: blanca con restos de recercado ocre
  { ids: ['4453222XL7545C_part1'], a: [39.1, 31.5], b: [42.2, 33.2], p: [
    pta(0.86, 1.94, 2.42, 3, '#3f444a', '#e9e6df', { cortina: '#4b545d' }), placa(0.62, 0.84, 2.18, 2.64, 0.008, '#e8cf9f'), placa(1.96, 2.2, 2.18, 2.64, 0.008, '#e8cf9f'), placa(0.84, 1.96, 2.46, 2.64, 0.008, '#e8cf9f'), portal(1.36, 2.55, '34'),
    vana([0.86, 2.08, 3.3, 5.34], { jamba: '#e2ddd3', carp: '#5a4632', per: 0.99, cPer: '#a07a4c', prof: 0.18 }), balc(0.42, 2.36, 3.27, 0.45, 1.02, '#dfdbd2'), placa(0.6, 0.84, 4.9, 5.56, 0.008, '#eedbb4'), placa(2.1, 2.34, 4.9, 5.56, 0.008, '#eedbb4'),
    vana([1.46, 1.84, 6.0, 6.3], { jamba: '#e4ddd0', carp: '#b3aa98', prof: 0.24, sem: 9 }), caja(2.56, 1.72, 0.3, 0.32, 0.02, '#c9c3b8'), mazo(0, 3.1, 5.56, 5.52, 3), hilo([[3.08, 6.2], [3.1, 4.4], [3.06, 3.2], [2.9, 3.05]], 0.022), caja(2.84, 3.3, 0.2, 0.34, 0.06, '#e6e4de') ] },
  // siguiente: cemento visto arriba y cal abajo, ventanas con persiana dorada
  { ids: ['4453222XL7545C_part3'], a: [42.7, 32.7], b: [45.3, 35.1], p: [
    vana([0.26, 1.14, 0.62, 2.04], { jamba: '#dcd6ca', carp: '#a3834f', per: 0.98, cPer: '#c99a4e' }, (P, d, q) => rejilla(P, d, q, 0.05, '#4a4038', 0.13, false, 0.0)), vana([2.24, 3.06, 0.76, 2.1], { jamba: '#dcd6ca', carp: '#a3834f', per: 0.98, cPer: '#c99a4e' }, (P, d, q) => rejilla(P, d, q, 0.05, '#4a4038', 0.13, false, 0.0)), placa(0.18, 1.22, 2.06, 2.16, 0.02, '#a89c8a', MAT.hormigon), placa(2.16, 3.12, 2.12, 2.22, 0.02, '#a89c8a', MAT.hormigon),
    vana([1.12, 2.36, 3.76, 4.76], { jamba: '#c3bbad', carp: ALU, per: 0.98, cPer: '#f0efec', alf: '#d9d5cb', prof: 0.14 }), placa(1.02, 2.46, 4.8, 4.9, 0.03, '#c9c2b4', MAT.hormigon), { s: 1.78, h: [1.48, 2.08, 5.75, 6.2], f: ({ P, m }, y) => caja_(m, P, { a: 1.48, b: 2.08, y0: y + 5.75, y1: y + 6.2 }, 0.14, '#a39785', '#a5654c', MAT.barro) },
    placa(2.5, 3.0, 0.1, 0.5, 0.045, '#d3cec2', MAT.plastico, true), hilo([[0.0, 5.2], [0.9, 5.45], [1.7, 5.7], [2.6, 5.4], [3.5, 5.2]], 0.016) ] },
  // esquina de la calle Moyuela (n.º 7): rejas de abanico, recercados naranja y zócalo de placas
  { ids: ['4452622XL7545C_part3'], a: [52.5, 42.1], b: [55.8, 46.4], p: [
    placa(0, 0.2, 1.52, 6.1, 0.016, NARANJA), placa(5.26, 5.42, 1.52, 6.1, 0.016, NARANJA),
    pz(2.6, ({ P, m, vanos, pie }, y) => { const y0 = Math.min(pie(0.1), pie(5.3)) - 0.1, V = vanos as Cuatro[]; m.con(MAT.enfoscado, () => { for (const r of libres(0, 4.3, y0, y + 1.5, V)) P.caja(m, r.a, r.b, r.y0, r.y1, 0, 0.014, '#ece8e0'); }); m.con(MAT.hormigon, () => { for (const [h0, h1] of [[y0, y + 0.66], [y + 0.72, y + 1.42]]) for (let k = 0; k < 8; k++) for (const r of libres(0.02 + k * 0.54, 0.5 + k * 0.54, h0, h1, V)) if (r.b <= 4.32) P.caja(m, r.a, r.b, r.y0, r.y1, 0.01, 0.034, matiz('#cc967b', azar(k * 3 + h0), 0.08)); for (const r of libres(0, 4.3, y + 1.48, y + 1.6, V)) P.caja(m, r.a, r.b, r.y0, r.y1, 0, 0.045, '#cc967b'); }); }),
    ...([[1.0, 1.16, 1.12, 2.76], [3.04, 3.2, 1.12, 2.76], [1.16, 3.04, 2.6, 2.76]] as Cuatro[]).map(([a, b, i, j]) => placa(a, b, i, j, 0.05, NARANJA)), vana([1.16, 3.04, 1.2, 2.6], { jamba: '#e3d3c4', carp: '#6b6058', per: 0.5, cPer: '#ddd5c6', alf: '#d69f86' }, (P, d, q) => abanico(2.05)(P, d, q)),
    pta(4.36, 5.14, 2.36, 2, '#3f3d3c', '#a86a50', { y0: 0.36 }), placa(4.28, 5.24, 2.36, 2.44, 0.05, '#ded8cc', MAT.piedra), pz(4.75, ({ P, m }, y) => m.con(MAT.piedra, () => { P.caja(m, 4.3, 5.2, y - 0.14, y + 0.18, 0, 0.3, '#a39a8c'); P.caja(m, 4.34, 5.16, y + 0.18, y + 0.36, 0, 0.06, '#b0a798'); })),
    vana([1.04, 2.28, 3.56, 5.68], { jamba: '#e9e4da', carp: ALU, per: 0.98, cPer: '#e8dccb', rec: [0.15, NARANJA], prof: 0.2 }, (P, d, q) => abanico(1.3)(P, d, { ...q, y1: q.y0 + 1.0 })), vana([4.04, 5.08, 4.3, 5.42], { jamba: '#e9e4da', carp: ALU, per: 0.98, cPer: '#e8dccb', rec: [0.13, NARANJA], prof: 0.2 }), vana([1.3, 2.12, 5.96, 6.3], { jamba: '#e9e4da', carp: '#b59a80', per: 0.98, cPer: '#c0a78d', rec: [0.12, NARANJA] }),
    mazo(0.05, 5.4, 5.84, 5.62, 3), tubería(5.36, 1.6, 6.2, '#b9694a', 0.04), caja(5.2, 3.44, 0.24, 0.32, 0.1, '#e9e7e1') ] },
  // cochera gris azulada
  { ids: ['4452622XL7545C_part2'], a: [58.7, 50.1], b: [61.4, 52.6], p: [
    chapa([0.46, 3.08, 0.03, 2.93], '#7d8894', '#e9e4da', { greca: 0.085, prof: 0.1, paso: [1.0, 1.72, 0.1, 2.2], marco: '#6f7a86' }), tubería(0.05, 0.03, 3.1, '#4b3b36', 0.04) ] },
  // 30: cancela de forja
  { ids: ['4452620XL7545C_part1'], a: [61.4, 52.6], b: [63.1, 54.2], p: [
    { s: 1.22, h: [0.5, 1.94, 0.04, 2.48], puerta: 1, f: ({ P, m, d }, y) => { const q: Hueco = { a: 0.5, b: 1.94, y0: y + 0.04, y1: y + 2.48 }; caja_(m, P, q, 0.5, '#e2e0db', '#5d666b', MAT.vidrio, '#a9a49a'); rejilla(P, d, { a: 0.52, b: 1.92, y0: q.y0 + 0.02, y1: q.y1 - 0.02 }, 0.01, HIERRO, 0.17, false, 0); d.con(MAT.metal, () => { for (let k = 0; k < 4; k++) { const s = 0.7 + k * 0.35; for (const h of [1.75, 1.0]) tubo(d, Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * 6.283; return P.en(s + Math.sin(t) * 0.085, q.y0 + h + Math.cos(t) * 0.3, 0.02); }), 0.008, HIERRO, 4); tubo(d, [[0, 0.16], [0.08, 0], [0, -0.16], [-0.08, 0], [0, 0.16]].map(([x, z]) => P.en(s + x, q.y0 + 0.42 + z, 0.02)), 0.008, HIERRO, 4); } P.caja(d, 0.52, 1.92, q.y0 + 0.72, q.y0 + 0.76, -0.005, 0.03, HIERRO); P.caja(d, 0.5, 1.94, q.y1 - 0.05, q.y1, -0.02, 0.03, HIERRO); }); } },
    vana([1.0, 1.86, 2.78, 3.98], { jamba: '#e6e5e1', carp: '#7f9a8c', per: 0.99, cPer: '#a3b8a9' }), balc(0.75, 1.96, 2.76, 0.3, 1.0, '#cfccc4'), tubería(0.04, 0.03, 4.2, '#e6e5e1') ] },
  // 28: ventanal enrejado y carpintería verde
  { ids: ['4452619XL7545C_part4', '4452619XL7545C_part1'], a: [63.1, 54.2], b: [66, 57], p: [
    { s: 1.1, h: [0.5, 3.62, 0.58, 2.24], f: ({ P, m, d }, y) => { const q: Hueco = { a: 0.5, b: 3.62, y0: y + 0.58, y1: y + 2.24 }; caja_(m, P, q, 0.32, '#e2e0db', '#8d7c68', MAT.tela, '#c09c84'); d.con(MAT.metal, () => { for (const s of [0.52, 1.5, 2.1, 3.56]) P.caja(d, s, s + 0.045, q.y0, q.y1, -0.3, -0.25, '#6d6a66'); }); rejilla(P, d, q, 0.05, HIERRO, 0.13, false, 0.02); }, }, placa(0.42, 3.7, 0.5, 0.58, 0.07, '#b58a72', MAT.piedra),
    vana([1.04, 2.2, 2.78, 4.9], { jamba: '#e6e5e1', carp: '#33704c', per: 0.99, cPer: '#3c8458' }), balc(0.88, 2.22, 2.76, 0.3, 1.06, '#cfccc4'), vana([1.2, 2.08, 5.62, 6.24], { jamba: '#e6e5e1', carp: '#33704c', per: 0.99, cPer: '#3c8458', prof: 0.26 }), portal(0.17, 2.16, '28'), mazo(0, 4.03, 5.2, 5.18, 3), hilo([[2.2, 3.98], [2.9, 4.7], [3.2, 5.8], [3.3, 6.2]], 0.006), hilo([[3.64, 5.2], [3.7, 4.0], [3.74, 2.4]], 0.006) ] },
  // 26: ladrillo claro con bandas a sardinel
  { ids: ['4452618XL7545C_part1'], a: [66, 57], b: [68.9, 59.7], p: [
    losas(0.02, 3.94, 0.78, ['#d8c19a', '#c9ab7e', '#e0cfae', '#bf9c70'], '#cdbf9f', 0.4), sardinel(0.02, 3.94, 2.44, 0.28, '#d9c79c'), sardinel(0.02, 3.94, 5.24, 0.26, '#d9c79c'),
    vana([0.46, 1.52, 0.86, 2.34], { jamba: '#cdb68c', carp: '#e4e0d8', per: 0.98, cPer: '#ece6da', alf: '#d8c7a4' }, (P, d, q) => rejilla(P, d, q, 0.05, '#b0605a', 0.14, true, 0.0)), pta(2.4, 3.42, 2.14, 4, '#9a7a5e', '#cdb68c', { y0: 0.1 }), pz(2.91, ({ P, d }, y) => rejilla(P, d, { a: 2.42, b: 3.4, y0: y + 0.12, y1: y + 1.3 }, -0.02, '#93464a', 0.085, false, 0)), portal(2.92, 2.36, '26'), placa(0.36, 1.62, 2.34, 2.42, 0.04, '#cbb588', MAT.barro), placa(2.3, 3.52, 2.14, 2.22, 0.04, '#cbb588', MAT.barro),
    vana([1.92, 3.14, 2.8, 4.94], { jamba: '#cdb68c', carp: '#e4e0d8', per: 0.99, cPer: '#eadfc6' }, (P, d, q) => antepecho(P, d, q.a, q.b, q.y0, 1.05, '#9a5552', false, 0.05)), placa(1.78, 3.3, 4.96, 5.04, 0.05, '#cbb588', MAT.barro), vana([1.02, 2.18, 5.6, 6.22], { jamba: '#cdb68c', carp: '#e4e0d8', per: 0.7, cPer: '#f0efeb', alf: '#cbb588' }, (P, d, q) => antepecho(P, d, q.a, q.b, q.y0, 0.42, '#e3e1dc', false, 0.05)), mazo(0, 3.96, 5.16, 5.12, 3) ] },
  // 24: ladrillo claro, tres balcones y dos rejas
  { ids: ['4452617XL7545C_part3'], a: [70.8, 58], b: [78.3, 66.3], p: [
    ...([[1.8, 3.4], [4.75, 6.12]] as P2[]).map(([a, b]) => vana([a, b, 0.96, 2.46], { jamba: '#a8765c', carp: '#8b8a86', alf: '#d8cbb0', prof: 0.24 }, (P, d, q) => rejilla(P, d, q, 0.06, '#54575a', 0.12, false, 0.02))),
    chapa([7.95, 9.62, 0.17, 2.48], '#7a5b48', '#a8765c', { hojas: [8.8], greca: 0, prof: 0.3 }), pz(8.8, ({ P, d }, y) => d.con(MAT.tela, () => { for (let k = 0; k < 27; k++) P.caja(d, 8.02 + k * 0.058, 8.07 + k * 0.058, y + 0.22, y + 2.4, -0.12 + 0.014 * (k % 2), -0.1 + 0.014 * (k % 2), matiz('#a07a60', azar(k * 3), 0.1)); })), portal(8.55, 2.72, '24'),
    ...([[2.2, 3.5], [4.75, 6.1], [9.1, 10.4]] as P2[]).flatMap(([a, b]): Pz[] => [vana([a, b, 3.12, 5.2], { jamba: '#a8765c', carp: ALU, per: 0.99, cPer: '#efeeeb', prof: 0.22 }), balc(a - 0.18, b + 0.18, 3.1, 0.5, 1.1, '#b89a7c')]), sardinel(0.02, 11.1, 2.62, 0.3, '#d9c79c'), sardinel(0.02, 11.1, 5.32, 0.28, '#d9c79c'),
    ...([[2.36, 3.08], [4.98, 5.82], [9.55, 10.35]] as P2[]).map(([a, b]) => vana([a, b, 5.78, 6.28], { jamba: '#a8765c', carp: '#6a5548', prof: 0.24, sem: 9 })), placa(10.0, 10.3, 1.7, 2.02, 0.02, '#8d7a66', MAT.metal, true), hilo([[0.05, 5.2], [0.35, 4.9], [0.4, 3.1], [0.12, 3.0]], 0.014) ] },
  // 49, acera del lavadero: cochera azul con montante, zócalo rosa
  { ids: ['4353717XL7545C_part1'], a: [-15.6, 6.8], b: [-20.4, 1.7], p: [
    chapa([2.6, 4.96, 0.03, 2.8], '#94aac6', '#d99f98', { montante: [0.42, 4], greca: 0.1, prof: 0.1, hojas: [3.78], paso: [3.8, 4.4, 0.1, 2.05], marco: '#7391b8' }), placa(2.5, 2.6, 1.15, 2.88, 0.02, '#d8a099'), placa(4.96, 5.06, 1.15, 2.88, 0.02, '#d8a099'), placa(2.5, 5.06, 2.8, 2.9, 0.02, '#d8a099'),
    vana([5.66, 6.58, 1.6, 2.58], { jamba: '#d8a099', carp: '#51453f', rec: [0.08, '#d8a099'], prof: 0.18 }, (P, d, q) => rejilla(P, d, q, 0.05, '#3a3634', 0.13, false, 0.0)), { s: 1.78, h: [1.62, 1.94, 1.34, 1.98], f: ({ P, m, d }, y) => { const q: Hueco = { a: 1.62, b: 1.94, y0: y + 1.34, y1: y + 1.98 }; caja_(m, P, q, 0.16, '#cfc8bb', '#3b3a38', MAT.plastico); d.con(MAT.metal, () => { P.lamina(d, 1.62, q.y0, q.y1, 0, 0.3, '#d9d2c4'); P.lamina(d, 1.605, q.y0, q.y1, 0, 0.3, '#cfc8ba'); }); d.con(MAT.plastico, () => P.caja(d, 1.68, 1.88, y + 1.5, y + 1.85, -0.15, -0.06, '#b9bab6')); } },
    caja(1.98, 2.94, 0.13, 0.14, 0.07, '#d9d5ca'), hilo([[1.96, 2.88], [1.92, 2.2]], 0.008), mazo(0, 6.9, 3.02, 3.0) ] },
  // 47: puerta de tablero y persiana parda; terraza con baranda
  { ids: ['4353731XL7545C_part1'], a: [-20.4, 1.7], b: [-23.1, -1.6], p: [
    pta(0.62, 1.68, 2.26, 0, '#6a4034', '#b98f77'), vana([2.22, 3.64, 1.06, 2.26], { jamba: '#b98f77', carp: '#5b3b30', per: 0.99, cPer: '#6a4a3e', alf: '#8a5c48', prof: 0.12, metal: false }), placa(3.7, 4.06, 2.66, 2.94, 0.012, '#e9ebee', MAT.plastico, true), placa(0.28, 0.5, 1.94, 2.28, 0.012, '#e6e1da', MAT.plastico, true), hilo([[4.14, 2.7], [4.18, 3.3]], 0.02), hilo([[0.16, 3.4], [0.05, 2.9], [0.04, 2.6]], 0.022) ] },
  // 45: ladrillo, balcón y persianas pardas
  { ids: ['4353731XL7545C_part4'], a: [-10.6, 11.8], b: [-15.6, 6.8], p: [
    vana([2.2, 3.56, 1.9, 2.94], { jamba: '#b98f77', carp: '#4f372f', per: 0.99, cPer: '#5e453c', alf: '#8a5c48', prof: 0.12, metal: false }), vana([1.22, 2.9, 3.98, 5.86], { jamba: '#b98f77', carp: '#4f372f', per: 0.99, cPer: '#5e453c', prof: 0.16, metal: false }), balc(0.1, 3.7, 3.96, 0.6, 1.14, '#cbb8a4'), vana([5.46, 6.16, 3.78, 5.1], { jamba: '#b98f77', carp: '#4f372f', prof: 0.14, metal: false, sem: 9 }),
    tubería(4.02, 0.03, 6.2, '#4b3b36', 0.045), mazo(0, 6.85, 6.16, 6.1, 3), hilo([[6.84, 6.1], [6.9, 5.8], [6.9, 3.2]], 0.03) ] },
]);

/** Lo llama edificios.ts en cada pared, detrás de casaPiedad: abre los huecos y dibuja las piezas que caen en ella. */
export function casaGodoy(id: string, W: Pared, m: Malla, d: Malla, cortes: Hueco[], g: (s: number) => number, lista: Casa[] = casas()): boolean {
  let hecha = false;
  for (const c of lista) { if (!c.ids.includes(id)) continue;
    const P = linea(c.a, c.b), s = (x: number, z: number) => (x - P.x) * P.ux + (z - P.z) * P.uz, v = (x: number, z: number) => (x - P.x) * P.nx + (z - P.z) * P.nz, fin = W.en(W.L, 0, 0);
    if (Math.abs(v(W.x, W.z)) > 0.35 || Math.abs(v(fin[0], fin[2])) > 0.35 || W.nx * P.nx + W.nz * P.nz < 0.95) continue;
    const s1 = s(W.x, W.z), s0 = s(fin[0], fin[2]); if (s1 - s0 < 0.5) continue;
    // las piezas se pegan a la pared de verdad aunque la casa sean dos parcelas mal alineadas
    const M = W.en(W.L / 2, 0, 0), corre = v(M[0], M[2]); if (Math.abs(corre) > 0.004) { P.x += P.nx * corre; P.z += P.nz * corre; }
    const pie = (q: number) => g(Math.max(0.05, Math.min(W.L - 0.05, s1 - q))), largo = P.L, y = pie(Math.max(s0, Math.min(s1, largo / 2)));
    const A: P2 = [P.x, P.z], B: P2 = [P.x + P.ux * largo, P.z + P.uz * largo], vanos = c.p.flatMap((p) => (p.h ? [en(p.h, y)] : [])), k: Ctx = { P, Q: new Plano(A, B, y), m, d, pie, vanos }; pintarForja(HIERRO);
    for (const p of c.p) {
      if (p.h && p.h[1] > s0 && p.h[0] < s1) { const [a, b, y0, y1] = en(p.h, y); cortes.push({ a: Math.max(0, s1 - b), b: Math.min(W.L, s1 - a), y0, y1 }); anotaHueco(W, s1 - (a + b) / 2, b - a, y0, y1, !!p.puerta); }
      if (p.f && p.s >= s0 - (s0 < 0.1 ? 0.2 : 0) && p.s < s1 + (s1 > largo - 0.1 ? 0.2 : 0)) p.f(k, y);
    }
    if (!c.extra) hecha = true; }
  return hecha;
}

// ---------- la calle ----------
/** Cota de la acera de baldosa sobre el terreno. */
const ACERA = 0.305;
/** Parterres de la acera norte, situados en planta con las panorámicas (error de unos 0,3 m), con sus arquillos blancos. */
const PARTERRES: P2[][] = [
  [[18.45, 20.7], [20.55, 19.45], [24.3, 21.8], [21.1, 23.0]],
  [[32.25, 32.05], [33.6, 31.05], [35.05, 32.25], [33.7, 33.3]],
  [[38.35, 38.3], [38.95, 36.3], [40.65, 35.3], [41.0, 35.7], [39.25, 38.25]],
  [[44.7, 41.15], [45.8, 39.6], [46.95, 39.4], [46.1, 41.4]],
  [[67.6, 63.3], [69.9, 60.95], [72.4, 64.7], [70.6, 66.1]],
];
/** Lo llama monumentos.ts. Los árboles y las farolas de la calle ya están en pueblo.json; aquí va lo que les falta alrededor. */
export function mallaGodoy(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const cota = (x: number, z: number) => suelo(x, z) + ACERA, segs: Segmento[] = [];
  PARTERRES.forEach((q) => {

    m.con(MAT.tierra, () => { const c: P2 = [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length]; q.forEach((p, k) => { const o = q[(k + 1) % q.length]; m.tri([c[0], cota(...c) + 0.05, c[1]], [p[0], cota(...p) + 0.022, p[1]], [o[0], cota(...o) + 0.022, o[1]], '#6e5441', ARRIBA); }); });
    d.con(MAT.metal, () => q.forEach((p, k) => { const o = q[(k + 1) % q.length], L = Math.hypot(o[0] - p[0], o[1] - p[1]), n = Math.max(1, Math.round(L / 0.36)); for (let i = 0; i < n; i++) { const e = (t: number): P2 => [p[0] + ((o[0] - p[0]) * (i + t)) / n, p[1] + ((o[1] - p[1]) * (i + t)) / n], a = e(0.06), b = e(0.94), h = e(0.5); if (juntoABanco(...h)) continue; const ya = cota(...a), yb = cota(...b), l: V3[] = [[a[0], ya - 0.05, a[1]], [a[0], ya + 0.36, a[1]]]; for (let j = 1; j < 8; j++) { const t = (j / 8) * Math.PI, r = e(0.5 - 0.44 * Math.cos(t)); l.push([r[0], (ya + yb) / 2 + 0.36 + 0.17 * Math.sin(t), r[1]]); } l.push([b[0], yb + 0.36, b[1]], [b[0], yb - 0.05, b[1]]); tubo(d, l, 0.012, '#e9e8e3', 5); } }));
  });
  // tapas de registro oxidadas, donde se ven junto a las farolas
  for (const [x, z, r] of [[-22.1, -21.05, 0.93], [-10.65, -6.2, 0.83], [9.6, 13.9, 0.75]] as V3[]) { const u: P2 = [Math.cos(r), Math.sin(r)], e = (a: number, b: number, h: number): V3 => { const p: P2 = [x + u[0] * a - u[1] * b, z + u[1] * a + u[0] * b]; return [p[0], cota(...p) + h, p[1]]; }; m.con(MAT.metal, () => { m.quad(e(-0.42, -0.36, 0.012), e(0.42, -0.36, 0.012), e(0.42, 0.36, 0.012), e(-0.42, 0.36, 0.012), '#8a6450', ARRIBA); }); d.con(MAT.metal, () => { for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) d.quad(e(-0.38 + i * 0.086, -0.32 + j * 0.094, 0.019), e(-0.33 + i * 0.086, -0.32 + j * 0.094, 0.019), e(-0.33 + i * 0.086, -0.28 + j * 0.094, 0.019), e(-0.38 + i * 0.086, -0.28 + j * 0.094, 0.019), '#7a5747', ARRIBA); }); }
  // panel informativo de acero oxidado con silueta recortada, en la punta del parterre; el cartel va sin texto porque no se lee
  { const A: P2 = [38.5, 37.75], L = 0.62, u: P2 = [0.795, 0.606], P = new Pared(A[0], A[1], u[0], u[1], L); P.nx = -u[1]; P.nz = u[0]; const y = cota(...A), C = '#6e4334', e = (s: number, h: number, v = 0): V3 => P.en(s, y + h, -0.16 * h + v);
    m.con(MAT.metal, () => { for (const [v, k] of [[0.02, 1], [-0.02, -1]] as P2[]) { const n: V3 = [P.nx * k, 0.15 * k, P.nz * k]; m.quad(e(0, -0.08, v), e(L, -0.08, v), e(L - 0.06, 1.5, v), e(0.1, 1.5, v), C, n); for (const [a, b, c] of [[[0.2, 1.5], [0.46, 1.5], [0.46, 1.74]], [[0.2, 1.5], [0.46, 1.74], [0.2, 1.74]], [[0.2, 1.74], [0.2, 1.62], [0.11, 1.88]], [[0.46, 1.74], [0.46, 1.62], [0.55, 1.88]]] as [P2, P2, P2][]) m.tri(e(a[0], a[1], v), e(b[0], b[1], v), e(c[0], c[1], v), '#7c4b39', n); }
      for (const [a, b] of [[[0, -0.08], [0.1, 1.5]], [[L, -0.08], [L - 0.06, 1.5]]] as [P2, P2][]) m.quad(e(a[0], a[1], -0.02), e(a[0], a[1], 0.02), e(b[0], b[1], 0.02), e(b[0], b[1], -0.02), C, [P.ux * (a[0] ? 1 : -1), 0, P.uz * (a[0] ? 1 : -1)]); });
    d.con(MAT.plastico, () => d.quad(e(0.17, 0.92, 0.028), e(0.52, 0.92, 0.028), e(0.5, 1.38, 0.028), e(0.19, 1.38, 0.028), '#e6e8ea', [P.nx, 0.15, P.nz])); segs.push([...A, A[0] + u[0] * L, A[1] + u[1] * L]); }
  return segs;
}
