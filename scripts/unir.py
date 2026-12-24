"""Une las lecturas de fachadas (Street View y fotos del Catastro), muros y mobiliario en los archivos que usa retocar.py.
Uso: python3 scripts/unir.py CARPETA_DE_FICHAS"""
import colorsys, json, glob, math, os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
lee = lambda f: json.load(open(f))
d = lee(R + '/public/data/pueblo.json'); ids = {e['id'] for e in d['edificios']}; refs = {i.split('_')[0] for i in ids}
sv, muros, mob, fc = {}, [], [], {}
for f in sorted(glob.glob(R + '/data/raw/sv-*.json')):
    j = lee(f); sv.update(j.get('fachadas', {})); muros += j.get('muros', []); mob += j.get('mobiliario', [])
carpeta = sys.argv[1] if len(sys.argv) > 1 else R + '/data/raw/fichas'
for f in sorted(glob.glob(carpeta + '/f-*.json')): fc.update({k: v for k, v in lee(f).items() if not k.startswith('_')})
for k in [k for k in sv if k != 'fundir' and k not in ids and k not in refs and k[:7] not in {r[:7] for r in refs}]: print('ficha sin edificio', k); sv.pop(k)
# Frente visto pero sin huecos: pared ciega.
for f in sv.values():
    if f.get('frente'): f.setdefault('h', '_')
    if f.get('otras'): f['otras'] = [dict({'h': '_'}, **o) for o in f['otras']]
# Los árboles podados, la fuente y el muro de la plaza ya están modelados a medida.
muros = [m for m in muros if 'junto a la fuente' not in m.get('n', '')]
def corre(c, k):
    # En Capitán Godoy la calzada real mide 9 m y va desplazada hacia el sur respecto al eje del mapa.
    a = (c['p'][k], c['p'][k + 2], c['p'][k + 3], c['p'][k + 5]); l = math.dist(a[:2], a[2:]) or 1
    if 'Godoy' not in (c.get('nombre') or '') or a[0] > 95: return (*a, c['ancho'])
    nx, nz = (a[3] - a[1]) / l * -1.8, -(a[2] - a[0]) / l * -1.8; return (a[0] + nx, a[1] + nz, a[2] + nx, a[3] + nz, 9.2)
tramos = [corre(c, k) for c in d['calles'] if c['tipo'] not in ('track', 'path', 'footway') for k in range(0, len(c['p']) - 3, 3)]
def calzada(x, z):
    """Metros dentro de la calzada (positivo = la invade) y dirección para salir."""
    m = (-9, 0, 0)
    for a, b, c, e, an in tramos:
        l = (c - a) ** 2 + (e - b) ** 2 or 1; t = max(0, min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / l)); px, pz = a + t * (c - a), b + t * (e - b); q = math.dist((x, z), (px, pz)) or .01
        if an / 2 - q > m[0]: m = (an / 2 - q, (x - px) / q, (z - pz) / q)
    return m
out, vistos = [], []
for q in mob:
    if q['t'] == 'arbol' or 'banco de piedra' in q.get('n', ''): continue  # el banco de piedra va en detalles.ts
    if 'negra' in q.get('n', ''): q = dict(q, c='#26272a')
    if any(v['t'] == q['t'] and math.dist((v['x'], v['z']), (q['x'], q['z'])) < 1.5 for v in vistos): continue
    vistos.append(q); c = calzada(q['x'], q['z'])
    if q['t'] != 'farola_pared' and c[0] > -.3:
        s = c[0] + .3
        if 'iglesia' in q.get('n', ''): s = 0
        if s > 4.8: print('fuera, en plena calzada:', q['t'], q['x'], q['z']); continue
        q = dict(q, x=round(q['x'] + c[1] * s, 2), z=round(q['z'] + c[2] * s, 2))
    out.append({k: v for k, v in q.items() if k != 'n'})
# Las fotos a pleno sol exageran el color de los revocos: se rebaja la saturación que pasa de lo normal.
def calma(c, tope, giro=0):
    if not (isinstance(c, str) and len(c) == 7): return c
    h, s, v = colorsys.rgb_to_hsv(*(int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)))
    return '#%02x%02x%02x' % tuple(round(q * 255) for q in colorsys.hsv_to_rgb((h - giro * max(0, min(1, (h * 360 - 20) / 15))) % 1 if h < .5 else h, tope + (s - tope) * .3 if s > tope else s, v))
for f in [*sv.values(), *fc.values()]:
    for k, m in (('c', f.get('m')), ('c2', f.get('m2') or f.get('m'))):
        if f.get(k): f[k] = calma(f[k], .25 if m == 'l' else .28, .025 if m == 'l' else 0)
P = R + '/scripts/pueblo.json'; pc = lee(P); pc['mobiliario'] = out
E_ = lambda f, o: json.dump(o, open(f, 'w'), ensure_ascii=False, indent=1)
E_(P, pc); E_(R + '/scripts/street_view.json', sv); E_(R + '/scripts/muros.json', muros); E_(R + '/scripts/fotos_catastro.json', fc)
arb = [(q['x'], q['z'], q.get('n', '')) for q in mob if q['t'] == 'arbol']; json.dump(arb, open(R + '/data/raw/arboles-vistos.json', 'w'), ensure_ascii=False)
con = {k.split('_')[0] for k in sv} | set(fc)
print(f'{len(sv)} fachadas de Street View, {len(fc)} de fotos, {len(refs & con)} de {len(refs)} parcelas con ficha, {len(muros)} muros, {len(out)} piezas de calle')
