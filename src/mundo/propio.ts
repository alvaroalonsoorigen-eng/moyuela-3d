/** Cotas y piezas hechas a mano de Moyuela, vistas en Street View (enero de 2025). */
import type { Datos } from '../datos';
import type { Malla } from './malla';
import type { Segmento } from './edificios';
import { detalles } from './detalles';
import { mallaViario } from './viario';
import { mallaCalle } from './calle';
import { enCalle } from './rio';
import { parcelas26 } from './parcelas26';
import { alero } from './edificios';
import { prisma } from './piezas';
import { MAT, matiz } from './malla';
import JUNTAS from './rendijas.json';

/** Suelos elevados propios del pueblo: se registran antes que nada. */
export function suelosPropios(_d: Datos) {}

let pendiente: (() => void) | null = null;
/** Cables, farolas, placas y contenedores: se dibujan detrás de las fachadas, para conocer sus huecos. Lo llama mallaMobiliario. */
export function remataCalle() { pendiente?.(); pendiente = null; }

/** Tapa las juntas de unos centímetros que deja el Catastro entre casas pegadas (versiones/utilidades/rendijas.py). */
function rendijas(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) {
  const casa = new Map(d.edificios.map((e) => [e.id, e]));
  m.con(MAT.enfoscado, () => { for (const j of JUNTAS) {
    const [e, f] = j.ids.map((i) => casa.get(i)); if (!e || !f) continue;
    const [ax, az] = j.a, [bx, bz] = j.b, L = Math.hypot(bx - ax, bz - az), alto = Math.min(e.h1 + alero(e), f.h1 + alero(f)) - 0.08, g = Math.min(suelo(ax, az), suelo(bx, bz));
    if (alto < g + 0.5) continue;
    prisma(m, (ax + bx) / 2, (az + bz) / 2, (bx - ax) / L, (bz - az) / L, L + 0.08, 0.14, g - 0.4, alto, matiz(e.fachada?.c ?? e.color ?? '#b9a58c', 0.3, 0.06).multiplyScalar(0.72));
    if (L > 0.2) segs.push([ax, az, bx, bz]);
  } });
}

export function mallaPropia(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) { const K = detalles(suelo, m, segs, (x, z) => enCalle(d, x, z, 0.2)); mallaViario(d, suelo, m, segs, K); parcelas26(suelo, m); rendijas(d, suelo, m, segs); pendiente = () => mallaCalle(d, suelo, m, segs, K); }
