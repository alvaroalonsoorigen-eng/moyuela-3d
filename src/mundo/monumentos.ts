/** Edificios singulares de Moyuela: iglesia de la Piedad, San Clemente, Santa María de Allende, San Jorge, castillo y Ayuntamiento.
 *  Planta del Catastro, alturas láser del IGN y Street View (enero de 2025). Los detalles pequeños están estimados sobre la foto. */
import { type Malla, MAT, type V3 } from './malla';
import type { Segmento } from './edificios';
import { mallaIglesia } from './iglesia';
import { mallaClemente } from './clemente';
import { mallaAyuntamiento } from './ayuntamiento';
import { mallaFuente } from './fuente';
import { mallaLavadero } from './lavadero';
import { mallaGallo } from './gallo';
import { ShapeUtils, Vector2 } from 'three';
import { ARRIBA, SILLERIA, MAMPOSTERIA, ENLUCIDO, FORJA, MADERA, kit, type P2 } from './kit';

/** Parcelas del Catastro que se sustituyen por el modelo hecho a mano. */
const SUSTITUIDAS = new Set<string>(['4553101XL7545D', '4552702XL7545B_part1', '4552702XL7545B_part2', '4552702XL7545B_part3', '4255102XL7545E_part2', '4254204XL7545C_part1', '001504400XL75E_part1', 'osm:way/908142562', '4353702XL7545C_part3', '4453301XL7545C_part1']);
export const esMonumento = (id: string) => SUSTITUIDAS.has(id.split('_')[0]) || SUSTITUIDAS.has(id);

const SILLAR_R = '#d3a896', SILLAR_C = '#dcbcab', LADR = '#b88570', LADR_C = '#c4957f', MAMP = '#cdbfa8', TEJA_A = '#a58371';

export function mallaMonumentos(m: Malla, d: Malla, suelo: (x: number, z: number) => number, fino?: Malla): Segmento[] {
  const seg: Segmento[] = [];
  const K = kit(m, d, seg, [SILLAR_R, SILLAR_C, MAMP, LADR, LADR_C]);
  const { muro, haciaFuera, ensanchar, banda, inclinado, plano, tronco } = K;
  type Pl = ReturnType<typeof plano>;
  /** Plano de la pared a-b cuya cara mira hacia n. */
  const cara = (a: P2, b: P2, y: number, n: V3): Pl => (-(b[1] - a[1]) * n[0] + (b[0] - a[0]) * n[2] > 0 ? plano(a, b, y) : plano(b, a, y));
  const v3 = (p: P2, h: number): V3 => [p[0], h, p[1]];
  const lados = (r: P2[], y0: number, y1: number, c: string, tipo: number, sin: number[] = [], choca = true) => r.forEach((a, k) => {
    const b = r[(k + 1) % r.length]; if (choca) seg.push([a[0], a[1], b[0], b[1]]);
    if (!sin.includes(k)) m.con(tipo === ENLUCIDO ? MAT.enfoscado : MAT.piedra, () => muro(a, b, y0, y0, y1, y1, c, tipo, haciaFuera(r, k)));
  });
  /** Tejado a dos aguas sobre un rectángulo; la cumbrera va de la mitad del lado 3-0 a la del 1-2. */
  const tejado = (r: P2[], y: number, yc: number, hast: string, tipo: number, vuelo = 0.4, atras: [string, number] = [hast, tipo]) => {
    const e = ensanchar(r, vuelo), med = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], p = med(e[3], e[0]), q = med(e[1], e[2]);
    m.con(MAT.teja, () => { m.quad(v3(e[0], y), v3(e[1], y), v3(q, yc), v3(p, yc), TEJA_A, ARRIBA); m.quad(v3(e[2], y), v3(e[3], y), v3(p, yc), v3(q, yc), TEJA_A, ARRIBA); });
    // Los hastiales siguen el aparejo del muro que coronan.
    for (const [i, j, c, t] of [[1, 2, hast, tipo], [3, 0, ...atras]] as [number, number, string, number][]) { const a = r[i], b = r[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]); m.con(t === ENLUCIDO ? MAT.enfoscado : MAT.piedra, () => { m.marco = { ox: a[0], oz: a[1], ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, tipo: t, L }; m.tri(v3(a, y - 0.05), v3(b, y - 0.05), v3(med(a, b), yc - 0.08), c, haciaFuera(r, i)); m.marco = null; }); }
  };
  const faldon = (r: P2[], ys: number[], c = TEJA_A) => m.con(MAT.teja, () => { const vs = r; for (let k = 1; k + 1 < vs.length; k++) m.tri(v3(vs[0], ys[0]), v3(vs[k], ys[k]), v3(vs[k + 1], ys[k + 1]), c, ARRIBA); });
  /** Farol de forja sobre palomilla. */
  const farol = (w: Pl, s: number, h: number) => { w.caja(s - 0.02, s + 0.02, h, h + 0.04, 0.55, FORJA); w.caja(s - 0.02, s + 0.02, h - 0.5, h, 0.03, FORJA); m.con(MAT.metal, () => { const c = w.en(s, h, 0.5); tronco(c[0], c[2], 0.1, 0.16, c[1] + 0.06, c[1] + 0.42, 4, 0.78, '#d9d4c0'); tronco(c[0], c[2], 0.2, 0.03, c[1] + 0.42, c[1] + 0.6, 4, 0.78, FORJA); }); };

  // Iglesia de Nuestra Señora de la Piedad: en iglesia.ts
  seg.push(...mallaIglesia(m, fino ?? d, suelo));

  /** Polígono plano pegado a una pared: q en metros a lo largo y a lo alto. */
  /** Aparejo de verdad sobre la cara de una pieza saliente. */
  const forra = (w: Pl, s0: number, s1: number, h0: number, h1: number, v: number, c: string, tipo = SILLERIA) => { const a = w.en(s0, h0, v), b = w.en(s1, h0, v), o = w.en(0, 0, 0), f = w.en(0, 0, 1); m.con(MAT.piedra, () => muro([a[0], a[2]], [b[0], b[2]], a[1], a[1], a[1] + h1 - h0, a[1] + h1 - h0, c, tipo, [f[0] - o[0], 0, f[2] - o[2]])); };
  /** Rosca de arco: ladrillos o dovelas en abanico, macizos. */
  const rosca = (w: Pl, s: number, h: number, r0: number, r1: number, v: number, n: number, cs: string[], mat: number = MAT.barro) => m.con(mat, () => { const o = w.en(0, 0, 0), f = w.en(0, 0, 1), N: V3 = [f[0] - o[0], 0, f[2] - o[2]], p = (a: number, r: number, d: number) => w.en(s + Math.cos(a) * r, h + Math.sin(a) * r, d); for (let k = 0; k < n; k++) { const g = 0.12 / n, a = (Math.PI * k) / n + g, b = (Math.PI * (k + 1)) / n - g, c = cs[k % cs.length]; m.quad(p(a, r0, v), p(b, r0, v), p(b, r1, v), p(a, r1, v), c, N); m.quad(p(a, r1, v), p(b, r1, v), p(b, r1, 0), p(a, r1, 0), c, [0, 1, 0]); m.quad(p(a, r0, v), p(b, r0, v), p(b, r0, 0), p(a, r0, 0), c, [0, -1, 0]); } });
  /** Arco de dovelas de verdad, en cuña; antes eran cajas rectas y el borde salía en dientes de sierra. */
  const anillo = (w: Pl, s: number, r: number, hy: number, g: number, v: number, c: string, c2: string, n = 15) => rosca(w, s, hy, r - g / 2, r + g / 2, v, n, [c, c2], MAT.piedra);

  // Ermita de San Clemente: en clemente.ts
  seg.push(...mallaClemente(m, fino ?? d, suelo));

  // ==================== Santa María de Allende ====================
  {
    const a: P2 = [-208.9, -89.1], u: P2 = [0.871, -0.49], n: P2 = [0.49, 0.871], F = (s: number, t: number): P2 => [a[0] + u[0] * s + n[0] * t, a[1] + u[1] * s + n[1] * t], R = (q: number[][]) => q.map((p) => F(p[0], p[1])), y = 9.45;
    // revoco ocre, sillería gris del pórtico y ábside de la foto del Catastro (2015)
    const OCRE = '#c39360', SILLAR_R = '#bfa587', SILLAR_C = '#cfc1aa';
    const nave = R([[0.9, -2.6], [13.6, -2.6], [13.6, -9.4], [0.9, -9.4]]); lados(nave, 6, y + 3.6, OCRE, ENLUCIDO, [1]);
    { const C = R([[13.6, -2.7], [14.9, -2.7], ...Array.from({ length: 11 }, (_, k) => { const g = Math.PI / 2 - (Math.PI * (k + 1)) / 12; return [14.9 + Math.cos(g) * 3.3, -6 + Math.sin(g) * 3.3]; }), [14.9, -9.3], [13.6, -9.3]]), cen = F(14.6, -6); C.forEach((a, k) => { if (k === C.length - 1) return; const b = C[k + 1], N: V3 = [(a[0] + b[0]) / 2 - cen[0], 0, (a[1] + b[1]) / 2 - cen[1]]; seg.push([...a, ...b]); m.con(MAT.enfoscado, () => muro(a, b, 6, 6, y + 3.35, y + 3.35, OCRE, ENLUCIDO, N)); const e = (p: P2): P2 => [p[0] + (p[0] - cen[0]) * 0.1, p[1] + (p[1] - cen[1]) * 0.1]; m.con(MAT.teja, () => m.tri(v3(e(a), y + 3.4), v3(e(b), y + 3.4), v3(F(13.6, -6), y + 5), TEJA_A, ARRIBA)); m.con(MAT.barro, () => { m.quad(v3(e(a), y + 3.4), v3(e(b), y + 3.4), v3(b, y + 3.3), v3(a, y + 3.3), LADR, [0, -1, 0]); }); }); }
    const e = ensanchar(nave, 0.3), hr = y + 5.3, p = F(0.8, -6), q = F(13.8, -6); m.con(MAT.teja, () => { m.quad(v3(e[0], y + 3.6), v3(e[1], y + 3.6), v3(q, hr), v3(p, hr), TEJA_A, ARRIBA); m.quad(v3(e[2], y + 3.6), v3(e[3], y + 3.6), v3(p, hr), v3(q, hr), TEJA_A, ARRIBA); });
    m.con(MAT.enfoscado, () => m.tri(v3(nave[1], y + 3.55), v3(nave[2], y + 3.55), v3(F(13.6, -6), hr - 0.05), OCRE, [u[0], 0, u[1]]));
    // muro de los pies rematado en espadaña escalonada
    const es = (s0: number, s1: number, h0: number, h1: number, c = SILLAR_R, sin: number[] = []) => { const r = R([[0, s1], [0.9, s1], [0.9, s0], [0, s0]]); lados(r, h0 < 1 ? 6 : y + h0, y + h1, c, SILLERIA, sin, h0 < 1); m.con(MAT.piedra, () => m.quad(v3(r[0], y + h1), v3(r[1], y + h1), v3(r[2], y + h1), v3(r[3], y + h1), c, ARRIBA)); return r; };
    es(-9.6, 0, 0, 4.4); es(-8.4, -2.4, 4.4, 5.6); const top = es(-7.4, -3.6, 5.6, 8.4, SILLAR_C, [1, 3]); banda(top, y + 8.2, y + 8.5, 0.16, SILLAR_R); inclinado(ensanchar(top, 0.16), [y + 8.5, y + 8.5, y + 8.5, y + 8.5], SILLAR_R); es(-6.3, -4.7, 8.5, 9.2);
    for (const [w, s] of [[plano(F(0, -9.6), F(0, 0), y), 4.1], [plano(F(0.9, 0), F(0.9, -9.6), y), 5.5]] as [Pl, number][]) {
      // Hueco de la campana abierto de lado a lado: cada cara lleva el arco recortado y el grueso del muro se ve por dentro.
      const R_ = 0.575, yr = 7.7 - R_, b0 = 6.05, arco: P2[] = [[s - R_, b0], [s + R_, b0], ...Array.from({ length: 17 }, (_, k): P2 => [s + Math.cos((k / 16) * Math.PI) * R_, yr + Math.sin((k / 16) * Math.PI) * R_])], o = w.en(0, 0, 0), f = w.en(0, 0, 1), U = w.en(1, 0, 0), N: V3 = [f[0] - o[0], 0, f[2] - o[2]];
      const cara_: P2[] = [[s - 1.9, 5.6], [s + 1.9, 5.6], [s + 1.9, 8.4], [s - 1.9, 8.4]], vs = [...cara_, ...arco];
      m.con(MAT.piedra, () => { m.marco = { ox: o[0], oz: o[2], ux: U[0] - o[0], uz: U[2] - o[2], tipo: SILLERIA, L: w.L }; for (const [i, j, k] of ShapeUtils.triangulateShape(cara_.map((p) => new Vector2(...p)), [arco.map((p) => new Vector2(...p))])) m.tri(w.en(...vs[i], 0), w.en(...vs[j], 0), w.en(...vs[k], 0), SILLAR_C, N); m.marco = null;
        arco.forEach((a, k) => { const b = arco[(k + 1) % arco.length], me: P2 = [(a[0] + b[0]) / 2 - s, (a[1] + b[1]) / 2 - 6.9], q = w.en(-me[0], 0, 0); m.quad(w.en(...a, 0), w.en(...b, 0), w.en(...b, -0.45), w.en(...a, -0.45), SILLAR_R, [q[0] - o[0], -me[1], q[2] - o[2]]); }); });
      anillo(w, s, 0.66, yr, 0.17, 0.05, SILLAR_R, SILLAR_C, 11); for (const g of [-1, 1]) w.caja(s + g * 0.66 - 0.085, s + g * 0.66 + 0.085, b0, yr, 0.05, SILLAR_R);
    }
    // pórtico: teja vieja sobre viga y cuatro columnas de piedra
    const largo = 9.2; for (let k = 0; k < 4; k++) { const c = F(1.6 + (k * (largo - 1.4)) / 3, -0.35); m.con(MAT.piedra, () => { tronco(c[0], c[1], 0.3, 0.27, y - 1, y + 0.3, 4, 0.26, SILLAR_C); tronco(c[0], c[1], 0.19, 0.17, y + 0.3, y + 2.25, 8, 0.39, SILLAR_C); tronco(c[0], c[1], 0.18, 0.28, y + 2.25, y + 2.45, 8, 0, SILLAR_C); }); seg.push([c[0] - 0.2, c[1], c[0] + 0.2, c[1]], [c[0], c[1] - 0.2, c[0], c[1] + 0.2]); }
    const viga = plano(F(0.9, -0.2), F(1.2 + largo, -0.2), y); viga.caja(0, viga.L, 2.45, 2.72, 0.05, MADERA); m.con(MAT.madera, () => { const r = R([[0.9, -0.5], [1.2 + largo, -0.5]]); m.quad(v3(F(0.9, -0.2), y + 2.45), v3(F(1.2 + largo, -0.2), y + 2.45), v3(r[1], y + 2.45), v3(r[0], y + 2.45), MADERA, [0, -1, 0]); });
    { const c = [F(0.9, 0.25), F(1.4 + largo, 0.25), F(1.4 + largo, -2.7), F(0.9, -2.7)]; faldon(c, [y + 2.7, y + 2.7, y + 3.75, y + 3.75]); m.con(MAT.madera, () => m.quad(v3(c[0], y + 2.66), v3(c[1], y + 2.66), v3(c[2], y + 3.7), v3(c[3], y + 3.7), '#7c5c42', [0, -1, 0])); }
    const w = plano(nave[0], nave[1], y); w.arco(4.6, 2.5, 0, 2.95, 0.03, SILLAR_C); anillo(w, 4.6, 1.02, 1.7, 0.3, 0.06, SILLAR_C, SILLAR_R, 13); w.arco(4.6, 1.7, 0, 2.55, 0.08, MADERA); w.rect(4.59, 4.61, 0, 2.5, 0.1, '#2b1a10'); w.caja(2.5, 3.05, 1.4, 1.95, 0.03, '#d9d4cc'); w.rect(2.53, 3.02, 1.43, 1.92, 0.035, '#8a2436'); w.caja(6.35, 6.65, 1.55, 1.85, 0.03, '#e8ebee');
    // andén de hormigón bajo el pórtico y murete del lado de la calle, que queda más alta
    { const n_ = 8, q = (s: number, t: number, b = 0): V3 => { const p = F(s, t); return [p[0], b ? b : suelo(...p) + 0.22, p[1]]; }; m.con(MAT.hormigon, () => { for (let k = 0; k < n_; k++) { const s0 = 0.9 + (k * 9.7) / n_, s1 = 0.9 + ((k + 1) * 9.7) / n_; for (const [t0, t1] of [[-2.6, -1.1], [-1.1, 0.12]]) m.quad(q(s0, t0), q(s1, t0), q(s1, t1), q(s0, t1), '#a89c8e', ARRIBA); m.quad(q(s0, 0.12), q(s1, 0.12), q(s1, 0.12, 8), q(s0, 0.12, 8), '#9c9184', [n[0], 0, n[1]]); } m.quad(q(10.6, 0.12), q(10.6, -2.6), q(10.6, -2.6, 8), q(10.6, 0.12, 8), '#9c9184', [u[0], 0, u[1]]); }); }
    farol(plano(F(10.4, -2.6), F(12, -2.6), y), 0.5, 3.2); farol(plano(F(0, -9.6), F(0, 0), y), 8.2, 3.2);
  }

  // ==================== San Jorge y el castillo ====================
  {
    // Fachada al patio del castillo, según la foto del Catastro (2015) contrastada con la foto aérea y el sol de esa hora.
    const r: P2[] = [[-9.2, 177.5], [-3.2, 181.9], [0.5, 175.4], [-5.7, 171.7]], y = 22.7, LADO = '#d3a878', FRENTE = '#a98a66', TAPIAL = '#a8755c';
    lados(r, 18, y + 4.6, LADO, ENLUCIDO, [2]); lados(r, 18, y + 4.6, FRENTE, MAMPOSTERIA, [0, 1, 3], false); banda([r[1], r[2]], y + 4.44, y + 4.6, 0.16, LADR); banda([r[3], r[0]], y + 4.44, y + 4.6, 0.16, LADR);
    tejado([r[1], r[2], r[3], r[0]], y + 4.6, y + 6.1, FRENTE, MAMPOSTERIA, 0.3, [LADO, ENLUCIDO]);
    { const g = Math.max(suelo(...r[2]), suelo(...r[3])) + 0.06, w = cara(r[2], r[3], g, [0.51, 0, -0.86]), s = w.L / 2, al = y + 6.1 - g;
      w.caja(s - 1.35, s + 1.35, 1.75, 3.4, 0.012, FRENTE); forra(w, s - 1.35, s + 1.35, 1.75, 3.4, 0.016, FRENTE, MAMPOSTERIA); rosca(w, s, 1.95, 0.72, 1.3, 0.05, 33, [LADR, '#a5654c', LADR_C]); w.arco(s, 1.5, 0, 2.7, 0.032, '#5d2f25'); for (const q of [-0.36, 0, 0.36]) w.rect(s + q - 0.008, s + q + 0.008, 0, 2.6 - (q ? 0.14 : 0), 0.038, '#38190f'); for (const h of [0.5, 1.2, 1.9]) for (const q of [-0.54, -0.18, 0.18, 0.54]) w.rect(s + q - 0.02, s + q + 0.02, h, h + 0.04, 0.044, FORJA); w.caja(s - 0.95, s + 0.95, -0.6, 0.02, 0.5, '#b9ab93');
      farol(w, s, 4.1); w.caja(s + 1.6, s + 1.85, 1.75, 2, 0.03, '#e8ebee');
      // espadañita con su ojo y cruz de forja
      const o = w.en(0, 0, 0), f = w.en(0, 0, 1), N: V3 = [f[0] - o[0], 0, f[2] - o[2]], n = 28, base = al - 0.18, fu = (a: number): P2 => { const c = Math.cos(a), q = Math.sin(a); return q >= 0 ? [s + c * (0.68 - 0.08 * q), base + 0.42 + q * 0.5] : [s + Math.max(-0.68, Math.min(0.68, c * 1.6)), base + 0.42 + Math.max(-0.42, q * 1.2)]; }, de = (a: number): P2 => [s + Math.cos(a) * 0.23, base + 0.42 + Math.sin(a) * (Math.sin(a) > 0 ? 0.22 : 0.16)];
      m.con(MAT.enfoscado, () => { for (let k = 0; k < n; k++) { const a = (k / n) * 6.28319, b = ((k + 1) / n) * 6.28319, A = fu(a), B = fu(b), C = de(b), D = de(a); for (const [v, g_] of [[0.02, 1], [-0.42, -1]]) m.quad(w.en(...A, v), w.en(...B, v), w.en(...C, v), w.en(...D, v), '#b8a88e', [N[0] * g_, 0, N[2] * g_]); m.quad(w.en(...A, 0.02), w.en(...B, 0.02), w.en(...B, -0.42), w.en(...A, -0.42), '#c2b399', [0, 1, 0]); m.quad(w.en(...D, 0.02), w.en(...C, 0.02), w.en(...C, -0.42), w.en(...D, -0.42), '#a39379', [0, -1, 0]); } });
      m.con(MAT.metal, () => { const c = plano(((q) => [q[0], q[2]] as P2)(w.en(0, 0, -0.2)), ((q) => [q[0], q[2]] as P2)(w.en(w.L, 0, -0.2)), g), h = base + 0.9; c.caja(s - 0.025, s + 0.025, h, h + 0.75, 0.04, FORJA); c.caja(s - 0.24, s + 0.24, h + 0.45, h + 0.5, 0.04, FORJA); }); }
    // lienzos de tapial del castillo: planta de la foto aérea; coronación por láser, estimada
    const L: P2[] = [[-3, 151.3], [-12.9, 168.1], [-8.2, 170.9], [-7.5, 169.8], [-11.4, 167.6], [-1.9, 151.9]], cota = (s: number) => 23.9 - Math.max(0, 168 - s) * 0.012;
    L.forEach((a, k) => { const b = L[(k + 1) % 6], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2)), N = haciaFuera(L, k); seg.push([...a, ...b]); for (let i = 0; i < n; i++) { const e = (t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = e(i / n), s = e((i + 1) / n); m.con(MAT.enfoscado, () => muro(p, s, 15, 15, cota(p[1]), cota(s[1]), TAPIAL, ENLUCIDO, N)); } });
    inclinado(L, L.map((v) => cota(v[1]) - 0.005), TAPIAL);
    // lienzo del este con dos huecos pequeños; altura estimada por su sombra
    { const A: P2 = [14, 159.5], B: P2 = [4.5, 177.5], l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux: P2 = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], nn: P2 = [-ux[1], ux[0]], G = 0.24, P = (s: number, v: number): P2 => [A[0] + ux[0] * s + nn[0] * v, A[1] + ux[1] * s + nn[1] * v], top = (s: number) => 21.3 + (s / l) * 1.25; seg.push([...A, ...B]);
      const paño = (a: number, b: number, h0: number | null, h1: number | null) => { for (const g of [1, -1]) m.con(MAT.enfoscado, () => muro(P(a, G * g), P(b, G * g), h0 ?? 17, h0 ?? 17, h1 ?? top(a), h1 ?? top(b), TAPIAL, ENLUCIDO, [nn[0] * g, 0, nn[1] * g])); m.con(MAT.enfoscado, () => m.quad(v3(P(a, G), h1 ?? top(a)), v3(P(b, G), h1 ?? top(b)), v3(P(b, -G), h1 ?? top(b)), v3(P(a, -G), h1 ?? top(a)), TAPIAL, ARRIBA)); };
      const H = [l - 5.6, l - 5.1, l - 3.4, l - 2.9], b0 = 21.35, b1 = 21.8; paño(0, H[0], null, null); paño(H[1], H[2], null, null); paño(H[3], l, null, null); for (const [a, b] of [[H[0], H[1]], [H[2], H[3]]]) { paño(a, b, null, b0); paño(a, b, b1, null); for (const s of [a, b]) m.con(MAT.enfoscado, () => m.quad(v3(P(s, G), b0), v3(P(s, -G), b0), v3(P(s, -G), b1), v3(P(s, G), b1), TAPIAL, s === a ? [ux[0], 0, ux[1]] : [-ux[0], 0, -ux[1]])); }
      for (const [s, g] of [[0, -1], [l, 1]]) m.con(MAT.enfoscado, () => muro(P(s, G), P(s, -G), 17, 17, top(s), top(s), TAPIAL, ENLUCIDO, [ux[0] * g, 0, ux[1] * g])); }
  }

  // Un archivo por monumento; las piezas comunes, en obra.ts
  for (const hace of [mallaAyuntamiento, mallaFuente, mallaLavadero, mallaGallo]) seg.push(...hace(m, fino ?? d, suelo));
  return seg;
}
