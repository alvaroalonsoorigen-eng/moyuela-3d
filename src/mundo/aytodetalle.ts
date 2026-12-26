/** Ayuntamiento de Moyuela, piezas de 2025: puerta nueva de madera lisa con cristal, desfibrilador, portero, buzón de Correos y tapas de la calle Ferial.
 *  Visto en Street View (enero de 2025). ESTIMADO: el ancho del cristal, el tirador y las medidas del buzón, a proporción de la puerta. */
import { GLIFOS, glifo } from './detalles';
import { escudo } from './escudo';
import { MAT, type Malla, type V3 } from './malla';
import { al, esfera, type P2, Plano, TABLON, tono, tubo } from './obra';

type Suelo = (x: number, z: number) => number;
const MIEL = '#a5703f', NEGRO = '#17181a', AMARILLO = '#e3b11f';
const letra = (m: Malla, Q: Plano, T: string, s: number, h: number, alto: number, ancho: number, v: number, c: string) => { const an = (x: string) => GLIFOS[x]?.[0] ?? 0.4, W = [...T].reduce((t, x) => t + an(x), 0), e = Math.min(alto, ancho / W); let x = s - (W * e) / 2; m.con(MAT.plastico, () => { for (const ch of T) { for (const f of glifo(ch)) m.tri(...(f.map(([p, q]) => Q.en(x + p * e, h + q * alto, v)) as [V3, V3, V3]), c, Q.n); x += an(ch) * e; } }); };

/** Puerta de una hoja en el hueco a..b, de 0 a 2,42 m. */
export function puertaAyto(m: Malla, d: Malla, P: Plano, a: number, b: number) {
  const v = -0.31, h = 2.42, g0 = a + 0.2, g1 = a + 0.33;
  m.con(MAT.madera, () => { P.rect(m, a, b, 0, h, v - 0.01, '#5d3d22'); for (const [p, q] of [[a, a + 0.065], [b - 0.065, b]]) P.caja(m, p, q, 0, h, v, v + 0.09, MIEL, 0.008); P.caja(m, a, b, h - 0.065, h, v, v + 0.07, MIEL, 0.008); });
  // La hoja va en tableros horizontales anchos, con una raja de cristal oscuro de arriba abajo.
  P.con(m, TABLON, () => { const n = 5, A = 0.02, B = h - 0.075; for (let k = 0; k < n; k++) { const h0 = A + ((B - A) * k) / n + 0.003, h1 = A + ((B - A) * (k + 1)) / n - 0.003; for (const [s0, s1] of [[a + 0.07, g0 - 0.012], [g1 + 0.012, b - 0.07]]) P.caja(m, s0, s1, h0, h1, v, v + 0.035, tono('#b27a45', al(k * 5), 0.06), 0.003); } });
  m.con(MAT.vidrio, () => P.rect(m, g0, g1, 0.16, h - 0.2, v + 0.022, '#23292c'));
  d.con(MAT.madera, () => { for (const [p, q] of [[g0 - 0.014, g0], [g1, g1 + 0.014]]) P.caja(d, p, q, 0.03, h - 0.09, v, v + 0.044, '#8d5d33', 0.003); for (const [p, q] of [[0.03, 0.16], [h - 0.2, h - 0.09]]) P.caja(d, g0, g1, p, q, v, v + 0.034, '#b27a45'); });
  d.con(MAT.metal, () => { tubo(d, [P.en(g1 + 0.06, 1.0, v + 0.035), P.en(g1 + 0.06, 1.0, v + 0.085), P.en(g1 + 0.42, 1.0, v + 0.085), P.en(g1 + 0.42, 1.0, v + 0.035)], 0.012, NEGRO, 8); P.caja(d, b - 0.125, b - 0.09, 0.96, 1.17, v + 0.035, v + 0.043, NEGRO, 0.003); tubo(d, [P.en(b - 0.108, 1.1, v + 0.04), P.en(b - 0.108, 1.1, v + 0.085), P.en(b - 0.22, 1.1, v + 0.085)], 0.009, NEGRO, 6); });
  // Cartel verde del desfibrilador: corazón blanco con el rayo y las tres letras.
  { const s = b - 0.23, y = 1.66, z = v + 0.04; m.con(MAT.plastico, () => P.caja(m, s - 0.1, s + 0.1, y - 0.15, y + 0.15, v + 0.034, z, '#1f8a4c', 0.002)); const N = 22, co = (t: number): V3 => { const x = 16 * Math.sin(t) ** 3, q = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); return P.en(s + x * 0.0042, y + 0.045 + q * 0.0042, z + 0.001); }; d.con(MAT.plastico, () => { for (let k = 0; k < N; k++) d.tri(P.en(s, y + 0.045, z + 0.001), co((k / N) * 6.28319), co(((k + 1) / N) * 6.28319), '#f3f4ef', P.n); const r = (q: P2[]) => P.fondo(d, q.map(([p, u]): P2 => [s + p, y + 0.045 + u]), z + 0.002, '#1f8a4c'); r([[0.008, 0.042], [-0.024, -0.008], [-0.002, -0.008], [-0.01, -0.044], [0.024, 0.008], [0.002, 0.008]]); }); letra(d, P, 'DEA', s, y - 0.11, 0.055, 0.14, z + 0.001, '#f3f4ef'); }
  // Portero con pantalla en la jamba izquierda y caja negra en la derecha.
  m.con(MAT.plastico, () => { m.quad(P.en(a + 0.002, 1.27, -0.22), P.en(a + 0.002, 1.27, -0.1), P.en(a + 0.002, 1.52, -0.1), P.en(a + 0.002, 1.52, -0.22), '#c5c8ca', P.dir(1, 0, 0)); P.caja(m, a, a + 0.028, 1.27, 1.52, -0.22, -0.1, '#c5c8ca', 0.003); P.caja(m, b - 0.05, b, 1.42, 1.6, -0.2, -0.09, NEGRO, 0.004); });
  d.con(MAT.plastico, () => { const q = (z: number, y: number): V3 => P.en(a + 0.0295, y, z); d.quad(q(-0.2, 1.42), q(-0.12, 1.42), q(-0.12, 1.49), q(-0.2, 1.49), '#3f7fc0', P.dir(1, 0, 0)); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) d.quad(q(-0.196 + i * 0.028, 1.3 + j * 0.032), q(-0.178 + i * 0.028, 1.3 + j * 0.032), q(-0.178 + i * 0.028, 1.322 + j * 0.032), q(-0.196 + i * 0.028, 1.322 + j * 0.032), '#6f7376', P.dir(1, 0, 0)); });
}

/** Buzón amarillo de Correos en la esquina: cuerpo con los cantos matados, tapa en visera, puertecilla, corneta y etiqueta. `h0` es la base. */
export function buzonCorreos(m: Malla, d: Malla, Q: Plano, s: number, h0: number) {
  const a = s - 0.21, b = s + 0.21, h1 = h0 + 0.62, v = 0.3;
  m.con(MAT.metal, () => { Q.caja(m, a, b, h0, h1, 0, v, AMARILLO, 0.02); const e = (p: number, h: number, z: number) => Q.en(p, h, z), A = a - 0.03, B = b + 0.03, z = v + 0.045, t = h1 + 0.02, u = h1 + 0.085; m.quad(e(A, t, z), e(B, t, z), e(B, u, 0), e(A, u, 0), '#e9ba2c', [0, 1, 0]); m.quad(e(A, h1 - 0.025, z), e(B, h1 - 0.025, z), e(B, t, z), e(A, t, z), AMARILLO, Q.n); m.quad(e(A, h1 - 0.025, 0), e(B, h1 - 0.025, 0), e(B, h1 - 0.025, z), e(A, h1 - 0.025, z), '#a97f12', [0, -1, 0]); for (const [p, g] of [[A, -1], [B, 1]]) { m.quad(e(p, h1 - 0.025, 0), e(p, h1 - 0.025, z), e(p, t, z), e(p, u, 0), AMARILLO, Q.dir(g, 0, 0)); } });
  d.con(MAT.metal, () => { Q.rect(d, s - 0.14, s + 0.14, h1 - 0.095, h1 - 0.068, v + 0.002, NEGRO); Q.caja(d, s - 0.15, s + 0.15, h1 - 0.068, h1 - 0.055, v, v + 0.018, '#c99a17'); for (const [p0, p1, q0, q1] of [[-0.165, 0.165, 0.045, 0.05], [-0.165, 0.165, 0.475, 0.48], [-0.165, -0.16, 0.045, 0.48], [0.16, 0.165, 0.045, 0.48]]) Q.rect(d, s + p0, s + p1, h0 + q0, h0 + q1, v + 0.0015, '#8f6d12'); esfera(d, Q.en(s + 0.135, h0 + 0.36, v + 0.004), 0.011, '#8d8f90', 8); });
  // Corneta con la corona encima, en gris azulado, y la etiqueta de los horarios.
  d.con(MAT.plastico, () => { const y = h0 + 0.33, z = v + 0.004, T = '#6f7a86'; tubo(d, Array.from({ length: 19 }, (_, k) => { const t = 2.2 + (k / 18) * 5.6; return Q.en(s + Math.cos(t) * 0.052, y + Math.sin(t) * 0.042, z); }), 0.006, T, 4); d.tri(Q.en(s + 0.03, y - 0.03, z), Q.en(s + 0.095, y - 0.065, z), Q.en(s + 0.085, y - 0.02, z), T, Q.n); Q.rect(d, s - 0.034, s + 0.034, y + 0.062, y + 0.074, z, T); for (const o of [-0.026, 0, 0.026]) d.tri(Q.en(s + o - 0.012, y + 0.074, z), Q.en(s + o + 0.012, y + 0.074, z), Q.en(s + o, y + 0.102, z), T, Q.n); Q.rect(d, s - 0.06, s + 0.075, h0 + 0.09, h0 + 0.19, z, '#b9bdbf'); for (let k = 0; k < 4; k++) Q.rect(d, s - 0.048, s + 0.06 - 0.02 * (k % 2), h0 + 0.105 + k * 0.02, h0 + 0.111 + k * 0.02, z + 0.001, '#5a6066'); });
}

/** Tapas de registro de la calle Ferial, junto a la puerta. */
export function tapasFerial(m: Malla, suelo: Suelo, sitios: P2[]) {
  for (const [x, z] of sitios) { const y = suelo(x, z) + 0.15, e = (t: number, r: number, h = 0): V3 => [x + Math.cos(t) * r, y + h, z + Math.sin(t) * r]; m.con(MAT.metal, () => { for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.28319, b = ((k + 1) / 24) * 6.28319; m.quad(e(a, 0.34), e(b, 0.34), e(b, 0.29), e(a, 0.29), '#8a8078', [0, 1, 0]); m.tri(e(a, 0.29), e(b, 0.29), [x, y, z], k % 2 ? '#5a5350' : '#645d59', [0, 1, 0]); } }); }
}

/** El escudo de azulejo está pintado en tonos apagados: equivalencia de los colores del escudo oficial. */
export const PASTEL: Record<string, string> = { '#e0b50c': '#d9c07a', '#0c6cb4': '#86a5c4', '#0a8a4a': '#8fb59a', '#d81f28': '#c9807a', '#141414': '#6f6a66' };

/** Placa de la glorieta: azulejo blanco con cenefa azul, escudete a la izquierda y dos líneas. La tercera línea, pequeña, no se lee en las fotos y no se pone. */
export function placaGlorieta(m: Malla, d: Malla, Q: Plano) {
  const AZ = '#2e4f9c', z = 0.0215, v = 0.025; d.con(MAT.plastico, () => { for (const [a, b, h, k] of [[0.41, 0.99, 2.71, 2.722], [0.41, 0.99, 2.978, 2.99], [0.41, 0.422, 2.71, 2.99], [0.978, 0.99, 2.71, 2.99]]) Q.rect(d, a, b, h, k, z, AZ); for (const s of [0.6, 0.8]) Q.rect(d, s - 0.0015, s + 0.0015, 2.7, 3, 0.0207, '#b9b8b2'); });
  m.con(MAT.plastico, () => escudo((q, capa, col) => Q.fondo(m, q.map(([a, b]): P2 => [0.49 + a * 0.085, 2.79 + b * 0.085]), z + capa * 0.0006, PASTEL[col] ?? col)));
  letra(m, Q, 'GLORIETA', 0.76, 2.89, 0.06, 0.32, v, AZ); letra(m, Q, 'LÁZARO IBARRA', 0.76, 2.81, 0.055, 0.4, v, AZ); letra(m, Q, 'D. JUAN JOSÉ', 0.76, 2.745, 0.036, 0.26, v, AZ); // tercera línea, Street View de enero de 2025
}
