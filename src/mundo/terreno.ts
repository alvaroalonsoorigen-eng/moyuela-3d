import { Color, SRGBColorSpace } from 'three';
import { SALTO_ENTORNO, alturaRejilla, azar, caja, cota, dentro, type Datos, type Rejilla, type Zona } from '../datos';
import { Malla, MAT, matiz, type V3 } from './malla';
import PISTAS from './pistas.json';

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
      m.tri(a, b, c, color(a, b, c, [k(i, j), k(i + 1, j), k(i, j + 1)]), ARRIBA);
      m.tri(b, e, c, color(b, e, c, [k(i + 1, j), k(i + 1, j + 1), k(i, j + 1)]), ARRIBA);
    }
  }
  const borde: V3[] = [];
  for (let i = 0; i < r.nx; i++) borde.push(v(i, 0));
  for (let j = 1; j < r.nz; j++) borde.push(v(r.nx - 1, j));
  for (let i = r.nx - 2; i >= 0; i--) borde.push(v(i, r.nz - 1));
  for (let j = r.nz - 2; j > 0; j--) borde.push(v(0, j));
  // Falda que une el borde del casco con el terreno lejano, que ahí va hundido: sin ella quedaba un escalón a la vista en todo el contorno.
  const xf = r.x0 + (r.nx - 1) * r.paso, zf = r.z0 + (r.nz - 1) * r.paso, ANILLOS = [0, 8, 20, 36, 58];
  const anillo = (p: V3, o: number): V3 => {
    if (!o) return p;
    const x = p[0] + (p[0] <= r.x0 ? -o : p[0] >= xf ? o : 0), z = p[2] + (p[2] <= r.z0 ? -o : p[2] >= zf ? o : 0), lejos = alturaRejilla(d.entorno, x, z, SALTO_ENTORNO) ?? p[1], f = Math.min(1, o / 20);
    return [x, p[1] + (lejos - p[1]) * f + (o === 58 ? -0.4 : 0.04), z];
  };
  for (let k = 0; k < borde.length; k++) {
    const a = borde[k], b = borde[(k + 1) % borde.length];
    for (let q = 0; q + 1 < ANILLOS.length; q++) {
      const [p0, p1, p2, p3] = [anillo(a, ANILLOS[q]), anillo(b, ANILLOS[q]), anillo(b, ANILLOS[q + 1]), anillo(a, ANILLOS[q + 1])];
      m.tri(p0, p1, p2, colorCampo(p0, p1, p2), ARRIBA); m.tri(p0, p2, p3, colorCampo(p0, p2, p3), ARRIBA);
    }
  }
  pistas(m, d);
  return m;
}

/** ¿Cae el punto en una pista de tierra? Ahí no crecen matas. */
export function enPista(x: number, z: number, holgura = 0.3): boolean {
  const R = PISTAS.ancho / 2 + holgura;
  return PISTAS.pistas.some((p) => { for (let k = 0; k < p.length; k += 2) if (Math.abs(p[k] - x) < R + 0.6 && Math.abs(p[k + 1] - z) < R + 0.6 && Math.hypot(p[k] - x, p[k + 1] - z) < R + 0.4) return true; return false; });
}

/** Pistas de tierra (scripts/pistas.py): dos rodadas claras y pisadas con el lomo más oscuro en medio, pegadas al terreno. */
function pistas(m: Malla, d: Datos) {
  const y = (x: number, z: number) => alturaRejilla(d.casco, x, z) ?? 0;
  for (const p of PISTAS.pistas) {
    const n = p.length / 2, F: V3[][] = [];
    for (let k = 0; k < n; k++) {
      const a = Math.max(0, k - 1) * 2, b = Math.min(n - 1, k + 1) * 2, l = Math.hypot(p[b] - p[a], p[b + 1] - p[a + 1]) || 1, ux = (p[b] - p[a]) / l, uz = (p[b + 1] - p[a + 1]) / l, w = PISTAS.ancho * (0.92 + 0.16 * azar(k * 7.3 + p[0]));
      F.push([-0.5, -0.16, 0.16, 0.5].map((t): V3 => { const x = p[k * 2] - uz * t * w, z = p[k * 2 + 1] + ux * t * w; return [x, y(x, z) + (Math.abs(t) > 0.4 ? 0.02 : 0.05), z]; }));
    }
    for (let k = 0; k + 1 < n; k++) for (let j = 0; j < 3; j++) {
      const c = matiz(j === 1 ? '#b39c74' : '#dccbab', azar(k * 1.7 + j + p[1]), 0.05, tmp);
      m.tri(F[k][j], F[k + 1][j], F[k + 1][j + 1], c, ARRIBA); m.tri(F[k][j], F[k + 1][j + 1], F[k][j + 1], c, ARRIBA);
    }
  }
}

export function mallaEntorno(d: Datos): Malla {
  const r: Rejilla = d.entorno, c = d.casco, s = SALTO_ENTORNO, m = new Malla();
  m.mat = MAT.tierra;
  const cx0 = c.x0 + 2, cx1 = c.x0 + (c.nx - 1) * c.paso - 2, cz0 = c.z0 + 2, cz1 = c.z0 + (c.nz - 1) * c.paso - 2;
  const enCasco = (p: V3) => p[0] > cx0 && p[0] < cx1 && p[2] > cz0 && p[2] < cz1;
  const v = (i: number, j: number): V3 => {
    const p: V3 = [r.x0 + i * r.paso, cota(r, i, j), r.z0 + j * r.paso];
    if (enCasco(p)) p[1] -= 4;
    return p;
  };
  const ni = Math.floor((r.nx - 1) / s), nj = Math.floor((r.nz - 1) / s);
  for (let j = 0; j < nj; j++) {
    for (let i = 0; i < ni; i++) {
      const a = v(i * s, j * s), b = v((i + 1) * s, j * s), e = v(i * s, (j + 1) * s), f = v((i + 1) * s, (j + 1) * s);
      if (enCasco(a) && enCasco(b) && enCasco(e) && enCasco(f)) continue;
      m.tri(a, b, e, colorCampo(a, b, e), ARRIBA);
      m.tri(b, f, e, colorCampo(b, f, e), ARRIBA);
    }
  }
  return m;
}
