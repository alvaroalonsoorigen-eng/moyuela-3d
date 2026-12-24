/** Edificios singulares de Moyuela: iglesia de la Piedad, San Clemente, Santa María de Allende, San Jorge, castillo y Ayuntamiento.
 *  Planta del Catastro, alturas láser del IGN y Street View (enero de 2025). Los detalles pequeños están estimados sobre la foto. */
import { type Malla, MAT, type V3 } from './malla';
import type { Segmento } from './edificios';
import { mallaIglesia } from './iglesia';
import { ShapeUtils, Vector2 } from 'three';
import { escudo } from './escudo';
import { GLIFOS, glifo } from './detalles';
import { ARRIBA, SILLERIA, MAMPOSTERIA, ENLUCIDO, DE_LADRILLO, HUECO, FORJA, MADERA, kit, type P2 } from './kit';

/** Parcelas del Catastro que se sustituyen por el modelo hecho a mano. */
const SUSTITUIDAS = new Set<string>(['4553101XL7545D', '4552702XL7545B_part1', '4552702XL7545B_part2', '4552702XL7545B_part3', '4255102XL7545E_part2', '4254204XL7545C_part1', '001504400XL75E_part1', 'osm:way/908142562', '4353702XL7545C_part3', '4453301XL7545C_part1']);
export const esMonumento = (id: string) => SUSTITUIDAS.has(id.split('_')[0]) || SUSTITUIDAS.has(id);

const SILLAR_R = '#d3a896', SILLAR_C = '#dcbcab', LADR = '#b88570', LADR_C = '#c4957f', MAMP = '#cdbfa8', TEJA_A = '#a58371', ROJO = '#b07a68', ROJO_C = '#b4705b', AZULEJO = '#3f6184', BLANCO = '#e9e4da', PERSIANA = '#dedbd3';

export function mallaMonumentos(m: Malla, d: Malla, suelo: (x: number, z: number) => number, fino?: Malla): Segmento[] {
  const seg: Segmento[] = [];
  const K = kit(m, d, seg, [SILLAR_R, SILLAR_C, MAMP, LADR, LADR_C]);
  const { muro, haciaFuera, ensanchar, banda, aPunta, inclinado, plano, poligono, tronco, arcada } = K;
  type Pl = ReturnType<typeof plano>;
  /** Plano de la pared a-b cuya cara mira hacia n. */
  const cara = (a: P2, b: P2, y: number, n: V3): Pl => (-(b[1] - a[1]) * n[0] + (b[0] - a[0]) * n[2] > 0 ? plano(a, b, y) : plano(b, a, y));
  const v3 = (p: P2, h: number): V3 => [p[0], h, p[1]];
  const lados = (r: P2[], y0: number, y1: number, c: string, tipo: number, sin: number[] = [], choca = true) => r.forEach((a, k) => {
    const b = r[(k + 1) % r.length]; if (choca) seg.push([a[0], a[1], b[0], b[1]]);
    if (!sin.includes(k)) m.con(tipo === ENLUCIDO ? MAT.enfoscado : MAT.piedra, () => muro(a, b, y0, y0, y1, y1, c, tipo, haciaFuera(r, k)));
  });
  /** Cornisa de ladrillo en tres hiladas, la última dentada. */
  const cornisa = (r: P2[], y: number, c = LADR) => { banda(r, y - 0.55, y - 0.36, 0.1, c); banda(r, y - 0.36, y - 0.18, 0.2, LADR_C); banda(r, y - 0.18, y, 0.32, c); };
  /** Tejado a dos aguas sobre un rectángulo; la cumbrera va de la mitad del lado 3-0 a la del 1-2. */
  const tejado = (r: P2[], y: number, yc: number, hast: string, tipo: number, vuelo = 0.4, atras: [string, number] = [hast, tipo]) => {
    const e = ensanchar(r, vuelo), med = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], p = med(e[3], e[0]), q = med(e[1], e[2]);
    m.con(MAT.teja, () => { m.quad(v3(e[0], y), v3(e[1], y), v3(q, yc), v3(p, yc), TEJA_A, ARRIBA); m.quad(v3(e[2], y), v3(e[3], y), v3(p, yc), v3(q, yc), TEJA_A, ARRIBA); });
    // Los hastiales siguen el aparejo del muro que coronan.
    for (const [i, j, c, t] of [[1, 2, hast, tipo], [3, 0, ...atras]] as [number, number, string, number][]) { const a = r[i], b = r[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]); m.con(t === ENLUCIDO ? MAT.enfoscado : MAT.piedra, () => { m.marco = { ox: a[0], oz: a[1], ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, tipo: t, L }; m.tri(v3(a, y - 0.05), v3(b, y - 0.05), v3(med(a, b), yc - 0.08), c, haciaFuera(r, i)); m.marco = null; }); }
  };
  const faldon = (r: P2[], ys: number[], c = TEJA_A) => m.con(MAT.teja, () => { const vs = r; for (let k = 1; k + 1 < vs.length; k++) m.tri(v3(vs[0], ys[0]), v3(vs[k], ys[k]), v3(vs[k + 1], ys[k + 1]), c, ARRIBA); });
  /** Linterna octogonal de ladrillo con huecos en arco, cornisa y chapitel. */
  const linterna = (x: number, z: number, y: number, r: number, h: number, punta: number, techo: string, cruz = false) => {
    m.con(MAT.piedra, () => tronco(x, z, r, r, y, y + h, 8, 0.39, LADR_C, DE_LADRILLO)); const o = poligono(x, z, r, 8, 0.39);
    banda(o, y + h - 0.16, y + h, 0.16, LADR); banda(o, y, y + 0.14, 0.1, LADR);
    m.con(techo === TEJA_A ? MAT.teja : MAT.baldosa, () => { const e = ensanchar(o, 0.18); e.forEach((a, k) => m.tri(v3(a, y + h), v3(e[(k + 1) % 8], y + h), [x, y + h + punta, z], techo, ARRIBA)); });
    o.forEach((a, k) => { const w = cara(a, o[(k + 1) % 8], y, haciaFuera(o, k)); w.arco(w.L / 2, w.L * 0.42, h * 0.22, h * 0.78, 0.03, HUECO); });
    if (cruz) m.con(MAT.metal, () => { const yy = y + h + punta; for (const g of [1, -1]) { m.quad([x - 0.02, yy - 0.1, z], [x + 0.02, yy - 0.1, z], [x + 0.02, yy + 0.8, z], [x - 0.02, yy + 0.8, z], FORJA, [0, 0, g]); m.quad([x - 0.2, yy + 0.5, z], [x + 0.2, yy + 0.5, z], [x + 0.2, yy + 0.55, z], [x - 0.2, yy + 0.55, z], FORJA, [0, 0, g]); } });
  };
  /** Farol de forja sobre palomilla. */
  const farol = (w: Pl, s: number, h: number) => { w.caja(s - 0.02, s + 0.02, h, h + 0.04, 0.55, FORJA); w.caja(s - 0.02, s + 0.02, h - 0.5, h, 0.03, FORJA); m.con(MAT.metal, () => { const c = w.en(s, h, 0.5); tronco(c[0], c[2], 0.1, 0.16, c[1] + 0.06, c[1] + 0.42, 4, 0.78, '#d9d4c0'); tronco(c[0], c[2], 0.2, 0.03, c[1] + 0.42, c[1] + 0.6, 4, 0.78, FORJA); }); };

  // Iglesia de Nuestra Señora de la Piedad: en iglesia.ts
  seg.push(...mallaIglesia(m, fino ?? d, suelo));

  /** Polígono plano pegado a una pared: q en metros a lo largo y a lo alto. */
  const poli = (w: Pl, q: P2[], v: number, c: string) => { const o = w.en(0, 0, 0), f = w.en(0, 0, 1), N: V3 = [f[0] - o[0], 0, f[2] - o[2]]; for (const [i, j, k] of ShapeUtils.triangulateShape(q.map((p) => new Vector2(...p)), [])) m.tri(w.en(...q[i], v), w.en(...q[j], v), w.en(...q[k], v), c, N); };
  const redondo = (s: number, h: number, r: number, n = 18): P2[] => Array.from({ length: n }, (_, k) => [s + Math.cos((k / n) * 6.2832) * r, h + Math.sin((k / n) * 6.2832) * r]);
  /** Aparejo de verdad sobre la cara de una pieza saliente. */
  const forra = (w: Pl, s0: number, s1: number, h0: number, h1: number, v: number, c: string, tipo = SILLERIA) => { const a = w.en(s0, h0, v), b = w.en(s1, h0, v), o = w.en(0, 0, 0), f = w.en(0, 0, 1); m.con(MAT.piedra, () => muro([a[0], a[2]], [b[0], b[2]], a[1], a[1], a[1] + h1 - h0, a[1] + h1 - h0, c, tipo, [f[0] - o[0], 0, f[2] - o[2]])); };
  /** Rosca de arco: ladrillos o dovelas en abanico, macizos. */
  const rosca = (w: Pl, s: number, h: number, r0: number, r1: number, v: number, n: number, cs: string[], mat: number = MAT.barro) => m.con(mat, () => { const o = w.en(0, 0, 0), f = w.en(0, 0, 1), N: V3 = [f[0] - o[0], 0, f[2] - o[2]], p = (a: number, r: number, d: number) => w.en(s + Math.cos(a) * r, h + Math.sin(a) * r, d); for (let k = 0; k < n; k++) { const g = 0.12 / n, a = (Math.PI * k) / n + g, b = (Math.PI * (k + 1)) / n - g, c = cs[k % cs.length]; m.quad(p(a, r0, v), p(b, r0, v), p(b, r1, v), p(a, r1, v), c, N); m.quad(p(a, r1, v), p(b, r1, v), p(b, r1, 0), p(a, r1, 0), c, [0, 1, 0]); m.quad(p(a, r0, v), p(b, r0, v), p(b, r0, 0), p(a, r0, 0), c, [0, -1, 0]); } });
  /** Arco de dovelas de verdad, en cuña; antes eran cajas rectas y el borde salía en dientes de sierra. */
  const anillo = (w: Pl, s: number, r: number, hy: number, g: number, v: number, c: string, c2: string, n = 15) => rosca(w, s, hy, r - g / 2, r + g / 2, v, n, [c, c2], MAT.piedra);

  // ==================== San Clemente ====================
  {
    // piedra y ladrillo con el tono de la foto del Catastro (2015)
    const SILLAR_R = '#c9a888', SILLAR_C = '#d6bc9c', LADR = '#b0785c', LADR_C = '#bd8a6c';
    const y = 8.1, hondo = 5, cx = -195.8, cz = -177;
    const arco = (x: number, z: number, r: number, a0: number, a1: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + ((a1 - a0) * k) / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
    /** Ábside de mampostería con pilastras de ladrillo, ventanucos altos y cornisa. */
    const abside = (x: number, z: number, r: number, mira: number) => {
      const c = arco(x, z, r, mira - 1.95, mira + 1.95, 15); for (let k = 0; k < 15; k++) { const a = c[k], b = c[k + 1], n: V3 = [(a[0] + b[0]) / 2 - x, 0, (a[1] + b[1]) / 2 - z]; seg.push([...a, ...b]); m.con(MAT.piedra, () => muro(a, b, hondo, hondo, y + 11.6, y + 11.6, MAMP, MAMPOSTERIA, n));
        const q = cara(a, b, y, n), L = q.L;
        q.caja(0, L, -3, 0.75, 0.14, SILLAR_R); forra(q, 0, L, -1.5, 0.75, 0.145, SILLAR_R); if (k % 3 === 0) { q.caja(0, 0.75, 0.75, 11, 0.12, LADR); forra(q, 0, 0.75, 0.75, 11, 0.125, LADR, DE_LADRILLO); }
        if (k % 3 === 1 && k > 1 && k < 14) { q.caja(L / 2 - 0.55, L / 2 + 0.55, 8.1, 9.6, 0.07, LADR); q.rect(L / 2 - 0.3, L / 2 + 0.3, 8.35, 9.25, 0.09, HUECO); q.reja(L / 2 - 0.28, L / 2 + 0.28, 8.35, 9.25, 0.11, 0.14); }
        for (let h = 0; h < 4; h++) q.caja(-0.05, L + 0.05, 10.9 + h * 0.2, 11.1 + h * 0.2, 0.1 + h * 0.09, h % 2 ? LADR_C : LADR);
        const R1 = (p: P2): P2 => [x + ((p[0] - x) * (r + 0.5)) / r, z + ((p[1] - z) * (r + 0.5)) / r]; m.con(MAT.teja, () => m.tri(v3(R1(a), y + 11.7), v3(R1(b), y + 11.7), [x, y + 13.5, z], TEJA_A, ARRIBA)); }
      m.con(MAT.teja, () => m.tri(v3(c[0], y + 11.7), v3(c[15], y + 11.7), [x, y + 13.5, z], TEJA_A, ARRIBA)); };
    abside(-204.2, -183.9, 7, Math.atan2(-6.9, -8.4)); abside(-188.3, -183.6, 5.7, Math.atan2(-6.6, 7.5)); abside(-202.3, -169.8, 6, Math.atan2(7.2, -6.5));
    // crucero alto y brazo de los pies, de sillar por la fachada
    const u: P2 = [0.7071, -0.7071], n: P2 = [0.7071, 0.7071], G = (s: number, t: number): P2 => [cx + u[0] * s + n[0] * t, cz + u[1] * s + n[1] * t], cu = (a: number, b: number, c: number, e: number) => [G(a, e), G(b, e), G(b, c), G(a, c)];
    const cruz = cu(-9.6, 9.6, -5.4, 5.4); lados(cruz, hondo, y + 12.6, MAMP, MAMPOSTERIA, [], false); cornisa(cruz, y + 12.7); tejado(cruz, y + 12.7, y + 14.6, LADR, DE_LADRILLO);
    const pie = cu(-6, 6, -6, 16); lados(pie, hondo, y + 13, SILLAR_R, SILLERIA, [2]); cornisa(pie, y + 13.1, SILLAR_R); { const e = ensanchar(pie, 0.45), p = G(0, 16.4), q = G(0, -6); m.con(MAT.teja, () => { m.quad(v3(e[1], y + 13.1), v3(e[2], y + 13.1), v3(q, y + 15.2), v3(p, y + 15.2), TEJA_A, ARRIBA); m.quad(v3(e[3], y + 13.1), v3(e[0], y + 13.1), v3(p, y + 15.2), v3(q, y + 15.2), TEJA_A, ARRIBA); }); m.con(MAT.piedra, () => { m.marco = { ox: pie[0][0], oz: pie[0][1], ux: u[0], uz: u[1], tipo: DE_LADRILLO, L: 12 }; m.tri(v3(pie[0], y + 13.05), v3(pie[1], y + 13.05), v3(G(0, 16), y + 15.1), LADR, [n[0], 0, n[1]]); m.marco = null; }); }
    // cuerpos bajos entre los brazos, con su cupulín
    for (const [x, z, r] of [[-206.8, -176.6, 3.3], [-184.2, -176.4, 3.2]] as number[][]) { const q = poligono(x, z, r * 1.25, 4, 0); lados(q, hondo, y + 11.9, MAMP, MAMPOSTERIA); cornisa(q, y + 12); aPunta(q, y + 12, [x, y + 13.6, z], TEJA_A, 0.35); linterna(x, z, y + 13, 1.05, 2.9, 1.7, AZULEJO, true); }
    linterna(-194.6, -166.6, y + 13.7, 1, 2.4, 1.4, AZULEJO, true);
    // cimborrio
    const oc = poligono(cx, cz, 4.7, 8, 0.39); m.con(MAT.piedra, () => tronco(cx, cz, 4.7, 4.7, y + 12, y + 16.6, 8, 0.39, LADR, DE_LADRILLO)); cornisa(oc, y + 16.7); aPunta(oc, y + 16.7, [cx, y + 18.8, cz], TEJA_A, 0.3); linterna(cx, cz, y + 18, 1.3, 3.2, 2, AZULEJO, true);

    // fachada con su portada de columnas pareadas
    const w = plano(G(-6, 16), G(6, 16), y), s0 = 6; w.caja(0, w.L, -3, 1, 0.12, SILLAR_C); forra(w, 0, w.L, -1, 1, 0.125, SILLAR_C); for (const e of [-0.42, 0.42]) { w.arco(s0 + e, 0.5, 13.55, 14.15, 0.02, LADR_C); w.arco(s0 + e, 0.34, 13.6, 14.05, 0.03, HUECO); } for (const [a, b] of [[0, s0 - 1.5], [s0 + 1.5, w.L]]) w.caja(a, b, 1, 1.16, 0.18, SILLAR_R);
    for (const e of [-1, 1]) { m.con(MAT.piedra, () => { poli(w, redondo(s0 + e * 1.75, 11.05, 0.5), 0.06, SILLAR_C); poli(w, redondo(s0 + e * 1.75, 11.05, 0.37), 0.065, '#8f7a66'); poli(w, redondo(s0 + e * 1.75, 11, 0.3), 0.07, '#d9d5cc'); });
      w.caja(s0 + e * 2.35 - 0.85, s0 + e * 2.35 + 0.85, 0, 1.7, 0.75, SILLAR_R); forra(w, s0 + e * 2.35 - 0.85, s0 + e * 2.35 + 0.85, 0, 1.7, 0.755, SILLAR_R); w.caja(s0 + e * 2.35 - 0.92, s0 + e * 2.35 + 0.92, 1.7, 1.9, 0.85, SILLAR_C);
      for (const q of [1.95, 2.8]) { const c = w.en(s0 + e * q, 1.9, 0.42); m.con(MAT.piedra, () => { tronco(c[0], c[2], 0.3, 0.3, c[1], c[1] + 0.2, 12, 0, SILLAR_C); tronco(c[0], c[2], 0.24, 0.2, c[1] + 0.2, c[1] + 4.2, 12, 0, SILLAR_R); tronco(c[0], c[2], 0.21, 0.36, c[1] + 4.2, c[1] + 4.65, 12, 0, SILLAR_C); }); }
      w.caja(s0 + e * 2.35 - 0.9, s0 + e * 2.35 + 0.9, 6.55, 7.5, 0.72, SILLAR_C); forra(w, s0 + e * 2.35 - 0.9, s0 + e * 2.35 + 0.9, 6.55, 7.5, 0.725, SILLAR_C); w.caja(s0 + e * 2.35 - 1, s0 + e * 2.35 + 1, 7.5, 7.75, 0.9, SILLAR_R);
      const p = w.en(s0 + e * 2.8, 7.75, 0.45); m.con(MAT.piedra, () => { tronco(p[0], p[2], 0.28, 0.2, p[1], p[1] + 0.5, 8, 0, SILLAR_C); tronco(p[0], p[2], 0.2, 0.02, p[1] + 0.5, p[1] + 1.4, 8, 0, SILLAR_R); }); }
    w.caja(s0 - 1.5, s0 + 1.5, 6.6, 7.5, 0.25, SILLAR_C); w.caja(s0 - 1.55, s0 + 1.55, 7.5, 7.75, 0.45, SILLAR_R);
    w.arco(s0, 3, 0, 5.3, 0.1, SILLAR_C); anillo(w, s0, 1.34, 3.7, 0.26, 0.2, SILLAR_C, SILLAR_R, 19); w.arco(s0, 2.3, 0, 4.85, 0.13, '#6e5545'); w.rect(s0 - 0.02, s0 + 0.02, 0, 4.8, 0.15, '#2f221a'); for (let h = 0.3; h < 4.6; h += 0.4) for (let q = -1; q <= 1.01; q += 0.25) if (h < 3.7 || Math.hypot(q, h - 3.7) < 1.05) w.caja(s0 + q - 0.025, s0 + q + 0.025, h - 0.025, h + 0.025, 0.16, FORJA);
    w.caja(s0 - 0.95, s0 + 0.95, 7.75, 10.1, 0.28, SILLAR_C); w.arco(s0, 1, 8, 9.7, 0.3, '#77604f'); for (const e of [-0.75, 0.75]) { const c = w.en(s0 + e, 7.75, 0.42); m.con(MAT.piedra, () => tronco(c[0], c[2], 0.13, 0.11, c[1], c[1] + 2.2, 10, 0, SILLAR_R)); } w.caja(s0 - 1.1, s0 + 1.1, 10.1, 10.35, 0.5, SILLAR_R); w.caja(s0 - 0.5, s0 + 0.5, 10.35, 10.65, 0.35, SILLAR_C);
    w.caja(2.6, 2.95, 1.75, 2, 0.03 + 0.1, '#e8ebee');
    // andén de piedra con sus gradas ante la puerta y atril informativo
    w.caja(-0.2, w.L + 0.2, -1.6, -0.02, 2.4, '#b9ab93'); forra(w, -0.2, w.L + 0.2, -1.6, -0.02, 2.405, '#b9ab93', MAMPOSTERIA); w.caja(s0 - 2.4, s0 + 2.4, -1.6, -0.18, 2.75, '#c3bcb0'); w.caja(s0 - 2.4, s0 + 2.4, -1.6, -0.34, 3.1, '#c3bcb0');
    { const p = plano(((q) => [q[0], q[2]] as P2)(w.en(1.2, 0, 1.6)), ((q) => [q[0], q[2]] as P2)(w.en(2.15, 0, 1.6)), y); for (const s of [0, 0.89]) p.caja(s, s + 0.06, -0.05, 1.75, 0.06, '#e9ebec'); for (const [q, g] of [[p, 1], [plano(((q) => [q[0], q[2]] as P2)(w.en(2.15, 0, 1.6)), ((q) => [q[0], q[2]] as P2)(w.en(1.2, 0, 1.6)), y), 0]] as [Pl, number][]) { q.caja(0.06, 0.89, 0.6, 1.8, 0.04, '#e9ebec'); if (g) { q.rect(0.1, 0.85, 0.68, 1.7, 0.045, '#8a5a72'); q.rect(0.25, 0.72, 0.8, 1.3, 0.05, '#cfe0e2'); } } const a = w.en(1.2, 0, 1.6), b = w.en(2.15, 0, 1.6); seg.push([a[0], a[2], b[0], b[2]]); }
  }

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

  // ==================== Ayuntamiento ====================
  {
    const r: P2[] = [[170.1, 61.9], [159.3, 64.5], [153.7, 66.4], [155.6, 72.9], [162, 71.5], [173.1, 66]], y = Math.max(suelo(166, 62), suelo(160, 64)) + 0.12, al = 9.1; lados(r, y - 4, y + al, ROJO, DE_LADRILLO);
    const e = ensanchar(r, 0.5); { const p: P2 = [167, 65.7], q: P2 = [157.5, 68.8], yc = y + 10.7; m.con(MAT.teja, () => { m.quad(v3(e[0], y + al), v3(e[1], y + al), v3(q, yc), v3(p, yc), TEJA_A, ARRIBA); m.tri(v3(e[1], y + al), v3(e[2], y + al), v3(q, yc), TEJA_A, ARRIBA); m.tri(v3(e[2], y + al), v3(e[3], y + al), v3(q, yc), TEJA_A, ARRIBA); m.tri(v3(e[3], y + al), v3(e[4], y + al), v3(q, yc), TEJA_A, ARRIBA); m.quad(v3(e[4], y + al), v3(e[5], y + al), v3(p, yc), v3(q, yc), TEJA_A, ARRIBA); m.tri(v3(e[5], y + al), v3(e[0], y + al), v3(p, yc), TEJA_A, ARRIBA); }); banda(r, y + al - 0.18, y + al, 0.45, '#8c6149'); }
    const w = plano(r[0], r[1], y), w2 = plano(r[1], r[2], y);
    for (const p of [w, w2]) { p.caja(0, p.L, -3, 1.05, 0.06, '#cbb79c'); m.con(MAT.piedra, () => { const a = p.en(0, -3, 0.065), b = p.en(p.L, -3, 0.065); muro([a[0], a[2]], [b[0], b[2]], a[1], a[1], y + 1.05, y + 1.05, '#cbb79c', MAMPOSTERIA, [-0.234, 0, -0.972]); }); p.caja(0, p.L, 3.05, 3.4, 0.03, ROJO_C); p.caja(0, p.L, 6.05, 6.35, 0.03, ROJO_C); }
    const vent = (p: Pl, s: number, h: number, a: number, b: number, baja: number) => { p.rect(s - a / 2, s + a / 2, h, h + b, 0.012, '#6d3325'); p.rect(s - a / 2 + 0.1, s + a / 2 - 0.02, h + 0.02, h + b - 0.03, 0.02, PERSIANA); if (baja) { p.rect(s - a / 2 + 0.14, s + a / 2 - 0.06, h + 0.05, h + baja, 0.025, '#4a5560'); p.rect(s + 0.02, s + 0.08, h + 0.05, h + baja, 0.03, BLANCO); } p.caja(s - a / 2 - 0.1, s + a / 2 + 0.1, h - 0.06, h, 0.09, BLANCO); p.caja(s - a / 2 - 0.08, s + a / 2 + 0.08, h + b, h + b + 0.05, 0.07, BLANCO); };
    // Cuatro ejes de huecos: perspectiva de la foto del Catastro (2015) contrastada con la lectura de 2025 y con la planta.
    const D = 2.3; for (const s of [1.4, 5, 9.1]) { if (s !== 5) vent(w, s, 3.9, 0.95, 1.42, 0.16); vent(w, s, 6.95, 0.95, 1.2, 0.3); } for (const [h, b] of [[3.9, 1.42], [6.95, 1.2]]) vent(w2, 1.4, h, 0.95, b, 0.2);
    { const w3 = plano(r[2], r[3], y); w3.caja(0, w3.L, -3, 1.25, 0.06, '#cbb79c'); forra(w3, 0, w3.L, -3, 1.25, 0.065, '#cbb79c', MAMPOSTERIA); w3.caja(0, w3.L, 3.05, 3.4, 0.03, ROJO_C); w3.caja(0, w3.L, 6.05, 6.35, 0.03, ROJO_C); for (const s of [2.7, 5.6]) { vent(w3, s, 1.35, 1.1, 1.3, 0); w3.reja(s - 0.5, s + 0.5, 1.37, 2.63, 0.09, 0.12); vent(w3, s, 3.9, 1.1, 1.4, 0.2); vent(w3, s, 6.95, 1.1, 1.2, 0.2); } }
    // farola de brazo sobre la puerta, como en la foto
    w.caja(6.6, 6.8, 6.85, 7.05, 0.08, '#5b6064'); w.caja(6.68, 6.72, 7.0, 7.04, 1.2, '#8f969a'); { const a = w.en(6.58, 7, 1.1), b = w.en(6.82, 7, 1.1), e = w.en(6.82, 7, 1.7), f = w.en(6.58, 7, 1.7), T: V3[] = [a, b, e, f]; m.con(MAT.metal, () => { const s = (v: V3, h: number): V3 => [v[0], v[1] + h, v[2]]; m.quad(s(a, 0.09), s(b, 0.09), s(e, 0.09), s(f, 0.09), '#6d7478', ARRIBA); m.quad(a, b, e, f, '#f3ecd2', [0, -1, 0]); T.forEach((p, k) => { const q = T[(k + 1) % 4]; m.quad(p, q, s(q, 0.09), s(p, 0.09), '#6d7478'); }); }); }
    vent(w, 1.4, 1.02, 1.15, 1.45, 0); w.rect(0.88, 1.93, 1.06, 2.42, 0.03, HUECO); w.reja(0.88, 1.92, 1.04, 2.44, 0.09, 0.13);
    // puerta de madera, ventana con reja y ventana corrida
    const PU = -1.4; w.rect(6.86 + PU, 8.04 + PU, 0, 2.42, 0.07, '#6d3325'); w.rect(6.94 + PU, 7.96 + PU, 0, 2.36, 0.08, '#8a5a34'); for (let k = 0; k < 5; k++) for (const q of [7.02 + PU, 7.33 + PU, 7.64 + PU]) { w.caja(q, q + 0.24, 0.16 + k * 0.43, 0.5 + k * 0.43, 0.1, '#7a4c2a'); w.caja(q + 0.05, q + 0.19, 0.22 + k * 0.43, 0.44 + k * 0.43, 0.115, '#9a683e'); } w.caja(6.76 + PU, 8.14 + PU, 2.42, 2.49, 0.12, BLANCO); w.caja(7.88 + PU, 7.92 + PU, 1, 1.2, 0.13, FORJA);
    vent(w, 9.1, 1.12, 0.8, 1.4, 0); w.rect(8.75, 9.45, 1.16, 2.46, 0.03, HUECO); w.reja(8.75, 9.45, 1.14, 2.48, 0.09, 0.11); w.caja(8.9, 9.3, 2.68, 2.88, 0.03, BLANCO); vent(w2, 1.45, 2.05, 1, 0.5, 0.35);
    // balcón con cuatro banderas
    w.balcon(2.7 + D, 2.6, 3.4); w.rect(2.1 + D, 3.3 + D, 3.4, 5.55, 0.012, '#6d3325'); w.rect(2.2 + D, 3.26 + D, 3.4, 5.5, 0.02, BLANCO); w.rect(2.28 + D, 2.7 + D, 3.5, 5, 0.03, '#46525c'); w.rect(2.78 + D, 3.2 + D, 3.5, 5, 0.03, '#46525c'); w.caja(2 + D, 3.4 + D, 5.55, 5.6, 0.07, BLANCO);
    const N: V3 = [-0.234, 0, -0.972], bandera = (s_: number, fr: [string, number, number][]) => { const s = s_ + D, c = w.en(s, 3.5, 0.5); m.con(MAT.metal, () => tronco(c[0], c[2], 0.025, 0.02, c[1], c[1] + 3.1, 6, 0, '#c8c6c0')); m.con(MAT.tela, () => { for (const [col, a, b] of fr) for (const g of [1, -1]) m.quad(w.en(s + 0.03 + a * 0.12, 5 + (1 - b) * 0.1, 0.5 + a * 0.35), w.en(s + 0.03 + b * 0.12, 5 + (1 - b) * 0.1, 0.5 + b * 0.35), w.en(s + 0.03 + b * 0.5, 6.5 - b * 0.5, 0.5 + b * 0.3), w.en(s + 0.03 + a * 0.5, 6.5 - a * 0.5, 0.5 + a * 0.3), col, [N[0] * g, 0, N[2] * g]); }); };
    bandera(1.6, [['#2c5fa8', 0, 0.45], ['#efece4', 0.45, 0.6], ['#b3262f', 0.6, 1]]); const ar: [string, number, number][] = []; for (let k = 0; k < 9; k++) ar.push([k % 2 ? '#c0272d' : '#f0bf2b', k / 9, (k + 1) / 9]); bandera(2.3, ar); bandera(3, [['#b4212b', 0, 0.25], ['#efc02e', 0.25, 0.75], ['#b4212b', 0.75, 1]]); bandera(3.7, [['#263f9a', 0, 1]]);
    // rótulo de azulejos y escudo
    const RO = 1.95; w.caja(4.3 + RO, 6.4 + RO, 5.35, 5.5, 0.03, '#eef0f2'); for (const s of [4.32, 6.18]) for (let k = 0; k < 3; k++) w.rect(s + RO, s + RO + 0.2, 5.37 + k * 0.045, 5.39 + k * 0.045, 0.036, '#c2413a');
    { const T = 'AYUNTAMIENTO MOYUELA', an = (c: string) => GLIFOS[c]?.[0] ?? 0.4, e = 1.48 / [...T].reduce((s, c) => s + an(c), 0); let x = 4.61 + RO; m.con(MAT.plastico, () => { for (const ch of T) { for (const f of glifo(ch)) m.tri(...(f.map(([a, b]) => w.en(x + a * e, 5.38 + b * 0.092, 0.036)) as [V3, V3, V3]), '#2e4f9c', [-0.234, 0, -0.972]); x += an(ch) * e; } }); }
    w.caja(4.98 + RO, 5.72 + RO, 4.05, 5.27, 0.03, '#f1efe9'); m.con(MAT.plastico, () => escudo((q, capa, c) => poli(w, q.map(([a, b]): P2 => [5.35 + RO + a * 0.56, 4.1 + b * 0.56]), 0.034 + capa * 0.0015, c)));
  }

  // ==================== fuente y abrevadero de Capitán Godoy ====================
  {
    const u: P2 = [0.757, 0.654], n: P2 = [0.654, -0.757], o: P2 = [37.6, 56.4], F = (s: number, t: number): P2 => [o[0] + u[0] * s + n[0] * t, o[1] + u[1] * s + n[1] * t], y = suelo(...F(0, 1)) + 0.28, N: V3 = [n[0], 0, n[1]];
    // la cara mira a la calle: de izquierda a derecha se recorre hacia el noroeste
    const A = F(1.5, 0), B = F(-1.5, 0), hs = 2.75; arcada(A, B, y, -0.6, hs, [[1.5, 1.85, 0.15, 2.35]], 1, SILLAR_C, SILLERIA);
    const w = plano(A, B, y); anillo(w, 1.5, 1.08, 1.42, 0.3, 0.05, SILLAR_C, SILLAR_R, 13); w.caja(-0.08, 3.08, hs - 0.35, hs - 0.18, 0.1, SILLAR_R);
    const r = [A, B, F(-1.5, -1.2), F(1.5, -1.2)]; lados(r, y - 0.6, y + hs, SILLAR_C, SILLERIA, [0]);
    // remate curvo y fondo del nicho con sus caños
    m.con(MAT.piedra, () => { const c = (k: number): P2 => { const a = (Math.PI * k) / 12; return [1.5 + Math.cos(a) * 1.35, hs - 0.2 + Math.sin(a) * 0.62]; }; for (let k = 0; k < 12; k++) { const [a, ha] = c(k), [b, hb] = c(k + 1); { const o = w.en(0, 0, 0), e = w.en(1, 0, 0); m.marco = { ox: o[0], oz: o[2], ux: e[0] - o[0], uz: e[2] - o[2], tipo: SILLERIA, L: 3 }; m.quad(w.en(a, hs - 0.2, 0.02), w.en(b, hs - 0.2, 0.02), w.en(b, hb, 0.02), w.en(a, ha, 0.02), SILLAR_C, N); m.marco = null; } m.quad(w.en(a, ha, 0.06), w.en(b, hb, 0.06), w.en(b, hb, -1.2), w.en(a, ha, -1.2), SILLAR_R, ARRIBA); m.quad(w.en(a, hs - 0.2, -1.2), w.en(b, hs - 0.2, -1.2), w.en(b, hb, -1.2), w.en(a, ha, -1.2), SILLAR_C, [-N[0], 0, -N[2]]); }
      m.quad(w.en(0.5, 0, -0.98), w.en(2.5, 0, -0.98), w.en(2.5, 2.4, -0.98), w.en(0.5, 2.4, -0.98), '#a98d78', N); });
    for (const s of [0.95, 1.5, 2.05]) m.con(MAT.metal, () => { const a = w.en(s, 1, -0.98), b = w.en(s, 0.95, -0.72); tronco(b[0], b[2], 0.03, 0.03, b[1] - 0.04, b[1] + 0.02, 6, 0, '#8d7a4c'); m.quad([a[0], a[1], a[2]], [a[0], a[1] + 0.05, a[2]], [b[0], b[1] + 0.05, b[2]], b, '#8d7a4c', ARRIBA); });
    // pila con su reja de forja
    const pila = [F(1.9, 1.7), F(-1.9, 1.7), F(-1.9, 0), F(1.9, 0)]; lados(pila, y - 0.6, y + 0.32, '#d6c8b4', SILLERIA, [2]); m.con(MAT.piedra, () => m.quad(...(pila.map((p) => v3(p, y + 0.32)) as [V3, V3, V3, V3]), '#b9a992', ARRIBA));
    for (const [a, b] of [[F(1.8, 1.6), F(-1.8, 1.6)], [F(1.8, 0.05), F(1.8, 1.6)], [F(-1.8, 1.6), F(-1.8, 0.05)]] as [P2, P2][]) { const q = plano(a, b, y); q.reja(0, q.L, 0.32, 1.12, 0, 0.13); const v = plano(b, a, y); v.reja(0, v.L, 0.32, 1.12, 0, 0.13); }
    // muro del abrevadero y canal de agua a sus pies
    // El suelo baja: la coronación, el bordillo y el agua siguen la pendiente sin escalones.
    const larg = 24, tr = 12, cotaS = (s: number) => suelo(...F(s, 1)); for (let k = 0; k < tr; k++) { const s0 = -1.9 - (larg * k) / tr, s1 = -1.9 - (larg * (k + 1)) / tr, a = F(s0, -0.5), b = F(s1, -0.5), a2 = F(s0, -0.95), b2 = F(s1, -0.95), g = cotaS(s0), f = cotaS(s1), A1 = g + 1.85, B1 = f + 1.85;
      seg.push([...a, ...b], [...a2, ...b2]); m.con(MAT.piedra, () => { muro(a, b, g - 0.6, f - 0.6, A1, B1, '#c4b4a0', SILLERIA, N); muro(a2, b2, g - 1.5, f - 1.5, A1, B1, '#ab9782', MAMPOSTERIA, [-N[0], 0, -N[2]]); m.quad(v3(a, A1), v3(b, B1), v3(b2, B1), v3(a2, A1), '#b8a794', ARRIBA);
        const c = F(s0, 0.55), e = F(s1, 0.55), c2 = F(s0, 0.3), e2 = F(s1, 0.3); muro(c, e, g - 0.4, f - 0.4, g + 0.52, f + 0.52, '#a8998a', SILLERIA, N); m.quad(v3(c, g + 0.52), v3(e, f + 0.52), v3(e2, f + 0.52), v3(c2, g + 0.52), '#b8ab9a', ARRIBA); m.quad(v3(c2, g + 0.1), v3(e2, f + 0.1), v3(e2, f + 0.52), v3(c2, g + 0.52), '#8d8172', [-N[0], 0, -N[2]]); });
      m.con(MAT.agua, () => m.quad(v3(F(s0, 0.3), g + 0.36), v3(F(s1, 0.3), f + 0.36), v3(b, f + 0.36), v3(a, g + 0.36), '#4d5f58', ARRIBA)); }
    for (const s of [-1.9, -1.9 - larg]) { const g = cotaS(s), p = [F(s, 0.55), F(s, -0.95)], v = s > -5 ? 1 : -1; m.con(MAT.piedra, () => { m.quad(v3(p[0], g - 0.4), v3(F(s, -0.5), g - 0.4), v3(F(s, -0.5), g + 0.52), v3(p[0], g + 0.52), '#a8998a', [u[0] * v, 0, u[1] * v]); m.quad(v3(F(s, -0.5), g - 0.4), v3(p[1], g - 0.4), v3(p[1], g + 1.85), v3(F(s, -0.5), g + 1.85), '#b3a28e', [u[0] * v, 0, u[1] * v]); }); }
    seg.push([...F(-1.9, 0.55), ...F(-1.9 - larg, 0.55)]);
  }
  return seg;
}
