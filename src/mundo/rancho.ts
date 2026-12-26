/** Calle del Rancho: tapias, vallado, vigueta del solar, arcenes y piezas pequeñas que no salen de las fichas.
 *  Visto en Street View (enero de 2025) y en las fotos del Catastro de 4552803 y 4552829 (2015). Medidas estimadas por proporciones. */
import { azar } from '../datos';
import { Cara } from './anexos';
import type { Segmento } from './edificios';
import { MAT, type Malla, type V3 } from './malla';
import { hojas } from './piezas';

type Suelo = (x: number, z: number) => number;
const BLOQUE = 9, PIEDRA = 2, LADRILLO = 8;

export function rancho(pisa: Suelo, { malla: m, segmentos }: { malla: Malla; segmentos: Segmento[] }) {
  /** Tapia de dos caras entre s0 y s1 de una línea (izquierda y derecha vistas desde la calle), con el alto que diga `alto`. */
  const tapia = (l: number[], s0: number, s1: number, alto: (s: number) => number, c: string, tipo: number, g = 0.32) => {
    const C = new Cara(m, l), a = C.en(s0, 0, 0), b = C.en(s1, 0, 0), n = Math.max(1, Math.round((s1 - s0) / 0.9)), p = C.en(0, 0, -g), q = C.en(C.L, 0, -g), R = new Cara(m, [q[0], q[2], p[0], p[2]]);
    for (let i = 0; i < n; i++) {
      const u = s0 + ((s1 - s0) * i) / n, w = s0 + ((s1 - s0) * (i + 1)) / n, k = [u, w].map((s) => { const e = C.en(s, 0, 0.3); return pisa(e[0], e[2]); }), y0 = Math.min(...k) - 0.5, y1 = (k[0] + k[1]) / 2 + alto((u + w) / 2);
      C.obra(u, w, y0, y1, -g, 0, c, tipo); R.obra(C.L - w, C.L - u, y0, y1, -0.02, 0, c, tipo);
    }
    // Testas con su propio aparejo: si no, la textura sale estirada.
    for (const s of [s0, s1]) { const f = C.en(s, 0, 0.004), t = C.en(s, 0, -g - 0.004), e = C.en(s, 0, 0.3), y = pisa(e[0], e[2]), T = new Cara(m, s === s1 ? [f[0], f[2], t[0], t[2]] : [t[0], t[2], f[0], f[2]]); T.obra(0, T.L, y - 0.5, y + alto(s + (s === s0 ? 0.2 : -0.2)), -0.02, 0.006, c, tipo); }
    segmentos.push([a[0], a[2], b[0], b[2]]);
    return C;
  };
  const suelo = (C: Cara, s: number, d = 0.3) => { const e = C.en(s, 0, d); return pisa(e[0], e[2]); };

  // ---- acera de los pares: puerta vieja del huerto, tapia de piedra, ladrillo hueco y vallado de chapa ----
  { const l = [157.2, 85.8, 159.9, 89.4], C = tapia(l, 0, 0.35, () => 2.1, '#a5937d', PIEDRA); tapia(l, 1.25, 2.6, (s) => 1.75 - (s - 1.25) * 0.2, '#a5937d', PIEDRA); tapia(l, 2.6, C.L, (s) => 1.3 - (s - 2.6) * 0.1, '#ab9983', PIEDRA);
    const g = suelo(C, 0.8), a = C.en(0.35, 0, 0), b = C.en(1.25, 0, 0); C.obra(0.35, 1.25, g + 1.86, g + 2.1, -0.32, 0, '#a5937d', PIEDRA);
    m.con(MAT.madera, () => { for (let k = 0; k < 6; k++) C.caja(0.36 + k * 0.147, 0.36 + k * 0.147 + 0.14, g - 0.05, g + 1.86, -0.2, -0.15 - 0.006 * (k % 2), k % 3 ? '#a5957b' : '#b3a489', true); C.caja(0.35, 1.25, g + 0.35, g + 0.45, -0.15, -0.13, '#94856c'); C.caja(0.35, 1.25, g + 1.4, g + 1.5, -0.15, -0.13, '#94856c'); });
    segmentos.push([a[0], a[2], b[0], b[2]]); }
  { const l = [164.4, 95.3, 172.5, 105.8], C = tapia(l, 0, 5.7, (s) => 2.4 + 0.12 * Math.sin(s * 2.1) + 0.1 * azar('rt' + Math.round(s)), '#ad9b84', PIEDRA, 0.45);
    tapia(l, 5.7, 8.3, () => 2.45, '#c07a60', LADRILLO, 0.16);
    m.con(MAT.metal, () => { for (const s of [6.5, 7.2, 7.8]) { const y = suelo(C, s) + 2.4; C.caja(s - 0.012, s + 0.012, y, y + 0.55, -0.09, -0.066, '#6d4a38'); } });
    // Chapa galvanizada: plancha y nervios por las dos caras, con dos montantes.
    m.con(MAT.metal, () => { const P = C.L - 0.05, n = Math.round((P - 8.3) / 0.17), paso = (P - 8.3) / n, p = C.en(0, 0, -0.03), q = C.en(C.L, 0, -0.03), R = new Cara(m, [q[0], q[2], p[0], p[2]]);
      for (let i = 0; i < n; i++) { const s = 8.3 + i * paso, g = suelo(C, s + paso / 2), t = i % 7 === 3 ? '#a9b0b2' : '#b7bdbf'; C.caja(s, s + paso, g - 0.1, g + 2.3, -0.03, 0, t); C.caja(s + 0.02, s + 0.085, g - 0.08, g + 2.3, 0, 0.03, t); R.caja(C.L - s - paso, C.L - s, g - 0.1, g + 2.3, -0.01, 0, t); }
      for (const s of [8.3, 10.8, P - 0.06]) { const g = suelo(C, s); C.caja(s, s + 0.06, g - 0.3, g + 2.36, -0.1, -0.03, '#7f8689'); } });
    const a = C.en(8.3, 0, 0), b = C.en(C.L, 0, 0); segmentos.push([a[0], a[2], b[0], b[2]]); }

  // ---- acera de los impares: entrada del solar con viga de hormigón sobre pilar de bloque ----
  { const l = [168.7, 106.7, 164, 102.4], C = tapia(l, 0.06, 2.3, () => 2.5, '#8f8b84', BLOQUE, 0.2), y = suelo(C, C.L - 0.3) + 2.45;
    m.con(MAT.metal, () => { for (let k = 0; k < 4; k++) { const s = 0.06 + k * 0.56, g = (suelo(C, s) + suelo(C, s + 0.56)) / 2 + 2.5; C.caja(s, s + 0.56, g - 0.02, g + 0.04, -0.26, 0.07, '#8b9092', true); } });
    m.con(MAT.hormigon, () => { C.caja(2.06, C.L + 0.12, y, y + 0.3, -0.24, -0.02, '#a89c8a', true); const p = C.en(C.L, 0, -0.24), q = C.en(0, 0, -0.24); new Cara(m, [p[0], p[2], q[0], q[2]]).caja(-0.12, C.L - 2.06, y, y + 0.3, -0.02, 0, '#a89c8a'); }); }

  // ---- nave de piedra (4552803): machón de la esquina norte, tubo de acometida y caja blanca de la esquina sur ----
  { const E = new Cara(m, [179.5, 121.9, 168.7, 106.7]), N = new Cara(m, [168.7, 106.7, 160.2, 110.3]), g = suelo(E, E.L - 0.4);
    E.obra(E.L - 0.95, E.L, g - 0.4, g + 2.95, 0, 0.05, '#a39480', PIEDRA); N.obra(-0.05, 0.75, g - 0.4, g + 2.95, 0, 0.05, '#a39480', PIEDRA);
    const S = new Cara(m, [173.2, 129.3, 179.5, 121.9]), h = suelo(S, S.L - 0.3);
    m.con(MAT.metal, () => S.caja(S.L - 0.16, S.L - 0.07, h + 1.95, h + 5.2, 0.01, 0.1, '#5d453b', true));
    m.con(MAT.plastico, () => { S.caja(S.L - 1.5, S.L - 1.2, h + 2.3, h + 2.68, 0, 0.16, '#dcdcd6', true); S.caja(S.L - 1.2, S.L - 0.16, h + 2.4, h + 2.425, 0, 0.025, '#2a2a2b', true); }); }

  // ---- nave de bloque (4552706): óxido que escurre de las rejas y grieta tapada con mortero ----
  { const C = new Cara(m, [172.5, 105.8, 181.7, 117.9]);
    m.con(MAT.enfoscado, () => { for (const [s, w] of [[5.8, 0.78], [8, 0.78]]) for (let k = 0; k < 6; k++) { const q = s - w / 2 + 0.08 + k * 0.125, y = suelo(C, s) + 1.68, l = 0.16 + 0.24 * azar('ox' + s + k); C.P.plano(m, C.L - q - 0.012, C.L - q + 0.012, y - l, y, 0.008, k % 2 ? '#bd9f86' : '#b48a6c'); }
      C.caja(8.95, 9.2, suelo(C, 9) - 0.2, 12.8, 0, 0.035, '#c3bba9'); }); }

  // ---- arcén de hormigón viejo pegado a los muros, con musgo y hierba al pie ----
  const VERDES = ['#5d6638', '#6b7040', '#4f5932', '#7c7748'];
  for (const [l, s0, s1, w] of [[[179.5, 121.9, 168.7, 106.7], 0.4, 18.5, 0.5], [[164, 102.4, 159.4, 94.6], 0.2, 8.9, 0.45], [[172.5, 105.8, 181.7, 117.9], 0.1, 14.8, 0.5], [[164.4, 95.3, 172.5, 105.8], 0.1, 13.1, 0.4], [[159.9, 89.4, 164.4, 95.3], 0.1, 7.3, 0.4]] as [number[], number, number, number][]) {
    const C = new Cara(m, l), n = Math.round((s1 - s0) / 0.75), y = (s: number, d: number) => { const e = C.en(s, 0, d); return pisa(e[0], e[2]); }, P = (s: number, d: number, h: number): V3 => { const e = C.en(s, 0, d); return [e[0], y(s, d) + h, e[2]]; }, N: V3 = [C.P.nx, 0, C.P.nz];
    m.con(MAT.hormigon, () => { for (let i = 0; i < n; i++) { const a = s0 + ((s1 - s0) * i) / n, b = s0 + ((s1 - s0) * (i + 1)) / n, c = ['#8d8375', '#857b6d', '#938a7c'][Math.floor(azar('ar' + a) * 3)];
      m.quad(P(a, 0, 0.08), P(b, 0, 0.08), P(b, w, 0.06), P(a, w, 0.06), c, [0, 1, 0]); m.quad(P(a, w, -0.05), P(b, w, -0.05), P(b, w, 0.06), P(a, w, 0.06), '#7a7164', N); }
      for (const s of [s0, s1]) m.quad(P(s, 0, -0.05), P(s, w, -0.05), P(s, w, 0.06), P(s, 0, 0.08), '#7a7164', [C.P.ux * (s === s0 ? 1 : -1), 0, C.P.uz * (s === s0 ? 1 : -1)]); });
    m.con(MAT.hoja, () => hojas(m, Math.round((s1 - s0) * 30), s0 * 7 + l[0], 0.034, VERDES, (a, b) => { // en manchas, no en fila
      const k = Math.floor(a * 9), s = s0 + 0.1 + (s1 - s0 - 0.2) * Math.min(1, Math.max(0, azar('rm' + k + l[0]) + (a * 9 - k - 0.5) * 0.09)), d = 0.02 + b * b * b * (w - 0.1), e = P(s, d, 0.07); return { p: e, n: [N[0], 0.7, N[2]] }; }));
  }
}
