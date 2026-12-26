/** Ayuntamiento de Moyuela, plaza y calle Ferial.
 *  Medidas de los huecos: foto del Catastro de 2015 (4552702XL7545B) enderezada con el ancho de la planta; alturas, láser del IGN.
 *  Banderas, costado oeste, placas, cables y acera, según la lectura de Street View de enero de 2025 (sin guardar imágenes).
 *  ESTIMADO: el sitio exacto de las dos ventanas del costado este, la cara norte y la caída trasera del tejado. */
import { MAT, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';
import { escudo } from './escudo';
import { buzonCorreos, PASTEL, placaGlorieta, puertaAyto, tapasFerial } from './aytodetalle';
import { GLIFOS, glifo } from './detalles';
import { kit } from './kit';
import { al, arco, ARRIBA, cuadro, esfera, HIERRO, LADRILLO, obra, type P2, Plano, tono, torno, tubo, voluta } from './obra';

const CARA = 46, SARDINEL = 47, ROJO = '#97523c', ROJO_C = '#9c573f', DERRAME = '#8a4836', BLANCO = '#dcd8cf', PERSIANA = '#c9c8c3', LOSA = ['#b4aea2', '#a7a298', '#c2b8a4', '#b59c78', '#9c9890', '#c9bfab', '#ab9b83', '#b0aba1'], JUNTA = '#958b79';

export function mallaAyuntamiento(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], O = obra(m, d), K = kit(m, d, []);
  const r: P2[] = [[170.1, 61.9], [159.3, 64.5], [153.7, 66.4], [155.6, 72.9], [162, 71.5], [173.1, 66]], y = Math.max(suelo(166, 62), suelo(160, 64)) + 0.12, AL = 8.72;
  const cara = (a: P2, b: P2) => new Plano(a, b, y, suelo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + 0.12), W = r.map((a, k) => cara(a, r[(k + 1) % 6]));
  const giro = (k: number) => { const p = W[(k + 5) % 6].u, q = W[k % 6].u, g = Math.asin(Math.max(-1, Math.min(1, -(p[0] * q[2] - p[2] * q[0])))); return Math.tan(g / 2); };
  r.forEach((a, k) => { const b = r[(k + 1) % 6]; seg.push([...a, ...b]); });

  /** Hueco con derrame de ladrillo, cajón y lamas de persiana, dintel y vierteaguas blancos. */
  const ventana = (P: Plano, s: number, w: number, h0: number, h1: number, baja: number, tono_ = PERSIANA) => {
    const a = s - w / 2, b = s + w / 2, v = -0.24; m.con(MAT.persiana, () => P.rect(m, a, b, h0 + baja, h1, v, tono_));
    if (baja > 0) { m.con(MAT.vidrio, () => P.rect(m, a, b, h0, h0 + baja, v - 0.04, '#39434b')); m.con(MAT.plastico, () => { for (const [p, q] of [[a, a + 0.05], [s - 0.03, s + 0.03], [b - 0.05, b]]) P.caja(m, p, q, h0, h0 + baja, v - 0.04, v + 0.01, BLANCO); P.caja(m, a, b, h0, h0 + 0.05, v - 0.04, v + 0.01, BLANCO); }); m.con(MAT.metal, () => P.caja(m, a, b, h0 + baja - 0.03, h0 + baja + 0.02, v, v + 0.02, '#b9b8b2')); }
    m.con(MAT.metal, () => { for (const q of [a, b - 0.035]) P.caja(m, q, q + 0.035, h0, h1, v, v + 0.025, '#d3d1ca'); });
    m.con(MAT.piedra, () => { P.caja(m, a - 0.09, b + 0.09, h0 - 0.045, h0 + 0.012, v, 0.055, BLANCO, 0.008); P.caja(m, a - 0.09, b + 0.09, h1 - 0.012, h1 + 0.045, v, 0.045, BLANCO, 0.008); m.quad(P.en(a - 0.09, h1 - 0.012, v), P.en(b + 0.09, h1 - 0.012, v), P.en(b + 0.09, h1 - 0.012, 0.045), P.en(a - 0.09, h1 - 0.012, 0.045), BLANCO, [0, -1, 0]); });
  };
  /** Barrote de forja como los de la foto: dos óvalos dobles apilados, ces enfrentadas arriba y abajo, y nudos. */
  const balaustre = (P: Plano, s: number, h0: number, h1: number, v: number) => {
    const hc = (h0 + h1) / 2, H = h1 - h0, g = Math.min(0.088, H * 0.088); m.con(MAT.metal, () => tubo(m, [P.en(s, h0, v), P.en(s, h1, v)], 0.0085, HIERRO, 4));
    d.con(MAT.metal, () => { const oval = (h: number, rx: number, ry: number, n: number) => tubo(d, Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * 6.28319; return P.en(s + Math.cos(a) * rx, h + Math.sin(a) * ry, v); }), 0.006, HIERRO, 3);
      for (const e of [-1, 1]) { oval(hc + e * g, 0.05, g, 11); oval(hc + e * g, 0.024, g * 0.78, 8); for (const c of [-1, 1]) tubo(d, voluta(s + c * 0.024, hc + e * (2 * g + 0.032), 0.007, 0.03, c > 0 ? 3.14 : 0, c * e * 1.1, 9).map(([x, y]) => P.en(x, y, v)), 0.006, HIERRO, 3); }
      for (const q of [-2 * g - 0.075, 0, 2 * g + 0.075, 0.04 - H / 2, H / 2 - 0.04]) torno(d, P.en(s, hc + q, v), [[0.009, -0.014], [0.018, -0.005], [0.018, 0.005], [0.009, 0.014]], 6, HIERRO); }); };
  const reja = (P: Plano, a: number, b: number, h0: number, h1: number, v: number) => { const n = Math.round((b - a) / 0.15); for (let k = 0; k <= n; k++) balaustre(P, a + ((b - a) * k) / n, h0, h1, v); m.con(MAT.metal, () => { for (const h of [h0 + 0.05, h1 - 0.05]) P.caja(m, a - 0.03, b + 0.03, h - 0.008, h + 0.008, v - 0.016, v + 0.016, HIERRO); }); };

  type H = [number, number, number, number, number, string?]; // centro, ancho, base, cabeza, persiana subida
  const [P0, P1, P2_] = W, frente: [number, H[], [number, number, number][]][] = [
    [0, [[1.55, 0.82, 7.28, 8.42, 0], [5.08, 0.82, 7.28, 8.42, 0], [8.75, 0.72, 7.28, 8.36, 0.22], [1.45, 0.84, 3.85, 5.45, 0], [9.1, 0.8, 3.85, 5.4, 0], [1.7, 1.08, 1.05, 2.46, 0], [9.36, 0.68, 0.85, 2.3, 0]], [[-0.02, 2.95, 1.6], [2.95, 7.55, 1.14], [7.55, P0.L + 0.02, 0.9]]],
    [1, [[1.45, 0.75, 7.28, 8.3, 0], [1.35, 0.78, 3.85, 5.35, 0], [1.6, 0.85, 2.02, 2.42, 0.4]], [[-0.02, P1.L + 0.02, 0.9]]],
    [2, [[2.7, 1.25, 7, 8.3, 0], [5.6, 1.25, 7, 8.3, 0], [2.7, 1.25, 3.85, 5.2, 0], [5.6, 1.25, 3.85, 5.2, 0], [2.7, 1.25, 1.5, 2.32, 0, '#4a3a30'], [5.6, 1.25, 1.5, 2.32, 0, '#4a3a30']], [[-0.02, P2_.L + 0.02, 1.3]]],
    [5, [[1.55, 0.95, 3.85, 5.25, 0], [3.5, 0.95, 3.85, 5.25, 0]], [[-0.02, W[5].L + 0.02, 1.6]]],
  ];
  const puerta = cuadro(5.86, 6.8, 0, 2.42), balcon = cuadro(4.62, 5.72, 3.1, 5.42);
  for (const [k, hs, zo] of frente) {
    const P = W[k], L = P.L, pie = Math.min(suelo(...r[k]), suelo(...r[(k + 1) % 6])) - y - 0.2, q = hs.map(([s, w, a, b]) => cuadro(s - w / 2, s + w / 2, a, b)); if (!k) q.push(puerta, balcon);
    P.con(m, CARA, () => { P.pano(m, cuadro(0, L, 0, AL + 0.05), q, 0, ROJO, k ? 0.26 : [...hs.map(() => 0.26), 0.36, 0.3], DERRAME); P.rect(m, 0, L, pie, 0, 0, ROJO); }); hs.forEach((h) => ventana(P, h[0], h[1], h[2], h[3], h[4], h[5]));
    // hiladas a sardinel a la altura de los forjados
    for (const [a, b] of [[3.1, 3.35], [6.05, 6.3], [8.49, 8.72]]) { const co = !k && a < 4 ? [[0, 4.62], [5.72, L]] : [[0, L]]; P.con(m, SARDINEL, () => { for (const [p, z] of co) P.rect(m, p, z, a, b, 0.004, ROJO_C); }); d.con(MAT.enfoscado, () => { for (const [p, z] of co) for (const h of [a, b]) P.rect(d, p, z, h - 0.004, h + 0.004, 0.0055, '#ab9880'); }); }
    if (!k || k === 1) d.con(MAT.metal, () => P.caja(d, 0, L, 6.335, 6.35, 0.004, 0.018, '#2d2c2c'));
    // chapado de losas irregulares, escalonado, que respeta puerta y ventanas
    for (const [a, b, h] of zo) { const cor = [a, ...hs.filter((t) => t[2] < h && t[0] > a && t[0] < b).flatMap((t) => [t[0] - t[1] / 2, t[0] + t[1] / 2]), ...(!k && a < 5.9 && b > 6.8 ? [5.86, 6.8] : []), b]; for (let i = 0; i + 1 < cor.length; i++) { const top = i % 2 ? (hs.find((t) => Math.abs(t[0] - (cor[i] + cor[i + 1]) / 2) < 0.1)?.[2] ?? 0) - 0.05 : h; if (top > pie + 0.05) O.losas(P, cor[i], cor[i + 1], pie, top, 0.03, LOSA, 0.36, 0.014, JUNTA); }
      m.con(MAT.enfoscado, () => { if (a < 5.9 && b > 6.8 && !k) { P.caja(m, a, 5.86, h - 0.004, h + 0.004, 0, 0.042, JUNTA); P.caja(m, 6.8, b, h - 0.004, h + 0.004, 0, 0.042, JUNTA); } else for (let i = 0; i + 1 < cor.length; i += 2) P.caja(m, cor[i], cor[i + 1], h - 0.004, h + 0.004, 0, 0.042, JUNTA); if (b < L) P.caja(m, b - 0.004, b, 0, h, 0, 0.042, JUNTA); }); }
  }
  for (const k of [3, 4]) O.comun(W[k], 4, cuadro(0, W[k].L, Math.min(suelo(...r[k]), suelo(...r[(k + 1) % 6])) - y - 0.3, AL + 0.05), [], '#a87366');

  // esquina con Barrio Verde: pilar de losas de arriba abajo y su foco pequeño
  O.losas(P0, -0.02, 0.45, 1.6, AL, 0.03, LOSA, 0.34, 0.014, JUNTA); O.losas(W[5], W[5].L - 0.45, W[5].L + 0.02, 1.6, AL, 0.03, LOSA, 0.34, 0.014, JUNTA); m.con(MAT.enfoscado, () => { P0.caja(m, 0.45, 0.454, 1.6, AL, 0, 0.042, JUNTA); W[5].caja(m, W[5].L - 0.454, W[5].L - 0.45, 1.6, AL, 0, 0.042, JUNTA); }); m.con(MAT.metal, () => P0.caja(m, 0.16, 0.26, 7.1, 7.2, 0.03, 0.16, '#1f2022', 0.01));
  // costado oeste: remate triangular de piedra clara bajo el faldón
  P2_.con(m, 2, () => P2_.fondo(m, [[0, AL + 0.03], [P2_.L, AL + 0.03], [P2_.L, AL + 0.6], [3.46, 10.7], [0, AL + 0.6]], 0, '#c4bba9'));

  // alero de ladrillo escalonado y tejas
  W.forEach((P, k) => { if (k === 2) return; const o = { esq0: k === 3 ? 0 : giro(k), esq1: k === 1 ? 0 : giro(k + 1), tapas: true }, pf: P2[] = [[0, 0], [0.05, 0], [0.05, 0.06], [0.1, 0.06], [0.1, 0.12], [0.16, 0.12], [0.16, 0.18], [0.24, 0.18], [0.24, 0.24], [0.33, 0.24], [0.33, 0.3], [0.42, 0.3], [0.42, 0.36], [0, 0.37]]; P.con(m, LADRILLO, () => P.moldura(m, [[0, AL], [P.L, AL]], pf, '#8d6250', o)); m.con(MAT.barro, () => P.moldura(m, [[0, AL], [P.L, AL]], [[0.3, 0.36], [0.46, 0.36], [0.46, 0.42], [0.3, 0.43]], '#94796a', o)); O.tejas(P, -o.esq0 * 0.48, P.L + o.esq1 * 0.48, AL + 0.43, 0.5, 0.33, ['#a8806a', '#b08d70', '#96705e', '#a58a74'], 0.098); });
  { const e = K.ensanchar(r, 0.48), al_ = y + AL + 0.43, yc = y + 10.75, p: P2 = [167, 65.7], q: P2 = [154.4, 69.8], v = (a: P2, h: number): V3 => [a[0], h, a[1]], C = '#a07c68'; e[2] = [r[2][0] - 0.24 * P2_.u[0] * 2, r[2][1] - 0.24 * P2_.u[2] * 2]; e[3] = [r[3][0] + 0.48 * P2_.u[0], r[3][1] + 0.48 * P2_.u[2]]; for (const k of [2, 3]) e[k] = [e[k][0] + P2_.n[0] * 0.28, e[k][1] + P2_.n[2] * 0.28];
    m.con(MAT.teja, () => { m.quad(v(e[0], al_), v(e[1], al_), v(q, yc), v(p, yc), C, ARRIBA); m.tri(v(e[1], al_), v(e[2], al_), v(q, yc), C, ARRIBA); m.tri(v(e[3], al_), v(e[4], al_), v(q, yc), C, ARRIBA); m.quad(v(e[4], al_), v(e[5], al_), v(p, yc), v(q, yc), C, ARRIBA); m.tri(v(e[5], al_), v(e[0], al_), v(p, yc), C, ARRIBA); });
    // canto inclinado del costado oeste: tablero de ladrillo y tejas de remate
    m.con(MAT.barro, () => { for (const a of [e[2], e[3]]) { const A = v(a, al_), Q = v(q, yc), b = (z: V3): V3 => [z[0], z[1] - 0.12, z[2]], i = (z: V3): V3 => [z[0] - P2_.n[0] * 0.3, z[1] - 0.12, z[2] - P2_.n[2] * 0.3]; m.quad(A, Q, b(Q), b(A), '#9c7a66', P2_.n); m.quad(b(A), b(Q), i(Q), i(A), '#8d6250', [0, -1, 0]); tubo(m, [[A[0], A[1] + 0.03, A[2]], [Q[0], Q[1] + 0.03, Q[2]]], 0.09, '#a8806a', 7); } }); m.con(MAT.barro, () => { tubo(m, [v(p, yc + 0.02), v(q, yc + 0.02)], 0.1, '#a8806a', 8); }); }

  // rejas de la planta baja
  const P = P0; reja(P, 1.24, 2.16, 1.1, 2.4, -0.1); reja(P, 9.08, 9.64, 0.9, 2.24, -0.1); for (const s of [2.7, 5.6]) O.reja(P2_, s - 0.6, s + 0.6, 1.52, 2.3, -0.1, 0.12); for (const s of [1.55, 3.5]) reja(W[5], s - 0.42, s + 0.42, 3.92, 5.18, -0.1);

  // ---------- puerta de cuarterones ----------
  { const a = 5.86, b = 6.8; puertaAyto(m, d, P, a, b);
    m.con(MAT.piedra, () => { P.caja(m, a - 0.1, b + 0.1, 2.408, 2.465, -0.31, 0.05, BLANCO, 0.008); m.quad(P.en(a - 0.1, 2.408, -0.31), P.en(b + 0.1, 2.408, -0.31), P.en(b + 0.1, 2.408, 0.045), P.en(a - 0.1, 2.408, 0.045), BLANCO, [0, -1, 0]); P.caja(m, a - 0.02, b + 0.02, -0.2, 0.012, -0.36, 0.2, '#a9a49a', 0.012); }); }

  // el chapado de losas dobla en las jambas de la puerta
  { const x = (s: number, v: number): P2 => { const q = P.en(s, 0, v); return [q[0], q[2]]; }; O.losas(new Plano(x(6.795, -0.22), x(6.795, 0.03), y, y), 0, 0.25, 0.012, 1.13, 0, LOSA, 0.3, 0.008, JUNTA); O.losas(new Plano(x(5.865, 0.03), x(5.865, -0.22), y, y), 0, 0.25, 0.012, 1.13, 0, LOSA, 0.3, 0.008, JUNTA); }

  // ---------- balcón, banderas y farola ----------
  { const a = 4.15, b = 6.52, h = 3.08, V = 0.62; m.con(MAT.piedra, () => { P.caja(m, a, b, h - 0.13, h, 0, V, '#9b9682', 0.015); P.caja(m, a + 0.05, b - 0.05, h - 0.17, h - 0.13, 0, V - 0.05, '#827f6b', 0.01); });
    const n = 15, L: [Plano, number, number, number][] = [[P, a + 0.05, b - 0.05, n]]; for (const [Q, s0, s1, k] of L) for (let i = 0; i <= k; i++) balaustre(Q, s0 + ((s1 - s0) * i) / k, h, h + 0.98, V - 0.05); for (const s of [a + 0.05, b - 0.05]) for (const v of [0.08, 0.24, 0.4]) balaustre(P, s, h, h + 0.98, v);
    m.con(MAT.metal, () => { const c: V3[] = [P.en(a + 0.05, h + 0.99, 0), P.en(a + 0.05, h + 0.99, V - 0.05), P.en(b - 0.05, h + 0.99, V - 0.05), P.en(b - 0.05, h + 0.99, 0)]; for (const dy of [0, -0.9]) for (let k = 0; k < 3; k++) tubo(m, [c[k], c[k + 1]].map(([x, yy, z]): V3 => [x, yy + dy, z]), dy ? 0.01 : 0.018, HIERRO, 5); });
    // puerta del balcón: persiana a media altura y dos hojas de vidrio
    m.con(MAT.persiana, () => P.rect(m, 4.62, 5.72, 4.05, 5.42, -0.24, PERSIANA)); m.con(MAT.vidrio, () => P.rect(m, 4.62, 5.72, 3.1, 4.05, -0.28, '#39434b')); m.con(MAT.plastico, () => { for (const [p, q] of [[4.62, 4.7], [5.11, 5.23], [5.64, 5.72]]) P.caja(m, p, q, 3.1, 4.05, -0.28, -0.23, BLANCO, 0.006); for (const [p, q] of [[3.1, 3.55], [3.98, 4.05]]) P.caja(m, 4.62, 5.72, p, q, -0.28, -0.235, BLANCO, 0.006); }); m.con(MAT.piedra, () => { P.caja(m, 4.53, 5.81, 5.408, 5.465, -0.24, 0.045, BLANCO, 0.008); m.quad(P.en(4.53, 5.408, -0.24), P.en(5.81, 5.408, -0.24), P.en(5.81, 5.408, 0.045), P.en(4.53, 5.408, 0.045), BLANCO, [0, -1, 0]); });
    // paños caídos con pliegues, del mástil hacia abajo; franjas [color, desde, hasta] a lo ancho o a lo alto
    const bandera = (s: number, fr: [string, number, number][], dibujo = '') => { const pie = P.en(s, h + 0.02, V - 0.09), cima = P.en(s + 0.06, h + 3.15, V + 0.55); m.con(MAT.metal, () => tubo(m, [pie, cima], 0.021, '#8b8e90', 7, 0.016)); m.con(MAT.metal, () => esfera(m, cima, 0.035, '#b9ab7a', 9)); const en = (u: number, t: number): V3 => { const f = 0.965 - t * 0.31, x = [0, 1, 2].map((k) => pie[k] + (cima[k] - pie[k]) * f), fa = t * 10.5 + s * 5 + u * 1.7, la = Math.cos(fa * 0.9) * 0.034 * u - u * (0.13 + 0.2 * t), c = 0.03 + 0.03 * u + Math.sin(fa) * 0.062 * Math.sqrt(u); return [x[0] + P.u[0] * la + P.n[0] * c, x[1] - u * (0.98 - 0.3 * t) - 0.05 * u * Math.sin(t * 3.1), x[2] + P.u[2] * la + P.n[2] * c]; };
      const tela = (A: V3, B: V3, C: V3, D: V3, c: string) => { const p = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], q = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], N: V3 = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...N) || 1; for (const g of [1, -1]) m.quad(A, B, C, D, c, [(N[0] / l) * g, (N[1] / l) * g, (N[2] / l) * g]); };
      const pinta = (u: number, t: number, r: number, c: string, n: number, z: number, pico = 1) => { for (const g of [1, -1]) { const e = (U: number, T: number): V3 => { const h = en(U, T); return [h[0] + P.n[0] * z * g, h[1], h[2] + P.n[2] * z * g]; }, l = Array.from({ length: n }, (_, k) => { const a = (k / n) * 6.28319, R = k % 2 ? r * pico : r; return e(u + Math.cos(a) * R, t + Math.sin(a) * R); }); l.forEach((h, k) => m.tri(e(u, t), h, l[(k + 1) % n], c, [P.n[0] * g, 0, P.n[2] * g])); } };
      m.con(MAT.tela, () => { for (const [c, a0, b0] of fr) { const n = Math.max(1, Math.round((b0 - a0) * 16)); for (let j = 0; j < n; j++) for (let i = 0; i < 8; i++) { const t0 = a0 + ((b0 - a0) * j) / n, t1 = a0 + ((b0 - a0) * (j + 1)) / n; tela(en(i / 8, t0), en((i + 1) / 8, t0), en((i + 1) / 8, t1), en(i / 8, t1), c); } } if (dibujo === 'estrellas') for (let k = 0; k < 12; k++) { const q = (k / 12) * 6.28319; pinta(0.5 + 0.22 * Math.cos(q), 0.5 + 0.3 * Math.sin(q), 0.045, '#f0c93a', 10, 0.008, 0.42); } if (dibujo === 'cruz') { const U = [0, 0.11, 0.22, 0.33, 0.44, 0.56, 0.67, 0.78, 0.89, 1], T = [0, 0.07, 0.13, 0.2, 0.26, 0.32, 0.38, 0.44, 0.5, 0.56, 0.62, 0.68, 0.74, 0.8, 0.87, 0.93, 1]; for (let j = 0; j < T.length - 1; j++) for (let i = 0; i < U.length - 1; i++) { const t = (T[j] + T[j + 1]) / 2, c = t < 0.2 || t > 0.8 ? '#2f4fa8' : i === 4 || (t > 0.44 && t < 0.56) ? '#c4262e' : '#eceaf0'; tela(en(U[i], T[j]), en(U[i + 1], T[j]), en(U[i + 1], T[j + 1]), en(U[i], T[j + 1]), c); } } if (dibujo === 'aragon') { pinta(0.36, 0.5, 0.1, '#7d2328', 8, 0.008); pinta(0.36, 0.385, 0.045, '#c9a03a', 6, 0.012); for (const [u, q, c] of [[-1, -1, '#e2c14a'], [-1, 1, '#2f57a5'], [1, -1, '#eceaf0'], [1, 1, '#c0272d']] as [number, number, string][]) pinta(0.36 + u * 0.036, 0.5 + q * 0.036, 0.04, c, 8, 0.012); } if (dibujo === 'escudo') { pinta(0.36, 0.5, 0.1, '#9d2b30', 8, 0.008); pinta(0.36, 0.5, 0.05, '#d9c9a4', 8, 0.012); } }); };
    const ar: [string, number, number][] = Array.from({ length: 9 }, (_, k) => [k % 2 ? '#c0272d' : '#f0bf2b', k / 9, (k + 1) / 9]);
    // de izquierda a derecha, vistas en Street View (enero de 2025): Moyuela, España, Aragón y Unión Europea.
    // La de Moyuela: azul, blanca (triple) y azul, con la cruz de San Jorge en la blanca (Decreto 76/1986, de 10 de julio, de la DGA)
    bandera(4.3, [], 'cruz'); bandera(4.85, [['#b4212b', 0, 0.25], ['#efc02e', 0.25, 0.75], ['#b4212b', 0.75, 1]], 'escudo'); bandera(5.4, ar, 'aragon'); bandera(5.95, [['#263f9a', 0, 1]], 'estrellas'); }
  { const c = (s: number, h: number, v: number) => P.en(s, h, v); m.con(MAT.metal, () => { P.caja(m, 6.93, 7.07, 7.2, 7.42, 0, 0.05, '#6b6f72', 0.01); tubo(m, [c(7, 7.32, 0.04), c(7.05, 7.4, 0.35), c(7.18, 7.62, 0.8)], 0.027, '#7d8285', 8); const a = c(7.16, 7.6, 0.72), b = c(7.42, 7.86, 1.36); tubo(m, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.02, (a[2] + b[2]) / 2], b], 0.105, '#8e9497', 10, 0.075); }); m.con(MAT.plastico, () => { const a = c(7.22, 7.6, 0.86), b = c(7.4, 7.77, 1.3); tubo(m, [a, b], 0.082, '#ece6d2', 8, 0.06); }); m.con(MAT.plastico, () => P.caja(m, 6.93, 7.06, 6.62, 6.76, 0, 0.05, '#d8d2ae', 0.008)); }

  // ---------- rótulo de azulejos, escudo y plaquitas ----------
  { const a = 6.2, b = 8.12, h = 5.68, AZ = '#2e4f9c'; m.con(MAT.baldosa, () => { for (let k = 0; k < 13; k++) P.caja(m, a + ((b - a) * k) / 13 + 0.002, a + ((b - a) * (k + 1)) / 13 - 0.002, h, h + 0.2, 0, 0.018, tono('#e8ebee', al(k * 3), 0.04), 0.003); });
    m.con(MAT.plastico, () => { for (const s of [a + 0.02, b - 0.17]) { for (const q of [0.03, 0.142]) P.rect(m, s, s + 0.15, h + q, h + q + 0.028, 0.025, AZ); P.rect(m, s, s + 0.15, h + 0.092, h + 0.108, 0.025, '#c2413a'); for (const q of [0.058, 0.108]) P.rect(m, s + 0.067, s + 0.083, h + q, h + q + 0.034, 0.025, '#c2413a'); } const T = 'AYUNTAMIENTO MOYUELA', an = (c: string) => GLIFOS[c]?.[0] ?? 0.4, e = 1.5 / [...T].reduce((s, c) => s + an(c), 0); let x = a + 0.21; for (const ch of T) { for (const f of glifo(ch)) m.tri(...(f.map(([p, q]) => P.en(x + p * e, h + 0.05 + q * 0.1, 0.0255)) as [V3, V3, V3]), AZ, P.n); x += an(ch) * e; } });
    const c = 7.2, h0 = 4.5; m.con(MAT.baldosa, () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) P.caja(m, c - 0.38 + i * 0.19 + 0.0015, c - 0.38 + (i + 1) * 0.19 - 0.0015, h0 + j * 0.19 + 0.0015, h0 + (j + 1) * 0.19 - 0.0015, 0, 0.018, tono('#eceae3', al(i * 3 + j * 5), 0.04), 0.003); });
    m.con(MAT.plastico, () => escudo((q, capa, col) => P.fondo(m, q.map(([p, z]): P2 => [c + p * 0.56, h0 + 0.03 + z * 0.555]), 0.0235 + capa * 0.0012, PASTEL[col] ?? col)));
    for (const [s, w] of [[4.42, 0.2], [9.34, 0.2]] as [number, number][]) { m.con(MAT.plastico, () => { P.caja(m, s - w / 2, s + w / 2, 2.62, 2.86, 0, 0.012, '#e6e4dc', 0.003); }); d.con(MAT.plastico, () => { for (let k = 0; k < 2; k++) P.rect(d, s - 0.07, s + 0.07, 2.8 - k * 0.035, 2.815 - k * 0.035, 0.013, '#4b4b4b'); for (const [p, q] of [[-0.05, 2.7], [-0.02, 2.7], [-0.035, 2.675]]) P.fondo(d, arco(s + p, q, 0.012, 0, 5.6, 8), 0.0135, '#2e4f9c'); P.rect(d, s + 0.02, s + 0.08, 2.67, 2.71, 0.013, '#7d7d7d'); }); } }
  // cenefa azul de los azulejos y cable de la farola a su caja
  d.con(MAT.baldosa, () => { const AZ = '#8ea3c4'; for (const [a, b, h0, h1] of [[6.2, 8.12, 5.68, 5.88], [6.82, 7.58, 4.5, 5.64]]) { for (const h of [h0, h1 - 0.008]) P.rect(d, a, b, h, h + 0.008, 0.0192, AZ); for (const q of [a, b - 0.008]) P.rect(d, q, q + 0.008, h0, h1, 0.0192, AZ); } });
  d.con(MAT.metal, () => tubo(d, [P.en(7, 7.22, 0.03), P.en(7.05, 7.0, 0.06), P.en(7, 6.76, 0.03)], 0.007, '#1d1d1f', 4));

  // ---------- acera de hormigón claro con bordillo, a lo largo de las dos fachadas a la calle ----------
  { const AN = 0.75, g1 = giro(1) * AN, p2 = (Q: Plano, s: number, v: number): P2 => { const q = Q.en(s, 0, v); return [q[0], q[2]]; }, tr: [P2, P2][] = [], ancha = (Q: Plano, s: number): P2 => { const [x] = p2(Q, s, AN); return p2(Q, s, AN - 0.4 * Math.max(0, Math.min(1, (x - 163) / 4))); }; /* Street View: de 0,6 a 0,8 m, y solo 0,3 m en la parte estrecha hacia Barrio Verde */ for (const [Q, a0, b0] of [[P0, 0, g1], [P1, -g1, 0]] as [Plano, number, number][]) { const n = Math.round(Q.L / 1.1); for (let k = Q === P0 ? 0 : 1; k <= n; k++) { const f = k / n; tr.push([p2(Q, Q.L * f, 0), ancha(Q, a0 + (Q.L + b0 - a0) * f)]); } }
    const v = (p: P2, h: number): V3 => [p[0], suelo(...p) + h, p[1]], T = 0.235, mez = (a: P2, b: P2, f: number): P2 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; m.con(MAT.enfoscado, () => { for (let k = 0; k + 1 < tr.length; k++) { const [a, A] = tr[k], [b, B] = tr[k + 1], c = tono('#8f8d88', al(k * 3.1), 0.08), C = tono('#6d6b67', al(k * 5.3), 0.1), N: V3 = [(A[0] - a[0]) / AN, 0, (A[1] - a[1]) / AN], e = (f: number, g: number) => mez(mez(a, b, f), mez(A, B, f), g), tira = (g0: number, g1_: number, h0: number, h1: number, col: typeof c, n: V3) => m.quad(v(e(0.006, g0), h0), v(e(0.994, g0), h0), v(e(0.994, g1_), h1), v(e(0.006, g1_), h1), col, n);
      m.quad(v(a, T - 0.012), v(b, T - 0.012), v(B, T - 0.012), v(A, T - 0.012), '#55534f', ARRIBA); m.con(MAT.baldosa, () => tira(0, 0.86, T, T, c, ARRIBA)); tira(0.872, 0.985, T, T, C, ARRIBA); tira(0.985, 1, T, T - 0.015, C, [N[0], 1, N[2]]); m.quad(v(A, T - 0.015), v(B, T - 0.015), v(B, 0.02), v(A, 0.02), C, N); }
      for (const [k, w] of [[0, 1], [tr.length - 1, tr.length - 2]]) { const [a, A] = tr[k], z = tr[w][0]; m.quad(v(a, T), v(A, T), v(A, 0.02), v(a, 0.02), '#6d6b67', [a[0] - z[0], 0, a[1] - z[1]]); }
      // rampa de mortero claro ante la puerta, de lado a lado de la acera
      const q = (s: number, w: number, h: number): V3 => { const [x, z] = p2(P0, s, w); return [x, h || suelo(x, z) + T + 0.006, z]; }, ys = y + 0.004; for (let k = 0; k < 4; k++) { const a = 5.72 + k * 0.305, b = a + 0.305; m.quad(q(a, 0.04, ys), q(b, 0.04, ys), q(b, AN - 0.13, 0), q(a, AN - 0.13, 0), '#cbc5b8', ARRIBA); } for (const [a, g] of [[5.72, -1], [6.94, 1]]) m.quad(q(a, 0.04, ys), q(a, AN - 0.13, 0), q(a, AN - 0.13, 0), q(a, 0.04, 0), '#bdb7aa', [P0.u[0] * g, 0, P0.u[2] * g]); }); }
  // cable de la fachada, grapado al muro
  for (const Q of [P0, P1]) m.con(MAT.metal, () => { for (const [h, v, g] of [[6.33, 0.022, 0.014], [6.355, 0.018, 0.009]]) tubo(m, Array.from({ length: 13 }, (_, k): V3 => Q.en((Q.L * k) / 12, h - (k % 2 ? 0.008 : 0), v)), g, '#1b1b1d', 5); });
  d.con(MAT.metal, () => { for (const Q of [P0, P1]) for (let k = 0; k <= 6; k++) Q.caja(d, Math.min(Q.L - 0.03, (Q.L * k) / 6), Math.min(Q.L, (Q.L * k) / 6 + 0.03), 6.31, 6.375, 0, 0.04, '#77777a'); });

  // ---------- rótulos y piezas pequeñas ----------
  const letra = (Q: Plano, T: string, s: number, h: number, alto: number, ancho: number, v: number, c: string) => { const an = (x: string) => GLIFOS[x]?.[0] ?? 0.4, W_ = [...T].reduce((t, x) => t + an(x), 0), e = Math.min(alto, ancho / W_); let x = s - (W_ * e) / 2; m.con(MAT.plastico, () => { for (const ch of T) { for (const f of glifo(ch)) m.tri(...(f.map(([p, q]) => Q.en(x + p * e, h + q * alto, v)) as [V3, V3, V3]), c, Q.n); x += an(ch) * e; } }); };
  { const Q = P2_, c = 1.1; m.con(MAT.baldosa, () => { for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) Q.caja(m, c - 0.5 + i * 0.2 + 0.0015, c - 0.3 + i * 0.2 - 0.0015, 4.25 + j * 0.2 + 0.0015, 4.45 + j * 0.2 - 0.0015, 0, 0.018, tono('#eceae3', al(i * 3 + j * 5), 0.04), 0.003); });
    letra(Q, 'AYUNTAMIENTO', c, 5.09, 0.1, 0.88, 0.0245, '#2e4f9c'); letra(Q, 'MOYUELA', c, 4.31, 0.1, 0.7, 0.0245, '#2e4f9c'); m.con(MAT.plastico, () => escudo((q, capa, col) => Q.fondo(m, q.map(([a, b]): P2 => [c + a * 0.34, 4.45 + b * 0.335]), 0.0235 + capa * 0.0012, PASTEL[col] ?? col)));
    m.con(MAT.baldosa, () => Q.caja(m, 0.4, 1, 2.7, 3, 0, 0.02, '#e9e8e2', 0.004)); placaGlorieta(m, d, Q);
    // buzón amarillo de Correos
    buzonCorreos(m, d, Q, 0.34, Q.cota - y - 0.12 + 1); }
  tapasFerial(m, suelo, [[163.9, 59.8], [161.6, 60.3]]);
  return seg;
}
