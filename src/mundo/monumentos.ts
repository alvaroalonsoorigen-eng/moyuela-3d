/** Edificios singulares de Moyuela: iglesia de la Piedad, San Clemente, Santa María de Allende, San Jorge, castillo y Ayuntamiento.
 *  Planta del Catastro, alturas láser del IGN y Street View (enero de 2025). Los detalles pequeños están estimados sobre la foto. */
import type { Malla } from './malla';
import type { Segmento } from './edificios';
import { mallaIglesia } from './iglesia';
import { mallaClemente } from './clemente';
import { mallaAllende } from './allende';
import { mallaAyuntamiento } from './ayuntamiento';
import { mallaFuente } from './fuente';
import { mallaLavadero } from './lavadero';
import { mallaGallo } from './gallo';
import { mallaJorge } from './sanjorge';
import { garajePiedad } from './plazapiedad';
import { mallaGodoyImpar } from './godoyimpares';
import { mallaGodoy } from './godoydetalle';
import { mallaGodoySur } from './godoysur';

/** Parcelas del Catastro que se sustituyen por el modelo hecho a mano. */
const SUSTITUIDAS = new Set<string>(['4553101XL7545D', '4552702XL7545B_part1', '4552702XL7545B_part2', '4552702XL7545B_part3', '4255102XL7545E_part2', '4254204XL7545C_part1', '001504400XL75E_part1', 'osm:way/908142562', '4353702XL7545C_part3', '4453301XL7545C_part1']);
export const esMonumento = (id: string) => SUSTITUIDAS.has(id.split('_')[0]) || SUSTITUIDAS.has(id);

/** Un archivo por monumento; las piezas comunes, en obra.ts y kit.ts. */
export function mallaMonumentos(m: Malla, d: Malla, suelo: (x: number, z: number) => number, fino?: Malla): Segmento[] {
  return [mallaIglesia, mallaClemente, mallaAllende, mallaJorge, mallaAyuntamiento, mallaFuente, mallaLavadero, mallaGallo, garajePiedad, mallaGodoySur, mallaGodoyImpar, mallaGodoy].flatMap((hace) => hace(m, fino ?? d, suelo));
}
