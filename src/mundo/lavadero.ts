/** Lavadero viejo de la calle Capitán Godoy: ocho pilares de ladrillo, antepecho granate, cerchas y paneles.
 *  Referencias: foto del Catastro de 2015 (4353702XL7545C) y planta del Catastro. ESTIMADO: el fondo interior y la forma exacta de la balsa; los paneles no se leen y van sin texto. */
import { MAT, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';
import { GLIFOS, glifo } from './detalles';
import { al, ARRIBA, cuadro, HIERRO, LADRILLO, obra, type P2, Plano, tono, tubo } from './obra';

const LAD = ['#a0573f', '#b0664b', '#93503b', '#a9684e'], GR = '#6b4138', CAL = '#cfcabd', AM = '#bb9a5e', TEJAS = ['#a88a62', '#b89c72', '#8f7355', '#9d7a5b', '#c0aa84', '#7f6a55'], OSC = '#3a2a20';

export function mallaLavadero(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const A: P2 = [-23.1, -1.6], B: P2 = [-38.1, -21.5], seg: Segmento[] = [], O = obra(m, d), S0 = new Plano(A, B, 0), L = S0.L, F = 5.5, g = (s: number) => { const p = S0.en(s, 0, 0); return suelo(p[0], p[2]) + 0.12; };
  let Y = -99; for (let s = 0; s <= L; s += 1) Y = Math.max(Y, g(s)); const S = new Plano(A, B, Y, Y), AL = 2.86, HC = AL + 1.05, e = (s: number, h: number, v: number) => S.en(s, h, v), xz = (s: number, v: number): P2 => { const q = S.en(s, 0, v); return [q[0], q[2]]; }, choca = (...q: P2[]) => { for (let k = 0; k + 1 < q.length; k++) seg.push([...q[k], ...q[k + 1]]); };
  const cubo = (s0: number, s1: number, h0: number, h1: number, v0: number, v1: number, c: string, b = 0) => { S.caja(m, s0, s1, h0, h1, v0, v1, c, b); m.quad(e(s0, h0, v0), e(s1, h0, v0), e(s1, h1, v0), e(s0, h1, v0), c, S.dir(0, 0, -1)); };
  const SO = -0.02; m.con(MAT.hormigon, () => m.quad(e(0, SO, -0.1), e(L, SO, -0.1), e(L, SO, -F), e(0, SO, -F), '#8f867b', ARRIBA));
  // pared del fondo, su cara de fuera y los testeros
  O.comun(S, 3, cuadro(0, L, 0.95, AL), [], AM, 0, -F + 0.02); O.comun(S, 3, cuadro(0, L, SO - 0.2, 0.95), [], GR, 0, -F + 0.03);
  { const P = new Plano(xz(L, -F), xz(0, -F), Y); O.comun(P, 3, cuadro(0, L, -1.4, AL + 0.05), [], '#b3a084'); O.tejas(P, 0, L, AL + 0.06, 0.36, 0.38, TEJAS); }
  for (const q of [1, -1]) { const x = (q > 0 ? 0 : L) + q * 0.02, fu = q > 0 ? new Plano(xz(0, -F), A, Y) : new Plano(B, xz(L, -F), Y), de = q > 0 ? new Plano(xz(x, 0), xz(x, -F), Y) : new Plano(xz(x, -F), xz(x, 0), Y); O.comun(fu, 3, [[0, -1.4], [F, -1.4], [F, AL], [F / 2, HC], [0, AL]], [], '#a8937a'); O.comun(de, 3, [[0, 0.95], [F, 0.95], [F, AL], [F / 2, HC - 0.04], [0, AL]], [], AM); O.comun(de, 3, cuadro(0, F, -0.2, 0.95), [], GR); }
  choca(xz(0, 0), xz(0, -F), xz(L, -F), xz(L, 0));

  // ==================== pilares ====================
  const n = 8, w = 0.6, eje = (k: number) => 0.32 + (k * (L - 0.64)) / (n - 1), HP = AL - 0.42, HB = 0.86, entra = eje(0) + 1.75; // el paso ocupa medio vano, como en la foto
  for (let k = 0; k < n; k++) { const s = eje(k), a = s - w / 2, b = s + w / 2, gr = g(s) - Y - 0.2, h0 = HB + 0.07;
    for (const [P, p] of [[S, a], [new Plano(xz(b, 0), xz(b, -w), Y, Y), 0], [new Plano(xz(a, -w), xz(a, 0), Y, Y), 0], [new Plano(xz(b, -w), xz(a, -w), Y, Y), 0]] as [Plano, number][]) { const q = p + w; P.con(m, LADRILLO, () => { P.rect(m, p, q, h0, HP, 0, '#a35f47'); P.moldura(m, [[p, HP - 0.17], [q, HP - 0.17]], [[0, 0], [0.03, 0], [0.03, 0.055], [0.055, 0.055], [0.055, 0.115], [0.03, 0.115], [0.03, 0.17], [0, 0.17]], '#a9684e', { esq0: 1, esq1: 1 }); });
      // ladrillos algo salidos: la fábrica vieja no es plana
      P.con(d, LADRILLO, () => { for (let i = 0; i < 18; i++) { const y0 = Math.floor((h0 + 0.06 + (HP - h0 - 0.36) * al(i * 3.3 + k * 7 + p) + Y) / 0.056) * 0.056 - Y, x = p + 0.02 + (w - 0.33) * al(i * 5.1 + k); P.caja(d, x, x + 0.28, y0 + 0.004, y0 + 0.048, 0, 0.006 + 0.009 * al(i), tono(LAD[i % 4], al(i * 2 + k), 0.12)); } }); }
    m.con(MAT.enfoscado, () => { if (k) cubo(a, b, SO - 0.05, HB, -w - 0.01, -0.03, GR); else cubo(a - 0.01, b + 0.01, gr, HB, -w - 0.01, 0.01, GR); cubo(a - 0.03, b + 0.03, HB, HB + 0.075, -w - 0.03, 0.03, CAL, 0.012); }); choca(xz(a, 0), xz(b, 0), xz(b, -w), xz(a, -w), xz(a, 0)); }
  // antepecho corrido desde el paso hasta el final
  { const Q = 10; m.con(MAT.enfoscado, () => { S.fondo(m, [...Array.from({ length: Q + 1 }, (_, k): P2 => { const x = entra + ((L - entra) * k) / Q; return [x, g(x) - Y - 0.2]; }), [L, HB], [entra, HB]], -0.02, GR); m.quad(e(entra, SO - 0.2, -0.02), e(entra, SO - 0.2, -0.36), e(entra, HB, -0.36), e(entra, HB, -0.02), GR, S.dir(-1, 0, 0)); m.quad(e(entra, SO, -0.36), e(L, SO, -0.36), e(L, HB, -0.36), e(entra, HB, -0.36), GR, S.dir(0, 0, -1)); cubo(entra - 0.03, L, HB, HB + 0.07, -0.4, 0.02, CAL, 0.015); S.caja(m, eje(0) + w / 2, entra, g(1) - Y - 0.2, SO + 0.002, -0.3, 0, '#83574c', 0.01); }); choca(xz(entra, -0.36), xz(entra, 0), xz(L, 0)); }

  // ==================== dintel, cerchas y cubierta ====================
  m.con(MAT.enfoscado, () => cubo(0, L, HP, AL - 0.02, -0.5, -0.1, CAL, 0.012)); m.con(MAT.madera, () => S.caja(m, -0.1, L + 0.1, AL - 0.1, AL - 0.02, -0.1, 0.16, '#6f4f3a', 0.01)); d.con(MAT.madera, () => { for (let k = 0; k < 62; k++) { const s = 0.15 + (k * (L - 0.3)) / 61; S.caja(d, s - 0.04, s + 0.04, AL - 0.06, AL + 0.02, -0.1, 0.27, tono('#7a573f', al(k), 0.14)); } });
  const T0 = 0.38, T1 = -F - T0, Hh = (v: number) => HC - ((HC - AL - 0.05) * Math.abs(v + F / 2)) / (T0 + F / 2);
  const barra = (s: number, v0: number, h0: number, v1: number, h1: number, r = 0.07) => m.con(MAT.madera, () => { const D = Math.hypot(v1 - v0, h1 - h0), nx = (-(h1 - h0) / D) * r, ny = ((v1 - v0) / D) * r; for (const z of [-r, r]) m.quad(e(s + z, h0 - ny, v0 - nx), e(s + z, h1 - ny, v1 - nx), e(s + z, h1 + ny, v1 + nx), e(s + z, h0 + ny, v0 + nx), OSC, S.dir(z, 0, 0)); for (const q of [-1, 1]) m.quad(e(s - r, h0 + ny * q, v0 + nx * q), e(s + r, h0 + ny * q, v0 + nx * q), e(s + r, h1 + ny * q, v1 + nx * q), e(s - r, h1 + ny * q, v1 + nx * q), OSC, S.dir(0, ny * q, nx * q)); });
  for (let k = 0; k < n; k++) { const s = Math.min(L - 0.35, Math.max(0.35, eje(k))); barra(s, -0.12, AL - 0.06, -F + 0.05, AL - 0.06); barra(s, -0.2, AL, -F / 2, HC - 0.2); barra(s, -F / 2, HC - 0.2, -F + 0.2, AL); barra(s, -F / 2, AL - 0.02, -F / 2 + 0.001, HC - 0.24, 0.06); }
  m.con(MAT.enfoscado, () => { for (const v of [T0 - 0.03, T1 + 0.03]) m.quad(e(-0.1, Hh(v) - 0.07, v), e(L + 0.1, Hh(v) - 0.07, v), e(L + 0.1, HC - 0.07, -F / 2), e(-0.1, HC - 0.07, -F / 2), '#b9b2a5', [0, -1, 0]); });
  d.con(MAT.madera, () => { for (let k = 0; k < 44; k++) { const s = 0.3 + (k * (L - 0.6)) / 43; for (const v of [-0.45, -F + 0.05]) tubo(d, [e(s, Hh(v) - 0.12, v), e(s, HC - 0.13, -F / 2)], 0.045, '#a79f92', 5); } });
  m.con(MAT.teja, () => { for (const v of [T0, T1]) m.quad(e(-0.15, Hh(v), v), e(L + 0.15, Hh(v), v), e(L + 0.15, HC, -F / 2), e(-0.15, HC, -F / 2), '#957a5e', ARRIBA); });
  { const l = Math.hypot(T0 + F / 2, HC - Hh(T0)); O.faldon((s, q) => { const v = T0 - ((T0 + F / 2) * q) / l; return e(s, Hh(v), v); }, -0.15, L + 0.15, l, TEJAS, 0.215, 0.42); m.con(MAT.barro, () => { for (let k = 0; k < 56; k++) { const s = -0.15 + ((L + 0.3) * k) / 56; tubo(m, [e(s, HC + 0.03, -F / 2), e(s + (L + 0.3) / 56 + 0.03, HC + 0.05, -F / 2)], 0.105, tono(TEJAS[k % 6], al(k), 0.16), 6); } }); }

  // ==================== balsa, paneles, banderola y cables ====================
  m.con(MAT.enfoscado, () => { const a = 3.6, b = L - 2.2, v0 = -F + 1.35, v1 = -1.45; for (const [s0, s1, p, q] of [[a, b, v1 - 0.32, v1], [a, b, v0, v0 + 0.32], [a, a + 0.32, v0, v1], [b - 0.32, b, v0, v1]]) cubo(s0, s1, SO - 0.05, 0.5, p, q, '#a79e92', 0.03); m.quad(e(a, 0.05, v0), e(b, 0.05, v0), e(b, 0.05, v1), e(a, 0.05, v1), '#7f776d', ARRIBA); choca(xz(a, v0), xz(b, v0), xz(b, v1), xz(a, v1), xz(a, v0)); });
  for (let k = 0; k < 13; k++) { const s = 1.0 + k * ((L - 2.6) / 12), v = -F + 0.03; m.con(MAT.metal, () => S.caja(m, s, s + 0.95, 1.12, 2.32, v, v + 0.03, '#8b8a84', 0.006)); m.con(MAT.plastico, () => S.rect(m, s + 0.05, s + 0.9, 1.2, 2.16, v + 0.032, '#dcdbd4')); d.con(MAT.plastico, () => { S.rect(d, s + 0.1, s + 0.55 + 0.25 * al(k), 2.06, 2.1, v + 0.034, '#6b6f7d'); for (let i = 0; i < 6; i++) { const x = s + 0.1 + (i % 3) * 0.26, y = 1.3 + Math.floor(i / 3) * 0.36; S.rect(d, x, x + 0.21, y, y + 0.16 + 0.1 * al(i + k * 3), v + 0.034, tono('#7d7a72', al(i * 3 + k), 0.4)); } }); }
  { const s = eje(3) - 0.36, v = 0.06; m.con(MAT.metal, () => { tubo(m, [e(s, 0.95, v), e(s, 5.05, v + 0.03)], 0.028, '#7a5a48', 7); for (const h of [3.42, 4.42]) tubo(m, [e(s, h, v + 0.02), e(s + 0.5, h, v + 0.02)], 0.01, HIERRO, 5); }); m.con(MAT.tela, () => { for (const q of [-1, 1]) { const z = v + 0.02 + q * 0.004; m.quad(e(s + 0.05, 3.44, z), e(s + 0.45, 3.44, z), e(s + 0.45, 4.4, z), e(s + 0.05, 4.4, z), '#1f6fb0', S.dir(0, 0, q)); } });
    d.con(MAT.plastico, () => [...'LAVADERO'].forEach((ch, k) => { const an = (GLIFOS[ch]?.[0] ?? 0.5) * 0.085; for (const f of glifo(ch)) d.tri(...(f.map(([a, b]) => e(s + 0.25 - an / 2 + a * 0.085, 4.27 - k * 0.112 + b * 0.085, v + 0.027)) as [V3, V3, V3]), '#e8eef2', S.n); })); }
  d.con(MAT.metal, () => { for (let j = 0; j < 3; j++) { const h = AL - 0.15 - j * 0.04, p: V3[] = []; for (let k = 0; k <= 42; k++) p.push(e(0.05 + ((L - 0.1) * k) / 42, h - 0.055 * Math.abs(Math.sin((k * Math.PI) / 6)) * (0.6 + 0.5 * al(j)), -0.085)); tubo(d, p, 0.009, '#1c1c1d', 4); } });
  return seg;
}
