// Lámina de agua de los ríos sobre el trazado de OpenStreetMap. La anchura es orientativa.
import { alturaTerreno, azar, type Datos } from '../datos';
import { Malla, MAT, matiz, type V3 } from './malla';

/** Dentro de una calle (con su arcén): ahí no se dibujan ni la grava ni el agua, que en la realidad van por debajo. */
export function enCalle(d: Datos, x: number, z: number, margen = 0.6) {
  for (const c of d.calles) for (let k = 0; k + 3 < c.p.length; k += 3) {
    const ax = c.p[k], az = c.p[k + 2], ex = c.p[k + 3] - ax, ez = c.p[k + 5] - az; if (Math.abs(ax - x) > 200 && Math.abs(ax + ex - x) > 200) continue;
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(ax + ex * t - x, az + ez * t - z) < c.ancho / 2 + margen) return true;
  }
  return false;
}

export function mallaRio(d: Datos): Malla {
  const m = new Malla(), c = d.casco; m.mat = MAT.somera;
  const x1 = c.x0 + (c.nx - 1) * c.paso, z1 = c.z0 + (c.nz - 1) * c.paso;
  const dentroCasco = (x: number, z: number) => x > c.x0 + 1 && x < x1 - 1 && z > c.z0 + 1 && z < z1 - 1;
  for (const r of d.cauces) {
    if (r.tipo !== 'river') continue;
    // En el centro el Moyuela es un cauce ancho de grava con un hilo de agua (Street View, enero de 2025).
    const pts: [number, number][] = [];
    for (let k = 0; k + 3 < r.p.length; k += 3) {
      const [ax, az, bx, bz] = [r.p[k], r.p[k + 2], r.p[k + 3], r.p[k + 5]], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.6));
      for (let i = 0; i < n; i++) pts.push([ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n]);
    }
    const tira = (w: number, sobre: number, color: string[]) => {
      const filas = pts.map(([x, z], k): V3[] => {
        const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, s = w * (0.85 + 0.38 * Math.sin(k * 0.31) + 0.22 * Math.sin(k * 0.83 + 1.7));
        return [-1, -0.6, -0.25, 0.25, 0.6, 1].map((f): V3 => { const px = x + nx * s * f, pz = z + nz * s * f; return [px, alturaTerreno(d, px, pz) + sobre, pz]; });
      });
      for (let k = 0; k + 1 < filas.length; k++) {
        if (!dentroCasco(...pts[k]) || !dentroCasco(...pts[k + 1]) || enCalle(d, ...pts[k]) || enCalle(d, ...pts[k + 1])) continue;
        // Orilla de grava mojada, borde somero y centro algo más hondo.
        for (let f = 0; f < 5; f++) m.quad(filas[k][f], filas[k][f + 1], filas[k + 1][f + 1], filas[k + 1][f], matiz(color[Math.min(f, 4 - f)], azar(k * 5 + f), 0.05), [0, 1, 0]);
      }
    };
    tira(1.5, 0.17, ['#a89a88', '#87796a', '#5f5a50']);
  }
  return m;
}
