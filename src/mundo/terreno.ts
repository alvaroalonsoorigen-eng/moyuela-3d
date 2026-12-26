import { Color, SRGBColorSpace } from 'three';
import { ANCHO_BORDE, SALTO_ENTORNO, alturaPartida, alturaTerreno, ladoAlto, parteMuro, azar, caja, cota, dentro, type Datos, type Rejilla, type Zona } from '../datos';
import { Malla, MAT, matiz, type V3 } from './malla';

const SUELO: Record<string, string> = {
  tierra: '#b59a72',
  cultivo: '#cdb27a',
  matorral: '#9a9466',
  bosque: '#5e7442',
  verde: '#7c9550',
  deporte: '#a7a091',
  piscina: '#d8d0bf',
  cesped: '#7f9e4f',
  agua: '#5a9ab6',
  roca: '#cfc4b0',
  cementerio: '#ab9f8a',
  plaza: '#c9b796',
  aparcamiento: '#a49d91',
  corral: '#a89070',
};
const ARRIBA: V3 = [0, 1, 0];

type ZonaIdx = { z: Zona; t: string; b: ReturnType<typeof caja>; area: number };

function indiceZonas(zonas: Zona[]): ZonaIdx[] {
  const piscinas = zonas.filter((z) => z.tipo === 'piscina').map((z) => caja(z.p));
  const cesped = (z: Zona) => z.tipo === 'deporte' && piscinas.some((b) => dentro((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, z.p));
  return zonas
    .filter((z) => z.tipo !== 'residencial' && SUELO[z.tipo])
    .map((z) => {
      const b = caja(z.p);
      return { z, t: cesped(z) ? 'cesped' : z.tipo, b, area: (b.x1 - b.x0) * (b.z1 - b.z0) };
    })
    .sort((a, b) => a.area - b.area);
}

function zonaEn(idx: ZonaIdx[], x: number, z: number): ZonaIdx | null {
  for (const q of idx) {
    if (x < q.b.x0 || x > q.b.x1 || z < q.b.z0 || z > q.b.z1) continue;
    if (!dentro(x, z, q.z.p)) continue;
    if (q.z.huecos?.some((h) => dentro(x, z, h))) continue;
    return q;
  }
  return null;
}

function pendiente(a: V3, b: V3, c: V3) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  return 1 - Math.abs(ny) / Math.hypot(nx, ny, nz);
}

const ROCA = new Color('#a8957a');
const tmp = new Color();

const CAMPOS = ['#cfb47c', '#c4a873', '#d6bf8d', '#b9a070', '#c8b486', '#a99a6c'];
const MONTE = new Color('#7f7d56');
const colorCampo = (a: V3, b: V3, e: V3) => {
  const x = (a[0] + b[0] + e[0]) / 3, z = (a[2] + b[2] + e[2]) / 3;
  const parcela = azar(Math.floor(x / 210) * 977 + Math.floor(z / 190));
  const out = matiz(CAMPOS[Math.floor(parcela * CAMPOS.length)], azar(x * 3 + z), 0.04, tmp);
  const p = pendiente(a, b, e);
  if (p > 0.05) out.lerp(MONTE, Math.min(0.85, (p - 0.05) * 5));
  return out;
};

export function mallaCasco(d: Datos): Malla {
  const r = d.casco, m = new Malla(), idx = indiceZonas(d.zonas);
  m.mat = MAT.tierra;
  const v = (i: number, j: number): V3 => [r.x0 + i * r.paso, cota(r, i, j), r.z0 + j * r.paso];
  const oc = d.colorCasco, foto = new Color(), hsl = { h: 0, s: 0, l: 0 };
  const color = (a: V3, b: V3, c: V3, ks: number[]) => {
    const cx = (a[0] + b[0] + c[0]) / 3, cz = (a[2] + b[2] + c[2]) / 3;
    const q = zonaEn(idx, cx, cz);
    const t = q ? (q.t === 'cultivo' ? azar(q.z.p[0] + q.z.p[1]) : azar(Math.round(cx) * 7 + Math.round(cz))) : azar(Math.round(cx) * 13 + Math.round(cz));
    const out = matiz(SUELO[q?.t ?? 'tierra'], t, q?.t === 'cultivo' ? 0.1 : 0.05, tmp);
    if (q?.t === 'cultivo') out.lerp(matiz(SUELO.cultivo, azar(cx * 31 + cz), 0.04), 0.3);
    if (oc) {
      let rr = 0, gg = 0, bb = 0;
      for (const k of ks) { rr += oc[k * 3]; gg += oc[k * 3 + 1]; bb += oc[k * 3 + 2]; }
      foto.setRGB(rr / ks.length / 255, gg / ks.length / 255, bb / ks.length / 255, SRGBColorSpace);
      foto.getHSL(hsl);
      // La foto aérea de Moyuela está muy clara: se oscurece y se le devuelve el tono rojizo de la tierra.
      // Las sombras de la foto se aclaran (las pone el sol del juego) y los blancos se bajan, para que la tierra no salga quemada.
      const seco = hsl.h < 0.14 || hsl.h > 0.6, luz = seco ? 0.5 + (hsl.l - 0.62) * 0.55 : hsl.l * 0.84;
      foto.setHSL(seco ? 0.085 : hsl.h, Math.min(1, seco ? Math.max(0.2, hsl.s * 1.3) : hsl.s * 1.55), Math.max(0.36, luz));
      if (q?.t === 'cultivo') {
        const e = azar(q.z.p[0] * 3 + q.z.p[1] * 7);
        const tono = e < 0.6 ? '#7f9448' : e < 0.85 ? '#98a457' : '#9a7a58';
        out.set(tono).multiplyScalar(Math.min(1.25, Math.max(0.8, hsl.l / 0.55))).lerp(foto, 0.25);
      } else out.lerp(foto, q?.t === 'piscina' || q?.t === 'deporte' ? 0.3 : 0.8);
    }
    const s = pendiente(a, b, c);
    if (s > 0.08 && q?.t !== 'piscina') out.lerp(ROCA, Math.min(oc ? 0.3 : 0.55, (s - 0.08) * 2.2));
    return out;
  };
  for (let j = 0; j < r.nz - 1; j++) {
    for (let i = 0; i < r.nx - 1; i++) {
      const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), e = v(i + 1, j + 1);
      const k = (ii: number, jj: number) => jj * r.nx + ii;
      const S = r.salto;
      if (S && [k(i, j), k(i + 1, j), k(i, j + 1), k(i + 1, j + 1)].some((n) => S.nodos.has(n))) {
        // Celda junto al muro de contención: se corta por su línea y cada trozo toma las cotas de su lado.
        for (const [t, ks] of [[[a, b, c], [k(i, j), k(i + 1, j), k(i, j + 1)]], [[b, e, c], [k(i + 1, j), k(i + 1, j + 1), k(i, j + 1)]]] as [V3[], number[]][]) for (const l of parteMuro(d, t.map((q) => [q[0], q[2]]))) {
          const gx = l.reduce((o, q) => o + q[0], 0) / l.length, gz = l.reduce((o, q) => o + q[1], 0) / l.length, alto = ladoAlto(S.p, gx, gz);
          // El plano se toma con puntos metidos en el triángulo, para no caer en el de la celda vecina.
          const v3 = (q: [number, number]): V3 => { const n = 1e-4, x = q[0] + (gx - q[0]) * n, z = q[1] + (gz - q[1]) * n; return [q[0], alturaPartida(r, S, x, z, alto), q[1]]; }, w = l.map(v3), col = color(w[0], w[1], w[2], ks).clone();
          for (let n = 1; n + 1 < w.length; n++) m.tri(w[0], w[n], w[n + 1], col, ARRIBA);
        }
        continue;
      }
      m.tri(a, b, c, color(a, b, c, [k(i, j), k(i + 1, j), k(i, j + 1)]), ARRIBA);
      m.tri(b, e, c, color(b, e, c, [k(i + 1, j), k(i + 1, j + 1), k(i, j + 1)]), ARRIBA);
    }
  }
  // Sin falda en el borde: la franja de unión de mallaEntorno sale de los mismos puntos y sigue la misma altura que se pisa.
  return m;
}

export function mallaEntorno(d: Datos): Malla {
  const r: Rejilla = d.entorno, c = d.casco, s = SALTO_ENTORNO, m = new Malla();
  m.mat = MAT.tierra;
  // Hueco para el terreno fino y su franja de unión, ajustado a las líneas de la rejilla lejana.
  const L = r.paso * s, x0 = c.x0, x1 = c.x0 + (c.nx - 1) * c.paso, z0 = c.z0, z1 = c.z0 + (c.nz - 1) * c.paso;
  const abajo = (v: number, o: number) => o + Math.floor((v - ANCHO_BORDE - o) / L) * L, arriba = (v: number, o: number) => o + Math.ceil((v + ANCHO_BORDE - o) / L) * L;
  const X0 = abajo(x0, r.x0), X1 = arriba(x1, r.x0), Z0 = abajo(z0, r.z0), Z1 = arriba(z1, r.z0);
  const v = (i: number, j: number): V3 => [r.x0 + i * r.paso, cota(r, i, j), r.z0 + j * r.paso];
  const ni = Math.floor((r.nx - 1) / s), nj = Math.floor((r.nz - 1) / s);
  for (let j = 0; j < nj; j++) {
    for (let i = 0; i < ni; i++) {
      const a = v(i * s, j * s), b = v((i + 1) * s, j * s), e = v(i * s, (j + 1) * s), f = v((i + 1) * s, (j + 1) * s);
      if (a[0] >= X0 && f[0] <= X1 && a[2] >= Z0 && f[2] <= Z1) continue;
      m.tri(a, b, e, colorCampo(a, b, e), ARRIBA);
      m.tri(b, f, e, colorCampo(b, f, e), ARRIBA);
    }
  }
  // Franja de unión: en el borde, los mismos puntos que el terreno fino; en el otro extremo, los del lejano.
  const PASOS = [0.1, 0.24, 0.4, 0.58, 0.78, 1], corta = (n0: number, a: number, b: number, n1: number, n: number) => [...PASOS.map((t) => a + (n0 - a) * t).reverse(), ...Array.from({ length: n }, (_, k) => a + k * c.paso), ...PASOS.map((t) => b + (n1 - b) * t)];
  const X = corta(X0, x0, x1, X1, c.nx), Z = corta(Z0, z0, z1, Z1, c.nz), ya = new Float64Array(X.length * Z.length).fill(NaN);
  // Cada altura se calcula una vez y cada cuadro lleva un color: esto se levanta al abrir la página y en el móvil cuenta.
  const q = (i: number, j: number): V3 => { const k = j * X.length + i; if (Number.isNaN(ya[k])) ya[k] = alturaTerreno(d, X[i], Z[j]); return [X[i], ya[k], Z[j]]; };
  for (let j = 0; j + 1 < Z.length; j++) for (let i = 0; i + 1 < X.length; i++) {
    if (X[i] >= x0 && X[i + 1] <= x1 && Z[j] >= z0 && Z[j + 1] <= z1) { i = PASOS.length + c.nx - 2; continue; }
    const a = q(i, j), b = q(i + 1, j), e = q(i, j + 1), f = q(i + 1, j + 1), t = colorCampo(a, b, f);
    m.tri(a, b, e, t, ARRIBA); m.tri(b, f, e, t, ARRIBA);
  }
  return m;
}
