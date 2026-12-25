// Matas propias de Moyuela sobre el motor común: hortaliza de las hileras y macizo bajo. El resto lo decide `comunes`.
import { comunes, type Traductor } from './verde/Matas';

export const matasMoyuela: Traductor = (v, t, t2) =>
  v > 0.61 && v < 0.7 ? { forma: 'zarza', r: 0.26 + t * 0.12, h: (v - 0.6) * 10 * (0.8 + t2 * 0.4), seca: false }
    : v > 0.75 && v < 0.85 ? { forma: 'zarza', r: 0.42 + t * 0.2, h: 0.5 + t2 * 0.3, seca: false }
      : comunes(v, t, t2);
