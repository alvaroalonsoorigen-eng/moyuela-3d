/** Naves de lo alto (4550501) y final de la calle que sube hasta ellas: pajar de portón en diagonal, cochera de chapa y esquina de la Peña.
 *  Leído en las fotos del Catastro (2015) y en Street View (enero de 2025, calle Toril). `s` va de izquierda a derecha mirando la fachada; las alturas, desde el suelo al pie de la mitad de cada pared.
 *  ESTIMADO: el alto de los huecos y la hoja derecha del portón, que en la foto queda cortada y aquí es simétrica. Los paños sin foto solo llevan envejecido, sin huecos. */
import { azar } from '../datos';
import { caja_, type Hueco } from './carpinteria';
import { caja, casaGodoy, chapa, hilo, pz, type Casa, type Cuatro, type Pz } from './godoydetalle';
import { MAT, matiz, type Malla } from './malla';
import type { P2 } from './obra';
import type { Pared } from './pared';
import { hojas } from './piezas';

const GRIS = '#8d877d', GRIS2 = '#7b756c', HIERRO = '#40322c', CAL = '#ddd6c7', TONOS = ['#a89c74', '#94895c', '#b8aa80', '#857f58'];
/** Revoco picado: desconchones menudos y sueltos, como los de la foto; no pisa los huecos ni el alero. */
const picado = (a: number, b: number, alto: number, n: number): Pz => pz((a + b) / 2, ({ P, d, pie, vanos }) => d.con(MAT.enfoscado, () => { const N = Math.round((b - a) * alto * n); for (let i = 0; i < N; i++) {
  const r = (k: number) => azar(i * 5.3 + k * 11.7 + P.x), s = a + (b - a) * r(1), h = pie(s) + 0.1 + (alto - 0.2) * Math.pow(r(2), 1.25), w = 0.005 + 0.018 * r(3) * r(3); if ((vanos as Cuatro[]).some((v) => s > v[0] - 0.12 && s < v[1] + 0.12 && h > v[2] - 0.12 && h < v[3] + 0.2)) continue;
  const p = (k: number) => { const g = (k / 5) * 6.2832, q = w * (0.6 + 0.7 * r(5 + (k % 5))); return P.en(s + Math.cos(g) * q * 1.3, h + Math.sin(g) * q * 0.8, 0.0045 + 0.001 * (i % 3)); }, c = matiz(r(4) < 0.75 ? '#c3b8a3' : '#efe9dd', r(5), 0.1);
  for (let k = 1; k < 4; k++) d.tri(p(0), p(k), p(k + 1), c, [P.nx, 0, P.nz]);
} }));
/** Hierba seca al pie de la pared, a corros. */
const hierba = (a: number, b: number, n: number): Pz => pz((a + b) / 2, ({ P, d, pie, vanos }) => d.con(MAT.hoja, () => hojas(d, Math.round((b - a) * n), a * 3 + P.x, 0.065, TONOS, (u, w) => {
  let s = a + (b - a) * u; const corro = 0.5 + 0.5 * Math.sin(s * 2.1 + P.x) * Math.sin(s * 0.7 + 1), puerta = (vanos as Cuatro[]).find((v) => v[2] < pie(s) + 0.5 && s > v[0] - 0.05 && s < v[1] + 0.05); if (puerta) s = s - puerta[0] < puerta[1] - s ? puerta[0] - 0.1 - 0.4 * w : puerta[1] + 0.1 + 0.4 * w;
  return { p: P.en(s, pie(s) + 0.01 + 0.26 * w * w * corro, 0.03 + 0.17 * azar(u * 77 + w)), n: [P.nx * 0.5, 1.4, P.nz * 0.5] };
})));
/** Recorta un polígono por el semiplano a·x + b·y <= c. */
const corta = (q: P2[], a: number, b: number, c: number): P2[] => q.flatMap((p, k) => { const o = q[(k + 1) % q.length], f = a * p[0] + b * p[1] - c, g = a * o[0] + b * o[1] - c, r: P2[] = f <= 0 ? [p] : []; if (f * g < 0) { const t = f / (f - g); r.push([p[0] + (o[0] - p[0]) * t, p[1] + (o[1] - p[1]) * t]); } return r; });

/** Portón de dos hojas de tablas viejas en diagonal, con bastidor, pernios largos y cargadero de madera que asoma por los lados. */
const porton = (h: Cuatro): Pz => ({ s: (h[0] + h[1]) / 2, h, puerta: 1, f: ({ P, m, d }, y) => {
  const [a, b] = h, y0 = y + h[2], y1 = y + h[3], D = 0.13, v = -D + 0.02, mitad = (a + b) / 2, N: [number, number, number] = [P.nx, 0, P.nz];
  caja_(m, P, { a, b, y0, y1 }, D, CAL, '#6f6a62', MAT.madera, '#9b9488');
  d.con(MAT.madera, () => { for (const [i, f, g] of [[a + 0.02, mitad - 0.012, 1], [mitad + 0.012, b - 0.02, -1]] as const) {
    const w = 0.13, r: P2[] = [[i + w, y0 + 0.05], [f - w, y0 + 0.05], [f - w, y1 - w], [i + w, y1 - w]], nx = 0.82, ny = 0.57 * g, k0 = r.map(([x, q]) => nx * x * g + ny * q * g), lo = Math.min(...k0), hi = Math.max(...k0), paso = 0.165;
    for (let k = 0; lo + k * paso < hi; k++) { const c0 = lo + k * paso + 0.007, c1 = lo + (k + 1) * paso - 0.007, q = corta(corta(r, -nx * g, -ny * g, -c0), nx * g, ny * g, c1), z = v + 0.006 + 0.012 * azar(k * 5 + i), c = matiz(k % 3 ? GRIS : GRIS2, azar(k * 3.1 + i), 0.16); for (let j = 1; j + 1 < q.length; j++) d.tri(P.en(q[0][0], q[0][1], z), P.en(q[j][0], q[j][1], z), P.en(q[j + 1][0], q[j + 1][1], z), c, N); }
    for (const [s0, s1, q0, q1, t] of [[i, i + w, y0 + 0.03, y1 - 0.02, 1], [f - w, f, y0 + 0.03, y1 - 0.02, 2], [i + w, f - w, y1 - w, y1 - 0.02, 3], [i + w, f - w, y0 + 0.03, y0 + 0.17, 4]]) P.caja(d, s0, s1, q0, q1, v, v + 0.05, matiz(GRIS, azar(t * 7 + i), 0.1));
  } });
  // cargadero: viga gris, algo torcida, que entra 30 cm en el muro por cada lado
  m.con(MAT.madera, () => { const n = 7; for (let k = 0; k < n; k++) { const s = a - 0.32 + ((b - a + 0.64) * k) / n, e = 0.012 * Math.sin(k * 1.9); P.caja(m, s, a - 0.32 + ((b - a + 0.64) * (k + 1)) / n, y1 + e - 0.012, y1 + 0.13 + e, -0.1, 0.016, matiz('#8f897f', azar(k * 11), 0.07)); } });
  d.con(MAT.metal, () => { for (const [s, g] of [[a, 1], [b, -1]]) for (const q of [0.12, 0.42, 0.86]) { const t = y1 - 0.07 - (y1 - y0) * q, e = s + g * 0.62; P.caja(d, Math.min(s - g * 0.03, e), Math.max(s - g * 0.03, e), t - 0.028, t + 0.028, v + 0.05, v + 0.066, HIERRO); P.caja(d, s - 0.035, s + 0.035, t - 0.05, t + 0.05, v + 0.05, 0.012, HIERRO); } P.caja(d, mitad - 0.1, mitad + 0.1, y0 + 1.15, y0 + 1.19, v + 0.05, v + 0.075, HIERRO); });
} });
/** Ventanuco hondo con marco de madera vieja, sin alféizar. */
const ventanuco = (h: Cuatro): Pz => ({ s: (h[0] + h[1]) / 2, h, f: ({ P, m, d }, y) => { const [a, b] = h, y0 = y + h[2], y1 = y + h[3]; caja_(m, P, { a, b, y0, y1 }, 0.26, CAL, '#1f1b18', MAT.madera, '#b9b0a0');
  d.con(MAT.madera, () => { const v = -0.2, c = '#6a4f3b'; for (const [s0, s1, q0, q1] of [[a, a + 0.055, y0, y1], [b - 0.055, b, y0, y1], [a, b, y1 - 0.055, y1], [a, b, y0, y0 + 0.055], [(a + b) / 2 - 0.02, (a + b) / 2 + 0.02, y0, y1]]) P.caja(d, s0, s1, q0, q1, v, v + 0.05, matiz(c, azar(s0 + q0), 0.1)); }); } });
/** Ladrillos a la vista en una jamba, de largo desigual. */
const ladrillos = (s: number, g: number, y0: number, y1: number, c: string, largo: P2, sem: number, falta = 0): Pz => pz(s, ({ P, d }, y) => d.con(MAT.barro, () => { for (let k = 0, q = y0; q + 0.06 < y1; k++, q += 0.072) { if (azar(k * 3 + sem) < falta) continue; const l = largo[0] + (largo[1] - largo[0]) * azar(k * 7 + sem); P.caja(d, g < 0 ? s - l : s, g < 0 ? s : s + l, y + q, y + q + 0.058, 0, 0.012, matiz(c, azar(k * 5 + sem), 0.14)); } }));
/** Ladrillos sueltos en vertical, uno más metido que otro, con el revoco entre medias: esquinas y cercos de la Peña. `g` es el lado hacia el que asoman. */
const dientes = (s: number, g: number, y0: number, y1: number, largo: number, sem: number): Pz => pz(s, ({ P, d }, y) => d.con(MAT.barro, () => { for (let k = 0; y0 + k * 0.24 + 0.15 < y1; k++) { const l = largo * (k % 2 ? 1 : 0.62) + 0.03 * azar(k * 3 + sem), q = y + y0 + k * 0.24; P.caja(d, g < 0 ? s - l : s, g < 0 ? s : s + l, q, q + 0.14 + 0.02 * azar(k + sem), 0, 0.012, matiz('#a9683f', azar(k * 5 + sem), 0.16)); } }));
/** Foco de fachada con su palomilla. */
const foco = (s: number, h: number): Pz => pz(s, ({ P, d }, y) => d.con(MAT.metal, () => { P.caja(d, s - 0.02, s + 0.02, y + h - 0.02, y + h + 0.02, 0, 0.16, '#6b6964'); P.caja(d, s - 0.12, s + 0.12, y + h - 0.09, y + h + 0.07, 0.14, 0.24, '#77756f'); P.plano(d, s - 0.1, s + 0.1, y + h - 0.07, y + h + 0.05, 0.246, '#d8d8d2'); }));

const casas = (cota: (a: P2, s: number) => number): Casa[] => {
  const oeste: P2 = [189.4, 193.2], suelo = cota(oeste, 4.5), dcha = cota(oeste, 10.5), sube: P2 = [162.6, 208.6], bajo = cota(sube, 1.1);
  return [
    { ids: ['4550501XL7545B_part1'], a: oeste, b: [195.3, 204.2], p: [
      porton([2.8, 6.2, suelo + 0.05, suelo + 3.3]), ventanuco([4.2, 4.8, suelo + 3.98, suelo + 4.55]), ventanuco([10.25, 10.75, dcha + 2.2, dcha + 2.7]),
     
      picado(0.05, 12.4, 4, 24), hierba(0.1, 12.3, 30)] },
    { ids: ['4550501XL7545B_part2'], a: [195.3, 204.2], b: [203.9, 220.2], p: [
     
      picado(0.05, 18, 3.9, 20), hierba(0.1, 17.9, 30)] },
    { ids: ['4551916XL7545B_part1'], a: sube, b: [166.9, 211.8], p: [
      pz(3, ({ P, m }, y) => m.con(MAT.metal, () => P.caja(m, 0.98, 5.12, y + bajo + 0.03, y + 0.1, 0, 0.012, '#8b9499'))),
      chapa([0.98, 5.12, 0.06, 3.4], '#a3adb3', '#a08a72', { hojas: [2.02, 3.05, 4.09], greca: 0.075, marco: '#6e3d31', prof: 0.09 }),
      ladrillos(0.96, -1, bajo + 0.1, 2.75, '#a35a40', [0.1, 0.25], 4, 0.12),
      caja(0.46, 1.95, 0.24, 0.36, 0.13, '#e4e3de'), hilo([[0.03, 3.0], [0.2, 2.95], [0.24, 2.6], [0.22, 1.75], [0.3, 1.62], [0.42, 1.68], [0.44, 1.95]], 0.013), hilo([[0.23, 1.72], [0.22, 0.9]], 0.02)] },
    { ids: ['4551913XL7545B_part1'], a: [166.9, 211.8], b: [171.1, 214.7], extra: 1, p: [
      dientes(0.02, 1, 0.95, 4.7, 0.27, 1), dientes(5.08, -1, 0.95, 4.7, 0.27, 2), dientes(0.66, -1, 0.95, 2.3, 0.1, 3), dientes(1.8, 1, 0.95, 2.3, 0.1, 4), dientes(2.02, -1, 0.95, 2.2, 0.1, 5), dientes(3.58, 1, 0.95, 2.2, 0.1, 6),
      ventanuco([3.1, 3.65, 4.05, 4.42]), dientes(3.08, -1, 4.0, 4.5, 0.12, 7), dientes(3.67, 1, 4.0, 4.5, 0.12, 8), foco(2.33, 4.25)] },
  ];
};
/** Lo llama edificios.ts en cada pared, con el mismo motor que Capitán Godoy. */
export function casaNaves(id: string, W: Pared, m: Malla, d: Malla, cortes: Hueco[], g: (s: number) => number): boolean {
  if (!/^45(50501|51916|51913)XL7545B_part[12]$/.test(id)) return false;
  const centro = g(W.L / 2);
  return casaGodoy(id, W, m, d, cortes, g, casas(([x, z], s) => { const f = W.en(W.L, 0, 0); return Math.hypot(f[0] - x, f[2] - z) < 0.6 ? g(Math.max(0.05, Math.min(W.L - 0.05, W.L - s))) - centro : 0; }));
}
