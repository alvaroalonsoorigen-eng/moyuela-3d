/** Ermita de San Jorge, restos del castillo y su cerro: lienzos de tapial, camino, valla, peña del patio y chimenea de bodega.
 *  Referencias: foto del Catastro de 2015 (001504400XL75E), foto de Commons desde abajo (Ermita de San Jorge, municipio de Moyuela), planta del Catastro, foto aérea y láser del IGN.
 *  ESTIMADO: fondo de la espadañita, número de mechinales, ancho del camino, separación de postes y alto de la peña. */
import { MAT, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';
import { al, arco, ARRIBA, cuadro, LABRADA, LADRILLO, obra, type P2, Plano, SILLAR, tono, torno, tubo, vano } from './obra';

const FRENTE = '#a68a6c', LADO = '#bf9c78', YESO = ['#a89a86', '#b3a48d', '#9f917d'], BARRO = ['#96523c', '#a55f46', '#8a4a37'], TEJAS = ['#a87c5f', '#b8926f', '#94694f', '#b69c78'], TEJA_A = '#957663';

export function mallaJorge(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], O = obra(m, d), r: P2[] = [[0.5, 175.4], [-5.7, 171.7], [-9.2, 177.5], [-3.2, 181.9]], Y = Math.max(suelo(...r[0]), suelo(...r[1])) + 0.05, AL = 4.7, HC = 6.3;
  const W = r.map((a, k) => { const b = r[(k + 1) % 4]; return new Plano(a, b, Y, suelo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); }), [S, D, T, I] = W, L = S.L, c = L / 2; r.forEach((a, k) => seg.push([...a, ...r[(k + 1) % 4]]));
  const pie = (k: number) => Math.min(suelo(...r[k]), suelo(...r[(k + 1) % 4])) - Y - 0.2, hr = (s: number, l: number) => HC - ((HC - AL) * Math.abs(s - l / 2)) / (l / 2);
  O.comun(S, 3, [[0, pie(0)], [L, pie(0)], [L, AL], [c, HC], [0, AL]], [vano(c, 1.24, 0, 2.1, 20)], FRENTE, 0.3); O.comun(T, 3, [[0, pie(2)], [T.L, pie(2)], [T.L, AL], [T.L / 2, HC], [0, AL]], [], LADO); O.comun(D, 3, cuadro(0, D.L, pie(1), AL + 0.1), [], LADO); O.comun(I, 3, cuadro(0, I.L, pie(3), AL + 0.1), [], '#ad8c6c');
  // cadenas de las esquinas, muy gastadas
  S.con(d, SILLAR, () => { for (const e of [0, 1]) for (let k = 0; k < 8; k++) { const h0 = 0.05 + k * 0.56, w = 0.5 + 0.35 * al(k * 3 + e); S.caja(d, e ? L - w : -0.01, e ? L + 0.01 : w, h0, h0 + 0.5, 0, 0.012, tono('#9a8067', al(k + e * 7), 0.07), 0.004); } });
  // enfoscado gris que queda en el hastial y desconchones sueltos
  m.con(MAT.enfoscado, () => { S.fondo(m, [[0.25, AL - 0.02], [0.6, AL - 0.35], [1.15, AL - 0.18], [1.5, AL + 0.1], [1.75, AL + 0.55], [2.6, AL + 0.72], [3.05, AL + 0.5], [2.95, AL - 0.05], [2.2, AL - 0.28], [1.6, AL - 0.4], [1.75, AL - 0.62], [2.9, AL - 0.5], [3.6, AL - 0.78], [4.3, AL - 0.5], [5.2, AL - 0.62], [5.8, AL - 0.3], [6.6, AL - 0.42], [L - 0.12, AL - 0.06], [c, HC - 0.1]], 0.012, YESO[0]); [[1.0, 3.35, 0.2], [5.35, 3.7, 0.17], [6.1, 3.2, 0.12], [6.35, 2.6, 0.16], [2.0, 2.9, 0.13], [0.8, 2.3, 0.12], [5.9, 2.1, 0.1]].forEach(([s, h, a], i) => S.fondo(m, Array.from({ length: 8 }, (_, k): P2 => { const q = (k / 8) * 6.28319, R = a * (0.6 + 0.6 * al(k * 3 + s)); return [s + Math.cos(q) * R * 1.3, h + Math.sin(q) * R]; }), 0.012, YESO[i % 3])); });
  // hiladas largas y gastadas que se marcan en la foto de 2015, cortadas donde el muro está más comido
  S.con(d, MAT.liso, () => { for (let k = 0; k < 15; k++) { const h = 0.32 + k * 0.27; for (let i = 0; i < 9; i++) { const a = 0.05 + ((L - 0.1) * (i + 0.3 * al(k * 2.7 + i))) / 9, b = a + ((L - 0.1) / 9) * (0.55 + 0.45 * al(k * 5.3 + i * 1.9)), g = 0.006 + 0.008 * al(k + i * 3.1); if (al(k * 7.1 + i * 4.3) < 0.28 || b > L - 0.03 || (b > c - 1.5 && a < c + 1.5 && h < 3.1)) continue; S.rect(d, a, b, h - g, h + g, 0.004, tono('#7d6344', al(k * 3 + i), 0.16)); } } });
  // piedras que asoman del tapial
  S.con(d, LABRADA, () => { for (let k = 0; k < 44; k++) { const s = 0.7 + (L - 1.4) * al(k * 3.3), h = 0.3 + 3.6 * al(k * 7.9), w = 0.09 + 0.12 * al(k * 1.7), g = 0.035 + 0.04 * al(k * 2.9); if (Math.abs(s - c) < 1.55 && h < 3.15) continue; S.caja(d, s - w, s + w, h - g, h + g, -0.01, 0.022, tono('#a1846a', al(k), 0.14), 0.014); } });

  // ==================== puerta y rosca doble de ladrillo ====================
  { const IM = 1.48, R = 0.62; m.con(MAT.enfoscado, () => S.pano(m, [...arco(c, IM, 1.42, 0, Math.PI, 20), [c - 1.42, 0.95], [c - R, 0.95], ...arco(c, IM, R, 0, Math.PI, 20).reverse(), [c + R, 0.95], [c + 1.42, 0.95]], [], 0.01, '#a08265'));
    O.rosca(S, c, IM, R, 0.62, 0.045, 45, BARRO, { a0: -0.24, a1: Math.PI + 0.24, junta: 0.016, base: -0.1 }); for (let k = 0; k < 3; k++) O.rosca(S, c, IM, 1.265 + k * 0.058, 0.044, 0.05 - k * 0.008, 13, BARRO, { M: d, a0: k * 0.09 + 0.05, a1: Math.PI - k * 0.09 - 0.05, junta: 0.014 });
    S.con(d, LADRILLO, () => { for (const e of [-1, 1]) for (let k = 0; k < 9; k++) { const h = IM + 0.5 + k * 0.062, x = Math.sqrt(Math.max(0, 1.44 ** 2 - (h - IM) ** 2)), b = 1.44 - 0.03 * al(k + e); if (b - x < 0.07) continue; S.caja(d, e > 0 ? c + x : c - b, e > 0 ? c + b : c - x, h, h + 0.046, 0, 0.035, tono(BARRO[k % 3], al(k * 3 + e), 0.14)); } });
    S.con(m, LABRADA, () => { for (const e of [-1, 1]) for (let k = 0; k < 3; k++) S.caja(m, e > 0 ? c + R : c - R - 0.36, e > 0 ? c + R + 0.36 : c - R, k * 0.42, k * 0.42 + 0.4, -0.02, 0.02, tono('#9a8b76', al(k + e * 5), 0.1), 0.01); });
    const v = -0.2, cab = (s: number) => IM + Math.sqrt(Math.max(0, R * R - (s - c) ** 2)) - 0.005, G = ['#5b2c25', '#64332a', '#522621']; O.hojaTablas(S, c - R + 0.005, c - 0.004, 0.02, cab, v, 4, G); O.hojaTablas(S, c + 0.004, c + R - 0.005, 0.02, cab, v, 4, G);
    d.con(MAT.metal, () => { for (const h of [0.3, 0.85, 1.4, 1.85]) for (let k = 0; k < 8; k++) { const s = c - R + 0.09 + (k * (2 * R - 0.18)) / 7; if (h < cab(s) - 0.05) O.clavo(S, s, h, v + 0.006, 0.6); } S.caja(d, c + 0.05, c + 0.09, 0.95, 1.1, v, v + 0.014, '#2b2a29'); }); m.con(MAT.piedra, () => S.caja(m, c - 0.85, c + 0.85, -0.2, 0.012, -0.25, 0.42, '#a89a84', 0.02)); }
  O.farolPared(S, c + 0.12, 3.35, 1.05); d.con(MAT.metal, () => tubo(d, Array.from({ length: 11 }, (_, k) => { const f = k / 10; return S.en(c + 0.15 + f * (L - c - 0.15), 4.06 - 0.12 * f - 0.05 * Math.sin(f * Math.PI), 0.03); }), 0.009, '#1d1d1f', 4));
  m.con(MAT.baldosa, () => S.caja(m, c + 1.62, c + 1.92, 1.3, 1.6, 0, 0.02, '#d5dade', 0.004)); d.con(MAT.plastico, () => { for (const [h, w] of [[1.52, 0.06], [1.46, 0.1], [1.4, 0.08]]) S.rect(d, c + 1.77 - w, c + 1.77 + w, h, h + 0.02, 0.0215, '#3a6399'); });

  // ==================== cubierta: alero con moldura y tejas ====================
  const VU = 0.36, F = D.L, al0 = AL - ((HC - AL) / c) * VU + 0.06, l = Math.hypot(c + VU, HC + 0.06 - al0);
  for (const P of [D, I]) m.con(MAT.barro, () => P.moldura(m, [[-0.05, AL - 0.22], [P.L + 0.05, AL - 0.22]], [[0, 0], [0.1, 0.02], [0.1, 0.08], [0.17, 0.09], [0.22, 0.17], [0.3, 0.18], [0.3, 0.24], [0, 0.26]], '#a9876a', { tapas: true }));
  m.con(MAT.teja, () => { for (const x of [-VU, L + VU]) m.quad(S.en(x, al0, 0.28), S.en(x, al0, -F - 0.28), S.en(c, HC + 0.06, -F - 0.28), S.en(c, HC + 0.06, 0.28), TEJA_A, ARRIBA); });
  for (const e of [0, 1]) O.faldon((s, q) => { const f = q / l; return S.en(e ? L + VU - f * (c + VU) : -VU + f * (c + VU), al0 + f * (HC + 0.06 - al0), 0.28 - s); }, 0, F + 0.56, l, TEJAS, 0.21, 0.42);
  for (const P of [S, T]) { m.con(MAT.enfoscado, () => P.moldura(m, [[-0.3, AL - 0.17], [P.L / 2, HC - 0.04], [P.L + 0.3, AL - 0.17]], [[0, -0.1], [0.08, -0.1], [0.14, -0.05], [0.22, -0.02], [0.22, 0.05], [0, 0.07]], YESO[1], { tapas: true })); O.tejas(P, -0.32, P.L + 0.32, (s) => hr(s, P.L) - 0.02, 0.27, 0.01, TEJAS, 0.07, 0.3); }
  m.con(MAT.barro, () => { for (let k = 0; k < 16; k++) { const a = 0.28 - ((F + 0.56) * k) / 16; tubo(m, [S.en(c, HC + 0.08, a), S.en(c, HC + 0.1, a - (F + 0.56) / 16 - 0.03)], 0.1, tono(TEJAS[k % 4], al(k), 0.14), 6); } });

  // ==================== espadañita y cruz trebolada ====================
  { const b = HC + 0.09, ct: P2[] = [[c - 0.57, b - 0.25], [c + 0.57, b - 0.25], [c + 0.66, b + 0.38], ...Array.from({ length: 13 }, (_, k): P2 => { const a = Math.PI * (0.1 + (0.8 * k) / 12); return [c + Math.cos(a) * 0.6, b + 0.26 + Math.sin(a) * 0.52]; }), [c - 0.66, b + 0.38]], ojo: P2[] = [[c - 0.2, b + 0.2], [c + 0.2, b + 0.2], [c + 0.2, b + 0.42], [c + 0.14, b + 0.52], [c, b + 0.56], [c - 0.14, b + 0.52], [c - 0.2, b + 0.42]], v0 = 0.1, v1 = -0.34, X = '#b0a088', x = (s: number): P2 => { const q = S.en(s, 0, v1); return [q[0], q[2]]; };
    m.con(MAT.enfoscado, () => { S.pano(m, ct, [ojo], v0, X, v0 - v1); new Plano(x(L), x(0), Y).pano(m, ct.map(([s, h]): P2 => [L - s, h]), [ojo.map(([s, h]): P2 => [L - s, h])], 0, X); ct.forEach((p, k) => { const q = ct[(k + 1) % ct.length]; m.quad(S.en(...p, v0), S.en(...q, v0), S.en(...q, v1), S.en(...p, v1), '#bcae96', S.dir(q[1] - p[1], p[0] - q[0], 0)); }); });
    const o = S.en(c, b + 0.76, -0.12); O.cruz(o, S.u, 0.62, 0.42, true, 0.017); d.con(MAT.metal, () => { torno(d, o, [[0.05, -0.02], [0.05, 0.03], [0.02, 0.05]], 8, '#33312f'); tubo(d, Array.from({ length: 13 }, (_, k): V3 => { const a = (k / 12) * 6.28319; return [o[0] + S.u[0] * Math.cos(a) * 0.09, o[1] + 0.41 + Math.sin(a) * 0.09, o[2] + S.u[2] * Math.cos(a) * 0.09]; }), 0.01, '#26272a', 5); }); }
  // Cara del sur: farol y yeso claro en lo alto; en la del este, hierro vertical a media pared (foto de Commons)
  m.con(MAT.enfoscado, () => T.fondo(m, [[0.15, AL - 0.3], [1.2, AL - 0.75], [2.6, AL - 0.5], [4.1, AL - 0.95], [5.6, AL - 0.45], [T.L - 0.15, AL - 0.2], [T.L / 2, HC - 0.12]], 0.012, '#c4a583'));
  { const alto = suelo((r[2][0] + r[3][0]) / 2, (r[2][1] + r[3][1]) / 2) - Y; O.farolPared(T, T.L * 0.56, Math.max(3.05, alto + 1.4), 1); }
  d.con(MAT.metal, () => { const s = I.L * 0.55; I.caja(d, s - 0.02, s + 0.02, 2.05, 2.95, 0, 0.025, '#33251d'); I.caja(d, s - 0.07, s + 0.07, 2.62, 2.66, 0, 0.03, '#33251d'); });
  castillo(m, d, suelo, seg); cerro(m, d, suelo, seg);
  return seg;
}

type Suelo = (x: number, z: number) => number;
const TAPIAL = '#a98a7a', OCRE = '#c99f80';

/** Cara de un lienzo de tapial por cajones: tandas de 0,86 m y tapiales de unos 2 m, con su tono cada uno, juntas y mechinales. */
function lienzo(m: Malla, d: Malla, P: Plano, pie: number, top: (s: number) => number, c: string, sem: number, huecos: [number, number, number, number][] = [], agujas = 0.6) {
  const TA = 0.86, n = Math.max(1, Math.round(P.L / 2)), cor = [...new Set([...Array.from({ length: n + 1 }, (_, i) => (P.L * i) / n), ...huecos.flatMap(([a, b]) => [a, b])])].sort((a, b) => a - b), techo = Math.max(top(0), top(P.L));
  const libre = (s: number, y: number) => !huecos.some(([a, b, p, q]) => s > a - 0.12 && s < b + 0.12 && y > p - 0.15 && y < q + 0.12);
  P.con(m, MAT.enfoscado, () => { for (let i = 0; i + 1 < cor.length; i++) { const a = cor[i], b = cor[i + 1], ce = (a + b) / 2, w = huecos.find(([p, q]) => ce > p && ce < q), caj = Math.floor((ce / P.L) * n); if (b - a < 0.005) continue;
    const trozo = (y0: number, y1: number, t: number) => { const ya = Math.min(y1, top(a)), yb = Math.min(y1, top(b)); if (Math.max(ya, yb) - y0 > 0.004) m.quad(P.en(a, y0, 0), P.en(b, y0, 0), P.en(b, Math.max(y0, yb), 0), P.en(a, Math.max(y0, ya), 0), tono(c, al(caj * 5.3 + t * 9.1 + sem), 0.13), P.n); };
    for (let y1 = techo, t = 0; y1 > pie; y1 -= TA, t++) { const y0 = Math.max(pie, y1 - TA); if (!w || w[2] >= y1 || w[3] <= y0) { trozo(y0, y1, t); continue; } if (w[2] > y0) trozo(y0, w[2], t); if (w[3] < y1) trozo(w[3], y1, t); } } });
  const caida = (s: number) => techo - top(s);
  P.con(d, MAT.enfoscado, () => { for (let t = 1; techo - t * TA > pie + 0.3; t++) for (let i = 0; i < n * 2; i++) { const s0 = (P.L * i) / (n * 2), s1 = (P.L * (i + 1)) / (n * 2), y = techo - t * TA + 0.03 * (al(i + t * 3 + sem) - 0.5); if (t * TA < Math.max(caida(s0), caida(s1)) + 0.05 || !libre((s0 + s1) / 2, y) || al(i * 3.1 + t + sem) < 0.18) continue; P.rect(d, s0, s1, y - 0.007, y + 0.007, 0.004, tono(c, 0.1, 0.5)); } });
  P.con(d, MAT.liso, () => { for (let t = 0; techo - t * TA > pie + 0.8; t++) for (let k = 0; k * 1.05 + 0.7 < P.L; k++) { const s = 0.6 + k * 1.05 + 0.15 * al(k * 3 + t + sem), y = techo - 0.42 - t * TA + 0.05 * al(k + t * 5 + sem); if (al(k * 7.7 + t * 3.1 + sem) > agujas || y > top(s) - 0.25 || !libre(s, y)) continue; P.rect(d, s - 0.045, s + 0.045, y, y + 0.1, 0.005, '#2b1b13'); } });
}

function castillo(m: Malla, d: Malla, suelo: Suelo, seg: Segmento[]) {
  const v3 = (p: P2, h: number): V3 => [p[0], h, p[1]], pieDe = (a: P2, b: P2) => Math.min(...[0, 0.25, 0.5, 0.75, 1].map((f) => suelo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))) - 0.4;
  // Lienzo del oeste con su vuelta: planta de la foto aérea; coronación por láser, estimada
  const L: P2[] = [[-3, 151.3], [-12.9, 168.1], [-8.2, 170.9], [-7.5, 169.8], [-11.4, 167.6], [-1.9, 151.9]], cota = (z: number) => 23.9 - Math.max(0, 168 - z) * 0.012;
  let area = 0; L.forEach((a, k) => { const b = L[(k + 1) % 6]; area += a[0] * b[1] - b[0] * a[1]; });
  L.forEach((a, k) => { const b = L[(k + 1) % 6]; seg.push([...a, ...b]); const [p, q] = area > 0 ? [b, a] : [a, b], P = new Plano(p, q, 0), top = (s: number) => cota(p[1] + (q[1] - p[1]) * (s / P.L)); lienzo(m, d, P, pieDe(a, b), top, k === 0 || k === 1 ? OCRE : TAPIAL, k * 11, [], k === 0 ? 0.72 : 0.16); });
  m.con(MAT.enfoscado, () => { for (const q of [[0, 1, 4, 5], [1, 2, 3, 4]]) m.quad(v3(L[q[0]], cota(L[q[0]][1])), v3(L[q[1]], cota(L[q[1]][1])), v3(L[q[2]], cota(L[q[2]][1])), v3(L[q[3]], cota(L[q[3]][1])), '#b0937f', ARRIBA); });
  // Lienzo del este con sus dos huecos (foto del Catastro); coronación casi recta con un escalón de 0,3 m a 2,3 m del extremo de la ermita (Street View, enero de 2025).
  // Altura: la sombra de la foto aérea, comparada con la de la ermita, da de 21,3 a 21,8 con 0,8 m de margen; Street View, de 3,5 a 4 m sobre la roca con medio metro. Se toma lo que cabe en las dos.
  const A: P2 = [14, 159.5], B: P2 = [4.5, 177.5], l = Math.hypot(B[0] - A[0], B[1] - A[1]), G = 0.24, u: P2 = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], n: P2 = [-u[1], u[0]], P = (s: number, v: number): P2 => [A[0] + u[0] * s + n[0] * v, A[1] + u[1] * s + n[1] * v], ESC = l - 2.3, top = (s: number) => (s > ESC ? 22.85 : 22.45 + (s / ESC) * 0.1), H: [number, number, number, number][] = [[l - 5.6, l - 5.1, 21.75, 22.2], [l - 3.4, l - 2.9, 21.75, 22.2]], pie = pieDe(A, B);
  seg.push([...P(0, G), ...P(l, G)], [...P(0, -G), ...P(l, -G)], [...P(0, G), ...P(0, -G)], [...P(l, G), ...P(l, -G)]);
  const cara = new Plano(P(0, G), P(l, G), 0), dorso = new Plano(P(l, -G), P(0, -G), 0), espejo = H.map(([a, b, p, q]): [number, number, number, number] => [l - b, l - a, p, q]);
  // La cara del patio es la lisa y rojiza; la del pueblo, tapial naranja rosado con tres hiladas de agujeros. Cada una va en dos tramos por el escalón.
  const tramo = (Q: Plano, s0: number, s1: number, alt: number, sube: number, c: string, sem: number, hs: [number, number, number, number][]) => { const a = Q.en(s0, 0, 0), b = Q.en(s1, 0, 0); lienzo(m, d, new Plano([a[0], a[2]], [b[0], b[2]], 0), pie, (s) => alt + sube * (s / (s1 - s0)), c, sem, hs.filter((h) => h[0] >= s0 && h[1] <= s1).map(([x, y, p, q]): [number, number, number, number] => [x - s0, y - s0, p, q]), 0.04); };
  const patio = cara.n[0] < 0, NARANJA = '#d99c72', CLARO = '#dfab86';
  tramo(cara, 0, ESC, 22.45, 0.1, patio ? TAPIAL : NARANJA, 3, H); tramo(cara, ESC, l, 22.85, 0, patio ? TAPIAL : CLARO, 5, H);
  tramo(dorso, 0, 2.3, 22.85, 0, patio ? CLARO : TAPIAL, 8, espejo); tramo(dorso, 2.3, l, 22.55, -0.1, patio ? NARANJA : TAPIAL, 9, espejo);
  { const F = patio ? dorso : cara, sF = (s: number) => (patio ? l - s : s), sue = (s: number) => { const q = P(s, patio ? -G - 0.1 : G + 0.1); return suelo(...q); };
    // Hiladas a media altura: Street View las da a 0,5, 2 y 3,1 m de un muro de 3,75; aquí, en la misma proporción. Sitio de cada agujero, estimado.
    F.con(d, MAT.liso, () => { [[0.15, 0.55], [0.53, 0.95], [0.83, 0.6]].forEach(([f, hay], t) => { for (let k = 0; k * 1.4 + 0.8 < l; k++) { const s = 0.7 + k * 1.4 + 0.5 * al(k * 3.7 + t * 5.1), y0 = sue(s), y = y0 + (top(s) - y0) * f + 0.05 * al(k + t * 7); if (al(k * 7.7 + t * 3.1) > hay || H.some(([a, b, p, q]) => s > a - 0.15 && s < b + 0.15 && y > p - 0.15 && y < q + 0.12)) continue; F.rect(d, sF(s) - 0.05, sF(s) + 0.05, y, y + 0.1, 0.006, '#4a2d1e'); } }); });
    // Junta erosionada seguida en la hilada del medio y manchas más oscuras
    F.con(d, MAT.enfoscado, () => { const N = 34; for (let k = 0; k < N; k++) { const a = (l * k) / N, b = (l * (k + 1)) / N, y = (s: number) => sue(s) + (top(s) - sue(s)) * 0.53 - 0.02, g = 0.012 + 0.02 * al(k * 2.3), [p, q] = patio ? [b, a] : [a, b]; d.quad(F.en(sF(p), y(p) - g, 0.005), F.en(sF(q), y(q) - g, 0.005), F.en(sF(q), y(q) + g, 0.005), F.en(sF(p), y(p) + g, 0.005), '#8f5a3a', F.n); }
      for (let k = 0; k < 16; k++) { const s = 0.6 + (l - 4.6) * al(k * 5.9 + 1), y0 = sue(s), h = 0.25 + (top(s) - y0 - 0.7) * al(k * 3.3 + 2), w = 0.18 + 0.3 * al(k * 1.9), e = 0.07 + 0.12 * al(k * 4.1); if (H.some(([a, b, p]) => s > a - 0.6 && s < b + 0.6 && y0 + h > p - 0.4)) continue; F.fondo(d, Array.from({ length: 9 }, (_, i): P2 => { const t = (i / 9) * Math.PI * 2, r = 0.75 + 0.5 * al(k * 9.1 + i); return [sF(s) + Math.cos(t) * w * r, y0 + h + Math.sin(t) * e * r]; }), 0.003, '#cc8b62'); } });
  }
  lienzo(m, d, new Plano(P(0, -G), P(0, G), 0), pie, () => top(0), OCRE, 21, [], 0); lienzo(m, d, new Plano(P(l, G), P(l, -G), 0), pie, () => top(l), OCRE, 25, [], 0);
  m.con(MAT.enfoscado, () => { for (const [a, b, h0, h1] of [[0, ESC, 22.45, 22.55], [ESC, l, 22.85, 22.85]]) m.quad(v3(P(a, G), h0), v3(P(b, G), h1), v3(P(b, -G), h1), v3(P(a, -G), h0), '#b0937f', ARRIBA);
    m.quad(v3(P(ESC, G), 22.55), v3(P(ESC, -G), 22.55), v3(P(ESC, -G), 22.85), v3(P(ESC, G), 22.85), '#b98a68', [-u[0], 0, -u[1]]);
    for (const [a, b, p, q] of H) { const N: V3 = [u[0], 0, u[1]]; m.quad(v3(P(a, G), p), v3(P(a, -G), p), v3(P(a, -G), q), v3(P(a, G), q), '#947565', N); m.quad(v3(P(b, G), p), v3(P(b, -G), p), v3(P(b, -G), q), v3(P(b, G), q), '#947565', [-N[0], 0, -N[2]]); m.quad(v3(P(a, G), p), v3(P(b, G), p), v3(P(b, -G), p), v3(P(a, -G), p), '#a8755c', ARRIBA); m.quad(v3(P(a, G), q), v3(P(b, G), q), v3(P(b, -G), q), v3(P(a, -G), q), '#7d5442', [0, -1, 0]); } });
}

function cerro(m: Malla, d: Malla, suelo: Suelo, seg: Segmento[]) {
  // Caminos de tierra que se ven en la foto aérea: el del sur, que llega por el este de la ermita, y el del norte, que entra al patio.
  const senda = (q: P2[], w: number) => { const f: P2[] = []; q.forEach((a, k) => { const b = q[k + 1]; if (!b) { f.push(a); return; } const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5); for (let i = 0; i < n; i++) f.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]); });
    for (let v = 0; v < 6; v++) for (let k = 1; k + 1 < f.length; k++) f[k] = [(f[k - 1][0] + 2 * f[k][0] + f[k + 1][0]) / 4, (f[k - 1][1] + 2 * f[k][1] + f[k + 1][1]) / 4];
    const F = f.map((p, k) => { const a = f[Math.max(0, k - 1)], b = f[Math.min(f.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, g = w * (0.9 + 0.2 * al(k * 0.7)); return [-0.5, -0.17, 0.17, 0.5].map((t): V3 => { const x = p[0] - ((b[1] - a[1]) / l) * t * g, z = p[1] + ((b[0] - a[0]) / l) * t * g; return [x, suelo(x, z) + (Math.abs(t) > 0.4 ? 0.012 : 0.045), z]; }); });
    m.con(MAT.tierra, () => { for (let k = 0; k + 1 < F.length; k++) for (let j = 0; j < 3; j++) m.quad(F[k][j], F[k + 1][j], F[k + 1][j + 1], F[k][j + 1], tono(j === 1 ? '#b3916e' : '#9f8163', al(k * 1.3 + j), 0.07), ARRIBA); }); };
  senda([[-27, 217], [-18.5, 206.5], [-12.4, 197.5], [-9.2, 190.5], [-6, 186.2], [-2.1, 183.6], [2.2, 176.1], [2.8, 172.2]], 1.8); senda([[31.7, 140.5], [30, 145.7], [23.3, 153.5], [18, 156.8], [12.5, 156.2], [8.5, 157.6]], 1.4);
  // Valla de rollizos con dos travesaños al borde de la ladera
  const V: P2[] = [[-6.6, 188.3], [-1.3, 184.7], [3.3, 176.7]], C = ['#6b4c35', '#775640', '#604530'], ps: P2[] = []; for (let t = 0; t < 2; t++) { const a = V[t], b = V[t + 1], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.35); for (let i = t ? 1 : 0; i <= n; i++) ps.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]); }
  const pt = (p: P2, h: number): V3 => [p[0], suelo(...p) + h, p[1]];
  m.con(MAT.madera, () => ps.forEach((p, k) => { tubo(m, [pt(p, -0.2), pt(p, 1.08)], 0.06, C[k % 3], 7); torno(m, pt(p, 1.08), [[0.06, 0], [0.045, 0.03], [0.001, 0.035]], 7, C[k % 3]); const q = ps[k + 1]; if (!q) return; seg.push([...p, ...q]); for (const h of [0.5, 0.95]) tubo(m, [pt(p, h), pt(q, h)], 0.045, C[(k + 1) % 3], 6); }));
  // Señal al final de la valla: en la foto solo se ve por detrás, así que va sin texto
  { const p: P2 = [3.9, 175.7], c = pt(p, 0); m.con(MAT.metal, () => { tubo(m, [[c[0], c[1] - 0.2, c[2]], [c[0], c[1] + 1.95, c[2]]], 0.03, '#a9adb0', 7); new Plano([c[0] - 0.13, c[2] + 0.22], [c[0] + 0.13, c[2] - 0.22], c[1]).caja(m, 0, 0.51, 1.3, 1.92, 0.03, 0.05, '#b4b8bb', 0.004); new Plano([c[0] + 0.13, c[2] - 0.22], [c[0] - 0.13, c[2] + 0.22], c[1]).caja(m, 0, 0.51, 1.3, 1.92, -0.05, -0.03, '#b4b8bb'); }); }
  // Chimenea de bodega del patio (primer término de la foto del Catastro). La peña que tiene debajo no se pone: el terreno de 5 m no recoge ese escalón.
  { const U: P2 = [-0.843, -0.538];
    const q: P2 = [6.7, 163.8], y = suelo(...q); for (const s of [-1, 1]) seg.push([q[0] - 0.4, q[1] - 0.4 * s, q[0] + 0.4, q[1] + 0.4 * s]);
    m.con(MAT.enfoscado, () => { torno(m, [q[0], y, q[1]], [[0.44, -0.2], [0.38, 0.12], [0.33, 0.45], [0.29, 0.78], [0.25, 1.02], [0.2, 1.05], [0.15, 1.03], [0.13, 0.75]], 14, '#a99a84'); }); m.con(MAT.liso, () => { m.quad([q[0] - 0.1, y + 0.76, q[1] - 0.1], [q[0] + 0.1, y + 0.76, q[1] - 0.1], [q[0] + 0.1, y + 0.76, q[1] + 0.1], [q[0] - 0.1, y + 0.76, q[1] + 0.1], '#1d1916', ARRIBA); });
    const F = new Plano([q[0] - U[0] * -0.2, q[1] - U[1] * -0.2], [q[0] + U[0] * -0.2, q[1] + U[1] * -0.2], y); d.con(MAT.barro, () => { for (const [s, h, v] of [[0.06, 0.02, 0.34], [0.22, 0.88, 0.2]]) F.caja(d, s, s + 0.16, h, h + 0.09, v, v + 0.07, '#a4472f', 0.008); }); }
}
