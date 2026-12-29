import { useEffect, useMemo, useRef } from 'react';
import type { Datos } from '../datos';
import { abrirAyuda, abrirMenu, alternarAereo, alternarRapido, mirarSinPulsar, entrada, setUi, soltarRaton, useUi } from '../entrada';
import { colocar, encuadre, pintarRotulos, type Rotulo } from './rotulos';

const ZONAS: Record<string, string> = {
  verde: '#9bb36e', bosque: '#7d9460', piscina: '#6cc3e3', deporte: '#c9c2b0', plaza: '#e3d6b8',
  aparcamiento: '#c8c1b4', cementerio: '#bfb39c', cultivo: '#e2d2a4',
};

function dibujarPlano(d: Datos) {
  const c = d.casco, W = (c.nx - 1) * c.paso, H = (c.nz - 1) * c.paso;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d')!;
  const X = (x: number) => x - c.x0, Z = (z: number) => z - c.z0;
  const poli = (p: number[]) => { g.beginPath(); for (let k = 0; k < p.length; k += 2) g[k ? 'lineTo' : 'moveTo'](X(p[k]), Z(p[k + 1])); g.closePath(); };
  g.fillStyle = '#efe4cc'; g.fillRect(0, 0, W, H);
  for (const z of d.zonas) { const col = ZONAS[z.tipo]; if (!col) continue; g.fillStyle = col; poli(z.p); g.fill(); }
  g.fillStyle = '#86a35a';
  for (const [x, z, r] of d.arboles ?? []) { g.beginPath(); g.arc(X(x), Z(z), r * 0.8, 0, 7); g.fill(); }
  g.strokeStyle = '#9fc3d8'; g.lineWidth = 2;
  for (const cau of d.cauces) { g.beginPath(); for (let k = 0; k < cau.p.length; k += 3) g[k ? 'lineTo' : 'moveTo'](X(cau.p[k]), Z(cau.p[k + 2])); g.stroke(); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const cl of d.calles) {
    g.strokeStyle = cl.tipo === 'track' || cl.tipo === 'path' || cl.tipo === 'footway' ? '#d8c8a6' : '#ffffff';
    g.lineWidth = cl.ancho;
    g.beginPath(); for (let k = 0; k < cl.p.length; k += 3) g[k ? 'lineTo' : 'moveTo'](X(cl.p[k]), Z(cl.p[k + 2])); g.stroke();
  }
  for (const e of d.edificios) {
    g.fillStyle = e.uso === 'industrial' || e.uso === 'agricola' ? '#b9ad99' : '#c79a7a';
    poli(e.p); g.fill();
  }
  return cv;
}

export function Mapa({ datos }: { datos: Datos }) {
  const tactil = useUi((u) => u.tactil);
  const grande = useUi((u) => u.mapa), dentro = useUi((u) => u.dentro), aereo = useUi((u) => u.aereo), rapido = useUi((u) => u.rapido);
  const plano = useMemo(() => dibujarPlano(datos), [datos]);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let f = 0;
    const c = datos.casco, yo: [number, number] = [entrada.x, entrada.z];
    const pois = datos.pois.filter((p) => p.tipo !== 'place=village' && p.tipo !== 'tourism=attraction');
    let clave = '', rotulos: Rotulo[] = [], visto = '';
    const pintar = () => {
      f = requestAnimationFrame(pintar);
      const cv = ref.current;
      if (!cv) return;
      const g = cv.getContext('2d')!, dpr = devicePixelRatio || 1;
      const w = cv.clientWidth, h = cv.clientHeight;
      // Sin movimiento no se repinta, y el lienzo solo se rehace si cambia de tamaño de verdad.
      const W = Math.round(w * dpr), H = Math.round(h * dpr), v = `${W},${H},${entrada.x.toFixed(1)},${entrada.z.toFixed(1)},${entrada.yaw.toFixed(2)}`;
      if (v === visto && cv.width === W) return;
      visto = v;
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const px = entrada.x - c.x0, pz = entrada.z - c.z0;
      let esc: number, ox: number, oz: number, fuera = new Set<{ x: number; z: number }>();
      if (grande) {
        const e = encuadre(pois, yo, w, h);
        esc = e.esc; fuera = e.fuera; ox = w / 2 - (e.cx - c.x0) * esc; oz = h / 2 - (e.cz - c.z0) * esc;
      } else {
        esc = w / 220;
        ox = w / 2 - px * esc; oz = h / 2 - pz * esc;
      }
      g.imageSmoothingEnabled = true;
      g.drawImage(plano, ox, oz, plano.width * esc, plano.height * esc);
      if (grande) {
        g.font = '600 12.5px system-ui, sans-serif';
        const en = (x: number, z: number): [number, number] => {
          const a = ox + (x - c.x0) * esc, b = oz + (z - c.z0) * esc;
          for (const p of fuera) if (p.x === x && p.z === z) return [Math.max(24, Math.min(w - 24, a)), Math.max(24, Math.min(h - 24, b))];
          return [a, b];
        }, k = `${w},${h}`;
        if (k !== clave) { clave = k; rotulos = colocar(pois, en, (t) => g.measureText(t).width, w, h, [[w - 170, 0, w, 54], [0, h - 26, 170, h], [ox + px * esc - 10, oz + pz * esc - 11, ox + px * esc + 10, oz + pz * esc + 11]]); }
        g.fillStyle = '#2e261d';
        for (const p of pois) { 
          const [x, y] = en(p.x, p.z); g.beginPath();
          if (fuera.has(p)) { const a = Math.atan2(oz + (p.z - c.z0) * esc - y, ox + (p.x - c.x0) * esc - x), q = (r: number, t: number) => [x + r * Math.cos(a + t), y + r * Math.sin(a + t)] as const; g.moveTo(...q(9, 0)); g.lineTo(...q(8, 2.5)); g.lineTo(...q(8, -2.5)); g.closePath(); }
          else g.arc(x, y, 3.5, 0, 7);
          g.fill();
        }
        pintarRotulos(g, rotulos);
      }
      const x = ox + px * esc, y = oz + pz * esc;
      g.save(); g.translate(x, y); g.rotate(-entrada.yaw);
      g.fillStyle = '#d2452f'; g.strokeStyle = '#fff'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, -9); g.lineTo(6.5, 7); g.lineTo(0, 3.5); g.lineTo(-6.5, 7); g.closePath(); g.fill(); g.stroke();
      g.restore();
    };
    pintar();
    return () => cancelAnimationFrame(f);
  }, [datos, plano, grande]);
  if (!dentro) return null;
  const parar = (e: React.PointerEvent) => e.stopPropagation();
  return (
    <>
      <div className={grande ? 'mapa grande' : 'mapa'} role="button" tabIndex={0} aria-label={grande ? 'Cerrar el mapa' : 'Abrir el mapa'} onPointerDown={parar}
        onClick={() => { setUi({ mapa: !grande, menu: false }); if (!grande) soltarRaton(); }}>
        <canvas ref={ref} />
        {!grande && <span className="norte">N</span>}
        {grande && <span className="cerrar">{tactil ? 'Toca para cerrar' : 'M o clic para cerrar'}</span>}
      </div>
      <nav className="mandos" aria-label="Opciones del paseo" onPointerDown={parar}>
        <button onClick={() => abrirMenu(true)}>Lugares{tactil ? '' : <kbd>L</kbd>}</button>
        <button aria-pressed={aereo} onClick={alternarAereo}>{aereo ? 'Bajar' : 'Vista aérea'}{tactil ? '' : <kbd>V</kbd>}</button>
        <button aria-pressed={rapido} onClick={alternarRapido}>{rapido ? 'Andar' : 'Ir rápido'}{tactil ? '' : <kbd>R</kbd>}</button>
        {!tactil && <button onClick={(e) => { e.currentTarget.blur(); mirarSinPulsar(); }}>Mirar sin pulsar<kbd>Q</kbd></button>}
        <button onClick={() => abrirAyuda(true)}>Cómo jugar{tactil ? '' : <kbd>H</kbd>}</button>
      </nav>
    </>
  );
}
