/** Iglesia parroquial de Nuestra Señora de la Piedad (Moyuela).
 *  Referencias: foto del Catastro de 2015 (4553101XL7545D), Street View de enero de 2025, planta del Catastro, foto aérea y láser del IGN.
 *  Medidas de la fachada de la plaza: triangulación de una panorámica con la cámara a 2,5 m, ajustada a la planta y a las linternas de la foto aérea.
 *  ESTIMADO (no se ve bien en ninguna foto): caras norte y este de la torre, remate de su tejado, cabecera, cubierta del crucero y altura exacta de las capillas del norte.
 *  La figura del frontón se modela como se ve (de pie, una pierna flexionada, apoyada en un bloque); no se identifica a quién representa. */
import { MAT, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';
import { teja } from './carpinteria';
import { hojas } from './piezas';
import { al, APLANTILLADO, arco, cuadro, esfera, LABRADA, LADRILLO, type P2, Plano, SILLAR, TABLON, talla, tono, torno, tubo, vano, voluta } from './taller';

const PIEDRA = '#c6a280', PORTADA = '#cba382', CORNISA = '#b88f6b', BARRO = '#a06d4b', BARRO_C = '#b37d56', SOMBRA = '#573624', TEJA_A = '#887c8d', TEJA_S = '#9d7e6c', HIERRO = '#26272a', OSCURO = '#191512', NOGAL = '#855a3c', CAL = '#e6ddce', YESO = '#d3b08f', FIGURA = '#cda27b';
const ARRIBA: V3 = [0, 1, 0];
/** Punto de la planta. s: de los pies a la cabecera; t: de la calle Cementerio a la plaza. */
const F = (s: number, t: number): P2 => [77.4 + 0.752 * s + 0.66 * t, 3.9 - 0.66 * s + 0.752 * t];
/** Altura cero: el umbral de la portada. Centro de la portada. */
const Y = 3.04, C = 8.5;

export function mallaIglesia(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [];
  const cota = (a: P2, b: P2) => suelo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  const pl = (a: P2, b: P2) => new Plano(a, b, Y, cota(a, b));
  // Planos de cada orientación. En el sur s es la de la planta; en el oeste, la t; en el norte y el este, medidas desde `o` hacia atrás.
  const sur = (t: number) => pl(F(0, t), F(30, t)), oeste = (s: number) => pl(F(s, 0), F(s, 24)), norte = (t: number, o: number) => pl(F(o, t), F(o - 20, t)), este = (s: number, o: number) => pl(F(s, o), F(s, o - 20));
  const v3 = (p: P2, h: number): V3 => [p[0], Y + h, p[1]];
  const plano = (r: [P2, number][], c: string, mat: number = MAT.teja, hacia: V3 = ARRIBA) => m.con(mat, () => { for (let k = 1; k + 1 < r.length; k++) m.tri(v3(...r[0]), v3(...r[k]), v3(...r[k + 1]), c, hacia); });
  /** Fila de tejas de alero con la boca a la vista. */
  const tejas = (P: Plano, s0: number, s1: number, h: number, v: number, pend = 0.3, c = TEJA_S) => d.con(MAT.barro, () => { const n = Math.max(1, Math.round((s1 - s0) / 0.21)), p = (s1 - s0) / n; for (let k = 0; k < n; k++) { const s = s0 + (k + 0.5) * p, r = al(k * 3.1 + s0 + P.a[0]), e = 0.03 * (r - 0.5); teja(d, P.en(s + e * 0.4, h + 0.02, v + e), P.en(s, h + 0.02 + pend * 0.5, v - 0.5), 0.092, tono(c, r, 0.26), 4); } });
  /** Hiladas de tablero y canales bajo las tejas, para que el borde tenga grueso. */
  const canto = (P: Plano, s0: number, s1: number, h: number, v: number) => m.con(MAT.barro, () => P.caja(m, s0, s1, h - 0.07, h, v - 0.45, v - 0.05, '#8f6f57'));

  // ---------- cornisas ----------
  /** Cornisa de piedra de la plaza y de las capillas: bocel, gran nacela, listel, segunda nacela y corona. Vuela 70 cm. */
  const NACELA: P2[] = [[0, 0], [0.05, 0], [0.07, 0.03], [0.05, 0.07], [0.08, 0.08], [0.1, 0.17], [0.16, 0.27], [0.26, 0.34], [0.35, 0.37], [0.35, 0.345], [0.44, 0.345], [0.44, 0.44], [0.4, 0.45], [0.4, 0.49], [0.47, 0.5], [0.52, 0.55], [0.54, 0.61], [0.52, 0.64], [0.58, 0.65], [0.58, 0.635], [0.68, 0.635], [0.68, 0.76], [0.2, 0.78]];
  /** Cornisa de ladrillo: listel, fila de esquinillas, modillones y nacela. */
  const ladrillo = (P: Plano, s0: number, s1: number, h: number, e0 = 0, e1 = 0) => {
    const pf: P2[] = [[0, 0], [0.06, 0], [0.06, 0.06], [0, 0.06]], a = (v: number) => s0 - e0 * v, b = (v: number) => s1 + e1 * v;
    P.con(m, LADRILLO, () => { P.moldura(m, [[s0, h], [s1, h]], pf, BARRO_C, { esq0: e0, esq1: e1 }); P.moldura(m, [[s0, h], [s1, h]], [[0, 0.2], [0.13, 0.2], [0.13, 0.27], [0.13, 0.27], [0.13, 0.27]], BARRO_C, { esq0: e0, esq1: e1 }); P.moldura(m, [[s0, h], [s1, h]], [[0.13, 0.42], [0.3, 0.42], [0.3, 0.48], [0.33, 0.48], [0.35, 0.56], [0.42, 0.63], [0.5, 0.65], [0.5, 0.72], [0.1, 0.74]], BARRO_C, { esq0: e0, esq1: e1 }); });
    // muro que cierra por detrás los huecos entre ladrillos y canecillos
    P.con(m, LADRILLO, () => P.rect(m, s0, s1, h, h + 0.78, 0, BARRO));
    P.con(m, LADRILLO, () => { const n = Math.round((b(0.13) - a(0.13)) / 0.2), p = (b(0.13) - a(0.13)) / n; for (let k = 0; k < n; k++) { const s = a(0.13) + (k + 0.5) * p; esquinilla(P, s, h + 0.07, 0.12, 0.09, p * 0.46); } });
    P.con(m, LADRILLO, () => { const n = Math.round((b(0.28) - a(0.28)) / 0.34), p = (b(0.28) - a(0.28)) / n; for (let k = 0; k < n; k++) { const s = a(0.28) + (k + 0.5) * p; P.caja(m, s - 0.08, s + 0.08, h + 0.34, h + 0.42, 0, 0.28, BARRO_C); P.caja(m, s - 0.08, s + 0.08, h + 0.27, h + 0.34, 0, 0.2, BARRO); } });
    canto(P, a(0.6), b(0.6), h + 0.8, 0.62); tejas(P, a(0.6), b(0.6), h + 0.82, 0.64);
  };
  /** Ladrillo puesto en esquina: prisma triangular que asoma del muro. */
  const esquinilla = (P: Plano, s: number, h: number, g: number, v: number, w = 0.075, c: string = BARRO) => { const A = P.en(s - w, h, 0), B = P.en(s + w, h, 0), D = P.en(s, h, v), k0 = 0.004, a = P.en(s - w, h + g, 0), b = P.en(s + w, h + g, 0), e = P.en(s, h + g, v); m.quad(A, D, e, a, c, P.dir(-1, 0, 1)); m.quad(D, B, b, e, c, P.dir(1, 0, 1)); m.tri(A, B, D, c, [0, -1, 0]); m.tri(a, b, e, c, ARRIBA); m.quad(P.en(s - w * 0.7, h - 0.045, k0), P.en(s + w * 1.2, h - 0.045, k0), P.en(s + w * 1.2, h + g, k0), P.en(s, h + g, k0), SOMBRA, P.n); };
  const paño = (P: Plano, tipo: number, borde: P2[], huecos: P2[][], c: string, fondo: number | number[] = 0) => P.con(m, tipo, () => P.pano(m, borde, huecos, 0, c, fondo));
  /** Paño de mampostería corriente (material común del pueblo). */
  const mampuesto = (P: Plano, borde: P2[], huecos: P2[][], c: string, fondo = 0) => { m.marco = { ox: P.a[0], oz: P.a[1], ux: P.u[0], uz: P.u[2], tipo: 2, L: P.L, g: P.cota }; P.pano(m, borde, huecos, 0, c, fondo, BARRO, MAT.barro); m.marco = null; };
  /** Rosca de ladrillo de un arco, dovela a dovela. */
  const rosca = (P: Plano, s: number, h: number, r: number, g: number, v: number, n = 19, M: Malla = m, base = 0) => P.con(M, LADRILLO, () => { for (let k = 0; k < n; k++) { const a = (Math.PI * k) / n + 0.012, b = (Math.PI * (k + 1)) / n - 0.012; P.moldura(M, arco(s, h, r, b, a, 2), [[base, 0], [v, 0], [v, g], [base, g]], tono(BARRO_C, al(k * 1.7 + s), 0.16)); } });
  /** Vidriera emplomada en arco, metida en su hueco. */
  const vidriera = (P: Plano, s: number, w: number, h0: number, h1: number, v: number, c = '#5d6d5f') => {
    m.con(MAT.vidrio, () => P.fondo(m, vano(s, w, h0, h1, 12), v, c));
    m.con(MAT.metal, () => { for (let h = h0 + 0.28; h < h1 - 0.1; h += 0.28) { const y = h1 - w / 2, x = h > y ? Math.sqrt(Math.max(0, (w * w) / 4 - (h - y) ** 2)) : w / 2; P.rect(m, s - x, s + x, h - 0.012, h + 0.012, v + 0.02, HIERRO); } P.rect(m, s - 0.012, s + 0.012, h0, h1, v + 0.022, HIERRO); });
  };
  /** Linterna octogonal: cuerpo de ladrillo con vanos ciegos encalados, nacela, tejadillo y pináculo. */
  const linterna = (s: number, t: number, h: number, r: number, alto: number, vuelo: number, punta: number, cruz = false) => {
    const [x, z] = F(s, t), c: V3 = [x, Y + h, z], g = Math.PI / 8 - Math.atan2(0.66, 0.752), N = 8, q = (k: number, R: number): P2 => { const a = g + (k / N) * 6.28319; return [x + Math.cos(a) * R, z + Math.sin(a) * R]; };
    for (let k = 0; k < N; k++) {
      const P = new Plano(q(k + 1, r), q(k, r), Y + h, -99), L = P.L, w = L * 0.46;
      P.con(m, LADRILLO, () => { P.pano(m, cuadro(0, L, -0.7, alto), [vano(L / 2, w, 0.12, alto - 0.2, 10)], 0, BARRO, 0.07); P.caja(m, 0, L * 0.13, 0, alto, 0, 0.035, BARRO_C); P.caja(m, L * 0.87, L, 0, alto, 0, 0.035, BARRO_C); P.caja(m, -0.02, L + 0.02, alto - 0.12, alto, 0, 0.07, BARRO_C); P.caja(m, -0.01, L + 0.01, alto - 0.18, alto - 0.12, 0, 0.04, BARRO); });
      m.con(MAT.enfoscado, () => P.fondo(m, vano(L / 2, w, 0.12, alto - 0.2, 10), -0.07, CAL));
    }
    const pf = Array.from({ length: 6 }, (_, k): P2 => { const a = (k / 5) * 1.5708; return [r + 0.05 + vuelo * (1 - Math.cos(a)), alto + vuelo * 0.85 * Math.sin(a)]; }), e = alto + vuelo * 0.85, R = r + 0.05 + vuelo;
    pf.push([R, e]); for (let k = 0; k < N; k++) { const P = new Plano(q(k + 1, r), q(k, r), Y + h, -99), z = Math.tan(Math.PI / 8), ap = Math.cos(Math.PI / 8); P.con(m, APLANTILLADO, () => P.moldura(m, [[0, 0], [P.L, 0]], [[0, alto], ...pf.map(([a, b]): P2 => [(a - r) * ap, b]), [(R + 0.04 - r) * ap, e], [(R + 0.04 - r) * ap, e + 0.07], [0, e + 0.09]], CORNISA, { esq0: z, esq1: z })); }
    m.con(MAT.teja, () => torno(m, c, [[R + 0.07, e + 0.05], [0.14, e + punta]], 8, TEJA_A, g, false));
    d.con(MAT.barro, () => { const n = Math.round((R * 6.28) / 0.23); for (let k = 0; k < n; k++) { const a = (k / n) * 6.28319, C1 = Math.cos(a), S1 = Math.sin(a), y = Y + h + e; teja(d, [x + C1 * (R + 0.1), y + 0.07, z + S1 * (R + 0.1)], [x + C1 * R * 0.45, y + 0.05 + punta * 0.62, z + S1 * R * 0.45], 0.095, tono(TEJA_S, al(k + s), 0.26), 4); } });
    const y = Y + h + e + punta;
    m.con(MAT.barro, () => { for (let k = 0; k < 4; k++) { const f = (i: number, w: number, yy: number): V3 => { const a = Math.PI / 4 + (i * Math.PI) / 2 - 0.72; return [x + Math.cos(a) * w, yy, z + Math.sin(a) * w]; }, a = Math.PI / 2 + (k * Math.PI) / 2 - 0.72, n: V3 = [Math.cos(a), 0, Math.sin(a)]; m.quad(f(k, 0.2, y - 0.12), f(k + 1, 0.2, y - 0.12), f(k + 1, 0.2, y + 0.42), f(k, 0.2, y + 0.42), CORNISA, n); m.tri(f(k, 0.24, y + 0.42), f(k + 1, 0.24, y + 0.42), [x, y + 0.62, z], TEJA_S, [n[0], 1, n[2]]); } });
    if (cruz) { const P = new Plano([x - 0.752, z + 0.66], [x + 0.752, z - 0.66], y); m.con(MAT.metal, () => { P.caja(m, 0.98, 1.02, 0.45, 1.35, -0.02, 0.02, HIERRO); P.caja(m, 0.78, 1.22, 1, 1.04, -0.02, 0.02, HIERRO); }); }
  };
  /** Farol de cuatro caras: cristales opalinos, armazón, tejadillo y chimenea. `c` es el centro de la base. */
  const farol = (c: V3, u: V3, n: V3, k = 1) => {
    const p = (a: number, y: number, b: number): V3 => [c[0] + (u[0] * a + n[0] * b) * k, c[1] + y * k, c[2] + (u[2] * a + n[2] * b) * k], g = 0.105, G = 0.2, H = 0.46, esq: P2[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    d.con(MAT.metal, () => { torno(d, c, [[0.02 * k, -0.1 * k], [0.035 * k, -0.07 * k], [0.03 * k, -0.04 * k], [0.09 * k, -0.02 * k], [0.12 * k, 0]], 10, HIERRO);
      esq.forEach(([a, b], i) => { const [e, f] = esq[(i + 1) % 4], N: V3 = [(u[0] * (a + e) + n[0] * (b + f)) / 2, 0, (u[2] * (a + e) + n[2] * (b + f)) / 2]; tubo(d, [p(a * g, 0, b * g), p(a * G, H, b * G)], 0.013 * k, HIERRO, 4); tubo(d, [p(a * G, H, b * G), p(e * G, H, f * G)], 0.016 * k, HIERRO, 4); tubo(d, [p(a * g, 0.01, b * g), p(e * g, 0.01, f * g)], 0.014 * k, HIERRO, 4);
        const M1 = G + 0.03, M2 = 0.085; d.quad(p(a * M1, H, b * M1), p(e * M1, H, f * M1), p(e * M2, H + 0.17, f * M2), p(a * M2, H + 0.17, b * M2), HIERRO, [N[0], 0.8, N[2]]); d.tri(p(a * M1, H, b * M1), p(e * M1, H, f * M1), p(0, H, 0), HIERRO, [0, -1, 0]);
        d.quad(p(a * 0.06, H + 0.17, b * 0.06), p(e * 0.06, H + 0.17, f * 0.06), p(e * 0.06, H + 0.24, f * 0.06), p(a * 0.06, H + 0.24, b * 0.06), HIERRO, N); d.quad(p(a * 0.1, H + 0.24, b * 0.1), p(e * 0.1, H + 0.24, f * 0.1), p(0, H + 0.3, 0), p(0, H + 0.3, 0), HIERRO, [N[0], 1, N[2]]); });
      esfera(d, p(0, H + 0.32, 0), 0.028 * k, HIERRO, 8); });
    m.con(MAT.plastico, () => esq.forEach(([a, b], i) => { const [e, f] = esq[(i + 1) % 4]; m.quad(p(a * g * 0.96, 0.01, b * g * 0.96), p(e * g * 0.96, 0.01, f * g * 0.96), p(e * G * 0.96, H, f * G * 0.96), p(a * G * 0.96, H, b * G * 0.96), '#e4e1d6', [u[0] * (a + e) + n[0] * (b + f), 0, u[2] * (a + e) + n[2] * (b + f)]); }));
  };
  /** Farol de pared: pletina, tornapunta curva calada con volutas y farol en la punta. */
  const farolPared = (P: Plano, s: number, h: number) => {
    const e = (v: number, y: number): V3 => P.en(s, h + y, v), curva = (a: P2, b: P2, q: P2, n: number) => Array.from({ length: n + 1 }, (_, k) => { const f = k / n; return e(a[0] * (1 - f) ** 2 + 2 * q[0] * f * (1 - f) + b[0] * f * f, a[1] * (1 - f) ** 2 + 2 * q[1] * f * (1 - f) + b[1] * f * f); });
    d.con(MAT.metal, () => { P.caja(d, s - 0.035, s + 0.035, h - 0.1, h + 0.46, 0, 0.025, HIERRO, 0.006); for (const y of [-0.05, 0.41]) esfera(d, e(0.03, y), 0.016, HIERRO, 6);
      tubo(d, curva([0.02, 0.4], [0.62, 0.5], [0.36, 0.33], 8), 0.015, HIERRO); tubo(d, curva([0.02, -0.06], [0.6, 0.46], [0.2, 0.32], 10), 0.013, HIERRO);
      for (const [v, y, r, a, g] of [[0.11, 0.24, 0.085, 0.4, 1], [0.24, 0.32, 0.055, 2.4, -1], [0.35, 0.385, 0.036, 0.4, 1]]) tubo(d, voluta(v, y, 0.008, r, a, 1.35 * g, 14).map(([p, q]) => e(p, q)), 0.008, HIERRO, 5);
      tubo(d, [e(0.62, 0.49), e(0.62, 0.62)], 0.02, HIERRO); });
    farol(P.en(s, h + 0.71, 0.62), P.u, P.n);
  };

  // ==================== cuerpo de la plaza ====================
  const S = sur(23.9), S0 = 0.3, S1 = 25.6, AL = 6.95, SUBE = 0.6, PU = vano(C, 2.76, 0, 4.43, 24);
  {
    const V: P2[] = cuadro(2.8, 4.22, 3, 5.08), roto = (s: number, h: number, a: number, b: number, k: number): P2[] => Array.from({ length: 9 }, (_, i) => { const q = (i / 9) * 6.28319, r = 0.75 + 0.4 * al(k + i * 3.3); return [s + Math.cos(q) * a * r, h + Math.sin(q) * b * r]; });
    const H1 = roto(4.62, 3.28, 0.17, 0.16, 5), H2 = roto(5.28, 3.42, 0.1, 0.18, 9), H3 = cuadro(11.32, 11.55, 3.18, 3.5);
    paño(S, SILLAR, [[S0, -1.4], [S1, -1.4], [S1, AL], [C + 2.3, AL], [C + 2.3, AL + SUBE], [C - 2.3, AL + SUBE], [C - 2.3, AL], [S0, AL]], [PU, V, H1, H2, H3], PIEDRA, [0.46, 0.34, 0.3, 0.3, 0.3]);
    m.con(MAT.liso, () => { for (const h of [H1, H2, H3]) S.fondo(m, h, -0.3, '#5b4433'); });
    paño(oeste(S0), SILLAR, cuadro(19.5, 23.9, -1.4, AL), [], PIEDRA); paño(este(S1, 23.9), SILLAR, cuadro(0, 2, -1.4, AL), [], PIEDRA);
    // cornisa: recorre la fachada, sube sobre la portada y dobla en las dos esquinas
    S.con(m, APLANTILLADO, () => S.moldura(m, [[S0, AL], [C - 2.3, AL], [C - 2.3, AL + SUBE], [C + 2.3, AL + SUBE], [C + 2.3, AL], [S1, AL]], NACELA, CORNISA, { esq0: 1, esq1: 1 }));
    const O = oeste(S0), E = este(S1, 23.9); O.con(m, APLANTILLADO, () => O.moldura(m, [[19.5, AL], [23.9, AL]], NACELA, CORNISA, { esq1: 1 })); E.con(m, APLANTILLADO, () => E.moldura(m, [[0, AL], [2, AL]], NACELA, CORNISA, { esq0: 1 }));
    const h = AL + 0.84, v = 0.78, a = C - 2.3 - 0.76, b = C + 2.3 + 0.76, hb = h + SUBE;
    canto(S, S0 - v, a, h, v); canto(S, b, S1 + v, h, v); canto(S, a, b, hb, v); tejas(S, S0 - v, a, h, v); tejas(S, b, S1 + v, h, v); tejas(S, a, b, hb, v, 0.16);
    canto(O, 19.5, 23.9 + v, h, v); tejas(O, 19.5, 23.9 + v, h, v); canto(E, -v, 2, h, v); tejas(E, -v, 2, h, v);
    // faldones: el general, el lateral de poniente y el tramo levantado sobre la portada
    const T = 23.9 + v, hn = 10.5; const at = (t: number) => h + ((hn - h) * (T - t)) / (T - 17), t1 = T - 2.6; plano([[F(b, T), h], [F(S1 + v, T), h], [F(S1 + v, 17), hn], [F(b, 17), hn]], TEJA_A); plano([[F(5, t1), at(t1)], [F(b, t1), at(t1)], [F(b, 17), hn], [F(5, 17), hn]], TEJA_A); plano([[F(S0 - v, T), h], [F(a, T), h], [F(a, t1), at(t1)], [F(5, t1), at(t1)], [F(5, 19.5), at(19.5)]], TEJA_A); plano([[F(S0 - v, T), h], [F(5, 19.5), at(19.5)], [F(S0 - v, 19.5), h + 0.5]], TEJA_A, MAT.teja);
    plano([[F(a, T), hb], [F(b, T), hb], [F(b, t1), at(t1) + 0.05], [F(a, t1), at(t1) + 0.05]], TEJA_A); for (const [x, g] of [[a, -1], [b, 1]]) plano([[F(x, T), h - 0.1], [F(x, T), hb], [F(x, t1), at(t1) + 0.05]], CORNISA, MAT.piedra, [0.752 * g, 0, -0.66 * g]);
    // remiendo de yeso rayado sobre la ventana y resto de enfoscado junto al farol de la derecha
    S.con(m, LABRADA, () => { const r = arco(3.5, 4.1, 1.85, Math.PI * 0.72, Math.PI * 0.28, 12), base: P2[] = [[2.62, 5.12], [4.4, 5.12]]; S.pano(m, [...base, ...[...r].reverse()], [], 0.014, YESO); });
    for (let k = 0; k < 17; k++) S.con(d, LABRADA, () => { const s = 2.72 + k * 0.1, x = (s - 3.5) / 1.85; S.caja(d, s - 0.032, s + 0.032, 5.16, 4.06 + 1.85 * Math.sqrt(1 - x * x) - 0.03 * al(k), 0.01, 0.024, tono(YESO, al(k * 2.3), 0.1), 0.004); });
    S.con(d, LABRADA, () => { for (let k = 0; k < 24; k++) { const h0 = 4.95 + 0.5 * al(k * 1.9), h1 = 6.55 - 0.45 * al(k * 2.7), hm = h0 + (h1 - h0) * (0.35 + 0.3 * al(k)); S.caja(d, 11.72 + k * 0.075, 11.765 + k * 0.075, h0, hm, 0, 0.009, tono('#c9a685', al(k * 1.3), 0.08), 0.003); if (al(k * 5.3) > 0.2) S.caja(d, 11.72 + k * 0.075, 11.765 + k * 0.075, hm + 0.05, h1, 0, 0.009, tono('#c9a685', al(k * 3.3), 0.08), 0.003); } });

    // ---------- ventana con reja y coronación de forja ----------
    S.con(m, TABLON, () => S.rect(m, 2.8, 4.22, 3, 5.08, -0.34, '#6d5238'));
    S.con(d, TABLON, () => { for (const [a0, b0] of [[2.84, 3.5], [3.52, 4.18]]) { S.moldura(d, [[a0 + 0.07, 3.07], [a0 + 0.07, 5.01], [b0 - 0.07, 5.01], [b0 - 0.07, 3.07]], [[-0.34, -0.07], [-0.33, -0.07], [-0.29, -0.06], [-0.29, 0.06], [-0.33, 0.07]].map(([v0, w]): P2 => [v0, -w]).reverse(), '#7a5d40', { cerrado: true }); for (const [h0, h1] of [[3.16, 3.7], [3.8, 4.34], [4.44, 4.94]]) S.caja(d, a0 + 0.16, b0 - 0.16, h0, h1, -0.34, -0.31, '#80623f', 0.02); } });
    S.con(m, LABRADA, () => S.caja(m, 2.72, 4.3, 2.9, 3, 0, 0.09, PORTADA, 0.02));
    d.con(MAT.metal, () => { const v0 = 0.16, a0 = 2.72, b0 = 4.3, h0 = 2.98, h1 = 5.14; for (let k = 0; k <= 8; k++) { const s = a0 + ((b0 - a0) * k) / 8; tubo(d, [S.en(s, h0 - 0.05, v0), S.en(s, h1 + 0.04, v0)], 0.0125, '#4a3a30', 4); } for (let k = 0; k <= 11; k++) { const h = h0 + ((h1 - h0) * k) / 11; tubo(d, [S.en(a0 - 0.05, h, v0 + 0.012), S.en(b0 + 0.05, h, v0 + 0.012)], 0.0115, '#4a3a30', 4); for (const s of [a0 - 0.05, b0 + 0.05]) if (k % 3 === 1) tubo(d, [S.en(s, h, v0), S.en(s, h, -0.02)], 0.012, '#4a3a30', 4); }
      // puntas de lanza de los extremos y cresta de volutas
      const lanza = (s: number, h: number, g: number) => torno(d, S.en(s, h, v0), [[0.012, 0], [0.016, 0.03], [0.034 * g, 0.09], [0.02 * g, 0.18], [0.001, 0.3 * g]], 6, '#4a3a30'); for (const s of [a0, b0]) lanza(s, h1 + 0.04, 1.1); tubo(d, [S.en(3.51, h1, v0), S.en(3.51, 5.86, v0)], 0.014, '#4a3a30'); lanza(3.51, 5.84, 1); lanza(3.51, 5.5, 0.8);
      for (const g of [-1, 1]) { const vol = (s: number, h: number, r: number, a: number, w: number, r0 = 0.012) => tubo(d, voluta(3.51 + g * s, h, r0, r, g > 0 ? a : Math.PI - a, w * g, 16).map(([p, q]) => S.en(p, q, v0)), 0.0095, '#4a3a30', 5); vol(0.26, 5.28, 0.12, 0.3, 1.5); vol(0.15, 5.5, 0.09, 1.4, -1.4); vol(0.1, 5.7, 0.055, 0.5, 1.3); tubo(d, [[0.38, 5.2], [0.35, 5.36], [0.24, 5.5], [0.1, 5.62], [0.015, 5.8]].map(([p, q]) => S.en(3.51 + g * p, q, v0)), 0.0095, '#4a3a30', 5); } });
  }

  // ==================== portada ====================
  {
    const r = 1.38, IM = 3.05, lab = (M: Malla, f: () => void) => S.con(M, LABRADA, f), n24 = 45;
    // paño liso entre pilastras, con el arco recortado de verdad
    lab(m, () => S.pano(m, cuadro(C - 1.86, C + 1.86, 0, 5), [vano(C, 2 * r, 0.001, 4.43, 24)], 0.05, tono(PORTADA, 0.55).getStyle(), 0.05));
    // archivolta: 15 dovelas en cuña de 3 tramos cada una, con su junta y su tono
    const archi: P2[] = [[-0.4, 0], [0.11, 0], [0.12, 0.02], [0.12, 0.07], [0.135, 0.075], [0.15, 0.095], [0.15, 0.125], [0.135, 0.145], [0.17, 0.155], [0.175, 0.205], [0.19, 0.215], [0.195, 0.245], [0.17, 0.262], [0.05, 0.272]];
    lab(m, () => { S.moldura(m, arco(C, IM, r + 0.012, Math.PI, 0, 30), [[-0.39, 0], [0.1, 0], [0.1, 0.06], [0.12, 0.09], [0.12, 0.13], [0.15, 0.16], [0.15, 0.23], [0.04, 0.25]], '#a07b5b', { suave: true }); for (let k = 0; k < 15; k++) { const a = Math.PI * (1 - k / 15) - 0.0016, b = Math.PI * (1 - (k + 1) / 15) + 0.0016; S.moldura(m, arco(C, IM, r, a, b, n24 / 15), archi, tono(PORTADA, al(k * 2.7 + 1), 0.13), { suave: true }); } });
    // jambas con basa e impostas molduradas
    const IMP: P2[] = [[0, 0], [0.02, 0], [0.035, 0.02], [0.02, 0.04], [0.02, 0.07], [0.05, 0.1], [0.075, 0.14], [0.08, 0.17], [0.1, 0.17], [0.1, 0.22], [0.02, 0.23]];
    for (const g of [-1, 1]) {
      const x0 = g < 0 ? C - r - 0.27 : C + r, x1 = x0 + 0.27;
      lab(m, () => { for (let k = 0; k < 6; k++) S.caja(m, x0, x1, k * 0.475 + (k ? 0.002 : -0.3), (k + 1) * 0.475 - 0.002, -0.4, 0.13, tono(PORTADA, al(k * 3.7 + g), 0.12), 0.007); S.imposta(m, [[x0, 0.04], [x0, 0.13], [x1, 0.13], [x1, 0.04]], IMP, IM - 0.22, PORTADA); S.rect(m, x0, x1, 2.8, IM, 0.128, PORTADA); });
      lab(m, () => { const e = g < 0 ? x1 : x0, q = [S.en(e, IM - 0.12, -0.4), S.en(e, IM - 0.12, 0.13)]; S.caja(m, Math.min(e, e - g * 0.07), Math.max(e, e - g * 0.07), IM - 0.13, IM - 0.002, -0.38, 0.2, PORTADA, 0.012); void q; });
    }
    // pilastras: basa, fuste de sillares con cajeado de rectángulos y cuadrillos enlazados, y capitel
    for (const g of [-1, 1]) {
      const x = C + g * 2.04, a = 0.21, v = 0.17, U = (w: number, z: number): P2[] => [[x - w, 0], [x - w, z], [x + w, z], [x + w, 0]];
      lab(m, () => {
        S.caja(m, x + (g > 0 ? 0 : -0.34), x + (g > 0 ? 0.34 : 0), -0.3, 4.62, 0, 0.07, tono(PORTADA, 0.35).getStyle(), 0.012); // traspilastra
        S.imposta(m, U(a, v), [[0.06, -0.4], [0.06, 0.24], [0.035, 0.26], [0.055, 0.285], [0.055, 0.315], [0.03, 0.34], [0.018, 0.35], [0.018, 0.38], [0, 0.4]], 0, PORTADA, false);
        for (let k = 0; k < 9; k++) S.caja(m, x - a, x + a, 0.4 + k * 0.464 + 0.002, 0.4 + (k + 1) * 0.464 - 0.002, 0, v, tono(PORTADA, al(k * 5.1 + g * 3), 0.13), 0.006);
        S.imposta(m, U(a, v), [[0, 0], [0.02, 0], [0.035, 0.018], [0.02, 0.036], [0, 0.04], [0, 0.13], [0.03, 0.14], [0.04, 0.19], [0.085, 0.24], [0.13, 0.26], [0.13, 0.33], [0, 0.34]], 4.58, PORTADA);
      });
      const marco = (h0: number, h1: number, w: number, sal: number) => S.moldura(m, [[x - w, h0], [x - w, h1], [x + w, h1], [x + w, h0]], [[v - 0.002, 0.03], [v + sal, 0.024], [v + sal + 0.005, 0], [v + sal, -0.024], [v - 0.002, -0.03]].map(([p, q]): P2 => [p, q]).reverse(), PORTADA, { cerrado: true });
      lab(m, () => { for (let k = 0; k < 6; k++) { const h = 0.47 + k * 0.688; marco(h + 0.03, h + 0.5, 0.13, 0.038); marco(h + 0.55, h + 0.655, 0.07, 0.036); S.caja(m, x - 0.022, x + 0.022, h + 0.5, h + 0.55, v, v + 0.034, PORTADA, 0.004); if (k < 5) S.caja(m, x - 0.022, x + 0.022, h + 0.655, h + 0.718, v, v + 0.034, PORTADA, 0.004); } });
      lab(d, () => { for (let k = 0; k < 6; k++) { const h = 0.47 + k * 0.688; S.caja(d, x - 0.07, x + 0.07, h + 0.1, h + 0.43, v - 0.002, v + 0.018, PORTADA, 0.012); } });
    }
    // entablamento: arquitrabe de dos fajas, friso y cornisa, quebrados sobre cada pilastra
    const a = 2.04, w = 0.23, quiebro = (v0: number, v1: number): P2[] => [[C - a - w, 0], [C - a - w, v1], [C - a + w, v1], [C - a + w, v0], [C + a - w, v0], [C + a - w, v1], [C + a + w, v1], [C + a + w, 0]];
    lab(m, () => {
      S.imposta(m, quiebro(0.07, 0.19), [[0, 0], [0, 0.13], [0.02, 0.135], [0.02, 0.27], [0.03, 0.28], [0.05, 0.31], [0.075, 0.33], [0.075, 0.375], [0, 0.385]], 4.92, PORTADA, false);
      S.imposta(m, quiebro(0.06, 0.18), [[0, 0], [0, 0.32]], 5.3, tono(PORTADA, 0.35).getStyle(), false);
      S.imposta(m, quiebro(0.06, 0.18), [[0, 0], [0.03, 0], [0.04, 0.025], [0.03, 0.05], [0.06, 0.06], [0.08, 0.12], [0.13, 0.17], [0.21, 0.2], [0.24, 0.2], [0.24, 0.235], [0.28, 0.24], [0.33, 0.265], [0.37, 0.31], [0.38, 0.34], [0.4, 0.34], [0.4, 0.39], [0, 0.43]], 5.6, PORTADA);
    });
    // frontón curvo partido: dos arcos apuntados con su moldura y el corte a la vista
    const B = 6, R = 1.68, perf: P2[] = [[0, 0], [0.11, 0], [0.13, 0.03], [0.13, 0.07], [0.16, 0.085], [0.2, 0.13], [0.21, 0.165], [0.25, 0.17], [0.25, 0.22], [0.27, 0.23], [0.27, 0.262], [0, 0.29]];
    lab(m, () => { S.moldura(m, arco(C + 0.36, B, R - 0.27, Math.PI, 2.04, 22), perf, PORTADA, { suave: true, tapas: true }); S.moldura(m, arco(C - 0.36, B, R - 0.27, Math.PI - 2.04, 0, 22), perf, PORTADA, { suave: true, tapas: true }); });
    // pedestales con almohadilla, cuello y bola
    for (const g of [-1, 1]) {
      const x = C + g * 2.04, U: P2[] = [[x - 0.17, 0], [x - 0.17, 0.33], [x + 0.17, 0.33], [x + 0.17, 0]];
      lab(m, () => S.imposta(m, U, [[0.02, 0], [0.02, 0.05], [0, 0.07], [0, 0.4], [0.02, 0.41], [0.05, 0.45], [0.055, 0.5], [0.04, 0.55], [0, 0.6], [-0.06, 0.62]], B, PORTADA));
      const c = S.en(x, B, 0.17); m.con(MAT.liso, () => { torno(m, c, [[0.12, 0.6], [0.1, 0.64], [0.065, 0.76], [0.06, 0.8], [0.11, 0.86], [0.115, 0.89], [0.075, 0.94], [0.05, 0.99]], 14, PORTADA); esfera(m, [c[0], c[1] + 1.12, c[2]], 0.15, PORTADA, 18); });
    }
    // figura del frontón: bloque de respaldo ahuecado y cuerpo apoyado en él, en una sola talla
    {
      const seg3 = (x: number, y: number, z: number, a: V3, b: V3, r0: number, r1: number) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], f = Math.min(1, Math.max(0, ((x - a[0]) * bx + (y - a[1]) * by + (z - a[2]) * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(x - a[0] - bx * f, y - a[1] - by * f, z - a[2] - bz * f) - (r0 + (r1 - r0) * f); };
      const une = (a: number, b: number, k: number) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; }, elip = (x: number, y: number, z: number, c: V3, q: V3) => { const k0 = Math.hypot((x - c[0]) / q[0], (y - c[1]) / q[1], (z - c[2]) / q[2]), k1 = Math.hypot((x - c[0]) / q[0] ** 2, (y - c[1]) / q[1] ** 2, (z - c[2]) / q[2] ** 2); return k1 < 1e-6 ? -1 : (k0 * (k0 - 1)) / k1; };
      const cuerpo = (x: number, y: number, z: number) => {
        const S3 = (a: V3, b: V3, p: number, q: number) => seg3(x, y, z, a, b, p, q);
        let q = une(elip(x, y, z, [0, 0.6, 0.02], [0.115, 0.1, 0.085]), elip(x, y, z, [-0.005, 0.85, 0.02], [0.125, 0.15, 0.08]), 0.09); // cadera y tórax
        q = une(q, S3([-0.12, 0.945, 0.01], [0.13, 0.955, 0], 0.045, 0.045), 0.05); q = une(q, S3([0.01, 0.98, 0.02], [0.03, 1.06, 0.03], 0.036, 0.034), 0.03);
        q = une(q, elip(x, y, z, [0.035, 1.125, 0.05], [0.058, 0.085, 0.066]), 0.02); q = une(q, S3([0.03, 1.14, 0.108], [0.028, 1.112, 0.122], 0.008, 0.013), 0.02); q = une(q, elip(x, y, z, [0.055, 1.145, 0.015], [0.07, 0.085, 0.062]), 0.045); // cabeza y pelo
        q = une(q, S3([0.06, 0.56, 0.02], [0.085, 0.3, 0.05], 0.075, 0.05), 0.04); q = une(q, S3([0.085, 0.3, 0.05], [0.07, 0.05, 0.02], 0.048, 0.032), 0.02); q = une(q, S3([0.07, 0.03, 0.02], [0.075, 0.02, 0.12], 0.032, 0.022), 0.02);
        q = une(q, S3([-0.055, 0.56, 0.03], [-0.13, 0.33, 0.15], 0.075, 0.052), 0.04); q = une(q, S3([-0.13, 0.33, 0.15], [-0.02, 0.07, 0.09], 0.05, 0.032), 0.02); q = une(q, S3([-0.02, 0.05, 0.09], [-0.03, 0.02, 0.18], 0.03, 0.021), 0.02);
        q = une(q, S3([-0.14, 0.94, 0.01], [-0.175, 0.74, 0.07], 0.042, 0.034), 0.03); q = une(q, S3([-0.175, 0.74, 0.07], [0.01, 0.78, 0.12], 0.034, 0.026), 0.02);
        q = une(q, S3([0.15, 0.95, 0], [0.21, 0.76, 0.04], 0.042, 0.034), 0.03); q = une(q, S3([0.21, 0.76, 0.04], [0.19, 0.53, 0.07], 0.034, 0.024), 0.02);
        const pl = 0.012 * Math.sin(x * 95 + y * 16), pa = Math.max(elip(x, y, z, [0, 0.55, 0.035], [0.16, 0.13, 0.115]), 0.45 - y - x * 0.35) + pl * 0.6; q = une(q, pa, 0.015); // paño de la cadera
        q = une(q, S3([0.2, 0.9, -0.04], [0.22, 0.03, -0.01], 0.045, 0.075) + pl, 0.02); return q; // manto que cae por el costado
      };
      const bloque = (x: number, y: number, z: number) => { const w = 0.3, cy = 1.06, f = y > cy ? Math.hypot(x, y - cy) - w : Math.abs(x) - w, caja = Math.max(f, z - 0.1, -0.15 - z, -y), hueco = Math.max(Math.hypot(x * 0.93, z - 0.17) - 0.268, y > cy ? Math.hypot(x, (y - cy) * 1.05, z - 0.17) - 0.272 : -9); const e = Math.max(0, 0.035 - Math.abs(caja + hueco)) / 0.035; return Math.max(caja, -hueco) + e * e * 0.009; };
      m.con(MAT.liso, () => talla(m, (x, y, z) => Math.min(Math.max(cuerpo(x, y, z), -y), bloque(x, y, z)), [-0.36, -0.03, -0.18], [0.36, 1.42, 0.28], 0.021, (p) => S.en(C + p[0], B + 0.02 + p[1], 0.19 + p[2]), (q) => S.dir(q[0], q[1], q[2]), () => FIGURA));
      lab(m, () => S.caja(m, C - 0.33, C + 0.33, B - 0.02, B + 0.035, 0, 0.42, PORTADA, 0.01));
    }
    // azulejo blanco sobre la clave
    m.con(MAT.plastico, () => S.caja(m, C - 0.085, C + 0.085, 4.8, 4.97, 0.05, 0.07, '#ece9e2', 0.004)); d.con(MAT.plastico, () => S.rect(d, C - 0.045, C + 0.045, 4.84, 4.93, 0.072, '#6b86a5'));

    // ---------- puerta de dos hojas con postigo ----------
    const alto = (s: number) => IM + Math.sqrt(Math.max(0, r * r - (s - C) ** 2)), v = -0.36, COR = 2.07;
    m.con(MAT.liso, () => S.fondo(m, PU, v - 0.03, OSCURO));
    const n = 15, p = (2 * r) / n;
    for (const M of [m]) for (let k = 0; k < n; k++) {
      const a0 = C - r + k * p + 0.003, b0 = a0 + p - 0.006;
      for (const [h0, h1, j] of [[0.03, COR - 0.004, 0], [COR + 0.004, 9, 1]]) {
        const c = tono(NOGAL, al(k * 7.7 + j * 3.1), 0.2), top = (s: number) => Math.min(h1, alto(s) + 0.02), N = j ? 3 : 1, bi = 0.005;
        S.con(M, TABLON, () => { for (let i = 0; i < N; i++) { const s0 = a0 + ((b0 - a0) * i) / N, s1 = a0 + ((b0 - a0) * (i + 1)) / N, e0 = i ? s0 : s0 + bi, e1 = i === N - 1 ? s1 - bi : s1; M.quad(S.en(e0, h0 + bi, v), S.en(e1, h0 + bi, v), S.en(e1, top(s1) - bi, v), S.en(e0, top(s0) - bi, v), c, S.n); } });
        S.con(d, TABLON, () => { d.quad(S.en(a0, h0, v - 0.02), S.en(a0 + bi, h0 + bi, v), S.en(a0 + bi, top(a0) - bi, v), S.en(a0, top(a0), v - 0.02), c, S.dir(-1, 0, 1)); d.quad(S.en(b0, h0, v - 0.02), S.en(b0 - bi, h0 + bi, v), S.en(b0 - bi, top(b0) - bi, v), S.en(b0, top(b0), v - 0.02), c, S.dir(1, 0, 1)); d.quad(S.en(a0, h0, v - 0.02), S.en(b0, h0, v - 0.02), S.en(b0 - bi, h0 + bi, v), S.en(a0 + bi, h0 + bi, v), c, S.dir(0, -1, 1)); if (!j) d.quad(S.en(a0, h1, v - 0.02), S.en(b0, h1, v - 0.02), S.en(b0 - bi, h1 - bi, v), S.en(a0 + bi, h1 - bi, v), c, S.dir(0, 1, 1)); });
      }
    }
    // batientes: junta central y postigos
    m.con(MAT.liso, () => { for (const [s, h0, h1] of [[C - 0.004, 0.03, 4.42], [C - 0.3, 0.03, COR], [C + 0.29, 0.03, COR]]) S.rect(m, s - 0.006, s + 0.006, h0, h1, v + 0.0015, OSCURO); S.rect(m, C - r, C + r, COR - 0.006, COR + 0.006, v + 0.0015, OSCURO); });
    /** Clavo de roseta: cuatro lóbulos en rombo y cabeza redonda. */
    const clavo = (s: number, h: number, k = 1) => { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, q = (f: number, R0: number, z: number) => S.en(s + Math.cos(a + f) * R0 * k, h + Math.sin(a + f) * R0 * k, v + z); d.tri(q(-0.62, 0.026, 0.001), q(0, 0.043, 0.002), q(0, 0.012, 0.012), HIERRO, S.dir(Math.cos(a - 0.4), Math.sin(a - 0.4), 2)); d.tri(q(0.62, 0.026, 0.001), q(0, 0.043, 0.002), q(0, 0.012, 0.012), HIERRO, S.dir(Math.cos(a + 0.4), Math.sin(a + 0.4), 2)); }
      const N = 8, A = Array.from({ length: N }, (_, i) => (i / N) * 6.28319), P = (a: number, R0: number, z: number) => S.en(s + Math.cos(a) * R0 * k, h + Math.sin(a) * R0 * k, v + z); A.forEach((a, i) => { const b = A[(i + 1) % N], D = (t: number, z: number) => S.dir(Math.cos(t), Math.sin(t), z); d.triS(P(a, 0.018, 0.006), P(b, 0.018, 0.006), P(b, 0.012, 0.02), D(a, 0.4), D(b, 0.4), D(b, 1.2), HIERRO); d.triS(P(a, 0.018, 0.006), P(b, 0.012, 0.02), P(a, 0.012, 0.02), D(a, 0.4), D(b, 1.2), D(a, 1.2), HIERRO); d.triS(P(a, 0.012, 0.02), P(b, 0.012, 0.02), P(a, 0, 0.025), D(a, 1.2), D(b, 1.2), D(a, 99), HIERRO); }); };
    d.con(MAT.metal, () => { for (const h of [0.26, 0.79, 1.4, 1.95, 2.23, 2.99, 3.72]) for (let k = 0; k < 18; k++) { const s = C - r + 0.07 + k * ((2 * r - 0.14) / 17); if (h > IM && Math.abs(s - C) > Math.sqrt(r * r - (h - IM) ** 2) - 0.07) continue; clavo(s, h); } for (const h of [0.52, 1.1, 1.68, 2.61, 3.36, 4.1]) for (const s of [-0.23, -0.1, 0.09, 0.22]) clavo(C + s, h); for (const h of [0.52, 1.1, 1.68]) for (const s of [-1.3, 1.3]) clavo(C + s, h);
      // bocallave ovalada y retenedores de las jambas
      const e = (a: number, q: number, z: number) => S.en(C + 0.18 + Math.cos(a) * 0.05 * q, 1.24 + Math.sin(a) * 0.075 * q, v + z); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.28319, b = ((i + 1) / 14) * 6.28319; d.quad(e(a, 1, 0.003), e(b, 1, 0.003), e(b, 0.8, 0.014), e(a, 0.8, 0.014), '#b9b6ae', S.dir(Math.cos(a), Math.sin(a), 1)); d.tri(e(a, 0.8, 0.014), e(b, 0.8, 0.014), S.en(C + 0.18, 1.24, v + 0.018), '#a5a29a', S.n); } S.rect(d, C + 0.17, C + 0.19, 1.2, 1.265, v + 0.02, '#15130f');
      for (const h of [0.98, 0.72]) tubo(d, [[-1.62, 0.13], [-1.62, 0.2], [-1.45, 0.235], [-1.28, 0.2], [-1.2, 0.08], [-1.24, -0.06]].map(([s, z]) => S.en(C + s, h, z)), 0.013, HIERRO); tubo(d, [[1.62, 0.13, 1.12], [1.58, 0.22, 1.13], [1.45, 0.24, 1.17], [1.33, 0.2, 1.2]].map(([s, z, h]) => S.en(C + s, h, z)), 0.017, HIERRO); });
    // umbral, rampa de cemento y rejilla
    lab(m, () => S.caja(m, C - r - 0.02, C + r + 0.02, -0.3, 0.025, -0.42, 0.2, '#bda183', 0.012));
    m.con(MAT.hormigon, () => { const N = 26, K = 6, f = (s: number) => (s > C + 1.7 ? 0.7 : 1.1), e = (i: number, k: number): V3 => { const s = C - 1.7 + (i * 4.5) / N, w = 0.19 + (k / K) * (f(s) - 0.19), q = S.en(s, 0, w); return [q[0], Math.max(suelo(q[0], q[2]) + 0.205, Math.abs(s - C) < 1.45 ? Y + 0.012 - k * 0.05 : -9), q[2]]; }; for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) m.quad(e(i, k), e(i + 1, k), e(i + 1, k + 1), e(i, k + 1), '#c9b8a4', ARRIBA); });
    m.con(MAT.metal, () => { const e = (s: number, w: number, y: number): V3 => { const q = S.en(s, 0, w); return [q[0], suelo(q[0], q[2]) + 0.215 + y, q[2]]; }; m.quad(e(C - 1.5, 0.62, 0), e(C - 0.5, 0.62, 0), e(C - 0.5, 0.98, 0), e(C - 1.5, 0.98, 0), '#77756f', ARRIBA); for (let k = 0; k < 17; k++) { const s = C - 1.48 + k * 0.058; d.quad(e(s, 0.64, 0.004), e(s + 0.026, 0.64, 0.004), e(s + 0.026, 0.96, 0.004), e(s, 0.96, 0.004), '#aaa79f', ARRIBA); } });
    farolPared(S, C - 3.04, 4.52); farolPared(S, C + 2.86, 4.52);
    // buzón, placas y azulejo turístico
    m.con(MAT.metal, () => { const ro = '#8f2c27', s = 11.5; S.caja(m, s - 0.11, s + 0.11, 1.68, 1.98, 0, 0.12, ro, 0.008); m.quad(S.en(s - 0.13, 1.98, 0.15), S.en(s, 2.06, 0.15), S.en(s, 2.06, 0), S.en(s - 0.13, 1.98, 0), ro, S.dir(-0.5, 1, 0)); m.quad(S.en(s + 0.13, 1.98, 0.15), S.en(s, 2.06, 0.15), S.en(s, 2.06, 0), S.en(s + 0.13, 1.98, 0), ro, S.dir(0.5, 1, 0)); m.tri(S.en(s - 0.13, 1.98, 0.13), S.en(s + 0.13, 1.98, 0.13), S.en(s, 2.06, 0.13), ro, S.n); S.rect(d, s - 0.07, s + 0.07, 1.9, 1.918, 0.124, '#1b1513'); });
    m.con(MAT.plastico, () => { S.caja(m, 4.78, 5.1, 1.78, 2.38, 0, 0.018, '#a8433c', 0.004); S.caja(m, 5.42, 5.84, 1.98, 2.36, 0, 0.018, '#dcd8d0', 0.004); S.caja(m, 5.52, 5.72, 1.57, 1.84, 0, 0.018, '#e7e3dc', 0.004); S.rect(m, 5.53, 5.71, 1.75, 1.83, 0.02, '#b5473d'); S.rect(m, 5.53, 5.71, 1.58, 1.63, 0.02, '#4e7da6'); });
    d.con(MAT.plastico, () => { for (const [h, w] of [[2.27, 0.13], [2.18, 0.16], [2.09, 0.1]]) S.rect(d, 5.63 - w, 5.63 + w, h, h + 0.028, 0.0195, '#6b6a6a'); for (let k = 0; k < 6; k++) S.rect(d, 4.82, 5.04 - 0.05 * al(k), 1.86 + k * 0.075, 1.875 + k * 0.075, 0.0195, '#e9cfc9'); });
  }

  // ==================== al pie de la fachada: banco, farola, papelera y dos árboles ====================
  {
    const pie = (s: number, v: number) => { const q = S.en(s, 0, v); return suelo(q[0], q[2]) + 0.17 - Y; }, bloque = (s: number, v: number, a: number, b: number) => { const q = [S.en(s - a, 0, v - b), S.en(s + a, 0, v - b), S.en(s + a, 0, v + b), S.en(s - a, 0, v + b)]; q.forEach((p, k) => seg.push([p[0], p[2], q[(k + 1) % 4][0], q[(k + 1) % 4][2]])); };
    const g = pie(3.4, 0.4); S.con(m, LABRADA, () => { S.caja(m, 2.4, 4.5, g + 0.42, g + 0.54, 0.14, 0.62, '#cdb79c', 0.02); for (const s of [2.75, 4.0]) S.caja(m, s - 0.13, s + 0.13, g - 0.3, g + 0.42, 0.2, 0.56, '#c3ab8e', 0.015); }); bloque(3.45, 0.38, 1.05, 0.24);
    // farola fernandina de fundición
    { const s = 2.55, v = 1.5, h = pie(s, v), c = S.en(s, h, v); m.con(MAT.metal, () => torno(m, c, [[0.17, -0.3], [0.17, 0.08], [0.13, 0.12], [0.12, 0.5], [0.14, 0.53], [0.1, 0.6], [0.085, 0.95], [0.11, 0.98], [0.11, 1.03], [0.065, 1.1], [0.052, 2.7], [0.075, 2.74], [0.075, 2.79], [0.045, 2.84], [0.04, 3.02], [0.09, 3.08], [0.03, 3.12]], 14, HIERRO)); farol([c[0], c[1] + 3.2, c[2]], S.u, S.n, 1.12); bloque(s, v, 0.14, 0.14); }
    { const s = 0.85, v = 0.6, c = S.en(s, pie(s, v), v); m.con(MAT.metal, () => { torno(m, c, [[0.15, 0.28], [0.17, 0.3], [0.17, 0.78], [0.185, 0.79], [0.185, 0.82], [0.15, 0.82], [0.14, 0.4]], 14, '#3a3c40'); for (const e of [-1, 1]) tubo(m, [S.en(s + e * 0.21, pie(s, v) - 0.1, v), S.en(s + e * 0.21, pie(s, v) + 0.86, v)], 0.018, HIERRO); tubo(m, [S.en(s - 0.21, pie(s, v) + 0.6, v), S.en(s + 0.21, pie(s, v) + 0.6, v)], 0.014, HIERRO); }); bloque(s, v, 0.2, 0.16); }
    for (const [s, v, copa] of [[5, 1.55, 0.12], [12.3, 1.5, 0.8]]) {
      const h = pie(s, v), T = (a: number, y: number, b: number) => S.en(s + a, h + y, v + b);
      // El alcorque sigue la pendiente: cada esquina se apoya en su suelo, por encima del pavimento impreso.
      const A = (a: number, y: number, b: number) => S.en(s + a, pie(s + a, v + b) + y, v + b), losa = (a0: number, a1: number, b0: number, b1: number, y: number, c: string) => { m.quad(A(a0, y, b0), A(a1, y, b0), A(a1, y, b1), A(a0, y, b1), c, ARRIBA); for (const [p, q, r, t, nx, nz] of [[a0, b0, a1, b0, 0, -1], [a0, b1, a1, b1, 0, 1], [a0, b0, a0, b1, -1, 0], [a1, b0, a1, b1, 1, 0]]) m.quad(A(p, 0, q), A(r, 0, t), A(r, y, t), A(p, y, q), c, S.dir(nx, 0, nz)); };
      m.con(MAT.tierra, () => losa(-0.45, 0.45, -0.45, 0.45, 0.034, '#6b5644'));
      m.con(MAT.hormigon, () => { for (const [a0, a1, b0, b1] of [[-0.55, 0.55, -0.55, -0.45], [-0.55, 0.55, 0.45, 0.55], [-0.55, -0.45, -0.45, 0.45], [0.45, 0.55, -0.45, 0.45]]) losa(a0, a1, b0, b1, 0.055, '#a89a88'); });
      S.con(m, TABLON, () => { tubo(m, [T(0, -0.1, 0), T(0.02, 0.5, 0), T(-0.02, 1, 0.02), T(0.03, 1.45, 0)], 0.17, '#75624f', 12, 0.16); esfera(m, T(0.03, 1.46, 0), 0.2, '#75624f', 10); for (let k = 0; k < 5; k++) { const a = k * 1.27 + s, w = 0.32 + 0.12 * al(k + s); tubo(m, [T(0.02, 1.36, 0), T(Math.cos(a) * w * 0.6, 1.62, Math.sin(a) * w * 0.6), T(Math.cos(a) * w, 1.85 + 0.25 * al(k * 3 + s), Math.sin(a) * w)], 0.1, '#75624f', 8, 0.085); esfera(m, T(Math.cos(a) * w, 1.85 + 0.25 * al(k * 3 + s), Math.sin(a) * w), 0.1, '#a08a70', 8); } });
      d.con(MAT.hoja, () => hojas(d, Math.round(1100 * copa), s * 7, 0.075, ['#3f5629', '#4b652f', '#58733a', '#6f7d45'], (a, b) => { const q = a * 6.283, z = b * 2 - 1, w = Math.sqrt(1 - z * z), e = 0.35 + 0.65 * al(a * 91 + b * 17); return { p: T(Math.cos(q) * w * 0.72 * e, 2.02 + z * 0.42 * e, Math.sin(q) * w * 0.72 * e), n: S.dir(Math.cos(q) * w, z + 0.3, Math.sin(q) * w) }; })); bloque(s, v, 0.13, 0.13);
    }
  }

  // ==================== torre mudéjar ====================
  const T0 = 0.05, T1 = 4.7, TN = 14.9, TS = 19.5;
  {
    const L = T1 - T0, caras: [Plano, number, boolean][] = [[pl(F(T0, TS), F(T1, TS)), 7.6, true], [pl(F(T0, TN), F(T0, TS)), -1.4, false], [pl(F(T1, TS), F(T1, TN)), 9, false], [pl(F(T1, TN), F(T0, TN)), 15, false]];
    for (const [P, pieH, frente] of caras) {
      const W = P.L, c = W / 2, bajo = Math.max(pieH, 8.4), pan = (h0: number, h1: number, hs: P2[][], f = 0.3) => { if (h1 > pieH) paño(P, LADRILLO, cuadro(0, W, Math.max(h0, pieH), h1), hs, BARRO, f); };
      if (pieH < 0) { paño(P, SILLAR, cuadro(0, W, pieH, 8.4), [], PIEDRA); P.con(m, LABRADA, () => P.imposta(m, [[0, 0], [W, 0]], [[0, 0], [0.06, 0.02], [0.08, 0.08], [0, 0.22]], 8.3, PORTADA)); }
      const n1 = vano(c - 0.7, 0.82, 12.95, 14.45, 14), n2 = vano(c + 0.7, 0.82, 12.95, 14.45, 14), campana = vano(c, 1.03, 19.62, 21.6, 16), fuera = vano(c, 1.7, 20.35, 22.75, 18), a1 = vano(c - 0.95, 0.8, 24.68, 25.85, 14), a2 = vano(c + 0.95, 0.8, 24.68, 25.85, 14);
      pan(bajo, 12.9, []); pan(12.9, 14.6, [n1, n2], 0.24); pan(14.6, 19.55, []);
      // hueco de campanas: marco exterior rehundido y vano pasante detrás
      P.con(m, LADRILLO, () => { P.pano(m, cuadro(0, W, 19.55, 24.5), [[...fuera.slice(2), [c - 0.85, 20.35], [c - 0.515, 20.35], [c - 0.515, 19.62], [c + 0.515, 19.62], [c + 0.515, 20.35], [c + 0.85, 20.35]]], 0, BARRO, 0.22); P.pano(m, vano(c, 1.7, 20.35, 22.75, 18), [[...campana.slice(2), [c - 0.515, 20.36], [c + 0.515, 20.36]]], -0.22, BARRO_C, 0.4); P.derrame(m, campana, -0.22, -0.7, BARRO); });
      pan(24.5, 26.55, [a1, a2], 0.5); m.con(MAT.liso, () => { for (const q of [campana, a1, a2]) P.fondo(m, q, -1.5, OSCURO); });
      if (pieH < 13) P.con(m, LADRILLO, () => { P.fondo(m, n1, -0.24, '#b58a69'); P.fondo(m, n2, -0.24, '#b58a69'); });
      rosca(P, c, 21.9, 0.86, 0.17, 0.05, 25); rosca(P, c, 21.085, 0.52, 0.14, -0.17, 17, m, -0.22); for (const e of [-0.95, 0.95]) rosca(P, c + e, 25.45, 0.41, 0.13, 0.03, 13); if (pieH < 13) for (const e of [-0.7, 0.7]) rosca(P, c + e, 14.04, 0.42, 0.13, 0.025, 13);
      // ---------- labor de ladrillo resaltado ----------
      P.con(m, LADRILLO, () => {
        const G = 0.06, x0 = 0.14, x1 = W - 0.14, br = (s: number, h: number, w = 0.13, v = G, a = 0.07) => { const q = s - w / 2, z = s + w / 2; if (q < 0.05 || z > W - 0.05 || (h > 19.5 && h < 21.7 && z > c - 0.56 && q < c + 0.56)) return; P.caja(m, q, z, h, h + a, 0, v, al(s * 7 + h * 3) > 0.5 ? BARRO_C : BARRO); m.quad(P.en(q + 0.02, h - 0.04, 0.004), P.en(z + 0.035, h - 0.04, 0.004), P.en(z + 0.035, h + a * 0.7, 0.004), P.en(q + 0.02, h + a * 0.7, 0.004), SOMBRA, P.n); };
        const lista = (h: number, v = 0.05) => { if (h > pieH) P.caja(m, 0.02, W - 0.02, h, h + 0.055, 0, v, BARRO_C); };
        const dientes = (h: number, a = x0, b = x1) => { if (h < pieH) return; const n = Math.round((b - a) / 0.185); for (let k = 0; k < n; k++) esquinilla(P, a + ((k + 0.5) * (b - a)) / n, h, 0.11, 0.075, 0.08); };
        /** Red tupida de cabezas alternas. */
        const red = (h: number, filas: number, a = x0, b = x1) => { if (h < pieH) return; for (let f = 0; f < filas; f++) { const n = Math.round((b - a) / 0.24); for (let k = 0; k < n; k++) br(a + ((k + (f % 2 ? 0.75 : 0.25)) * (b - a)) / n, h + f * 0.09, 0.115, 0.055, 0.055); } };
        /** Lacería de zigzags cruzados: `n` rombos a lo ancho en una banda de `alto`. */
        const rombos = (h: number, alto: number, n: number, dos = true) => { if (h + alto < pieH) return; const filas = Math.max(4, Math.round(alto / 0.115)), p = (x1 - x0) / n; for (let k = 0; k < n; k++) for (let f = 0; f < filas; f++) { const y = h + (f * alto) / filas; if (y < pieH) continue; const q = f / (filas - 1), z = Math.abs(1 - 2 * ((q * 1) % 1.0001)); for (const e of dos ? [-1, 1] : [1]) br(x0 + (k + 0.5) * p + e * (dos ? z : q - 0.5) * p * 0.5, y, Math.max(0.12, p * 0.24)); } };
        // de abajo arriba, según la foto del Catastro y Street View
        if (pieH < 8) { rombos(8.7, 1.5, 4); dientes(10.4); }
        rombos(10.6, 0.75, 6); lista(11.5); dientes(11.62); dientes(11.86); rombos(12.08, 0.72, 7); lista(12.88);
        if (pieH < 13) for (const e of [-1.72, 1.72]) for (const h of [13.68, 13.96]) dientes(h, c + e - 0.4, c + e + 0.4);
        // cornisa intermedia con modillones
        lista(14.6, 0.07); dientes(14.68); P.moldura(m, [[0, 14.8], [W, 14.8]], [[0, 0], [0.1, 0], [0.1, 0.06], [0, 0.06]], BARRO_C, { esq0: 1, esq1: 1 }); { const n = 12; for (let k = 0; k < n; k++) { const s = ((k + 0.5) * W) / n; P.caja(m, s - 0.1, s + 0.1, 14.86, 14.95, 0, 0.13, BARRO); P.caja(m, s - 0.13, s + 0.13, 14.95, 15.03, 0, 0.2, BARRO_C); } } P.moldura(m, [[0, 15.03], [W, 15.03]], [[0, 0], [0.24, 0], [0.24, 0.06], [0.28, 0.06], [0.28, 0.12], [0, 0.34]], BARRO_C, { esq0: 1, esq1: 1 });
        dientes(15.78); red(16.08, 7); rombos(16.92, 0.62, 6); dientes(17.76); red(18.06, 5); lista(18.6); rombos(18.8, 0.6, 7); rombos(19.4, 0.62, 7);
        for (const [q, z] of [[0.02, c - 0.53], [c + 0.53, W - 0.02]]) P.caja(m, q, z, 20.2, 20.255, 0, 0.04, BARRO_C); for (const e of [-1.72, 1.72]) { red(20.72, 15, c + e - 0.42, c + e + 0.42); rombos2(P, br, c + e, 22.3); }
        red(23.1, 8); dientes(23.95); rombos(24.12, 0.34, 9, false); lista(24.52, 0.04); dientes(26.3);
      });
      // alero, campana con su yugo y reloj
      P.con(m, LADRILLO, () => P.moldura(m, [[0, 26.45], [W, 26.45]], [[0, 0], [0.07, 0], [0.07, 0.06], [0.13, 0.06], [0.13, 0.12], [0.19, 0.12], [0.19, 0.19], [0, 0.2]], BARRO_C, { esq0: 1, esq1: 1 })); tejas(P, -0.22, W + 0.22, 26.68, 0.27, 0.22);
      { const b = P.en(c, 20.02, -0.42); m.con(MAT.metal, () => { torno(m, b, [[0.4, 0], [0.41, 0.04], [0.36, 0.13], [0.29, 0.3], [0.25, 0.5], [0.22, 0.62], [0.12, 0.7], [0.02, 0.72]], 18, '#4d5146'); torno(m, b, [[0.36, 0.13], [0.36, 0.01]], 18, '#1c1c18'); }); m.con(MAT.metal, () => { P.caja(m, c - 0.5, c + 0.5, 20.78, 20.84, -0.46, -0.38, '#8b8d8a'); P.caja(m, c - 0.2, c + 0.2, 20.84, 21.02, -0.48, -0.36, '#8f4a3a', 0.02); }); }
      if (frente) { const q = P.en(c, 25.32, 0); void q; const disco = (r0: number, r1: number, v0: number, v1: number, col: string) => { for (let k = 0; k < 28; k++) { const a = (k / 28) * 6.28319, b = ((k + 1) / 28) * 6.28319, e = (t: number, R: number, v: number) => P.en(c + Math.cos(t) * R, 25.32 + Math.sin(t) * R, v); m.quad(e(a, r0, v0), e(b, r0, v0), e(b, r1, v1), e(a, r1, v1), col, P.dir(Math.cos(a) * (v0 - v1) * 9, Math.sin(a) * (v0 - v1) * 9, 1)); } }; m.con(MAT.plastico, () => { disco(0, 0.42, 0.08, 0.08, '#b59c82'); disco(0.42, 0.45, 0.1, 0.1, '#5a4a40'); disco(0.45, 0.47, 0.1, 0, '#5a4a40'); for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; const u: P2 = [Math.cos(a), Math.sin(a)], e = (r0: number, w: number) => P.en(c + u[0] * r0 - u[1] * w, 25.32 + u[1] * r0 + u[0] * w, 0.085); m.quad(e(0.31, -0.014), e(0.39, -0.014), e(0.39, 0.014), e(0.31, 0.014), '#3b3029', P.n); } for (const [a, l, w] of [[2.2, 0.22, 0.02], [-0.9, 0.31, 0.014]]) { const u: P2 = [Math.cos(a), Math.sin(a)], e = (r0: number, z: number) => P.en(c + u[0] * r0 - u[1] * z, 25.32 + u[1] * r0 + u[0] * z, 0.09); m.quad(e(-0.05, -w), e(l, -w * 0.5), e(l, w * 0.5), e(-0.05, w), '#2a221d', P.n); } }); }
    }
    const ct = F((T0 + T1) / 2, (TN + TS) / 2), e = 0.27, q: P2[] = [F(T0 - e, TS + e), F(T1 + e, TS + e), F(T1 + e, TN - e), F(T0 - e, TN - e)]; q.forEach((a, k) => plano([[a, 26.68], [q[(k + 1) % 4], 26.68], [ct, 27.6]], TEJA_A)); plano([[q[0], 26.62], [q[1], 26.62], [q[2], 26.62], [q[3], 26.62]], BARRO, MAT.barro, [0, -1, 0]); void L;
    // machón de ladrillo con albardilla inclinada, entre la torre y la nave
    { const P = sur(18.6), x0 = T1, x1 = 6.1; P.con(m, LADRILLO, () => P.pano(m, [[x0, 9], [x1, 9], [x1, 13.35], [x0, 14.1]], [], 0, BARRO_C)); const E = este(x1, 18.6); E.con(m, LADRILLO, () => E.pano(m, cuadro(0, 1.6, 9, 13.35), [], 0, BARRO_C)); plano([[F(x0, 18.72), 14.18], [F(x1 + 0.14, 18.72), 13.4], [F(x1 + 0.14, 17), 13.4], [F(x0, 17), 14.18]], CORNISA, MAT.piedra); P.con(m, LABRADA, () => P.moldura(m, [[x0, 14.05], [x1 + 0.14, 13.27]], [[0, 0], [0.12, 0], [0.12, 0.13], [0, 0.13]], CORNISA, { tapas: true })); }
  }

  // ==================== nave mayor ====================
  {
    const NN = 7.2, NS = 17, H = 15.45, P = sur(NS), N = norte(NN, 25), O = oeste(0.15), v = [vano(6.9, 0.62, 11.75, 13.2, 12), vano(20, 0.68, 11, 12.6, 12)];
    paño(P, LADRILLO, cuadro(0.15, 25, 7, H), v, BARRO, 0.25); vidriera(P, 6.9, 0.62, 11.75, 13.2, -0.22); vidriera(P, 20, 0.68, 11, 12.6, -0.22); rosca(P, 20, 12.26, 0.36, 0.14, 0.03, 13); rosca(P, 6.9, 12.89, 0.33, 0.13, 0.03, 13);
    ladrillo(P, T1, 25, H, 0, 0); paño(N, LADRILLO, cuadro(0, 24.85, 6, H), [], BARRO); ladrillo(N, 0, 24.85, H, 0, 1);
    const cu = (NN + NS) / 2, CU = 17.85, al0 = H + 0.82; plano([[F(-0.1, NS + 0.62), al0], [F(25.6, NS + 0.62), al0], [F(25.6, cu), CU], [F(-0.1, cu), CU]], TEJA_A); plano([[F(-0.1, NN - 0.62), al0], [F(25.6, NN - 0.62), al0], [F(25.6, cu), CU], [F(-0.1, cu), CU]], TEJA_A);
    plano([[F(25, NN), H], [F(25, NS), H], [F(25, cu), CU - 0.1]], BARRO, MAT.piedra, [0.752, 0, -0.66]);
    // hastial de los pies: sillería hasta la albardilla, ladrillo encima, ventanal en arco, óculos cegados y ventana con reja
    const ven = vano(10.9, 1.35, 7.35, 9.95, 18), rej = cuadro(11.7, 12.75, 3.75, 5), HS = 8.75;
    const corta = (h: number) => { const y = 9.95 - 0.675; return h < y ? 0.675 : Math.sqrt(Math.max(0, 0.675 ** 2 - (h - y) ** 2)); };
    paño(O, SILLAR, [[NN, -1.4], [TN, -1.4], [TN, HS], [10.9 + corta(HS), HS], [10.9 + corta(HS), 7.35], [10.9 - corta(HS), 7.35], [10.9 - corta(HS), HS], [NN, HS]], [rej], PIEDRA, 0.3);
    const enArco = ven.filter(([, h]) => h > HS); paño(O, LADRILLO, [[NN, HS], [10.9 - corta(HS), HS], ...[...enArco].reverse(), [10.9 + corta(HS), HS], [TN, HS], [TN, H + 0.75], [cu, CU - 0.12], [NN, H + 0.55]], [], BARRO);
    O.con(m, LADRILLO, () => { O.derrame(m, ven, 0, -0.32, BARRO_C); }); rosca(O, 10.9, 9.275, 0.69, 0.16, 0.035, 21); m.con(MAT.vidrio, () => O.fondo(m, ven, -0.32, '#574c42')); m.con(MAT.metal, () => { for (const s of [10.9 - 0.012]) O.rect(m, s, s + 0.03, 7.35, 9.9, -0.29, HIERRO); O.rect(m, 10.25, 11.55, 8.25, 8.29, -0.29, HIERRO); O.rect(m, 10.25, 11.55, 9.1, 9.14, -0.29, HIERRO); });
    O.con(m, LABRADA, () => { O.imposta(m, [[NN, 0], [10.9 - 0.85, 0]], [[0, 0], [0.06, 0.02], [0.08, 0.07], [0, 0.2]], HS - 0.05, PORTADA); O.imposta(m, [[10.9 + 0.85, 0], [TN, 0]], [[0, 0], [0.06, 0.02], [0.08, 0.07], [0, 0.2]], HS - 0.05, PORTADA); });
    for (const [h, rr, col] of [[12.75, 0.62, CAL], [11.45, 0.5, '#d3b596']] as [number, number, string][]) { const q = arco(10.9, h, rr, 0, 6.28319, 28).slice(0, 28); O.con(m, LABRADA, () => { O.pano(m, q, [], 0.03, col); O.derrame(m, q.map(([a, b]): P2 => [a, b]), 0, 0.03, col); }); O.con(m, LADRILLO, () => O.moldura(m, [...arco(10.9, h, rr, 3.14159, -3.14159, 28)], [[0, 0], [0.045, 0], [0.045, 0.11], [0, 0.11]], BARRO_C, { suave: true })); }
    O.con(m, LADRILLO, () => { for (const h of [13.7, 14.0]) for (let s = NN + 0.3; s < TN - 0.6; s += 0.19) esquinilla(O, s, h, 0.11, 0.07); for (let k = 0; k < 8; k++) for (let f = 0; f < 5; f++) for (const e of [-1, 1]) { const s = NN + 0.75 + k * 0.85 + e * (f / 4) * 0.4; if (s < TN - 0.4) O.caja(m, s - 0.07, s + 0.07, 14.25 + f * 0.1, 14.31 + f * 0.1, 0, 0.045, BARRO_C); } });
    m.con(MAT.liso, () => O.fondo(m, rej, -0.3, '#33261c')); O.con(m, LABRADA, () => { O.moldura(m, [[11.7, 3.75], [11.7, 5], [12.75, 5], [12.75, 3.75]], [[0, 0], [0.03, 0], [0.03, 0.14], [0, 0.14]], PORTADA, { cerrado: true }); }); d.con(MAT.metal, () => { for (let k = 0; k <= 8; k++) tubo(d, [O.en(11.72 + k * 0.126, 3.75, -0.08), O.en(11.72 + k * 0.126, 5, -0.08)], 0.012, '#4a3a30', 4); for (let k = 1; k < 5; k++) tubo(d, [O.en(11.7, 3.75 + k * 0.25, -0.07), O.en(12.75, 3.75 + k * 0.25, -0.07)], 0.011, '#4a3a30', 4); });
    // media caña de ladrillo entre la nave y la torre, de la calle al alero
    { const c = O.en(TN - 0.05, 0, 0.02); O.con(m, LADRILLO, () => torno(m, c, [[0.24, -1.4], [0.24, 14.6], [0.3, 14.65], [0.3, 14.8], [0, 15]], 12, BARRO_C)); }
    // vuelo del tejado sobre el hastial
    O.con(m, LADRILLO, () => { const p: P2[] = [[0, 0], [0.08, 0], [0.08, 0.07], [0.16, 0.07], [0.16, 0.15], [0, 0.16]]; O.moldura(m, [[NN - 0.1, H + 0.56], [cu, CU - 0.14], [TN, H + 0.76 + 0.16]], p, BARRO_C); });
  }
  // quiebros entre los planos de poniente
  { const P = sur(7.2), Q = pl(F(0.15, TN), F(T0, TN)), Z = pl(F(S0, TS), F(T0, TS)); paño(P, SILLAR, cuadro(0, 0.15, -1.4, 6.95), [], PIEDRA); paño(Q, LADRILLO, cuadro(0, 0.1, -1.4, 16), [], BARRO); Q.con(m, LADRILLO, () => Q.rect(m, 0, 0.1, -1.4, 16, 0, BARRO)); Z.con(m, SILLAR, () => Z.rect(m, 0, 0.25, -1.4, 8.4, 0, PIEDRA)); const R = sur(TS); paño(R, SILLAR, cuadro(T0, S0, -1.4, 8.4), [], PIEDRA); plano([[F(-0.78, 7.22), 7.72], [F(0.15, 7.22), 7.72], [F(0.15, 7.22), 10.2]], CORNISA, MAT.piedra, [0.66, 0, 0.752]); }
  // linternas de las capillas
  for (const s of [8.1, 12.7, 17.4, 22.1]) linterna(s, 20.4, 9.35, 0.98, 1.85, 0.3, 0.5);

  // ==================== capillas del norte ====================
  {
    const N = norte(0, 25), a = (s: number) => 25 - s, H = 6.95, O = oeste(0), E = este(25, 2.1);
    // zócalo alto de mampostería con el arco de ladrillo cegado; encima, hiladas de sillería
    const ar = vano(a(11.4), 1.5, -1.3, 2.9, 18); mampuesto(N, cuadro(0, 25, -1.4, 3.35), [ar], '#c9b193', 0.12); m.marco = { ox: N.a[0], oz: N.a[1], ux: N.u[0], uz: N.u[2], tipo: 2, L: N.L, g: N.cota }; N.fondo(m, ar, -0.12, '#c2a184'); m.marco = null; rosca(N, a(11.4), 2.15, 0.76, 0.42, 0.015, 31);
    N.con(m, LADRILLO, () => { for (const e of [-1, 1]) { const x = a(11.4) + e * 0.97; N.caja(m, x - 0.21, x + 0.21, -1.35, 2.15, 0, 0.014, BARRO); } }); m.con(MAT.plastico, () => N.caja(m, a(11.4) - 0.26, a(11.4) + 0.26, 1.35, 2.1, -0.12, -0.09, '#dddad4', 0.006)); d.con(MAT.plastico, () => { for (let k = 0; k < 13; k++) N.rect(d, a(11.4) - 0.2 + 0.03 * al(k), a(11.4) + 0.2 - 0.05 * al(k + 9), 1.42 + k * 0.047, 1.436 + k * 0.047, -0.088, '#6f7480'); });
    paño(N, SILLAR, cuadro(0, 25, 3.35, H), [], PIEDRA); paño(O, SILLAR, cuadro(0, 7.2, -1.4, H), [], PIEDRA); paño(E, SILLAR, cuadro(0, 2.1, -1.4, H), [], PIEDRA);
    N.con(m, APLANTILLADO, () => N.moldura(m, [[0, H], [25, H]], NACELA, CORNISA, { esq0: 1, esq1: 1 })); O.con(m, APLANTILLADO, () => O.moldura(m, [[0, H], [7.2, H]], NACELA, CORNISA, { esq0: 1, tapas: true })); E.con(m, APLANTILLADO, () => E.moldura(m, [[0, H], [2.1, H]], NACELA, CORNISA, { esq1: 1 }));
    const h = H + 0.84, v = 0.78; canto(N, -v, 25 + v, h, v); tejas(N, -v, 25 + v, h, v); canto(O, -v, 7.3, h, v); tejas(O, -v, 7.3, h, v); plano([[F(-v, -v), h], [F(25, -v), h], [F(25, 7.2), 10.2], [F(0.15, 7.2), 10.2]], TEJA_A); plano([[F(-v, -v), h], [F(0.15, 7.2), 10.2], [F(-v, 7.2), h + 0.1]], TEJA_A);
    for (const s of [5.8, 11.3, 16.8, 22]) linterna(s, 4.2, 9, 0.98, 1.85, 0.3, 0.5);
    farolPared(N, a(9.9), 4.5); farolPared(O, 2.6, 4.7);
    O.con(m, LABRADA, () => O.caja(m, 6.05, 6.4, 6.35, 6.6, 0, 0.012, YESO, 0.004));
  }

  // ==================== crucero, cimborrio y cabecera ====================
  {
    const a = 25, b = 34.5, H = 13.75, ZO = 2.45, zoc: P2[] = [[0, 0], [0.1, 0], [0.1, 0.12], [0.05, 0.2], [0, 0.24]], Sx = sur(21.9), Nx = norte(2.1, b), Ox = oeste(a), Ex = este(b, 21.9);
    for (const [P, x0, x1, c] of [[Sx, a, b, 30], [Nx, 0, b - a, b - 29.7]] as [Plano, number, number, number][]) {
      const hu = vano(c, 0.95, 8.6, 11.35, 16), md = vano(c, 1.15, 8.45, 11.45, 16); paño(P, SILLAR, cuadro(x0, x1, -1.4, H), [md], PIEDRA, 0.16); P.con(m, LABRADA, () => { P.pano(m, md, [hu], -0.16, PORTADA, 0.22); P.caja(m, c - 0.62, c + 0.62, 8.33, 8.45, 0, 0.05, PORTADA, 0.01); }); vidriera(P, c, 0.95, 8.6, 11.35, -0.36, P === Nx ? '#5b7386' : '#5d6d5f');
      P.con(m, LABRADA, () => P.imposta(m, [[x0, 0], [x1, 0]], zoc, ZO, PIEDRA)); P.con(m, SILLAR, () => P.rect(m, x0, x1, -1.4, ZO, 0.05, PIEDRA)); ladrillo(P, x0, x1, H, 1, 1);
    }
    paño(Ox, SILLAR, cuadro(2.1, 21.9, 6, H), [], PIEDRA); ladrillo(Ox, 2.1, 6.4, H, 1, 0); ladrillo(Ox, 17.7, 21.9, H, 0, 1); paño(Ex, SILLAR, cuadro(0, 19.8, 5, H), [], PIEDRA); ladrillo(Ex, 0, 19.8, H, 1, 1);
    const v = 0.62, h = H + 0.82, m0 = (a + b) / 2, hc = 16.1, p = F(m0, 6.8), q = F(m0, 17.2); plano([[F(a - v, 2.1 - v), h], [F(a - v, 21.9 + v), h], [q, hc], [p, hc]], TEJA_A); plano([[F(b + v, 2.1 - v), h], [F(b + v, 21.9 + v), h], [q, hc], [p, hc]], TEJA_A); plano([[F(a - v, 21.9 + v), h], [F(b + v, 21.9 + v), h], [q, hc]], TEJA_A); plano([[F(a - v, 2.1 - v), h], [F(b + v, 2.1 - v), h], [p, hc]], TEJA_A);
    linterna(29.4, 12, 16, 1.85, 2.5, 0.42, 0.85, true);
    // cabecera y sacristías (estimadas sobre el láser)
    const c = 42.5, HP = 10.6, Pe = este(c, 17.5), Ps = sur(17.5), Pn = norte(6.5, c); paño(Pe, SILLAR, cuadro(0, 11, -1.4, HP), [], PIEDRA); paño(Ps, SILLAR, cuadro(b, c, 5, HP), [], PIEDRA); paño(Pn, SILLAR, cuadro(0, c - b, 5, HP), [], PIEDRA); paño(Ps, SILLAR, cuadro(42.3, c, -1.4, 5), [], PIEDRA); paño(Pn, SILLAR, cuadro(0, 0.2, -1.4, 5), [], PIEDRA); ladrillo(Pe, 0, 11, HP, 1, 1); ladrillo(Ps, b, c, HP, 0, 1); ladrillo(Pn, 0, c - b, HP, 1, 0);
    const hp = HP + 0.82, k = F(37.5, 12), k0 = F(b, 12), e = F(c + v, 17.5 + v), f = F(c + v, 6.5 - v); plano([[F(b, 17.5 + v), hp], [e, hp], [k, 13], [k0, 13]], TEJA_A); plano([[F(b, 6.5 - v), hp], [f, hp], [k, 13], [k0, 13]], TEJA_A); plano([[e, hp], [f, hp], [k, 13]], TEJA_A);
    const HB = 6.1, hb = HB + 0.82; for (const [P, x0, x1] of [[Sx, b, 42.4], [norte(2.1, 42.4), 0, 42.4 - b]] as [Plano, number, number][]) { const izq = P === Sx, hu = cuadro(izq ? 37.6 : 3.2, izq ? 38.3 : 3.9, 4.2, 5.2); paño(P, SILLAR, cuadro(x0, x1, -1.4, HB), [hu], PIEDRA, 0.2); m.con(MAT.vidrio, () => P.fondo(m, hu, -0.2, '#3c3a36')); P.con(m, LABRADA, () => P.imposta(m, [[x0, 0], [x1, 0]], zoc, ZO, PIEDRA)); P.con(m, SILLAR, () => P.rect(m, x0, x1, -1.4, ZO, 0.05, PIEDRA)); ladrillo(P, x0, x1, HB, izq ? 0 : 1, izq ? 1 : 0); }
    for (const [t0, t1, g] of [[21.9, 17.5, 1], [6.5, 2.1, -1]]) { const P = este(42.4, t0); paño(P, SILLAR, cuadro(0, t0 - t1, -1.4, HB), [], PIEDRA); ladrillo(P, 0, t0 - t1, HB, g > 0 ? 1 : 0, g > 0 ? 0 : 1); const te = g > 0 ? 21.9 + v : 2.1 - v, ti = g > 0 ? 17.5 : 6.5; plano([[F(b, te), hb], [F(42.4 + v, te), hb], [F(42.4 + v, ti), hb + 1.2], [F(b, ti), hb + 1.2]], TEJA_A); }
    farolPared(Sx, 37, 4.6);
  }

  // Contorno para que no se atraviesen las paredes.
  const r = ([[S0, 23.9], [S1, 23.9], [S1, 21.9], [42.5, 21.9], [42.5, 2.1], [25, 2.1], [25, 0], [0, 0], [0, 19.5], [S0, 19.5]] as P2[]).map(([s, t]) => F(s, t)); r.forEach((a, k) => seg.push([...a, ...r[(k + 1) % r.length]]));
  return seg;
}

/** Zigzag corto de los paños altos de la torre. */
function rombos2(_P: Plano, br: (s: number, h: number, w?: number, v?: number, a?: number) => void, s: number, h: number) { for (let k = 0; k < 2; k++) for (let f = 0; f < 5; f++) for (const e of [-1, 1]) br(s - 0.22 + k * 0.44 + e * (f / 4) * 0.2, h + 0.4 - f * 0.085, 0.12); }
