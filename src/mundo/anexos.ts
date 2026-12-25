/** Piezas vistas en las fotos que las fachadas no dibujan: canalones, tejadillos, porches, escaleras exteriores, balcones de obra y terrazas.
 *  Los datos están en scripts/anexos.json. `lado` va de izquierda a derecha mirando la casa desde la calle y las `s` se cuentan igual. */
import { BufferAttribute, BufferGeometry } from 'three';
import lista from '../../scripts/anexos.json';
import { azar, type Datos, type Edificio } from '../datos';
import { anexo2 } from './anexos2';
import { alero, type Segmento } from './edificios';
import { Malla, MAT, matiz } from './malla';
import { Pared } from './pared';

type Suelo = (x: number, z: number) => number;
export type Anexo = {
  id: string; t: string; lado: number[]; n?: string; s0?: number; s1?: number; s?: number; w?: number; y?: number; alto?: number; vuelo?: number; c?: string; c2?: string;
  pilares?: number[]; barra?: string; sentido?: number; meseta?: number; mensula?: string; pizarra?: number; bajantes?: number[]; vidrio?: number;
  suelo?: number[]; pretil?: number; at?: number; pd?: number; vu?: number;
  /** Huecos de la fachada cuando la pieza sustituye a alguno. */
  h_nueva?: string; necesita_at?: number; corta?: number;
  peto?: number; fondo?: number; vanos?: number[][]; postes?: number[]; poste_c?: string; baranda?: number; techo?: string; losa?: string; zocalo?: string; entrada?: number[]; suelo_en?: string; fondo_h?: string;
  peldanos?: number; cartelas?: number[]; balaustre?: number; ladrillo?: number; texto?: string; placa?: string; relieve?: number; vuelo_alto?: number; pie_h?: number; pie_c?: string; inclina?: number; rejilla?: number;
};
const ANEXOS = lista as Anexo[], NEGRO = '#232122', LOSA = '#cfc8ba';

/** Antes de levantar las casas: azoteas sin faldón de teja y huecos que la pieza sustituye. */
export function preparaAnexos(d: Datos) {
  const igual = (a: number[], b: number[]) => a.every((v, i) => Math.abs(v - b[i]) < 0.3);
  for (const a of ANEXOS) {
    const f = d.edificios.find((q) => q.id === a.id)?.fachada; if (!f) continue;
    if (a.at) Object.assign(f, { at: a.at, pd: 0.01, vu: 0.02, ch: 0 });
    if (a.necesita_at) f.at = a.necesita_at;
    if (a.h_nueva === undefined) continue;
    const l = a.lado, r = [l[2], l[3], l[0], l[1]], es = (q?: number[]) => !!q && (igual(q, l) || igual(q, r)), o = f.otras?.find((q) => es(q.frente));
    if (es(f.frente)) f.h = a.h_nueva; else if (o) o.h = a.h_nueva; else console.warn('anexo sin fachada que cambiar:', a.id);
  }
}

/** Pared medida desde la izquierda del que mira. */
export class Cara {
  P: Pared; L: number;
  constructor(public m: Malla, [x0, z0, x1, z1]: number[]) { const L = this.L = Math.hypot(x1 - x0, z1 - z0); this.P = new Pared(x1, z1, (x0 - x1) / L, (z0 - z1) / L, L); }
  en(s: number, y: number, d: number) { return this.P.en(this.L - s, y, d); }
  caja(s0: number, s1: number, y0: number, y1: number, d0: number, d1: number, c: string, abajo = false) { this.P.caja(this.m, this.L - s1, this.L - s0, y0, y1, d0, d1, c, abajo); }
  /** Fábrica con su aparejo (8 = ladrillo). */
  obra(s0: number, s1: number, y0: number, y1: number, d0: number, d1: number, c: string, tipo = 8) {
    const { P, m } = this; m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo, L: P.L }; this.caja(s0, s1, y0, y1, d0, d1, c); m.marco = null;
  }
  /** Barandilla recta o inclinada: pasamanos, barra baja y un barrote cada `paso`. */
  baranda(s0: number, s1: number, y0: number, y1: number, d: number, c: string, H = 0.95, paso = 0.14) {
    const { m } = this, n = Math.max(1, Math.round(Math.abs(s1 - s0) / paso)), k = (i: number) => [s0 + ((s1 - s0) * i) / n, y0 + ((y1 - y0) * i) / n];
    const viga = (h: number, g: number) => { const a = (s: number, y: number, q: number) => this.en(s, y, d + q);
      m.quad(a(s0, y0 + h, g), a(s1, y1 + h, g), a(s1, y1 + h + 2 * g, g), a(s0, y0 + h + 2 * g, g), c, [this.P.nx, 0, this.P.nz]);
      m.quad(a(s0, y0 + h, -g), a(s1, y1 + h, -g), a(s1, y1 + h + 2 * g, -g), a(s0, y0 + h + 2 * g, -g), c, [-this.P.nx, 0, -this.P.nz]);
      m.quad(a(s0, y0 + h + 2 * g, -g), a(s1, y1 + h + 2 * g, -g), a(s1, y1 + h + 2 * g, g), a(s0, y0 + h + 2 * g, g), c, [0, 1, 0]); };
    m.con(MAT.metal, () => {
      viga(H - 0.04, 0.02); viga(0.1, 0.012);
      for (let i = 0; i <= n; i++) { const [s, y] = k(i), r = i === 0 || i === n ? 0.018 : 0.008, a = (q: number, h: number, e: number) => this.en(q, h, d + e);
        // Barrote de dos caras cruzadas, visto por los dos lados.
        for (const l of [1, -1]) { m.quad(a(s - r, y, 0), a(s + r, y, 0), a(s + r, y + H, 0), a(s - r, y + H, 0), c, [this.P.nx * l, 0, this.P.nz * l]); m.quad(a(s, y, -r), a(s, y, r), a(s, y + H, r), a(s, y + H, -r), c, [this.P.ux * l, 0, this.P.uz * l]); } }
    });
  }
  /** Lo mismo, de la pared hacia fuera. */
  costado(s: number, y: number, d0: number, d1: number, c: string, H = 0.95) {
    const a = this.en(s, 0, d0), b = this.en(s, 0, d1); new Cara(this.m, [a[0], a[2], b[0], b[2]]).baranda(0, Math.abs(d1 - d0), y, y, 0, c, H);
  }
}

function tejadillo(C: Cara, a: Anexo, y: number) {
  const { m } = C, s0 = a.s0 ?? 0, s1 = a.s1 ?? C.L, v = a.vuelo ?? 0.6, cae = v * 0.5, c = a.c ?? '#a8553f', e = (s: number, h: number, d: number) => C.en(s, h, d), n = C.P;
  m.con(a.pizarra ? MAT.piedra : MAT.teja, () => m.quad(e(s0, y, 0), e(s1, y, 0), e(s1, y - cae, v), e(s0, y - cae, v), c, [0, 1, 0]));
  m.con(MAT.madera, () => {
    const g = 0.07, b = a.mensula ?? '#8a6a4c'; m.quad(e(s0, y - g, 0), e(s1, y - g, 0), e(s1, y - cae - g, v), e(s0, y - cae - g, v), b, [0, -1, 0]);
    m.quad(e(s0, y - cae - g, v), e(s1, y - cae - g, v), e(s1, y - cae, v), e(s0, y - cae, v), a.pizarra ? c : b, [n.nx, 0, n.nz]);
    for (const [s, l] of [[s0, 1], [s1, -1]]) m.quad(e(s, y - g, 0), e(s, y - cae - g, v), e(s, y - cae, v), e(s, y, 0), b, [n.ux * l, 0, n.uz * l]);
    if (a.mensula) for (const s of [s0 + 0.12, s1 - 0.12]) { C.caja(s - 0.04, s + 0.04, y - 0.62, y - g, 0, 0.07, b, true); for (const l of [-0.04, 0.04]) m.quad(e(s + l, y - 0.6, 0.05), e(s + l, y - 0.48, 0.05), e(s + l, y - cae - g, v - 0.1), e(s + l, y - cae - g - 0.1, v - 0.1), b, [n.ux * -l, 0, n.uz * -l]); }
  });
  // Bocas de teja en el borde: una fila de medias cañas de tres caras.
  if (!a.pizarra) m.con(MAT.barro, () => { const k = Math.round((s1 - s0) / 0.2), p = (s1 - s0) / k, r = p * 0.42; for (let i = 0; i < k; i++) { const s = s0 + (i + 0.5) * p, h = y - cae, t = matiz(c, ((i * 7) % 5) / 5, 0.12), q: [number, number][] = [[-r, 0], [-r * 0.5, r * 0.8], [r * 0.5, r * 0.8], [r, 0]];
    for (let j = 0; j < 3; j++) m.quad(e(s + q[j][0], h + q[j][1], v + 0.04), e(s + q[j + 1][0], h + q[j + 1][1], v + 0.04), e(s + q[j + 1][0], y + q[j + 1][1], 0), e(s + q[j][0], y + q[j][1], 0), t, [n.ux * -q[j][0] * 0.3, 1, n.uz * -q[j][0] * 0.3]); } });
}

/** Vuelo del alero de una casa, con la misma regla que edificios.ts. */
function vuelo(e: Edificio) {
  const f = e.fachada, nave = e.uso === 'industrial' || e.uso === 'agricola', z = azar(e.id + 'al'), al = f?.al ?? (f?.m === 'b' || nave ? '' : z < (f?.m === 'r' ? 0.45 : 0.25) ? 'ladrillo' : z > 0.65 ? 'madera' : '');
  return f?.vu ?? (nave ? 0.25 : al === 'madera' ? 0.62 : al === 'ladrillo' ? 0.32 : 0.45);
}

/** Canalón bajo el alero, con las bajantes que se ven. */
function canalon(C: Cara, a: Anexo, e: Edificio, pisa: Suelo) {
  const { m } = C, c = a.c ?? '#9a9c9c', v = a.vuelo ?? vuelo(e), s0 = (a.s0 ?? 0) - 0.05, s1 = (a.s1 ?? C.L) + 0.05, y = e.h1 + alero(e) - v * 0.32 - 0.02;
  m.con(MAT.plastico, () => {
    if (a.y !== 0) C.caja(s0, s1, y - 0.13, y, v + 0.01, v + 0.14, c, true);
    for (const s of a.bajantes ?? []) {
      const p = C.en(s, 0, 0.3), g = pisa(p[0], p[2]), r = 0.045, Y = y - 0.1;
      if (a.y !== 0 && v > 0.15) for (const l of [-r, r]) m.quad(C.en(s + l, Y, v + 0.07), C.en(s + l, Y - 0.09, v + 0.07), C.en(s + l, Y - 0.45, 0.02), C.en(s + l, Y - 0.36, 0.02), c, [C.P.ux * -l, 0, C.P.uz * -l]);
      if (a.y !== 0 && v > 0.15) m.quad(C.en(s - r, Y - 0.05, v + 0.07), C.en(s + r, Y - 0.05, v + 0.07), C.en(s + r, Y - 0.36, 0.1), C.en(s - r, Y - 0.36, 0.1), c, [C.P.nx, 0, C.P.nz]);
      const pie = g + (a.corta ?? 0.05); if (a.corta) C.caja(s - r, s + r, pie, pie + 0.09, 0.1, 0.22, c, true);
      C.caja(s - r, s + r, pie, a.y === 0 ? e.h1 + alero(e) - 0.05 : Y - 0.36, 0.01, 0.1, c, !!a.corta);
    }
  });
}

function hoja(C: Cara, q: { s: number; w: number; h: number; c: string; vidrio?: number }, y: number) {
  const { m } = C, a = q.s - q.w / 2, b = q.s + q.w / 2, d = 0.035;
  m.con(MAT.metal, () => {
    C.caja(a - 0.05, a, y, y + q.h + 0.05, 0, d + 0.02, q.c); C.caja(b, b + 0.05, y, y + q.h + 0.05, 0, d + 0.02, q.c); C.caja(a, b, y + q.h, y + q.h + 0.05, 0, d + 0.02, q.c);
    if (!q.vidrio) { C.P.plano(m, C.L - b, C.L - a, y, y + q.h, d, q.c); C.caja(b - 0.14, b - 0.08, y + 0.98, y + 1.04, d, d + 0.05, '#4a4a48'); } else { C.caja(q.s - 0.03, q.s + 0.03, y, y + q.h, 0, d + 0.01, q.c); C.caja(a, b, y, y + 0.06, 0, d + 0.01, q.c); }
  });
  if (q.vidrio) m.con(MAT.vidrio, () => C.P.plano(m, C.L - b, C.L - a, y, y + q.h, 0.015, '#2a3136'));
}

/** Tramo recto pegado a la pared: meseta en `s0`, bajada en el `sentido` dado y último peldaño en el suelo. */
function escalera(C: Cara, a: Anexo, Y: number, pisa: Suelo, segs: Segmento[]) {
  const { m } = C, S = a.sentido ?? 1, A = a.vuelo ?? 1, M = a.meseta ?? 1.1, s0 = a.s0 ?? 0, c = a.c ?? '#b9ae9a', c2 = a.c2 ?? c, H = 0.27, ini = s0 + S * M;
  const cota = (s: number) => Math.min(...[0.15, A - 0.1].map((d) => { const p = C.en(s, 0, d); return pisa(p[0], p[2]); }));
  let n = 12; for (let i = 0; i < 6; i++) n = Math.max(2, Math.round((Y - cota(ini + S * (n - 1) * H)) / 0.18));
  const pie = cota(ini + S * (n - 1) * H), R = (Y - pie) / n, ord = (p: number, q: number): [number, number] => [Math.min(p, q), Math.max(p, q)];
  // Meseta: losa volada (debajo puede haber una puerta) con su muro de apoyo en el arranque de los peldaños.
  m.con(MAT.hormigon, () => { C.caja(...ord(s0, ini), Y - 0.16, Y, 0, A, c, true); });
  for (let i = 1; i < n; i++) {
    const y = Y - i * R, [p, q] = ord(ini + S * (i - 1) * H, ini + S * i * H), g = Math.min(cota(p), cota(q)) - 0.12, N = [C.P.nx, C.P.nz];
    m.con(MAT.enfoscado, () => { m.quad(C.en(p, g, A), C.en(q, g, A), C.en(q, y, A), C.en(p, y, A), c, [N[0], 0, N[1]]); if (p < 0 || q > C.L) m.quad(C.en(p, g, 0), C.en(q, g, 0), C.en(q, y, 0), C.en(p, y, 0), c, [-N[0], 0, -N[1]]); });
    const f = ini + S * i * H, al = -S; // la contrahuella mira hacia donde se baja
    m.con(MAT.piedra, () => { m.quad(C.en(p, y, 0), C.en(q, y, 0), C.en(q, y, A), C.en(p, y, A), c2, [0, 1, 0]); m.quad(C.en(f, y - R, 0), C.en(f, y - R, A), C.en(f, y, A), C.en(f, y, 0), c2, [C.P.ux * al, 0, C.P.uz * al]); });
  }
  m.con(MAT.piedra, () => m.quad(C.en(ini, Y - R, 0), C.en(ini, Y - R, A), C.en(ini, Y, A), C.en(ini, Y, 0), c2, [-S * C.P.ux, 0, -S * C.P.uz]));
  m.con(MAT.enfoscado, () => { const g = cota(ini) - 0.12; m.quad(C.en(ini, g, 0), C.en(ini, g, A), C.en(ini, Y - R, A), C.en(ini, Y - R, 0), c, [S * C.P.ux, 0, S * C.P.uz]); });
  const b = a.barra ?? '#d8d8d4', fin = ini + S * (n - 1) * H;
  C.baranda(s0, ini, Y, Y, A - 0.05, b, 0.95, 0.2); C.baranda(ini, fin, Y, pie + R, A - 0.05, b, 0.95, 0.27);
  const w = (s: number, d: number) => { const p = C.en(s, 0, d); return [p[0], p[2]]; }, [k0, k1] = [w(ini, A), w(fin, A)], [k2, k3] = [w(fin, 0), w(ini, 0)];
  segs.push([...k0, ...k1] as Segmento, [...k1, ...k2] as Segmento, [...k3, ...k0] as Segmento); if (Math.max(ini, fin) > C.L || Math.min(ini, fin) < 0) segs.push([...k2, ...k3] as Segmento);
}

/** Tiras de pavés junto a un portón: marco oscuro y retícula de 20 cm. */
function paves(C: Cara, a: Anexo, y: number) {
  const s0 = a.s0 ?? 0, s1 = a.s1 ?? 0.45, H = a.alto ?? 2.4, n = Math.max(1, Math.round((s1 - s0) / 0.2)), k = Math.round(H / 0.2), u = (s1 - s0) / n, v = H / k;
  C.m.con(MAT.metal, () => C.P.plano(C.m, C.L - s1 - 0.04, C.L - s0 + 0.04, y - 0.04, y + H + 0.04, 0.012, a.c2 ?? '#4b463f'));
  C.m.con(MAT.vidrio, () => { for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) C.P.plano(C.m, C.L - s0 - (i + 1) * u + 0.012, C.L - s0 - i * u - 0.012, y + j * v + 0.012, y + (j + 1) * v - 0.012, 0.018, a.c ?? '#7f8d8c'); });
}

function balcon(C: Cara, a: Anexo, y: number) {
  const s0 = a.s0 ?? 0, s1 = a.s1 ?? C.L, v = a.vuelo ?? 1, H = a.alto ?? 1, c = a.c ?? '#c2a28e', c2 = a.c2 ?? '#5e4a44', g = 0.12;
  C.m.con(MAT.enfoscado, () => { C.caja(s0, s1, y - 0.2, y, 0, v, c2, true); C.caja(s0 - 0.02, s1 + 0.02, y + H, y + H + 0.05, v - g - 0.02, v + 0.02, c2); for (const s of [s0, s1 - g]) C.caja(s - 0.01, s + g + 0.01, y + H, y + H + 0.05, 0, v - g, c2); });
  C.obra(s0, s1, y, y + H, v - g, v, c); for (const s of [s0, s1 - g]) C.obra(s, s + g, y, y + H, 0, v - g, c);
}

/** Azotea pisable a la vista: solado, pretil de obra, pilares y barandilla en los lados que dan a la calle. */
function terraza(C: Cara, a: Anexo, Y: number) {
  const { m } = C, p = a.suelo ?? [], h = a.pretil ?? 0.3, c = a.c ?? '#efece6', al = a.alto ?? 1, b = a.barra ?? NEGRO, tipo = a.c2 === 'revoco' ? 3 : 8, pil = a.pilares ?? [], s0 = a.s0 ?? 0, s1 = a.s1 ?? C.L;
  m.con(MAT.baldosa, () => { for (let i = 2; i + 3 < p.length; i += 2) m.tri([p[0], Y, p[1]], [p[i], Y, p[i + 1]], [p[i + 2], Y, p[i + 3]], '#b98a72', [0, 1, 0]); });
  C.obra(s0, s1, Y - 0.6, Y + h, -0.12, 0.16, c, tipo);
  m.con(MAT.piedra, () => C.caja(s0 - 0.02, s1 + 0.02, Y + h, Y + h + 0.05, -0.14, 0.18, LOSA));
  for (const s of pil) { const q = Math.max(0.17, Math.min(C.L - 0.17, s)); C.obra(q - 0.17, q + 0.17, Y + h, Y + h + al, -0.16, 0.16, a.poste_c ?? c, a.poste_c ? 3 : tipo); m.con(MAT.piedra, () => C.caja(q - 0.21, q + 0.21, Y + h + al, Y + h + al + 0.07, -0.2, 0.2, '#e4e0d6', true)); }
  if (a.balaustre) {
    const n = a.balaustre, p0 = (pil[0] ?? s0) + 0.2, p1 = (pil[1] ?? s1) - 0.2, w = (p1 - p0) / n; m.con(MAT.piedra, () => {
      for (const s of pil) { const q = Math.max(0.17, Math.min(C.L - 0.17, s)), k = Y + h + al + 0.07, r = [[-0.2, -0.2], [0.2, -0.2], [0.2, 0.2], [-0.2, 0.2]]; r.forEach(([u, v], i) => { const [u1, v1] = r[(i + 1) % 4]; m.tri(C.en(q + u, k, v), C.en(q + u1, k, v1), C.en(q, k + (a.poste_c ? 0.06 : 0.22), 0), a.poste_c ?? c, [0, 1, 0]); }); }
      C.caja(p0 - 0.05, p1 + 0.05, Y + h + al - 0.16, Y + h + al - 0.06, -0.1, 0.1, a.barra ?? c, true);
      for (let i = 0; i < n; i++) { const s = p0 + (i + 0.5) * w, y0 = Y + h + 0.05, y1 = Y + h + al - 0.16, d = y1 - y0, k = a.barra ?? c;
        if (!a.barra) { C.caja(s - 0.055, s + 0.055, y0, y1, -0.055, 0.055, k); continue; }
        // Balaustre torneado: basa, panza, cuello y capitel, de ocho caras.
        const pf = [[0, 0.07], [0.08, 0.07], [0.12, 0.045], [0.34, 0.085], [0.72, 0.04], [0.9, 0.045], [0.93, 0.07], [1, 0.07]];
        for (let j = 0; j + 1 < pf.length; j++) for (let q = 0; q < 8; q++) { const [f0, r0] = pf[j], [f1, r1] = pf[j + 1], A = (q * Math.PI) / 4, B = A + Math.PI / 4, v = (g: number, r: number, f: number) => C.en(s + Math.cos(g) * r, y0 + f * d, Math.sin(g) * r), M = (A + B) / 2, o = C.en(Math.cos(M), 0, Math.sin(M)), z = C.en(0, 0, 0); m.quad(v(A, r0, f0), v(B, r0, f0), v(B, r1, f1), v(A, r1, f1), k, [o[0] - z[0], 0, o[2] - z[2]]); } }
    }); return;
  }
  const t = [0, ...pil.filter((s) => s > 0.3 && s < C.L - 0.3), C.L]; for (let i = 0; i + 1 < t.length; i++) C.baranda(t[i] + 0.17, t[i + 1] - 0.17, Y + h, Y + h, 0, b, al - 0.08, 0.16);
}

type Boquete = { C: Cara; s0: number; s1: number; y0: number; y1: number };

/** Quita del muro ya hecho el rectángulo de cada hueco hundido: lo coplanario se recorta y lo suelto de dentro se tira. */
function recorta(g: BufferGeometry, bs: Boquete[]): BufferGeometry {
  const N = ['position', 'normal', 'color', 'aspecto'], at = N.map((n) => g.getAttribute(n) as BufferAttribute), pos = at[0].array, T = pos.length / 9;
  type V = number[]; const sal: number[] = [], extra: V[] = []; let toca = false;
  const lee = (i: number): V => at.flatMap((a) => Array.from(a.array.subarray(i * a.itemSize, (i + 1) * a.itemSize) as ArrayLike<number>));
  for (let t = 0; t < T; t++) {
    let tr: V[][] | null = null;
    for (const { C, s0, s1, y0, y1 } of bs) {
      const { P } = C, S = (v: ArrayLike<number>, o = 0) => C.L - ((v[o] - P.x) * P.ux + (v[o + 2] - P.z) * P.uz), D = (v: ArrayLike<number>, o = 0) => (v[o] - P.x) * P.nx + (v[o + 2] - P.z) * P.nz;
      if (!tr) { const o = t * 9, x = [0, 3, 6]; if (Math.min(...x.map((k) => S(pos, o + k))) >= s1 || Math.max(...x.map((k) => S(pos, o + k))) <= s0 || Math.min(...x.map((k) => pos[o + k + 1])) >= y1 || Math.max(...x.map((k) => pos[o + k + 1])) <= y0 || Math.min(...x.map((k) => D(pos, o + k))) > 0.35 || Math.max(...x.map((k) => D(pos, o + k))) < -0.6) continue; }
      const out: V[][] = [];
      for (const q of tr ?? [[lee(t * 3), lee(t * 3 + 1), lee(t * 3 + 2)]]) {
        const ds = q.map((v) => D(v));
        if (Math.max(...ds) - Math.min(...ds) > 0.04 || Math.max(...ds) > 0.3 || Math.min(...ds) < -0.3) {
          const m = (f: (v: V) => number) => (f(q[0]) + f(q[1]) + f(q[2])) / 3, s = m(S), y = m((v) => v[1]), e = m((v) => D(v));
          if (!(s > s0 + 0.03 && s < s1 - 0.03 && y > y0 && y < y1 - 0.03 && e > -0.6 && e < 0.35)) out.push(q); continue;
        }
        // Resta: cada borde deja fuera un trozo y pasa el resto al siguiente.
        let dentro = q;
        for (const f of [(v: V) => s0 - S(v), (v: V) => S(v) - s1, (v: V) => y0 - v[1], (v: V) => v[1] - y1]) {
          const fu: V[] = [], de: V[] = [];
          dentro.forEach((v, i) => { const w = dentro[(i + 1) % dentro.length], a = f(v), b = f(w); (a > 0 ? fu : de).push(v); if (a > 0 !== b > 0) { const k = a / (a - b), c = v.map((n, j) => n + (w[j] - n) * k); fu.push(c); de.push(c); } });
          for (let i = 1; i + 1 < fu.length; i++) out.push([fu[0], fu[i], fu[i + 1]]);
          dentro = de; if (de.length < 3) break;
        }
      }
      tr = out;
    }
    if (tr) { toca = true; for (const q of tr) extra.push(...q); } else sal.push(t);
  }
  if (!toca) return g;
  const n = sal.length * 3 + extra.length, r = new BufferGeometry(); let o0 = 0;
  at.forEach((a, k) => {
    const z = a.itemSize, A = a.array, B = new (A.constructor as Float32ArrayConstructor)(n * z);
    sal.forEach((t, i) => B.set(A.subarray(t * 3 * z, (t + 1) * 3 * z) as Float32Array, i * 3 * z));
    extra.forEach((v, i) => { for (let j = 0; j < z; j++) B[(sal.length * 3 + i) * z + j] = k === 0 || k === 3 ? v[o0 + j] : Math.round(v[o0 + j]); });
    r.setAttribute(N[k], new BufferAttribute(B, z, a.normalized)); o0 += z;
  });
  return r;
}

/** Caja vista por dentro: pared del fondo, costados y techo. El suelo lo pone cada pieza. */
function hundido(C: Cara, s0: number, s1: number, y0: number, y1: number, F: number, c: string, techo: string) {
  const { m } = C, n = C.P, e = (s: number, y: number, d: number) => C.en(s, y, d);
  m.con(MAT.enfoscado, () => {
    m.quad(e(s0, y0, -F), e(s1, y0, -F), e(s1, y1, -F), e(s0, y1, -F), c, [n.nx, 0, n.nz]);
    // Mirando desde la calle, s crece al revés que el muro.
    m.quad(e(s0, y0, -F), e(s0, y0, 0), e(s0, y1, 0), e(s0, y1, -F), c, [-n.ux, 0, -n.uz]); m.quad(e(s1, y0, -F), e(s1, y0, 0), e(s1, y1, 0), e(s1, y1, -F), c, [n.ux, 0, n.uz]);
    m.quad(e(s0, y1, -F), e(s1, y1, -F), e(s1, y1, 0), e(s0, y1, 0), techo, [0, -1, 0]);
  });
}

/** Puertas y ventanas de la pared del fondo, con la misma escritura que las fachadas. */
function fondos(C: Cara, h: string, y: number, F: number, c: string) {
  const [x0, , z0] = C.en(0, 0, -F), [x1, , z1] = C.en(C.L, 0, -F), B = new Cara(C.m, [x0, z0, x1, z1]);
  for (const t of h.split(' ')) { const [k, r] = t.split('@'), [s, w] = r.split(':').map(Number); if (k === 'P') hoja(B, { s, w, h: 2.05, c }, y); else hoja(B, { s, w, h: 1.2, c, vidrio: 1 }, y + 0.95); }
}

const fila = (m: Malla, C: Cara, s0: number, s1: number, d0: number, d1: number, y: number, c: string) => m.con(MAT.baldosa, () => m.quad(C.en(s0, y, d0), C.en(s1, y, d0), C.en(s1, y, d1), C.en(s0, y, d1), c, [0, 1, 0]));

/** Galería o porche metido en la casa: antepecho, pilares entre vanos, barandilla y fondo. */
function galeria(C: Cara, a: Anexo, y: number, pared: string, tope: number): Boquete {
  // La cornisa está medida con láser: si la galería no cabe debajo, se baja lo justo y se encoge en proporción.
  const alta = (a.peto ?? 0) + (a.alto ?? 1.2), Y = y + alta > tope ? Math.min(y, tope - 1.45) : y, k = Math.min(1, (tope - Y) / alta);
  a = { ...a, peto: (a.peto ?? 0) * k, alto: (a.alto ?? 1.2) * k };
  const { m } = C, s0 = a.s0 ?? 0, s1 = a.s1 ?? C.L, p = a.peto ?? 0, F = a.fondo ?? 2, T = Y + p + (a.alto ?? 1.2), c = a.c ?? pared, g = 0.22, vs = a.vanos ?? [[s0, s1]], tipo = a.ladrillo ? 8 : 3, en = a.entrada;
  hundido(C, s0, s1, Y, T, F, a.ladrillo ? c : pared, a.techo ?? '#d8d2c6'); const suelo = a.losa ?? '#a98f78', pie = a.suelo_en ? Y - 0.8 : Y;
  if (en) { fila(m, C, s0, s1, -F, -0.32, Y, suelo); fila(m, C, s0, en[0], -0.32, 0, Y, suelo); fila(m, C, en[1], s1, -0.32, 0, Y, suelo); m.con(MAT.piedra, () => { C.caja(en[0], en[1], pie, Y - 0.17, -0.32, 0.01, suelo); C.caja(en[0], en[1], Y - 0.6, Y, -0.36, -0.32, suelo); }); }
  else fila(m, C, s0, s1, -F, 0, Y, suelo);
  // Macizos a los lados de cada vano, de abajo arriba.
  let x = s0; for (const [v0, v1] of [...vs, [s1, s1]]) { if (v0 - x > 0.02) C.obra(x, v0, pie, T, -g, 0.015, c, tipo); x = v1; }
  for (const [v0, v1] of vs) {
    const tramos = p > 0 ? (en && en[0] >= v0 && en[1] <= v1 ? [[v0, en[0]], [en[1], v1]] : [[v0, v1]]) : [];
    for (const [t0, t1] of tramos) if (t1 - t0 > 0.05) {
      const z = a.zocalo ? Math.min(p * 0.6, 0.45) : 0; if (z) C.obra(t0, t1, pie, Y + z, -g, 0.035, a.zocalo!, 2);
      C.obra(t0, t1, Y + z, Y + p, -g, 0.015, c, tipo); m.con(MAT.piedra, () => C.caja(t0, t1, Y + p, Y + p + 0.04, -g - 0.02, 0.035, LOSA));
      if (a.baranda) C.baranda(t0, t1, Y + p, Y + p, -g / 2, a.barra ?? NEGRO, a.baranda, a.baranda < 0.3 ? 0.9 : 0.14);
    }
    if (en && en[0] >= v0 && en[1] <= v1) C.baranda(en[0], en[1], Y, Y, -0.1, a.barra ?? NEGRO, p + (a.baranda ?? 0));
  }
  m.con(MAT.metal, () => { for (const s of a.postes ?? []) C.caja(s - 0.05, s + 0.05, Y + p, T, -g, -g + 0.1, a.poste_c ?? NEGRO); });
  if (a.fondo_h) fondos(C, a.fondo_h, Y, F, '#6b4a34');
  return { C, s0, s1, y0: a.suelo_en ? Y - 0.8 : Y, y1: T };
}

/** Porche a ras de calle metido en la fachada: los peldaños suben dentro del hueco y no pisan la acera. */
function porche(C: Cara, a: Anexo, cota: (s: number) => number, pared: string): Boquete {
  const { m } = C, s0 = a.s0 ?? 0, s1 = a.s1 ?? C.L, g = Math.min(cota(s0), cota(s1)), n = a.peldanos ?? 1, R = 0.17, Y = Math.max(cota(s0), cota(s1)) + n * R, T = g + (a.y ?? 2.6), F = a.fondo ?? 1.4, c = a.c ?? pared, c2 = a.losa ?? a.c2 ?? '#9a5b45';
  hundido(C, s0, s1, g - 0.4, T, F, c, a.techo ?? '#e6e1d6'); fila(m, C, s0, s1, -F, -0.02 - (n - 1) * 0.27, Y, c2);
  m.con(MAT.piedra, () => { for (let i = 0; i < n; i++) { const y = Y - (n - 1 - i) * R, d = -0.02 - i * 0.27; C.caja(s0, s1, i ? y - R : g - 0.4, y, d - 0.27, d, c2); } });
  if (a.fondo_h) fondos(C, a.fondo_h, Y, F, '#7d4a2a');
  const pil = a.pilares ?? []; for (const s of pil) C.obra(s - 0.17, s + 0.17, g - 0.3, T, -0.34, 0.015, a.poste_c ?? c);
  if (a.barra) for (let i = 0; i + 1 < pil.length; i++) C.baranda(pil[i] + 0.17, pil[i + 1] - 0.17, Y, Y, -0.12, a.barra, a.baranda ?? 0.9);
  return { C, s0, s1, y0: g - 0.8, y1: T };
}

/** Banda inclinada de pizarra o teja que remata una fachada. */
function faldon(C: Cara, a: Anexo, y: number) {
  const { m } = C, s0 = a.s0 ?? 0, s1 = a.s1 ?? C.L, v = a.vuelo ?? 0.25, H = a.alto ?? 0.8, c = a.c ?? '#6f7c88', n = C.P, e = (s: number, h: number, d: number) => C.en(s, h, d);
  m.con(a.pizarra ? MAT.piedra : MAT.teja, () => { m.quad(e(s0, y, v), e(s1, y, v), e(s1, y + H, 0.03), e(s0, y + H, 0.03), c, [n.nx, 0.3, n.nz]); for (const [s, l] of [[s0, 1], [s1, -1]]) m.tri(e(s, y, 0), e(s, y, v), e(s, y + H, 0.03), c, [n.ux * l, 0, n.uz * l]); });
  m.con(MAT.enfoscado, () => { m.quad(e(s0, y, 0), e(s1, y, 0), e(s1, y, v), e(s0, y, v), '#d8d2c6', [0, -1, 0]); m.quad(e(s0, y + H, 0), e(s1, y + H, 0), e(s1, y + H, 0.03), e(s0, y + H, 0.03), c, [0, 1, 0]); });
}

/** Losa plana sobre la puerta, colgada de cartelas. */
function marquesina(C: Cara, a: Anexo, y: number) {
  const { m } = C, s0 = a.s0 ?? 0, s1 = a.s1 ?? C.L, v = a.vuelo ?? 0.8, H = a.alto ?? 0.12, c = a.c ?? '#a9a8a4', n = C.P;
  m.con(MAT.hormigon, () => { C.caja(s0, s1, y, y + H, 0, v, c, true); for (const s of a.cartelas ?? []) { const q = 0.05, Y = y + H, u = 0.45; for (const l of [1, -1]) m.tri(C.en(s - q * l, Y, 0), C.en(s - q * l, Y, v * 0.9), C.en(s - q * l, Y + u, 0), c, [n.ux * l, 0, n.uz * l]); m.quad(C.en(s - q, Y, v * 0.9), C.en(s + q, Y, v * 0.9), C.en(s + q, Y + u, 0), C.en(s - q, Y + u, 0), c, [n.nx, 1, n.nz]); } });
}

/** Levanta las piezas y devuelve la tijera que abre en los muros los huecos hundidos. */
export function montaAnexos(d: Datos, pisa: Suelo, a: { malla: Malla; segmentos: Segmento[] }): (g: BufferGeometry) => BufferGeometry {
  const bs: Boquete[] = [], antes = a.malla.triangulos;
  for (const q of ANEXOS) {
    const e = d.edificios.find((w) => w.id === q.id); if (!e) { console.warn('anexo sin casa:', q.id); continue; }
    if (anexo2(q, e, d, pisa, a)) continue;
    const C = new Cara(a.malla, q.lado), sm = q.s0 !== undefined && q.s1 !== undefined ? (q.s0 + q.s1) / 2 : q.s ?? C.L / 2, p = C.en(sm, 0, 0.3), g = pisa(p[0], p[2]), y = q.y ?? 0;
    if (q.t === 'tejadillo') tejadillo(C, q, g + y);
    else if (q.t === 'canalon') canalon(C, q, e, pisa);
    else if (q.t === 'escalera') escalera(C, q, pisa(...(([x, , z]) => [x, z] as [number, number])(C.en(q.s0 ?? 0, 0, 0.5))) + y, pisa, a.segmentos);
    else if (q.t === 'puerta') hoja(C, { s: q.s ?? 0, w: q.w ?? 0.8, h: q.alto ?? 2, c: q.c ?? '#d8d8d4', vidrio: q.vidrio }, g + y);
    else if (q.t === 'paves') paves(C, q, g + y);
    else if (q.t === 'balcon') balcon(C, q, e.h1 + y);
    else if (q.t === 'terraza') terraza(C, q, e.h1 + alero(e) + 0.17);
    else if (q.t === 'galeria') bs.push(galeria(C, q, (q.suelo_en === 'terreno' ? g : e.h1) + y, e.fachada?.c ?? '#d8cfc0', e.h1 + alero(e) - 0.12));
    else if (q.t === 'porche_hundido') bs.push(porche(C, q, (s) => { const w = C.en(s, 0, 0.3); return pisa(w[0], w[2]); }, e.fachada?.c ?? '#d8cfc0'));
    else if (q.t === 'faldon') faldon(C, q, e.h1 + y);
    else if (q.t === 'marquesina') marquesina(C, q, g + y);
    else console.warn('anexo sin dibujar:', q.t, q.id);
  }
  console.log(`anexos: ${ANEXOS.length} piezas, ${bs.length} huecos, ${a.malla.triangulos - antes} triángulos`);
  return (g) => (bs.length ? recorta(g, bs) : g);
}
