import { Color } from 'three';
import { azar, caja, dentro, type Datos, type TipoTapia } from '../datos';
import { prisma } from './piezas';
import { tapialVivo } from './remates';
import { Malla, MAT, matiz, type V3 } from './malla';

const PIEDRAS = ['#b49a72', '#a89070', '#b8a07a', '#a8957a', '#b09670'];
const ENCALADO = '#ebe6dc', TEJA = '#957a6a', MADERA = '#6a4a32';
const GRUESO = 0.5;

export function mallaTapias(d: Datos, suelo: (x: number, z: number) => number) {
  const m = new Malla();
  const segmentos: [number, number, number, number][] = [];
  (d.tapias ?? []).forEach((t, n) => {
    const pts: [number, number][] = [];
    for (let k = 0; k < t.length; k += 2) pts.push([t[k], t[k + 1]]);
    const tt = d.tapiaTipos?.[n] ?? {};
    tapia(m, suelo, tt.porton_en ? simplificar(pts, 0.3) : pts, tt, 'tapia' + n, segmentos);
  });
  if (!d.soloVistos) contencion(d, suelo, m, segmentos);
  return { malla: m, segmentos };
}

type Seg = [number, number, number, number];

/** Larguero entre dos puntos con cotas distintas: sigue la cuesta, igual que los barrotes. h0 y h1 se cuentan desde cada cota. */
function larguero(m: Malla, a: [number, number], b: [number, number], ya: number, yb: number, ancho: number, h0: number, h1: number, c: Color | string) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, w = ancho / 2;
  const A = (s: number, h: number): V3 => [a[0] - uz * s, ya + h, a[1] + ux * s], B = (s: number, h: number): V3 => [b[0] - uz * s, yb + h, b[1] + ux * s];
  for (const s of [w, -w]) m.quad(A(s, h0), B(s, h0), B(s, h1), A(s, h1), c, [-uz * Math.sign(s), 0, ux * Math.sign(s)]);
  m.quad(A(w, h1), A(-w, h1), B(-w, h1), B(w, h1), c, [0, 1, 0]);
  m.quad(A(w, h0), A(-w, h0), B(-w, h0), B(w, h0), c, [0, -1, 0]);
  m.quad(A(w, h0), A(-w, h0), A(-w, h1), A(w, h1), c, [-ux, 0, -uz]);
  m.quad(B(w, h0), B(-w, h0), B(-w, h1), B(w, h1), c, [ux, 0, uz]);
}

function simplificar(pts: [number, number][], tol: number): [number, number][] {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let peor = 0, k = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const dd = Math.abs((b[0] - a[0]) * (a[1] - pts[i][1]) - (a[0] - pts[i][0]) * (b[1] - a[1])) / L;
    if (dd > peor) { peor = dd; k = i; }
  }
  if (peor <= tol) return [a, b];
  return [...simplificar(pts.slice(0, k + 1), tol).slice(0, -1), ...simplificar(pts.slice(k), tol)];
}
const SILLAR = '#c2aa7c', HIERRO = '#2b2b2b', VERDE_TUBO = '#3f6b45', GRIS = '#8a8d8f';
const PORTONES = { madera: MADERA, verde: '#3f6e3e', granate: '#7a2f36', gris: '#8f9497', arco: '#5a3a26', negro: '#2f3032', marron: '#54392f', azul: '#3f6488', blanco: '#dedcd5', crema: '#d8cba8', ocre: '#a87f45' } as const;
const OSCURO: Partial<Record<keyof typeof PORTONES, string>> = { gris: '#6d7275', verde: '#2f5a33', negro: '#1d1e20', marron: '#3c2821', granate: '#4f2021', azul: '#2e4b68', blanco: '#aaa9a4', crema: '#a89d80', ocre: '#7c5c30' };

function tapia(m: Malla, suelo: (x: number, z: number) => number, pts: [number, number][], tt: TipoTapia, id: string, segs: Seg[]) {
  if (tt.cimas) { tapialVivo(m, suelo, pts, tt, segs); return; }
  const tipo = tt.tipo ?? (azar(id) < 0.25 ? 'encalada' : 'piedra');
  const largos = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
  const total = largos.reduce((a, b) => a + b, 0);
  const cMuro = new Color(), cRem = new Color();
  const muroAlto = ['piedra', 'encalada', 'ladrillo', 'sillar', 'tapial', 'terraza'].includes(tipo);
  let alto = tt.alto ?? (muroAlto ? 1.9 + azar(id + 'h') * 0.5 : 0), grueso = GRUESO, marco = 2;
  let remate: 'teja' | 'losa' | 'piedras' | 'nada' = 'teja';
  let reja: null | { h: number; color: string; paso: number; tablas?: boolean; malla?: boolean } = null;
  switch (tipo) {
    case 'encalada': matiz(tt.color ?? ENCALADO, azar(id + 'c'), 0.03, cMuro); marco = 3; break;
    case 'ladrillo': matiz(tt.color ?? '#b4573a', azar(id + 'c'), 0.03, cMuro); cMuro.lerp(new Color('#a39484'), 0.68); marco = 4; remate = 'losa'; break;
    case 'sillar': matiz(tt.color ?? SILLAR, azar(id + 'c'), 0.03, cMuro); marco = 1; remate = 'losa'; break;
    case 'tapial': matiz(tt.color ?? '#b39b76', azar(id + 'c'), 0.03, cMuro); marco = 7; remate = 'piedras'; break;
    case 'terraza': matiz(tt.color ?? '#a8977c', azar(id + 'c'), 0.04, cMuro); remate = 'losa'; reja = { h: 1.0, color: HIERRO, paso: 0.14 }; break;
    case 'poyete': matiz(tt.color ?? SILLAR, azar(id + 'c'), 0.03, cMuro); marco = 1; remate = 'losa'; alto = tt.alto ?? 0.55; grueso = 0.4; break;
    case 'verja': matiz(tt.color ?? SILLAR, azar(id + 'c'), 0.03, cMuro); marco = 1; remate = 'losa'; alto = tt.murete ?? 0.45; grueso = 0.35; reja = { h: 0.9, color: HIERRO, paso: 0.13 }; break;
    case 'barandilla': matiz(tt.color ?? '#b8a888', azar(id + 'c'), 0.03, cMuro); remate = 'losa'; alto = tt.murete ?? 0.35; grueso = 0.35; reja = { h: 0.95, color: VERDE_TUBO, paso: 0.16 }; break;
    case 'jardin': matiz(tt.color ?? '#cdbb98', azar(id + 'c'), 0.03, cMuro); marco = 5; remate = 'losa'; alto = tt.murete ?? 0.7; grueso = 0.3; reja = { h: 0.85, color: '#7a5a3c', paso: 0, tablas: true }; break;
    case 'malla': cMuro.set(tt.color ?? '#b9b3a8'); marco = tt.murete ? 2 : 0; remate = 'losa'; alto = tt.murete ?? 0.25; grueso = 0.2; reja = { h: 1.65, color: GRIS, paso: 0, malla: true }; break;
    default: matiz(tt.color ?? PIEDRAS[Math.floor(azar(id + 'c') * PIEDRAS.length)], azar(id + 'm'), 0.05, cMuro);
  }
  if (reja && tt.reja_color) reja.color = tt.reja_color;
  if (reja && tt.reja_h) reja.h = tt.reja_h;
  if (tt.teja === false && remate === 'teja') remate = 'losa';
  if (tt.marco) marco = tt.marco;
  if (tt.remate) remate = tt.remate;
  if (remate === 'teja') matiz(TEJA, azar(id + 't'), 0.08, cRem);
  else if (remate === 'piedras') matiz('#8f8068', azar(id + 't'), 0.05, cRem);
  else if (remate === 'nada') cRem.copy(cMuro).lerp(new Color('#8d8a80'), 0.55);
  else cRem.copy(cMuro).offsetHSL(0, -0.03, 0.06);
  let porton = -1;
  const pc = tt.porton && tt.porton !== 'no' ? PORTONES[tt.porton] : MADERA;
  if (tt.porton && tt.porton !== 'no' && total > (tt.porton_en ? 1.6 : 2)) {
    porton = total / 2;
    if (tt.porton_en) {
      let mejor = 1e9, acc = 0;
      for (let k = 0; k + 1 < pts.length; k++) {
        const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L = largos[k];
        const u = Math.max(0, Math.min(L, ((tt.porton_en[0] - ax) * (bx - ax) + (tt.porton_en[1] - az) * (bz - az)) / (L || 1)));
        const dd = Math.hypot(ax + ((bx - ax) * u) / (L || 1) - tt.porton_en[0], az + ((bz - az) * u) / (L || 1) - tt.porton_en[1]);
        if (dd < mejor) { mejor = dd; porton = acc + u; }
        acc += L;
      }
    }
    const mw = (tt.porton_w ?? 2.3) / 2;
    porton = Math.max(mw + 0.15, Math.min(total - mw - 0.15, porton)) - mw;
  } else if (!tt.porton && !tt.tipo && total > 7 && azar(id + 'p') < 0.5) porton = 1.5 + azar(id + 'pp') * (total - 4.5);

  // Esquinas a inglete: los dos paños acaban en la misma arista, sin solaparse.
  const normal = (k: number): [number, number] => [(pts[k + 1][1] - pts[k][1]) / (largos[k] || 1), -(pts[k + 1][0] - pts[k][0]) / (largos[k] || 1)];
  const inglete = (k: number): [number, number] => { const a = normal(k - 1), b = normal(k), q = Math.max(0.4, 1 + a[0] * b[0] + a[1] * b[1]); return [(a[0] + b[0]) / q, (a[1] + b[1]) / q]; };
  let acum = 0;
  for (let k = 0; k + 1 < pts.length; k++) {
    const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L = largos[k];
    if (L < 1e-3) continue;
    const ux = (bx - ax) / L, uz = (bz - az) / L, nx = uz, nz = -ux, h = grueso / 2;
    const n0 = k === 0 ? [nx, nz] : inglete(k), n1 = k === pts.length - 2 ? [nx, nz] : inglete(k + 1);
    const p0: [number, number] = [ax, az], p1: [number, number] = [bx, bz];
    const g0 = suelo(...p0), g1 = suelo(...p1);
    const ya = g0 + alto, yb = g1 + alto;
    const P = (p: [number, number], s: number, y: number): V3 => { const [a, b] = p === p0 ? n0 : p === p1 ? n1 : [nx, nz]; return [p[0] + a * s, y, p[1] + b * s]; };
    // En el revoco caído la cota se baja: una tapia baja no debe quedar casi toda en piedra.
    const pie = marco === 7 ? -1.6 : 0.05;
    if (alto > 0.05) {
      m.marco = marco ? { ox: ax, oz: az, ux, uz, tipo: marco, L, g: g0 + pie, g1: g1 + pie } : null;
      for (const s of [h, -h]) m.quad(P(p0, s, g0 - 0.6), P(p1, s, g1 - 0.6), P(p1, s, yb), P(p0, s, ya), cMuro, [nx * s, 0, nz * s]);
      // Testas con el mismo material que los paños, para que el canto no parezca otra pieza.
      const testa = (o: [number, number], g: number) => { m.marco = marco ? { ox: o[0], oz: o[1], ux: nx, uz: nz, tipo: marco, L: grueso, g: g + pie } : null; };
      testa(p0, g0);
      if (k === 0) m.quad(P(p0, h, g0 - 0.6), P(p0, -h, g0 - 0.6), P(p0, -h, ya), P(p0, h, ya), cMuro, [-ux, 0, -uz]);
      testa(p1, g1);
      if (k === pts.length - 2) m.quad(P(p1, -h, g1 - 0.6), P(p1, h, g1 - 0.6), P(p1, h, yb), P(p1, -h, yb), cMuro, [ux, 0, uz]);
      m.marco = null;
      if (tt.zoc) {
        // Zócalo saliente, cortado donde hay puerta.
        const c = h + 0.035, cz = tt.zoc_color ?? '#8f7a68', w = Math.min(tt.porton_w ?? 2.3, L - 0.4), s0 = Math.max(0.2, porton - acum);
        const hueco = porton >= acum && porton < acum + L - Math.min(1.4, tt.porton_w ?? 9), tr = hueco ? [[0, s0 - 0.13], [s0 + w + 0.13, L]] : [[0, L]];
        for (const [a, b] of tr) {
          if (b - a < 0.05) continue;
          const A: [number, number] = a === 0 ? p0 : [ax + ux * a, az + uz * a], B: [number, number] = b === L ? p1 : [ax + ux * b, az + uz * b], gA = g0 + ((g1 - g0) * a) / L, gB = g0 + ((g1 - g0) * b) / L, z0 = tt.zoc + (((tt.zoc1 ?? tt.zoc) - tt.zoc) * (acum + a)) / total, z1 = tt.zoc + (((tt.zoc1 ?? tt.zoc) - tt.zoc) * (acum + b)) / total;
          for (const s of [c, -c]) {
            m.marco = { ox: ax, oz: az, ux, uz, tipo: tt.zoc_marco ?? 2, L, g: g0 + 0.05, g1: g1 + 0.05 };
            m.quad(P(A, s, gA - 0.6), P(B, s, gB - 0.6), P(B, s, gB + z1), P(A, s, gA + z0), cz, [nx * s, 0, nz * s]);
            m.marco = null;
            m.quad(P(A, s, gA + z0), P(B, s, gB + z1), P(B, 0, gB + z1 + 0.05), P(A, 0, gA + z0 + 0.05), cz, [0, 1, 0]);
          }
        }
      }
      const matAntes = m.mat;
      if (remate === 'nada') {
        // Coronación de mortero, un poco irregular.
        const nP = Math.max(1, Math.round(L / 0.8)), hh = (i: number) => 0.02 + azar(id + (acum + (i * L) / nP).toFixed(1)) * 0.05;
        for (let i = 0; i < nP; i++) {
          const f0 = i / nP, f1 = (i + 1) / nP, q0: [number, number] = i === 0 ? p0 : [ax + ux * L * f0, az + uz * L * f0], q1: [number, number] = i === nP - 1 ? p1 : [ax + ux * L * f1, az + uz * L * f1];
          const y0 = ya + (yb - ya) * f0, y1 = ya + (yb - ya) * f1;
          for (const s of [h, -h]) m.quad(P(q0, s, y0), P(q1, s, y1), P(q1, s * 0.72, y1 + hh(i + 1)), P(q0, s * 0.72, y0 + hh(i)), cRem, [nx * Math.sign(s), 0.8, nz * Math.sign(s)]);
          m.quad(P(q0, h * 0.72, y0 + hh(i)), P(q0, -h * 0.72, y0 + hh(i)), P(q1, -h * 0.72, y1 + hh(i + 1)), P(q1, h * 0.72, y1 + hh(i + 1)), cRem, [0, 1, 0]);
        }
        if (tt.celosia) {
          // Celosía de bloques calados de hormigón, de 20 cm, hasta la altura indicada.
          const n = Math.max(1, Math.round(L / 0.2)), filas = Math.max(1, Math.round(tt.celosia / 0.2)), w = L / n, CE = '#b5b1a7';
          m.con(MAT.hormigon, () => {
            for (let i = 0; i <= n; i++) { const t = i / n, x = ax + ux * L * t, z = az + uz * L * t, y = ya + (yb - ya) * t; prisma(m, x, z, ux, uz, 0.035, 0.12, y, y + filas * 0.2 + 0.05, CE); }
            for (let i = 0; i < n; i++) for (let f = 0; f <= filas; f++) { const t = (i + 0.5) / n, x = ax + ux * L * t, z = az + uz * L * t, y = ya + (yb - ya) * t + f * 0.2 + 0.03; prisma(m, x, z, ux, uz, w, 0.12, y, y + 0.03, CE); if (f < filas) prisma(m, x, z, ux, uz, 0.07, 0.1, y + 0.08, y + 0.15, CE); }
          });
        }
      } else if (remate === 'teja') {
        const v = h + 0.1, c = 0.22;
        for (const s of [1, -1]) m.quad(P(p0, s * v, ya - 0.06), P(p1, s * v, yb - 0.06), P(p1, 0, yb + c), P(p0, 0, ya + c), '#8a6a55', [nx * s, 1, nz * s]);
        // Tejas curvas a dos aguas y caballete, cada una con su tono.
        const nT = Math.max(1, Math.round(L / 0.24)), tono = new Color(), en = (t: number, o: number, y: number): V3 => { const q: [number, number] = [ax + ux * L * t, az + uz * L * t]; return [q[0] + nx * o, ya + (yb - ya) * t + y, q[1] + nz * o]; };
        for (let i = 0; i < nT; i++) {
          matiz(TEJA, azar(id + k + 'tj' + i), 0.16, tono);
          const a = (i + 0.12) / nT, b = (i + 0.35) / nT, e = (i + 0.65) / nT, f = (i + 0.88) / nT;
          for (const s of [1, -1]) for (const [t0, y0, t1, y1, nn] of [[a, 0, b, 0.055, -0.8], [b, 0.055, e, 0.055, 0], [e, 0.055, f, 0, 0.8]]) {
            m.quad(en(t0, s * (v + 0.03), y0 - 0.08), en(t1, s * (v + 0.03), y1 - 0.08), en(t1, 0, y1 + c), en(t0, 0, y0 + c), tono, [nx * s * 0.6 + ux * nn, 1, nz * s * 0.6 + uz * nn]);
          }
        }
        const nC = Math.max(1, Math.round(L / 0.42));
        for (let i = 0; i < nC; i++) {
          matiz(TEJA, azar(id + k + 'cb' + i), 0.14, tono); const t0 = i / nC, t1 = (i + 1) / nC;
          for (const [o0, y0, o1, y1] of [[-0.12, 0.0, -0.06, 0.09], [-0.06, 0.09, 0.06, 0.09], [0.06, 0.09, 0.12, 0]]) m.quad(en(t0, o0, c + y0), en(t0, o1, c + y1), en(t1, o1, c + y1 + 0.012), en(t1, o0, c + y0 + 0.012), tono, [nx * (o0 + o1) * 5, 1, nz * (o0 + o1) * 5]);
        }
        // Testero bajo el tejadillo.
        const tap = (p: [number, number], y: number, s: number) => m.tri(P(p, -v, y - 0.06), P(p, v, y - 0.06), P(p, 0, y + c), cMuro, [ux * s, 0, uz * s]);
        if (k === 0) tap(p0, ya, -1);
        if (k === pts.length - 2) tap(p1, yb, 1);
      } else if (remate === 'losa') {
        const v = h + 0.05;
        m.mat = MAT.hormigon;
        m.quad(P(p0, v, ya + 0.08), P(p0, -v, ya + 0.08), P(p1, -v, yb + 0.08), P(p1, v, yb + 0.08), cRem, [0, 1, 0]);
        if (k === 0) m.quad(P(p0, v, ya - 0.02), P(p0, -v, ya - 0.02), P(p0, -v, ya + 0.08), P(p0, v, ya + 0.08), cRem, [-ux, 0, -uz]);
        if (k === pts.length - 2) m.quad(P(p1, v, yb - 0.02), P(p1, -v, yb - 0.02), P(p1, -v, yb + 0.08), P(p1, v, yb + 0.08), cRem, [ux, 0, uz]);
        for (const s of [v, -v]) m.quad(P(p0, s, ya - 0.02), P(p1, s, yb - 0.02), P(p1, s, yb + 0.08), P(p0, s, ya + 0.08), cRem, [nx * Math.sign(s), 0, nz * Math.sign(s)]);
        m.mat = matAntes;
      } else if (remate === 'piedras') {
        // Albardilla de piedras sueltas: tamaños desiguales, cada una con su tono, sin escalones entre una y otra.
        const cortes = [0]; while (cortes[cortes.length - 1] < L) { const u = cortes[cortes.length - 1] + 0.18 + azar(id + k + 'w' + cortes.length) * 0.3; cortes.push(u > L - 0.15 ? L : u); }
        const alt = (i: number) => 0.04 + azar(id + k + 'r' + i) * 0.03, tono = new Color(), punto = (i: number): [number, number] => i === 0 ? p0 : i === cortes.length - 1 ? p1 : [ax + ux * cortes[i], az + uz * cortes[i]];
        m.con(MAT.piedra, () => {
          for (let i = 0; i + 1 < cortes.length; i++) {
            matiz('#a08e72', azar(id + k + 'c' + i), 0.1, tono); tono.lerp(cMuro, 0.55);
            // Cada piedra es un canto de lomo plano: cae solo en las juntas. Con un pico en medio, la tapia parecía una sierra.
            const c0 = cortes[i], w = cortes[i + 1] - c0, H = 0.075 + azar(id + k + 'h' + i) * 0.05, R: [[number, number], number, number][] = [0, 0.14, 0.86, 1].map((f, q) => { const v = c0 + w * f; return [q === 0 ? punto(i) : q === 3 ? punto(i + 1) : [ax + ux * v, az + uz * v], ya + ((yb - ya) * v) / L, q === 0 ? alt(i) : q === 3 ? alt(i + 1) : H + (azar(id + k + 'q' + i + q) - 0.5) * 0.02]; });
            for (let q = 0; q < 3; q++) { const [a, y0, h0] = R[q], [b, y1, h1] = R[q + 1];
              for (const s of [h, -h]) m.quad(P(a, s * 1.05, y0 - 0.02), P(b, s * 1.05, y1 - 0.02), P(b, s * 0.8, y1 + h1), P(a, s * 0.8, y0 + h0), tono, [nx * Math.sign(s), 0.5, nz * Math.sign(s)]);
              m.quad(P(a, h * 0.8, y0 + h0), P(a, -h * 0.8, y0 + h0), P(b, -h * 0.8, y1 + h1), P(b, h * 0.8, y1 + h1), tono, [0, 1, 0]); }
          }
        });
        const tapa = (p: [number, number], y: number, a: number, s: number) => m.quad(P(p, h, y - 0.02), P(p, -h, y - 0.02), P(p, -h * 0.8, y + a), P(p, h * 0.8, y + a), cRem, [ux * s, 0, uz * s]);
        if (k === 0) tapa(p0, ya, alt(0), -1);
        if (k === pts.length - 2) tapa(p1, yb, alt(cortes.length - 1), 1);
      }
    }
    if (tt.obra) {
      // Obra sin terminar: pilares y zuncho de hormigón a la vista, con las armaduras saliendo por arriba.
      const nP = Math.max(1, Math.round(L / 6.5)), y0 = Math.max(g0, g1) + tt.obra;
      m.con(MAT.hormigon, () => {
        prisma(m, (ax + bx) / 2, (az + bz) / 2, ux, uz, L, grueso + 0.05, y0, y0 + 0.28, '#9c9990');
        for (let i = 0; i <= nP; i++) { const f = Math.min(1 - 0.16 / L, Math.max(0.16 / L, i / nP)), x = ax + ux * L * f, z = az + uz * L * f; prisma(m, x, z, ux, uz, 0.32, grueso + 0.07, ya + (yb - ya) * f - (alto - tt.obra!) , ya + (yb - ya) * f + 0.12, '#a3a097'); }
      });
      for (let i = 0; i <= nP; i++) for (const [a, b] of [[-0.1, -0.12], [0.1, -0.12], [-0.1, 0.12], [0.1, 0.12]]) { const f = Math.min(1 - 0.16 / L, Math.max(0.16 / L, i / nP)), x = ax + ux * (L * f + a) + nx * b, z = az + uz * (L * f + a) + nz * b, y = ya + (yb - ya) * f; prisma(m, x, z, ux, uz, 0.016, 0.016, y, y + 0.85 + 0.3 * azar(id + i + a + b), '#6b4a3a'); }
    }
    if (tt.onda) {
      // Chapa ondulada puesta encima de la tapia.
      const nO = Math.max(2, Math.round(L / 0.09)), en = (i: number, y: number): V3 => { const f = i / nO, o = i % 2 ? 0.02 : -0.02; return [ax + ux * L * f + nx * o, ya + (yb - ya) * f + y, az + uz * L * f + nz * o]; };
      m.con(MAT.metal, () => { for (let i = 0; i < nO; i++) for (const s of [1, -1]) m.quad(en(i, -0.02), en(i + 1, -0.02), en(i + 1, tt.onda!), en(i, tt.onda!), i % 2 ? '#a9adae' : '#9a9fa1', [nx * s, 0, nz * s]); });
    }
    if (reja) {
      const base0 = ya + (remate === 'losa' ? 0.08 : 0), base1 = yb + (remate === 'losa' ? 0.08 : 0), H = reja.h;
      const nPost = Math.max(1, Math.ceil(L / (reja.malla ? 2.5 : 2)));
      for (let i = 0; i <= nPost; i++) {
        if (i === 0 && k > 0) continue;
        const f = i / nPost, x = ax + ux * L * f, z = az + uz * L * f, y = base0 + (base1 - base0) * f;
        prisma(m, x, z, ux, uz, reja.tablas ? 0.09 : 0.05, reja.tablas ? 0.09 : 0.05, y - (reja.malla ? 0.2 : 0), y + H + (reja.malla ? 0.2 : 0), reja.color);
      }
      if (tt.chapa) m.con(MAT.metal, () => larguero(m, [ax, az], [bx, bz], base0, base1, 0.04, 0.06, tt.chapa!, '#8f979c'));
      const barra = (ancho: number, h0: number, h1: number, c: string) => larguero(m, [ax, az], [bx, bz], base0, base1, ancho, h0, h1, c);
      if (reja.tablas) {
        for (const hh of [0.12, 0.42, 0.72]) barra(0.03, hh, hh + 0.2, reja.color);
      } else if (reja.malla) {
        barra(0.05, H + 0.15, H + 0.2, GRIS);
        if (tt.opaca) barra(0.02, 0.05, H + 0.1, '#2f5a3c');
        else {
          // Malla de simple torsión: hilos en diagonal en los dos sentidos, y los tres alambres tensores.
          for (const hh of [0.1, 0.75, 1.4]) barra(0.012, hh, hh + 0.012, '#9ea5a9');
          const Hm = H + 0.12, en = (s: number, h: number): V3 => [ax + ux * s, base0 + ((base1 - base0) * s) / L + 0.05 + h, az + uz * s], g = 0.008;
          for (let s = -Hm; s < L; s += 0.13) for (const v of [1, -1]) {
            const s0 = Math.max(0, s), s1 = Math.min(L, s + Hm); if (s1 - s0 < 0.02) continue;
            const y = (q: number) => (v > 0 ? q - s : Hm - (q - s));
            for (const w of [1, -1]) m.quad(en(s0, y(s0)), en(s1, y(s1)), en(s1, y(s1) + g), en(s0, y(s0) + g), '#a4aaad', [nx * w, 0, nz * w]);
          }
        }
        // Palets de madera atados al pie de la valla.
        for (let i = 0; i < (tt.palets ?? 0); i++) {
          const w = 1.2, s = 0.75 + ((L - 1.5) * i) / Math.max(1, (tt.palets ?? 0) - 1), x = ax + ux * s - nx * 0.1, z = az + uz * s - nz * 0.1, y = suelo(x, z);
          m.con(MAT.madera, () => { for (const e of [-0.52, 0, 0.52]) prisma(m, x + ux * e, z + uz * e, ux, uz, 0.1, 0.09, y - 0.03, y + 0.98, '#8d7454'); for (let h = 0; h < 6; h++) prisma(m, x + nx * 0.055, z + nz * 0.055, ux, uz, w, 0.02, y + 0.02 + h * 0.17, y + 0.12 + h * 0.17, h % 2 ? '#a58a66' : '#977c5a'); });
        }
      } else {
        barra(0.05, H - 0.05, H, reja.color);
        barra(0.03, 0.08, 0.11, reja.color);
        const nb = Math.max(1, Math.round(L / reja.paso));
        for (let i = 1; i < nb; i++) {
          const f = i / nb;
          prisma(m, ax + ux * L * f, az + uz * L * f, ux, uz, 0.018, 0.018, base0 + (base1 - base0) * f, base0 + (base1 - base0) * f + H, reja.color);
        }
      }
    }
    // Machones del mismo aparejo que el murete, con su losa encima (metros desde el principio de la tapia).
    for (const s of tt.pilares ?? []) {
      if (s < acum || (s >= acum + L && k + 2 < pts.length)) continue;
      const f = Math.min(1, (s - acum) / L), x = ax + ux * L * f, z = az + uz * L * f, g = g0 + (g1 - g0) * f, y = ya + (yb - ya) * f + (reja?.h ?? 0) + 0.16, w = 0.21;
      for (const [px, pz, qx, qz] of [[ux, uz, nx, nz], [-ux, -uz, nx, nz], [nx, nz, ux, uz], [-nx, -nz, ux, uz]]) {
        const cx = x + px * w, cz = z + pz * w;
        m.marco = marco ? { ox: cx - qx * w, oz: cz - qz * w, ux: qx, uz: qz, tipo: marco, L: 2 * w, g: g + pie } : null;
        m.quad([cx - qx * w, g - 0.6, cz - qz * w], [cx + qx * w, g - 0.6, cz + qz * w], [cx + qx * w, y, cz + qz * w], [cx - qx * w, y, cz - qz * w], cMuro, [px, 0, pz]);
      }
      m.marco = null;
      m.con(MAT.hormigon, () => prisma(m, x, z, ux, uz, 2 * w + 0.08, 2 * w + 0.08, y, y + 0.07, '#a39c8c'));
    }
    if (porton >= acum && porton < acum + L - Math.min(1.4, tt.porton_w ?? 9) && alto > 1.5) {
      const s0 = Math.max(0.2, porton - acum), w = Math.min(tt.porton_w ?? (tt.porton ? 2.3 : 2.6), L - s0 - 0.2);
      if (w > 0.6) {
        const q0: [number, number] = [ax + ux * s0, az + uz * s0], q1: [number, number] = [ax + ux * (s0 + w), az + uz * (s0 + w)];
        const gq = Math.min(suelo(...q0), suelo(...q1)), hp = Math.min(alto - 0.3, tt.porton_h ?? (tt.porton === 'arco' ? 2.6 : w < 1.6 ? 2.05 : 2.3));
        const qm: [number, number] = [(q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2];
        for (const s of [h + 0.03, -h - 0.03]) {
          const sg = Math.sign(s), N: V3 = [nx * sg, 0, nz * sg];
          if (tt.porton === 'arco') {
            const r = w / 2, yr = gq + hp - r;
            m.quad(P(q0, s, gq), P(q1, s, gq), P(q1, s, yr), P(q0, s, yr), pc, N);
            for (let i = 0; i < 8; i++) {
              const a0 = (Math.PI * i) / 8, a1 = (Math.PI * (i + 1)) / 8;
              const A0: [number, number] = [qm[0] + ux * r * Math.cos(a0), qm[1] + uz * r * Math.cos(a0)], A1: [number, number] = [qm[0] + ux * r * Math.cos(a1), qm[1] + uz * r * Math.cos(a1)];
              m.quad(P(qm, s, yr), P(A0, s, yr + r * Math.sin(a0)), P(A1, s, yr + r * Math.sin(a1)), P(qm, s, yr), pc, N);
              const B0: [number, number] = [qm[0] + ux * (r + 0.3) * Math.cos(a0), qm[1] + uz * (r + 0.3) * Math.cos(a0)], B1: [number, number] = [qm[0] + ux * (r + 0.3) * Math.cos(a1), qm[1] + uz * (r + 0.3) * Math.cos(a1)];
              m.quad(P(A0, s * 1.01, yr + r * Math.sin(a0)), P(B0, s * 1.01, yr + (r + 0.3) * Math.sin(a0)), P(B1, s * 1.01, yr + (r + 0.3) * Math.sin(a1)), P(A1, s * 1.01, yr + r * Math.sin(a1)), '#d4c29c', N);
            }
          } else {
            // Cerco: madera en las puertas de tablas y cemento en las de chapa.
            { const c0: [number, number] = [q0[0] - ux * 0.11, q0[1] - uz * 0.11], c1: [number, number] = [q1[0] + ux * 0.11, q1[1] + uz * 0.11], f = s - sg * 0.018; m.quad(P(c0, f, gq), P(c1, f, gq), P(c1, f, gq + hp + 0.13), P(c0, f, gq + hp + 0.13), tt.cerco ?? (tt.porton === 'madera' ? '#8b7a66' : '#a59d92'), N); }
            const tabla = tt.porton === 'madera' || tt.porton === 'verde', oscuro = OSCURO[tt.porton as keyof typeof PORTONES] ?? '#4a3424';
            m.con(tabla ? MAT.madera : MAT.metal, () => m.quad(P(q0, s, gq), P(q1, s, gq), P(q1, s, gq + hp), P(q0, s, gq + hp), pc, N));
            if (w > 1.6) m.quad(P([qm[0] - ux * 0.03, qm[1] - uz * 0.03], s * 1.02, gq), P([qm[0] + ux * 0.03, qm[1] + uz * 0.03], s * 1.02, gq),
              P([qm[0] + ux * 0.03, qm[1] + uz * 0.03], s * 1.02, gq + hp), P([qm[0] - ux * 0.03, qm[1] - uz * 0.03], s * 1.02, gq + hp), oscuro, N);
const nn = Math.max(4, Math.round(w / (tabla ? 0.16 : 0.3)));
            for (let i = 1; i < nn; i++) {
              const f = i / nn, c: [number, number] = [q0[0] + (q1[0] - q0[0]) * f, q0[1] + (q1[1] - q0[1]) * f];
              m.quad(P([c[0] - ux * 0.015, c[1] - uz * 0.015], s * 1.015, gq), P([c[0] + ux * 0.015, c[1] + uz * 0.015], s * 1.015, gq),
                P([c[0] + ux * 0.015, c[1] + uz * 0.015], s * 1.015, gq + hp), P([c[0] - ux * 0.015, c[1] - uz * 0.015], s * 1.015, gq + hp), oscuro, N);
            }
          }
        }
      }
    }
    acum += L;
    for (const s of [h, -h]) segs.push([ax + nx * s, az + nz * s, bx + nx * s, bz + nz * s]);
  }
}

const URBANAS = new Set(['residential', 'living_street', 'unclassified', 'tertiary', 'pedestrian', 'service']);
function contencion(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segmentos: [number, number, number, number][]) {
  const plantas = d.edificios.map((e) => ({ p: e.p, b: caja(e.p) }));
  const centros = plantas.map((q) => [(q.b.x0 + q.b.x1) / 2, (q.b.z0 + q.b.z1) / 2]);
  const C = 10, celda = (x: number, z: number) => Math.floor(x / C) * 100003 + Math.floor(z / C);
  const indice = <T,>(items: T[], caja_: (t: T) => [number, number, number, number]) => {
    const r = new Map<number, T[]>();
    for (const it of items) {
      const [x0, z0, x1, z1] = caja_(it);
      for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) {
        const k = i * 100003 + j, l = r.get(k);
        if (l) l.push(it); else r.set(k, [it]);
      }
    }
    return r;
  };
  const iPlantas = indice(plantas, (q) => [q.b.x0 - 0.6, q.b.z0 - 0.6, q.b.x1 + 0.6, q.b.z1 + 0.6]);
  const enCasa = (x: number, z: number) => (iPlantas.get(celda(x, z)) ?? []).some((q) => x >= q.b.x0 - 0.6 && x <= q.b.x1 + 0.6 && z >= q.b.z0 - 0.6 && z <= q.b.z1 + 0.6 && dentro(x, z, q.p));
  const quitado = (x: number, z: number) => (d.sinContencion ?? []).some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);
  const C35 = new Map<number, number[][]>();
  for (const c of centros) { const k = Math.floor(c[0] / 35) * 100003 + Math.floor(c[1] / 35), l = C35.get(k); if (l) l.push(c); else C35.set(k, [c]); }
  const cerca = (x: number, z: number) => {
    if (quitado(x, z)) return false;
    const i = Math.floor(x / 35), j = Math.floor(z / 35);
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++)
      if ((C35.get(a * 100003 + b) ?? []).some(([cx, cz]) => Math.abs(cx - x) < 35 && Math.abs(cz - z) < 35)) return true;
    return false;
  };
  const tap: [number, number, number, number][] = [];
  for (const t of d.tapias ?? []) for (let k = 0; k + 3 < t.length; k += 2) tap.push([t[k], t[k + 1], t[k + 2], t[k + 3]]);
  const iTap = indice(tap, ([ax, az, bx, bz]) => [Math.min(ax, bx) - 1.5, Math.min(az, bz) - 1.5, Math.max(ax, bx) + 1.5, Math.max(az, bz) + 1.5]);
  const junto = (x: number, z: number) => (iTap.get(celda(x, z)) ?? []).some(([ax, az, bx, bz]) => {
    const l2 = (bx - ax) ** 2 + (bz - az) ** 2 || 1, u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l2));
    return Math.hypot(ax + (bx - ax) * u - x, az + (bz - az) * u - z) < 1.5;
  });
  const cMuro = new Color(), cRem = new Color();
  for (const [ci, c] of d.calles.entries()) {
    if (!URBANAS.has(c.tipo)) continue;
    for (let k = 0; k + 3 < c.p.length; k += 3) {
      const ax = c.p[k], az = c.p[k + 2], bx = c.p[k + 3], bz = c.p[k + 5], L = Math.hypot(bx - ax, bz - az);
      if (L < 1) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, n = Math.max(1, Math.round(L / 2));
      for (const sg of [1, -1]) {
        const nx = uz * sg, nz = -ux * sg, borde = c.ancho / 2 + 0.3;
        const perfil = Array.from({ length: n + 1 }, (_, i) => {
          const sx = ax + (ux * L * i) / n, sz = az + (uz * L * i) / n, ex = sx + nx * borde, ez = sz + nz * borde, base = suelo(ex, ez);
          let top = base, malo = enCasa(ex, ez) || junto(ex, ez) || !cerca(ex, ez);
          for (let o = 0.5; o <= 6 && !malo; o += 0.5) {
            const px = ex + nx * o, pz = ez + nz * o;
            if (enCasa(px, pz)) malo = true;
            top = Math.max(top, suelo(px, pz));
          }
          return { ex, ez, base, top, ok: !malo && top - base > 0.95 };
        });
        const id = `${ci}:${k}:${sg}`, horm = azar(id + 'h') < 0.2;
        matiz(horm ? '#b4ada2' : '#9c8668', azar(id), 0.06, cMuro);
        matiz(horm ? '#c4beb4' : '#b2a084', azar(id + 'r'), 0.05, cRem);
        for (let i = 0; i < n; i++) {
          const a = perfil[i], b = perfil[i + 1];
          if (!a.ok || !b.ok) continue;
          const ya = a.top + 0.15, yb = b.top + 0.15, G = 0.5;
          const A = (y: number, o = 0): V3 => [a.ex + nx * o, y, a.ez + nz * o], B = (y: number, o = 0): V3 => [b.ex + nx * o, y, b.ez + nz * o];
          m.marco = { ox: a.ex, oz: a.ez, ux, uz, tipo: horm ? 3 : 2, L: 2 };
          m.quad(B(b.base - 0.4), A(a.base - 0.4), A(ya), B(yb), cMuro, [-nx, 0, -nz]);
          m.marco = null;
          m.quad(A(ya), A(ya, G), B(yb, G), B(yb), cRem, [0, 1, 0]);
          m.quad(A(Math.min(a.base, ya - 1)), B(Math.min(b.base, yb - 1)), B(yb, G), A(ya, G), cMuro, [nx, 0, nz]);
          m.quad(B(yb - 0.12, -0.06), A(ya - 0.12, -0.06), A(ya, -0.06), B(yb, -0.06), cRem, [-nx, 0, -nz]);
          if (!perfil[i - 1]?.ok) m.quad(A(a.base - 0.4), A(a.base - 0.4, G), A(ya, G), A(ya), cMuro, [-ux, 0, -uz]);
          if (!perfil[i + 2]?.ok) m.quad(B(b.base - 0.4, G), B(b.base - 0.4), B(yb), B(yb, G), cMuro, [ux, 0, uz]);
          if (Math.min(a.top - a.base, b.top - b.base) > 1.4 && azar(id + 'v') < 0.6) {
            const pc = (P: (y: number, o?: number) => V3, y: number) => {
              const [x, , z] = P(0, 0.25);
              m.quad([x - 0.03, y, z], [x + 0.03, y, z], [x + 0.03, y + 1.3, z], [x - 0.03, y + 1.3, z], '#8d9296', [-nx, 0, -nz]);
              m.quad([x, y, z - 0.03], [x, y, z + 0.03], [x, y + 1.3, z + 0.03], [x, y + 1.3, z - 0.03], '#8d9296', [-ux, 0, -uz]);
            };
            pc(A, ya);
            m.quad(B(yb + 1.24, 0.25), A(ya + 1.24, 0.25), A(ya + 1.3, 0.25), B(yb + 1.3, 0.25), '#8d9296', [-nx, 0, -nz]);
            for (const h of [0.15, 0.55, 0.9]) m.quad(B(yb + h, 0.25), A(ya + h, 0.25), A(ya + h + 0.025, 0.25), B(yb + h + 0.025, 0.25), '#9aa1a6', [-nx, 0, -nz]);
          }
          segmentos.push([a.ex, a.ez, b.ex, b.ez]);
        }
      }
    }
  }
}
