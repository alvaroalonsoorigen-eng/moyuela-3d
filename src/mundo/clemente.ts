/** Ermita de San Clemente (Moyuela).
 *  Medidas de la fachada: foto del Catastro de 2015 (4255102XL7545E) enderezada con el ancho de la planta; planta del Catastro, ortofoto y láser del IGN.
 *  ESTIMADO: testero y lados que no salen en la foto (mismos materiales y cornisa que lo visible), capillas de las esquinas traseras y altura exacta del cimborrio central (láser, unos 25 m).
 *  La cuarta esquina no lleva linterna: en la foto aérea se ve solo su tambor con cubierta clara. */
import { MAT, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';
import { al, APLANTILLADO, arco, ARRIBA, cuadro, esfera, HIERRO, LABRADA, LADRILLO, obra, type P2, Plano, SILLAR, tono, torno, tubo, vano, voluta } from './obra';

const PIEDRA = '#a08069', CLARO = ['#bfa98d', '#c4ab8a', '#b39a80'], PORTADA = '#a98a71', LISTA = '#9f7f67', BARRO = '#92705c', BARRO_C = '#9d7a65', MAMP = '#c3b298', TEJA_A = '#a58371', TEJA_S = ['#a98a72', '#b4906f', '#9c7d69', '#b79c80'], CAL = '#ddd8cd', OSCURO = '#1d1713', CREMA = '#c9b795';
const Y = 8.15, CX = -195.8, CZ = -177, Q = Math.SQRT1_2;
/** Planta girada 45 grados: s hacia la derecha mirando la fachada, t hacia la plaza. */
const G = (s: number, t: number): P2 => [CX + Q * s + Q * t, CZ - Q * s + Q * t];

export function mallaClemente(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], O = obra(m, d);
  const v3 = (p: P2, h: number): V3 => [p[0], Y + h, p[1]];
  const pl = (a: P2, b: P2) => { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; return new Plano(a, b, Y, suelo(x, z) + 0.1); };
  const plano = (r: [P2, number][], c: string, mat: number = MAT.teja) => m.con(mat, () => { for (let k = 1; k + 1 < r.length; k++) m.tri(v3(...r[0]), v3(...r[k]), v3(...r[k + 1]), c, ARRIBA); });
  const HC = 11.72, AL = 13.02, VU = 0.76;

  /** Cornisa general de ladrillo aplantillado: moldura, friso de canto, moldura, canecillos y corona. `corta` quita el friso (linternas y torrecilla). */
  const cornisa = (P: Plano, s0: number, s1: number, h: number, e0: number, e1: number, k = 1, tj = true, can = true) => {
    const o = { esq0: e0, esq1: e1 }, l: P2[] = [[s0, h], [s1, h]], z = (q: P2[]): P2[] => q.map(([a, b]) => [a * k, b * k]);
    P.con(m, APLANTILLADO, () => {
      P.moldura(m, l, z([[0, 0], [0.05, 0], [0.05, 0.05], [0.08, 0.055], [0.11, 0.1], [0.18, 0.14], [0.2, 0.15], [0.2, 0.21], [0.16, 0.215], [0.03, 0.25], [0.03, 0.5]]), BARRO_C, o);
      P.moldura(m, l, z([[0.03, 0.5], [0.09, 0.5], [0.09, 0.56], [0.12, 0.57], [0.17, 0.64], [0.27, 0.7], [0.29, 0.71], [0.29, 0.77], [0.24, 0.78], [0.24, 0.9]]), BARRO, o);
      P.moldura(m, l, z([[0.24, 0.9], [0.46, 0.9], [0.46, 0.96], [0.5, 0.97], [0.54, 1.05], [0.64, 1.13], [0.69, 1.14], [0.69, 1.21], [0.2, 1.24]]), BARRO_C, o);
    });
    const a = s0 - e0 * 0.44 * k, b = s1 + e1 * 0.44 * k, n = Math.max(1, Math.round((b - a) / (0.32 * k))), p = (b - a) / n;
    if (can) P.con(d, LADRILLO, () => { for (let i = 0; i < n; i++) { const s = a + (i + 0.5) * p; P.caja(d, s - 0.075 * k, s + 0.075 * k, h + 0.785 * k, h + 0.9 * k, 0.2 * k, 0.43 * k, tono(i % 4 ? BARRO_C : '#b59780', al(i + s0), 0.1)); } });
    if (tj) { m.con(MAT.barro, () => P.moldura(m, l, z([[0.5, 1.215], [0.73, 1.215], [0.73, 1.28], [0.4, 1.29]]), '#8f6f57', o)); O.tejas(P, s0 - e0 * VU * k, s1 + e1 * VU * k, h + 1.28 * k, VU * k, 0.27, TEJA_S, 0.095); }
  };

  // ==================== contorno: planta del Catastro ====================
  const C = [11.1, 0.8], I = [-11.2, 0.75], T = [-1, -13.5], cur = (c: number[], r: number, a0: number, a1: number, n: number): P2[] => arco(c[0], c[1], r, (a0 * Math.PI) / 180, (a1 * Math.PI) / 180, n);
  type Lado = { a: P2; b: P2; tipo: 'frente' | 'nave' | 'muro' | 'abside' };
  const lados: Lado[] = [], pon = (q: P2[], tipo: Lado['tipo']) => { for (let k = 0; k + 1 < q.length; k++) lados.push({ a: q[k], b: q[k + 1], tipo }); };
  pon([[-5.9, 15.6], [6.3, 15.6]], 'frente'); pon([[6.3, 15.6], [6.3, 11]], 'nave'); pon([[6.3, 11], [10.75, 11], [10.75, 5.63]], 'muro');
  const A1 = cur(C, 4.85, 94, -61, 16), A2 = cur(T, 5.15, -8, -180, 18), A3 = cur(I, 4.9, -111, -266, 16);
  pon([[10.75, 5.63], A1[0]], 'muro'); pon(A1, 'abside'); pon([A1[16], [12, -4.2], [12.2, -11.3], [5, -12.1], A2[0]], 'muro'); pon(A2, 'abside'); pon([A2[18], [-10.75, -13.1], [-11, -4.3], A3[0]], 'muro'); pon(A3, 'abside'); pon([A3[16], [-10.75, 5.63], [-10.75, 11], [-5.9, 11]], 'muro'); pon([[-5.9, 11], [-5.9, 15.6]], 'nave');
  const N = lados.length, giro = (k: number) => { const p = lados[(k + N - 1) % N], q = lados[k % N], a = Math.atan2(p.b[1] - p.a[1], p.b[0] - p.a[0]), b = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]); let g = a - b; while (g > Math.PI) g -= 2 * Math.PI; while (g < -Math.PI) g += 2 * Math.PI; return Math.max(-1.05, Math.min(1.05, Math.tan(g / 2))); };
  let reco = 0;
  lados.forEach(({ a, b, tipo }, k) => {
    const p = G(...a), q = G(...b), P = pl(p, q), L = P.L; if (L < 0.05) return; const e0 = giro(k), e1 = giro(k + 1); seg.push([...p, ...q]);
    const pie = Math.min(suelo(...p), suelo(...q)) - Y - 0.2; cornisa(P, 0, L, HC, e0, e1);
    if (tipo === 'frente') return;
    // mampostería clara con zócalo de sillar e imposta a poco más de un metro
    O.comun(P, 2, cuadro(0, L, 1.1, HC + 0.05), [], MAMP, 0, 0, reco); reco += L; P.con(m, SILLAR, () => { P.pano(m, cuadro(-0.06 * e0, L + 0.06 * e1, pie, 1.1), [], 0.06, PIEDRA); }); P.con(m, LABRADA, () => P.moldura(m, [[0, 1.1], [L, 1.1]], [[0.06, -0.06], [0.1, -0.05], [0.12, 0], [0.1, 0.06], [0.04, 0.09], [0, 0.13]], LISTA, { esq0: e0, esq1: e1 }));
    // cadenas de sillar en las esquinas, con bloques alternos
    if (tipo !== 'abside') for (const [lado, e] of [[0, e0], [1, e1]]) if (e > 0.5) P.con(d, LABRADA, () => { let h = 1.22; for (let i = 0; h < HC - 0.05; i++) { const g = Math.min(HC - h, 0.4 + 0.12 * al(i * 3 + k)), w = Math.min(L / 2, (i + lado) % 2 ? 0.95 : 0.6) - 0.05 * al(i + k * 7), c = tono(al(i * 5 + k) > 0.8 ? CLARO[1] : PIEDRA, al(i * 2.3 + k), 0.12); P.caja(d, lado ? L - w : -0.02, lado ? L + 0.02 : w, h + 0.006, h + g - 0.006, 0, 0.02, c, 0.008); h += g; } });
    // pilastras de ladrillo de los ábsides
    if (tipo === 'abside' && k % 4 === 2) P.con(m, LADRILLO, () => { P.caja(m, L / 2 - 0.2, L / 2 + 0.2, 1.2, HC, 0, 0.1, BARRO); });
  });
  // mechinal abierto del brazo izquierdo
  { const P = pl(G(-10.75, 11), G(-5.9, 11)); m.con(MAT.liso, () => P.caja(m, 1.05, 1.35, 9.3, 9.6, 0, 0.012, OSCURO)); }

  // ==================== cubiertas ====================
  const HR = 14.95, E = AL + 0.03, w = VU - 0.02;
  plano([[G(-5.9 - w, 15.6 + w), E], [G(0.2, 15.6 + w), HR], [G(0.2, 0.7), HR], [G(-5.9 - w, 0.7), E]], TEJA_A); plano([[G(0.2, 15.6 + w), HR], [G(6.3 + w, 15.6 + w), E], [G(6.3 + w, 0.7), E], [G(0.2, 0.7), HR]], TEJA_A);
  plano([[G(-6, 0.7), E], [G(-0.6, 0.7), HR], [G(-1, -13.5), HR], [G(-1 - 5.15 - w, -13.5), E]], TEJA_A); plano([[G(-0.6, 0.7), HR], [G(5.6, 0.7), E], [G(-1 + 5.15 + w, -13.5), E], [G(-1, -13.5), HR]], TEJA_A);
  plano([[G(-11.2, 0.75 + 4.9 + w), E], [G(11.1, 0.8 + 4.85 + w), E], [G(11.1, 0.8), HR], [G(-11.2, 0.75), HR]], TEJA_A); plano([[G(-11.2, 0.75 - 4.9 - w), E], [G(11.1, 0.8 - 4.85 - w), E], [G(11.1, 0.8), HR], [G(-11.2, 0.75), HR]], TEJA_A);
  for (const [c, r] of [[C, 4.85], [I, 4.9], [T, 5.15]] as [number[], number][]) { const R = r + w, n = 28; for (let k = 0; k < n; k++) { const f = (i: number) => G(c[0] + Math.cos((i / n) * 6.28319) * R, c[1] + Math.sin((i / n) * 6.28319) * R); plano([[f(k), E], [f(k + 1), E], [G(c[0], c[1]), HR]], TEJA_A); } }

  // ==================== torrecilla de la escalera, en el rincón de la izquierda ====================
  { const c: P2 = [-6.45, 11.75], r = 1.05, h1 = 11.6, n = 14, p = Array.from({ length: n + 1 }, (_, k): P2 => { const a = Math.PI * 1.55 - (k / n) * Math.PI * 1.6; return G(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r); }), z = Math.tan((Math.PI * 1.6) / n / 2);
    for (let k = 0; k < n; k++) { const P = pl(p[k], p[k + 1]); seg.push([...p[k], ...p[k + 1]]); O.comun(P, 2, cuadro(0, P.L, Math.min(suelo(...p[k]), suelo(...p[k + 1])) - Y - 0.2, h1 + 0.02), [], '#c6b699', 0, 0, P.L * k); P.con(m, LADRILLO, () => { P.moldura(m, [[0, h1], [P.L, h1]], [[0, 0], [0.08, 0.02], [0.08, 0.08], [0.16, 0.09], [0.16, 0.16], [0.26, 0.18], [0.26, 0.25], [0, 0.27]], BARRO_C, { esq0: z, esq1: z }); for (const [h, g] of [[3, 0.55], [8.9, 0.5]]) if (k === 8) { for (const q of [-1, 1]) for (let i = 0; i < 6; i++) P.caja(m, P.L / 2 + q * 0.16 - 0.06, P.L / 2 + q * 0.16 + 0.06, h + i * 0.09, h + 0.08 + i * 0.09, 0, 0.012, tono(BARRO, al(i + q), 0.14)); P.caja(m, P.L / 2 - 0.05, P.L / 2 + 0.05, h, h + g - 0.02, 0, 0.004, OSCURO); } }); O.tejas(P, 0, P.L, h1 + 0.28, 0.36, 0.34, TEJA_S, 0.09, 0.8); }
    m.con(MAT.teja, () => { const x = G(...c); for (let k = 0; k < n; k++) { const e = (i: number): V3 => { const a = Math.PI * 1.55 - (i / n) * Math.PI * 1.6, q = G(c[0] + Math.cos(a) * 1.38, c[1] + Math.sin(a) * 1.38); return [q[0], Y + h1 + 0.28, q[1]]; }; m.tri(e(k), e(k + 1), [x[0], Y + h1 + 0.95, x[1]], TEJA_A, ARRIBA); } });
    // pescante de hierro junto a la esquina
    m.con(MAT.metal, () => { const P = pl(p[7], p[8]); tubo(m, [P.en(0, 5.6, 0), P.en(0.1, 5.65, 0.75)], 0.022, HIERRO); tubo(m, [P.en(0, 5.05, 0), P.en(0.1, 5.65, 0.6)], 0.018, HIERRO); }); }

  // ==================== linternas de las capillas y cimborrio ====================
  /** Cuerpo octogonal de ladrillo: pilastras, vanos en arco encalados, celosía, cornisa, chapitel de azulejo y cruz. */
  const linterna = (s: number, t: number, h: number, r: number, alto: number, punta: number) => {
    const o = G(s, t), at = (k: number, R: number): P2 => { const a = Math.PI / 8 + (k / 8) * 6.28319 - Math.PI / 4; return [o[0] + Math.cos(a) * R, o[1] + Math.sin(a) * R]; }, z = Math.tan(Math.PI / 8), f = r / 1.05;
    for (let k = 0; k < 8; k++) {
      const P = new Plano(at(k + 1, r), at(k, r), Y + h, -99), L = P.L, c = L / 2, q = vano(c, L * 0.4, 0.5 * f, alto - 0.95 * f, 12);
      P.con(m, LADRILLO, () => { P.pano(m, cuadro(0, L, -0.8, alto), [q], 0, '#9d7c66', 0.1); for (const [a, b] of [[0, L * 0.17], [L * 0.83, L]]) P.caja(m, a, b, 0.3 * f, alto - 0.75 * f, 0, 0.05 * f, '#a5836c'); P.moldura(m, [[0, 0.3 * f], [L, 0.3 * f]], [[0, 0], [0.07, 0], [0.07, 0.06], [0.03, 0.09], [0, 0.12]], '#a5836c', { esq0: z, esq1: z }); P.moldura(m, [[0, alto - 0.75 * f], [L, alto - 0.75 * f]], [[0, 0], [0.07, 0.01], [0.07, 0.06], [0.11, 0.07], [0.11, 0.13], [0, 0.15]].map(([a, b]): P2 => [a * f, b * f]), '#a5836c', { esq0: z, esq1: z }); });
      m.con(MAT.enfoscado, () => P.fondo(m, q, -0.1, '#e7e6e1'));
      O.rosca(P, c, alto - 0.95 * f - L * 0.2, L * 0.2, 0.07 * f, 0.03, 9, ['#a5836c', '#92705c'], { M: d });
      // celosía de ladrillo sobre cada vano: aspas entre dos listeles
      P.con(d, LADRILLO, () => { const a = c - L * 0.27, b = c + L * 0.27, h0 = alto - 0.57 * f, h1 = alto - 0.14 * f; P.rect(d, a, b, h0, h1, 0.004, '#5c4132'); const n = 4, p = (b - a) / n; for (let i = 0; i < n; i++) for (const g of [1, -1]) tubo(d, [P.en(a + i * p + (g > 0 ? 0 : p), h0, 0.02), P.en(a + i * p + (g > 0 ? p : 0), h1, 0.02)], 0.022 * f, '#c19a7e', 4); });
      cornisa(P, 0, L, alto - 0.1 * f, z, z, 0.46 * f, false, false);
      const yt = alto - 0.1 * f + 0.58 * f; O.tejas(P, -0.36 * f * z, L + 0.36 * f * z, yt, 0.4 * f, 0.5, TEJA_S, 0.08 * f, 0.34 * f);
    }
    const y0 = h + alto + 0.46 * f, R0 = r + 0.34 * f, c: V3 = [o[0], Y, o[1]]; m.con(MAT.teja, () => torno(m, c, [[R0, y0], [r * 0.93, y0 + 0.2 * f]], 8, TEJA_A, Math.PI / 8 - Math.PI / 4, false));
    // chapitel de azulejo: escamas blancas y azules y nervios claros en las aristas
    const F = 8, rad = (i: number) => r * 0.93 * (1 - i / F) ** 0.86 + 0.03, alt = (i: number) => y0 + 0.2 * f + punta * (i / F), en = (k: number, i: number, u: number): V3 => { const a = at(k, rad(i)), b = at(k + 1, rad(i)); return [a[0] + (b[0] - a[0]) * u, Y + alt(i), a[1] + (b[1] - a[1]) * u]; };
    m.con(MAT.baldosa, () => { for (let k = 0; k < 8; k++) for (let i = 0; i < F; i++) for (let j = 0; j < 4; j++) { const a = at(k, 1), b = at(k + 1, 1); m.quad(en(k, i, j / 4), en(k, i, (j + 1) / 4), en(k, i + 1, (j + 1) / 4), en(k, i + 1, j / 4), (i + j) % 2 ? '#d5dadb' : '#6f8fa8', [a[0] + b[0] - 2 * o[0], 0.8, a[1] + b[1] - 2 * o[1]]); } });
    d.con(MAT.enfoscado, () => { for (let k = 0; k < 8; k++) tubo(d, Array.from({ length: F + 1 }, (_, i) => en(k, i, 0)), 0.045 * f, '#dfddd6', 5, 0.025); });
    const y = alt(F) - 0.03; m.con(MAT.barro, () => { torno(m, [o[0], Y + y, o[1]], [[0.09, -0.12], [0.09, 0.04], [0.14, 0.08], [0.05, 0.16], [0.1, 0.28], [0.06, 0.36], [0.02, 0.4]], 10, '#cfcabd'); }); O.cruz([o[0], Y + y + 0.38, o[1]], [Q, 0, -Q], 0.95, 0.5, true, 0.014);
  };
  /** Tambor octogonal encalado sobre la capilla, con su cornisa y sus tejas. */
  const tambor = (s: number, t: number, r: number, h0: number, h1: number, hp: number, c: string, techo: string, k_ = 0.5) => { const o = G(s, t), at = (k: number, R: number): P2 => { const a = Math.PI / 8 + (k / 8) * 6.28319 - Math.PI / 4; return [o[0] + Math.cos(a) * R, o[1] + Math.sin(a) * R]; }, z = Math.tan(Math.PI / 8);
    for (let k = 0; k < 8; k++) { const P = new Plano(at(k + 1, r), at(k, r), Y, -99); O.comun(P, 4, cuadro(0, P.L, h0, h1), [], c); cornisa(P, 0, P.L, h1 - 0.05, z, z, k_, true, k_ > 0.6); }
    const R = r + VU * k_ * 1.06, e = h1 - 0.05 + 1.29 * k_; m.con(techo === CREMA ? MAT.enfoscado : MAT.teja, () => torno(m, [o[0], Y, o[1]], [[R, e], [0.3, hp]], 8, techo, Math.PI / 8 - Math.PI / 4, false)); };
  for (const [s, t] of [[8.4, 8.2], [-8.3, 8.2], [-8.4, -7.2], [8.9, -7.6]]) {
    const q = [[-3.2, -3.5], [3.2, -3.5], [3.2, 3.5], [-3.2, 3.5]].map(([a, b]) => G(s + a * (s > 0 ? 0.98 : 1), t + b)); q.forEach((a, k) => plano([[a, E], [q[(k + 1) % 4], E], [G(s, t), 15.1]], TEJA_A));
    const ult = s > 8.8; tambor(s, t, 2.25, 12.9, 15.3, ult ? 16.6 : 17.3, ult ? '#cdbb98' : '#c9b59a', ult ? CREMA : TEJA_A); if (!ult) linterna(s, t, 16.55, 1.08, 3.35, 1.5);
  }
  tambor(0, 0.7, 4.75, 13, 17.3, 20, BARRO, TEJA_A, 0.85); linterna(0, 0.7, 19.3, 1.4, 3.7, 1.95);

  // ==================== fachada ====================
  const S = pl(G(-5.9, 15.6), G(6.3, 15.6)), W = S.L, c = 6.24, PIE = -0.75;
  { const PU = vano(c, 2.7, 0, 4.7, 24), oc = [-1, 1].map((e) => arco(c + e * 1.91, 11, 0.34, 0, 6.28319 * (23 / 24), 23)), roto = cuadro(0.52, 0.92, 6.92, 7.08);
    O.paño(S, SILLAR, cuadro(0, W, PIE, HC + 0.03), [PU, ...oc, roto], PIEDRA, [0.2, 0.3, 0.3, 0.3]); m.con(MAT.liso, () => S.fondo(m, roto, -0.3, '#4b3a2e'));
    O.sillares(S, 0, W, 1.6, HC, 0.17, CLARO, (s, h) => (Math.abs(s - c) < 3.7 && h < 7.2) || (Math.abs(s - c) < 1.35 && h < 11.4) || [-1, 1].some((e) => Math.hypot(s - c - e * 1.91, h - 11) < 0.62) || Math.abs(s - 0.72) + Math.abs(h - 7) < 0.6, 4);
    // zócalo con el canto redondeado
    for (const [a, b] of [[-0.05, c - 3.5], [c + 3.5, W + 0.05]]) { S.con(m, SILLAR, () => S.pano(m, cuadro(a, b, PIE, 1.42), [], 0.05, PIEDRA)); S.con(m, LABRADA, () => S.moldura(m, [[a, 1.42], [b, 1.42]], [[0.05, -0.02], [0.08, 0], [0.08, 0.05], [0.04, 0.1], [0, 0.12]], LISTA, { tapas: true })); }
    oc.forEach((q, i) => { const o = c + (i ? 1 : -1) * 1.91; S.con(m, LABRADA, () => S.moldura(m, arco(o, 11, 0.34, 6.28319 * (31 / 32), 0, 31), [[-0.12, 0], [0.02, 0], [0.05, 0.025], [0.05, 0.055], [0.02, 0.07], [0.02, 0.1], [0.07, 0.12], [0.07, 0.15], [0, 0.17]], LISTA, { cerrado: true, suave: true })); m.con(MAT.enfoscado, () => S.fondo(m, q, -0.28, CAL)); }); }

  // ---------- hastial de ladrillo sobre la cornisa ----------
  { const a = -0.15, b = W + 0.15, ap = 6.1, y0 = HC + 1.42, y1 = 14.62, ve = [-1, 1].map((e) => vano(ap + e * 0.68, 0.42, 13.42, 13.98, 12)); const at = (s: number) => y1 - ((y1 - y0) * Math.abs(s - ap)) / (ap - a);
    O.paño(S, LADRILLO, [[a, HC + 1.1], [b, HC + 1.1], [b, y0], [ap, y1], [a, y0]], ve, BARRO, 0.3, 0.02); m.con(MAT.liso, () => ve.forEach((q) => S.fondo(m, q, -0.28, '#cfcac0')));
    for (const e of [-1, 1]) { O.rosca(S, ap + e * 0.68, 13.77, 0.21, 0.15, 0.05, 15, [BARRO_C, BARRO, '#835f4d'], { base: 0.02 }); O.reja(S, ap + e * 0.68 - 0.15, ap + e * 0.68 + 0.15, 13.42, 13.9, -0.08, 0.1, [13.6, 13.74], '#4a3a2d', 0.014); }
    m.con(MAT.enfoscado, () => S.fondo(m, [[5.72, 14.38], [5.85, 14.16], [6.02, 14.02], [6.14, 14.05], [6.2, 14.2], [6.38, 14.36], [6.2, 14.44], [5.95, 14.46]], 0.035, '#d9cba9'));
    S.con(m, APLANTILLADO, () => S.moldura(m, [[a, y0], [ap, y1], [b, y0]], [[0.02, -0.16], [0.1, -0.16], [0.1, -0.1], [0.14, -0.08], [0.2, 0], [0.3, 0.05], [0.34, 0.06], [0.34, 0.13], [0, 0.16]], BARRO_C, { tapas: true }));
    O.tejas(S, a - 0.4, ap, (s) => at(s) + 0.17, 0.42, 0.04, TEJA_S, 0.1); O.tejas(S, ap, b + 0.4, (s) => at(s) + 0.17, 0.42, 0.04, TEJA_S, 0.1);
    m.con(MAT.teja, () => m.quad(S.en(-VU, HC + 1.3, VU - 0.03), S.en(W + VU, HC + 1.3, VU - 0.03), S.en(W, HC + 1.5, 0), S.en(0, HC + 1.5, 0), TEJA_A, ARRIBA)); }

  // ==================== portada ====================
  const labra = (f: () => void, M: Malla = m) => S.con(M, LABRADA, f);
  const CO = 1.91, colu = (e: number, w_: number, v: number): P2[] => { const s = c + e; return [[s - w_, 0], [s - w_, v], [s + w_, v], [s + w_, 0]]; };
  // paño de la puerta: jambas, impostas, arquivolta y enjutas con roleos
  { const r = 1.25, IM = 3.35, PU = vano(c, 2 * r, 0, IM + r, 28); labra(() => { S.pano(m, cuadro(c - 1.72, c + 1.72, -0.3, 5.35), [PU], 0.1, PORTADA, 0.36); for (const e of [-1, 1]) m.quad(S.en(c + e * 1.72, -0.3, 0), S.en(c + e * 1.72, -0.3, 0.1), S.en(c + e * 1.72, 5.35, 0.1), S.en(c + e * 1.72, 5.35, 0), PORTADA, S.dir(e, 0, 0));
      for (const e of [-1, 1]) { const a = c + e * r, b = c + e * 1.66, s0 = Math.min(a, b), s1 = Math.max(a, b); S.caja(m, s0, s1, 0.02, IM - 0.12, 0.1, 0.13, PORTADA, 0.01); S.imposta(m, e > 0 ? [[a - 0.02, 0.04], [a - 0.02, 0.12], [1.7 + c, 0.12], [1.7 + c, 0]] : [[c - 1.7, 0], [c - 1.7, 0.12], [a + 0.02, 0.12], [a + 0.02, 0.04]], [[0, 0], [0.02, 0.01], [0.05, 0.05], [0.05, 0.08], [0.08, 0.09], [0.08, 0.13], [0, 0.14]], IM - 0.13, LISTA); }
      S.moldura(m, arco(c, IM, r, Math.PI, 0, 36), [[0.1, 0], [0.12, 0.0], [0.13, 0.03], [0.13, 0.13], [0.15, 0.14], [0.15, 0.25], [0.17, 0.27], [0.19, 0.31], [0.19, 0.37], [0.14, 0.4], [0.1, 0.41]], PORTADA, { suave: true, tapas: true }); });
    // roleos vegetales: tallos en espiral con hojas y botón
    const rel = '#c4a789', enj = (e: number) => { const T = (a: number, h: number, v: number) => S.en(c + e * a, h, v); labra(() => {
      S.fondo(d, [[0.2, 5.28], [1.62, 5.28], [1.62, IM + 0.35], ...arco(0, IM, 1.7, 0.2, 1.45, 10)].map(([a, h]): P2 => [c + e * a, h]), 0.104, '#8a6b55');
      for (const [a, h, R, g, vu] of [[1.33, 4.72, 0.25, 1.2, 1.5], [0.98, 5.03, 0.2, 3.6, -1.5], [0.62, 5.13, 0.13, 0.4, 1.4], [1.5, 4.28, 0.12, 2.2, -1.3], [1.47, 5.12, 0.13, 5, 1.3]]) { tubo(d, voluta(a, h, 0.03, R, g, vu, 26).map(([p, q]) => T(p, q, 0.115)), 0.02, rel, 6, 0.028); esfera(d, T(a, h, 0.12), 0.04, rel, 9);
        for (let k = 0; k < 9; k++) { const q = g + (k / 9) * 6.28319, l = R * (0.5 + 0.12 * al(k)), A = T(a + Math.cos(q) * R * 0.95, h + Math.sin(q) * R * 0.95, 0.105), B = T(a + Math.cos(q + 0.5) * (R + l * 0.75), h + Math.sin(q + 0.5) * (R + l * 0.75), 0.108), D = T(a + Math.cos(q + 0.32) * (R + l * 0.3), h + Math.sin(q + 0.32) * (R + l * 0.3), 0.15), F = T(a + Math.cos(q + 0.55) * R * 0.98, h + Math.sin(q + 0.55) * R * 0.98, 0.105); d.tri(A, D, B, rel, S.dir(-0.4, 0.5, 1)); d.tri(D, F, B, rel, S.dir(0.4, -0.5, 1)); } } }, d); }; enj(-1); enj(1);
    // puerta: dos hojas de tablones grises, postigo a la izquierda y corte a la misma altura en la derecha
    const v = -0.2, cab = (s: number) => (Math.abs(s - c) > r - 0.02 ? IM : IM + Math.sqrt(r * r - (s - c) ** 2)) - 0.01, tabla = ['#7d6d5b', '#85745f', '#766655'], ju = c - 0.06;
    m.con(MAT.liso, () => S.fondo(m, vano(c, 2 * r + 0.02, -0.02, IM + r, 20), v - 0.03, '#17110d'));
    O.hojaTablas(S, c - r + 0.02, c - 0.28, 0.1, () => 1.93, v, 5, tabla); O.hojaTablas(S, c - r + 0.01, ju - 0.01, 1.97, cab, v, 6, tabla); O.hojaTablas(S, c - 0.23, ju - 0.01, 0.1, () => 1.96, v + 0.01, 1, tabla); O.hojaTablas(S, ju + 0.01, c + r - 0.01, 0.1, () => 1.94, v, 7, tabla); O.hojaTablas(S, ju + 0.01, c + r - 0.01, 1.965, cab, v, 7, tabla);
    m.con(MAT.madera, () => { S.caja(m, c - r, c + r, 0, 0.09, v - 0.03, v + 0.05, '#4e2f22', 0.008); S.caja(m, ju - 0.045, ju + 0.045, 0.1, IM + r - 0.03, v, v + 0.028, '#6d5d4c', 0.008); }); m.con(MAT.metal, () => { S.caja(m, c + 0.38, c + 0.54, 1.02, 1.22, v, v + 0.014, '#4a4542', 0.004); });
    d.con(MAT.metal, () => { tubo(d, arco(c - 0.36, 1.15, 0.035, 0, 6.2, 10).map(([a, h]) => S.en(a, h, v + 0.03)), 0.006, HIERRO, 5); for (const h of [0.2, 0.73, 1.3, 1.84, 2.06, 2.63, 3.26, 3.87]) for (let k = 0; k < 12; k++) { const s = c - r + 0.09 + (k * (2 * r - 0.18)) / 11; if (Math.abs(s - ju) > 0.07 && h < cab(s) - 0.06) O.clavo(S, s, h, v + 0.006); } for (let h = 0.36; h < 4.4; h += 0.19) for (const s of [c - r + 0.07, c - 0.35, ju - 0.1, ju + 0.1, c + r - 0.07]) if (h < cab(s) - 0.06 && !(s === c - 0.35 && h > 1.9)) O.clavo(S, s, h, v + 0.012); }); }
  // pedestales, columnas, medias columnas de los extremos
  const PED: P2[] = [[0.13, 0], [0.14, 0.2], [0.13, 0.4], [0.08, 0.46], [0.06, 0.52], [0.0, 0.55], [0, 1.28], [0.03, 1.29], [0.05, 1.34], [0.1, 1.4], [0.12, 1.41], [0.12, 1.5], [0.04, 1.58], [0, 1.6]];
  const basa: P2[] = [[0.35, 0], [0.38, 0.03], [0.38, 0.08], [0.35, 0.11], [0.31, 0.12], [0.3, 0.16], [0.335, 0.18], [0.335, 0.22], [0.3, 0.25], [0.285, 0.27]], capitel: P2[] = [[0.245, -0.12], [0.275, -0.1], [0.275, -0.06], [0.245, -0.05], [0.245, 0.02], [0.27, 0.03], [0.3, 0.08], [0.34, 0.11]];
  for (const e of [-1, 1]) {
    labra(() => { S.imposta(m, colu(e * CO, 0.44, 0.86), [[0.13, -0.5], ...PED], 0, PORTADA); const o = S.en(c + e * CO, 1.6, 0.5); S.caja(m, c + e * CO - 0.4, c + e * CO + 0.4, 1.6, 1.68, 0.05, 0.9, LISTA, 0.012);
      torno(m, [o[0], o[1] + 0.08, o[2]], [...basa, [0.285, 0.5], [0.285, 1.2], [0.275, 2.1], [0.25, 3.27]], 28, PORTADA); torno(m, [o[0], Y + 5.07, o[2]], capitel, 28, LISTA); S.caja(m, c + e * CO - 0.36, c + e * CO + 0.36, 5.18, 5.26, 0, 0.86, LISTA, 0.01);
      // retropilastra detrás de la columna y media columna del extremo
      S.caja(m, c + e * CO - 0.36, c + e * CO + 0.36, 0, 5.26, 0, 0.14, PORTADA, 0.015); const x = c + e * 3.12; S.imposta(m, [[x - 0.26, 0], [x - 0.26, 0.26], [x + 0.26, 0.26], [x + 0.26, 0]], [[0.08, -0.5], [0.08, 0.35], [0.04, 0.42], [0, 0.45], [0, 1.24], [0.06, 1.32], [0.06, 1.4], [0, 1.46]], 0, PORTADA);
      const q = S.en(x, 1.46, 0.1); torno(m, q, [[0.22, 0], [0.24, 0.03], [0.24, 0.07], [0.19, 0.1], [0.2, 0.15], [0.17, 0.18], [0.17, 1.5], [0.155, 3.6], [0.175, 3.62], [0.175, 3.66], [0.155, 3.68], [0.2, 3.76], [0.22, 3.8]], 20, PORTADA); S.caja(m, x - 0.25, x + 0.25, 5.24, 5.3, 0, 0.32, LISTA, 0.008); S.caja(m, x - 0.36, x + 0.36, 1.46, 5.26, 0, 0.05, PORTADA, 0.01); });
    const q = [S.en(c + e * CO - 0.5, 0, 0), S.en(c + e * CO - 0.5, 0, 0.98), S.en(c + e * CO + 0.5, 0, 0.98), S.en(c + e * CO + 0.5, 0, 0)]; for (let k = 0; k < 3; k++) seg.push([q[k][0], q[k][2], q[k + 1][0], q[k + 1][2]]);
  }
  // entablamento quebrado y ático
  const EN: P2[] = [[0, 0], [0, 0.1], [0.025, 0.11], [0.025, 0.2], [0.05, 0.215], [0.09, 0.26], [0.09, 0.3], [0, 0.325], [0, 0.6], [0.03, 0.61], [0.05, 0.66], [0.05, 0.7], [0.12, 0.78], [0.14, 0.79], [0.14, 0.84], [0.2, 0.85], [0.2, 0.92], [0.23, 0.96], [0.23, 1], [0, 1.05]], ATI: P2[] = [[0.03, 0], [0.03, 0.06], [0, 0.1], [0, 0.42], [0.03, 0.44], [0.05, 0.5], [0.12, 0.55], [0.12, 0.63], [0, 0.68]];
  const quiebra = (a: number, b: number, v: number, w_: number, vc: number): P2[] => [[c - b, 0], [c - b, v], [c - a, v], [c - a, 0.06], [c - CO - w_, 0.06], [c - CO - w_, vc], [c - CO + w_, vc], [c - CO + w_, 0.2], [c + CO - w_, 0.2], [c + CO - w_, vc], [c + CO + w_, vc], [c + CO + w_, 0.06], [c + a, 0.06], [c + a, v], [c + b, v], [c + b, 0]];
  labra(() => { S.imposta(m, quiebra(2.86, 3.4, 0.3, 0.36, 0.86), EN, 5.27, PORTADA); S.imposta(m, [[c - CO - 0.36, 0], [c - CO - 0.36, 0.72], [c - CO + 0.36, 0.72], [c - CO + 0.36, 0.14], [c + CO - 0.36, 0.14], [c + CO - 0.36, 0.72], [c + CO + 0.36, 0.72], [c + CO + 0.36, 0]], ATI, 6.32, PORTADA); });
  // remates de los extremos: dado, pirámide, copa gallonada y bola
  for (const e of [-1, 1]) labra(() => { const x = c + e * 3.12, o = S.en(x, 6.32, 0.3), g = Math.atan2(S.u[2], S.u[0]) + Math.PI / 4; S.imposta(m, [[x - 0.22, 0], [x - 0.22, 0.44], [x + 0.22, 0.44], [x + 0.22, 0]], [[0.04, 0], [0.04, 0.08], [0, 0.12], [0, 0.46], [0.08, 0.54], [0.08, 0.62], [0, 0.66], [0, 0.88], [0.1, 0.98], [0.1, 1.06], [0, 1.08]], 6.32, PORTADA);
    torno(m, [o[0], o[1] + 1.08, o[2]], [[0.42, 0], [0.24, 0.1], [0.12, 0.26], [0.07, 0.42]], 4, PORTADA, g, false); torno(m, [o[0], o[1] + 1.48, o[2]], [[0.07, 0], [0.06, 0.1], [0.1, 0.13], [0.17, 0.22], [0.18, 0.3], [0.1, 0.33], [0.05, 0.36], [0.05, 0.42]], 16, PORTADA); esfera(m, [o[0], o[1] + 2.03, o[2]], 0.135, PORTADA, 14); for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.28319; tubo(d, [[0.1, 0.13], [0.165, 0.2], [0.18, 0.27], [0.12, 0.325]].map(([r, y]): V3 => [o[0] + Math.cos(a) * r, o[1] + 1.48 + y, o[2] + Math.sin(a) * r]), 0.022, PORTADA, 5); } });

  // ---------- segundo cuerpo: hornacina con venera ----------
  { const h0 = 7, R = 0.49, hi = 8.72, nic = vano(c, 2 * R, h0 + 0.08, hi + R, 24), D = 0.42; labra(() => {
      S.pano(m, cuadro(c - 1.02, c + 1.02, h0, 9.65), [nic], 0.14, PORTADA); for (const e of [-1, 1]) m.quad(S.en(c + e * 1.02, h0, 0), S.en(c + e * 1.02, h0, 0.14), S.en(c + e * 1.02, 9.65, 0.14), S.en(c + e * 1.02, 9.65, 0), PORTADA, S.dir(e, 0, 0));
      // caja curva de la hornacina
      const n = 16, p = (k: number, h: number): V3 => { const a = (k / n) * Math.PI; return S.en(c - Math.cos(a) * R, h, 0.14 - Math.sin(a) * D); }, nn = (k: number): V3 => { const a = (k / n) * Math.PI; return S.dir(Math.cos(a), 0, Math.sin(a)); };
      for (let k = 0; k < n; k++) { m.triS(p(k, h0 + 0.08), p(k + 1, h0 + 0.08), p(k + 1, hi - 0.24), nn(k), nn(k + 1), nn(k + 1), '#98795f'); m.triS(p(k, h0 + 0.08), p(k + 1, hi - 0.24), p(k, hi - 0.24), nn(k), nn(k + 1), nn(k), '#98795f'); m.tri(p(k, h0 + 0.08), p(k + 1, h0 + 0.08), S.en(c, h0 + 0.08, 0.14), LISTA, ARRIBA); }
      // venera: gallones que salen de la charnela, abajo y al fondo
      const gal = 13, U = gal * 6, V = 9, H0 = hi - 0.24, sup = (i: number, j: number): V3 => { const a = Math.PI * 1.12 - (i / U) * Math.PI * 1.24, t = j / V, bx = Math.max(-R, Math.min(R, Math.cos(a) * R)), by = hi + Math.max(-0.1, Math.sin(a) * R), on = Math.sin((i / U) * gal * Math.PI) ** 2, z = 0.14 - D * Math.sqrt(Math.max(0, 1 - t ** 2.2)) * 0.95 + 0.055 * on * t * (1.2 - 0.6 * t); return S.en(c + bx * t, H0 + (by - H0) * t, z); };
      for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) m.quad(sup(i, j), sup(i + 1, j), sup(i + 1, j + 1), sup(i, j + 1), i % 6 === 0 || i % 6 === 5 ? '#8f705a' : PORTADA, S.n);
      S.imposta(m, Array.from({ length: 13 }, (_, k): P2 => { const a = (k / 12) * Math.PI; return [c - Math.cos(a) * (R - 0.01), 0.14 - Math.sin(a) * (D - 0.02)]; }).map(([s, v]): P2 => [s, Math.max(-0.4, v)]), [[0, 0]], H0, LISTA, false);
      esfera(m, S.en(c, H0 - 0.02, -0.12), 0.055, LISTA, 10); tubo(m, Array.from({ length: 17 }, (_, k) => { const a = (k / 16) * Math.PI; return S.en(c - Math.cos(a) * R, H0, 0.14 - Math.sin(a) * D * 0.96); }), 0.022, LISTA, 6);
      S.moldura(m, [[c - R, hi - 0.24], ...arco(c, hi, R, Math.PI, 0, 28), [c + R, hi - 0.24]], [[0.14, 0], [0.17, 0], [0.18, 0.02], [0.18, 0.05], [0.2, 0.06], [0.21, 0.09], [0.2, 0.12], [0.14, 0.13]], PORTADA, { suave: true, tapas: true });
      for (const e of [-1, 1]) S.caja(m, Math.min(c + e * R, c + e * (R + 0.15)), Math.max(c + e * R, c + e * (R + 0.15)), hi - 0.3, hi - 0.23, 0.14, 0.22, LISTA, 0.01);
      S.imposta(m, [[c - R - 0.1, 0.1], [c - R - 0.1, 0.2], [c + R + 0.1, 0.2], [c + R + 0.1, 0.1]], [[0, 0], [0.05, 0.02], [0.05, 0.08], [0, 0.09]], h0, LISTA);
      // columnillas adosadas sobre su retropilastra
      for (const e of [-1, 1]) { const x = c + e * 0.81, o = S.en(x, h0, 0.24); S.caja(m, x - 0.17, x + 0.17, h0, 9.3, 0.14, 0.18, PORTADA, 0.01); S.caja(m, x - 0.18, x + 0.18, h0, h0 + 0.1, 0.1, 0.4, LISTA, 0.01); torno(m, [o[0], o[1] + 0.1, o[2]], [[0.16, 0], [0.17, 0.03], [0.15, 0.07], [0.125, 0.1], [0.125, 0.9], [0.11, 2.02], [0.13, 2.04], [0.13, 2.08], [0.11, 2.1], [0.11, 2.16], [0.15, 2.24], [0.17, 2.26]], 18, PORTADA); S.caja(m, x - 0.19, x + 0.19, 9.36, 9.43, 0.1, 0.42, LISTA, 0.01); }
      const w_ = 0.2, vc = 0.42, x = 0.81, cam: P2[] = [[c - x - w_, 0], [c - x - w_, vc], [c - x + w_, vc], [c - x + w_, 0.22], [c + x - w_, 0.22], [c + x - w_, vc], [c + x + w_, vc], [c + x + w_, 0]];
      S.imposta(m, cam, [[0, 0], [0, 0.06], [0.02, 0.07], [0.05, 0.12], [0.05, 0.16], [0, 0.18], [0, 0.42], [0.03, 0.44], [0.06, 0.5], [0.1, 0.54], [0.1, 0.59], [0.15, 0.6], [0.15, 0.67], [0, 0.71]], 9.43, PORTADA);
      // frontón partido, dado central y tres bolas
      const hb = 10.13, hp = 10.66; S.fondo(m, [[c - 1.05, hb], [c + 1.05, hb], [c + 0.2, hp - 0.08], [c - 0.2, hp - 0.08]], 0.2, PORTADA);
      for (const e of [-1, 1]) { const l: P2[] = e < 0 ? [[c - 1.16, hb + 0.02], [c - 0.2, hp]] : [[c + 0.2, hp], [c + 1.16, hb + 0.02]]; S.moldura(m, l, [[0.05, -0.05], [0.36, -0.05], [0.37, 0], [0.42, 0.03], [0.42, 0.07], [0.5, 0.09], [0.5, 0.15], [0.02, 0.17]], PORTADA, { tapas: true }); }
      S.imposta(m, [[c - 0.11, 0], [c - 0.11, 0.34], [c + 0.11, 0.34], [c + 0.11, 0]], [[0.05, 0], [0.02, 0.1], [0, 0.2], [0, 0.42], [0.06, 0.5], [0.06, 0.56], [0, 0.58]], hb, PORTADA); const bola = (s: number, h: number, r: number) => { const o = S.en(s, h, 0.2); torno(m, o, [[r * 0.55, 0], [r * 0.6, 0.03], [r * 0.3, 0.07], [r * 0.3, 0.1]], 12, PORTADA); esfera(m, [o[0], o[1] + 0.09 + r, o[2]], r, PORTADA, 14); }; bola(c, hb + 0.58, 0.135);
      for (const e of [-1, 1]) { S.imposta(m, [[c + e * 0.86 - 0.1, 0], [c + e * 0.86 - 0.1, 0.3], [c + e * 0.86 + 0.1, 0.3], [c + e * 0.86 + 0.1, 0]], [[0, 0], [0, 0.34], [0.03, 0.36], [0.03, 0.42], [0, 0.43]], hb + 0.1, PORTADA); bola(c + e * 0.86, hb + 0.53, 0.105); } }); }

  // ==================== al pie: gradas, andén, placas y atril ====================
  { const pie = (s: number, v: number) => { const q = S.en(s, 0, v); return suelo(q[0], q[2]) + 0.1 - Y; };
    m.con(MAT.hormigon, () => { S.caja(m, c - 1.45, c + 1.45, -0.5, -0.005, 0, 1.15, '#a9a196', 0.02); S.caja(m, c - 1.9, c + 1.9, -0.6, -0.16, 0, 1.55, '#a39b90', 0.02); S.caja(m, -0.1, W + 0.1, -0.7, -0.27, 0, 2.3, '#9c9388', 0.02); });
    O.comun(new Plano(((q) => [q[0], q[2]] as P2)(S.en(-0.1, 0, 2.31)), ((q) => [q[0], q[2]] as P2)(S.en(W + 0.1, 0, 2.31)), Y, S.cota), 2, cuadro(0, W + 0.2, Math.min(pie(0, 2.4), pie(W, 2.4)) - 0.25, -0.29), [], '#b3a58d');
    m.con(MAT.plastico, () => { S.caja(m, 2.36, 2.68, 1.94, 2.26, 0, 0.014, '#dfe4e6', 0.004); S.caja(m, 1.38, 1.56, 2.4, 2.56, 0, 0.012, '#d9d4c8', 0.004); }); d.con(MAT.plastico, () => { for (const [h, w_] of [[2.17, 0.06], [2.1, 0.1], [2.03, 0.12]]) S.rect(d, 2.52 - w_, 2.52 + w_, h, h + 0.025, 0.016, '#3f6fa0'); });
    // atril informativo de dos postes con cabecera curva
    const h = pie(1.8, 1.7) + 0.02, V = 1.7, a = 1.35, b = 2.3, cab = Array.from({ length: 9 }, (_, k): P2 => { const f = k / 8; return [a + (b - a) * f, h + 1.78 + 0.13 * Math.sin(f * Math.PI)]; });
    m.con(MAT.metal, () => { for (const s of [a, b - 0.07]) S.caja(m, s, s + 0.07, h - 0.45, h + 1.8, V - 0.035, V + 0.035, '#e9ecee', 0.006); for (const [v, g] of [[V + 0.03, 1], [V - 0.03, -1]]) { const P: P2[] = [[a, h + 0.62], [b, h + 0.62], ...[...cab].reverse()]; for (let k = 1; k + 1 < P.length; k++) m.tri(S.en(...P[0], v), S.en(...P[k], v), S.en(...P[k + 1], v), '#e9ecee', S.dir(0, 0, g)); } });
    m.con(MAT.plastico, () => { S.rect(m, a + 0.09, b - 0.09, h + 0.7, h + 1.72, V + 0.034, '#6f5a76'); S.rect(m, a + 0.32, b - 0.14, h + 0.95, h + 1.35, V + 0.037, '#cfe0e2'); S.rect(m, a + 0.09, b - 0.09, h + 0.7, h + 0.85, V + 0.037, '#3e3a52'); }); d.con(MAT.plastico, () => { for (let k = 0; k < 4; k++) S.rect(d, a + 0.14, a + 0.14 + 0.5 * (0.6 + 0.4 * al(k)), h + 1.42 + k * 0.06, h + 1.44 + k * 0.06, V + 0.037, '#d8d0dc'); });
    const p = S.en(a, 0, V), q = S.en(b, 0, V); seg.push([p[0], p[2], q[0], q[2]]); }
  return seg;
}
