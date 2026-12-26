/** Muro de contención de la A-2306 bajo la calle Castillo, con su pretil, la escalera, las dos puertas del pie y el pasamanos del tramo sur.
 *  Visto en Street View (enero de 2025); trazado leído en la foto aérea del PNOA y desnivel del modelo del terreno, que coincide con lo visto (3,6 m en la entrada del pueblo, de 5 a 6 m en la curva).
 *  SIN PONER: la barandilla negra de detrás del pretil, en el extremo norte (se ve, pero no se puede situar).
 *  SEGUNDO MURO, pasado el cruce de Las Costeras, bajo la calle Malta: extremos leídos en Street View, línea intermedia en la aérea, altos estimados (1,2 m sobre la carretera al inicio, 2,5 m hacia z = 263, 1,9 m al final). El murete que lo sigue y la separación de las balizas verdes son estimados.
 * ESTIMADO: el alto exacto en cada punto, el número de peldaños y el ancho de la escalera (1,3 m, de la aérea). La línea la pone scripts/retoques.json, "muro": ahí se parte también el terreno. */
import { alturaPartida, azar, registrarSuelo, type Datos } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { type P2, tubo } from './obra';

const ARRIBA: V3 = [0, 1, 0], PIEDRA = '#b3a08f', HORMI = '#8b8684', LISO = '#c3beb4', PRETIL1 = 0.7, GRUESO = 0.32;
/** Escalera pegada al muro: pie y salida por el lado del muro, y ancho. */
const ESC = { pie: [63.33, 134.97] as P2, alto: [58.05, 128] as P2, w: 1.3, n: 28 };

type Cuatro = [number, number, number, number];
const largo = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const partida = (d: Datos) => { const s = d.casco.salto!; return (x: number, z: number, alto: boolean) => alturaPartida(d.casco, s, x, z, alto); };
const escalera = (d: Datos) => {
  const h = partida(d), { pie: a, alto: b, w } = ESC, L = largo(a, b), t: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: P2 = [-t[1], t[0]], y0 = h(a[0] + n[0] * w, a[1] + n[1] * w, false), y1 = h(b[0] - n[0] * 0.6, b[1] - n[1] * 0.6, true);
  return { a, b, w, L, t, n, y0, y1, en: (s: number, v: number, y: number): V3 => [a[0] + t[0] * s + n[0] * v, y, a[1] + t[1] * s + n[1] * v] };
};

/** La escalera se sube andando. */
export function preparaMuro(d: Datos) {
  if (!d.casco.salto) return;
  const e = escalera(d), q = [e.en(-1.2, -0.4, 0), e.en(e.L + 1.3, -0.4, 0), e.en(e.L + 1.3, e.w, 0), e.en(-1.2, e.w, 0)], xs = q.map((p) => p[0]), zs = q.map((p) => p[2]);
  const local = (x: number, z: number): P2 => [(x - e.a[0]) * e.t[0] + (z - e.a[1]) * e.t[1], (x - e.a[0]) * e.n[0] + (z - e.a[1]) * e.n[1]];
  registrarSuelo(d, { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), dentro: (x, z) => { const [s, v] = local(x, z); return s > -0.2 && s < e.L + 1.2 && v > (s > e.L ? -0.45 : 0) && v < e.w; }, y: (x, z) => e.y0 + (e.y1 - e.y0) * Math.max(0, Math.min(1, local(x, z)[0] / e.L)) }, true);
}

export function mallaMuro(d: Datos, m: Malla, fino: Malla): Cuatro[] {
  if (!d.casco.salto) return [];
  const h = partida(d), S = d.casco.salto.p, seg: Cuatro[] = [], L: P2[] = []; for (let k = 0; k < S.length; k += 2) L.push([S[k], S[k + 1]]);
  // Puntos cada metro, con la normal hacia la carretera compartida entre tramos.
  const P: { p: P2; n: P2; s: number; k: number }[] = [], HU = d.casco.salto.hueco ?? -1; let s0 = 0;
  const nor = (k: number): P2 => { const a = L[Math.max(0, Math.min(L.length - 2, k))], b = L[Math.max(0, Math.min(L.length - 2, k)) + 1], l = largo(a, b); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  L.slice(0, -1).forEach((a, k) => { const b = L[k + 1], l = largo(a, b), n = Math.max(1, Math.round(l)); for (let i = 0; i < n + (k === L.length - 2 ? 1 : 0); i++) { const t = i / n, u = nor(k - 1), v = nor(k), w = nor(k + 1), f = t < 0.5 ? 0.5 + t : 1.5 - t, o = t < 0.5 ? u : w, x = v[0] * f + o[0] * (1 - f), z = v[1] * f + o[1] * (1 - f), g = Math.hypot(x, z); P.push({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n: [x / g, z / g], s: s0 + l * t, k }); } s0 += l; });
  const e = escalera(d), hueco = (q: P2) => { const s = (q[0] - e.a[0]) * e.t[0] + (q[1] - e.a[1]) * e.t[1], v = Math.abs((q[0] - e.a[0]) * e.n[0] + (q[1] - e.a[1]) * e.n[1]); return v < 1 && s > e.L - 0.1 && s < e.L + 1.25; };
  const Q = P.map((q) => { const [x, z] = q.p, a = h(x - q.n[0] * 0.05, z - q.n[1] * 0.05, true), b = h(x + q.n[0] * 0.3, z + q.n[1] * 0.3, false); return { ...q, a, b, e: (v: number, y: number): V3 => [x + q.n[0] * v, y, z + q.n[1] * v] }; });
  for (let k = 0; k + 1 < Q.length; k++) {
    if (Q[k].k === HU) continue;
    const A = Q[k], B = Q[k + 1], dos = HU >= 0 && A.k > HU, PRETIL = dos ? 0.9 : PRETIL1, l = B.s - A.s, mira: V3 = [A.n[0], 0, A.n[1]], atras: V3 = [-A.n[0], 0, -A.n[1]], G = GRUESO / 2, abierto = hueco([(A.p[0] + B.p[0]) / 2, (A.p[1] + B.p[1]) / 2]);
    // Mampostería grande, con la cara algo echada hacia dentro.
    const c = matiz(PIEDRA, 0.5, 0).clone(), pa = Math.max(0, A.a - A.b) * 0.05, pb = Math.max(0, B.a - B.b) * 0.05;
    const u0 = A.s % 60; // el largo se guarda en 16 bits: más allá de 80 m la piedra salía lisa
    m.marco = { ox: A.p[0] - ((B.p[0] - A.p[0]) / l) * u0, oz: A.p[1] - ((B.p[1] - A.p[1]) / l) * u0, ux: (B.p[0] - A.p[0]) / l, uz: (B.p[1] - A.p[1]) / l, tipo: 52, L: l, g: A.b, g1: B.b };
    // Banda parda bajo el pretil: solo en el extremo norte, donde se ve en la foto.
    const cae = (q: typeof A, pq: number, y: number) => q.e(G + pq * Math.max(0, (q.a - y) / Math.max(0.1, q.a - q.b)), y), corte = (q: typeof A) => Math.max(q.b - 0.1, q.a - 0.75 - 0.35 * azar(Math.round(q.s) * 3 + 1)), ya = corte(A), yb = corte(B), claro = '#' + c.getHexString(), oscuro = '#' + c.clone().multiplyScalar(A.p[1] < 118 ? 0.6 : 0.93).getHexString();
    m.quad(A.e(G + pa, A.b - 0.15), B.e(G + pb, B.b - 0.15), cae(B, pb, yb), cae(A, pa, ya), c, mira);
    m.triC(cae(A, pa, ya), cae(B, pb, yb), B.e(G, B.a + 0.02), claro, claro, oscuro, mira); m.triC(cae(A, pa, ya), B.e(G, B.a + 0.02), A.e(G, A.a + 0.02), claro, oscuro, oscuro, mira); m.marco = null;
    if (!abierto) {
      const t = 0.09; m.con(MAT.hormigon, () => {
        const f = matiz(HORMI, azar(k * 5 + 1), 0.05).clone(); if (dos || azar(k * 7 + 4) > 0.72) f.multiplyScalar(0.78); // a trozos, ennegrecido
        m.quad(A.e(G + 0.01, A.a), B.e(G + 0.01, B.a), B.e(G + 0.01, B.a + PRETIL - t), A.e(G + 0.01, A.a + PRETIL - t), f, mira); m.quad(A.e(-G, A.a - 0.15), B.e(-G, B.a - 0.15), B.e(-G, B.a + PRETIL - t), A.e(-G, A.a + PRETIL - t), f, atras);
        for (const [v, w] of [[G + 0.03, mira], [-G - 0.02, atras]] as [number, V3][]) m.quad(A.e(v, A.a + PRETIL - t), B.e(v, B.a + PRETIL - t), B.e(v, B.a + PRETIL), A.e(v, A.a + PRETIL), LISO, w);
        m.quad(A.e(G + 0.03, A.a + PRETIL), B.e(G + 0.03, B.a + PRETIL), B.e(-G - 0.02, B.a + PRETIL), A.e(-G - 0.02, A.a + PRETIL), LISO, ARRIBA);
        const cabo = (q: typeof A, u: 1 | -1) => m.quad(q.e(G + 0.03, q.a - 0.1), q.e(-G - 0.02, q.a - 0.1), q.e(-G - 0.02, q.a + PRETIL), q.e(G + 0.03, q.a + PRETIL), f, [((B.p[0] - A.p[0]) / l) * u, 0, ((B.p[1] - A.p[1]) / l) * u]);
        if (!k || Q[k - 1].k === HU || hueco([(Q[k - 1].p[0] + A.p[0]) / 2, (Q[k - 1].p[1] + A.p[1]) / 2])) cabo(A, -1);
        if (k + 2 === Q.length || B.k === HU || hueco([(Q[k + 2].p[0] + B.p[0]) / 2, (Q[k + 2].p[1] + B.p[1]) / 2])) cabo(B, 1);
      });
      seg.push([...A.p, ...B.p]);
    }
  }
  // Entre los dos muros la calle se parte en dos láminas y quedaba una rendija de luz: la tapa una tira del mismo hormigón.
  if (HU >= 0) { const T = Q.filter((q) => q.k === HU), Z = Q.find((q) => q.k === HU + 1); if (Z) T.push(Z); m.con(MAT.hormigon, () => { for (let k = 0; k + 1 < T.length; k++) for (let i = 0; i < 4; i++) {
    const en = (t: number, v: number, alto: boolean): V3 => { const x = T[k].p[0] + (T[k + 1].p[0] - T[k].p[0]) * t + T[k].n[0] * v, z = T[k].p[1] + (T[k + 1].p[1] - T[k].p[1]) * t + T[k].n[1] * v; return [x, h(x, z, alto) + 0.155, z]; };
    m.quad(en(i / 4, 0.2, false), en((i + 1) / 4, 0.2, false), en((i + 1) / 4, -0.2, true), en(i / 4, -0.2, true), '#8c8377', ARRIBA);
  } }); }
  // Escalera: peldaños macizos entre el muro y un murete exterior de piedra con el remate inclinado.
  const H = (e.y1 - e.y0) / ESC.n, T = e.L / ESC.n, g0 = Math.min(e.y0, h(e.en(e.L, e.w, 0)[0], e.en(e.L, e.w, 0)[2], false)) - 0.3, dir: V3 = [-e.t[0], 0, -e.t[1]], fuera: V3 = [e.n[0], 0, e.n[1]], dentro: V3 = [-e.n[0], 0, -e.n[1]], mu = 0.3, W = e.w + mu;
  m.con(MAT.hormigon, () => { for (let k = 0; k < ESC.n; k++) { const s = k * T, y = e.y0 + (k + 1) * H, c = matiz('#a9a196', azar(k * 11 + 2), 0.06).clone(); m.quad(e.en(s, -0.1, y - H - (k ? 0 : 0.2)), e.en(s, e.w, y - H - (k ? 0 : 0.2)), e.en(s, e.w, y), e.en(s, -0.1, y), c, dir); m.quad(e.en(s, -0.1, y), e.en(s, e.w, y), e.en(s + T, e.w, y), e.en(s + T, -0.1, y), c, ARRIBA); } m.quad(e.en(e.L, -0.6, e.y1), e.en(e.L, e.w, e.y1), e.en(e.L + 1.2, e.w, e.y1), e.en(e.L + 1.2, -0.6, e.y1), '#a9a196', ARRIBA); });
  const y = (s: number) => e.y0 + (e.y1 - e.y0) * Math.min(1, Math.max(0, s / e.L)) + 0.75, trozos = [0, 0.25, 0.5, 0.75, 1].map((f) => f * e.L).concat(e.L + 1.2 + mu);
  const o = e.en(0, 0, 0); m.marco = { ox: o[0], oz: o[2], ux: e.t[0], uz: e.t[1], tipo: 52, L: e.L, g: undefined as unknown as number };
  for (let k = 0; k + 1 < trozos.length; k++) { const [s, t] = [trozos[k], trozos[k + 1]]; m.quad(e.en(s, W + 0.12, g0), e.en(t, W + 0.12, g0), e.en(t, W, y(t)), e.en(s, W, y(s)), PIEDRA, fuera); m.quad(e.en(s, e.w, y(s) - 1), e.en(t, e.w, y(t) - 1), e.en(t, e.w, y(t)), e.en(s, e.w, y(s)), PIEDRA, dentro); }
  const F = e.L + 1.2; m.marco = { ox: o[0], oz: o[2], ux: e.n[0], uz: e.n[1], tipo: 52, L: W, g: undefined as unknown as number };
  m.quad(e.en(F + mu, 0, g0), e.en(F + mu, W + 0.12, g0), e.en(F + mu, W, y(F)), e.en(F + mu, 0, y(F)), PIEDRA, [e.t[0], 0, e.t[1]]); m.quad(e.en(F, 0.1, y(F) - 1), e.en(F, e.w, y(F) - 1), e.en(F, e.w, y(F)), e.en(F, 0.1, y(F)), PIEDRA, dir);
  m.quad(e.en(0, e.w, e.y0 - 0.3), e.en(0, W + 0.12, e.y0 - 0.3), e.en(0, W, y(0)), e.en(0, e.w, y(0)), PIEDRA, dir); m.marco = null;
  m.con(MAT.hormigon, () => { for (let k = 0; k + 1 < trozos.length; k++) { const [s, t] = [trozos[k], trozos[k + 1]]; m.quad(e.en(s, e.w - 0.03, y(s) + 0.01), e.en(t, e.w - 0.03, y(t) + 0.01), e.en(t, W + 0.03, y(t) + 0.01), e.en(s, W + 0.03, y(s) + 0.01), LISO, ARRIBA); for (const [v, w] of [[e.w - 0.03, dentro], [W + 0.03, fuera]] as [number, V3][]) m.quad(e.en(s, v, y(s) - 0.07), e.en(t, v, y(t) - 0.07), e.en(t, v, y(t) + 0.01), e.en(s, v, y(s) + 0.01), LISO, w); } m.quad(e.en(F, 0, y(F) + 0.01), e.en(F + mu, 0, y(F) + 0.01), e.en(F + mu, W, y(F) + 0.01), e.en(F, W, y(F) + 0.01), LISO, ARRIBA); });
  const sg = (a: V3, b: V3) => seg.push([a[0], a[2], b[0], b[2]]); sg(e.en(0, W, 0), e.en(F + mu, W, 0)); sg(e.en(F + mu, W, 0), e.en(F + mu, -0.1, 0));
  // Puerta pequeña y oscura al pie, con dintel de hormigón, y tubo gris de desagüe.
  const cerca = (x: number, z: number) => Q.reduce((a, q) => (largo(q.p, [x, z]) < largo(a.p, [x, z]) ? q : a), Q[0]), D = cerca(56.2, 123.3), u: P2 = [-D.n[1], D.n[0]], pt = (s: number, y: number, v: number): V3 => { const r = D.e(GRUESO / 2 + v + 0.3 * (1 - y / Math.max(1, D.a - D.b)), D.b + y); return [r[0] + u[0] * s, r[1], r[2] + u[1] * s]; }, ma: V3 = [D.n[0], 0.05, D.n[1]];
  fino.con(MAT.metal, () => fino.quad(pt(-0.42, -0.05, 0.03), pt(0.42, -0.05, 0.03), pt(0.42, 1.65, 0.03), pt(-0.42, 1.65, 0.03), '#3b322d', ma));
  fino.con(MAT.hormigon, () => fino.quad(pt(-0.62, 1.65, 0.05), pt(0.62, 1.65, 0.05), pt(0.62, 1.87, 0.05), pt(-0.62, 1.87, 0.05), HORMI, ma));
  const R = cerca(28.6, 100.1); fino.con(MAT.plastico, () => tubo(fino, [R.e(0.1, R.b + 0.35), R.e(GRUESO / 2 + 0.28, R.b + 0.33)], 0.08, '#8d9194', 10));
  // Hueco de puerta con la hoja de madera vieja, bajo la curva sur.
  { const V = cerca(62.2, 151.1), w: P2 = [-V.n[1], V.n[0]], f = (a: number, y: number, v: number): V3 => { const r = V.e(GRUESO / 2 + v + 0.05 * (V.a - V.b - y), V.b + y); return [r[0] + w[0] * a, r[1], r[2] + w[1] * a]; }, u3: V3 = [V.n[0], 0.05, V.n[1]];
    fino.con(MAT.liso, () => fino.quad(f(-0.88, -0.1, 0.02), f(0.88, -0.1, 0.02), f(0.88, 2.3, 0.02), f(-0.88, 2.3, 0.02), '#1d1916', u3));
    fino.con(MAT.madera, () => { for (let k = 0; k < 8; k++) { const a = -0.82 + k * 0.2, c = matiz('#7b6a58', azar(k * 13 + 5), 0.12).clone(), o = k * 0.012; fino.quad(f(a, 0.02 - o, 0.045), f(a + 0.185, 0.02 - o, 0.045), f(a + 0.185, 2.16 - o, 0.045), f(a, 2.16 - o, 0.045), c, u3); } });
    fino.con(MAT.hormigon, () => fino.quad(f(-1.1, 2.3, 0.04), f(1.1, 2.3, 0.04), f(1.1, 2.56, 0.04), f(-1.1, 2.56, 0.04), HORMI, u3)); }
  // Pasamanos de un tubo gris sobre el pretil, en el tramo final. No se sabe dónde empieza: en (48,186) ya no se ve.
  const pasamanos = (Z: typeof Q, PRETIL: number, alza: number) => fino.con(MAT.metal, () => { for (let k = 0; k + 1 < Z.length; k++) tubo(fino, [Z[k].e(0, Z[k].a + PRETIL + alza), Z[k + 1].e(0, Z[k + 1].a + PRETIL + alza)], 0.022, '#8f9498', 6); Z.forEach((q, k) => { if (k % 2 === 0 || k === Z.length - 1) tubo(fino, [q.e(0, q.a + PRETIL - 0.02), q.e(0, q.a + PRETIL + alza)], 0.016, '#8f9498', 5); }); });
  pasamanos(Q.filter((q) => q.p[1] > 190 && (HU < 0 || q.k <= HU) && q.p[1] < 219.4), PRETIL1, 0.22);
  if (HU >= 0) {
    const Z = Q.filter((q) => q.k > HU), fin = Z[Z.length - 1]; pasamanos(Z, 0.9, 0.13);
    // Murete liso que sigue al muro hacia el sur, sin partir el terreno.
    const M: P2[] = [fin.p, [21.2, 275], [22.9, 280.2]], g = 0.12;
    for (let k = 0; k + 1 < M.length; k++) { const [a, b] = [M[k], M[k + 1]], l = largo(a, b), n: P2 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], N = Math.ceil(l), pt = (t: number, v: number, y: number): V3 => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x + n[0] * v, h(x, z, false) + y, z + n[1] * v]; };
      m.con(MAT.hormigon, () => { for (let i = 0; i < N; i++) { const s = i / N, t = (i + 1) / N; for (const v of [g, -g]) m.quad(pt(s, v, -0.4), pt(t, v, -0.4), pt(t, v, 0.5), pt(s, v, 0.5), '#b5b1a8', [n[0] * Math.sign(v), 0, n[1] * Math.sign(v)]); m.quad(pt(s, g, 0.5), pt(t, g, 0.5), pt(t, -g, 0.5), pt(s, -g, 0.5), LISO, ARRIBA); } if (k) m.quad(pt(1, g, -0.4), pt(1, -g, -0.4), pt(1, -g, 0.5), pt(1, g, 0.5), '#b5b1a8', [-n[1], 0, n[0]]); });
      seg.push([...a, ...b]); }
    // Balizas verdes flexibles con dos bandas blancas, al pie. La separación (4 m) es estimada.
    const pie: P2[] = Z.filter((_, k) => k % 4 === 2).map((q) => [q.p[0] + q.n[0] * 0.85, q.p[1] + q.n[1] * 0.85]); pie.push([21.9, 274.8], [23.2, 278.6]);
    fino.con(MAT.plastico, () => pie.forEach(([x, z]) => { const y = h(x, z, false); for (const [a, b, c] of [[-0.05, 0.42, '#2f7d4f'], [0.42, 0.5, '#eef0ec'], [0.5, 0.58, '#2f7d4f'], [0.58, 0.66, '#eef0ec'], [0.66, 0.75, '#2f7d4f']] as [number, number, string][]) tubo(fino, [[x, y + a, z], [x, y + b, z]], 0.04, c, 8); }));
  }
  return seg;
}
