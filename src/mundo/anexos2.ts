/** Segunda tanda de piezas de fachada: contrafuertes, balcones en jaula, rótulos y aparatos de aire. Los datos van en scripts/anexos.json, como el resto. */
import { Cara, type Anexo } from './anexos';
import { GLIFOS, glifo } from './detalles';
import type { Edificio, Datos } from '../datos';
import type { Segmento } from './edificios';
import { type Malla, MAT, type V3 } from './malla';

type Suelo = (x: number, z: number) => number;
type Pieza = Omit<Anexo, 'ladrillo'> & { vuelo_alto?: number; pie_c?: string; pie_h?: number; ladrillo?: number; texto?: string; placa?: string; relieve?: number; inclina?: number; rejilla?: number };

/** Cuña de obra apoyada en la pared, con el pie enfoscado. El choque ocupa su planta entera. */
function contrafuerte(C: Cara, a: Pieza, pisa: Suelo, segs: Segmento[]) {
  const { m, P } = C, s0 = a.s0 ?? 0, s1 = a.s1 ?? s0 + 0.6, v = a.vuelo ?? 0.6, va = a.vuelo_alto ?? 0.05, c = a.c ?? '#c9c0b2', pc = a.pie_c ?? c;
  const cota = (s: number, d: number) => { const p = C.en(s, 0, d); return pisa(p[0], p[2]); }, g = Math.min(cota(s0, 0.1), cota(s1, 0.1), cota(s0, v), cota(s1, v)), Y = cota((s0 + s1) / 2, 0.3) + (a.y ?? 5), k = Math.min(Y - 0.5, g + (a.pie_h ?? 0));
  const d = (y: number) => va + ((v - va) * (Y - y)) / (Y - g), n: V3 = [P.nx, 0.2, P.nz], u: V3 = [P.ux, 0, P.uz];
  const tramo = (y0: number, y1: number, col: string, tipo: number) => {
    const marco = (ux: number, uz: number, L: number) => { m.marco = tipo ? { ox: P.x, oz: P.z, ux, uz, tipo, L } : null; };
    m.con(MAT.enfoscado, () => {
      marco(P.ux, P.uz, P.L); m.quad(C.en(s0, y0, d(y0)), C.en(s1, y0, d(y0)), C.en(s1, y1, d(y1)), C.en(s0, y1, d(y1)), col, n);
      // `u` corre de derecha a izquierda, así que el costado de s0 mira hacia +u.
      marco(P.nx, P.nz, v); for (const [s, l] of [[s0, 1], [s1, -1]]) m.quad(C.en(s, y0, 0), C.en(s, y0, d(y0)), C.en(s, y1, d(y1)), C.en(s, y1, 0), col, [u[0] * l, 0, u[2] * l]);
    });
    m.marco = null;
  };
  tramo(g - 0.15, k, pc, 0); tramo(k, Y, c, a.ladrillo ? 8 : 0);
  m.con(MAT.enfoscado, () => m.quad(C.en(s0, Y, 0), C.en(s1, Y, 0), C.en(s1, Y, va), C.en(s0, Y, va), c, [0, 1, 0]));
  const q = (s: number, e: number) => { const p = C.en(s, 0, e); return [p[0], p[2]]; };
  segs.push([...q(s0, 0), ...q(s0, v)] as Segmento, [...q(s0, v), ...q(s1, v)] as Segmento, [...q(s1, v), ...q(s1, 0)] as Segmento);
}

/** Balcón cerrado con reja hasta arriba, losa y tejadillo de teja. */
function jaula(C: Cara, a: Pieza, y: number) {
  const { m, P } = C, s0 = a.s0 ?? 0, s1 = a.s1 ?? s0 + 1.6, v = a.vuelo ?? 0.45, H = a.alto ?? 2.1, b = a.barra ?? '#232122', t = a.c ?? '#4a3f3a', e = (s: number, h: number, d: number) => C.en(s, h, d);
  m.con(MAT.enfoscado, () => C.caja(s0 - 0.04, s1 + 0.04, y - 0.16, y, 0, v + 0.04, a.c2 ?? '#5a2c2a', true));
  C.baranda(s0, s1, y, y, v, b, H, 0.15); for (const s of [s0, s1]) C.costado(s, y, 0.02, v, b, H);
  m.con(MAT.metal, () => { for (const h of [0.95, 1.5]) C.caja(s0, s1, y + h, y + h + 0.03, v - 0.01, v + 0.02, b); });
  const A = y + H + 0.18, B = y + H + 0.02, w = v + 0.12, i = s0 - 0.08, f = s1 + 0.08, N = Math.round((f - i) / 0.2), r = (f - i) / N / 2;
  m.con(MAT.madera, () => { m.quad(e(i, B - 0.03, 0), e(f, B - 0.03, 0), e(f, B - 0.03, w), e(i, B - 0.03, w), t, [0, -1, 0]); for (const [s, l] of [[i, 1], [f, -1]]) m.tri(e(s, B - 0.03, 0), e(s, B - 0.03, w), e(s, A, 0), t, [P.ux * l, 0, P.uz * l]); });
  // Cobijas: dos faldas por teja, con la boca a la vista.
  m.con(MAT.barro, () => { for (let k = 0; k < N; k++) { const s = i + (2 * k + 1) * r, h = 0.075;
    for (const l of [-1, 1]) m.quad(e(s + l * r, A, 0), e(s, A + h, 0), e(s, B + h, w), e(s + l * r, B, w), t, [-P.ux * l * 0.5, 1, -P.uz * l * 0.5]);
    m.tri(e(s - r, B - 0.02, w), e(s + r, B - 0.02, w), e(s, B + h, w), t, [P.nx, 0, P.nz]); } });
}

/** Texto exacto de la foto: en placa de azulejo o con letras sueltas en relieve. */
function rotulo(C: Cara, a: Pieza, y: number) {
  const { m, P } = C, t = a.texto ?? '', s = a.s ?? 0, w = a.w ?? 1, H = a.alto ?? 0.2, c = a.c ?? '#2b3a67', rel = a.relieve ?? 0, an = (q: string) => GLIFOS[q]?.[0] ?? 0.4, suma = [...t].reduce((q, x) => q + an(x), 0) || 1;
  // La altura de la mayúscula es 1: la eñe y las tildes suben un poco más.
  const h = a.placa ? H * 0.56 : H, W = a.placa ? w - 0.1 : w, ex = Math.min(W / suma, h * (a.placa ? 1.1 : 1.5)), y0 = a.placa ? y + H * 0.17 : y, d = a.placa ? 0.027 : Math.max(rel, 0.012);
  if (a.placa) m.con(MAT.placa, () => C.caja(s - w / 2, s + w / 2, y, y + H, 0, 0.02, a.placa!, true));
  let x = s - (ex * suma) / 2; const en = (u: number, v: number, q: number) => C.en(x + u * ex + v * h * (a.inclina ?? 0), y0 + v * h, q);
  m.con(MAT.plastico, () => { for (const ch of t) {
    for (const f of glifo(ch)) { const [p, q, r] = f.map(([u, v]) => en(u, v, d)); m.tri(p, q, r, c, [P.nx, 0, P.nz]); }
    // Canto de la letra, con la mitad de los puntos en las curvas: el contorno exterior y los huecos giran al revés, así que una sola cuenta da la cara de fuera.
    if (rel) { const cs = (GLIFOS[ch]?.[1] ?? []).map((l) => { const p = l.reduce<number[][]>((o, _, k) => (k % 2 ? o : [...o, [l[k], l[k + 1]]]), []); return p.length > 14 ? p.filter((_, k) => k % 2 === 0) : p; }), ar = (l: number[][]) => l.reduce((t, a, k) => { const b = l[(k + 1) % l.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0), sg = Math.sign(cs.map(ar).sort((a, b) => Math.abs(b) - Math.abs(a))[0] ?? 1);
      for (const l of cs) l.forEach(([u, v], k) => { const [u1, v1] = l[(k + 1) % l.length], du = (u1 - u) * ex, dv = (v1 - v) * h; m.quad(en(u, v, 0), en(u1, v1, 0), en(u1, v1, d), en(u, v, d), '#6f787a', [-P.ux * dv * sg, -du * sg, -P.uz * dv * sg]); }); }
    x += an(ch) * ex;
  } });
}

/** Unidad de aire: carcasa, ventilador o rejilla y dos palomillas. */
function aire(C: Cara, a: Pieza, y: number) {
  const { m, P } = C, s = a.s ?? 0, w = a.w ?? 0.8, h = a.alto ?? 0.6, v = a.vuelo ?? 0.35, i = s - w / 2, n: V3 = [P.nx, 0, P.nz], hueco = a.rejilla ? 0 : 0.06;
  m.con(MAT.plastico, () => {
    C.caja(i, i + w, y, y + h, hueco, v, a.c ?? '#e8e9e6', true);
    if (a.rejilla) { C.P.plano(m, C.L - i - w + 0.06, C.L - i - 0.06, y + 0.06, y + h - 0.06, v + 0.005, '#56575a'); for (let k = 1; k < 5; k++) { const q = y + 0.06 + ((h - 0.12) * k) / 5; C.P.plano(m, C.L - i - w + 0.06, C.L - i - 0.06, q - 0.008, q + 0.008, v + 0.01, '#a9a8a2'); } }
    else { const r = h * 0.4, x = i + w * 0.4, Y = y + h / 2, p = (k: number, q: number, d: number) => C.en(x + Math.cos((k * Math.PI) / 7) * q, Y + Math.sin((k * Math.PI) / 7) * q, d); for (let k = 0; k < 14; k++) { m.tri(C.en(x, Y, v + 0.006), p(k, r, v + 0.006), p(k + 1, r, v + 0.006), '#4b4e50', n); m.tri(C.en(x, Y, v + 0.012), p(k, r * 0.22, v + 0.012), p(k + 1, r * 0.22, v + 0.012), '#c9cbc9', n); } }
  });
  if (!a.rejilla) m.con(MAT.metal, () => { for (const q of [i + 0.1, i + w - 0.14]) C.caja(q, q + 0.04, y - 0.05, y, 0, v, '#b9bcba', true); });
}

/** Dibuja la pieza si es de esta tanda y dice si lo ha hecho. */
export function anexo2(q: Anexo, e: Edificio, _d: Datos, pisa: Suelo, a: { malla: Malla; segmentos: Segmento[] }): boolean {
  if (!['contrafuerte', 'jaula', 'rotulo', 'aire'].includes(q.t)) return false;
  const C = new Cara(a.malla, q.lado), p = q as Pieza, c = C.en(p.s ?? ((p.s0 ?? 0) + (p.s1 ?? C.L)) / 2, 0, 0.3), y = pisa(c[0], c[2]) + (p.y ?? 0);
  if (q.t === 'contrafuerte') contrafuerte(C, p, pisa, a.segmentos);
  else if (q.t === 'jaula') jaula(C, p, e.h1 + (p.y ?? 0));
  else if (q.t === 'rotulo') rotulo(C, p, y);
  else aire(C, p, y);
  return true;
}
