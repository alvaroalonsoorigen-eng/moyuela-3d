import type { Lugar } from './entrada';

type Acera = { ancho: number; alto: number; color: string; mat: 'hormigon' | 'adoquin' | 'baldosa'; firme: number };
type Firme = { color: string; mat: 'asfalto' | 'hormigon' | 'adoquin' | 'tierra'; sobre: number };
/** Todo lo que cambia de un pueblo a otro. El resto del motor es común. */
export const PUEBLO: {
  nombre: string; clave: string; sub: string; escudo: string; creditoEscudo: string; saltos: string;
  inicio: { x: number; z: number; yaw: number; pitch: number } | null; lugares: Lugar[];
  /** Calles o puntos que se cargan en 2K al acercarse. */
  fino: { calles: RegExp; puntos: [number, number][] };
  firmes: [RegExp, Firme][]; aceras: [RegExp, Acera][];
  /** Zonas donde la calle llega lisa a la pared aunque el resto lleve acera. */
  sinAcera?: (x: number, z: number) => boolean;
  /** Página de texto con lo que se puede visitar. */
  guia?: string;
} = {
  nombre: 'Moyuela', clave: 'moyuela', sub: 'Campo de Belchite, Zaragoza', escudo: 'Escudo de Moyuela', creditoEscudo: 'Escudo de Moyuela: Anenja, Wikimedia Commons, CC BY-SA 3.0.',
  guia: './que-ver-en-moyuela/',
  saltos: 'la iglesia, el Ayuntamiento, San Clemente, el castillo y otras calles',
  inicio: { x: 106.9, z: 29.9, yaw: 25, pitch: 20 },
  lugares: [
    { nombre: 'Iglesia de Nuestra Señora de la Piedad', que: 'Portada y torre mudéjar', x: 106.9, z: 29.9, yaw: 25, pitch: 20 },
    { nombre: 'Ayuntamiento', que: 'Calle del Ferial', x: 164.3, z: 57.4, yaw: 180, pitch: 15 },
    { nombre: 'Ermita de San Clemente', que: 'Portada, ábsides y cimborrio', x: -174, z: -146, yaw: 42, pitch: 17 },
    { nombre: 'Santa María de Allende', que: 'Pórtico y espadaña', x: -198, z: -78, yaw: 22, pitch: 6 },
    { nombre: 'San Jorge y el castillo', que: 'En lo alto del pueblo', x: 4.5, z: 160, yaw: 154, pitch: 7 },
    { nombre: 'Calle Capitán Godoy', que: 'La calle ancha', x: 6, z: 19, yaw: 230, pitch: 1 },
    { nombre: 'Fuente y abrevadero', que: 'Calle Capitán Godoy', x: 44, z: 50, yaw: 138, pitch: 3 },
    { nombre: 'Piscinas y pista cubierta', que: 'Junto al río Moyuela', x: -48, z: -84, yaw: -20, pitch: 3 },
    { nombre: 'El Gallo', que: 'Mirador de Santa Bárbara', x: 92, z: -100, yaw: -42, pitch: 20 },
    { nombre: 'Cementerio', que: 'Puerta, nichos y cipreses', x: 60.2, z: 561.5, yaw: 212, pitch: 2 },
  ],
  fino: { calles: /Capit[aá]n Godoy|^Barrio Verde$/, puntos: [[110, 20], [92, 20], [162, 58], [-185, -155], [-203, -200], [-200, -82], [-8, 176], [5, 25], [38, 54], [103, -110]] },
  firmes: [[/Capit[aá]n Godoy/, { color: '#867e74', mat: 'hormigon', sobre: 0.13 }], [/Ferial|Moneva|Apaolaza|Barrio Verde|Cementerio|Costeras|Malta|Rector|San Clemente/, { color: '#8f8579', mat: 'hormigon', sobre: 0.13 }]],
  // Aceras estrechas con bordillo bajo vistas en Street View (enero de 2025).
  aceras: [[/^Barrio Verde$/, { ancho: 0.5, alto: 0.09, color: '#b3a99c', mat: 'hormigon', firme: 0.13 }], [/^(Calle del Ferial|Calle Apaolaza|Calle Moneva)$/, { ancho: 0.7, alto: 0.09, color: '#b3a99c', mat: 'hormigon', firme: 0.13 }], [/Bajo Malta/, { ancho: 1.2, alto: 0.08, color: '#b8ad9f', mat: 'hormigon', firme: 0.13 }]],
  sinAcera: (x) => x > 183,
};
