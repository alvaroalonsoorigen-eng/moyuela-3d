/** Cotas y piezas hechas a mano de Moyuela, vistas en Street View (enero de 2025). */
import type { Datos } from '../datos';
import type { Malla } from './malla';
import type { Segmento } from './edificios';
import { detalles } from './detalles';

/** Suelos elevados propios del pueblo: se registran antes que nada. */
export function suelosPropios(_d: Datos) {}

export function mallaPropia(_d: Datos, suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) { detalles(suelo, m, segs); }
