/** Detalle de los sitios con botón: pérgola del parque, porche y terraza del bar de las piscinas y mesa del mirador de Santa Bárbara.
 *  Situación y número de piezas: foto aérea del IGN. Forma y colores: fotos de la web de la asociación Arbir Malena (solo como referencia).
 *  ESTIMADO: altos de los pilares, del porche y de la mesa; reparto de las sillas. Los paneles van sin texto. */
import { MAT, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';
import { al, ARRIBA, LADRILLO, type P2, Plano, tono, torno, tubo } from './obra';

type Suelo = (x: number, z: number) => number;

export function mallaSitios(m: Malla, suelo: Suelo): Segmento[] {
  const seg: Segmento[] = [];
  const cerco = (x: number, z: number, r: number) => { const q: P2[] = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]]; q.forEach((a, k) => seg.push([...a, ...q[(k + 1) % 4]])); return q; };
  pergola(m, suelo, cerco); bar(m, suelo, cerco); mirador(m, suelo, seg);
  return seg;
}
type Cerco = (x: number, z: number, r: number) => P2[];

/** Paseo con dos filas de pilares de ladrillo y viga granate en la cabecera norte: en la aérea ya no se ven más vigas. */
function pergola(m: Malla, suelo: Suelo, cerco: Cerco) {
  const Z = [-168.2, -165.5, -163, -160.6, -158.2, -155.7, -153.3, -150.8, -148.3], ALTO = 2.65, r = 0.24;
  for (const z of Z) for (const x of [-16.2, -13.1]) {
    const y = suelo(x, z), q = cerco(x, z, r), c = tono('#c98a5e', al(z * 3 + x), 0.08);
    q.forEach((a, k) => { const F = new Plano(q[(k + 1) % 4], a, y); F.con(m, LADRILLO, () => { for (const [h0, h1, f] of [[-0.3, 0.72, c], [0.72, 0.86, '#93402f'], [0.86, 2.02, c], [2.02, 2.16, '#93402f'], [2.16, ALTO, c]] as [number, number, string][]) F.rect(m, 0, F.L, h0, h1, 0, f); }); });
    m.con(MAT.hormigon, () => { const g = r + 0.03, t = y + ALTO, e = t + 0.05; m.quad([x - g, e, z - g], [x + g, e, z - g], [x + g, e, z + g], [x - g, e, z + g], '#bdb5a8', ARRIBA); q.forEach(([a, b], k) => { const [u, w] = q[(k + 1) % 4], s = g / r, M = (p: number, o: number) => o + (p - o) * s; m.quad([M(a, x), t, M(b, z)], [M(u, x), t, M(w, z)], [M(u, x), e, M(w, z)], [M(a, x), e, M(b, z)], '#aca497', [(a + u) / 2 - x, 0, (b + w) / 2 - z]); }); });
  }
  const V = new Plano([-16.6, Z[0]], [-12.7, Z[0]], suelo(-14.6, Z[0])); m.con(MAT.metal, () => { for (const [a, b] of [[0, V.L], [V.L, 0]] as P2[]) { const p = new Plano([V.en(a, 0, 0)[0], Z[0]], [V.en(b, 0, 0)[0], Z[0]], V.y); p.caja(m, 0, p.L, ALTO + 0.05, ALTO + 0.29, 0, 0.07, '#6d2229', 0.006); } });
}

function bar(m: Malla, suelo: Suelo, cerco: Cerco) {
  // Porche de teja baja sobre postes azules, con el toldo verde recogido en el alero.
  const F = new Plano([-85.8, -101.6], [-77.3, -94.3], suelo(-79.6, -98)), n = F.n[2] < 0 ? 1 : -1, D = 5.1, H = 3.55, h = 2.75, p = (s: number, a: number, v: number): V3 => F.en(s, a, v * n);
  m.con(MAT.teja, () => m.quad(p(0, H, 0), p(F.L, H, 0), p(F.L, h, D), p(0, h, D), '#a5694c', ARRIBA));
  m.con(MAT.madera, () => { m.quad(p(0, H - 0.12, 0), p(F.L, H - 0.12, 0), p(F.L, h - 0.12, D), p(0, h - 0.12, D), '#7c624a', [0, -1, 0]); m.quad(p(0, h - 0.12, D), p(F.L, h - 0.12, D), p(F.L, h, D), p(0, h, D), '#6f5540', [F.n[0] * n, 0, F.n[2] * n]);
    for (const s of [0, F.L]) m.quad(p(s, H - 0.12, 0), p(s, h - 0.12, D), p(s, h, D), p(s, H, 0), '#6f5540', [F.u[0] * (s ? 1 : -1), 0, F.u[2] * (s ? 1 : -1)]); });
  for (let k = 0; k < 4; k++) { const s = 0.4 + ((F.L - 0.8) * k) / 3, [x, , z] = p(s, 0, D - 0.25), y = suelo(x, z); m.con(MAT.metal, () => tubo(m, [[x, y - 0.1, z], [x, F.y + h - 0.1, z]], 0.045, '#2d6aa3', 8)); cerco(x, z, 0.07); }
  m.con(MAT.tela, () => { const a = p(0.2, h - 0.14, D + 0.02), b = p(F.L - 0.2, h - 0.14, D + 0.02), c = p(F.L - 0.2, h - 0.42, D + 1.1), e = p(0.2, h - 0.42, D + 1.1); m.quad(a, b, c, e, '#2f6a4f', ARRIBA); m.quad([a[0], a[1] - 0.01, a[2]], [b[0], b[1] - 0.01, b[2]], [c[0], c[1] - 0.01, c[2]], [e[0], e[1] - 0.01, e[2]], '#24513d', [0, -1, 0]); m.quad(e, c, [c[0], c[1] - 0.16, c[2]], [e[0], e[1] - 0.16, e[2]], '#2f6a4f', [F.n[0] * n, 0, F.n[2] * n]); });
  // Mesas blancas de resina con sombrilla, donde las enseña la foto aérea: cuatro en la terraza y dos en el césped.
  const BL = '#ecebe6', AZ = ['#3f78b5', '#dfe6ec', '#2e5f97'];
  for (const [i, [x, z, som]] of ([[-80, -108.4, 1], [-76.2, -104.2, 1], [-73.4, -106.6, 0], [-72.6, -102.2, 0], [-78.1, -130.2, 1], [-75, -128.6, 1]] as V3[]).entries()) {
    const y = suelo(x, z) + (i < 4 ? 0.13 : 0.08);
    m.con(MAT.plastico, () => {
      torno(m, [x, y, z], [[0.22, 0], [0.05, 0.05], [0.045, 0.66], [0.44, 0.69], [0.45, 0.72], [0.001, 0.725]], 12, BL);
      for (let k = 0; k < 4; k++) {
        const a = 0.5 + i * 0.7 + k * 1.571 + 0.25 * al(i * 5 + k), d = 0.74 + 0.16 * al(k * 3 + i), c = Math.cos(a), s = Math.sin(a), q = (u: number, v: number, t: number): V3 => [x + c * (d + v) - s * u, y + t, z + s * (d + v) + c * u], w = 0.22;
        m.quad(q(-w, -0.2, 0.43), q(w, -0.2, 0.43), q(w, 0.2, 0.41), q(-w, 0.2, 0.41), BL, ARRIBA); m.quad(q(-w, -0.2, 0.4), q(w, -0.2, 0.4), q(w, 0.2, 0.38), q(-w, 0.2, 0.38), '#c9c8c2', [0, -1, 0]);
        for (const g of [1, -1]) { const v = 0.21 + (g > 0 ? 0.025 : 0); m.quad(q(-w, v, 0.4), q(w, v, 0.4), q(w * 0.9, v + 0.1, 0.84), q(-w * 0.9, v + 0.1, 0.84), BL, [c * g, 0, s * g]); }
        for (const u of [-1, 1]) { tubo(m, [q(u * w, -0.19, 0), q(u * w, -0.17, 0.62), q(u * w, 0.22, 0.63)], 0.018, BL, 4); tubo(m, [q(u * w, 0.24, 0), q(u * w, 0.2, 0.42)], 0.018, BL, 4); }
      }
    });
    if (som) { const R = 1.15, T = y + 2.35; m.con(MAT.metal, () => tubo(m, [[x, y, z], [x, T, z]], 0.022, '#d5d7d8', 6)); m.con(MAT.tela, () => { for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, b = a + Math.PI / 4, A: V3 = [x + Math.cos(a) * R, T - 0.42, z + Math.sin(a) * R], B: V3 = [x + Math.cos(b) * R, T - 0.42, z + Math.sin(b) * R], c = i % 2 ? AZ[2] : AZ[k % 2]; m.tri([x, T, z], A, B, c, ARRIBA); m.tri([x, T - 0.012, z], [A[0], A[1] - 0.012, A[2]], [B[0], B[1] - 0.012, B[2]], c, [0, -1, 0]); m.quad(A, B, [B[0], B[1] - 0.14, B[2]], [A[0], A[1] - 0.14, A[2]], c, [Math.cos(a + 0.39), 0, Math.sin(a + 0.39)]); } }); }
    cerco(x, z, 0.4);
  }
}

/** Mesa de interpretación mirando al pueblo, con el tramo de valla que tiene delante. */
function mirador(m: Malla, suelo: Suelo, seg: Segmento[]) {
  const V: P2[] = [[97.6, -110.4], [99.2, -107.9], [100.6, -105.6], [102.2, -103.4], [103.8, -101.4]], C = '#a8794f', e = (p: P2, h: number): V3 => [p[0], suelo(...p) + h, p[1]];
  m.con(MAT.madera, () => V.forEach((p, k) => { tubo(m, [e(p, -0.25), e(p, 1.12)], 0.065, tono(C, al(k), 0.1), 7); const q = V[k + 1]; if (!q) return; seg.push([...p, ...q]); for (const h of [0.5, 0.98]) tubo(m, [e(p, h), e(q, h)], 0.045, tono(C, al(k * 3 + h), 0.12), 6); }));
  // Quien la lee mira al suroeste: el borde bajo queda del lado del noreste.
  const u: P2 = [0.52, 0.854], n: P2 = [0.854, -0.52], o: P2 = [101.75, -106.25], y = suelo(...o), p = (s: number, v: number, h: number): V3 => [o[0] + u[0] * s + n[0] * v, y + h, o[1] + u[1] * s + n[1] * v];
  m.con(MAT.madera, () => { for (const s of [-0.55, 0.55]) { tubo(m, [p(s, 0.02, -0.25), p(s * 0.92, 0, 0.88)], 0.05, '#9c8f7c', 6); } tubo(m, [p(-0.6, 0, 0.84), p(0.6, 0, 0.84)], 0.04, '#9c8f7c', 6); });
  const W = 0.7, t = (s: number, f: number, k = 0): V3 => p(s, 0.36 - f * 0.68, 0.78 + f * 0.34 + k);
  m.con(MAT.plastico, () => { const N: V3 = [n[0] * 0.45, 0.89, n[1] * 0.45]; m.quad(t(-W, 0), t(W, 0), t(W, 1), t(-W, 1), '#eef0f0', N); m.quad(t(-W, 0, -0.02), t(W, 0, -0.02), t(W, 1, -0.02), t(-W, 1, -0.02), '#8d9192', [0, -1, 0]);
    m.quad(t(-W + 0.02, 0.72, 0.003), t(W - 0.02, 0.72, 0.003), t(W - 0.02, 0.98, 0.003), t(-W + 0.02, 0.98, 0.003), '#8fb9d9', N); m.quad(t(-W + 0.02, 0.44, 0.003), t(W - 0.02, 0.44, 0.003), t(W - 0.02, 0.72, 0.003), t(-W + 0.02, 0.72, 0.003), '#8f8272', N);
    for (let c = 0; c < 4; c++) for (let l = 0; l < 8; l++) { const s = -W + 0.06 + c * 0.32, f = 0.38 - l * 0.042; m.quad(t(s, f, 0.003), t(s + 0.14 + 0.1 * al(c * 7 + l), f, 0.003), t(s + 0.14 + 0.1 * al(c * 7 + l), f + 0.013, 0.003), t(s, f + 0.013, 0.003), '#5d6468', N); } });
  seg.push([...[p(-W, 0, 0)[0], p(-W, 0, 0)[2]] as P2, ...[p(W, 0, 0)[0], p(W, 0, 0)[2]] as P2]);
}
