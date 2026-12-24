/** Cota de lo que se pisa de verdad: el terreno o, si lo hay encima, el firme, la acera o la franja pavimentada.
 *  Las puertas arrancan de aquí, para que la acera no les tape el pie. */
import type { Malla } from './malla';

type Suelo = (x: number, z: number) => number;
export function pisable(mallas: Malla[], suelo: Suelo, tope = 0.45): Suelo {
  const C = 2, R = new Map<string, number[][]>();
  for (const m of mallas) {
    const p = m.posiciones();
    for (let o = 0; o < p.length; o += 9) {
      const t = Array.from(p.subarray(o, o + 9)), ux = t[3] - t[0], uy = t[4] - t[1], uz = t[5] - t[2], vx = t[6] - t[0], vy = t[7] - t[1], vz = t[8] - t[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 0.02 || Math.abs(ny) / l < 0.8) continue;
      const xs = [t[0], t[3], t[6]], zs = [t[2], t[5], t[8]];
      for (let i = Math.floor(Math.min(...xs) / C); i <= Math.floor(Math.max(...xs) / C); i++) for (let j = Math.floor(Math.min(...zs) / C); j <= Math.floor(Math.max(...zs) / C); j++) { const k = i + ',' + j; (R.get(k) ?? R.set(k, []).get(k)!).push(t); }
    }
  }
  return (x, z) => {
    const g = suelo(x, z); let y = g;
    for (const [ax, ay, az, bx, by, bz, cx, cy, cz] of R.get(Math.floor(x / C) + ',' + Math.floor(z / C)) ?? []) {
      const q = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(q) < 1e-9) continue;
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / q, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / q; if (u < 0 || v < 0 || u + v > 1) continue;
      const h = ay * u + by * v + cy * (1 - u - v); if (h > y && h < g + tope) y = h;
    }
    return y;
  };
}
