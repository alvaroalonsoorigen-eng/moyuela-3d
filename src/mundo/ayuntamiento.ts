/** Ayuntamiento de Moyuela, plaza y calle Ferial.
 *  Medidas de los huecos: foto del Catastro de 2015 (4552702XL7545B) enderezada con el ancho de la planta; alturas, láser del IGN.
 *  Cuatro banderas según la lectura de enero de 2025 (en 2015 había tres). ESTIMADO: el costado oeste y las traseras. */
import { MAT, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';
import { escudo } from './escudo';
import { GLIFOS, glifo } from './detalles';
import { kit } from './kit';
import { al, APLANTILLADO, arco, ARRIBA, cuadro, esfera, HIERRO, LADRILLO, obra, type P2, Plano, tono, torno, tubo } from './obra';

const ROJO = '#8f4a3a', ROJO_C = '#9c5441', DERRAME = '#7f3f31', BLANCO = '#dcd8cf', PERSIANA = '#c9c8c3', LOSA = ['#b5aa94', '#a59c8b', '#b99f74', '#aaa08c', '#94918a', '#c2b18c', '#a8947a'];

export function mallaAyuntamiento(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], O = obra(m, d), K = kit(m, d, []);
  const r: P2[] = [[170.1, 61.9], [159.3, 64.5], [153.7, 66.4], [155.6, 72.9], [162, 71.5], [173.1, 66]], y = Math.max(suelo(166, 62), suelo(160, 64)) + 0.12, AL = 8.72;
  const cara = (a: P2, b: P2) => new Plano(a, b, y, suelo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + 0.12), W = r.map((a, k) => cara(a, r[(k + 1) % 6]));
  const giro = (k: number) => { const p = W[(k + 5) % 6].u, q = W[k % 6].u, g = Math.asin(Math.max(-1, Math.min(1, -(p[0] * q[2] - p[2] * q[0])))); return Math.tan(g / 2); };
  r.forEach((a, k) => { const b = r[(k + 1) % 6]; seg.push([...a, ...b]); });

  /** Hueco con derrame de ladrillo, cajón y lamas de persiana, dintel y vierteaguas blancos. */
  const ventana = (P: Plano, s: number, w: number, h0: number, h1: number, baja: number) => {
    const a = s - w / 2, b = s + w / 2, v = -0.24; m.con(MAT.persiana, () => P.rect(m, a, b, h0 + baja, h1, v, PERSIANA));
    if (baja > 0) { m.con(MAT.vidrio, () => P.rect(m, a, b, h0, h0 + baja, v - 0.04, '#39434b')); m.con(MAT.plastico, () => { for (const [p, q] of [[a, a + 0.05], [s - 0.03, s + 0.03], [b - 0.05, b]]) P.caja(m, p, q, h0, h0 + baja, v - 0.04, v + 0.01, BLANCO); P.caja(m, a, b, h0, h0 + 0.05, v - 0.04, v + 0.01, BLANCO); }); m.con(MAT.metal, () => P.caja(m, a, b, h0 + baja - 0.03, h0 + baja + 0.02, v, v + 0.02, '#b9b8b2')); }
    m.con(MAT.metal, () => { for (const q of [a, b - 0.035]) P.caja(m, q, q + 0.035, h0, h1, v, v + 0.025, '#d3d1ca'); });
    m.con(MAT.piedra, () => { P.caja(m, a - 0.09, b + 0.09, h0 - 0.045, h0 + 0.012, v, 0.055, BLANCO, 0.008); P.caja(m, a - 0.09, b + 0.09, h1 - 0.012, h1 + 0.045, v, 0.045, BLANCO, 0.008); });
  };
  /** Barrote de forja con dos óvalos entrelazados en el centro, como los del balcón y las rejas. */
  const balaustre = (P: Plano, s: number, h0: number, h1: number, v: number) => { const hc = (h0 + h1) / 2; m.con(MAT.metal, () => tubo(m, [P.en(s, h0, v), P.en(s, h1, v)], 0.0085, HIERRO, 4)); d.con(MAT.metal, () => { const g = Math.min(0.16, (h1 - h0) * 0.17); for (const e of [-1, 1]) for (const c of [-1, 1]) tubo(d, Array.from({ length: 7 }, (_, k) => { const f = k / 6; return P.en(s + e * 0.038 * Math.sin(f * Math.PI), hc + c * g * f * 1.0, v); }), 0.007, HIERRO, 4); for (const q of [-g, 0, g]) torno(d, P.en(s, hc + q, v), [[0.009, -0.018], [0.02, -0.008], [0.02, 0.008], [0.009, 0.018]], 6, HIERRO); for (const q of [h0 + 0.05, h1 - 0.05]) torno(d, P.en(s, q, v), [[0.009, -0.014], [0.016, 0], [0.009, 0.014]], 6, HIERRO); }); };
  const reja = (P: Plano, a: number, b: number, h0: number, h1: number, v: number) => { const n = Math.round((b - a) / 0.15); for (let k = 0; k <= n; k++) balaustre(P, a + ((b - a) * k) / n, h0, h1, v); m.con(MAT.metal, () => { for (const h of [h0 + 0.05, h1 - 0.05]) P.caja(m, a - 0.03, b + 0.03, h - 0.008, h + 0.008, v - 0.016, v + 0.016, HIERRO); }); };

  type H = [number, number, number, number, number]; // centro, ancho, base, cabeza, persiana subida
  const [P0, P1, P2_] = W, frente: [number, H[], [number, number, number][]][] = [
    [0, [[1.55, 0.82, 7.28, 8.42, 0], [5.08, 0.82, 7.28, 8.42, 0], [8.75, 0.72, 7.28, 8.36, 0.22], [1.45, 0.84, 3.85, 5.45, 0], [9.1, 0.8, 3.85, 5.4, 0], [1.7, 1.08, 1.05, 2.46, 0], [9.36, 0.68, 0.85, 2.3, 0]], [[-0.02, 2.95, 1.6], [2.95, 7.55, 1.14], [7.55, P0.L + 0.02, 0.9]]],
    [1, [[1.45, 0.75, 7.28, 8.3, 0], [1.35, 0.78, 3.85, 5.35, 0], [1.6, 0.85, 2.02, 2.42, 0.4]], [[-0.02, P1.L + 0.02, 0.9]]],
    [2, [[2.7, 0.95, 7.28, 8.36, 0], [5.6, 0.95, 7.28, 8.36, 0.2], [2.7, 0.95, 3.85, 5.4, 0.2], [5.6, 0.95, 3.85, 5.4, 0], [2.7, 1.05, 1.35, 2.6, 0], [5.6, 1.05, 1.35, 2.6, 0]], [[-0.02, P2_.L + 0.02, 1.25]]],
  ];
  const puerta = cuadro(5.86, 6.8, 0, 2.42), balcon = cuadro(4.62, 5.72, 3.1, 5.42);
  for (const [k, hs, zo] of frente) {
    const P = W[k], L = P.L, pie = Math.min(suelo(...r[k]), suelo(...r[k + 1])) - y - 0.2, q = hs.map(([s, w, a, b]) => cuadro(s - w / 2, s + w / 2, a, b)); if (!k) q.push(puerta, balcon);
    P.con(m, LADRILLO, () => P.pano(m, cuadro(0, L, 0, AL + 0.05), q, 0, ROJO, 0.26, DERRAME)); P.con(m, LADRILLO, () => P.rect(m, 0, L, pie, 0, 0, ROJO)); hs.forEach((h) => ventana(P, h[0], h[1], h[2], h[3], h[4]));
    // hiladas a sardinel a la altura de los forjados
    for (const [a, b] of [[3.1, 3.4], [6.05, 6.32]]) { const co = !k && a < 4 ? [[0, 4.62], [5.72, L]] : [[0, L]]; P.con(m, APLANTILLADO, () => { for (const [p, z] of co) P.rect(m, p, z, a, b, 0.004, ROJO_C); }); }
    if (!k || k === 1) d.con(MAT.metal, () => P.caja(d, 0, L, 6.335, 6.35, 0.004, 0.018, '#2d2c2c'));
    // chapado de losas irregulares, escalonado, que respeta puerta y ventanas
    for (const [a, b, h] of zo) { const cor = [a, ...hs.filter((t) => t[2] < h && t[0] > a && t[0] < b).flatMap((t) => [t[0] - t[1] / 2, t[0] + t[1] / 2]), ...(!k && a < 5.9 && b > 6.8 ? [5.86, 6.8] : []), b]; for (let i = 0; i + 1 < cor.length; i++) { const top = i % 2 ? (hs.find((t) => Math.abs(t[0] - (cor[i] + cor[i + 1]) / 2) < 0.1)?.[2] ?? 0) - 0.05 : h; if (top > pie + 0.05) O.losas(P, cor[i], cor[i + 1], pie, top, 0.03, LOSA); }
      m.con(MAT.enfoscado, () => { if (a < 5.9 && b > 6.8 && !k) { P.caja(m, a, 5.86, h - 0.004, h + 0.004, 0, 0.042, '#c9c2b2'); P.caja(m, 6.8, b, h - 0.004, h + 0.004, 0, 0.042, '#c9c2b2'); } else P.caja(m, a, b, h - 0.004, h + 0.004, 0, 0.042, '#c9c2b2'); if (b < L) P.caja(m, b - 0.004, b, 0, h, 0, 0.042, '#c9c2b2'); }); }
  }
  for (const k of [3, 4, 5]) O.comun(W[k], 4, cuadro(0, W[k].L, Math.min(suelo(...r[k]), suelo(...r[(k + 1) % 6])) - y - 0.3, AL + 0.05), [], '#a87366');

  // alero de ladrillo escalonado y tejas
  W.forEach((P, k) => { const o = { esq0: giro(k), esq1: giro(k + 1) }, pf: P2[] = [[0, 0], [0.05, 0], [0.05, 0.06], [0.1, 0.06], [0.1, 0.12], [0.16, 0.12], [0.16, 0.18], [0.24, 0.18], [0.24, 0.24], [0.33, 0.24], [0.33, 0.3], [0.42, 0.3], [0.42, 0.36], [0, 0.37]]; P.con(m, LADRILLO, () => P.moldura(m, [[0, AL], [P.L, AL]], pf, '#8d6250', o)); m.con(MAT.barro, () => P.moldura(m, [[0, AL], [P.L, AL]], [[0.3, 0.36], [0.46, 0.36], [0.46, 0.42], [0.3, 0.43]], '#94796a', o)); O.tejas(P, -o.esq0 * 0.48, P.L + o.esq1 * 0.48, AL + 0.43, 0.5, 0.33, ['#a39186', '#b09a8d', '#97877d', '#ab9184'], 0.098); });
  { const e = K.ensanchar(r, 0.48), al_ = y + AL + 0.43, yc = y + 10.75, p: P2 = [167, 65.7], q: P2 = [157.5, 68.8], v = (a: P2, h: number): V3 => [a[0], h, a[1]], C = '#a08d82'; m.con(MAT.teja, () => { m.quad(v(e[0], al_), v(e[1], al_), v(q, yc), v(p, yc), C, ARRIBA); for (const [a, b] of [[1, 2], [2, 3], [3, 4]]) m.tri(v(e[a], al_), v(e[b], al_), v(q, yc), C, ARRIBA); m.quad(v(e[4], al_), v(e[5], al_), v(p, yc), v(q, yc), C, ARRIBA); m.tri(v(e[5], al_), v(e[0], al_), v(p, yc), C, ARRIBA); }); m.con(MAT.barro, () => { tubo(m, [v(p, yc + 0.02), v(q, yc + 0.02)], 0.1, '#a88f80', 8); }); }

  // rejas de la planta baja
  const P = P0; reja(P, 1.24, 2.16, 1.1, 2.4, -0.1); reja(P, 9.08, 9.64, 0.9, 2.24, -0.1); for (const s of [2.7, 5.6]) reja(P2_, s - 0.46, s + 0.46, 1.4, 2.54, -0.1);

  // ---------- puerta de cuarterones ----------
  { const v = -0.22, a = 5.86, b = 6.8, MAD = '#7a4a28'; m.con(MAT.madera, () => { P.rect(m, a, b, 0, 2.42, v - 0.01, '#3a2415'); for (const [p, q] of [[a, a + 0.07], [b - 0.07, b]]) P.caja(m, p, q, 0, 2.42, v, v + 0.06, '#8a5730', 0.008); P.caja(m, a, b, 2.35, 2.42, v, v + 0.06, '#8a5730', 0.008); P.caja(m, a + 0.075, b - 0.075, 0.03, 2.34, v, v + 0.03, MAD, 0.004); });
    d.con(MAT.madera, () => { const x0 = a + 0.13, w = b - a - 0.26; for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) { const s0 = x0 + (j * w) / 3 + 0.018, s1 = x0 + ((j + 1) * w) / 3 - 0.018, h0 = 0.14 + k * 0.36, h1 = h0 + 0.3, c = tono(MAD, al(k * 3 + j), 0.12); P.moldura(d, [[s0, h0], [s1, h0], [s1, h1], [s0, h1]], [[v + 0.03, 0], [v + 0.044, 0.006], [v + 0.044, 0.016], [v + 0.033, 0.024]], '#6b3f21', { cerrado: true }); const t = (s: number, h: number, z: number) => P.en(s, h, z), i = 0.036, e = 0.075; const A = [[s0 + i, h0 + i], [s1 - i, h0 + i], [s1 - i, h1 - i], [s0 + i, h1 - i]], B = [[s0 + e, h0 + e], [s1 - e, h0 + e], [s1 - e, h1 - e], [s0 + e, h1 - e]], N = [[0, -1], [1, 0], [0, 1], [-1, 0]]; for (let q = 0; q < 4; q++) { const z = (q + 1) % 4; d.quad(t(A[q][0], A[q][1], v + 0.032), t(A[z][0], A[z][1], v + 0.032), t(B[z][0], B[z][1], v + 0.052), t(B[q][0], B[q][1], v + 0.052), c, P.dir(N[q][0], N[q][1], 2)); } d.quad(t(B[0][0], B[0][1], v + 0.052), t(B[1][0], B[1][1], v + 0.052), t(B[2][0], B[2][1], v + 0.052), t(B[3][0], B[3][1], v + 0.052), c, P.n); } });
    m.con(MAT.metal, () => { P.caja(m, b - 0.17, b - 0.125, 0.98, 1.2, v + 0.03, v + 0.04, '#8d7a4c', 0.004); esfera(m, P.en(b - 0.148, 1.12, v + 0.07), 0.026, '#a28d59', 10); P.caja(m, a + 0.3, b - 0.3, 1.32, 1.37, v + 0.05, v + 0.06, '#8d7a4c'); });
    m.con(MAT.piedra, () => { P.caja(m, a - 0.1, b + 0.1, 2.408, 2.465, -0.2, 0.05, BLANCO, 0.008); P.caja(m, a - 0.02, b + 0.02, -0.25, 0.012, -0.26, 0.2, '#a9a49a', 0.012); }); }

  // ---------- balcón, banderas y farola ----------
  { const a = 4.15, b = 6.52, h = 3.08, V = 0.62; m.con(MAT.piedra, () => { P.caja(m, a, b, h - 0.13, h, 0, V, '#a59d8d', 0.015); P.caja(m, a + 0.05, b - 0.05, h - 0.17, h - 0.13, 0, V - 0.05, '#8f8878', 0.01); });
    const n = 15, L: [Plano, number, number, number][] = [[P, a + 0.05, b - 0.05, n]]; for (const [Q, s0, s1, k] of L) for (let i = 0; i <= k; i++) balaustre(Q, s0 + ((s1 - s0) * i) / k, h, h + 0.98, V - 0.05); for (const s of [a + 0.05, b - 0.05]) for (const v of [0.08, 0.24, 0.4]) balaustre(P, s, h, h + 0.98, v);
    m.con(MAT.metal, () => { const c: V3[] = [P.en(a + 0.05, h + 0.99, 0), P.en(a + 0.05, h + 0.99, V - 0.05), P.en(b - 0.05, h + 0.99, V - 0.05), P.en(b - 0.05, h + 0.99, 0)]; for (const dy of [0, -0.9]) for (let k = 0; k < 3; k++) tubo(m, [c[k], c[k + 1]].map(([x, yy, z]): V3 => [x, yy + dy, z]), dy ? 0.01 : 0.018, HIERRO, 5); });
    // puerta del balcón: persiana a media altura y dos hojas de vidrio
    m.con(MAT.persiana, () => P.rect(m, 4.62, 5.72, 4.05, 5.42, -0.24, PERSIANA)); m.con(MAT.vidrio, () => P.rect(m, 4.62, 5.72, 3.1, 4.05, -0.28, '#39434b')); m.con(MAT.plastico, () => { for (const [p, q] of [[4.62, 4.7], [5.11, 5.23], [5.64, 5.72]]) P.caja(m, p, q, 3.1, 4.05, -0.28, -0.23, BLANCO, 0.006); for (const [p, q] of [[3.1, 3.55], [3.98, 4.05]]) P.caja(m, 4.62, 5.72, p, q, -0.28, -0.235, BLANCO, 0.006); }); m.con(MAT.piedra, () => P.caja(m, 4.53, 5.81, 5.408, 5.465, -0.2, 0.045, BLANCO, 0.008));
    // paños caídos con pliegues, del mástil hacia abajo; franjas [color, desde, hasta] a lo ancho o a lo alto
    const bandera = (s: number, fr: [string, number, number][], estrellas = false) => { const pie = P.en(s, h + 0.02, V - 0.09), cima = P.en(s + 0.06, h + 3.15, V + 0.55); m.con(MAT.madera, () => tubo(m, [pie, cima], 0.021, '#6e4a3c', 7, 0.016)); m.con(MAT.metal, () => esfera(m, cima, 0.035, '#b9ab7a', 9)); const en = (u: number, t: number): V3 => { const f = 0.96 - t * 0.33, x: V3 = [0, 1, 2].map((k) => pie[k] + (cima[k] - pie[k]) * f) as V3, w = u * (0.34 + 0.12 * t), pl = Math.sin(u * 9 + t * 2 + s) * 0.05 * u; return [x[0] - P.u[0] * w * 0.75 + P.n[0] * (pl + 0.05 * u), x[1] - u * (0.72 - 0.12 * t), x[2] - P.u[2] * w * 0.75 + P.n[2] * (pl + 0.05 * u)]; };
      m.con(MAT.tela, () => { for (const [c, a0, b0] of fr) for (let i = 0; i < 8; i++) for (const g of [1, -1]) m.quad(en(i / 8, a0), en((i + 1) / 8, a0), en((i + 1) / 8, b0), en(i / 8, b0), c, [P.n[0] * g, 0.1, P.n[2] * g]); if (estrellas) for (let k = 0; k < 12; k++) { const q = (k / 12) * 6.28319, u = 0.5 + 0.2 * Math.cos(q), t = 0.5 + 0.26 * Math.sin(q), c = en(u, t), z = 0.02; for (const g of [1, -1]) { const o = (dx: number, dy: number): V3 => [c[0] + P.u[0] * dx + P.n[0] * 0.012 * g, c[1] + dy, c[2] + P.u[2] * dx + P.n[2] * 0.012 * g]; m.quad(o(-z, 0), o(0, -z), o(z, 0), o(0, z), '#f0c93a', [P.n[0] * g, 0, P.n[2] * g]); } } }); };
    const ar: [string, number, number][] = Array.from({ length: 9 }, (_, k) => [k % 2 ? '#c0272d' : '#f0bf2b', k / 9, (k + 1) / 9]);
    bandera(4.3, [['#2c5fa8', 0, 0.45], ['#efece4', 0.45, 0.6], ['#b3262f', 0.6, 1]]); bandera(4.85, ar); bandera(5.4, [['#b4212b', 0, 0.25], ['#efc02e', 0.25, 0.75], ['#b4212b', 0.75, 1]]); bandera(5.95, [['#263f9a', 0, 1]], true); }
  { const c = (s: number, h: number, v: number) => P.en(s, h, v); m.con(MAT.metal, () => { P.caja(m, 6.93, 7.07, 7.2, 7.42, 0, 0.05, '#6b6f72', 0.01); tubo(m, [c(7, 7.32, 0.04), c(7.05, 7.4, 0.35), c(7.18, 7.62, 0.8)], 0.027, '#7d8285', 8); const a = c(7.16, 7.6, 0.72), b = c(7.42, 7.86, 1.36); tubo(m, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.02, (a[2] + b[2]) / 2], b], 0.105, '#8e9497', 10, 0.075); }); m.con(MAT.plastico, () => { const a = c(7.22, 7.6, 0.86), b = c(7.4, 7.77, 1.3); tubo(m, [a, b], 0.082, '#ece6d2', 8, 0.06); }); m.con(MAT.plastico, () => P.caja(m, 6.93, 7.06, 6.62, 6.76, 0, 0.05, '#d8d2ae', 0.008)); }

  // ---------- rótulo de azulejos, escudo y plaquitas ----------
  { const a = 6.2, b = 8.12, h = 5.68, AZ = '#2e4f9c'; m.con(MAT.baldosa, () => { for (let k = 0; k < 13; k++) P.caja(m, a + ((b - a) * k) / 13 + 0.002, a + ((b - a) * (k + 1)) / 13 - 0.002, h, h + 0.2, 0, 0.018, tono('#e8ebee', al(k * 3), 0.04), 0.003); });
    m.con(MAT.plastico, () => { for (const s of [a + 0.02, b - 0.17]) for (let k = 0; k < 4; k++) P.rect(m, s, s + 0.15, h + 0.03 + k * 0.04, h + 0.05 + k * 0.04, 0.02, k % 2 ? '#c2413a' : AZ); const T = 'AYUNTAMIENTO MOYUELA', an = (c: string) => GLIFOS[c]?.[0] ?? 0.4, e = 1.5 / [...T].reduce((s, c) => s + an(c), 0); let x = a + 0.21; for (const ch of T) { for (const f of glifo(ch)) m.tri(...(f.map(([p, q]) => P.en(x + p * e, h + 0.05 + q * 0.1, 0.0205)) as [V3, V3, V3]), AZ, P.n); x += an(ch) * e; } });
    const c = 7.2, h0 = 4.5; m.con(MAT.baldosa, () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) P.caja(m, c - 0.38 + i * 0.19 + 0.0015, c - 0.38 + (i + 1) * 0.19 - 0.0015, h0 + j * 0.19 + 0.0015, h0 + (j + 1) * 0.19 - 0.0015, 0, 0.018, tono('#eceae3', al(i * 3 + j * 5), 0.04), 0.003); });
    m.con(MAT.plastico, () => escudo((q, capa, col) => P.fondo(m, q.map(([p, z]): P2 => [c + p * 0.56, h0 + 0.03 + z * 0.555]), 0.0195 + capa * 0.0012, col)));
    for (const [s, w] of [[4.42, 0.2], [9.34, 0.2]] as [number, number][]) { m.con(MAT.plastico, () => { P.caja(m, s - w / 2, s + w / 2, 2.62, 2.86, 0, 0.012, '#e6e4dc', 0.003); }); d.con(MAT.plastico, () => { for (let k = 0; k < 2; k++) P.rect(d, s - 0.07, s + 0.07, 2.8 - k * 0.035, 2.815 - k * 0.035, 0.013, '#4b4b4b'); for (const [p, q] of [[-0.05, 2.7], [-0.02, 2.7], [-0.035, 2.675]]) P.fondo(d, arco(s + p, q, 0.012, 0, 5.6, 8), 0.0135, '#2e4f9c'); P.rect(d, s + 0.02, s + 0.08, 2.67, 2.71, 0.013, '#7d7d7d'); }); } }
  // cable de la fachada, grapado al muro
  d.con(MAT.metal, () => tubo(d, [P.en(8.7, 6.2, 0.02), P.en(8.7, 6.34, 0.02), P.en(P.L, 6.36, 0.02)], 0.008, '#1d1d1f', 4));
  return seg;
}
