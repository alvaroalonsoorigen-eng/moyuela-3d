/** Edificios singulares de Moyuela: iglesia de la Piedad, San Clemente, Santa María de Allende, San Jorge, castillo y Ayuntamiento.
 *  Planta del Catastro, alturas láser del IGN y Street View (enero de 2025). Los detalles pequeños están estimados sobre la foto. */
import { type Malla, MAT, type V3 } from './malla';
import type { Segmento } from './edificios';
import { ARRIBA, SILLERIA, MAMPOSTERIA, ENLUCIDO, DE_LADRILLO, HUECO, FORJA, MADERA, kit, type P2 } from './kit';

/** Parcelas del Catastro que se sustituyen por el modelo hecho a mano. */
const SUSTITUIDAS = new Set<string>(['4553101XL7545D', '4552702XL7545B_part1', '4552702XL7545B_part2', '4552702XL7545B_part3', '4255102XL7545E_part2', '4254204XL7545C_part1', '001504400XL75E_part1', 'osm:way/908142562', '4353702XL7545C_part3', '4453301XL7545C_part1']);
export const esMonumento = (id: string) => SUSTITUIDAS.has(id.split('_')[0]) || SUSTITUIDAS.has(id);

const SILLAR_R = '#d3a896', SILLAR_C = '#dcbcab', LADR = '#b88570', LADR_C = '#c4957f', MAMP = '#cdbfa8', TEJA_A = '#a58371', ROJO = '#b07a68', ROJO_C = '#b4705b', AZULEJO = '#3f6184', TAPIA = '#b98d6a', OCRE = '#d1ad7f', BLANCO = '#e9e4da', PERSIANA = '#dedbd3';

export function mallaMonumentos(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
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
  const tejado = (r: P2[], y: number, yc: number, hast: string, tipo: number, vuelo = 0.4) => {
    const e = ensanchar(r, vuelo), med = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], p = med(e[3], e[0]), q = med(e[1], e[2]);
    m.con(MAT.teja, () => { m.quad(v3(e[0], y), v3(e[1], y), v3(q, yc), v3(p, yc), TEJA_A, ARRIBA); m.quad(v3(e[2], y), v3(e[3], y), v3(p, yc), v3(q, yc), TEJA_A, ARRIBA); });
    m.con(tipo === ENLUCIDO ? MAT.enfoscado : MAT.piedra, () => { m.tri(v3(r[1], y - 0.05), v3(r[2], y - 0.05), v3(med(r[1], r[2]), yc - 0.08), hast, haciaFuera(r, 1)); m.tri(v3(r[3], y - 0.05), v3(r[0], y - 0.05), v3(med(r[3], r[0]), yc - 0.08), hast, haciaFuera(r, 3)); });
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
  const anillo = (w: Pl, s: number, r: number, hy: number, g: number, v: number, c: string, c2: string, n = 15) => { for (let k = 0; k < n; k++) { const a = (Math.PI * (k + 0.5)) / n, e = (Math.PI * r) / n / 2 + 0.03; w.caja(s + Math.cos(a) * r - Math.max(e, g / 2) * 0.9, s + Math.cos(a) * r + Math.max(e, g / 2) * 0.9, hy + Math.sin(a) * r - Math.max(e, g / 2) * 0.9, hy + Math.sin(a) * r + Math.max(e, g / 2) * 0.9, v, k % 2 ? c : c2); } };

  // ==================== iglesia de Nuestra Señora de la Piedad ====================
  {
    // s: de los pies a la cabecera; t: de la calle Cementerio a la plaza.
    const F = (s: number, t: number): P2 => [77.4 + 0.752 * s + 0.66 * t, 3.9 - 0.66 * s + 0.752 * t], R = (q: number[][]) => q.map((p) => F(p[0], p[1])), rect = (a: number, b: number, c: number, e: number) => R([[a, e], [b, e], [b, c], [a, c]]);
    const y = 3.2, hondo = 0;
    // capillas del norte, de sillar, con su cornisa y sus lucernas
    const N = rect(0, 23.7, 0, 7.2); lados(N, hondo, y + 8.2, SILLAR_R, SILLERIA, [0]); cornisa(N, y + 8.3); { const e = ensanchar(N, 0.35); faldon([e[3], e[2], F(23.7, 7.2), F(0, 7.2)], [y + 8.3, y + 8.3, y + 9.9, y + 9.9]); }
    for (const s of [5.8, 11.3, 16.8, 22]) linterna(...F(s, 4.4), y + 8.7, 0.95, 1.5, 0.7, TEJA_A);
    // nave mayor de ladrillo
    const A = rect(0.2, 25, 7.2, 17); lados(A, hondo, y + 13.6, LADR, DE_LADRILLO, [], false); cornisa(A, y + 13.7); tejado(A, y + 13.7, y + 16.2, LADR, DE_LADRILLO);
    // capillas del sur y frente de la plaza, de sillar
    const S = rect(5.7, 25.6, 17, 23.9); lados(S, hondo, y + 9, SILLAR_C, SILLERIA, [2]); cornisa(S, y + 9.1); { const e = ensanchar(S, 0.35); faldon([e[0], e[1], F(25.6, 17), F(5.7, 17)], [y + 9.1, y + 9.1, y + 11.4, y + 11.4]); }
    for (const s of [8.3, 13, 17.7, 22.4]) linterna(...F(s, 20.7), y + 9.6, 1, 1.55, 0.7, TEJA_A);
    // crucero, cimborrio y cabecera
    const C = rect(25, 34.5, 2.1, 21.9); lados(C, hondo, y + 12.4, SILLAR_R, SILLERIA); cornisa(C, y + 12.5); { const e = ensanchar(C, 0.4), p = F(29.7, 7), q = F(29.7, 17); m.con(MAT.teja, () => { m.quad(v3(e[1], y + 12.5), v3(e[2], y + 12.5), v3(p, y + 14.6), v3(q, y + 14.6), TEJA_A, ARRIBA); m.quad(v3(e[3], y + 12.5), v3(e[0], y + 12.5), v3(q, y + 14.6), v3(p, y + 14.6), TEJA_A, ARRIBA); m.tri(v3(e[0], y + 12.5), v3(e[1], y + 12.5), v3(q, y + 14.6), TEJA_A, ARRIBA); m.tri(v3(e[2], y + 12.5), v3(e[3], y + 12.5), v3(p, y + 14.6), TEJA_A, ARRIBA); }); }
    linterna(...F(28.9, 13.2), y + 13.6, 2, 2.6, 1.2, TEJA_A);
    const P = rect(34.5, 42.5, 6.5, 17.5); lados(P, hondo, y + 10.8, SILLAR_R, SILLERIA, [3]); cornisa(P, y + 10.9); { const e = ensanchar(P, 0.4); faldon([e[0], e[1], F(37, 12), F(34.5, 12)], [y + 10.9, y + 10.9, y + 13, y + 13]); faldon([e[1], e[2], F(37, 12)], [y + 10.9, y + 10.9, y + 13]); faldon([e[2], e[3], F(34.5, 12), F(37, 12)], [y + 10.9, y + 10.9, y + 13, y + 13]); }
    for (const [a, b] of [[2.1, 6.5], [17.5, 21.8]]) { const q = rect(34.5, 42.4, a, b); lados(q, hondo, y + 6.6, SILLAR_R, MAMPOSTERIA); cornisa(q, y + 6.7); const e = ensanchar(q, 0.3); faldon(e, a < 5 ? [y + 7.9, y + 7.9, y + 6.7, y + 6.7] : [y + 6.7, y + 6.7, y + 7.9, y + 7.9]); }
    // zócalo de piedra saliente
    for (const q of [N, S, C]) banda(q, hondo, y + 0.9, 0.09, SILLAR_R);

    // torre mudéjar: cuerpo liso, paños de ladrillo resaltado y campanario
    const T = rect(0.5, 5.7, 14, 19.5); lados(T, hondo, y + 21.6, LADR, DE_LADRILLO); banda(T, hondo, y + 1.6, 0.08, SILLAR_R);
    const caras: Pl[] = [plano(T[3], T[0], y), plano(T[0], T[1], y), plano(T[1], T[2], y), plano(T[2], T[3], y)];
    caras.forEach((w) => { const L = w.L, g = 0.07, l = (a: number, b: number, h0: number, h1: number, v = g) => w.caja(a, b, h0, h1, v, LADR_C);
      const dientes = (h: number) => { l(0.1, L - 0.1, h, h + 0.1, 0.09); for (let s = 0.2; s < L - 0.25; s += 0.3) l(s, s + 0.14, h + 0.1, h + 0.28, 0.1); l(0.1, L - 0.1, h + 0.28, h + 0.38, 0.11); };
      const zigzag = (h: number, alto: number) => { const n = 9, p = (L - 0.5) / n; for (let k = 0; k < n; k++) for (let j = 0; j < 6; j++) { const f = j / 6, s = 0.25 + (k + (k % 2 ? 1 - f : f)) * p; l(s - 0.03, s + p / 6, h + f * alto, h + f * alto + 0.12); } };
      const rombos = (h: number, alto: number) => { const n = 4, p = (L - 0.7) / n; for (let k = 0; k < n; k++) for (let i = 0; i < 2; i++) for (let j = 0; j < 12; j++) { const f = j / 12, q = Math.abs(1 - 2 * f), x = 0.35 + (k + 0.5) * p; for (const e of [-1, 1]) l(x + e * (1 - q) * p * 0.5 - 0.06, x + e * (1 - q) * p * 0.5 + 0.06, h + (i + f) * alto * 0.5, h + (i + f) * alto * 0.5 + 0.13); } };
      dientes(8.6); for (const s of [L * 0.3, L * 0.7]) { w.arco(s, 1.05, 9.35, 11.2, 0.03, '#8d5a43'); anillo(w, s, 0.6, 10.68, 0.16, 0.08, LADR_C, LADR); }
      dientes(11.6); zigzag(12.3, 0.8); dientes(13.35); rombos(14, 2); dientes(16.2);
      w.arco(L / 2, 1.7, 16.9, 19.3, 0.03, HUECO); anillo(w, L / 2, 0.95, 18.45, 0.2, 0.09, LADR_C, LADR, 19); w.reja(L / 2 - 0.8, L / 2 + 0.8, 16.9, 17.8, 0.1, 0.2);
      dientes(19.75); for (const s of [L * 0.36, L * 0.64]) w.arco(s, 0.6, 20.35, 21.3, 0.03, HUECO);
    });
    cornisa(T, y + 21.95); aPunta(T, y + 21.95, v3(F(3.1, 16.75), y + 23), TEJA_A, 0.4);

    // pies de la iglesia: óculo, ventana en arco y farol
    const pies = plano(F(0, 0), F(0.5, 19.5), y); pies.arco(10.6, 1.5, 7.7, 9.9, 0.04, SILLAR_C); pies.arco(10.6, 1.2, 7.8, 9.75, 0.06, HUECO); for (const h of [8.4, 9]) pies.rect(10.05, 11.15, h, h + 0.03, 0.08, FORJA); pies.rect(10.58, 10.62, 7.8, 9.7, 0.08, FORJA);
    pies.arco(10.6, 1.05, 11.4, 12.45, 0.05, LADR_C); pies.arco(10.6, 0.8, 11.5, 12.3, 0.07, BLANCO); m.con(MAT.enfoscado, () => { const a = pies.en(8.2, 6.2, 0.02), b = pies.en(13.6, 6.2, 0.02), c = pies.en(13.6, 7.6, 0.02), f = pies.en(8.2, 7.6, 0.02); m.quad(a, b, c, f, '#ddd2c4', [-0.752, 0, 0.66]); }); farol(pies, 2.6, 5.6);
    // ventanas del crucero y de la cabecera
    const lat = plano(C[0], C[1], y); lat.arco(4.7, 1.4, 7.6, 10, 0.05, SILLAR_C); lat.arco(4.7, 1, 7.75, 9.8, 0.07, HUECO);
    const nor = plano(C[2], C[3], y); nor.arco(4.7, 1.4, 7.6, 10, 0.05, SILLAR_C); nor.arco(4.7, 1, 7.75, 9.8, 0.07, '#51697a'); farol(plano(N[2], N[3], y), 8, 4.4);

    // portada de la plaza
    { const w = plano(F(5.7, 23.9), F(25.6, 23.9), y + 0.15), s0 = 7.3;
      w.caja(s0 - 3.1, s0 + 3.1, -1.5, 0.5, 0.42, SILLAR_R);
      w.arco(s0, 3.6, 0, 4.6, 0.1, SILLAR_C); anillo(w, s0, 1.62, 2.8, 0.26, 0.2, SILLAR_C, SILLAR_R, 21); w.caja(s0 - 1.78, s0 - 1.44, 0, 2.75, 0.24, SILLAR_C); w.caja(s0 + 1.44, s0 + 1.78, 0, 2.75, 0.24, SILLAR_C); for (const e of [-1.62, 1.62]) w.caja(s0 + e - 0.26, s0 + e + 0.26, 2.7, 2.9, 0.3, SILLAR_R);
      w.arco(s0, 2.9, 0, 4.2, 0.13, '#8a5230'); w.rect(s0 - 0.02, s0 + 0.02, 0, 4.15, 0.15, '#3f2414'); for (let h = 0.3; h < 3.9; h += 0.42) for (let q = -1.25; q <= 1.26; q += 0.25) if (h < 2.75 || Math.hypot(q, h - 2.75) < 1.32) w.caja(s0 + q - 0.028, s0 + q + 0.028, h - 0.028, h + 0.028, 0.165, FORJA);
      for (const e of [-1, 1]) { const x = s0 + e * 2.4; w.caja(x - 0.4, x + 0.4, 0, 5.1, 0.3, SILLAR_C); for (let h = 0.75; h < 4.7; h += 0.66) w.caja(x - 0.23, x + 0.23, h, h + 0.5, 0.35, SILLAR_R); w.caja(x - 0.48, x + 0.48, 4.9, 5.1, 0.4, SILLAR_R); }
      w.caja(s0 - 3, s0 + 3, 5.1, 5.6, 0.32, SILLAR_C); for (let q = -2.8; q < 2.9; q += 0.28) w.caja(s0 + q - 0.06, s0 + q + 0.06, 5.62, 5.74, 0.42, SILLAR_R); w.caja(s0 - 3.15, s0 + 3.15, 5.74, 5.98, 0.55, SILLAR_C);
      for (const e of [-1, 1]) for (let k = 0; k < 7; k++) { const a = (k / 7) * 1.1, x = s0 + e * (2.7 - Math.sin(a) * 1.7); w.caja(x - 0.2, x + 0.2, 5.98 + (1 - Math.cos(a)) * 2 + k * 0.1, 6.25 + (1 - Math.cos(a)) * 2 + k * 0.1, 0.42, SILLAR_C); }
      w.caja(s0 - 0.75, s0 + 0.75, 5.98, 8.1, 0.2, SILLAR_C); w.arco(s0, 1, 6.2, 7.85, 0.22, '#7d6250'); m.con(MAT.piedra, () => { const c = w.en(s0, 6.2, 0.36); tronco(c[0], c[2], 0.24, 0.17, c[1], c[1] + 1, 8, 0, SILLAR_C); tronco(c[0], c[2], 0.12, 0.1, c[1] + 1, c[1] + 1.28, 8, 0, SILLAR_C); });
      farol(w, s0 - 3.6, 3.9); farol(w, s0 + 3.6, 3.9);
      // ventana con reja y buzón rojo
      w.caja(1.1, 2.5, 1.7, 3.8, 0.06, SILLAR_C); w.rect(1.3, 2.3, 1.9, 3.6, 0.08, HUECO); w.reja(1.3, 2.3, 1.9, 3.6, 0.16, 0.13); w.caja(11.6, 11.95, 1.3, 1.75, 0.14, '#a3262a');
    }
  }

  // ==================== San Clemente ====================
  {
    const y = 8.1, hondo = 5, cx = -195.8, cz = -177;
    const arco = (x: number, z: number, r: number, a0: number, a1: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + ((a1 - a0) * k) / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
    /** Ábside de mampostería con pilastras de ladrillo, ventanucos altos y cornisa. */
    const abside = (x: number, z: number, r: number, mira: number) => {
      const c = arco(x, z, r, mira - 1.95, mira + 1.95, 15); for (let k = 0; k < 15; k++) { const a = c[k], b = c[k + 1], n: V3 = [(a[0] + b[0]) / 2 - x, 0, (a[1] + b[1]) / 2 - z]; seg.push([...a, ...b]); m.con(MAT.piedra, () => muro(a, b, hondo, hondo, y + 11.6, y + 11.6, MAMP, MAMPOSTERIA, n));
        const q = cara(a, b, y, n), L = q.L;
        q.caja(0, L, -3, 0.75, 0.14, SILLAR_R); if (k % 3 === 0) q.caja(0, 0.75, 0.75, 11, 0.12, LADR);
        if (k % 3 === 1 && k > 1 && k < 14) { q.caja(L / 2 - 0.55, L / 2 + 0.55, 8.1, 9.6, 0.07, LADR); q.rect(L / 2 - 0.3, L / 2 + 0.3, 8.35, 9.25, 0.09, HUECO); q.reja(L / 2 - 0.28, L / 2 + 0.28, 8.35, 9.25, 0.11, 0.14); }
        for (let h = 0; h < 4; h++) q.caja(-0.05, L + 0.05, 10.9 + h * 0.2, 11.1 + h * 0.2, 0.1 + h * 0.09, h % 2 ? LADR_C : LADR);
        const R1 = (p: P2): P2 => [x + ((p[0] - x) * (r + 0.5)) / r, z + ((p[1] - z) * (r + 0.5)) / r]; m.con(MAT.teja, () => m.tri(v3(R1(a), y + 11.7), v3(R1(b), y + 11.7), [x, y + 13.5, z], TEJA_A, ARRIBA)); }
      m.con(MAT.teja, () => m.tri(v3(c[0], y + 11.7), v3(c[15], y + 11.7), [x, y + 13.5, z], TEJA_A, ARRIBA)); };
    abside(-204.2, -183.9, 7, Math.atan2(-6.9, -8.4)); abside(-188.3, -183.6, 5.7, Math.atan2(-6.6, 7.5)); abside(-202.3, -169.8, 6, Math.atan2(7.2, -6.5));
    // crucero alto y brazo de los pies, de sillar por la fachada
    const u: P2 = [0.7071, -0.7071], n: P2 = [0.7071, 0.7071], G = (s: number, t: number): P2 => [cx + u[0] * s + n[0] * t, cz + u[1] * s + n[1] * t], cu = (a: number, b: number, c: number, e: number) => [G(a, e), G(b, e), G(b, c), G(a, c)];
    const cruz = cu(-9.6, 9.6, -5.4, 5.4); lados(cruz, hondo, y + 12.6, MAMP, MAMPOSTERIA, [], false); cornisa(cruz, y + 12.7); tejado(cruz, y + 12.7, y + 14.6, LADR, DE_LADRILLO);
    const pie = cu(-6, 6, -6, 16); lados(pie, hondo, y + 13, SILLAR_R, SILLERIA, [2]); cornisa(pie, y + 13.1, SILLAR_R); { const e = ensanchar(pie, 0.45), p = G(0, 16.4), q = G(0, -6); m.con(MAT.teja, () => { m.quad(v3(e[1], y + 13.1), v3(e[2], y + 13.1), v3(q, y + 15.2), v3(p, y + 15.2), TEJA_A, ARRIBA); m.quad(v3(e[3], y + 13.1), v3(e[0], y + 13.1), v3(p, y + 15.2), v3(q, y + 15.2), TEJA_A, ARRIBA); }); m.con(MAT.piedra, () => m.tri(v3(pie[0], y + 13.05), v3(pie[1], y + 13.05), v3(G(0, 16), y + 15.1), SILLAR_R, [n[0], 0, n[1]])); }
    // cuerpos bajos entre los brazos, con su cupulín
    for (const [x, z, r] of [[-206.8, -176.6, 3.3], [-184.2, -176.4, 3.2]] as number[][]) { const q = poligono(x, z, r * 1.25, 4, 0); lados(q, hondo, y + 11.9, MAMP, MAMPOSTERIA); cornisa(q, y + 12); aPunta(q, y + 12, [x, y + 13.6, z], TEJA_A, 0.35); linterna(x, z, y + 13, 1.05, 2.9, 1.7, AZULEJO, true); }
    linterna(-194.6, -166.6, y + 13.7, 1, 2.4, 1.4, AZULEJO, true);
    // cimborrio
    const oc = poligono(cx, cz, 4.7, 8, 0.39); m.con(MAT.piedra, () => tronco(cx, cz, 4.7, 4.7, y + 12, y + 16.6, 8, 0.39, LADR, DE_LADRILLO)); cornisa(oc, y + 16.7); aPunta(oc, y + 16.7, [cx, y + 18.8, cz], TEJA_A, 0.3); linterna(cx, cz, y + 18, 1.3, 3.2, 2, AZULEJO, true);

    // fachada con su portada de columnas pareadas
    const w = plano(G(-6, 16), G(6, 16), y), s0 = 6; w.caja(0, w.L, -3, 1, 0.12, SILLAR_C); w.caja(0, w.L, 1, 1.16, 0.18, SILLAR_R);
    for (const e of [-1, 1]) { w.arco(s0 + e * 1.75, 0.9, 10.6, 11.5, 0.05, SILLAR_C); w.arco(s0 + e * 1.75, 0.6, 10.75, 11.35, 0.07, HUECO);
      w.caja(s0 + e * 2.35 - 0.85, s0 + e * 2.35 + 0.85, 0, 1.7, 0.75, SILLAR_R); w.caja(s0 + e * 2.35 - 0.92, s0 + e * 2.35 + 0.92, 1.7, 1.9, 0.85, SILLAR_C);
      for (const q of [1.95, 2.8]) { const c = w.en(s0 + e * q, 1.9, 0.42); m.con(MAT.piedra, () => { tronco(c[0], c[2], 0.3, 0.3, c[1], c[1] + 0.2, 12, 0, SILLAR_C); tronco(c[0], c[2], 0.24, 0.2, c[1] + 0.2, c[1] + 4.2, 12, 0, SILLAR_R); tronco(c[0], c[2], 0.21, 0.36, c[1] + 4.2, c[1] + 4.65, 12, 0, SILLAR_C); }); }
      w.caja(s0 + e * 2.35 - 0.9, s0 + e * 2.35 + 0.9, 6.55, 7.5, 0.72, SILLAR_C); w.caja(s0 + e * 2.35 - 1, s0 + e * 2.35 + 1, 7.5, 7.75, 0.9, SILLAR_R);
      const p = w.en(s0 + e * 2.8, 7.75, 0.45); m.con(MAT.piedra, () => { tronco(p[0], p[2], 0.28, 0.2, p[1], p[1] + 0.5, 8, 0, SILLAR_C); tronco(p[0], p[2], 0.2, 0.02, p[1] + 0.5, p[1] + 1.4, 8, 0, SILLAR_R); }); }
    w.caja(s0 - 1.5, s0 + 1.5, 6.6, 7.5, 0.25, SILLAR_C); w.caja(s0 - 1.55, s0 + 1.55, 7.5, 7.75, 0.45, SILLAR_R);
    w.arco(s0, 3, 0, 5.3, 0.1, SILLAR_C); anillo(w, s0, 1.34, 3.7, 0.26, 0.2, SILLAR_C, SILLAR_R, 19); w.arco(s0, 2.3, 0, 4.85, 0.13, '#6e5545'); w.rect(s0 - 0.02, s0 + 0.02, 0, 4.8, 0.15, '#2f221a'); for (let h = 0.3; h < 4.6; h += 0.4) for (let q = -1; q <= 1.01; q += 0.25) if (h < 3.7 || Math.hypot(q, h - 3.7) < 1.05) w.caja(s0 + q - 0.025, s0 + q + 0.025, h - 0.025, h + 0.025, 0.16, FORJA);
    w.caja(s0 - 0.95, s0 + 0.95, 7.75, 10.1, 0.28, SILLAR_C); w.arco(s0, 1, 8, 9.7, 0.3, '#77604f'); for (const e of [-0.75, 0.75]) { const c = w.en(s0 + e, 7.75, 0.42); m.con(MAT.piedra, () => tronco(c[0], c[2], 0.13, 0.11, c[1], c[1] + 2.2, 10, 0, SILLAR_R)); } w.caja(s0 - 1.1, s0 + 1.1, 10.1, 10.35, 0.5, SILLAR_R); w.caja(s0 - 0.5, s0 + 0.5, 10.35, 10.65, 0.35, SILLAR_C);
    w.caja(1.1, 2.3, 2, 2.75, 0.04, '#e8e4e0'); w.rect(1.15, 2.25, 2.25, 2.6, 0.05, '#cc3f6c');
  }

  // ==================== Santa María de Allende ====================
  {
    const a: P2 = [-208.9, -89.1], u: P2 = [0.871, -0.49], n: P2 = [0.49, 0.871], F = (s: number, t: number): P2 => [a[0] + u[0] * s + n[0] * t, a[1] + u[1] * s + n[1] * t], R = (q: number[][]) => q.map((p) => F(p[0], p[1])), y = 9.15;
    const nave = R([[0.9, -2.6], [13.6, -2.6], [13.6, -9.4], [0.9, -9.4]]); lados(nave, 6, y + 3.6, OCRE, ENLUCIDO); banda(nave, 6, y + 0.5, 0.05, SILLAR_R);
    const e = ensanchar(nave, 0.3), hr = y + 5.3, p = F(0.8, -6), q = F(13.8, -6); m.con(MAT.teja, () => { m.quad(v3(e[0], y + 3.6), v3(e[1], y + 3.6), v3(q, hr), v3(p, hr), TEJA_A, ARRIBA); m.quad(v3(e[2], y + 3.6), v3(e[3], y + 3.6), v3(p, hr), v3(q, hr), TEJA_A, ARRIBA); });
    m.con(MAT.enfoscado, () => m.tri(v3(nave[1], y + 3.55), v3(nave[2], y + 3.55), v3(F(13.6, -6), hr - 0.05), OCRE, [u[0], 0, u[1]]));
    // muro de los pies rematado en espadaña escalonada
    const es = (s0: number, s1: number, h0: number, h1: number, c = SILLAR_R) => { const r = R([[0, s1], [0.9, s1], [0.9, s0], [0, s0]]); lados(r, h0 < 1 ? 6 : y + h0, y + h1, c, SILLERIA, [], h0 < 1); m.con(MAT.piedra, () => m.quad(v3(r[0], y + h1), v3(r[1], y + h1), v3(r[2], y + h1), v3(r[3], y + h1), c, ARRIBA)); return r; };
    es(-9.6, 0, 0, 4.4); es(-8.4, -2.4, 4.4, 5.6); const top = es(-7.4, -3.6, 5.6, 8.4, SILLAR_C); banda(top, y + 8.2, y + 8.5, 0.16, SILLAR_R); inclinado(ensanchar(top, 0.16), [y + 8.5, y + 8.5, y + 8.5, y + 8.5], SILLAR_R); es(-6.3, -4.7, 8.5, 9.2);
    for (const [w, s] of [[plano(F(0, -9.6), F(0, 0), y), 4.1], [plano(F(0.9, 0), F(0.9, -9.6), y), 5.5]] as [Pl, number][]) { w.arco(s, 1.5, 6, 7.9, 0.04, SILLAR_R); w.arco(s, 1.15, 6.05, 7.7, 0.06, '#93b4d6'); }
    // pórtico: teja vieja sobre viga y cuatro columnas de piedra
    const largo = 9.2; for (let k = 0; k < 4; k++) { const c = F(1.6 + (k * (largo - 1.4)) / 3, -0.35); m.con(MAT.piedra, () => { tronco(c[0], c[1], 0.3, 0.3, y - 0.6, y + 0.3, 4, 0.26, SILLAR_C); tronco(c[0], c[1], 0.19, 0.17, y + 0.3, y + 2.25, 12, 0, SILLAR_R); tronco(c[0], c[1], 0.18, 0.28, y + 2.25, y + 2.45, 8, 0, SILLAR_C); }); seg.push([c[0] - 0.2, c[1], c[0] + 0.2, c[1]], [c[0], c[1] - 0.2, c[0], c[1] + 0.2]); }
    const viga = plano(F(0.9, -0.2), F(1.2 + largo, -0.2), y); viga.caja(0, viga.L, 2.45, 2.72, 0.05, MADERA); m.con(MAT.madera, () => { const r = R([[0.9, -0.5], [1.2 + largo, -0.5]]); m.quad(v3(F(0.9, -0.2), y + 2.45), v3(F(1.2 + largo, -0.2), y + 2.45), v3(r[1], y + 2.45), v3(r[0], y + 2.45), MADERA, [0, -1, 0]); });
    { const c = [F(0.9, 0.25), F(1.4 + largo, 0.25), F(1.4 + largo, -2.7), F(0.9, -2.7)]; faldon(c, [y + 2.7, y + 2.7, y + 3.75, y + 3.75]); m.con(MAT.madera, () => m.quad(v3(c[0], y + 2.66), v3(c[1], y + 2.66), v3(c[2], y + 3.7), v3(c[3], y + 3.7), '#7c5c42', [0, -1, 0])); }
    const w = plano(nave[0], nave[1], y); w.arco(4.6, 2.5, 0, 2.95, 0.03, SILLAR_C); anillo(w, 4.6, 1.02, 1.7, 0.3, 0.06, SILLAR_C, SILLAR_R, 13); w.arco(4.6, 1.7, 0, 2.55, 0.08, MADERA); w.rect(4.59, 4.61, 0, 2.5, 0.1, '#2b1a10'); w.caja(6.6, 7.1, 1.4, 1.9, 0.03, '#a52b2b');
    farol(plano(F(0, -9.6), F(0, 0), y), 8.2, 3.2);
  }

  // ==================== San Jorge y el castillo ====================
  {
    const r: P2[] = [[-9.2, 177.5], [-3.2, 181.9], [0.5, 175.4], [-5.7, 171.7]], y = 22.7; lados(r, 18, y + 4.6, TAPIA, MAMPOSTERIA); banda(r, y + 4.4, y + 4.62, 0.14, LADR); const g: P2[] = [r[0], r[1], r[2], r[3]]; tejado(g, y + 4.6, y + 6.1, TAPIA, MAMPOSTERIA, 0.35);
    // puerta y espadañita en el lado de poniente
    const q = cara(r[3], r[0], y, [-1, 0, -0.6]); q.arco(q.L / 2, 2, 0, 2.9, 0.04, SILLAR_C); q.arco(q.L / 2, 1.5, 0, 2.6, 0.07, MADERA); q.rect(q.L / 2 - 0.01, q.L / 2 + 0.01, 0, 2.55, 0.09, '#2b1a10');
    const c: P2 = [(r[1][0] + r[2][0]) / 2, (r[1][1] + r[2][1]) / 2]; m.con(MAT.piedra, () => tronco(c[0] - 0.6, c[1] - 0.35, 0.42, 0.42, y + 5.3, y + 6.7, 4, 0.3, SILLAR_R)); linterna(c[0] - 0.6, c[1] - 0.35, y + 6.6, 0.4, 0.7, 0.4, TEJA_A, true);
    // lienzos del castillo sobre la ladera, con el remate gastado
    const L: P2[] = [[-3.7, 150.9], [-13.8, 168.3], [-8.6, 171.3], [-7.9, 170.1], [-11.7, 167.9], [-2.3, 151.7]], cota = (s: number) => 23.9 + Math.sin(s * 1.7) * 0.28 + Math.sin(s * 0.63) * 0.35;
    L.forEach((a, k) => { const b = L[(k + 1) % 6], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.2)), N = haciaFuera(L, k); seg.push([...a, ...b]); for (let i = 0; i < n; i++) { const e = (t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = e(i / n), s = e((i + 1) / n), h = (v: P2) => cota(v[1]); m.con(MAT.piedra, () => muro(p, s, 15, 15, h(p), h(s), TAPIA, MAMPOSTERIA, N)); } });
    inclinado(L, L.map((v) => cota(v[1]) - 0.02), TAPIA);
  }

  // ==================== Ayuntamiento ====================
  {
    const r: P2[] = [[170.1, 61.9], [159.3, 64.5], [153.7, 66.4], [155.6, 72.9], [162, 71.5], [173.1, 66]], y = Math.max(suelo(166, 62), suelo(160, 64)) + 0.12, al = 9.1; lados(r, y - 4, y + al, ROJO, DE_LADRILLO);
    const e = ensanchar(r, 0.5); { const p: P2 = [167, 65.7], q: P2 = [157.5, 68.8], yc = y + 10.7; m.con(MAT.teja, () => { m.quad(v3(e[0], y + al), v3(e[1], y + al), v3(q, yc), v3(p, yc), TEJA_A, ARRIBA); m.tri(v3(e[1], y + al), v3(e[2], y + al), v3(q, yc), TEJA_A, ARRIBA); m.tri(v3(e[2], y + al), v3(e[3], y + al), v3(q, yc), TEJA_A, ARRIBA); m.tri(v3(e[3], y + al), v3(e[4], y + al), v3(q, yc), TEJA_A, ARRIBA); m.quad(v3(e[4], y + al), v3(e[5], y + al), v3(p, yc), v3(q, yc), TEJA_A, ARRIBA); m.tri(v3(e[5], y + al), v3(e[0], y + al), v3(p, yc), TEJA_A, ARRIBA); }); banda(r, y + al - 0.18, y + al, 0.45, '#8c6149'); }
    const w = plano(r[0], r[1], y), w2 = plano(r[1], r[2], y);
    for (const p of [w, w2]) { p.caja(0, p.L, -3, 1.05, 0.06, '#cbb79c'); m.con(MAT.piedra, () => { const a = p.en(0, -3, 0.065), b = p.en(p.L, -3, 0.065); muro([a[0], a[2]], [b[0], b[2]], a[1], a[1], y + 1.05, y + 1.05, '#cbb79c', MAMPOSTERIA, [-0.234, 0, -0.972]); }); p.caja(0, p.L, 3.05, 3.4, 0.03, ROJO_C); p.caja(0, p.L, 6.05, 6.35, 0.03, ROJO_C); }
    const vent = (p: Pl, s: number, h: number, a: number, b: number, baja: number) => { p.rect(s - a / 2, s + a / 2, h, h + b, 0.012, '#6d3325'); p.rect(s - a / 2 + 0.1, s + a / 2 - 0.02, h + 0.02, h + b - 0.03, 0.02, PERSIANA); if (baja) { p.rect(s - a / 2 + 0.14, s + a / 2 - 0.06, h + 0.05, h + baja, 0.025, '#4a5560'); p.rect(s + 0.02, s + 0.08, h + 0.05, h + baja, 0.03, BLANCO); } p.caja(s - a / 2 - 0.1, s + a / 2 + 0.1, h - 0.06, h, 0.09, BLANCO); p.caja(s - a / 2 - 0.08, s + a / 2 + 0.08, h + b, h + b + 0.05, 0.07, BLANCO); };
    for (const s of [2.7, 7.2, 10.1]) { if (s > 3) vent(w, s, 4.05, 1.1, 1.3, 0.16); vent(w, s, 6.95, 1.1, 1.2, 0.3); } for (const h of [4.05, 6.95]) vent(w2, 3, h, 1.1, 1.25, 0.2);
    // puerta de madera, ventana con reja y ventana corrida
    w.rect(3.3, 4.55, 0, 2.35, 0.07, '#6d3325'); w.rect(3.42, 4.5, 0, 2.3, 0.08, '#9a5f36'); w.rect(3.55, 3.68, 0.6, 2.05, 0.09, HUECO); w.caja(3.2, 4.65, 2.35, 2.42, 0.12, BLANCO); w.caja(3.78, 3.81, 0.9, 1.15, 0.13, FORJA); w.caja(4.25, 4.4, 1.85, 2.05, 0.09, '#2f7a4b');
    vent(w, 7.2, 1.15, 0.9, 1.25, 0); w.rect(6.8, 7.62, 1.2, 2.35, 0.03, HUECO); w.reja(6.8, 7.6, 1.18, 2.36, 0.09, 0.11); w.caja(6.95, 7.4, 2.58, 2.78, 0.03, BLANCO); vent(w2, 2.6, 1.75, 2, 0.5, 0.35);
    // balcón con cuatro banderas
    w.balcon(2.7, 2.9, 3.4); w.rect(2.1, 3.3, 3.4, 5.55, 0.012, '#6d3325'); w.rect(2.2, 3.26, 3.4, 5.5, 0.02, BLANCO); w.rect(2.28, 2.7, 3.5, 5, 0.03, '#46525c'); w.rect(2.78, 3.2, 3.5, 5, 0.03, '#46525c'); w.caja(2, 3.4, 5.55, 5.6, 0.07, BLANCO);
    const N: V3 = [-0.234, 0, -0.972], bandera = (s: number, fr: [string, number, number][]) => { const c = w.en(s, 3.5, 0.5); m.con(MAT.metal, () => tronco(c[0], c[2], 0.025, 0.02, c[1], c[1] + 3.1, 6, 0, '#c8c6c0')); m.con(MAT.tela, () => { for (const [col, a, b] of fr) for (const g of [1, -1]) m.quad(w.en(s + 0.03 + a * 0.12, 5 + (1 - b) * 0.1, 0.5 + a * 0.35), w.en(s + 0.03 + b * 0.12, 5 + (1 - b) * 0.1, 0.5 + b * 0.35), w.en(s + 0.03 + b * 0.5, 6.5 - b * 0.5, 0.5 + b * 0.3), w.en(s + 0.03 + a * 0.5, 6.5 - a * 0.5, 0.5 + a * 0.3), col, [N[0] * g, 0, N[2] * g]); }); };
    bandera(1.6, [['#2c5fa8', 0, 0.45], ['#efece4', 0.45, 0.6], ['#b3262f', 0.6, 1]]); const ar: [string, number, number][] = []; for (let k = 0; k < 9; k++) ar.push([k % 2 ? '#c0272d' : '#f0bf2b', k / 9, (k + 1) / 9]); bandera(2.3, ar); bandera(3, [['#b4212b', 0, 0.25], ['#efc02e', 0.25, 0.75], ['#b4212b', 0.75, 1]]); bandera(3.7, [['#263f9a', 0, 1]]);
    // rótulo de azulejos y escudo
    w.caja(4.3, 6.4, 5.35, 5.5, 0.03, '#eef0f2'); for (let s = 4.55; s < 6.2; s += 0.11) if (Math.abs(s - 5.65) > 0.06) w.rect(s, s + 0.06, 5.38, 5.47, 0.035, '#2e4f9c'); for (const s of [4.32, 6.18]) for (let k = 0; k < 3; k++) w.rect(s, s + 0.2, 5.37 + k * 0.045, 5.39 + k * 0.045, 0.036, '#c2413a');
    w.caja(5, 5.7, 4.45, 5.3, 0.03, '#f1efe9'); w.rect(5.1, 5.34, 4.55, 5, 0.036, '#c98b52'); w.rect(5.36, 5.6, 4.78, 5, 0.036, '#2c6f78'); w.rect(5.36, 5.6, 4.55, 4.76, 0.036, '#b5432f'); w.arco(5.35, 0.42, 5.02, 5.24, 0.036, '#c98b52');
  }

  // ==================== fuente y abrevadero de Capitán Godoy ====================
  {
    const u: P2 = [0.757, 0.654], n: P2 = [0.654, -0.757], o: P2 = [37.6, 56.4], F = (s: number, t: number): P2 => [o[0] + u[0] * s + n[0] * t, o[1] + u[1] * s + n[1] * t], y = suelo(...F(0, 1)) + 0.28, N: V3 = [n[0], 0, n[1]];
    // la cara mira a la calle: de izquierda a derecha se recorre hacia el noroeste
    const A = F(1.5, 0), B = F(-1.5, 0), hs = 2.75; arcada(A, B, y, -0.6, hs, [[1.5, 1.85, 0.15, 2.35]], 1, SILLAR_C, SILLERIA);
    const w = plano(A, B, y); anillo(w, 1.5, 1.08, 1.42, 0.3, 0.05, SILLAR_C, SILLAR_R, 13); w.caja(-0.08, 3.08, hs - 0.35, hs - 0.18, 0.1, SILLAR_R);
    const r = [A, B, F(-1.5, -1.2), F(1.5, -1.2)]; lados(r, y - 0.6, y + hs, SILLAR_C, SILLERIA, [0]);
    // remate curvo y fondo del nicho con sus caños
    m.con(MAT.piedra, () => { const c = (k: number): P2 => { const a = (Math.PI * k) / 12; return [1.5 + Math.cos(a) * 1.35, hs - 0.2 + Math.sin(a) * 0.62]; }; for (let k = 0; k < 12; k++) { const [a, ha] = c(k), [b, hb] = c(k + 1); m.quad(w.en(a, hs - 0.2, 0.02), w.en(b, hs - 0.2, 0.02), w.en(b, hb, 0.02), w.en(a, ha, 0.02), SILLAR_C, N); m.quad(w.en(a, ha, 0.06), w.en(b, hb, 0.06), w.en(b, hb, -1.2), w.en(a, ha, -1.2), SILLAR_R, ARRIBA); m.quad(w.en(a, hs - 0.2, -1.2), w.en(b, hs - 0.2, -1.2), w.en(b, hb, -1.2), w.en(a, ha, -1.2), SILLAR_C, [-N[0], 0, -N[2]]); }
      m.quad(w.en(0.5, 0, -0.98), w.en(2.5, 0, -0.98), w.en(2.5, 2.4, -0.98), w.en(0.5, 2.4, -0.98), '#a98d78', N); });
    for (const s of [0.95, 1.5, 2.05]) m.con(MAT.metal, () => { const a = w.en(s, 1, -0.98), b = w.en(s, 0.95, -0.72); tronco(b[0], b[2], 0.03, 0.03, b[1] - 0.04, b[1] + 0.02, 6, 0, '#8d7a4c'); m.quad([a[0], a[1], a[2]], [a[0], a[1] + 0.05, a[2]], [b[0], b[1] + 0.05, b[2]], b, '#8d7a4c', ARRIBA); });
    // pila con su reja de forja
    const pila = [F(1.9, 1.7), F(-1.9, 1.7), F(-1.9, 0), F(1.9, 0)]; lados(pila, y - 0.6, y + 0.32, '#d6c8b4', SILLERIA, [2]); m.con(MAT.piedra, () => m.quad(...(pila.map((p) => v3(p, y + 0.32)) as [V3, V3, V3, V3]), '#b9a992', ARRIBA));
    for (const [a, b] of [[F(1.8, 1.6), F(-1.8, 1.6)], [F(1.8, 0.05), F(1.8, 1.6)], [F(-1.8, 1.6), F(-1.8, 0.05)]] as [P2, P2][]) { const q = plano(a, b, y); q.reja(0, q.L, 0.32, 1.12, 0, 0.13); const v = plano(b, a, y); v.reja(0, v.L, 0.32, 1.12, 0, 0.13); }
    // muro del abrevadero y canal de agua a sus pies
    const larg = 24, tr = 12; for (let k = 0; k < tr; k++) { const s0 = -1.9 - (larg * k) / tr, s1 = -1.9 - (larg * (k + 1)) / tr, a = F(s0, -0.5), b = F(s1, -0.5), a2 = F(s0, -0.95), b2 = F(s1, -0.95), g = suelo(...F((s0 + s1) / 2, 1)), al = g + 1.85;
      seg.push([...a, ...b], [...a2, ...b2]); m.con(MAT.piedra, () => { muro(a, b, g - 0.6, g - 0.6, al, al, '#c4b4a0', SILLERIA, N); muro(a2, b2, g - 1.5, g - 1.5, al, al, '#ab9782', MAMPOSTERIA, [-N[0], 0, -N[2]]); m.quad(v3(a, al), v3(b, al), v3(b2, al), v3(a2, al), '#b8a794', ARRIBA);
        const c = F(s0, 0.55), e = F(s1, 0.55), c2 = F(s0, 0.3), e2 = F(s1, 0.3), bor = g + 0.52; m.quad(v3(c, g), v3(e, g), v3(e, bor), v3(c, bor), '#a8998a', N); m.quad(v3(c, bor), v3(e, bor), v3(e2, bor), v3(c2, bor), '#b8ab9a', ARRIBA); m.quad(v3(c2, g + 0.1), v3(e2, g + 0.1), v3(e2, bor), v3(c2, bor), '#8d8172', [-N[0], 0, -N[2]]); });
      m.con(MAT.agua, () => m.quad(v3(F(s0, 0.3), g + 0.36), v3(F(s1, 0.3), g + 0.36), v3(b, g + 0.36), v3(a, g + 0.36), '#4d5f58', ARRIBA)); }
    seg.push([...F(-1.9, 0.55), ...F(-1.9 - larg, 0.55)]);
  }
  return seg;
}
