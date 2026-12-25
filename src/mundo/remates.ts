/** Remates de Capitán Godoy vistos en Street View (enero de 2025): tapia de tapial comido, palmera de la isleta y troncos de los árboles podados.
 *  Medidas tomadas de las fotos con la cámara ajustada a las esquinas del Catastro; los fondos y los relieves son estimados. */
import { Color } from 'three';
import { azar, type TipoTapia } from '../datos';
import { hojas } from './piezas';
import { MAT, type Malla, type V3 } from './malla';
import { tono, torno, tubo, type P2 } from './taller';

type Suelo = (x: number, z: number) => number;
const mezcla = (a: number, b: number, t: number) => a + (b - a) * t, suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Ruido continuo de 0 a 1. */
function ruido(x: number, y: number, sem: number) {
  const i = Math.floor(x), j = Math.floor(y), u = suave(0, 1, x - i), v = suave(0, 1, y - j), h = (a: number, b: number) => azar(a * 57 + b * 1031 + sem * 7919);
  return mezcla(mezcla(h(i, j), h(i + 1, j), u), mezcla(h(i, j + 1), h(i + 1, j + 1), u), v);
}

/** Tapial comido: por dentro mampostería, por fuera la torta de barro, que se hunde donde se ha caído y deja ver la piedra. Coronación desigual según `cimas`. */
export function tapialVivo(m: Malla, suelo: Suelo, pts: P2[], tt: TipoTapia, segs: [number, number, number, number][]) {
  const cimas = tt.cimas!, G = 0.27, larg = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1])), ac = larg.reduce((r, l) => [...r, r[r.length - 1] + l], [0]), T = ac[ac.length - 1];
  const nor = (k: number): P2 => [(pts[k + 1][1] - pts[k][1]) / larg[k], -(pts[k + 1][0] - pts[k][0]) / larg[k]];
  /** Punto y normal a `s` metros; en las esquinas, a inglete. */
  const pie = (s: number): { p: P2; n: P2; k: number } => {
    const k = Math.min(larg.length - 1, Math.max(0, ac.findIndex((a, i) => i > 0 && s <= a + 1e-6) - 1)), t = (s - ac[k]) / larg[k], a = pts[k], b = pts[k + 1], n = nor(k), e = t < 1e-4 && k > 0 ? k - 1 : t > 1 - 1e-4 && k + 1 < larg.length ? k + 1 : -1;
    let v = n; if (e >= 0) { const o = nor(e), q = Math.max(0.4, 1 + n[0] * o[0] + n[1] * o[1]); v = [(n[0] + o[0]) / q, (n[1] + o[1]) / q]; }
    return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n: v, k };
  };
  const cima = (s: number) => { let i = 0; while (i + 2 < cimas.length && s > cimas[i + 1][0]) i++; const [a, h] = cimas[i], [b, j] = cimas[i + 1]; return mezcla(h, j, Math.min(1, Math.max(0, (s - a) / (b - a)))) + 0.16 * (ruido(s * 1.7, 3, 5) - 0.5) + 0.11 * (ruido(s * 5.3, 9, 6) - 0.5); };
  const g = pts.map((p) => suelo(...p)), cota = (s: number) => { const { k } = pie(s); return mezcla(g[k], g[k + 1], (s - ac[k]) / larg[k]); };
  const columnas = (paso: number) => larg.flatMap((l, k) => { const n = Math.max(1, Math.round(l / paso)); return Array.from({ length: n }, (_, i) => ac[k] + (l * i) / n); }).concat(T);
  /** Cuánto falta de la torta de barro (más de 0: se ve la piedra). */
  const falta = (s: number, h: number) => { const cerca = suave(ac[1] - 0.25, ac[1] + 0.15, s); return 0.62 * ruido(s * 0.95, h * 1.25, 1) + 0.28 * ruido(s * 2.6, h * 3.1, 2) + 0.12 * ruido(s * 7, h * 7, 3) - 0.75 + 0.2 * suave(1.1, 0.3, h) * suave(3.2, 0.8, s) + 0.2 * Math.exp(-(((s - 4.3) / 1) ** 2) - ((h - 1.3) / 0.3) ** 2) + 0.62 * cerca * suave(0.45, 0.8, h + 0.25 * ruido(s * 1.6, 2, 44)); };
  const grieta = (s: number, h: number) => suave(0.035, 0, Math.abs(ruido(s * 1.3 + 0.5 * ruido(h * 3, s, 8), h * 0.9, 7) - 0.5));
  /** Bocados del tamaño de un puño a un palmo. */
  const hoyo = (s: number, h: number) => suave(0.52, 0.74, 0.65 * ruido(s * 2.7, h * 3.3, 41) + 0.35 * ruido(s * 6.5, h * 7.5, 42));
  /** Grano del tapial: terrones y chinas; a ratos queda la cara lisa del encofrado. */
  const terron = (s: number, h: number) => (0.55 * ruido(s * 10, h * 11, 45) + 0.45 * ruido(s * 19, h * 21, 46) - 0.5) * mezcla(0.35, 1, suave(0.35, 0.6, ruido(s * 0.9, h * 1.3, 47)));
  const piedra = (s: number, h: number) => G - 0.045 + 0.05 * (ruido(s * 4.2, h * 5.2, 11) - 0.5), barro = (s: number, h: number) => G + 0.012 + 0.05 * (ruido(s * 1.1, h * 1.4, 12) - 0.5) + 0.035 * (ruido(s * 5, h * 6, 13) - 0.5) + 0.05 * terron(s, h) - 0.13 * suave(-0.03, 0.09, falta(s, h)) - 0.05 * grieta(s, h) - 0.055 * hoyo(s, h);
  const mancha = (h: string) => new Color(h), PAL = mancha('#e2c49b'), MED = mancha('#dcb68f'), ROJ = mancha('#d1a57e'), OSC = mancha('#8a684b');
  // `w` exagera el relieve solo para el sombreado: así se nota el grano sin más triángulos.
  const malla = (lado: number, S: number[], filas: number, fondo: (s: number, h: number) => number, c: (s: number, h: number) => Color) => {
    const Q = S.map((s) => { const { p, n } = pie(s), y = cota(s), H = cima(s); return Array.from({ length: filas + 1 }, (_, j) => { const h = mezcla(-0.5, H, j / filas), d = lado * (fondo(s, h) - 0.07 * suave(H - 0.16, H, h)); const b = lado * G + (d - lado * G) * 1.7; return { v: [p[0] + n[0] * d, y + h, p[1] + n[1] * d] as V3, w: [p[0] + n[0] * b, y + h, p[1] + n[1] * b] as V3, q: c(s, h) }; }); });
    // Cara a cara, sin suavizar: los terrones quedan con el canto vivo.
    const N = (a: V3, b: V3, e: V3, i: number): V3 => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], r: V3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], { n } = pie(S[i]); return (r[0] * n[0] + r[2] * n[1]) * lado < 0 ? [-r[0], -r[1], -r[2]] : r; };
    // y a medias con la normal del vértice, para que de cerca no se vean los triángulos.
    const un = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, NV = Q.map((_, i) => Array.from({ length: filas + 1 }, (_, j) => { const i0 = Math.max(0, i - 1), i1 = Math.min(S.length - 1, i + 1), a = Q[i0][j].w, b = Q[i1][j].w, e = Q[i][Math.max(0, j - 1)].w, h = Q[i][Math.min(filas, j + 1)].w; return un(N(a, b, [a[0] + h[0] - e[0], a[1] + h[1] - e[1], a[2] + h[2] - e[2]], i)); }));
    const mz = (c: V3, i: number, j: number): V3 => { const q = un(c), v = NV[i][j]; return [q[0] * 0.48 + v[0] * 0.52, q[1] * 0.48 + v[1] * 0.52, q[2] * 0.48 + v[2] * 0.52]; };
    for (let i = 0; i + 1 < S.length; i++) { const { k } = pie((S[i] + S[i + 1]) / 2), u: P2 = [(pts[k + 1][0] - pts[k][0]) / larg[k], (pts[k + 1][1] - pts[k][1]) / larg[k]]; marco(k, u);
      for (let j = 0; j < filas; j++) { const A = Q[i][j], B = Q[i + 1][j], C = Q[i + 1][j + 1], D = Q[i][j + 1], a = N(A.w, B.w, C.w, i), b = N(A.w, C.w, D.w, i); m.triS(A.v, B.v, C.v, mz(a, i, j), mz(a, i + 1, j), mz(a, i + 1, j + 1), A.q, B.q, C.q); m.triS(A.v, C.v, D.v, mz(b, i, j), mz(b, i + 1, j + 1), mz(b, i, j + 1), A.q, C.q, D.q); } }
    m.marco = null; return Q;
  };
  let aparejo = 0; const marco = (k: number, u: P2) => { m.marco = aparejo ? { ox: pts[k][0], oz: pts[k][1], ux: u[0], uz: u[1], tipo: aparejo, L: larg[k], g: g[k] - 1.6, g1: g[k + 1] - 1.6 } : null; };
  // Manchas del barro: pálidas arriba, rojizas y pardas donde escurre el agua.
  const tierra = (s: number, h: number) => { const a = ruido(s * 0.6, h * 0.8, 21), b = ruido(s * 2.3, h * 0.7, 22), q = MED.clone().lerp(PAL, suave(0.48, 0.8, a)).lerp(ROJ, suave(0.5, 0.2, a)).lerp(ROJ, 0.5 * suave(0.6, 0.9, b)); return q.lerp(OSC, 0.5 * hoyo(s, h) + 0.55 * grieta(s, h) + 0.25 * suave(0.35, 0, h)).multiplyScalar(0.97 + 0.75 * terron(s, h)); };
  const LADO = -1, fina = columnas(0.065), gruesa = columnas(0.3);
  aparejo = 2; malla(LADO, gruesa, 9, piedra, (s, h) => tono(s < ac[1] - 0.3 ? '#c7a079' : '#ead9bd', ruido(s * 2, h * 2, 24), 0.1));
  aparejo = 0; m.con(MAT.barro, () => { malla(LADO, fina, 44, barro, tierra); malla(-LADO, gruesa, 7, (s, h) => barro(s, h) + 0.06, tierra);
    // Lomo de la coronación, comido y sin albardilla.
    for (let i = 0; i + 1 < fina.length; i++) { const e = (s: number, d: number, h: number): V3 => { const { p, n } = pie(s); return [p[0] + n[0] * d, cota(s) + cima(s) + h, p[1] + n[1] * d]; }, a = fina[i], b = fina[i + 1], l = (s: number) => 0.03 + 0.09 * ruido(s * 3.3, 1, 31), f = (s: number) => barro(s, cima(s)) - 0.07 + 0.01, q = tierra(a, 2.6); for (const v of [1, -1]) m.quad(e(a, v * (f(a) + (v === LADO ? 0 : 0.06)), -0.005), e(b, v * (f(b) + (v === LADO ? 0 : 0.06)), -0.005), e(b, 0, l(b)), e(a, 0, l(a)), q, [0, 1, 0]); }
    for (const [s, v] of [[0, -1], [T, 1]]) { const { p, n, k } = pie(s), y = cota(s), H = cima(s), u: V3 = [((pts[k + 1][0] - pts[k][0]) / larg[k]) * v, 0, ((pts[k + 1][1] - pts[k][1]) / larg[k]) * v], e = (d: number, h: number): V3 => [p[0] + n[0] * d, y + h, p[1] + n[1] * d]; m.quad(e(-G, -0.5), e(G, -0.5), e(G - 0.06, H), e(-G + 0.06, H), '#c9a681', u); } });
  // Piedras que asoman del barro y las que quedan sueltas arriba.
  const canto = (s: number, h: number, w: number, a: number, sale: number, c: string, r: number, sobre: boolean) => { const { p, n, k } = pie(s), u: P2 = [(pts[k + 1][0] - pts[k][0]) / larg[k], (pts[k + 1][1] - pts[k][1]) / larg[k]], y = cota(s) + h, N = 7, o = sobre ? 0 : LADO, e = (t: number, z: number, d: number): V3 => sobre ? [p[0] + u[0] * t + n[0] * z, y + d, p[1] + u[1] * t + n[1] * z] : [p[0] + u[0] * t + n[0] * o * d, y + z, p[1] + u[1] * t + n[1] * o * d], b = sobre ? -0.05 : G - 0.09, f = sobre ? a : G + sale, col = tono(c, r, 0.12);
    const R = Array.from({ length: N }, (_, i): P2 => { const g_ = (i / N) * 6.2832 + r, q = 0.78 + 0.34 * azar(r * 99 + i); return [Math.cos(g_) * w * q, Math.sin(g_) * (sobre ? w * 0.7 : a) * q]; }), eje: V3 = sobre ? [0, 1, 0] : [n[0] * o, 0, n[1] * o];
    R.forEach((A, i) => { const B = R[(i + 1) % N], t = 0.72, hacia = e((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0), z0 = e(0, 0, 0); m.quad(e(A[0], A[1], b), e(B[0], B[1], b), e(B[0] * t, B[1] * t, f), e(A[0] * t, A[1] * t, f), col, [hacia[0] - z0[0], hacia[1] - z0[1] + (sobre ? 0.05 : 0), hacia[2] - z0[2]]); m.tri(e(0, 0, f + 0.008), e(A[0] * t, A[1] * t, f), e(B[0] * t, B[1] * t, f), col, eje); }); };
  m.con(MAT.piedra, () => { let n = 0; for (let k = 0; k < 420 && n < 74; k++) { const s = 0.2 + (T - 0.4) * azar('tps' + k), h = 0.08 + (cima(s) - 0.35) * azar('tph' + k); if (falta(s, h) < -0.02) continue; n++; canto(s, h, 0.07 + 0.11 * azar('tpw' + k), 0.045 + 0.05 * azar('tpa' + k), -0.012 + 0.035 * azar('tpd' + k), (s < ac[1] - 0.3 ? ['#c9a47c', '#d8bd98', '#b8926c', '#dcc8a8'] : ['#cbb594', '#d9c9ae', '#bda27e', '#e0d5c2'])[k % 4], azar('tpr' + k), false); }
    for (let k = 0; k < 22; k++) { const s = 0.2 + (T - 0.4) * ((k + azar('tcs' + k)) / 22); canto(s, cima(s) + 0.02, 0.07 + 0.07 * azar('tcw' + k), 0.05 + 0.06 * azar('tca' + k), 0, k % 3 ? '#c4a682' : '#cfc0a6', azar('tcr' + k), true); } });
  pts.slice(1).forEach((b, k) => { const a = pts[k], n = nor(k); for (const s of [G, -G]) segs.push([a[0] + n[0] * s, a[1] + n[1] * s, b[0] + n[0] * s, b[1] + n[1] * s]); });
}

/** Palmera canaria joven: falda ancha de tocones de palma, cuello corto y pencas largas que se arquean. Alto 3,35 m, copa de 2 m de radio y falda de 1,2 m de ancho, medidos cruzando dos fotos. */
export function palmera(m: Malla, x: number, y: number, z: number) {
  const r = (k: string, i: number) => azar('pal' + k + i), falda = (h: number) => mezcla(0.5, 0.57, suave(0, 0.4, h)) - 0.23 * suave(0.5, 1.15, h);
  m.con(MAT.barro, () => torno(m, [x, y, z], [-0.1, 0.15, 0.4, 0.65, 0.9, 1.15, 1.3].map((h): P2 => [falda(h) - 0.12, h]), 12, '#5f4227'));
  // Escamas: el tocón de cada penca cortada, en espiral, dorado arriba y pardo y caído abajo.
  m.con(MAT.madera, () => { for (let k = 0; k < 250; k++) { const f = (k + 0.5) / 250, h = 0.02 + f * 1.16, a = k * 2.39996 + 0.25 * r('a', k), R = falda(h) - 0.13, alza = mezcla(-0.12, 0.95, suave(0, 0.75, f)) + 0.3 * (r('e', k) - 0.5), l = 0.2 + 0.14 * r('l', k), w = 0.045 + 0.02 * r('w', k), c = Math.cos(a), s = Math.sin(a), q = (d: number, t: number, e: number): V3 => [x + c * (R + Math.cos(alza) * d) - s * t, y + h + Math.sin(alza) * d + e, z + s * (R + Math.cos(alza) * d) + c * t], col = tono(f < 0.22 ? ['#7a5530', '#8d6536', '#6a4a2c'][k % 3] : ['#cda55a', '#bb8f49', '#d9b872', '#a27a3f'][k % 4], r('c', k), 0.14);
      for (const v of [1, -1]) m.tri(q(0, w * v, 0), q(0, 0, 0.035), q(l, w * 0.25 * v, 0.012), col, [c * 0.4 - s * v * 0.5, 0.8, s * 0.4 + c * v * 0.5]); m.tri(q(0, -w, 0), q(0, w, 0), q(l, 0, 0.004), tono('#6f4c28', r('c', k), 0.1), [c, -0.8, s]); m.tri(q(l * 0.96, -w * 0.3, 0), q(l * 0.96, w * 0.3, 0), q(l * 0.94, 0, 0.03), '#e0c07c', [c, 0.2, s]); } });
  // Pencas: nervio arqueado y dos filas de hojuelas en V, más largas en medio.
  m.con(MAT.hoja, () => { const NP = 54; for (let k = 0; k < NP; k++) { const f = (k + 0.5) / NP, a = k * 2.39996 + 0.35 * (r('pa', k) - 0.5), el = mezcla(1.46, 0.42, f ** 0.8), L = mezcla(2.05, 2.4, f) * (0.92 + 0.14 * r('pl', k)), cae = mezcla(0.4, 1.35, f), n = 9, c = Math.cos(a), s = Math.sin(a), giro = (r('pg', k) - 0.5) * 0.5, verde = ['#566b33', '#62773c', '#4a602c', '#6e8344'][k % 4];
      const eje: V3[] = [[x + c * 0.16 * f, y + 1.08 + 0.1 * (1 - f), z + s * 0.16 * f]], tg: V3[] = []; for (let i = 0; i < n; i++) { const e = el - cae * ((i + 0.5) / n) ** 1.5, d = L / n, g = a + giro * (i / n) ** 2, t: V3 = [Math.cos(g) * Math.cos(e), Math.sin(e), Math.sin(g) * Math.cos(e)], p = eje[i]; tg.push(t); eje.push([p[0] + t[0] * d, p[1] + t[1] * d, p[2] + t[2] * d]); }
      tubo(m, eje, 0.022, '#93a35c', 3, 0.004);
      const nh = 46; for (let i = 0; i < nh; i++) { const u = 0.13 + (0.87 * (i + 0.4 * r('ph' + k, i))) / nh, j = Math.min(n - 1, Math.floor(u * n)), w = u * n - j, t = tg[j], p: V3 = [mezcla(eje[j][0], eje[j + 1][0], w), mezcla(eje[j][1], eje[j + 1][1], w), mezcla(eje[j][2], eje[j + 1][2], w)], lat: V3 = [-Math.sin(a), 0, Math.cos(a)], arr: V3 = [lat[1] * t[2] - lat[2] * t[1], lat[2] * t[0] - lat[0] * t[2], lat[0] * t[1] - lat[1] * t[0]], sg = arr[1] < 0 ? -1 : 1, l = 0.4 * Math.sin(Math.PI * Math.min(1, 0.2 + u * 0.78)) ** 0.7 * (0.9 + 0.2 * r('pz' + k, i));
        for (const v of [1, -1]) { const ad = 0.55 + 0.45 * u, q: V3 = [0, 1, 2].map((e) => p[e] + l * (lat[e] * v * 0.78 + t[e] * ad * 0.75 + arr[e] * sg * 0.26) - (e === 1 ? l * 0.16 : 0)) as V3, b = 0.027; m.tri([p[0] - t[0] * b, p[1] - t[1] * b, p[2] - t[2] * b], [p[0] + t[0] * b, p[1] + t[1] * b, p[2] + t[2] * b], q, tono(verde, r('pc' + k, i * 2 + v), 0.12), [arr[0] * sg - lat[0] * v * 0.3, Math.abs(arr[1]) + 0.2, arr[2] * sg - lat[2] * v * 0.3]); } } } });
}

/** Parterre de la palmera, en gota, con mata baja al pie. Contorno cruzado de dos fotos. */
export const CORRO: P2[] = [[101.9, 91.3], [100.45, 92.35], [99.9, 93.3], [100.05, 94.4], [100.8, 95.4], [101.75, 95.95], [102.6, 95.6], [103.6, 94.85], [104.6, 93.8], [103.5, 92.4]];
export const PALMERA: P2 = [102.36, 94.02];
export function matasPalmera(m: Malla, suelo: Suelo) {
  m.con(MAT.hoja, () => CORRO.slice(1, 8).forEach(([x, z], k) => { for (let j = 0; j < 3; j++) { const t = 0.12 + 0.14 * j + 0.06 * azar('mp' + k + j), [bx, bz] = CORRO[k + 2], u = azar('mq' + k + j), cx = mezcla(mezcla(x, bx, u), PALMERA[0], t), cz = mezcla(mezcla(z, bz, u), PALMERA[1], t), y = suelo(cx, cz) + 0.34; hojas(m, 46, k * 31 + j * 7, 0.085, ['#4f6636', '#617a42', '#76894e'], (a, b) => { const g = a * 6.283, q = Math.sqrt(b) * 0.3; return { p: [cx + Math.cos(g) * q, y + 0.12 * (1 - b), cz + Math.sin(g) * q], n: [Math.cos(g) * b * 0.7, 1, Math.sin(g) * b * 0.7] }; }); } }));
}

/** Tronco de árbol podado a la catalana: base ancha con raíces, fuste redondo algo torcido y cabeza de nudos con muñones y varetas. */
export function troncoPodado(m: Malla, x: number, y: number, z: number, h: number) {
  const id = x * 13.7 + z * 5.3, r = (k: number) => azar('tp' + id.toFixed(1) + '-' + k), g = 1 + 0.3 * r(0), N = 10, tx = (r(1) - 0.5) * 0.14, tz = (r(2) - 0.5) * 0.14, F = r(3) * 6.28, CR = h * 0.63;
  const eje = (f: number): P2 => [x + tx * f + 0.03 * Math.sin(f * 5 + F), z + tz * f + 0.03 * Math.cos(f * 4 + F)], perfil: P2[] = [[-0.25, 0.245], [0.2, 0.15], [0.42, 0.118], [0.75, 0.102], [1.05, 0.092], [1.35, 0.096], [CR - 0.08, 0.115], [CR + 0.06, 0.1]];
  const en = (i: number, k: number): { p: V3; n: V3 } => { const [yy, q] = perfil[i], a = (k / N) * 6.28319, bajo = suave(0.45, 0, yy), R = q * g * (1 + bajo * 0.16 * Math.sin(a * 4 + F) + 0.08 * Math.sin(a * 2 + F + yy * 2) + 0.07 * (azar('tn' + id + '-' + i + '-' + (k % N)) - 0.5)), [ex, ez] = eje(Math.max(0, yy) / CR), p0 = perfil[Math.max(0, i - 1)], p1 = perfil[Math.min(perfil.length - 1, i + 1)]; return { p: [ex + Math.cos(a) * R, y + yy, ez + Math.sin(a) * R], n: [Math.cos(a), -(p1[1] - p0[1]) / (p1[0] - p0[0]), Math.sin(a)] }; };
  m.con(MAT.barro, () => { const COR = ['#74675a', '#695d50', '#7d7063'].map((q) => new Color(q));
    for (let i = 0; i + 1 < perfil.length; i++) for (let k = 0; k < N; k++) { const A = en(i, k), B = en(i, k + 1), C = en(i + 1, k + 1), D = en(i + 1, k), t = (e: number, o: number) => COR[Math.floor(3 * azar('tc' + id + e + '-' + (o % N)))], a = t(i, k), b = t(i, k + 1), c = t(i + 1, k + 1), d = t(i + 1, k); m.triS(A.p, B.p, C.p, A.n, B.n, C.n, a, b, c); m.triS(A.p, C.p, D.p, A.n, C.n, D.n, a, c, d); }
    const nudo = (p: V3, R: number, c: string) => torno(m, p, [[0.001, -R], [R * 0.8, -R * 0.55], [R, 0.05 * R], [R * 0.7, R * 0.65], [0.001, R * 0.9]], 6, c), [hx, hz] = eje(1);
    // bultos de podas viejas en el fuste y cabeza gruesa donde nacen los brazos
    for (let k = 0; k < 3; k++) { const a = r(10 + k) * 6.28, yy = CR * (0.45 + 0.17 * k), [ex, ez] = eje(yy / CR); nudo([ex + Math.cos(a) * 0.085 * g, y + yy, ez + Math.sin(a) * 0.085 * g], 0.05, '#64594c'); }
    nudo([hx, y + CR + 0.02, hz], 0.15 * g, '#6d6154');
    for (let k = 0; k < 6; k++) { const a = k * 1.047 + F + 0.4 * (r(20 + k) - 0.5), l = 0.5 + 0.2 * r(30 + k), sube = 0.55 + 0.3 * r(40 + k), q = (t: number): V3 => [hx + Math.cos(a) * l * t, y + CR + sube * t ** 1.3, hz + Math.sin(a) * l * t], fin = q(1);
      tubo(m, [q(0), q(0.35), q(0.7), fin], 0.06 * g, '#706457', 6, 0.042); nudo(fin, 0.075, '#64594c'); nudo(q(0.55), 0.056, '#706457');
      for (let j = 0; j < 3; j++) { const b = a + (j - 1) * 0.7, w = 0.2 + 0.2 * r(50 + k * 3 + j); tubo(m, [fin, [fin[0] + Math.cos(b) * w * 0.4, fin[1] + w, fin[2] + Math.sin(b) * w * 0.4]], 0.014, '#8d7f6c', 3, 0.005); } } });
}
