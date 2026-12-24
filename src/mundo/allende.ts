/** Ermita de Santa María de Allende: pórtico de teja vieja sobre cuatro columnas ochavadas, puerta de dovelas, espadaña de sillería con remate a dos aguas, presbiterio más bajo y ábside revocado.
 *  Medidas: foto del Catastro de 2015 (4254204XL7545C) con la cámara resuelta sobre la planta del Catastro (error de 1 a 5 cm en el pórtico y de unos 30 cm en la espadaña, que sale casi de canto); láser del IGN (3, 6 y 9 m) y ficha oficial.
 *  Cara de poniente (ancho, vanos, ventanuco, remate) y revoco de la cara norte: Street View, enero de 2025.
 *  ESTIMADO: parte de la cara norte que no se ve y altura de la cumbrera del presbiterio (en la foto queda tapada por su propio alero). */
import { MAT, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';
import { al, arco, ARRIBA, cuadro, LABRADA, obra, type P2, Plano, SILLAR, tono, torno, tubo, vano } from './obra';

const OCRE = '#987552', PARDO = '#887a68', PARDOS = ['#a08c72', '#77695a', '#a8967c'], CLARA = '#a99c87', DOVELA = '#928068', TEJAS = ['#a5795c', '#b48f6c', '#8a5a4c', '#b9a27c', '#94705c', '#7c4f48', '#a99874'], VIGA = '#6d4a36', TEJA_A = '#957663';
const Y = 9.52, A: P2 = [-208.9, -89.1], U: P2 = [0.871, -0.49], V: P2 = [0.49, 0.871];
/** s a lo largo del pórtico, desde los pies; t hacia la plaza (0 en la línea de columnas). */
const F = (s: number, t: number): P2 => [A[0] + U[0] * s + V[0] * t, A[1] + U[1] * s + V[1] * t];

export function mallaAllende(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], O = obra(m, d), en3 = (s: number, h: number, t: number): V3 => { const p = F(s, t); return [p[0], Y + h, p[1]]; };
  const pl = (a: P2, b: P2) => new Plano(F(...a), F(...b), Y, suelo(...F((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) + 0.1), pie = (a: P2, b: P2) => Math.min(suelo(...F(...a)), suelo(...F(...b))) - Y - 0.25, choca = (...q: P2[]) => { for (let k = 0; k + 1 < q.length; k++) seg.push([...F(...q[k]), ...F(...q[k + 1])]); };
  // un solo faldón desde el alero del pórtico hasta la cumbrera
  const T0 = 0.42, TC = -6.1, TN = -9.75, H0 = 3.2, HC = 6.15, hf = (t: number) => (t > TC ? H0 + ((HC - H0) * (T0 - t)) / (T0 - TC) : HC - ((HC - 4.5) * (TC - t)) / (TC - TN)), TS = -2.6, S0 = 9.45, S1 = 13, PO = -0.57;

  // ==================== muros ====================
  const S = pl([0, TS], [S1, TS]), PC = 4.7; O.comun(S, 3, cuadro(0.95, 9.2, pie([1, TS], [9, TS]), hf(TS) - 0.04), [vano(PC, 2.2, -0.06, 2.5, 24)], OCRE, 0.3);
  // presbiterio: más estrecho y con el tejado más bajo que la nave
  const TP = -8.6, TQ = -5.75, HQ = 5.35, HE = 4.5;
  { const E = pl([9.2, -2.95], [S1, -2.95]); O.comun(E, 3, cuadro(0, E.L, pie([9.2, -3], [S1, -3]), HE), [], OCRE); const c = pl([9.2, TS], [9.2, -2.95]); O.comun(c, 3, cuadro(0, c.L, pie([9.2, TS], [9.2, -3]), 4.6), [], OCRE); choca([0.95, TS], [9.2, TS], [9.2, -2.95], [S1, -2.95]);
    const N = pl([S1, TP], [9.2, TP]); O.comun(N, 3, cuadro(0, N.L, pie([S1, TP], [9.2, TP]), HE), [], OCRE); choca([S1, TP], [9.2, TP], [9.2, -9.4]); { const g = pl([9.2, TP], [9.2, -9.4]); O.comun(g, 3, cuadro(0, g.L, pie([9.2, TP], [9.2, -9.4]), 4.6), [], OCRE); }
    const al_ = (P: Plano, a: number, h: number) => { m.con(MAT.barro, () => P.moldura(m, [[a, h - 0.08], [P.L, h - 0.08]], [[0, 0], [0.1, 0.01], [0.1, 0.06], [0.22, 0.07], [0.22, 0.12], [0.3, 0.13], [0.3, 0.25], [0, 0.3]], '#8f6b52', { tapas: true })); O.tejas(P, a, P.L, h + 0.04, 0.34, 0.2, TEJAS, 0.105); }; al_(E, 0.25, HE); al_(N, 0, HE);
    // hastial de la nave, que asoma sobre el tejado del presbiterio, y testero del presbiterio sobre el ábside
    const g = pl([S0 - 0.1, TS - 0.3], [S0 - 0.1, -9.4]); O.comun(g, 3, [[0, 4.3], [g.L, 4.3], [g.L, hf(-9.4) - 0.05], [TS - 0.3 - TC, HC - 0.05], [0, hf(TS - 0.3) - 0.05]], [], OCRE); const t = pl([S1, -2.95], [S1, TP]); O.comun(t, 3, [[0, 3.9], [t.L, 3.9], [t.L, HE], [-2.95 - TQ, HQ - 0.04], [0, HE]], [], OCRE); }
  { const n = pl([9.2, -9.4], [0.9, -9.4]); O.comun(n, 3, cuadro(0, n.L, pie([9.2, -9.4], [PO, -9.4]), 4.6), [], OCRE); choca([9.2, -9.4], [PO, -9.4]); m.con(MAT.barro, () => n.moldura(m, [[0, 4.42], [n.L, 4.42]], [[0, 0], [0.1, 0.01], [0.1, 0.06], [0.28, 0.07], [0.28, 0.1], [0, 0.26]], '#8f6b52', { tapas: true })); }
  // ábside revocado con los testigos blancos de las grietas
  { const n = 18, cx = 13, cz = -5.77, R = 2.82, p = Array.from({ length: n + 1 }, (_, k): P2 => { const a = Math.PI / 2 - (Math.PI * k) / n; return [cx + Math.cos(a) * R, cz + Math.sin(a) * R]; }), z = Math.tan(Math.PI / n / 2), ha = 4.24; let l = 0;
    for (let k = 0; k < n; k++) { const P = pl(p[k], p[k + 1]); O.comun(P, 3, cuadro(0, P.L, pie(p[k], p[k + 1]), ha + 0.02), [], OCRE, 0, 0, l); l += P.L; choca(p[k], p[k + 1]); m.con(MAT.barro, () => P.moldura(m, [[0, ha], [P.L, ha]], [[0, 0], [0.09, 0.01], [0.09, 0.06], [0.2, 0.07], [0.2, 0.12], [0, 0.13]], '#8f6b52', { esq0: z, esq1: z })); O.tejas(P, -0.03, P.L + 0.03, ha + 0.12, 0.34, 0.33, TEJAS, 0.088);
      if (k < 9) d.con(MAT.enfoscado, () => { for (let i = 0; i < 2; i++) { const r = al(k * 3.7 + i * 9.1); if (r < 0.4) continue; const s = P.L * (0.25 + 0.5 * r), h = 0.9 + 2.5 * al(k * 5.1 + i * 3.3), w = 0.055, g = 0.03; P.fondo(d, [[s - w, h - g], [s, h - 0.008], [s + w, h - g], [s + w, h + g], [s, h + 0.008], [s - w, h + g]], 0.006, '#ddd6c8'); } }); }
    m.con(MAT.teja, () => { for (let k = 0; k < n; k++) { const f = (i: number) => { const a = Math.PI / 2 - (Math.PI * i) / n; return en3(cx + Math.cos(a) * (R + 0.34), ha + 0.12, cz + Math.sin(a) * (R + 0.34)); }; m.tri(f(k), f(k + 1), en3(S1 - 0.02, 5.25, cz), TEJA_A, ARRIBA); } }); }

  // ==================== esquina de sillar y revoco desconchado ====================
  { const P = pl([PO, TS], [1, TS]), y = (q: number) => q - PO; O.paño(P, SILLAR, cuadro(0, P.L, pie([PO, TS], [1, TS]), 4.5), [], PARDO); O.sillares(P, 0, P.L, 0.2, 4.4, 0.3, PARDOS);
    m.con(MAT.enfoscado, () => { const b: P2[] = [[1, 0.02], [0.55, 0.05], [0.47, 0.35], [0.6, 0.62], [0.52, 0.95], [0.64, 1.3], [0.57, 1.6], [0.72, 1.95], [0.66, 2.35], [0.78, 2.8], [0.74, 3.3], [0.82, 4.3], [1, 4.3]]; P.fondo(m, b.map(([a, h]): P2 => [y(a), h]), 0.012, OCRE); }); }
  { const P = pl([9.2 - 0.42, TS], [9.2, TS]); P.con(m, LABRADA, () => { let h = 0; for (let k = 0; h < 4.3; k++) { const g = 0.3 + 0.16 * al(k * 3), w = 0.24 + 0.18 * (k % 2); P.caja(m, 0.42 - w, 0.43, h, h + g - 0.012, 0, 0.018, tono('#8e7658', al(k * 7), 0.16), 0.008); h += g; } }); }

  // ==================== portada de dovelas ====================
  { const IM = 1.44, r0 = 0.59, r1 = 0.8, v0 = -0.26; S.con(m, LABRADA, () => { // jambas y arco interior, rehundidos
      const f = -0.12; S.pano(m, [...arco(PC, IM, 1.12, 0, Math.PI, 24), [PC - 1.12, -0.06], [PC + 1.12, -0.06]], [vano(PC, 2 * r0, 0, IM + r0, 24)], f, tono(DOVELA, 0.2, 0.05), 0.14);
      for (const e of [-1, 1]) { let h = 0; for (let k = 0; k < 4; k++) { const g = (IM - 0.12) / 4; for (const [a, b, v] of [[r0, r1, f + 0.012], [r1 + 0.02, 1.12, 0.02]]) S.caja(m, PC + (e > 0 ? a : -b), PC + (e > 0 ? b : -a), h + 0.005, h + g - 0.005, v - 0.14, v, tono(DOVELA, al(k * 3 + e + a), 0.14), 0.008); h += g; } S.caja(m, PC + (e > 0 ? r0 - 0.04 : -1.17), PC + (e > 0 ? 1.17 : -r0 + 0.04), IM - 0.12, IM, f - 0.12, 0.06, tono(DOVELA, 0.7, 0.1), 0.02); } });
    O.rosca(S, PC, IM, r0, 0.2, -0.105, 11, [DOVELA, '#a08b6e'], { tipo: LABRADA, base: -0.2, bisel: 0.008, junta: 0.01 }); O.rosca(S, PC, IM, r1 + 0.03, 0.31, 0.03, 13, [DOVELA, '#b3a086', '#9d8a70'], { tipo: LABRADA, base: -0.15, bisel: 0.01, junta: 0.014 });
    // guardapolvo de piezas largas, algo comidas
    O.rosca(S, PC, IM, 1.15, 0.12, 0.065, 9, ['#a7957b', '#9a876c'], { tipo: LABRADA, bisel: 0.03, junta: 0.018 });
    m.con(MAT.liso, () => S.fondo(m, vano(PC, 2 * r0 + 0.02, -0.02, IM + r0 + 0.01, 20), v0 - 0.02, '#17110d'));
    const cab = (s: number) => IM + Math.sqrt(Math.max(0, r0 * r0 - (s - PC) ** 2)) - 0.005; O.hojaTablas(S, PC - r0 + 0.005, PC - 0.004, 0.02, cab, v0 + 0.02, 4, ['#4a3424', '#523a28', '#432f21']); O.hojaTablas(S, PC + 0.004, PC + r0 - 0.005, 0.02, cab, v0 + 0.02, 4, ['#4a3424', '#523a28', '#432f21']);
    d.con(MAT.metal, () => { for (const h of [0.25, 0.75, 1.25, 1.6]) for (let k = 0; k < 8; k++) { const s = PC - r0 + 0.09 + (k * (2 * r0 - 0.18)) / 7; if (h < cab(s) - 0.05) O.clavo(S, s, h, v0 + 0.026, 0.55); } S.caja(d, PC + 0.05, PC + 0.1, 0.95, 1.1, v0 + 0.02, v0 + 0.035, '#33312f'); });
    m.con(MAT.hormigon, () => S.caja(m, PC - 0.75, PC + 0.75, -0.3, 0.015, -0.3, 0.06, '#9f968a', 0.01)); }
  // placa granate del monumento y placa blanca de la calle
  m.con(MAT.plastico, () => { S.caja(m, 2.69, 3.23, 1.58, 2.13, 0, 0.02, '#d5d0c8', 0.004); S.rect(m, 2.72, 3.2, 1.61, 2.1, 0.022, '#7a2434'); S.caja(m, 6.53, 6.83, 1.71, 2.01, 0, 0.018, '#e0e3e6', 0.004); }); d.con(MAT.plastico, () => { for (let k = 0; k < 8; k++) S.rect(d, 2.78, 2.88 + 0.26 * al(k * 3), 2.01 - k * 0.044, 2.025 - k * 0.044, 0.0235, '#d9c3c0'); for (const [h, w] of [[1.94, 0.05], [1.88, 0.1], [1.82, 0.07]]) S.rect(d, 6.68 - w, 6.68 + w, h, h + 0.02, 0.0195, '#3a6399'); });

  // ==================== espadaña ====================
  { const a = TS, b = -9.4, W = a - b, hA = 8.9, hP = 9.88, c1 = 2.4, c2 = 4.4, an = 0.47, AF = 5.3, IA = 8.38 - an, ht = 7.72, hT = 8.22, E1 = 0.53, OA = -0.43, RN = 0.22; // hastial de sillería a dos aguas, con un resalte en el lado norte a 8 m
    const DO = '#998467', top = (x: number) => hP - ((hP - hA) * Math.abs(x - W / 2)) / (W / 2), O_ = pl([PO, b], [PO, a]), Oa = pl([OA, b], [OA, a]), E = pl([E1, a], [E1, b]), pO = pie([PO, a], [PO, b]), ve = [c1, c2];
    /** Paño con los dos vanos recortados desde el borde de arriba: x se mide desde el sur. */
    const corte = (h: number, x: (q: number) => number) => [...ve].sort((p, q) => x(q) - x(p)).flatMap((c): P2[] => [[x(c) + an, h], [x(c) + an, AF], [x(c) - an, AF], [x(c) - an, h]]), O1 = (q: number) => W - q, I1 = (q: number) => q;
    // poniente: cuerpo bajo liso con su ventanuco, talud de dos hiladas y paño alto retranqueado
    O.paño(O_, SILLAR, [[0, pO], [W, pO], [W, ht], ...corte(ht, O1), [0, ht]], [cuadro(W / 2 - 0.125, W / 2 + 0.125, 3.95, 4.55)], DO, 0.4); m.con(MAT.liso, () => O_.rect(m, W / 2 - 0.13, W / 2 + 0.13, 3.94, 4.56, -0.39, '#1d1713')); O.sillares(O_, 0, W, 0, 5.1, 0.2, ['#b39a76', '#8a7458', '#b8a27f'], (s, h) => Math.abs(s - W / 2) < 0.4 && h > 3.6 && h < 4.9);
    O.comun(O_, 2, [[0, pO], [W, pO], [W, 0.62], [5.4, 0.5], [4.1, 0.66], [2.6, 0.52], [1.3, 0.7], [0, 0.55]], [], '#b9a88c', 0, 0.02);
    for (const [s0, s1] of [[0, W - c2 - an], [W - c2 + an, W - c1 - an], [W - c1 + an, W]]) O_.con(m, SILLAR, () => m.quad(O_.en(s0, ht, 0), O_.en(s1, ht, 0), O_.en(s1, hT, PO - OA), O_.en(s0, hT, PO - OA), '#8f7a5e', O_.dir(0, 0.3, 1)));
    /** Contorno alto: cumbre en el centro, resalte norte y vanos en arco abiertos por abajo. */
    const alto = (h0: number, x: (q: number) => number): P2[] => { const o = [...ve].sort((p, q) => x(q) - x(p)), N = x(W) === 0, l: P2[] = N ? [[W, h0], [W, hA], [W / 2, hP], [RN, top(RN)], [RN, 8], [0, 8], [0, h0]] : [[W, h0], [W, 8], [W - RN, 8], [W - RN, top(W - RN)], [W / 2, hP], [0, hA], [0, h0]]; for (const c of o.reverse()) l.push([x(c) - an, h0], ...arco(x(c), IA, an, Math.PI, 0, 18), [x(c) + an, h0]); return l; };
    O.paño(Oa, SILLAR, alto(7.7, O1), [], DO); O.paño(E, SILLAR, alto(6.3, I1), [], PARDO); O.sillares(E, 0, W - RN, 6.3, 9, 0.2, PARDOS, (s, h) => ve.some((x) => Math.abs(s - x) < 0.75 && h < 8.7) || h > top(s) - 0.05, 2);
    // levante: cuerpo bajo más grueso, con los rebajes que se ven sobre el tejado
    for (const [q, h0, h1] of [[0.9, 4, 5.68], [0.74, 5.68, 6.02], [0.63, 6.02, 6.3]]) { const B = pl([q, a], [q, b]); if (h0 < AF) O.paño(B, SILLAR, [[0, h0], [W, h0], [W, h1], ...corte(h1, I1), [0, h1]], [], PARDO); else for (const [s0, s1] of [[0, c1 - an], [c1 + an, c2 - an], [c2 + an, W]]) O.paño(B, SILLAR, cuadro(s0, s1, h0, h1), [], PARDO);
      m.con(MAT.piedra, () => { for (const [s0, s1] of [[0, c1 - an], [c1 + an, c2 - an], [c2 + an, W]]) m.quad(en3(q - 0.17, h1, a - s0), en3(q, h1, a - s0), en3(q, h1, a - s1), en3(q - 0.17, h1, a - s1), PARDOS[0], ARRIBA); }); }
    // grueso de los vanos: jambas, rosca por dentro y alféizar
    for (const c of ve) { for (const e of [-1, 1]) { const t = a - c - e * an, J = pl([PO, t], [1, t]), k = e > 0 ? 1 : -1, n: V3 = [V[0] * k, 0, V[1] * k], q = (s: number, h: number): V3 => en3(s, h, t); J.con(m, SILLAR, () => { const y = [[AF, 5.68, 0.9], [5.68, 6.02, 0.74], [6.02, 6.3, 0.63], [6.3, ht, E1]]; for (const [h0, h1, s1] of y) m.quad(q(PO, h0), q(s1, h0), q(s1, h1), q(PO, h1), DO, n); m.quad(q(PO, ht), q(E1, ht), q(E1, IA), q(OA - (hT - IA) * 0.28, IA), DO, n); }); }
      E.con(m, LABRADA, () => { const l = arco(c, IA, an, 0, Math.PI, 16); for (let k = 0; k < 16; k++) { const g = (Math.PI * (k + 0.5)) / 16; m.quad(E.en(...l[k], 0), E.en(...l[k + 1], 0), E.en(...l[k + 1], OA - E1 - 0.06), E.en(...l[k], OA - E1 - 0.06), DO, E.dir(-Math.cos(g), -Math.sin(g), 0)); } });
      m.con(MAT.piedra, () => m.quad(en3(PO, AF, a - c + an), en3(0.9, AF, a - c + an), en3(0.9, AF, a - c - an), en3(PO, AF, a - c - an), PARDOS[2], ARRIBA));
      for (const [P, s, cs] of [[Oa, W - c, ['#b39a76', '#947d5f', '#a88f6b']], [E, c, PARDOS]] as [Plano, number, string[]][]) O.rosca(P, s, IA, an, 0.28, 0.012, 11, cs, { tipo: LABRADA, bisel: 0.006 }); }
    choca([PO, b], [PO, a], [0.95, a]);
    // cantos: el del sur es el que se ve desde el pórtico
    const Sg = pl([PO, a], [0.9, a]), Ng = pl([0.9, b], [PO, b]), wT = 0.9 - PO, pie_: P2[] = [[0.9, 5.68], [0.74, 5.68], [0.74, 6.02], [0.63, 6.02], [0.63, 6.3], [E1, 6.3]], S_: P2[] = [[PO, 4.5], [0.9, 4.5], ...pie_, [E1, hA], [OA, hA], [OA, hT], [PO, ht]], N_: P2[] = [[PO, pO], [0.9, pO], ...pie_, [E1, 8], [OA - 0.05, 8], [PO, ht]];
    O.paño(Sg, SILLAR, S_.map(([s, h]): P2 => [s - PO, h]), [], PARDO); O.sillares(Sg, 0.02, E1 - PO, 4.6, 7.7, 0.36, PARDOS, () => false, 3); O.sillares(Sg, OA - PO, E1 - PO, 8.25, hA, 0.36, PARDOS, () => false, 5); O.paño(Ng, SILLAR, N_.map(([s, h]): P2 => [wT - (s - PO), h]), [], '#7d6b56');
    { const R = pl([E1, b + RN], [OA, b + RN]); O.paño(R, SILLAR, cuadro(0, R.L, 8, top(W - RN)), [], '#7d6b56'); m.con(MAT.piedra, () => m.quad(en3(OA - 0.06, 8, b), en3(E1, 8, b), en3(E1, 8, b + RN), en3(OA - 0.06, 8, b + RN), PARDOS[0], ARRIBA)); }
    // losas de remate, finas y con un poco de vuelo
    for (const e of [0, 1]) m.con(MAT.piedra, () => { const n = 5, l_ = e ? W / 2 - RN + 0.12 : W / 2 + 0.12; for (let k = 0; k < n; k++) { const f = (i: number) => W / 2 + ((e ? 1 : -1) * l_ * i) / n, x0 = f(k), x1 = f(k + 1) - (e ? 0.012 : -0.012), l = OA - 0.1, q = E1 + 0.07, c = tono('#6f675d', al(k + e * 7), 0.14), P = (s: number, x: number, dy: number) => en3(s, top(x) + dy, a - x); m.quad(P(l, x0, 0.08), P(q, x0, 0.08), P(q, x1, 0.08), P(l, x1, 0.08), c, ARRIBA); m.quad(P(l, x0, 0), P(q, x0, 0), P(q, x1, 0), P(l, x1, 0), c, [0, -1, 0]); for (const [z, g] of [[l, -1], [q, 1]]) m.quad(P(z, x0, 0), P(z, x1, 0), P(z, x1, 0.08), P(z, x0, 0.08), c, [U[0] * g, 0, U[1] * g]); const g = e ? -1 : 1; m.quad(P(l, x1, 0), P(q, x1, 0), P(q, x1, 0.08), P(l, x1, 0.08), c, [V[0] * g, 0, V[1] * g]); } }); }

  // ==================== cubierta ====================
  { const q = (s: number, t: number, dy = 0) => en3(s, hf(t) + dy, t), L = S0, I = -0.02, hq = (t: number) => (t > TQ ? HQ - ((HQ - HE - 0.05) * (t - TQ)) / (-2.6 - TQ) : HQ - ((HQ - HE - 0.05) * (TQ - t)) / (TQ - TP + 0.35)), p = (s: number, t: number): V3 => en3(s, hq(t), t);
    m.con(MAT.teja, () => { m.quad(q(I, T0), q(L, T0), q(L, TS), q(I, TS), TEJA_A, ARRIBA); m.quad(q(0.88, TS), q(L, TS), q(L, TC), q(0.88, TC), TEJA_A, ARRIBA); m.quad(q(0.88, TC), q(L, TC), q(L, TN), q(0.88, TN), TEJA_A, ARRIBA); m.quad(p(L - 0.1, -2.6), p(S1 + 0.1, -2.6), p(S1 + 0.1, TQ), p(L - 0.1, TQ), TEJA_A, ARRIBA); m.quad(p(L - 0.1, TQ), p(S1 + 0.1, TQ), p(S1 + 0.1, TP - 0.35), p(L - 0.1, TP - 0.35), TEJA_A, ARRIBA); });
    const l = Math.hypot(T0 - TC, HC - H0), f = (s: number, e: number) => q(s, T0 - ((T0 - TC) * e) / l), lc = l * ((T0 - TS) / (T0 - TC)); O.faldon(f, 0.92, L, l, TEJAS, 0.3, 0.36); O.faldon(f, I, 0.92, lc, TEJAS, 0.3, 0.36);
    { const h = hq(-2.6), e = Math.hypot(-2.6 - TQ, HQ - h); O.faldon((s, u) => p(s, -2.6 - ((-2.6 - TQ) * u) / e), L, S1 + 0.1, e, TEJAS, 0.3, 0.36); const e2 = Math.hypot(TQ - TP + 0.35, HQ - hq(TP - 0.35)); O.faldon((s, u) => p(s, TP - 0.35 + ((TQ - TP + 0.35) * u) / e2), L, S1 + 0.1, e2, TEJAS, 0.3, 0.36); const e3 = Math.hypot(TC - TN, HC - hf(TN)); O.faldon((s, u) => q(s, TN + ((TC - TN) * u) / e3), 0.92, L, e3, TEJAS, 0.3, 0.36); }
    m.con(MAT.barro, () => { for (const [a, b, g] of [[0.92, L, 0], [L, S1 + 0.1, 1]]) { const n = Math.round((b - a) / 0.42), w = (b - a) / n; for (let k = 0; k < n; k++) { const s0 = a + w * k, y = (s: number, dy: number): V3 => (g ? en3(s, HQ + dy, TQ) : q(s, TC, dy)); tubo(m, [y(s0, 0.03), y(s0 + w + 0.03, 0.05)], 0.105, tono(TEJAS[k % 7], al(k), 0.14), 8); } } });
    // canales del alero, que asoman por debajo de las cobijas
    d.con(MAT.barro, () => { for (let k = 0; k < 32; k++) { const s = 0.02 + ((k + 0.5) * (L - 0.04)) / 32; tubo(d, [en3(s, H0 - 0.03, 0.08), en3(s, H0 - 0.065, 0.33)], 0.06, tono('#8d7360', al(k * 3), 0.2), 6); } });
    m.con(MAT.enfoscado, () => { const B = pl([I + 0.03, 0.2], [L - 0.03, 0.2]); B.rect(m, 0, B.L, H0 - 0.08, H0 + 0.1, 0, '#6f6355'); });
    // tablero de madera, visto desde abajo, con sus rollizos
    m.con(MAT.madera, () => { m.quad(q(0, T0 - 0.02, -0.06), q(L - 0.02, T0 - 0.02, -0.06), q(L - 0.02, TS, -0.06), q(0, TS, -0.06), '#7a5a41', [0, -1, 0]); m.quad(q(0, T0 - 0.02, -0.06), q(L - 0.02, T0 - 0.02, -0.06), q(L - 0.02, T0 - 0.02, -0.005), q(0, T0 - 0.02, -0.005), '#7d5a44', [V[0], 0, V[1]]); for (const [s, n] of [[0, -1], [L - 0.02, 1]]) m.quad(q(s, T0, -0.06), q(s, TS, -0.06), q(s, TS, 0.0), q(s, T0, 0.0), '#7d5a44', [U[0] * n, 0, U[1] * n]); });
    d.con(MAT.madera, () => { for (let k = 0; k < 17; k++) { const s = 0.2 + (k * (L - 0.5)) / 16; tubo(d, [q(s, T0 - 0.06, -0.11), q(s, TS, -0.11)], 0.055, tono(VIGA, al(k * 3), 0.16), 7); } }); }

  // ==================== columnas, zapatas y viga ====================
  const cols = [0.5, 3.25, 6.14, 8.88]; cols.forEach((s) => {
    const [x, z] = F(s, 0), g = suelo(x, z) - Y + 0.1, c: V3 = [x, Y, z], a4 = Math.atan2(U[1], U[0]) + Math.PI / 4, a8 = Math.atan2(U[1], U[0]) + Math.PI / 8, P = pl([s, 0.0], [s + 1, 0.0]);
    P.con(m, LABRADA, () => { torno(m, c, [[0.31, g - 0.3], [0.305, g + 0.26], [0.285, g + 0.31]], 4, CLARA, a4, false); torno(m, c, [[0.31, g + 0.26], [0.17, g + 0.46]], 8, CLARA, a8, false); torno(m, c, [[0.17, g + 0.42], [0.166, 1.0], [0.168, 1.0], [0.161, 1.7], [0.163, 1.7], [0.156, 2.34]], 8, CLARA, a8, false); torno(m, c, [[0.156, 2.33], [0.195, 2.345], [0.195, 2.4], [0.156, 2.415]], 8, CLARA, a8, false); torno(m, c, [[0.165, 2.41], [0.265, 2.66], [0.265, 2.76], [0, 2.76]], 4, CLARA, a4, false); });
    m.con(MAT.piedra, () => { for (const h of [0.98, 1.69]) torno(m, c, [[0.168, h], [0.1695, h + 0.006], [0.167, h + 0.012]], 8, '#857a69', a8, false); });
    seg.push([...F(s - 0.2, 0), ...F(s + 0.2, 0)], [...F(s, -0.2), ...F(s, 0.2)]);
    // zapata de madera con el canto recortado en curva
    const B = pl([0, 0.11], [1, 0.11]), z0 = Math.max(0.03, s - 0.45), z1 = Math.min(9.33, s + 0.45), pf: P2[] = []; const cv = (e: number, x0: number) => [[0.5, 0.185], [0.5, 0.1], [0.43, 0.085], [0.4, 0.04], [0.33, 0.05], [0.26, 0]].map(([q, h]): P2 => [x0 + e * q * 0.9, 2.76 + h]); pf.push(...cv(-1, s), ...cv(1, s).reverse()); const q = pf.map(([a, h]): P2 => [Math.min(z1, Math.max(z0, a)), h]);
    m.con(MAT.madera, () => { B.fondo(m, q, 0, tono(VIGA, 0.8, 0.15)); const R = pl([1, -0.11], [0, -0.11]); R.fondo(m, q.map(([a, h]): P2 => [1 - a, h]), 0, tono(VIGA, 0.6, 0.15)); B.derrame(m, q, 0, -0.22, tono(VIGA, 0.4, 0.15)); }); });
  { const B = pl([0, 0], [9.36, 0]); m.con(MAT.madera, () => { const cor = [0, 3.35, 6.3, B.L]; for (let k = 0; k < 3; k++) { const a = cor[k] + 0.004, b = cor[k + 1] - 0.004, c = tono(VIGA, al(k * 5 + 1), 0.16); B.caja(m, a, b, 2.945, 3.13, 0, 0.12, c, 0.01); const R = pl([b, 0], [a, 0]); R.caja(m, 0, R.L, 2.945, 3.13, 0, 0.12, c, 0.01); } }); }

  // ==================== solera, murete y banco de piedra ====================
  { const n = 10, z = (s: number, t: number, b = 0): V3 => { const p = F(s, t); return [p[0], b || Math.max(Y - 0.42, Math.min(Y - 0.005, suelo(...p) + 0.17)), p[1]]; }; m.con(MAT.hormigon, () => { for (let k = 0; k < n; k++) { const a = -0.05 + (k * 9.75) / n, b = -0.05 + ((k + 1) * 9.75) / n; for (const [t0, t1] of [[-2.6, -1.1], [-1.1, 0.45]]) m.quad(z(a, t0), z(b, t0), z(b, t1), z(a, t1), '#a3907f', ARRIBA); const lo = (p: V3): V3 => [p[0], p[1] - 0.4, p[2]]; m.quad(z(a, 0.45), z(b, 0.45), lo(z(b, 0.45)), lo(z(a, 0.45)), '#94877b', [V[0], 0, V[1]]); } for (const [s, e] of [[-0.05, -1], [9.7, 1]]) { const lo = (p: V3): V3 => [p[0], p[1] - 0.4, p[2]]; m.quad(z(s, 0.45), z(s, -2.6), lo(z(s, -2.6)), lo(z(s, 0.45)), '#94877b', [U[0] * e, 0, U[1] * e]); } });
    const mu = pl([-0.36, -2.5], [-0.36, 0.62]), h = (s: number) => suelo(...F(-0.3, -2.5 + s)) - Y; m.con(MAT.hormigon, () => { for (let k = 0; k < 4; k++) { const a = (k * mu.L) / 4, b = ((k + 1) * mu.L) / 4; mu.caja(m, a, b, h(a) - 0.3, h((a + b) / 2) + 0.4, -0.3, 0, '#a59a8a', 0.02); } }); choca([-0.27, -2.5], [-0.27, 0.62]);
    // acera de losa al pie del ábside
    m.con(MAT.piedra, () => { for (let k = 0; k < 6; k++) { const a = 9.75 + k * 0.72, p = pl([a, -2.95], [a + 0.7, -2.95]), g = suelo(...F(a + 0.35, -2.5)) - Y; p.caja(m, 0, p.L, g - 0.25, g + 0.24, 0, 0.62 + 0.05 * al(k), tono('#938979', al(k * 3), 0.12), 0.02); } }); choca([9.75, -2.3], [14, -2.3]); }
  O.farolPared(pl([PO, TS], [1, TS]), 0.1, 3.7, 0.95); O.farolPared(pl([9.2, -2.95], [S1, -2.95]), 0.9, 3.65, 0.95);
  return seg;
}
