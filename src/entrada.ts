import { useSyncExternalStore } from 'react';
import { PUEBLO } from './pueblo';

export const URL_ = new URLSearchParams(location.search);

/**
 * Móvil o tableta. No basta con preguntar por «hover: none»: muchos Android (los Samsung, entre otros) dicen que
 * sí tienen puntero fino. Se mira también el sistema, y el iPad, que se presenta como un Mac con pantalla táctil.
 */
function esTactil() {
  const n = navigator as Navigator & { userAgentData?: { mobile?: boolean } }, ua = n.userAgent || '';
  const cumple = (q: string) => typeof matchMedia === 'function' && matchMedia(q).matches;
  return cumple('(hover: none) and (pointer: coarse)') || !!n.userAgentData?.mobile
    || /Android|iPhone|iPad|iPod|Mobile|Silk|HarmonyOS/i.test(ua)
    || (/Macintosh/.test(ua) && n.maxTouchPoints > 1)
    || (n.maxTouchPoints > 0 && cumple('(pointer: coarse)') && !cumple('(any-pointer: fine)'));
}
export const TACTIL = esTactil();

export type Lugar = { nombre: string; que: string; x: number; z: number; yaw: number; pitch: number };
export const LUGARES: Lugar[] = PUEBLO.lugares;
export function irA(l: Lugar) {
  entrada.ir = l;
  if (entrada.aereo) alternarAereo();
  setUi({ mapa: false, menu: false });
}

export const entrada = {
  yaw: 0, pitch: 0,
  teclas: new Set<string>(),
  joyX: 0, joyY: 0,
  aereo: false,
  rapido: false,
  /** Momento del último giro o paso: las cargas pesadas esperan a que la persona esté quieta. */
  movido: 0,
  /** Nivel de detalle que aguanta el aparato: 1 completo; baja si no llega a una imagen fluida. */
  nivel: 1,
  x: 0, z: 0,
  /** Sitio al que saltar en el próximo fotograma. */
  ir: null as Lugar | null,
};

/** Preferencias que se recuerdan entre visitas (si el navegador lo permite). */
function guardado(k: string) { try { return localStorage.getItem(PUEBLO.clave + '-' + k) === '1'; } catch { return false; } }
export function invertirGiro() {
  const v = !ui.invertido;
  try { localStorage.setItem(PUEBLO.clave + '-invertido', v ? '1' : '0'); } catch { /* sin almacenamiento */ }
  setUi({ invertido: v });
}

type Ui = { dentro: boolean; lugar: string; cargado: boolean; error: string | null; aereo: boolean; mapa: boolean; rapido: boolean; raton: boolean; menu: boolean; ayuda: boolean; invertido: boolean; tactil: boolean };
let ui: Ui = { dentro: URL_.has('go'), lugar: '', cargado: false, error: null, aereo: false, mapa: false, rapido: false, raton: false, menu: false, ayuda: false, invertido: guardado('invertido'), tactil: TACTIL };
const oyentes = new Set<() => void>();
export const getUi = () => ui;
export function setUi(p: Partial<Ui>) {
  const n = { ...ui, ...p };
  if ((Object.keys(p) as (keyof Ui)[]).every((k) => n[k] === ui[k])) return;
  ui = n;
  oyentes.forEach((f) => f());
}
export function useUi<T>(sel: (u: Ui) => T): T {
  return useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, () => sel(ui));
}

// Red de seguridad: si un dedo toca la pantalla, salen los mandos aunque el aparato se haya presentado como ordenador.
// En un portátil con pantalla táctil, al volver al ratón vuelven los de escritorio.
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') { if (!ui.tactil) { setUi({ tactil: true }); document.exitPointerLock?.(); } }
  else if (e.pointerType === 'mouse' && !TACTIL && ui.tactil) setUi({ tactil: false });
}, true);
addEventListener('touchstart', () => { if (!ui.tactil) setUi({ tactil: true }); }, { capture: true, passive: true });

const MOVIMIENTO = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);
addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement | null;
  if (t?.tagName === 'TEXTAREA' || t?.tagName === 'INPUT') return;
  if (MOVIMIENTO.has(e.code)) { entrada.teclas.add(e.code); e.preventDefault(); }
  if (e.code === 'KeyV' && !e.repeat) alternarAereo();
  if (e.code === 'KeyM' && !e.repeat) { const si = !ui.mapa; setUi({ mapa: si, menu: false }); if (si) document.exitPointerLock?.(); else capturarRaton(); }
  if (e.code === 'KeyR' && !e.repeat) alternarRapido();
  if (e.code === 'KeyL' && !e.repeat && ui.dentro) abrirMenu(!ui.menu);
  if (e.code === 'KeyH' && !e.repeat) abrirAyuda(!ui.ayuda);
  if (e.code === 'Escape') setUi({ menu: false, mapa: false, ayuda: false });
});
export function capturarRaton() {
  if (ui.tactil || document.pointerLockElement) return;
  const c = document.querySelector('canvas');
  try {
    const r = c?.requestPointerLock() as Promise<void> | undefined;
    r?.catch?.(() => {});
  } catch { }
}
export const ventanaAbierta = () => ui.menu || ui.mapa || ui.ayuda;
export function abrirAyuda(si: boolean) {
  setUi({ ayuda: si, menu: false, mapa: false });
  if (si) document.exitPointerLock?.(); else if (ui.dentro) capturarRaton();
}
/** Abre o cierra el panel de lugares; al abrirlo se suelta el ratón para poder pulsar. */
export function abrirMenu(si: boolean) {
  setUi({ menu: si, mapa: false });
  if (si) document.exitPointerLock?.(); else capturarRaton();
}

export function alternarRapido() {
  entrada.rapido = !entrada.rapido;
  setUi({ rapido: entrada.rapido });
}
export function alternarAereo() {
  entrada.aereo = !entrada.aereo;
  if (entrada.aereo) entrada.pitch = Math.min(entrada.pitch, -0.55);
  else entrada.pitch = Math.max(entrada.pitch, -0.2);
  setUi({ aereo: entrada.aereo });
}
addEventListener('keyup', (e) => entrada.teclas.delete(e.code));
addEventListener('blur', () => entrada.teclas.clear());

export const SENS_RATON = 0.0022, SENS_DEDO = 0.0055;
export function girar(dx: number, dy: number, sens: number) {
  entrada.movido = performance.now();
  entrada.yaw -= dx * sens;
  entrada.pitch = Math.max(-1.35, Math.min(1.35, entrada.pitch - dy * sens));
}
/** Con el dedo se arrastra la escena, como en Street View: si el dedo va a la derecha, la vista gira a la izquierda. */
export function arrastrar(dx: number, dy: number) {
  const k = ui.invertido ? 1 : -1;
  girar(dx * k, dy * k, SENS_DEDO);
}
