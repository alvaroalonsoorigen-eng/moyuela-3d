import { PUEBLO } from '../pueblo';
import { mallaFranjas } from './franjas';
import { mallaPropia } from './propio';
import { azar, caja, dentro, pares, type Calle, type Datos } from '../datos';
import { Malla, MAT, matiz, type V3 } from './malla';
import { Pared } from './pared';
import { type Segmento } from './edificios';

const CALLES_CASCO = new Set(['residential', 'living_street', 'pedestrian', 'service', 'tertiary', 'unclassified', 'primary']);
const ENLOSADAS = /Iglesia|Plaza/;
const ARRIBA: V3 = [0, 1, 0];

type Muro = { p: Pared; calle: Calle | null; plaza: boolean };

class Rejilla<T> {
  m = new Map<string, T[]>();
  constructor(public c = 8) {}
  meter(x0: number, z0: number, x1: number, z1: number, v: T) {
    for (let i = Math.floor(Math.min(x0, x1) / this.c); i <= Math.floor(Math.max(x0, x1) / this.c); i++)
      for (let j = Math.floor(Math.min(z0, z1) / this.c); j <= Math.floor(Math.max(z0, z1) / this.c); j++) {
        const k = i + ',' + j;
        (this.m.get(k) ?? this.m.set(k, []).get(k)!).push(v);
      }
  }
  cerca(x: number, z: number, r: number): Set<T> {
    const out = new Set<T>();
    for (let i = Math.floor((x - r) / this.c); i <= Math.floor((x + r) / this.c); i++)
      for (let j = Math.floor((z - r) / this.c); j <= Math.floor((z + r) / this.c); j++)
        for (const v of this.m.get(i + ',' + j) ?? []) out.add(v);
    return out;
  }
}

function distSeg(x: number, z: number, ax: number, az: number, bx: number, bz: number) {
  const ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez || 1;
  const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / l2));
  return Math.hypot(x - ax - ex * t, z - az - ez * t);
}

type Acera = { ancho: number; alto: number; color: string; mat: number; firme: number };
/** Tipo de acera de cada calle, comprobado en Street View. Sin entrada: sin acera. */
export function aceraDe(c: Calle | null): Acera | null {
  const n = c?.nombre ?? '';
  const a = PUEBLO.aceras.find(([r]) => r.test(n));
  if (a) return { ...a[1], mat: MAT[a[1].mat] };
  return null;
}

export function mallaUrbano(d: Datos, suelo: (x: number, z: number) => number) {
  const m = new Malla(), segmentos: Segmento[] = [], cables: number[] = [];

  const casas = new Rejilla<{ p: number[]; b: ReturnType<typeof caja> }>();
  for (const e of d.edificios) { const b = caja(e.p); casas.meter(b.x0, b.z0, b.x1, b.z1, { p: e.p, b }); }
  const enCasa = (x: number, z: number) => [...casas.cerca(x, z, 0)].some((q) => x >= q.b.x0 && x <= q.b.x1 && z >= q.b.z0 && z <= q.b.z1 && dentro(x, z, q.p));
  const tramos = new Rejilla<{ c: Calle; a: [number, number]; b: [number, number] }>();
  const delCasco = d.calles.filter((c) => CALLES_CASCO.has(c.tipo));
  for (const c of delCasco) for (let k = 0; k + 3 < c.p.length; k += 3) {
    const a: [number, number] = [c.p[k], c.p[k + 2]], b: [number, number] = [c.p[k + 3], c.p[k + 5]];
    tramos.meter(a[0], a[1], b[0], b[1], { c, a, b });
  }
  const calleEn = (x: number, z: number): Calle | null => {
    let mejor: Calle | null = null, md = Infinity;
    for (const t of tramos.cerca(x, z, 10)) {
      const dd = distSeg(x, z, t.a[0], t.a[1], t.b[0], t.b[1]) - t.c.ancho / 2;
      if (dd < 2.5 && dd < md) { md = dd; mejor = t.c; }
    }
    return mejor;
  };
  const plazas = d.zonas.filter((z) => z.tipo === 'plaza');
  const enPlaza = (x: number, z: number) => plazas.some((q) => dentro(x, z, q.p));

  const muros: Muro[] = [];
  const porMuro = new Rejilla<Muro>();
  for (const e of d.edificios) {
    const r = pares(e.p);
    for (let i = 0; i < r.length; i++) {
      const [ax, az] = r[i], [bx, bz] = r[(i + 1) % r.length];
      const L = Math.hypot(bx - ax, bz - az);
      if (L < 1.5) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L;
      let p = new Pared(ax, az, ux, uz, L);
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      if (dentro(mx + p.nx * 0.3, mz + p.nz * 0.3, e.p)) p = new Pared(bx, bz, -ux, -uz, L);
      const [ox, , oz] = p.en(L / 2, 0, 0.6);
      if (enCasa(ox, oz)) continue;
      const [cx, , cz] = p.en(L / 2, 0, 1.5);
      const calle = calleEn(cx, cz), plaza = enPlaza(cx, cz);
      if (!calle && !plaza) continue;
      const w = { p, calle, plaza };
      muros.push(w);
      porMuro.meter(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), w);
    }
  }
  // Paredes y tapias, para medir la calle de fachada a fachada.
  const lados = new Rejilla<number[]>();
  for (const e of d.edificios) { const r = pares(e.p); r.forEach((p, i) => { const q = r[(i + 1) % r.length]; lados.meter(p[0], p[1], q[0], q[1], [...p, ...q]); }); }
  for (const t of d.tapias ?? []) for (let k = 0; k + 3 < t.length; k += 2) lados.meter(t[k], t[k + 1], t[k + 2], t[k + 3], t.slice(k, k + 4));
  // De frente y en diagonal: en una esquina el paso se estrecha en oblicuo.
  const libre = (P: Pared, s: number) => {
    const [x, , z] = P.en(s, 0, 0.15); let mejor = 9;
    for (const g of [0, -0.6, 0.6]) { const c = Math.cos(g), q = Math.sin(g), rx = P.nx * c + P.ux * q, rz = P.nz * c + P.uz * q;
      for (const [ax, az, bx, bz] of lados.cerca(x, z, 9)) { const ex = bx - ax, ez = bz - az, D = rx * ez - rz * ex; if (Math.abs(D) < 1e-6) continue; const t = ((ax - x) * ez - (az - z) * ex) / D, u = ((ax - x) * rz - (az - z) * rx) / D; if (t > 0.05 && u >= 0 && u <= 1 && t < mejor) mejor = t; } }
    return mejor + 0.15;
  };
  // Aceras: solo donde existen en la calle real (Street View, enero de 2025). En las calles estrechas no hay bordillo,
  // sino una franja de ladrillo a ras del hormigón; en muchas otras el firme llega liso hasta la pared.
  const puntas: { x: number; z: number; n: [number, number]; sale: [number, number]; ac: Acera }[] = [];
  for (const w of muros) {
    if (w.plaza && (!w.calle || ENLOSADAS.test(w.calle.nombre ?? ''))) continue;
    const ac = aceraDe(w.calle);
    if (!ac || PUEBLO.sinAcera?.(...((q) => [q[0], q[2]] as [number, number])(w.p.en(w.p.L / 2, 0, 0)))) continue;
    const P = w.p, n = Math.max(1, Math.round(P.L / 1.2)), { alto, color } = ac;
    // En los tramos estrechos la acera cede: siempre quedan 3 m de calzada, y por debajo de 35 cm no hay acera.
    const cabe = Array.from({ length: n + 1 }, (_, k) => { const l = libre(P, Math.min(P.L - 0.1, Math.max(0.1, (k * P.L) / n))), q = Math.min(ac.ancho, (l - 3) / 2 - 0.13); return q < 0.35 ? 0 : q; });
    const an = cabe.map((_, k) => Math.min(...cabe.slice(Math.max(0, k - 2), k + 3)));
    m.mat = ac.mat; m.giro = Math.atan2(P.uz, P.ux);
    for (let k = 0; k < n; k++) {
      const s0 = (k * P.L) / n, s1 = ((k + 1) * P.L) / n;
      const y = (s: number, dd: number) => { const [x, , z] = P.en(s, 0, dd); return suelo(x, z) + ac.firme + alto; };
      const w0 = an[k], w1 = an[k + 1]; if (!w0 && !w1) continue;
      const a = P.en(s0, y(s0, 0), 0), b = P.en(s1, y(s1, 0), 0), c = P.en(s1, y(s1, w1), w1), e = P.en(s0, y(s0, w0), w0);
      m.quad(a, b, c, e, matiz(color, azar(P.x * 7 + P.z + k), 0.05), ARRIBA);
      if (alto > 0.03) m.con(MAT.hormigon, () => {
        const q0 = P.en(s0, y(s0, w0) + 0.005, w0), q1 = P.en(s1, y(s1, w1) + 0.005, w1), r0 = P.en(s0, y(s0, w0) + 0.005, w0 + 0.13), r1 = P.en(s1, y(s1, w1) + 0.005, w1 + 0.13);
        m.quad(q0, q1, r1, r0, '#b9b3a7', ARRIBA);
        m.quad(r0, r1, [r1[0], r1[1] - alto - 0.24, r1[2]], [r0[0], r0[1] - alto - 0.24, r0[2]], '#a49d90', [P.nx, 0, P.nz]);
      });
    }
    // Testeros: la acera es un cuerpo macizo también en los extremos.
    if (alto > 0.03) m.con(MAT.hormigon, () => { for (const [s, g, ancho] of [[0, -1, an[0]], [P.L, 1, an[n]]]) if (ancho) { const q = (dd: number, h: number): V3 => { const [x, , z] = P.en(s, 0, dd); return [x, suelo(x, z) + (h ? ac.firme + alto : -0.1), z]; }; m.quad(q(0, 0), q(ancho + 0.13, 0), q(ancho + 0.13, 1), q(0, 1), '#a49d90', [P.ux * g, 0, P.uz * g]); } });
    m.mat = MAT.liso;
    for (const [s, g, an_] of [[0, -1, an[0]], [P.L, 1, an[n]]]) if (an_) { const [x, , z] = P.en(s, 0, 0); puntas.push({ x, z, n: [P.nx, P.nz], sale: [P.ux * g, P.uz * g], ac: { ...ac, ancho: an_ } }); }
  }
  // Esquinas: donde la fachada dobla hacia fuera, la cuña que faltaba entre dos aceras, con su bordillo.
  puntas.forEach((a, i) => puntas.slice(i + 1).forEach((b) => {
    if (Math.hypot(a.x - b.x, a.z - b.z) > 0.06 || a.n[0] * b.n[0] + a.n[1] * b.n[1] < 0.2 || a.sale[0] * b.n[0] + a.sale[1] * b.n[1] < 0.02) return;
    const { ac } = a, W = [a.ac.ancho, (a.ac.ancho + b.ac.ancho) / 2, b.ac.ancho], c = (n: [number, number], dd: number, baja = 0): V3 => { const x = a.x + n[0] * dd, z = a.z + n[1] * dd; return [x, suelo(x, z) + ac.firme + ac.alto + 0.003 - baja, z]; }, l = Math.hypot(a.n[0] + b.n[0], a.n[1] + b.n[1]), me: [number, number] = [(a.n[0] + b.n[0]) / l, (a.n[1] + b.n[1]) / l], N = [a.n, me, b.n] as [number, number][];
    for (let k = 0; k < 2; k++) { m.con(ac.mat, () => m.tri(c(N[k], 0), c(N[k], W[k]), c(N[k + 1], W[k + 1]), matiz(ac.color, 0.5, 0.05), ARRIBA)); if (ac.alto > 0.03) m.con(MAT.hormigon, () => { m.quad(c(N[k], W[k]), c(N[k + 1], W[k + 1]), c(N[k + 1], W[k + 1] + 0.13), c(N[k], W[k] + 0.13), '#b9b3a7', ARRIBA); m.quad(c(N[k], W[k] + 0.13), c(N[k + 1], W[k + 1] + 0.13), c(N[k + 1], W[k + 1] + 0.13, ac.alto + 0.24), c(N[k], W[k] + 0.13, ac.alto + 0.24), '#a49d90', [me[0], 0, me[1]]); }); }
  }));

  mallaFranjas(m, d);
  mallaPropia(d, suelo, m, segmentos);

  return { malla: m, segmentos, cables };
}
