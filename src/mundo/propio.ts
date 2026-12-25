/** Cotas y piezas hechas a mano de Moyuela, vistas en Street View (enero de 2025). */
import type { Datos } from '../datos';
import type { Malla } from './malla';
import type { Segmento } from './edificios';
import { detalles } from './detalles';
import { mallaViario } from './viario';
import { mallaCalle } from './calle';
import { enCalle } from './rio';
import { parcelas26 } from './parcelas26';

/** Suelos elevados propios del pueblo: se registran antes que nada. */
export function suelosPropios(_d: Datos) {}

let pendiente: (() => void) | null = null;
/** Cables, farolas, placas y contenedores: se dibujan detrás de las fachadas, para conocer sus huecos. Lo llama mallaMobiliario. */
export function remataCalle() { pendiente?.(); pendiente = null; }

export function mallaPropia(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) { const K = detalles(suelo, m, segs, (x, z) => enCalle(d, x, z, 0.2)); mallaViario(d, suelo, m, segs, K); parcelas26(suelo, m); pendiente = () => mallaCalle(d, suelo, m, segs, K); }
