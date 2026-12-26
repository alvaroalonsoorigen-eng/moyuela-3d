/** Macetas reales de Moyuela, sitio por sitio, según Street View de enero de 2025. La forma común está en maceteros.ts. */
import { MAT, type Malla, type V3 } from './malla';
import { arbusto } from './piezas';
import type { Pared } from './pared';
import type { Hueco } from './carpinteria';
import { floresVentana, jardinera, maceta, mata, type Mata, type Vaso } from './maceteros';
import type { Segmento } from './edificios';

/** Una pared vista desde la calle: u son metros desde su esquina izquierda, v lo que sale hacia la calle. */
class Cara {
  n: [number, number];
  constructor(public P: Pared, public m: Malla, public d: Malla, public cortes: Hueco[], public g: (s: number) => number, public segs: Segmento[], public suelo: (x: number, z: number) => number) { this.n = [P.nx, P.nz]; }
  en(u: number, y: number, v: number): V3 { return this.P.en(this.P.L - u, y, v); }
  piso(u: number) { return this.g(this.P.L - u); }
  /** Pie del hueco que cae en u, por encima de `min` metros sobre la calle. */
  pie(u: number, min = 0.6) { const s = this.P.L - u, h = this.cortes.filter((c) => s > c.a - 0.05 && s < c.b + 0.05 && c.y0 - this.g(s) > min).sort((a, b) => a.y0 - b.y0)[0]; return h?.y0; }
  /** Maceta en el suelo de la calle; las grandes no se atraviesan. */
  suelta(u: number, v: number, o: Vaso, planta: Mata, alza = 0) { const p = this.en(u, 0, v), r = o.r ?? 0.13; p[1] = this.suelo(p[0], p[2]) + alza; maceta(this.m, this.d, p, o, planta); if (r > 0.15) this.segs.push([p[0] - r, p[2], p[0] + r, p[2]], [p[0], p[2] - r, p[0], p[2] + r]); }
  /** Macetas sueltas en el alféizar que hay en u: [u, radio, alto, color, planta]. */
  repisa(min: number, l: [number, number, number, string, Mata, Vaso?][], v = -0.03) { for (const [u, r, h, c, planta, o] of l) { const y = this.pie(u, min); if (y !== undefined) maceta(this.m, this.d, this.en(u, y + 0.003, v), { r, h, c, ...o }, planta); } }
  /** Banco de tablas sin respaldo, con dos patas de hierro negro, paralelo a la pared: de u0 a u1 y de v0 a v1. */
  banco(u0: number, u1: number, v0: number, v1: number) {
    const c = this.en((u0 + u1) / 2, 0, (v0 + v1) / 2), y = this.suelo(c[0], c[2]) + 0.45, X = this.P, dir = (a: V3, b: V3): V3 => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]); return [(b[0] - a[0]) / l, 0, (b[2] - a[2]) / l]; }, U = dir(X.en(X.L, 0, 0), X.en(0, 0, 0)), N: V3 = [this.n[0], 0, this.n[1]], no = (w: V3): V3 => [-w[0], -w[1], -w[2]];
    const caja = (a: number, b: number, h0: number, h1: number, d0: number, d1: number, col: string) => { const q = (u: number, h: number, v: number) => this.en(u, h, v), m = this.m; m.quad(q(a, h1, d0), q(b, h1, d0), q(b, h1, d1), q(a, h1, d1), col, [0, 1, 0]); m.quad(q(a, h0, d0), q(b, h0, d0), q(b, h0, d1), q(a, h0, d1), col, [0, -1, 0]); m.quad(q(a, h0, d1), q(b, h0, d1), q(b, h1, d1), q(a, h1, d1), col, N); m.quad(q(a, h0, d0), q(b, h0, d0), q(b, h1, d0), q(a, h1, d0), col, no(N)); m.quad(q(a, h0, d0), q(a, h0, d1), q(a, h1, d1), q(a, h1, d0), col, no(U)); m.quad(q(b, h0, d0), q(b, h0, d1), q(b, h1, d1), q(b, h1, d0), col, U); };
    const w = (v1 - v0) / 3; this.m.con(MAT.madera, () => ['#6b4636', '#74503d', '#654231'].forEach((k, i) => caja(u0, u1, y - 0.04, y, v0 + w * i + 0.005, v0 + w * (i + 1) - 0.005, k)));
    this.m.con(MAT.metal, () => { for (const u of [u0 + 0.17, u1 - 0.17]) { for (const v of [v0 + 0.03, v1 - 0.06]) { const p = this.en(u, 0, v); caja(u - 0.02, u + 0.02, this.suelo(p[0], p[2]) - 0.02, y - 0.04, v, v + 0.03, '#26272a'); } caja(u - 0.02, u + 0.02, y - 0.075, y - 0.04, v0 + 0.03, v1 - 0.03, '#26272a'); } });
    const e = [[u0, v0], [u0, v1], [u1, v1], [u1, v0]].map(([u, v]) => this.en(u, 0, v)); for (let i = 0; i < 3; i++) this.segs.push([e[i][0], e[i][2], e[i + 1][0], e[i + 1][2]]);
  }
}
const BARRO = '#b2623e', BLANCO = '#e4e2db';
const CLARO = ['#6f9a3a', '#86ad45', '#5b8434', '#9dbb55'], MATE = ['#5f7a3c', '#708a48', '#4d6635'], ROJIZO = ['#6a3d34', '#7d4b3a', '#5c5a3a', '#8a5a44'], SECO = ['#8b7350', '#75603f', '#a08a62'], VIVO = ['#c8323e', '#d8607a', '#b92a3a'];

const SITIOS: Record<string, [number, number, (C: Cara) => void][]> = {
  // San Clemente 21: macetas tras las rejas de abajo y dos en la ventana alta de la derecha.
  '4154502XL7545C_part1': [[-214.1, -140.7, (C) => { C.repisa(0.6, [[1.54, 0.07, 0.12, BARRO, { planta: 'seca', porte: 0.1, sem: 1 }], [1.77, 0.075, 0.13, '#77777a', { planta: 'geranio', verde: MATE, flor: [], porte: 0.16, sem: 2 }, { mat: 'plastico' }], [2.12, 0.08, 0.15, '#a4543a', { planta: 'arbusto', verde: MATE, porte: 0.78, sem: 3 }],
      [4.62, 0.075, 0.12, '#7c4a36', { planta: 'colgante', verde: ['#8fa24a', '#a7b45a', '#6f8a3c'], flor: [], porte: 0.14, cae: 0.2, sem: 4 }], [4.9, 0.07, 0.12, BARRO, { planta: 'largas', porte: 0.2, densidad: 0.6, sem: 5 }], [5.12, 0.06, 0.1, BARRO, { planta: 'seca', porte: 0.1, sem: 6 }], [5.34, 0.075, 0.13, '#a4543a', { planta: 'arbusto', verde: MATE, porte: 0.42, sem: 7 }]]);
    C.repisa(3, [[4.49, 0.065, 0.11, BARRO, { planta: 'seca', porte: 0.06, densidad: 0.6, sem: 8 }], [5.18, 0.13, 0.18, '#b86a50', { planta: 'ninguna' }]], 0); }]],
  // Apaolaza 3: maceta verde lima colgada junto a la puerta, con planta de hoja morada.
  '4452608XL7545C_part1': [[122.7, 58.2, (C) => maceta(C.m, C.d, C.en(1.98, C.piso(1.98) + 1.42, 0.085), { r: 0.07, h: 0.13, c: '#9cc63c', mat: 'plastico' }, { planta: 'colgante', verde: ['#4a2f3f', '#5e3b4d', '#3d3a38', '#6c4b5a'], flor: ['#c77a94'], porte: 0.16, cae: 0.26, sem: 2 })]],
  // Capitán Godoy 28: fila de macetas dentro de la reja grande, que dobla de una pared a la otra.
  '4452619XL7545C_part4': [[63.1, 54.2, (C) => C.repisa(0.6, [[0.66, 0.075, 0.13, '#5a4a40', { planta: 'largas', porte: 0.32, densidad: 0.6, sem: 1 }], [0.88, 0.06, 0.1, BARRO, { planta: 'geranio', verde: MATE, flor: [], porte: 0.12, sem: 2 }], [1.36, 0.07, 0.12, BARRO, { planta: 'seca', porte: 0.09, sem: 3 }], [1.72, 0.07, 0.12, '#a4543a', { planta: 'geranio', verde: MATE, flor: [], porte: 0.12, sem: 4 }]])]],
  '4452619XL7545C_part1': [[64.7, 55.8, (C) => C.repisa(0.6, [[0.72, 0.075, 0.13, BARRO, { planta: 'geranio', verde: MATE, flor: [], porte: 0.18, sem: 5 }], [1.08, 0.075, 0.13, '#8d4b34', { planta: 'largas', verde: ['#5b8434', '#6f9a3a'], porte: 0.5, densidad: 0.5, sem: 6 }]])]],
  // Moneva 6: geranio tras la reja de abajo y dos macetas en cada ventana alta.
  '4452623XL7545C_part1': [[64.2, 29.5, (C) => { C.repisa(0.6, [[1.4, 0.08, 0.14, BARRO, { planta: 'geranio', verde: CLARO, flor: ['#d0486a', '#c23a55'], porte: 0.38, sem: 1 }]]);
    C.repisa(3, [[1.03, 0.09, 0.16, BARRO, { planta: 'geranio', verde: ['#4d6635', '#5f7a3c', '#7a4038'], flor: ['#a63a44'], porte: 0.22, sem: 2 }], [1.52, 0.09, 0.16, '#a4553a', { planta: 'geranio', verde: ['#4d6635', '#5f7a3c', '#6b4a38'], flor: [], porte: 0.22, sem: 3 }], [3.42, 0.08, 0.14, BARRO, { planta: 'geranio', verde: MATE, flor: [], porte: 0.16, sem: 4 }], [3.85, 0.09, 0.15, '#a4553a', { planta: 'geranio', verde: MATE, flor: ['#a63a44'], porte: 0.17, sem: 5 }]]); }]],
  // Horno Bajo 8: cinco macetones al pie de la pared y dos macetas a la derecha del escalón.
  '4453510XL7545C_part3': [[98.9, -47.5, (C) => { const f = (u: number, r: number, h: number, c: string, porte: number, sem: number, densidad = 1) => C.suelta(u, 0.38, { r, h, c }, { planta: 'arbusto', verde: ['#5b7a34', '#6f8f40', '#4a662c', '#87a04e'], porte, densidad, sem }); f(1.05, 0.27, 0.24, '#6d5348', 0.36, 1); f(1.82, 0.23, 0.26, '#5c4a42', 0.3, 2, 0.45); f(2.5, 0.18, 0.26, '#9a5a45', 0.26, 3, 0.8); f(3.2, 0.24, 0.26, '#6d5348', 0.62, 4, 1.3); f(4.02, 0.26, 0.3, '#94554a', 0.68, 5, 1.3);
    C.suelta(6.3, 0.3, { r: 0.1, h: 0.17, c: '#a8453a' }, { planta: 'geranio', verde: CLARO, flor: [], porte: 0.18, sem: 6 }); C.suelta(6.58, 0.28, { r: 0.11, h: 0.18, c: BLANCO, mat: 'plastico' }, { planta: 'geranio', verde: CLARO, flor: [], porte: 0.18, sem: 7 }); C.banco(5.88, 7.12, 0.12, 0.46); }]],
  // Horno Bajo 6: fila de macetas entre la puerta y la bajante, y el rincón de cajones blancos.
  '4453511XL7545C_part1': [[105.5, -45.2, (C) => { for (const [u, k] of [[2.27, 1], [2.64, 2]]) C.suelta(u, 0.24, { r: 0.15, h: 0.33, c: BLANCO, mat: 'plastico' }, { planta: 'arbusto', verde: CLARO, porte: 0.2, sem: k }); }]],
  '4453511XL7545C_part2': [[108.2, -44.2, (C) => { C.suelta(0.12, 0.24, { r: 0.09, h: 0.15, c: '#75503c' }, { planta: 'seca', porte: 0.14, sem: 3 }, 0.1); C.suelta(0.44, 0.27, { r: 0.16, h: 0.25, c: '#34363a', mat: 'plastico' }, { planta: 'arbusto', verde: MATE, porte: 0.17, sem: 4 }); C.suelta(0.82, 0.25, { r: 0.1, h: 0.22, c: BLANCO, mat: 'ceramica' }, { planta: 'geranio', verde: ['#a3b568', '#8fa552', '#b9c47e'], flor: [], porte: 0.24, sem: 5 });
    C.repisa(0.6, [[2.2, 0.07, 0.12, BARRO, { planta: 'geranio', verde: CLARO, flor: [], porte: 0.2, sem: 6 }]]);
    const caja = (u: number, v: number, w: number, f: number, h: number, porte: number, sem: number, alza: number) => { const p = C.en(u, C.piso(u) + alza, v); jardinera(C.m, C.d, p, C.n, { w, f, h, c: BLANCO, mat: 'plastico', grueso: 0.03 }, { planta: 'arbusto', verde: ['#86b03a', '#9cc24a', '#6c9632'], porte, sem }); C.segs.push([p[0] - w / 2, p[2], p[0] + w / 2, p[2]]); };
    caja(3.0, 0.98, 0.6, 0.34, 0.24, 0.16, 7, 0.12); caja(3.14, 0.56, 0.52, 0.34, 0.42, 0.46, 8, -0.03); C.suelta(2.48, 1.02, { r: 0.12, h: 0.21, c: '#a4543a' }, { planta: 'geranio', verde: CLARO, flor: [], porte: 0.22, sem: 9 }, 0.12); }]],
  // Barrio Malta 14: macetón de planta alta junto a la puerta y maceta baja en la terraza.
  '001501400XL75E_part2': [[-16.3, 247, (C) => { C.suelta(0.02, 0.85, { r: 0.24, h: 0.36, c: BARRO }, { planta: 'ninguna' }); const p = C.en(0.02, 0, 0.85), y = C.suelo(p[0], p[2]) + 0.3; [[0, 0, 0, 0.26], [0.1, 0.32, 0.05, 0.27], [-0.09, 0.62, -0.05, 0.25], [0.04, 0.94, 0.03, 0.2]].forEach(([a, h, b, r], k) => mata(C.m, C.d, [p[0] + a, y + h, p[2] + b], [C.P.ux, C.P.uz], r, r, { planta: 'arbusto', verde: ['#3f5f2c', '#527538', '#6a8c40', '#7f9c4c'], porte: 0.42, densidad: 1.5, sem: k + 1 })); C.suelta(0.5, 1.55, { r: 0.21, h: 0.24, c: BARRO }, { planta: 'arbusto', verde: MATE, porte: 0.2, sem: 2 }); }]],
  // San Jorge 13: dos macetas pequeñas bajo la ventana, una con la planta seca.
  '001501300XL75E_part3': [[-16, 249.7, (C) => { C.suelta(1.5, 0.3, { r: 0.11, h: 0.18, c: '#6b4a3c' }, { planta: 'seca', verde: ROJIZO, porte: 0.22, densidad: 1.5, sem: 1 }); C.suelta(1.86, 0.26, { r: 0.09, h: 0.14, c: BARRO }, { planta: 'geranio', verde: MATE, flor: [], porte: 0.1, sem: 2 }); }]],
  // Barrio Verde 17: cuatro macetas en una ventana alta y geranio colgante en la otra.
  '4552408XL7545D_part2': [[149.6, 44.4, (C) => { C.repisa(2.5, [[0.57, 0.068, 0.12, '#b97458', { planta: 'ninguna' }], [0.72, 0.07, 0.1, BLANCO, { planta: 'seca', porte: 0.06, densidad: 0.5, sem: 2 }, { mat: 'plastico' }], [0.88, 0.075, 0.12, '#a4543a', { planta: 'geranio', verde: CLARO, flor: [], porte: 0.1, densidad: 0.6, sem: 3 }], [1.03, 0.055, 0.09, '#cfc8b8', { planta: 'seca', porte: 0.1, sem: 4 }, { mat: 'ceramica' }]]);
    const y = C.pie(2.3, 2.5); if (y !== undefined) floresVentana(C.m, C.d, C.en(2.3, y + 0.003, -0.02), C.n, 0.55, 0.14, { planta: 'colgante', verde: MATE, flor: ['#d58a98', '#c96a80'], porte: 0.14, cae: 0.16, sem: 5 }, { c: '#8a4f38' }); }]],
  // Ferial 27: geranios tras la reja de abajo.
  '4552823XL7545B_part2': [[122.5, 79.5, (C) => { const y = C.pie(0.9); if (y !== undefined) floresVentana(C.m, C.d, C.en(0.95, y + 0.003, -0.03), C.n, 1.15, 0.15, { planta: 'geranio', verde: ['#7c8f5a', '#93a26c', '#667b48'], flor: VIVO, porte: 0.34, sem: 1 }, { macetas: 5 }); }]],
  // Rector 40: seis macetas al pie de la pared, entre la puerta y el portón.
  '4552827XL7545B_part4': [[167, 136.7, (C) => { C.suelta(2.5, 0.25, { r: 0.13, h: 0.21, c: '#a4543a' }, { planta: 'seca', verde: ROJIZO, porte: 0.2, densidad: 1.6, sem: 1 }); C.suelta(2.88, 0.27, { r: 0.13, h: 0.2, c: '#8a5a42' }, { planta: 'geranio', verde: ['#8a8a4a', '#75703c', '#9c8f52'], flor: [], porte: 0.24, sem: 2 }); C.suelta(3.3, 0.27, { r: 0.14, h: 0.24, c: BLANCO, mat: 'plastico' }, { planta: 'largas', verde: ['#6a7f58', '#7f9468', '#5a6f4a'], porte: 0.46, densidad: 0.6, sem: 3 }); C.suelta(3.68, 0.31, { r: 0.1, h: 0.17, c: BLANCO, mat: 'plastico' }, { planta: 'geranio', verde: ['#b08a5a', '#8d9a52', '#c0a068'], flor: [], porte: 0.18, sem: 4 }); C.suelta(4.1, 0.3, { r: 0.14, h: 0.2, c: BARRO }, { planta: 'largas', verde: ['#7c8a3c', '#a05a3a', '#94963f'], porte: 0.26, densidad: 0.9, sem: 5 });
    jardinera(C.m, C.d, C.en(4.68, C.piso(4.68), 0.27), C.n, { w: 0.55, f: 0.2, h: 0.16, c: '#d08a78' }, { planta: 'geranio', verde: ['#93994a', '#a8794a', '#7d8f42'], flor: ['#d9775a'], porte: 0.2, sem: 6 }); }]],
  // Costeras 8: cinco macetas de barro tras la reja de abajo.
  '4553802XL7545D_part1': [[139, -15.7, (C) => C.repisa(0.6, [4.7, 4.9, 5.1, 5.3, 5.5].map((u, k) => [u, [0.082, 0.075, 0.088, 0.068, 0.08][k], [0.15, 0.13, 0.17, 0.12, 0.14][k], ['#b0593c', '#a4543a', '#b86a50', '#96503a', '#b0593c'][k], { planta: k % 2 ? 'geranio' : 'seca', verde: ROJIZO, flor: [], porte: 0.1, sem: k + 1 }]))]],
  // Barrio Verde 28: dos cestas de mimbre abajo y jardinera sujeta a la barandilla arriba.
  '4553814XL7545D_part1': [[144.3, 33.2, (C) => { C.repisa(0.6, [[0.96, 0.095, 0.15, '#b3925f', { planta: 'seca', verde: SECO, porte: 0.2, densidad: 1.6, sem: 1 }, { panza: true }], [1.26, 0.095, 0.14, '#a98754', { planta: 'seca', verde: SECO, porte: 0.12, densidad: 1.3, sem: 2 }, { panza: true }]], -0.02);
    const y = C.pie(1.5, 2.5); if (y !== undefined) jardinera(C.m, C.d, C.en(1.52, y + 0.03, -0.05), C.n, { w: 0.62, f: 0.16, h: 0.17, c: '#a85a40' }, { planta: 'geranio', verde: ['#6f8a3c', '#7a5040', '#8a9a50', '#5f4a3a'], flor: [], porte: 0.24, sem: 3 }); }]],
};

/** La llama edificios.ts en cada pared exterior, cuando sus huecos ya están abiertos. */
export function macetas(id: string, P: Pared, m: Malla, d: Malla, cortes: Hueco[], suelo: (x: number, z: number) => number, segs: Segmento[]) {
  const l = SITIOS[id]; if (!l) return; const e = P.en(P.L, 0, 0);
  const g = (s: number) => { const p = P.en(s, 0, 0.6); return suelo(p[0], p[2]); };
  for (const [x, z, f] of l) if (Math.hypot(e[0] - x, e[2] - z) < 0.25) f(new Cara(P, m, d, cortes, g, segs, suelo));
}

/** Jardinera triangular del letrero: arbolito de copa redonda y matas bajas, verdes y rojizas. `y`: cota de la jardinera. */
export function arbolito(m: Malla, y: number) {
  const x = 109.75, z = 107.5;
  m.con(MAT.madera, () => { for (const [dx, dz, ex, ez, h0, h1, r0, r1] of [[0, 0, 0.03, 0.02, -0.1, 0.62, 0.065, 0.055], [0.03, 0.02, 0.22, 0.1, 0.6, 1.05, 0.045, 0.028], [0.03, 0.02, -0.16, -0.12, 0.6, 1.05, 0.045, 0.028]]) for (let i = 0; i < 7; i++) { const q = (j: number, a: number, b: number, r: number, h: number): V3 => { const g = (j / 7) * 6.283185; return [x + a + Math.cos(g) * r, y + h, z + b + Math.sin(g) * r]; }, g = ((i + 0.5) / 7) * 6.283185; m.quad(q(i, dx, dz, r0, h0), q(i + 1, dx, dz, r0, h0), q(i + 1, ex, ez, r1, h1), q(i, ex, ez, r1, h1), '#6b5a4b', [Math.cos(g), 0.1, Math.sin(g)]); } });
  for (const [a, h, b, r] of [[0.05, 1.3, 0, 0.62], [0.48, 1.12, 0.16, 0.42], [-0.4, 1.15, -0.2, 0.44], [0.02, 1.05, 0.42, 0.38], [0.1, 1.72, 0.02, 0.4]]) m.con(MAT.hoja, () => arbusto(m, x + a, y + h, z + b, r, ['#46592f', '#5a6f3b', '#6d8347', '#7f8f4c'], 1.3));
  for (const [px, pz, a, h, c] of [[110.5, 107.45, 0.24, 0.18, 1], [110.35, 108.35, 0.3, 0.14, 0], [110.75, 109.2, 0.28, 0.16, 0], [112.3, 107.35, 0.3, 0.13, 0], [112.0, 108.0, 0.26, 0.2, 0], [111.0, 107.3, 0.22, 0.12, 0]]) mata(m, m, [px, y - 0.09, pz], [1, 0], a, a, { planta: 'arbusto', verde: c ? ['#7a3a32', '#92473a', '#5f3a30'] : ['#5b7a34', '#6f8f40', '#4a662c'], porte: h, densidad: 0.6, sem: px * 3 });
}
