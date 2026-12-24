"""Afina public/data/pueblo.json: fachada en la calle de su dirección oficial, número de portal, tejado paralelo a la calle
y las correcciones a mano de scripts/retoques.json. Se puede repetir las veces que haga falta."""
import json, math, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = R + '/public/data/pueblo.json'
d, t = json.load(open(P)), json.load(open(R + '/scripts/retoques.json'))
dirs = json.load(open(R + '/data/raw/direcciones.json'))
PC = json.load(open(R + '/scripts/pueblo.json'))
CLAVE = PC.get('calles', {})
# NOMBRES_CALLE: tildes que faltan en OpenStreetMap.
for c in d['calles']:
    if c.get('nombre'): c['nombre'] = c['nombre'].replace('Capitan', 'Capitán')
def ds(p, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]; l = dx * dx + dz * dz or 1
    k = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l))
    q = (a[0] + k * dx, a[1] + k * dz)
    return math.dist(p, q), q, (dx / math.sqrt(l), dz / math.sqrt(l))
def pts(p): return [(p[i], p[i + 1]) for i in range(0, len(p), 2)]
def dentro(x, z, r):
    s = False
    for i in range(len(r)):
        (xa, za), (xb, zb) = r[i], r[i - 1]
        if (za > z) != (zb > z) and x < (xb - xa) * (z - za) / (zb - za) + xa: s = not s
    return s
tramos = [((c['p'][k], c['p'][k + 2]), (c['p'][k + 3], c['p'][k + 5]), c['ancho'], c.get('nombre') or '') for c in d['calles'] if c['tipo'] not in ('track', 'path', 'footway') for k in range(0, len(c['p']) - 3, 3)]
def funde(a, b):
    """Une dos polígonos que comparten pared."""
    def con(r, otro):
        o = []
        for i, p in enumerate(r):
            q = r[(i + 1) % len(r)]; o.append(p)
            en = [v for v in otro if math.dist(v, p) > .05 and math.dist(v, q) > .05 and ds(v, p, q)[0] < .12]
            o += sorted(en, key=lambda v: math.dist(v, p))
        return o
    ar = lambda r: sum(r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1] for i in range(len(r)))
    if ar(a) * ar(b) < 0: b = b[::-1]
    a, b = con(a, b), con(b, a)
    lad = lambda r: [(r[i], r[(i + 1) % len(r)]) for i in range(len(r))]
    ig = lambda p, q: math.dist(p, q) < .13
    A = [s for s in lad(a) if not any(ig(s[0], t[1]) and ig(s[1], t[0]) for t in lad(b))]
    B = [s for s in lad(b) if not any(ig(s[0], t[1]) and ig(s[1], t[0]) for t in lad(a))]
    if len(A) == len(a): return None
    todos = A + B; r = [todos[0][0]]; act = todos.pop(0)
    while todos:
        k = next((i for i, s in enumerate(todos) if ig(s[0], act[1])), None)
        if k is None: return None
        act = todos.pop(k); r.append(act[0])
        if ig(act[1], r[0]) and todos: return None
    # Quita los puntos que quedan en mitad de una fachada recta.
    return [p for i, p in enumerate(r) if ds(p, r[i - 1], r[(i + 1) % len(r)])[0] > .12]
# Casas que el Catastro parte en varios volúmenes con la misma altura y que en la calle son una sola fachada (Street View).
for ref, partes in json.load(open(R + '/scripts/street_view.json')).get('fundir', {}).items():
    g = [next((e for e in d['edificios'] if e['id'].startswith(ref) and e['id'].endswith('_part' + str(k))), None) for k in partes]
    if None in g: continue
    base = next((e for e in g if (e.get('fachada') or {}).get('frente')), g[0]); r = pts(base['p']); queda = [e for e in g if e is not base]
    while queda:
        e = next((e for e in queda if funde(r, pts(e['p']))), None)
        if e is None: print('no se puede fundir', ref); break
        r = funde(r, pts(e['p'])); queda.remove(e); d['edificios'].remove(e)
    base['p'] = [c for p in r for c in p]
eds = d['edificios']; plantas = [pts(e['p']) for e in eds]
cajas = [(min(x for x, _ in r), max(x for x, _ in r), min(z for _, z in r), max(z for _, z in r)) for r in plantas]
def tapado(x, z): return any(c[0] <= x <= c[1] and c[2] <= z <= c[3] and dentro(x, z, r) for c, r in zip(cajas, plantas))
def lados(i):
    """Lados que dan a la calle: (nota, a, b, calle)."""
    r = plantas[i]; o = []
    for k in range(len(r)):
        a, b = r[k], r[(k + 1) % len(r)]; L = math.dist(a, b)
        if L < 1.6: continue
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); n = ((b[1] - a[1]) / L, -(b[0] - a[0]) / L)
        if dentro(m[0] + n[0] * .2, m[1] + n[1] * .2, r): n = (-n[0], -n[1])
        if tapado(m[0] + n[0] * .6, m[1] + n[1] * .6): continue
        for A, B, an, nom in tramos:
            q, c, u = ds(m, A, B); q -= an / 2
            if q > 5 or (c[0] - m[0]) * n[0] + (c[1] - m[1]) * n[1] < 0: continue
            par = abs(u[0] * (b[0] - a[0]) + u[1] * (b[1] - a[1])) / L
            if par > .75: o.append((L - max(0, q) * 1.2, a, b, nom, n))
    return o
def calle_de(ref):
    v = dirs.get(ref)
    if not isinstance(v, list) or not v[1]: return None, None
    s = f'{v[0]} {v[1]}'
    return next((c for k, c in CLAVE.items() if k in s), None), v[2]
grupos = {}; mejor = {}
for i, e in enumerate(eds): grupos.setdefault(e['id'].split('_')[0], []).append(i)
mov = num = ejes = 0
for ref, ix in grupos.items():
    L = {i: lados(i) for i in ix}
    for i in ix:
        if L[i]:
            s = max(L[i], key=lambda q: q[0]); l = math.dist(s[1], s[2])
            eds[i]['eje'] = [round((s[2][0] - s[1][0]) / l, 4), round((s[2][1] - s[1][1]) / l, 4)]; ejes += 1
    cand = [(q[0], i, q) for i in ix for q in L[i]]
    if cand: _, i_, q_ = max(cand, key=lambda b: b[0]); mejor[ref] = (eds[i_]['id'], [*q_[1], *q_[2]])
    calle, n = calle_de(ref)
    con = next((i for i in ix if (eds[i].get('fachada') or {}).get('frente')), None)
    buenos = [(q[0], i, q) for i in ix for q in L[i] if calle and calle in q[3] and eds[i].get('fachada')]
    if buenos:
        fr = eds[con]['fachada']['frente'] if con is not None else None
        igual = fr and any({(round(q[1][0], 1), round(q[1][1], 1)), (round(q[2][0], 1), round(q[2][1], 1))} == {(fr[0], fr[1]), (fr[2], fr[3])} for _, _, q in buenos)
        i = con
        if not igual:
            _, i, q = max(buenos, key=lambda b: b[0]); h = None
            if con is not None: h = eds[con]['fachada'].pop('h', None); eds[con]['fachada'].pop('frente', None); eds[con]['fachada'].pop('no', None)
            eds[i]['fachada']['frente'] = [*q[1], *q[2]]
            if h: eds[i]['fachada']['h'] = h
            mov += 1
        if n and n not in ('0', 'S/N') and n.isdigit(): eds[i]['fachada']['no'] = int(n); num += 1
sv = json.load(open(R + '/scripts/street_view.json'))
n = 0
es_solar = lambda e: (sv.get(e['id'][:7]) or {}).get('solar') or (sv.get(e['id']) or {}).get('solar')
solares = [e['p'] for e in eds if es_solar(e)]
d['edificios'] = eds = [e for e in eds if not es_solar(e)]
for e in eds:
    ref = e['id'].split('_')[0]
    if ref == 'fundir': continue
    capas = [t.get(ref) or t.get(ref[:7]), sv.get(ref[:7]), sv.get(e['id'])]
    if not any(capas): continue
    f = e.setdefault('fachada', {'m': 'r', 'c': '#d8ccb8', 'k': '#6a5a48'})
    for c in capas:
        for k, v in (c or {}).items():
            # Los huecos solo van en el volumen que da a la calle: el resto del solar no hereda puertas.
            if k == 'h' and not (f.get('frente') or (c or {}).get('frente')): continue
            if v == '' or v == 0: f.pop(k, None) if k != 'h' else f.update(h='_')
            else: f[k] = v
    n += 1
# Casas leídas en la foto de fachada del Catastro (2015 a 2019), solo donde no hay ficha de Street View.
FC = json.load(open(R + '/scripts/fotos_catastro.json')) if os.path.exists(R + '/scripts/fotos_catastro.json') else {}
nf = 0
FRENTES = json.load(open(R + '/scripts/frentes.json')) if os.path.exists(R + '/scripts/frentes.json') else {}
for ref, c in FC.items():
    g = [e for e in eds if e['id'].split('_')[0] == ref]
    if not g or any((sv.get(e['id']) or {}).get('h') for e in g): continue
    idm, fr = next(((e['id'], e['fachada']['frente']) for e in g if (e.get('fachada') or {}).get('frente')), None) or mejor.get(ref, (None, None))
    if ref in FRENTES:
        # Lado que se ve en la foto, revisado a mano en las casas de esquina.
        fr = FRENTES[ref]; w = {(fr[0], fr[1]), (fr[2], fr[3])}
        idm = next(e['id'] for e in g if any({a, b} == w for a, b in zip(pts(e['p']), pts(e['p'])[1:] + pts(e['p'])[:1])))
    if not fr:
        e = max(g, key=lambda e: abs(sum(e['p'][i - 2] * e['p'][i + 1] - e['p'][i] * e['p'][i - 1] for i in range(0, len(e['p']), 2)))); r = pts(e['p'])
        lib = [(math.dist(a, b), a, b) for a, b in zip(r, r[1:] + r[:1])]; w = max(lib); idm, fr = e['id'], [*w[1], *w[2]]
    for e in g:
        f = e.setdefault('fachada', {})
        for k in ('h', 'e', 'c2', 'm2', 'zc', 'zh', 'rc', 'bc', 'q', 'al', 'z', 'b', 'arco', 'mi', 'pb', 'te'): f.pop(k, None)
        f.update({k: v for k, v in c.items() if k not in ('h', 'no', 'bc')})
        if e['id'] == idm: f.update(frente=fr, h=c['h'], **{k: c[k] for k in ('no', 'bc') if k in c}); nf += 1
        else: f.pop('frente', None)
# La textura de mampostería ya aporta color: se rebaja la saturación del tono leído en la foto.
def apaga(h, q=.38):
    r, g, b = (int(h[i:i + 2], 16) for i in (1, 3, 5)); y = .3 * r + .59 * g + .11 * b
    return '#%02x%02x%02x' % tuple(round(v + (y - v) * q) for v in (r, g, b))
for e in eds:
    f = e.get('fachada') or {}
    if f.get('_ap'): f['c'] = f['_ap']
    if f.get('m') == 'm' and str(f.get('c', '')).startswith('#'): f['_ap'] = f['c']; f['c'] = apaga(f['c'])
    else: f.pop('_ap', None)
print(nf, 'fachadas tomadas de la foto del Catastro')
# Plantas: manda la foto cuando enseña más pisos que el Catastro y el láser lo confirma.
try: _al = json.load(open(R + '/data/raw/alturas.json'))
except OSError: _al = {}
for e in eds:
    f = e.get('fachada') or {}; k = len(str(f.get('h', '')).split('/')); v = _al.get(e['id'])
    if f.get('frente') and k > (e.get('plantas') or 1) and v and v[1] >= 2.1 * k: e['plantas'] = k
# Alturas de cornisa medidas por láser (IGN). La medida incluye el tejado, así que se descuenta media pendiente.
med = 0
try: alt = json.load(open(R + '/data/raw/alturas.json'))
except OSError: alt = {}
for e in eds:
    v, f = alt.get(e['id']), e.get('fachada')
    if not v or v[2] < 40 or not e.get('plantas') or e.get('uso') in ('industrial', 'agricola') or e.get('especial'): continue
    fijo = (sv.get(e['id']) or {}).get('at') or (sv.get(e['id'][:7]) or {}).get('at') or (t.get(e['id'][:7]) or {}).get('at')
    if fijo: continue
    r = pts(e['p']); fondo = min(max(x for x, _ in r) - min(x for x, _ in r), max(z for _, z in r) - min(z for _, z in r))
    k = e['plantas']; base = 3 + (k - 1) * 2.65
    a = v[0] - min(fondo * .5 * .32, 3.2) * .5
    a = max(2.3 + (k - 1) * 2.2, min(base + 1.8, a))
    if abs(a - base) > .45: e['at'] = round(a, 2); med += 1
    else: e.pop('at', None)
d['solares'] = d.get('solares') or solares
# Muros y vallas: solo los vistos en Street View (scripts/muros.json). Los que salían de lindes de parcela se descartan.
antes = len(d['tapias'])
if not os.path.exists(R + '/data/raw/tapias-auto.json') or not d.get('soloVistos'): json.dump(d['tapias'], open(R + '/data/raw/tapias-auto.json', 'w'))
M = json.load(open(R + '/scripts/muros.json')) if os.path.exists(R + '/scripts/muros.json') else []
d['tapias'], d['tapiaTipos'] = [m['p'] for m in M], [dict({'porton': 'no'}, **{k: v for k, v in m.items() if k not in ('p', 'n', 'id')}) for m in M]
d['soloVistos'] = 1
d['mobiliario'] = PC.get('mobiliario', []); d['viario'] = PC.get('viario', {'postes': [], 'cables': [], 'senales': []})
for q in d['pois']: q['nombre'] = PC.get('nombres', {}).get(q['osm'], q['nombre'])
d['pois'] = [q for q in d['pois'] if not q['osm'].startswith('propio/')] + [{'nombre': n_, 'tipo': 'propio', 'x': x_, 'y': 0, 'z': z_, 'osm': f'propio/{i_}'} for i_, (n_, x_, z_) in enumerate(PC.get('nuevos', []))]
print(f'tapias: {antes} antes, {len(M)} ahora')
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'{n} volúmenes retocados, {mov} fachadas recolocadas, {num} números de portal, {ejes} tejados orientados, {med} alturas corregidas con láser')
