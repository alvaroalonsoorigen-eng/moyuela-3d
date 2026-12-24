/** Plaza de la iglesia, Capitán Godoy, fuente, abrevadero y mirador del Gallo de Moyuela.
 *  Situado con Street View (enero de 2025), fotos libres de Wikimedia Commons y ortofoto del IGN. Las medidas son estimadas sobre esas imágenes. */
import { anotaCable, faldonCerrado } from './bordes';
import { ShapeUtils, Vector2 } from 'three';
import { azar } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { arbusto, hojas, poste } from './piezas';
import { Pared } from './pared';
import LETRAS from './letras.json';
import { escudo } from './escudo';
import type { Segmento } from './edificios';

export type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
const ARRIBA: V3 = [0, 1, 0], GRIS = '#9aa0a4', NEGRO = '#22252a';
const FIRME = 0.175, PINTURA = 0.2;

/** Letras de verdad para las señales: contornos de Inter Bold (licencia libre OFL), con la altura de la mayúscula igual a 1. */
export const GLIFOS = LETRAS as unknown as Record<string, [number, number[][]]>;
const area2 = (q: Vector2[]) => q.reduce((s, a, k) => { const b = q[(k + 1) % q.length]; return s + a.x * b.y - b.x * a.y; }, 0);
const TRIS: Record<string, P2[][]> = {};
export function glifo(ch: string): P2[][] {
  if (TRIS[ch]) return TRIS[ch];
  const cs = (GLIFOS[ch]?.[1] ?? []).map((l) => Array.from({ length: l.length / 2 }, (_, k) => new Vector2(l[k * 2], l[k * 2 + 1]))), mayor = [...cs].sort((a, b) => Math.abs(area2(b)) - Math.abs(area2(a)))[0], sg = mayor ? Math.sign(area2(mayor)) : 1;
  const fuera = cs.filter((c) => Math.sign(area2(c)) === sg), huecos = cs.filter((c) => Math.sign(area2(c)) !== sg), o: P2[][] = [];
  const caben = (c: Vector2[], h: Vector2[]) => { const X = c.map((v) => v.x), Y = c.map((v) => v.y); return h.every((v) => v.x >= Math.min(...X) && v.x <= Math.max(...X) && v.y >= Math.min(...Y) && v.y <= Math.max(...Y)); };
  for (const c of fuera) { const h = huecos.filter((q) => caben(c, q)), T = ShapeUtils.triangulateShape(c, h), v = [...c, ...h.flat()]; for (const f of T) o.push(f.map((k): P2 => [v[k].x, v[k].y])); }
  return (TRIS[ch] = o);
}
export const anchoTexto = (t: string, h: number, max = Infinity) => Math.min(max, [...t].reduce((s, c) => s + (GLIFOS[c]?.[0] ?? 0.4), 0) * h * 0.84);

export function detalles(suelo: Suelo, m: Malla, segs: Segmento[], enCalle: (x: number, z: number) => boolean) {
  /** Pared mirando a un lado: s de izquierda a derecha vista desde fuera. */
  const frente = (izq: P2, der: P2) => { const l = Math.hypot(der[0] - izq[0], der[1] - izq[1]), p = new Pared(izq[0], izq[1], (der[0] - izq[0]) / l, (der[1] - izq[1]) / l, l); p.nx = -p.uz; p.nz = p.ux; return p; };
  /** Panel centrado en (x, z) cuya cara mira al punto h. */
  const hacia = (x: number, z: number, h: P2) => { const l = Math.hypot(h[0] - x, h[1] - z), nx = (h[0] - x) / l, nz = (h[1] - z) / l, p = new Pared(x, z, nz, -nx, 1); p.nx = nx; p.nz = nz; return p; };
  const texto = (P: Pared, t: string, s: number, y: number, h: number, d: number, c: string, centro = true, max = t.length * h * 0.95) => {
    const w = anchoTexto(t, h, max), e = w / ([...t].reduce((q, ch) => q + (GLIFOS[ch]?.[0] ?? 0.4), 0) || 1); let x0 = centro ? s - w / 2 : s;
    m.con(MAT.plastico, () => { for (const ch of t) { for (const f of glifo(ch)) { const [a, b, q] = f.map(([u, v]) => P.en(x0 + u * e, y + v * h, d)); m.tri(a, b, q, c, [P.nx, 0, P.nz]); } x0 += (GLIFOS[ch]?.[0] ?? 0.4) * e; } });
  };
  // Bar restaurante de la carretera: franja blanca con sus rótulos (foto del Catastro de 2015).
  { const P = frente([-84, 30.4], [-98.1, 19.5]), y = 7.14; m.con(MAT.enfoscado, () => P.caja(m, 0.1, P.L - 0.1, y - 0.98, y - 0.3, 0, 0.09, '#e4e1da')); texto(P, 'BAR', P.L * 0.36, y - 0.8, 0.34, 0.1, '#7a2630'); texto(P, 'RESTAURANTE', P.L * 0.64, y - 0.79, 0.3, 0.1, '#7a2630'); }
  const disco = (P: Pared, s: number, y: number, r: number, d: number, c: string, n = 24) => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = ((k + 1) / n) * Math.PI * 2; m.tri(P.en(s, y, d), P.en(s + Math.cos(a) * r, y + Math.sin(a) * r, d), P.en(s + Math.cos(b) * r, y + Math.sin(b) * r, d), c, [P.nx, 0, P.nz]); } };
  const poli = (P: Pared, q: P2[], d: number, c: string) => { for (const [i, j, k] of ShapeUtils.triangulateShape(q.map((v) => new Vector2(...v)), [])) m.tri(P.en(q[i][0], q[i][1], d), P.en(q[j][0], q[j][1], d), P.en(q[k][0], q[k][1], d), c, [P.nx, 0, P.nz]); };
  const palo = (x: number, z: number, h: number, g = 0.06, c = GRIS, y0 = -0.3) => { m.con(MAT.metal, () => poste(m, x, z, suelo(x, z) + y0, suelo(x, z) + h, g, c)); segs.push([x - 0.08, z, x + 0.08, z], [x, z - 0.08, x, z + 0.08]); };

  // ---- suelos ----
  const corta = (q: P2[], eje: 0 | 1, v: number, mayor: boolean): P2[] => { const o: P2[] = [], f = (p: P2) => (mayor ? p[eje] - v : v - p[eje]); q.forEach((p, k) => { const n = q[(k + 1) % q.length], a = f(p), b = f(n); if (a >= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } }); return o; };
  /** Suelo recortado por un contorno cualquiera, en triángulos pequeños que siguen el terreno. */
  const firme = (r: P2[], sobre: number, mat: number, c: string, C = 2) => m.con(mat, () => {
    if (sobre > 0.075 && sobre <= FIRME + 0.005) faldonCerrado(m, r, suelo, sobre, c, mat); else if (sobre > FIRME + 0.05) faldonCerrado(m, r, suelo, sobre, c, mat, true);
    for (const t of ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), [])) { const T = t.map((k) => r[k]), xs = T.map((p) => p[0]), zs = T.map((p) => p[1]);
      for (let i = Math.floor(Math.min(...xs) / C); i * C < Math.max(...xs); i++) { const q0 = corta(corta(T, 0, i * C, true), 0, (i + 1) * C, false); if (q0.length < 3) continue;
        for (let j = Math.floor(Math.min(...zs) / C); j * C < Math.max(...zs); j++) { const q = corta(corta(q0, 1, j * C, true), 1, (j + 1) * C, false); for (let k = 1; k + 1 < q.length; k++) m.tri(...([q[0], q[k], q[k + 1]].map(([x, z]): V3 => [x, suelo(x, z) + sobre, z]) as [V3, V3, V3]), c, ARRIBA); } } }
  });
  const parte = (l: P2[], paso: number) => { const o: { p: P2; u: P2; s: number }[] = []; let s = 0; for (let k = 0; k + 1 < l.length; k++) { const [a, b] = [l[k], l[k + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / paso)), u: P2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; for (let i = 0; i < n + (k + 2 === l.length ? 1 : 0); i++) o.push({ p: [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], u, s: s + (d * i) / n }); s += d; } return o; };
  const cinta = (l: P2[], w: number, sobre: number, mat: number, c: string, paso = 1.5, v = 0.04) => m.con(mat, () => { const f = parte(l, paso).map(({ p, u }) => [-1, -0.5, 0, 0.5, 1].map((t): V3 => { const x = p[0] - u[1] * t * w * 0.5, z = p[1] + u[0] * t * w * 0.5; return [x, suelo(x, z) + sobre, z]; })); for (let k = 0; k + 1 < f.length; k++) for (let i = 0; i < 4; i++) m.quad(f[k][i], f[k][i + 1], f[k + 1][i + 1], f[k + 1][i], matiz(c, azar(k + l[0][0]), v), ARRIBA); });
  const raya = (a: P2, b: P2, w: number) => cinta([a, b], w, PINTURA, MAT.enfoscado, '#d9d6cc', 0.8, 0.03);
  const trazos = (l: P2[], w: number, on: number, off: number) => { const q = parte(l, 0.25); let ini = -1; q.forEach((e, k) => { const den = e.s % (on + off) < on && k + 1 < q.length; if (den && ini < 0) ini = k; if (!den && ini >= 0) { raya(q[ini].p, e.p, w); ini = -1; } }); };
  /** Paso de cebra: cruza de a a b, con bandas de largo `lar`. */
  const cebra = (a: P2, b: P2, lar: number) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; for (let s = 0.25; s + 0.5 < d; s += 1) { const c: P2 = [a[0] + u[0] * (s + 0.25), a[1] + u[1] * (s + 0.25)]; raya([c[0] - u[1] * lar * 0.5, c[1] + u[0] * lar * 0.5], [c[0] + u[1] * lar * 0.5, c[1] - u[0] * lar * 0.5], 0.5); } };
  const ALTO = 0.13;
  /** Acera de losas u hormigón con bordillo por el lado de la calle. borde: línea exterior; muro: línea de fachada en el mismo sentido. */
  const acera = (borde: P2[], muro: P2[], c = '#8f8a80', mat: number = MAT.hormigon, cb = '#a9a294') => {
    firme([...borde, ...[...muro].reverse()], FIRME + ALTO, mat, c, 1.2);
    const [cx, cz] = [muro[0], muro[muro.length - 1]].reduce((s, p) => [s[0] + p[0] / 2, s[1] + p[1] / 2], [0, 0]);
    // El bordillo dobla en los dos extremos, para que la acera no acabe en un corte abierto.
    for (const linea of [borde, [borde[0], muro[0]], [borde[borde.length - 1], muro[muro.length - 1]]] as P2[][]) m.con(MAT.piedra, () => { const f = parte(linea, 1); for (let k = 0; k + 1 < f.length; k++) { const a = f[k].p, b = f[k + 1].p, u = f[k].u; let n: P2 = [-u[1], u[0]]; if ((cx - a[0]) * n[0] + (cz - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
      const j = 0.012, A: P2 = [a[0] + u[0] * j, a[1] + u[1] * j], B: P2 = [b[0] - u[0] * j, b[1] - u[1] * j], v = (p: P2, o: number, h: number): V3 => [p[0] + n[0] * o, suelo(...p) + FIRME + h, p[1] + n[1] * o], t = matiz(cb, azar(k * 3 + a[0]), 0.1);
      m.quad(v(A, 0, ALTO + 0.01), v(B, 0, ALTO + 0.01), v(B, 0.17, ALTO), v(A, 0.17, ALTO), t, ARRIBA); m.quad(v(A, 0.17, ALTO), v(B, 0.17, ALTO), v(B, 0.19, -0.1), v(A, 0.19, -0.1), t, [n[0], 0, n[1]]); } });
  };
  const tapa = (x: number, z: number, r = 0.34) => m.con(MAT.metal, () => { const y = suelo(x, z) + PINTURA; for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, b = ((k + 1) / 24) * Math.PI * 2, e = (t: number, q: number, h = 0): V3 => [x + Math.cos(t) * q, y + h, z + Math.sin(t) * q]; m.quad(e(a, r), e(b, r), e(b, r - 0.05), e(a, r - 0.05), '#6d6a66', ARRIBA); m.tri(e(a, r - 0.05), e(b, r - 0.05), [x, y, z], k % 2 ? '#47474a' : '#525256', ARRIBA); } });

  // ---- mobiliario ----
  /** Señal de dirección blanca en flecha, sobre dos postes. */
  const direccion = (x: number, z: number, cam: P2, y: number, l1: string, l2: string, km: string, izq: boolean, via = '', w = 1.45) => {
    const P = hacia(x, z, cam), b = suelo(x, z) + y, H = via ? 0.52 : 0.4, a = w / 2, k = izq ? -1 : 1, f = (d: number, e: number): P2[] => [[-a * k + e * k, b + e], [(a - 0.2) * k - e * 0.4 * k, b + e], [a * k - e * k, b + H / 2], [(a - 0.2) * k - e * 0.4 * k, b + H - e], [-a * k + e * k, b + H - e]].map((q) => [q[0], q[1] + d * 0] as P2);
    m.con(MAT.plastico, () => { poli(P, f(0, 0), 0.03, NEGRO); poli(P, f(0, 0.018), 0.036, '#f3f2ee'); }); m.con(MAT.metal, () => { const q = f(0, 0); q.forEach((p, i) => { const n = q[(i + 1) % q.length]; m.quad(P.en(p[0], p[1], 0.03), P.en(n[0], n[1], 0.03), P.en(n[0], n[1], 0), P.en(p[0], p[1], 0), '#8d9296'); }); const Q = new Pared(P.x, P.z, P.ux, P.uz, 1); Q.nx = -P.nx; Q.nz = -P.nz; poli(Q, q, 0, '#a5a9ab'); });
    const c = -0.06 * k; if (via) { P.plano(m, c - 0.3, c + 0.3, b + 0.36, b + 0.49, 0.038, '#e6b422'); texto(P, via, c, b + 0.39, 0.07, 0.041, NEGRO); }
    texto(P, l1, c, b + 0.2, 0.11, 0.041, NEGRO); texto(P, l2, c, b + 0.07, 0.07, 0.041, NEGRO); texto(P, km, (a - 0.3) * k, b + 0.13, 0.13, 0.041, NEGRO);
  };
  const patas = (x: number, z: number, cam: P2, h: number, s = 0.45) => { const P = hacia(x, z, cam); for (const q of [-s, s]) { const [a, , b] = P.en(q, 0, -0.04); palo(a, b, h, 0.07); } };
  /** Cuadrado azul con triángulo blanco y peatón (S-13). */
  const figura = (P: Pared, y: number, v: number) => { m.con(MAT.plastico, () => { P.caja(m, -0.3, 0.3, y - 0.3, y + 0.3, v - 0.02, v, '#1f56a8'); poli(P, [[-0.21, y - 0.19], [0.21, y - 0.19], [0, y + 0.2]], v + 0.004, '#f2f2ee'); disco(P, 0, y + 0.075, 0.03, v + 0.008, NEGRO, 10); poli(P, [[-0.03, y + 0.04], [0.03, y + 0.04], [0.025, y - 0.05], [-0.025, y - 0.05]], v + 0.008, NEGRO); poli(P, [[-0.025, y - 0.05], [0, y - 0.05], [-0.05, y - 0.15], [-0.08, y - 0.15]], v + 0.008, NEGRO); poli(P, [[0, y - 0.05], [0.025, y - 0.05], [0.08, y - 0.15], [0.05, y - 0.15]], v + 0.008, NEGRO); for (let k = 0; k < 4; k++) P.plano(m, -0.15 + k * 0.08, -0.11 + k * 0.08, y - 0.185, y - 0.165, v + 0.008, NEGRO); }); };
  /** Barandilla de barrotes con pilastras de hormigón. */
  const barandilla = (l: P2[], c: string, h = 1, pil = 0, pasoB = 0.13) => { for (let k = 0; k + 1 < l.length; k++) { const P = frente(l[k], l[k + 1]), g = (s: number) => { const [x, , z] = P.en(s, 0, 0); return suelo(x, z) + FIRME + (pil ? 0.18 : 0); }, n = Math.max(1, Math.round(P.L / 2.6));
    segs.push([...l[k], ...l[k + 1]]);
    for (let i = 0; i < n; i++) { const a = (P.L * i) / n, b = (P.L * (i + 1)) / n, q = (s: number, y: number, d: number) => P.en(s, g(a) + ((g(b) - g(a)) * (s - a)) / (b - a) + y, d); m.con(MAT.metal, () => { for (const [y0, y1] of [[0.08, 0.12], [h - 0.05, h]]) { m.quad(q(a, y0, 0.02), q(b, y0, 0.02), q(b, y1, 0.02), q(a, y1, 0.02), c, [P.nx, 0, P.nz]); m.quad(q(a, y0, -0.02), q(b, y0, -0.02), q(b, y1, -0.02), q(a, y1, -0.02), c, [-P.nx, 0, -P.nz]); m.quad(q(a, y1, -0.02), q(b, y1, -0.02), q(b, y1, 0.02), q(a, y1, 0.02), c, ARRIBA); }
      for (let s = a + pasoB / 2; s < b; s += pasoB) for (const v of [-1, 1]) { m.quad(q(s - 0.01, 0.1, 0), q(s + 0.01, 0.1, 0), q(s + 0.01, h - 0.04, 0), q(s - 0.01, h - 0.04, 0), c, [P.nx * v, 0, P.nz * v]); m.quad(q(s, 0.1, -0.01), q(s, 0.1, 0.01), q(s, h - 0.04, 0.01), q(s, h - 0.04, -0.01), c, [P.ux * v, 0, P.uz * v]); } }); }
    for (let i = 0; i <= n; i++) { const s = (P.L * i) / n; if (pil) m.con(MAT.hormigon, () => { P.caja(m, s - pil / 2, s + pil / 2, g(s) - 1.2, g(s) + h + 0.06, -pil / 2, pil / 2, '#a8a49a'); P.caja(m, s - pil / 2 - 0.04, s + pil / 2 + 0.04, g(s) + h + 0.06, g(s) + h + 0.13, -pil / 2 - 0.04, pil / 2 + 0.04, '#b5b1a6'); }); else m.con(MAT.metal, () => P.caja(m, s - 0.025, s + 0.025, g(s) - 0.2, g(s) + h + 0.04, -0.025, 0.025, c)); }
    if (pil) m.con(MAT.hormigon, () => { for (let i = 0; i < n; i++) { const a = (P.L * i) / n, b = (P.L * (i + 1)) / n; P.caja(m, a, b, Math.min(g(a), g(b)) - 1.2, (g(a) + g(b)) / 2 + 0.05, -0.17, 0.17, '#9d998f'); } }); } };
  const cable = (a: V3, b: V3, flecha: number, g = 0.018) => { anotaCable(a, b, flecha); m.con(MAT.plastico, () => { const n = 14, p = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * flecha * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let k = 0; k < n; k++) { const q = p(k / n), r = p((k + 1) / n), s = (v: V3, h: number): V3 => [v[0], v[1] + h, v[2]]; for (const v of [-1, 1]) m.quad(s(q, -g), s(r, -g), s(r, g), s(q, g), '#1c1c1e', [v * (b[2] - a[2]), 0, -v * (b[0] - a[0])]); const l = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = (-(b[2] - a[2]) / l) * g, nz = ((b[0] - a[0]) / l) * g; for (const v of [-1, 1]) m.quad([q[0] - nx, q[1], q[2] - nz], [q[0] + nx, q[1], q[2] + nz], [r[0] + nx, r[1], r[2] + nz], [r[0] - nx, r[1], r[2] - nz], '#1c1c1e', [0, v, 0]); } }); };
  /** Farola alta con brazo hacia un punto; de madera o de metal. */
  const farola = (x: number, z: number, cam: P2, h: number, madera: boolean) => { const P = hacia(x, z, cam), y = suelo(x, z), c = madera ? '#6d5643' : '#a3a8ab'; m.con(madera ? MAT.madera : MAT.metal, () => poste(m, x, z, y - 0.4, y + h, madera ? 0.2 : 0.13, c)); m.con(MAT.metal, () => { P.caja(m, -0.03, 0.03, y + h - 0.45, y + h - 0.39, 0, 1.1, GRIS); P.caja(m, -0.13, 0.13, y + h - 0.44, y + h - 0.37, 0.95, 1.5, '#5b6064'); P.caja(m, -0.1, 0.1, y + h - 0.45, y + h - 0.44, 1, 1.45, '#f4efda'); }); segs.push([x - 0.12, z, x + 0.12, z], [x, z - 0.12, x, z + 0.12]); };
  /** Linterna fernandina: cuerpo de vidrio que se abre hacia arriba y sombrerete. */
  const fernandina = (x: number, y: number, z: number, e = 1) => { const an = (y0: number, y1: number, r0: number, r1: number, c: string, mat: number) => m.con(mat, () => { for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2, b = a + Math.PI / 2, v = (t: number, r: number, h: number): V3 => [x + Math.cos(t) * r * e, y + h * e, z + Math.sin(t) * r * e]; m.quad(v(a, r0, y0), v(b, r0, y0), v(b, r1, y1), v(a, r1, y1), c, [Math.cos((a + b) / 2), 0.2, Math.sin((a + b) / 2)]); if (mat === MAT.vidrio) m.con(MAT.metal, () => { const w = 0.05; m.quad(v(a - w, r0 + 0.004, y0), v(a + w, r0 + 0.004, y0), v(a + w, r1 + 0.004, y1), v(a - w, r1 + 0.004, y1), NEGRO, [Math.cos(a), 0, Math.sin(a)]); }); } }); an(0, 0.06, 0.08, 0.17, NEGRO, MAT.metal); an(0.06, 0.5, 0.17, 0.29, '#e9e4d2', MAT.vidrio); an(0.5, 0.54, 0.33, 0.33, NEGRO, MAT.metal); an(0.54, 0.72, 0.33, 0.1, NEGRO, MAT.metal); an(0.72, 0.86, 0.05, 0.02, NEGRO, MAT.metal); };
  const caja = (P: Pared, a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: string, mat: number) => m.con(mat, () => P.caja(m, a, b, y0, y1, d0, d1, c));

  // ---- naturaleza ----
  /** Canto irregular de veinte caras. */
  const roca = (x: number, y: number, z: number, r: number, c: string, alto = 0.75) => m.con(MAT.piedra, () => { const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v, k): V3 => { const e = (r / 1.9) * (0.75 + 0.5 * azar(x * 17 + z * 5 + k)), g = azar(x + z) * 6.28; return [x + (v[0] * Math.cos(g) - v[2] * Math.sin(g)) * e * 1.15, y + v[1] * e * alto, z + (v[0] * Math.sin(g) + v[2] * Math.cos(g)) * e]; });
    for (const [a, b, q] of [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]) { const n: V3 = [(V[a][0] + V[b][0] + V[q][0]) / 3 - x, (V[a][1] + V[b][1] + V[q][1]) / 3 - y, (V[a][2] + V[b][2] + V[q][2]) / 3 - z]; m.tri(V[a], V[b], V[q], matiz(c, azar(a * 7 + b + x), 0.12), n); } });
  /** Mata de monte: hojas sobre un volumen irregular pegado al suelo. */
  const mata = (x: number, z: number, r: number, h: number, t: string[], n = 190) => m.con(MAT.hoja, () => { const y = suelo(x, z); hojas(m, Math.round(n * r), x * 13 + z * 7, 0.24, t, (a, b) => { const g = a * 6.283, s = Math.pow(b, 0.6), k = Math.sqrt(Math.max(0, 1 - s * s)) * 0.9 + 0.1, e = 0.8 + 0.35 * azar(Math.floor(a * 7) + x); return { p: [x + Math.cos(g) * k * r * e, y + s * h * e, z + Math.sin(g) * k * r * e], n: [Math.cos(g) * k, s + 0.2, Math.sin(g) * k] }; }); });
  /** Hierba alta y juncos: briznas en abanico. */
  const junco = (x: number, z: number, h: number, c: string, y = suelo(x, z)) => m.con(MAT.hoja, () => { for (let k = 0; k < 7; k++) { const a = azar(x * 9 + k) * 6.283, d = 0.1 + 0.28 * azar(z * 5 + k), e = h * (0.6 + 0.6 * azar(k + x + z)), w = 0.022; m.tri([x - Math.sin(a) * w, y - 0.05, z + Math.cos(a) * w], [x + Math.sin(a) * w, y - 0.05, z - Math.cos(a) * w], [x + Math.cos(a) * d, y + e, z + Math.sin(a) * d], matiz(c, azar(k * 3 + x), 0.18), [Math.cos(a), 0.6, Math.sin(a)]); } });
  /** Abeto: faldas de ramas caídas en pisos. */
  const abeto = (x: number, z: number, h: number, r: number) => { const y = suelo(x, z); m.con(MAT.madera, () => poste(m, x, z, y - 0.3, y + h * 0.9, 0.36, '#57443a')); m.con(MAT.hoja, () => hojas(m, 4200, x * 3 + z, 0.31, ['#27402c', '#2f4c33', '#22382a', '#38573a'], (a, b) => { const p = Math.floor(b * 13) / 13, f = (b * 13) % 1, g = a * 6.283, q = r * Math.pow(1 - p, 0.85) * (0.35 + 0.65 * f) * (0.85 + 0.3 * azar(Math.floor(a * 9) + p * 50)) + 0.1; return { p: [x + Math.cos(g) * q, y + 1.6 + (h - 1.6) * p + (1 - f) * 0.55, z + Math.sin(g) * q], n: [Math.cos(g), -0.12, Math.sin(g)] }; })); segs.push([x - 0.25, z, x + 0.25, z], [x, z - 0.25, x, z + 0.25]); };
  const caja3 = (x: number, z: number, a: number, b: number, y0: number, y1: number, c: string, mat: number, giro = 0) => { const u: P2 = [Math.cos(giro), Math.sin(giro)], P = frente([x - u[0] * a / 2, z - u[1] * a / 2], [x + u[0] * a / 2, z + u[1] * a / 2]); caja(P, 0, a, y0, y1, -b / 2, b / 2, c, mat); };
  const choca = (x: number, z: number, r: number) => segs.push([x - r, z - r, x + r, z - r], [x + r, z - r, x + r, z + r], [x + r, z + r, x - r, z + r], [x - r, z + r, x - r, z - r]);
  /** Árbol grande: tronco, ramas maestras y copa de hojas sueltas. */
  const grande = (x: number, z: number, h: number, r: number, base: number, t: string[], corteza: string, n = 3600, plana = 1) => { const y = suelo(x, z), cy = y + (h + base) / 2, ry = ((h - base) / 2) * plana;
    m.con(MAT.madera, () => { poste(m, x, z, y - 0.3, y + base + 0.8, 0.42, corteza); for (let k = 0; k < 6; k++) { const a = k * 1.05 + azar(x + k), q = r * 0.55, p0: V3 = [x, y + base * 0.8, z], p1: V3 = [x + Math.cos(a) * q, cy + ry * 0.3 * azar(k + z), z + Math.sin(a) * q], w = 0.09; for (const [ex, ez] of [[-Math.sin(a), Math.cos(a)], [Math.sin(a), -Math.cos(a)]]) m.quad([p0[0] - ex * w, p0[1], p0[2] - ez * w], [p0[0] + ex * w, p0[1], p0[2] + ez * w], [p1[0] + ex * w * 0.4, p1[1], p1[2] + ez * w * 0.4], [p1[0] - ex * w * 0.4, p1[1], p1[2] - ez * w * 0.4], corteza, [Math.cos(a) * 0.3, -1, Math.sin(a) * 0.3]); } });
    m.con(MAT.hoja, () => hojas(m, n, x * 3 + z, 0.3, t, (a, b) => { const g = a * 6.283 * 7, v = 1 - 2 * b, s = Math.sqrt(Math.max(0, 1 - v * v)), e = (0.72 + 0.3 * azar(Math.floor(a * 23) + Math.floor(b * 9) * 31 + x)) * (0.78 + 0.22 * azar(a * 999)); return { p: [x + Math.cos(g) * s * r * e, cy + v * ry * e, z + Math.sin(g) * s * r * e], n: [Math.cos(g) * s, v + 0.25, Math.sin(g) * s] }; }));
    choca(x, z, 0.28); };
  /** Muro de mampostería con albardilla, a cota de coronación dada. */
  const cerca = (l: P2[], alto: (x: number, z: number) => number, g: number, c: string, rem: string) => { for (let k = 0; k + 1 < l.length; k++) { const a = l[k], b = l[k + 1], P = frente(a, b), n = Math.max(1, Math.round(P.L / 1.1)); segs.push([...a, ...b]);
    for (let i = 0; i < n; i++) { const s0 = (P.L * i) / n, s1 = (P.L * (i + 1)) / n, [x, , z] = P.en((s0 + s1) / 2, 0, 0), y1 = alto(x, z), y0 = Math.min(suelo(x, z), y1) - 2.4;
      m.con(MAT.piedra, () => { for (const v of [1, -1]) { m.marco = { ox: a[0], oz: a[1], ux: P.ux, uz: P.uz, tipo: 2, L: P.L }; m.quad(P.en(s0, y0, (v * g) / 2), P.en(s1, y0, (v * g) / 2), P.en(s1, y1, (v * g) / 2), P.en(s0, y1, (v * g) / 2), c, [P.nx * v, 0, P.nz * v]); } m.marco = null; P.caja(m, s0 + 0.008, s1 - 0.008, y1, y1 + 0.12, -g / 2 - 0.06, g / 2 + 0.06, matiz(rem, azar(i * 7 + a[0]), 0.1).getStyle()); if (i === 0 || i === n - 1) { P.caja(m, i ? s1 - 0.05 : 0, i ? s1 : 0.05, y0, y1, -g / 2, g / 2, c); } }); } } };

  // ==================== plaza de la iglesia ====================
  { const T: P2[] = [[97.9, 18.4], [112.9, 5.4], [116, 9.6], [122.5, 17.2], [113.5, 25.5], [106.5, 31.5], [101.8, 29]]; firme(T, 0.19, MAT.hormigon, '#c3a593', 1.6);
    // bandas grises en estrella que se cruzan en el centro
    const c: P2 = [109.3, 18.2]; for (const q of [[100.6, 19.6], [107.2, 11.4], [113, 7.4], [118.5, 13.2], [120.8, 17.6], [113.6, 24.4], [107.6, 29.4], [102.6, 28]] as P2[]) cinta([c, q], 0.55, 0.205, MAT.hormigon, '#807b77', 1, 0.02);
    cinta([[98.4, 18.9], [113.1, 5.9]], 1.1, 0.2, MAT.hormigon, '#b98672', 1, 0.02); }
  // banco de piedra adosado al muro de la iglesia
  { const P = frente([106.2, 12.3], [108.4, 10.4]), Q = frente([108.4, 10.4], [106.2, 12.3]), y = suelo(107.3, 11.35) + 0.15; for (const R of [P, Q]) { caja(R, 0, R.L, y - 0.3, y + 0.42, 0, 0.24, '#c9ad9b', MAT.piedra); caja(R, -0.05, R.L + 0.05, y + 0.42, y + 0.5, 0, 0.28, '#d8c0b0', MAT.piedra); } segs.push([106.2, 12.3, 108.4, 10.4]); }
  // explanada de la fuente
  firme([[37.5, 58.5], [40.8, 53], [42.6, 50], [51.5, 57.6], [60.5, 65.2], [54.6, 71.5], [47, 67.5], [41, 63]], 0.122, MAT.hormigon, '#867e74', 2);
  // paso pavimentado entre la acera y la fuente: la foto aérea enseña el mismo hormigón, no tierra
  firme([[33, 47.2], [38.5, 47.6], [42.6, 50], [40.8, 53], [37.5, 58.5], [33.6, 56.2], [29.2, 52.3]], 0.118, MAT.hormigon, '#867e74', 2);
  // ==================== suelos de las dos ermitas (foto aérea) ====================
  // camino asfaltado y explanada de Santa María de Allende
  firme([[-235.4, -111.4], [-229.3, -107.1], [-225, -102.1], [-220, -97.1], [-214.3, -90], [-207.9, -82.1], [-204.3, -80.4], [-200, -77.1], [-193.6, -70.7], [-188.6, -67.9], [-188.6, -73.6], [-194.3, -78.6], [-198.9, -82.9], [-200, -85], [-197.1, -89.3], [-196.8, -92.9], [-192.9, -97.9], [-187.1, -101.4], [-182.9, -105.7], [-172.5, -120.4], [-178.6, -121.4], [-187.1, -110.7], [-192.6, -103.6], [-197.2, -98.4], [-199.6, -94.9], [-208.7, -89.3], [-214.6, -96.8], [-215.7, -102.1], [-221.4, -108.6], [-224.6, -108.2], [-229.3, -113.6], [-234, -116]], 0.12, MAT.asfalto, '#8a837a', 2);
  // explanada de hormigón ante la portada de San Clemente
  firme([[-190.6, -160.2], [-179.6, -171.2], [-176.6, -168.4], [-172.4, -160.2], [-172.8, -156.4], [-181, -157.6], [-190, -161.6]], 0.115, MAT.hormigon, '#8f8579', 2);
  // ==================== calle Capitán Godoy ====================
  // calzada de unos 9 m, rigola central y acera de baldosa con bordillo a cada lado (foto aérea y Street View)
  { const eje: P2[] = [[-54.5, -58.6], [-2.3, 11], [44.6, 46.4], [96.8, 91.7]];
    /** Punto de la calle: tramo k, metros desde su inicio y separación del eje (positiva hacia el norte). */
    const E = (k: number, s: number, o: number): P2 => { const [a, b] = [eje[k], eje[k + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + u[0] * s + u[1] * o, a[1] + u[1] * s - u[0] * o]; };
    cinta([E(0, 6, -1.6), E(0, 85, -1.8), E(1, 2, -1.8), E(1, 57, -3.1), E(2, 2, -3.2), E(2, 40, -3.1), E(2, 66, -2.6)], 0.42, 0.19, MAT.hormigon, '#bdb5a8', 1.2, 0.02);
    const BAL = '#9f9383', BOR = '#b3ab9e';
    acera([E(0, 32, 2.8), E(0, 86, 2.8), E(1, 2, 2.8), E(1, 50, 1.5)], [E(0, 32, 7.5), E(0, 88, 7.5), E(1, 0, 7.5), E(1, 50, 9)], BAL, MAT.baldosa, BOR);
    acera([E(2, 7, 1.4), E(2, 35, 1.4), E(2, 57, 2.4)], [E(2, 7, 10), E(2, 57, 8)], BAL, MAT.baldosa, BOR);
    acera([E(1, 8.7, -6.5), E(1, 50, -7.6)], [E(1, 8.7, -15), E(1, 50, -14)], '#a89d90', MAT.baldosa, BOR);
    acera([[58.9, 67.05], [69.85, 77.5], [78.3, 86.5], [85.3, 93.5], [90.9, 98], [98, 106.5], [100.6, 113], [103.8, 122], [104.5, 129.5]], [[55, 72], [66, 84], [74, 93], [82, 101], [88, 108], [92, 114], [93, 118], [94, 123], [94, 130]], '#a89d90', MAT.baldosa, BOR);
    // recodo: el firme llega hasta el bordillo
    firme([[90.9, 98], [98, 106.5], [100.6, 113], [103.8, 122], [104.5, 129.5], [104.3, 134], [110, 133], [110.5, 118], [105, 104], [96, 92]], 0.125, MAT.hormigon, '#867e74', 2);
    // parterre corrido de tierra bajo los árboles
    cinta([[58.1, 68.9], [68.6, 79], [77.1, 88], [84.1, 95], [89.4, 99.6], [96, 108]], 1.3, 0.3, MAT.tierra, '#7d6754', 1.2, 0.05); }
  /** Aligustre podado de calle: tronco corto, muñones y copa rala. */
  const podado = (x: number, z: number, h = 2.6) => { const y = suelo(x, z) + (z === 51.3 ? -0.03 : 0.15); // el de la fuente nace del firme, no de la acera
    m.con(MAT.tierra, () => m.quad([x - 0.5, y + 0.16, z - 0.5], [x + 0.5, y + 0.16, z - 0.5], [x + 0.5, y + 0.16, z + 0.5], [x - 0.5, y + 0.16, z + 0.5], '#6f5b49', ARRIBA));
    m.con(MAT.madera, () => { poste(m, x, z, y - 0.3, y + h * 0.72, 0.24, '#8a745c'); for (let k = 0; k < 6; k++) { const a = k * 1.05 + azar(x + k), r = 0.75, p: V3 = [x, y + h * 0.66, z], q: V3 = [x + Math.cos(a) * r, y + h * (0.92 + 0.12 * azar(z + k)), z + Math.sin(a) * r], w = 0.05; for (const [dx, dz] of [[w, 0], [0, w]]) for (const g of [1, -1]) m.quad([p[0] - dx, p[1], p[2] - dz], [p[0] + dx, p[1], p[2] + dz], [q[0] + dx * 0.6, q[1], q[2] + dz * 0.6], [q[0] - dx * 0.6, q[1], q[2] - dz * 0.6], '#7d6853', [dz * g, 0, dx * g]); } });
    m.con(MAT.hoja, () => hojas(m, 520, x * 5 + z, 0.13, ['#4d6233', '#5c723c', '#6d7f48', '#8a7c50'], (a, b) => { const g = a * 6.283, v = b * 1.5 - 0.5, s = Math.sqrt(Math.max(0, 1 - v * v)), e = 0.75 + 0.3 * azar(a * 77 + b * 31); return { p: [x + Math.cos(g) * s * e, y + h * 0.97 + v * 0.45, z + Math.sin(g) * s * e], n: [Math.cos(g) * s, v, Math.sin(g) * s] }; }));
    choca(x, z, 0.16); };
  for (const [x, z] of [[9.5, 29], [13, 32], [17, 35.5], [21.5, 39], [25, 42], [28.5, 45.5], [31.5, 48.3], [35, 51.3], [57.6, 68.5], [61.1, 72], [65.1, 76], [68.6, 79], [72.6, 83], [77.1, 88], [80.6, 91.5], [84.1, 95], [89.1, 99.2], [95.3, 105.8], [97.5, 109.5], [100.1, 114], [102.4, 121], [102.9, 125.5]]) podado(x, z);
  for (const [x, z, r] of [[54, 48.5, 0.75], [58.5, 52.5, 0.6]]) m.con(MAT.hoja, () => arbusto(m, x, suelo(x, z) + 0.2 + r * 0.7, z, r, ['#4a5f34', '#5d7340', '#6f8449']));

  // ==================== el Gallo, en el mirador de Santa Bárbara ====================
  { const x = 102.5, z = -112.3, y = suelo(x, z), A = '#5a4a40', capa = (q: P2[], c: string, g = 0.12) => m.con(MAT.metal, () => { for (const P of [hacia(x, z, [x - 60, z + 100]), hacia(x, z, [x + 60, z - 100])]) { const e = P.en(1, 0, 0)[0] > x ? 1 : -1; poli(P, q.map(([a, b]): P2 => [a * e, b + y]), g, c); }
      const P = hacia(x, z, [x - 60, z + 100]); q.forEach((a, k) => { const b = q[(k + 1) % q.length], nx = b[1] - a[1], ny = a[0] - b[0]; for (const s of [1, -1]) m.quad(P.en(a[0], a[1] + y, g), P.en(b[0], b[1] + y, g), P.en(b[0], b[1] + y, -g), P.en(a[0], a[1] + y, -g), c, [P.ux * nx * s, ny * s, P.uz * nx * s]); }); });
    capa([[-0.95, -0.4], [1.15, -0.4], [1.3, 0.9], [0.95, 2.1], [0.55, 3.6], [0.45, 5.6], [0.6, 7.4], [0.45, 8.5], [-0.35, 8.6], [-0.55, 7], [-0.75, 4.8], [-0.95, 2.6], [-1.05, 1]], A);
    capa([[-1.05, 8.55], [-0.3, 8.2], [0.55, 8.4], [0.7, 9.3], [0.2, 9.9], [-0.55, 9.6], [-0.7, 9]], '#6d5a4c', 0.14); capa([[-0.45, 5.9], [-0.95, 6.1], [-1, 7.6], [-0.6, 8.5], [-0.3, 8.4]], '#8c3a30', 0.16);
    for (const [a, b] of [[-0.5, 10.5], [0.1, 11.1], [0.9, 10.9], [1.7, 10.4], [2.1, 9.7]]) capa([[-0.1, 9.4], [0.45, 9.1], [a + 0.28, b - 0.12], [a, b]], '#7a6048', 0.13);
    for (const [a, b] of [[1.9, 3.6], [2.4, 3], [2.5, 2.2]]) capa([[0.8, 1.2], [1, 1.9], [a - 0.35, b - 0.25], [a, b], [a + 0.1, b - 0.35], [1.3, 1.1]], A, 0.1);
    choca(x, z, 1.1);
    // valla de madera del borde
    const l: P2[] = [[99.5, -118], [100.2, -115], [102.4, -110.2], [105.5, -106.4]]; for (let k = 0; k + 1 < l.length; k++) { const P = frente(l[k], l[k + 1]), n = Math.max(1, Math.round(P.L / 1.8)); segs.push([...l[k], ...l[k + 1]]); m.con(MAT.madera, () => { for (let i = 0; i <= n; i++) { const [a, , b] = P.en((P.L * i) / n, 0, 0); poste(m, a, b, suelo(a, b) - 0.2, suelo(a, b) + 1.1, 0.11, '#8b6f50'); if (i < n) { const [c, , e] = P.en((P.L * (i + 1)) / n, 0, 0); for (const h of [0.5, 0.95]) for (const g of [1, -1]) m.quad([a, suelo(a, b) + h, b], [c, suelo(c, e) + h, e], [c, suelo(c, e) + h + 0.09, e], [a, suelo(a, b) + h + 0.09, b], '#977a58', [P.nx * g, 0, P.nz * g]); } } }); } }
  // ==================== cauce del río Moyuela: grava rojiza y cantos ====================
  { const l: P2[] = [[-132, 40], [-129, 24], [-111, -10], [-104, -22], [-95, -37], [-79, -58], [-15, -129], [-6, -137], [4, -154]], ANCHO = 8.6; const f = parte(l, 1.5), tono = ['#b08d75', '#a88670', '#b99a83'];
    // cinco franjas que bajan al nivel del terreno en los bordes, para que no se vea el canto
    m.con(MAT.tierra, () => { const fila = (k: number): V3[] => { const { p, u } = f[k], w = ANCHO * (0.88 + 0.2 * azar(Math.round(k / 3))); return [-1, -0.62, -0.2, 0.2, 0.62, 1].map((t, i): V3 => { const x = p[0] - u[1] * t * w * 0.5, z = p[1] + u[0] * t * w * 0.5; return [x, suelo(x, z) + [-0.06, 0.13, 0.1, 0.1, 0.13, -0.06][i], z]; }); };
      for (let k = 0; k + 1 < f.length; k++) { if (enCalle(...f[k].p) || enCalle(...f[k + 1].p)) continue; const a = fila(k), b = fila(k + 1); for (let i = 0; i < 5; i++) m.quad(a[i], a[i + 1], b[i + 1], b[i], tono[(k * 7 + i) % 3], ARRIBA); } });
    for (let k = 0; k < 170; k++) { const q = f[Math.floor(azar(k * 3 + 1) * f.length)], t = (azar(k * 5 + 2) - 0.5) * 7, x = q.p[0] - q.u[1] * t, z = q.p[1] + q.u[0] * t; if (Math.abs(t) > 1.2 && !enCalle(x, z)) roca(x, suelo(x, z) + 0.13, z, 0.07 + 0.13 * azar(k), ['#b9a08c', '#a98f7d', '#c4b3a1'][k % 3], 0.6); } }

  // ==================== pista cubierta y frontón, junto al cauce ====================
  // planta de la foto aérea y alturas del láser; el frontón, según la foto del Catastro (2015)
  { const Q: P2[] = [[-12.1, -114.6], [-27.9, -95.5], [-16.7, -80.2], [1.3, -101.6]], y = -0.95, alto = 9.6, CHAPA = '#8fa3b2', VERDE = '#77784a', MURO = '#2f4a3a';
    firme([[-12.1, -114.6], [-27.9, -95.5], [-10.8, -74.2], [8.4, -95.2]], 0.14, MAT.hormigon, '#9d968c', 2); firme(Q, 0.17, MAT.hormigon, '#a8645a', 2);
    const e = (s: number, t: number): P2 => { const a: P2 = [Q[1][0] + (Q[0][0] - Q[1][0]) * t, Q[1][1] + (Q[0][1] - Q[1][1]) * t], b: P2 = [Q[2][0] + (Q[3][0] - Q[2][0]) * t, Q[2][1] + (Q[3][1] - Q[2][1]) * t]; return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]; };
    for (const [a, b, c, f] of [[0.05, 0.06, 0.05, 0.95], [0.05, 0.95, 0.96, 0.95], [0.05, 0.5, 0.96, 0.5], [0.05, 0.25, 0.96, 0.25]]) cinta([e(a, b), e(c, f)], 0.08, 0.2, MAT.enfoscado, '#e4dfd4', 1, 0.01);
    // pilares, cerchas, faldón de chapa y cubierta
    const cubre: V3[] = ([[0, 0], [1, 0], [1, 1], [0, 1]] as P2[]).map(([a, b]) => { const p = e(a, b); return [p[0], y + alto, p[1]]; });
    m.con(MAT.metal, () => { m.quad(cubre[0], cubre[1], cubre[2], cubre[3], '#a9b6bf', ARRIBA); const b = cubre.map((p): V3 => [p[0], p[1] - 0.12, p[2]]); m.quad(b[0], b[1], b[2], b[3], '#8f8873', [0, -1, 0]); });
    for (let k = 0; k < 4; k++) { const P = frente(Q[k], Q[(k + 1) % 4]), P2_ = frente(Q[(k + 1) % 4], Q[k]); for (const R of [P, P2_]) { caja(R, 0, R.L, y + alto - 4.4, y + alto, 0, 0.05, CHAPA, MAT.metal); m.con(MAT.metal, () => { for (let s = 0.2; s < R.L; s += 0.4) R.plano(m, s, s + 0.12, y + alto - 4.4, y + alto, 0.055, '#7e93a3'); }); } }
    for (const t of [0.02, 0.26, 0.5, 0.74, 0.98]) { for (const s of [0.01, 0.99]) { const [x, z] = e(s, t); m.con(MAT.metal, () => poste(m, x, z, y - 0.6, y + alto, 0.32, VERDE)); choca(x, z, 0.2); }
      const A = e(0.01, t), B = e(0.99, t), P = frente(A, B); m.con(MAT.metal, () => { for (const h of [alto - 1.5, alto - 0.35]) P.caja(m, 0, P.L, y + h, y + h + 0.12, -0.06, 0.06, VERDE); const n = Math.round(P.L / 1.5); for (let k = 0; k < n; k++) { const a = (P.L * k) / n, b = (P.L * (k + 1)) / n, u = k % 2 ? alto - 0.35 : alto - 1.4, v = k % 2 ? alto - 1.4 : alto - 0.35; for (const g of [1, -1]) m.quad(P.en(a, y + u, 0), P.en(a, y + u + 0.09, 0), P.en(b, y + v + 0.09, 0), P.en(b, y + v, 0), VERDE, [P.nx * g, 0, P.nz * g]); } }); }
    // Frontón bajo la cubierta baja del este (foto del Catastro, 2015): pared izquierda con tramo bajo y alto, numerada cada 3,5 m, y frontis al norte.
    // Desde el pabellón se ve el revés, también verde, con la señal de prohibido aparcar junto a la entrada.
    const S0: P2 = [-16.55, -80.1], N0: P2 = [-1.75, -98], largo = Math.hypot(N0[0] - S0[0], N0[1] - S0[1]), W = (d: number): P2 => [N0[0] + ((S0[0] - N0[0]) * d) / largo, N0[1] + ((S0[1] - N0[1]) * d) / largo], g0 = Math.min(suelo(...S0), suelo(...N0));
    firme([[-16.7, -80.2], [-11.2, -74.9], [4, -94.4], [-1.8, -98.2]], 0.17, MAT.hormigon, '#a8645a', 2);
    const muro = (a: P2, b: P2, h: number) => { for (const w of [frente(a, b), frente(b, a)]) { caja(w, 0, w.L, g0 - 0.4, y + h, 0, 0.12, MURO, MAT.enfoscado); w.plano(m, 0, w.L, y + h, y + h, 0, MURO); } segs.push([...a, ...b]); };
    muro(W(0), W(13), 6.6); muro(W(13), W(largo), 4.3); const F1: P2 = [3.9, -94.3]; muro(W(0), F1, 6.6);
    { const F = frente(W(0), F1), R = frente(F1, W(0)), Z = F.nx * (-6 + 1.75) + F.nz * (-86 + 98) > 0 ? F : R, g = suelo(1, -96) + 0.17; m.con(MAT.enfoscado, () => Z.plano(m, 0, Z.L, g + 0.6, g + 0.68, 0.126, '#d9dcd4')); cinta([[-14.2, -78], [1.9, -95.4]], 0.08, 0.2, MAT.enfoscado, '#e4dfd4', 1, 0.01);
      const A = frente(W(0), W(largo)), B = frente(W(largo), W(0)), D = A.nx * 4 + A.nz * 3 > 0 ? A : B; for (let k = 1; k <= 6; k++) { const q = W(k * 3.5), h = suelo(...q) + 0.17, N = new Pared(q[0], q[1], D.ux, D.uz, 1); N.nx = D.nx; N.nz = D.nz; m.con(MAT.enfoscado, () => { N.plano(m, -0.05, 0.05, h, h + 1.35, 0.126, '#e4e4de'); disco(N, 0, h + 1.45, 0.14, 0.127, '#e4e4de', 14); }); texto(N, String(k), 0, h + 1.38, 0.14, 0.13, NEGRO); } }
    // cierre hacia Apaolaza: bloque gris con dos ventanucos y chapa encima (Street View)
    { const a: P2 = [-15.9, -79.3], b: P2 = [-11.2, -74.9], g = Math.min(suelo(...a), suelo(...b)); for (const w of [frente(a, b), frente(b, a)]) { caja(w, 0, w.L, g - 0.3, g + 2.8, 0, 0.1, '#a5a49f', MAT.enfoscado); m.con(MAT.enfoscado, () => { for (let i = 1; i <= 14; i++) { const h = g + 2.8 - i * 0.2; w.plano(m, 0, w.L, h - 0.005, h + 0.005, 0.102, '#8b8a85'); for (let q = i % 2 ? 0.4 : 0.2; q < w.L; q += 0.4) w.plano(m, q - 0.005, q + 0.005, h, h + 0.2, 0.102, '#8f8e89'); } }); caja(w, 0, w.L, g + 2.8, y + 7.3, 0, 0.04, CHAPA, MAT.metal); m.con(MAT.metal, () => { for (let s = 0.2; s < w.L; s += 0.4) w.plano(m, s, s + 0.12, g + 2.8, y + 7.3, 0.045, '#7e93a3'); }); for (const s of [w.L * 0.33, w.L * 0.72]) m.con(MAT.vidrio, () => w.plano(m, s - 0.25, s + 0.25, g + 1.9, g + 2.35, 0.104, '#2b3036')); } segs.push([...a, ...b]); }
    // cubierta baja del lado de las casas y cuerpo de teja del extremo norte
    const B: P2[] = [[-16.7, -80.2], [-11.2, -74.9], [4, -94.4], [-1.8, -98.2]], hb = [7.9, 7.4, 7.4, 7.9], v = (p: P2, h: number): V3 => [p[0], y + h, p[1]];
    m.con(MAT.metal, () => { m.quad(v(B[0], hb[0]), v(B[1], hb[1]), v(B[2], hb[2]), v(B[3], hb[3]), '#b4bfc6', ARRIBA); m.quad(v(B[0], hb[0] - 0.1), v(B[1], hb[1] - 0.1), v(B[2], hb[2] - 0.1), v(B[3], hb[3] - 0.1), '#8f8873', [0, -1, 0]); });
    { const P = frente(B[1], B[2]); for (const w of [P, frente(B[2], B[1])]) caja(w, 0, w.L, y + 7.05, y + 7.42, 0, 0.05, CHAPA, MAT.metal); for (let k = 0; k <= 4; k++) { const [x, , z] = P.en(0.2 + ((P.L - 0.4) * k) / 4, 0, 0); m.con(MAT.metal, () => poste(m, x, z, y - 0.6, y + 7.3, 0.24, VERDE)); choca(x, z, 0.16); } }
    const N: P2[] = [[1.3, -101.6], [8.2, -95.2], [4.7, -93], [-1.4, -98.2]]; N.forEach((a, k) => { const b = N[(k + 1) % 4], P = frente(a, b), R = frente(b, a); for (const w of [P, R]) { m.con(MAT.enfoscado, () => w.plano(m, 0, w.L, y - 1, y + 4.8, 0, '#c9b79c')); } segs.push([...a, ...b]); });
    m.con(MAT.teja, () => m.quad([1.2, y + 5.5, -102.2], [8.9, y + 5.5, -95.2], [4.7, y + 4.75, -92.5], [-1.9, y + 4.75, -98.1], '#a58371', ARRIBA)); m.con(MAT.enfoscado, () => { const c = N.map((p, k) => v(p, k < 2 ? 5.45 : 4.8)); m.quad(v(N[0], 4.8), v(N[1], 4.8), c[1], c[0], '#c9b79c', [0.68, 0, -0.73]); m.tri(v(N[1], 4.8), v(N[2], 4.8), c[1], '#c9b79c', [0.6, 0, 0.8]); m.tri(v(N[3], 4.8), v(N[0], 4.8), c[0], '#c9b79c', [-0.6, 0, -0.8]); }); }

  // ==================== nave blanca con placas solares ====================
  { const Q: P2[] = [[-56, -169], [-23, -143.6], [-33.5, -120.6], [-68.6, -151.4]], y = -0.9, H = [11.3, 11.9, 10.6, 9.2];
    Q.forEach((a, k) => { const j = (k + 1) % 4, b = Q[j], P = frente(a, b), g = (a[0] + b[0]) / 2 + P.nx * 3, f = (a[1] + b[1]) / 2 + P.nz * 3, dentro = Math.hypot(g + 45, f + 146) < Math.hypot((a[0] + b[0]) / 2 + 45, (a[1] + b[1]) / 2 + 146), s = dentro ? -1 : 1; segs.push([...a, ...b]);
      m.con(MAT.enfoscado, () => m.quad([a[0], y - 2, a[1]], [b[0], y - 2, b[1]], [b[0], y + H[j], b[1]], [a[0], y + H[k], a[1]], '#eceae4', [P.nx * s, 0, P.nz * s])); });
    const te = (s: number, t: number, d = 0): V3 => { const L = (a: number, b: number, c: number, f: number) => (a + (b - a) * s) * (1 - t) + (f + (c - f) * s) * t; return [L(Q[0][0], Q[1][0], Q[2][0], Q[3][0]), y + L(H[0], H[1], H[2], H[3]) + d, L(Q[0][1], Q[1][1], Q[2][1], Q[3][1])]; };
    m.con(MAT.metal, () => { m.quad(te(0, 0), te(1, 0), te(1, 1), te(0, 1), '#e3e5e6', ARRIBA); });
    m.con(MAT.vidrio, () => { for (let k = 0; k < 6; k++) { const t = 0.12 + k * 0.13; m.quad(te(0.06, t, 0.12), te(0.7, t, 0.12), te(0.7, t + 0.055, 0.2), te(0.06, t + 0.055, 0.2), '#25303f', ARRIBA); m.quad(te(0.76, t, 0.12), te(0.94, t, 0.12), te(0.94, t + 0.055, 0.2), te(0.76, t + 0.055, 0.2), '#25303f', ARRIBA); } }); }

  // ==================== piscinas ====================
  { const vaso = (pl: P2[], ag: P2[]) => { firme(pl, 0.14, MAT.losa, '#e2d6b8', 2); const h = Math.max(...pl.map((p) => suelo(...p))) + 0.2; m.con(MAT.agua, () => m.quad(...(ag.map(([x, z]): V3 => [x, h, z]) as [V3, V3, V3, V3]), '#3f9fcf', ARRIBA));
      ag.forEach((a, k) => { const b = ag[(k + 1) % 4], P = frente(a, b); caja(P, 0, P.L, h - 0.5, h + 0.07, -0.2, 0.2, '#efe9da', MAT.losa); segs.push([...a, ...b]); }); };
    vaso([[-55, -127.1], [-42.9, -117.1], [-58.6, -95.7], [-70, -106.4]], [[-55.7, -121.7], [-48.1, -115.7], [-60, -100.5], [-67.1, -107.1]]);
    vaso([[-77.5, -124.5], [-69.5, -117.5], [-76, -110], [-83.5, -116.5]], [[-77.8, -119.7], [-73.2, -117], [-76, -113.2], [-80.3, -116]]);
    // tapia blanca con valla hacia el cauce
    const l: P2[] = [[-62.5, -84.5], [-55, -93.4], [-47.5, -102.7], [-40, -112], [-34, -119.6]]; for (let k = 0; k + 1 < l.length; k++) for (const P of [frente(l[k], l[k + 1]), frente(l[k + 1], l[k])]) { const g = suelo(...l[k]) + 1.55; caja(P, 0, P.L, g - 2.4, g, 0, 0.11, '#ece8df', MAT.enfoscado); caja(P, 0, P.L, g, g + 0.07, 0, 0.15, '#d9d3c7', MAT.hormigon); } for (let k = 0; k + 1 < l.length; k++) segs.push([...l[k], ...l[k + 1]]);
    for (let k = 0; k + 1 < l.length; k++) { const P = frente(l[k], l[k + 1]), g = suelo(...l[k]) + 1.55; m.con(MAT.metal, () => { for (let s = 0; s < P.L; s += 2.4) { const [x, , z] = P.en(s, 0, 0); poste(m, x, z, g, g + 1.1, 0.05, '#8c9290'); } for (const h of [0.3, 0.7, 1.05]) for (const v of [1, -1]) P.caja(m, 0, P.L, g + h, g + h + 0.015, v * 0.005, v * 0.01, '#9aa09d'); }); }
    // cipreses por parejas y abeto
    const cipres = (x: number, z: number, h: number) => { const y = suelo(x, z); m.con(MAT.hoja, () => hojas(m, 2600, x * 7 + z, 0.24, ['#3c4c2c', '#4a5a34', '#5b6538', '#35442a'], (a, b) => { const g = a * 6.283 * 5, r = 0.95 * Math.pow(Math.sin(Math.min(1, b * 0.93 + 0.07) * 3.05), 0.55); return { p: [x + Math.cos(g) * r, y + 0.2 + b * h, z + Math.sin(g) * r], n: [Math.cos(g), 0.35, Math.sin(g)] }; })); m.con(MAT.madera, () => poste(m, x, z, y - 0.2, y + h * 0.8, 0.5, '#33402a')); choca(x, z, 0.3); };
    for (let k = 0; k < 6; k++) { const x = -61.5 + k * 4.3, z = -90 - k * 5.35; cipres(x, z, 6.4 + azar(k) * 1); cipres(x + 1.1, z - 1.4, 6.1 + azar(k + 9)); }
    abeto(-37.5, -119.5, 9, 2.4); }
  void caja3; void raya;  void tapa; void barandilla; void farola; void fernandina; void cerca; void grande;
  // ==================== lavadero viejo: pórtico de pilares de ladrillo ====================
  { const A: P2 = [-23.1, -1.6], B: P2 = [-38.1, -21.5], P = frente(A, B), LAD = '#bb6c52', GR = '#7d4c42', CAL = '#ddd8cc', AM = '#cfae68', F = 5.5, g = (s: number, d = 0) => { const [x, , z] = P.en(s, 0, d); return suelo(x, z); };
    let ym = -99; for (let s = 0; s <= P.L; s += 1) ym = Math.max(ym, g(s)); const alero = ym + 2.7, cumbre = alero + 1.1, S = frente(B, A), dentro = (s0: number, s1: number, y0: number, y1: number, d: number, c: string, mat: number) => caja(P, s0, s1, y0, y1, d, d + 0.06, c, mat);
    // solera, pared interior amarilla con zócalo granate y testeros
    firme([A, B, [-42.2, -17.8], [-28, 1.4]], 0.16, MAT.hormigon, '#9c9287', 2);
    dentro(0, P.L, ym - 1.6, alero - 0.1, -F, AM, MAT.enfoscado); dentro(0, P.L, ym - 1.6, ym + 0.95, -F + 0.05, GR, MAT.enfoscado);
    m.con(MAT.enfoscado, () => { S.x = P.en(P.L, 0, -F)[0]; S.z = P.en(P.L, 0, -F)[2]; S.plano(m, 0, P.L, ym - 1.6, alero, 0.02, '#cbb596'); });
    for (const [s, f] of [[0, 1], [P.L, -1]]) { const e = (d: number, y: number, o: number): V3 => P.en(s + o * f, y, d); m.con(MAT.piedra, () => { for (const [o, v] of [[0, -1], [0.3, 1]]) { const N: V3 = [P.ux * v * f, 0, P.uz * v * f]; m.quad(e(0, ym - 1.6, o), e(-F, ym - 1.6, o), e(-F, alero, o), e(0, alero, o), v < 0 ? '#c4ad8c' : AM, N); m.tri(e(0, alero, o), e(-F, alero, o), e(-F / 2, cumbre - 0.06, o), v < 0 ? '#c4ad8c' : AM, N); } }); }
    // paneles informativos, sin texto: no se leía en la imagen
    for (const s of [6, 11, 16]) caja(P, s, s + 1.2, ym + 1.05, ym + 1.85, -F + 0.05, -F + 0.1, '#e9e6dd', MAT.plastico);
    // pilares, viga de madera y antepecho corrido con un paso en cada extremo
    const cortes = [0, 3.1, 7.2, 11.3, 15.4, 19.5, 22, P.L]; 
    cortes.forEach((s, k) => { const a = Math.min(P.L - 0.42, Math.max(0, s - 0.21)); { const y0 = g(a) - 0.5, y1 = alero - 0.2, b = a + 0.42; // cada cara con su aparejo: con un solo marco el ladrillo de los costados salía estirado
      for (const [d0, v] of [[0, 1], [-0.42, -1]]) { m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 4, L: P.L }; m.quad(P.en(a, y0, d0), P.en(b, y0, d0), P.en(b, y1, d0), P.en(a, y1, d0), LAD, [P.nx * v, 0, P.nz * v]); }
      for (const [s0, v] of [[a, -1], [b, 1]]) { const o = P.en(s0, 0, -0.42); m.marco = { ox: o[0], oz: o[2], ux: P.nx, uz: P.nz, tipo: 4, L: 0.42 }; m.quad(P.en(s0, y0, -0.42), P.en(s0, y0, 0), P.en(s0, y1, 0), P.en(s0, y1, -0.42), LAD, [P.ux * v, 0, P.uz * v]); }
      m.marco = null; } const [x, , z] = P.en(a + 0.2, 0, -0.2); choca(x, z, 0.22);
      if (k > 0 && k < cortes.length - 2) { const b = cortes[k + 1] - 0.21, y = Math.max(g(s), g(b)) + 0.9; caja(P, s + 0.21, b, y - 1.7, y, -0.32, -0.08, GR, MAT.enfoscado); caja(P, s + 0.21, b, y, y + 0.07, -0.36, -0.04, CAL, MAT.enfoscado); segs.push([P.en(s, 0, -0.2)[0], P.en(s, 0, -0.2)[2], P.en(b, 0, -0.2)[0], P.en(b, 0, -0.2)[2]]); } });
    // dintel encalado y cerchas de madera, como en la foto del Catastro (2015)
    caja(P, 0, P.L, alero - 0.24, alero - 0.02, -0.36, -0.05, CAL, MAT.enfoscado);
    for (const s of [3.1, 7.2, 11.3, 15.4, 19.5]) { const T = frente(((q) => [q[0], q[2]] as P2)(P.en(s, 0, 0)), ((q) => [q[0], q[2]] as P2)(P.en(s, 0, -F))); caja(T, 0.1, F - 0.05, alero - 0.12, alero + 0.06, -0.08, 0.08, '#4d3a2c', MAT.madera); caja(T, F / 2 - 0.08, F / 2 + 0.08, alero + 0.06, cumbre - 0.1, -0.07, 0.07, '#4d3a2c', MAT.madera); m.con(MAT.madera, () => { for (const [a, b] of [[0.2, F / 2], [F - 0.2, F / 2]]) for (const g of [1, -1]) m.quad(T.en(a, alero + 0.04, g * 0.07), T.en(b, cumbre - 0.26, g * 0.07), T.en(b, cumbre - 0.1, g * 0.07), T.en(a, alero + 0.18, g * 0.07), '#4d3a2c', [T.nx * g, 0, T.nz * g]); }); }
    // cubierta de teja a dos aguas, con su cara interior de madera
    const t = (s: number, d: number, y: number) => P.en(s, y, d); m.con(MAT.teja, () => { m.quad(t(-0.2, 0.4, alero - 0.1), t(P.L + 0.2, 0.4, alero - 0.1), t(P.L + 0.2, -F / 2, cumbre), t(-0.2, -F / 2, cumbre), '#a58371', ARRIBA); m.quad(t(-0.2, -F - 0.4, alero - 0.1), t(P.L + 0.2, -F - 0.4, alero - 0.1), t(P.L + 0.2, -F / 2, cumbre), t(-0.2, -F / 2, cumbre), '#a58371', ARRIBA); });
    m.con(MAT.madera, () => { for (const d of [0.4, -F - 0.4]) m.quad(t(-0.2, d, alero - 0.18), t(P.L + 0.2, d, alero - 0.18), t(P.L + 0.2, -F / 2, cumbre - 0.08), t(-0.2, -F / 2, cumbre - 0.08), '#8a6a4f', [0, -1, 0]); }); for (const [Q, d] of [[P, 0.4]] as [Pared, number][]) caja(Q, -0.2, P.L + 0.2, alero - 0.18, alero - 0.09, d - 0.03, d, '#8b6a58', MAT.barro);
    const q = [P.en(0, 0, -F), P.en(P.L, 0, -F)]; segs.push([q[0][0], q[0][2], q[1][0], q[1][2]], [...A, q[0][0], q[0][2]], [...B, q[1][0], q[1][2]]); }

  // ==================== jardinera triangular con el letrero del pueblo y sus dos parterres ====================
  { firme([[106.4, 97.4], [109, 95.6], [114.6, 101.2], [118.3, 108.4], [120.6, 117], [116, 118.6], [113.4, 113.4], [110, 107.2]], 0.14, MAT.hormigon, '#8f8579', 2);
    // parterres de tierra con encintado, vistos en la foto aérea
    const bordillo = (r: P2[]) => { const h = (x: number, z: number) => suelo(x, z) + 0.3; firme(r, 0.24, MAT.tierra, '#7d6754', 1.5); r.forEach((a, k) => { const b = r[(k + 1) % r.length], P = frente(a, b), n = Math.max(1, Math.round(P.L / 1.2)); m.con(MAT.piedra, () => { for (let i = 0; i < n; i++) { const s0 = (P.L * i) / n, s1 = (P.L * (i + 1)) / n, p = (s: number, d: number, y?: number): V3 => { const [x, , z] = P.en(s, 0, d), [cx, , cz] = P.en(s, 0, 0); return [x, y ?? h(cx, cz), z]; }, c = matiz('#b3ab9e', azar(i * 5 + a[0] + k), 0.1); m.quad(p(s0, -0.07), p(s1, -0.07), p(s1, 0.07), p(s0, 0.07), c, ARRIBA); for (const g of [1, -1]) { const A = p(s0, 0.07 * g), B = p(s1, 0.07 * g); m.quad(A, B, [B[0], B[1] - 0.4, B[2]], [A[0], A[1] - 0.4, A[2]], c, [P.nx * g, 0, P.nz * g]); } } }); }); };
    bordillo([[109, 97.6], [115.4, 104.9], [114.8, 106.1], [111.5, 105.1], [106.9, 99.5]]); bordillo([[116.9, 109.2], [118.1, 110.3], [119.8, 116.8], [116.2, 117.8], [114.2, 113]]);
    const T: P2[] = [[110.7, 106.4], [115.2, 107.2], [113.4, 110]], y = Math.max(...T.map((p) => suelo(...p))) + 0.62, cx = 113.3, cz = 107.75;
    T.forEach((a, k) => { const b = T[(k + 1) % 3]; for (const P of [frente(a, b), frente(b, a)]) { caja(P, -0.08, P.L + 0.08, y - 1.3, y, 0, 0.1, '#ece9e1', MAT.enfoscado); caja(P, -0.1, P.L + 0.1, y, y + 0.05, 0, 0.14, '#d8d3c8', MAT.piedra); } segs.push([...a, ...b]); });
    m.con(MAT.tierra, () => m.tri([T[0][0], y - 0.08, T[0][1]], [T[1][0], y - 0.08, T[1][1]], [T[2][0], y - 0.08, T[2][1]], '#7b6350', ARRIBA));
    // pedestal: zócalo, fuste con aristas vivas, imposta moldurada y losa de remate
    const P = hacia(cx, cz, [106, 104]), bl = (r: number, a: number, b: number, c: string, mat: number) => caja(P, -r, r, y + a, y + b, -r, r, c, mat);
    bl(0.42, -0.3, 0.16, '#d8d3c8', MAT.piedra); bl(0.37, 0.16, 0.22, '#e2ddd2', MAT.piedra); bl(0.32, 0.22, 1.75, '#efece5', MAT.enfoscado); bl(0.35, 1.75, 1.8, '#e2ddd2', MAT.piedra); bl(0.4, 1.8, 1.88, '#d8d3c8', MAT.piedra); bl(0.34, 1.88, 1.93, '#e2ddd2', MAT.piedra);
    const E = 0.44; m.con(MAT.plastico, () => escudo((q, capa, c) => poli(P, q.map(([a, b]): P2 => [a * E, y + 0.78 + b * E]), 0.325 + capa * 0.0015, c)));
    texto(P, 'MOYUELA', 0, y + 0.52, 0.085, 0.327, NEGRO);
    // gallo de forja: silueta plana vista por las dos caras
    m.con(MAT.metal, () => { const G: P2[] = [[-0.36, 0.7], [-0.33, 0.52], [-0.2, 0.34], [-0.06, 0.24], [0.1, 0.24], [0.2, 0.36], [0.25, 0.56], [0.27, 0.66], [0.38, 0.69], [0.28, 0.74], [0.3, 0.82], [0.25, 0.79], [0.23, 0.87], [0.18, 0.81], [0.13, 0.85], [0.12, 0.74], [0.07, 0.56], [-0.08, 0.5], [-0.14, 0.62], [-0.16, 0.8], [-0.25, 0.9], [-0.38, 0.88], [-0.44, 0.76]], R = hacia(cx, cz, [cx * 2 - 106, cz * 2 - 104]); poli(P, G.map(([a, b]): P2 => [a, y + 1.9 + b]), 0.01, NEGRO); poli(R, G.map(([a, b]): P2 => [-a, y + 1.9 + b]), 0.01, NEGRO); for (const s of [-0.03, 0.07]) { P.caja(m, s - 0.012, s + 0.012, y + 1.92, y + 2.17, -0.01, 0.01, NEGRO); P.caja(m, s - 0.02, s + 0.09, y + 1.92, y + 1.94, -0.012, 0.012, NEGRO); } });
    // plantas vistas: arbusto en la jardinera, yuca en el parterre norte y palmera en la acera
    m.con(MAT.hoja, () => { arbusto(m, 111.9, y + 0.42, 107.15, 0.62, ['#46592f', '#5a6f3b', '#6d8347']); });
    const roseta = (x: number, yy: number, z: number, n: number, l: number, cae: number, w: number, tt: string[]) => m.con(MAT.hoja, () => { for (let k = 0; k < n; k++) { const a = k * 2.4, f = (k + 0.5) / n, el = 1.35 - f * 1.5, c = tt[k % tt.length]; let p: V3 = [x, yy, z]; for (let i = 0; i < 3; i++) { const g = el - i * cae, d = l / 3, q: V3 = [p[0] + Math.cos(a) * Math.cos(g) * d, p[1] + Math.sin(g) * d, p[2] + Math.sin(a) * Math.cos(g) * d], u = w * [0.6, 1, 0.7][i], v = w * [1, 0.7, 0.05][i], sx = -Math.sin(a), sz = Math.cos(a); m.quad([p[0] - sx * u, p[1], p[2] - sz * u], [p[0] + sx * u, p[1], p[2] + sz * u], [q[0] + sx * v, q[1], q[2] + sz * v], [q[0] - sx * v, q[1], q[2] - sz * v], matiz(c, azar(k + i), 0.12), [0, 1, 0]); p = q; } } });
    { const g = suelo(110.4, 99.9) + 0.2; m.con(MAT.madera, () => poste(m, 110.4, 99.9, g - 0.2, g + 0.95, 0.16, '#7d6a52')); roseta(110.4, g + 0.95, 99.9, 46, 0.75, 0.12, 0.03, ['#5d7340', '#6f8449', '#4f6438']); choca(110.4, 99.9, 0.15); }
    { const g = suelo(104.4, 94); m.con(MAT.tierra, () => m.quad([103.8, g + 0.2, 93.4], [105, g + 0.2, 93.4], [105, g + 0.2, 94.6], [103.8, g + 0.2, 94.6], '#6f5b49', ARRIBA)); m.con(MAT.madera, () => { for (let k = 0; k < 9; k++) poste(m, 104.4, 94, g - 0.1 + k * 0.3, g + 0.22 + k * 0.3, k % 2 ? 0.36 : 0.42, k % 2 ? '#6f5a45' : '#7d6750'); }); roseta(104.4, g + 2.6, 94, 40, 1.7, 0.4, 0.13, ['#4f6a35', '#5f7b3f', '#44592e']); choca(104.4, 94, 0.25); } }

  // ==================== paso de peatones de la A-2306 ante el bar ====================
  cebra([15.3, 88.9], [19.1, 84.3], 4);
  void mata; void roca; void junco; void trazos; void direccion; void patas; void arbusto; return { hacia, texto, disco, poli, palo, cable, frente, caja, figura };
}
export type Piezas = ReturnType<typeof detalles>;
