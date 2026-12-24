"""Une las lecturas de fachadas (Street View y fotos del Catastro), muros y mobiliario en los archivos que usa retocar.py.
Uso: python3 scripts/unir.py CARPETA_DE_FICHAS"""
import colorsys, json, glob, math, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
lee = lambda f: json.load(open(f))
d = lee(R + '/public/data/pueblo.json'); ids = {e['id'] for e in d['edificios']}; refs = {i.split('_')[0] for i in ids}
sv, muros, mob, fc, arbs = {}, [], [], {}, []
via = {'postes': [], 'cables': [], 'senales': []}
# Orden numérico; sv-7 (Street View, la imagen más reciente) va el último y manda, salvo si su ficha es dudosa o de lado y la zona (sv-21 a sv-29) la leyó de frente.
def dudosa(f): return any(f.get(k) for k in ('duda', 'dudosa', 'dudoso', 'lado')) or bool(re.search(r'de lado|dudos|oblicu|sesgad|de refil', str(f.get('n', '')) + ' ' + str(f.get('nota', '')), re.I))
num = lambda f: int(re.search(r'sv-(\d+)', os.path.basename(f))[1])
zona, cort, fund = {}, set(), {}
MANDA7 = ('4453504', '4453506', '4453507', '4453508', '4652103')  # sv-7 completa: manda siempre
QUEDA = ('4552516', '4652102XL7545B_part3', '4652404', '4552808', '4552809', '4453602XL7545C_part2')  # se queda la ficha anterior
def altas(k, f):
    """Street View no enseñó las plantas altas: se conservan las de la ficha anterior si es la misma pared."""
    v = sv.get(k) or {}; ig = lambda a, b: a and b and (max(abs(p - q) for p, q in zip(a, b)) < .6 or max(abs(p - q) for p, q in zip(a, [*b[2:], *b[:2]])) < .6)
    v = next((q for q in [v, *(v.get('otras') or [])] if ig(q.get('frente'), f.get('frente'))), None)
    if not v or not f.get('h'): return
    a, b = f['h'].split('/'), (v.get('h') or '').split('/')
    if len(b) > len(a): f['h'] = '/'.join(a + b[len(a):])
for f in sorted(glob.glob(R + '/data/raw/sv-*.json'), key=lambda f: (num(f) == 7, num(f))):
    j = lee(f); fs = j.get('fachadas', {})
    for m in j.get('muros', []): m['p'] = [v for q in m['p'] for v in (q if isinstance(q, list) else [q])]; m['_n'] = num(f)
    if 21 <= num(f) <= 39: zona.update({k: v for k, v in fs.items() if isinstance(v, dict) and not dudosa(v)})
    if num(f) == 7:
        fuera = [k for k, v in fs.items() if k.startswith(QUEDA) or (k in zona and dudosa(v) and not k.startswith(MANDA7))]; fs = {k: v for k, v in fs.items() if k not in fuera}
        if fuera: print('sv-7 no manda en:', *fuera)
    if num(f) == 7: [altas(k, v) for k, v in fs.items() if not k.startswith(MANDA7)]
    cort |= {k[:7] for k, v in fs.items() if isinstance(v, dict) and (v.get('kc') or 'cortina' in (v.get('n') or '').lower())}
    fund.update(fs.pop('fundir', {})); fund.update(j.get('fundir', {}))
    sv.update(fs); muros += [m for m in j.get('muros', []) if m['p'] != [-105.5, -123, -98, -117]]; mob += j.get('mobiliario', []); arbs += j.get('arboles', [])
    for k in via: via[k] += j.get(k, [])
if fund: sv['fundir'] = fund
if isinstance(sv.get('4454805XL7545C_part3'), dict): sv['4454805XL7545C_part3'].setdefault('otras', [{'frente': [45.5, -81.4, 48.2, -82.2], 'h': 'P@1.1:1.0/V@1.1:0.8/v@1.1:0.5'}])
# Ferial 16: los huecos leídos son de los muros de delante, no del edificio.
if isinstance(sv.get('4552512XL7545D_part2'), dict): sv['4552512XL7545D_part2'].update(h='_', otras=[])
for k in sv:
    if k.startswith('4453507') and sv[k].get('e') == 'mal': sv[k]['e'] = ''
def encaja(f):
    """Las fachadas vistas de lado se leen más anchas o más estrechas: los huecos que se salen del frente del Catastro se encogen en proporción."""
    if not f.get('frente') or '@' not in f.get('h', ''): return
    a, b, c, e = f['frente']; L = math.dist((a, b), (c, e)); q = [(float(s), float(w)) for s, w in re.findall(r'@([\d.]+):([\d.]+)', f['h'])]
    if max(s + w / 2 for s, w in q) <= L - .1 and min(s - w / 2 for s, w in q) >= .1: return
    k = min(1, (L - .2) / (max(s + w / 2 for s, w in q) - min(0, min(s - w / 2 for s, w in q))))
    def cabe(m): w = min(float(m[2]) * k, L - .3); return '@%.2f:%.2f' % (max(w / 2 + .12, min(L - w / 2 - .12, float(m[1]) * k)), w)
    f['h'] = re.sub(r'@([\d.]+):([\d.]+)', cabe, f['h'])
for k in [k for n in (5, 7, *range(21, 40)) if os.path.exists(R + f'/data/raw/sv-{n}.json') for k in lee(R + f'/data/raw/sv-{n}.json').get('fachadas', {})]:
    if not isinstance(sv.get(k), dict): continue
    for g in [sv[k], *sv[k].get('otras', [])]: encaja(g)
# La misma tapia leída dos veces: vale la lectura más reciente (sv-7) o, si no, la de la zona.
def dMuro(x, z, m): return min(math.dist((x, z), (a + t * (c - a), b + t * (e - b))) for a, b, c, e in zip(m['p'][::2], m['p'][1::2], m['p'][2::2], m['p'][3::2]) for t in [max(0, min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2 or 1)))])
def muestra(m): return [(a + (c - a) * k / 6, b + (e - b) * k / 6) for a, b, c, e in zip(m['p'][::2], m['p'][1::2], m['p'][2::2], m['p'][3::2]) for k in range(7)]
rango = lambda m: 99 if m['_n'] == 7 else m['_n']
rep = [m for m in muros if any(rango(o) > rango(m) and o['_n'] in (7, *range(21, 40)) and sum(dMuro(x, z, o) < 2.5 for x, z in muestra(m)) > .7 * len(muestra(m)) for o in muros)]
for m in rep: print('tapia repetida, manda la nueva:', m['p'][:4], m.get('n', ''))
muros = [m for m in muros if m not in rep]
for m in muros: m.pop('_n')
# Horno Bajo: el extremo oeste de la tapia, en la línea que marca su sombra en la foto aérea.
for m in muros:
    if m['p'] == [74.9, -52.6, 82.2, -51.1]: m['p'] = [74.9, -53.5, 82.2, -51.1]
    if m.get('porton_en') == [81.2, -51.3]: m['porton_en'] = [81.2, -51.43]
# El cable de Toril llegaba al hueco del portón de la nave: se ata al paño que hay entre la puerta y el portón.
for c in via['cables']:
    if c['a'][0] == 160.8 and c['a'][2] == 230.6: c['a'] = [162.5, c['a'][1], 232.2]
# La tapia de la nave de Bajo Malta se leyó unos metros dentro del solar: la foto aérea la pone en el linde.
for m in muros:
    if m['p'] == [68.9, 241.3, 64.2, 259]: m['p'] = [65.6, 242.6, 60.2, 265.3]
    if m['p'][:4] == [-40.3, -50, -36, -40.9]: m['p'] = [-33.6, -61.6, -41.4, -50.9, -41.9, -46.7, -37.7, -41.1, -34.1, -38.2, -30.8, -32.2]
    if 'portón verde' in m.get('n', ''): m['porton'] = 'verde'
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
    o = -1.8 if a[0] < -5 else -2.4 if a[0] < 40 else -3.2; nx, nz = (a[3] - a[1]) / l * o, -(a[2] - a[0]) / l * o; return (a[0] + nx, a[1] + nz, a[2] + nx, a[3] + nz, 9.2)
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
    if q['t'] == 'arbol' or 'banco de piedra' in q.get('n', '') or 'rejilla negra' in q.get('n', '') or 'fachada del Ayuntamiento' in q.get('n', '') or q['t'] == 'senal': continue  # van en detalles.ts, monumentos.ts, iglesia.ts y viario.ts
    if 'negra' in q.get('n', ''): q = dict(q, c='#26272a')
    if 'poste verde' in q.get('n', ''): q = dict(q, c='#3f6650')
    if any(v['t'] == q['t'] and math.dist((v['x'], v['z']), (q['x'], q['z'])) < 1.5 for v in vistos): continue
    vistos.append(q); c = calzada(q['x'], q['z'])
    if q['t'] != 'farola_pared' and c[0] > -.3:
        s = c[0] + .3
        if 'iglesia' in q.get('n', ''): s = 0
        if s > 4.8: print('fuera, en plena calzada:', q['t'], q['x'], q['z']); continue
        q = dict(q, x=round(q['x'] + c[1] * s, 2), z=round(q['z'] + c[2] * s, 2))
    if q['t'] == 'panel': q = dict(q, c='cuevas' if 'LAS CUEVAS DE' in q['n'] else 'camino' if 'CAMINO' in q['n'] else 'planos')
    out.append({k: v for k, v in q.items() if k != 'n'})
# Las fotos a pleno sol exageran el color de los revocos: se rebaja la saturación que pasa de lo normal.
def calma(c, tope, giro=0):
    if not (isinstance(c, str) and len(c) == 7): return c
    h, s, v = colorsys.rgb_to_hsv(*(int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)))
    return '#%02x%02x%02x' % tuple(round(q * 255) for q in colorsys.hsv_to_rgb((h - giro * max(0, min(1, (h * 360 - 20) / 15))) % 1 if h < .5 else h, tope + (s - tope) * .3 if s > tope else s, v))
# Zócalo: si la lectura da su color o su altura, se dibuja (edificios.ts lo pide con z).
for f in [*sv.values(), *fc.values()]:
    if isinstance(f, dict) and (f.get('zc') or f.get('zh')): f.setdefault('z', 1)
    if isinstance(f, dict) and f.get('rc') == 'ladrillo': f['rc'] = '#a5664a'
# Puerta 3 es la de cortina de calle; sin color de cortina ni nota que la cite es una hoja lisa moderna (4).
for k, f in [*sv.items(), *fc.items()]:
    if isinstance(f, dict) and f.get('pt') == 3 and k[:7] not in cort: f['pt'] = 4
for f in [*sv.values(), *fc.values()]:
    for k, m in (('c', f.get('m')), ('c2', f.get('m2') or f.get('m'))):
        if f.get(k): f[k] = calma(f[k], .25 if m == 'l' else .28, .025 if m == 'l' else 0)
# Farolas de pie que caen sobre una tapia: se sacan a la acera, hacia la calle.
def aTapia(x, z):
    return min((math.dist((x, z), (a + t * (c - a), b + t * (e - b))) for m in muros for a, b, c, e in zip(m['p'][::2], m['p'][1::2], m['p'][2::2], m['p'][3::2]) for t in [max(0, min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2 or 1)))]), default=9)
for q in out:
    if q['t'] == 'farola_pie' and aTapia(q['x'], q['z']) < .45:
        c = calzada(q['x'], q['z']); q['x'], q['z'] = round(q['x'] - c[1] * .6, 2), round(q['z'] - c[2] * .6, 2)
# Fuera los cables dudosos y los postes de 2008 (P13 y P14) que la foto aérea actual no confirma.
via['cables'] = [{'de': c['de'], 'a': c['a'], **({'dos': 1} if re.search(r'\bdos (hilos|cables|conductores)', c.get('n', '')) else {})} for c in via['cables'] if not c.get('dudoso')]
via['postes'] = [p for p in via['postes'] if '2008' not in p.get('n', '')]
def enPol(x, z, r):
    s = False
    for (a, b), (c, e) in zip(r, r[1:] + r[:1]):
        if (b > z) != (e > z) and x < (c - a) * (z - b) / (e - b) + a: s = not s
    return s
def dPol(x, z, r): return min(math.dist((x, z), (a + t * (c - a), b + t * (e - b))) for (a, b), (c, e) in zip(r, r[1:] + r[:1]) for t in [max(0, min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2 or 1)))])
CASAS = [list(zip(e['p'][::2], e['p'][1::2])) for e in d['edificios']]
def libre(x, z, sep=.25, casa=.2):
    """Sitio libre más cercano: fuera de la calzada, de las casas y de las tapias (error de lectura de 1 a 2 m)."""
    cs = [r for r in CASAS if abs(r[0][0] - x) < 60 and abs(r[0][1] - z) < 60]
    for R_ in range(0, 50):
        for k in range(1 if not R_ else 24):
            u, v = x + math.cos(k * math.pi / 12) * R_ * .1, z + math.sin(k * math.pi / 12) * R_ * .1
            if calzada(u, v)[0] < -sep and aTapia(u, v) > .3 and not any(enPol(u, v, r) or dPol(u, v, r) < casa for r in cs): return round(u, 2), round(v, 2)
    if casa > .1: return libre(x, z, .05, .1)
    print('sin sitio libre:', x, z); return x, z
JUNTO = {'P11': (38.95, -61.3)}  # arrimado a la esquina de la casa, donde la foto aérea deja libre el cruce
for p in via['postes']:
    n = p.pop('n', ''); p['ox'], p['oz'] = p['x'], p['z']; p['x'], p['z'] = JUNTO.get(p['id']) or libre(p['x'], p['z'])
    if 'farola de brazo' in n: p['brazo'] = 'farola'
    elif 'brazo metálico' in n: p['brazo'] = 'brazo'
    print('poste', p['id'], 'movido', round(math.dist((p['x'], p['z']), (p['ox'], p['oz'])), 2), 'm')
via['senales'].append({'x': 75.7, 'z': 184.4, 'tipo': 'R-205', 'soporte': 'poste metálico', 'texto': '2,1', 'panel': 'ATENCIÓN'})  # leído en las fotos del Catastro de 4451607 y 4451610
for s in via['senales']:
    if 'noroeste' in s.pop('n', ''): s['mira'] = [-1, -1]
    if 'poste' in s.get('soporte', ''): s['x'], s['z'] = libre(s['x'], s['z'])
    if s.get('soporte') == 'farola' and not any(q['t'] == 'farola_pie' and math.dist((q['x'], q['z']), (s['x'], s['z'])) < 4 for q in out): u, v = libre(s['x'], s['z']); out.append({'t': 'farola_pie', 'x': u, 'z': v})
# Lecturas con 1 o 2 m de error que caían en mal sitio: dos bancos dentro del abrevadero, una farola en la calzada y un farol sobre un balcón.
COLOCA = {('banco', 29.3, 49.1): (30.05, 48.23), ('banco', 24.7, 45.0): (25.4, 44.2), ('farola_pie', 50.9, 48.6): (51.85, 49.4), ('farola_pared', 31.5, 91.0): (32.23, 91.62)}
for q in out: q['x'], q['z'] = COLOCA.get((q['t'], q['x'], q['z']), (q['x'], q['z']))
# Los tres paneles van en fila delante del murete de contención, no dentro de él.
for q in out:
    if q['t'] == 'panel': q['z'] = {'cuevas': -67.4, 'planos': -65.55, 'camino': -63.7}[q['c']]; q['x'] = round(-40.6 - (q['z'] + 63.4) * -.0909 - .62, 2); q['r'] = 265
# El tendido de Las Liebres acaba junto al farol de la cochera: a un lado del portón, no encima.
for c in via['cables']:
    if c['a'] == [184, 3.9, 21.4]: c['a'] = [182.9, 3.9, 21.86]
P = R + '/scripts/pueblo.json'; pc = lee(P); pc['mobiliario'] = out; pc['arboles'] = arbs; pc['viario'] = via
E_ = lambda f, o: json.dump(o, open(f, 'w'), ensure_ascii=False, indent=1)
E_(P, pc); E_(R + '/scripts/street_view.json', sv); E_(R + '/scripts/muros.json', muros); E_(R + '/scripts/fotos_catastro.json', fc)
arb = [(q['x'], q['z'], q.get('n', '')) for q in mob if q['t'] == 'arbol']; json.dump(arb, open(R + '/data/raw/arboles-vistos.json', 'w'), ensure_ascii=False)
con = {k.split('_')[0] for k in sv} | set(fc)
print(f'{len(sv)} fachadas de Street View, {len(fc)} de fotos, {len(refs & con)} de {len(refs)} parcelas con ficha, {len(muros)} muros, {len(out)} piezas de calle')
