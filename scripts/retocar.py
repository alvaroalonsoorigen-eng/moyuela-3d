"""Afina public/data/pueblo.json: fachada en la calle de su dirección oficial, número de portal, tejado paralelo a la calle
y las correcciones a mano de scripts/retoques.json. Se puede repetir las veces que haga falta."""
import json, math, os, re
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
# Cobertizos que enseña la foto aérea y no están en el Catastro ("volumenes").
for v in t.get('volumenes', []): d['edificios'] = [e for e in d['edificios'] if e['id'] != v['id']] + [dict({'h0': 0, 'h1': 0}, **v, fuente='aerea') | {'fachada': dict(v['fachada'])}]
# Casas escalonadas en la ladera: el cuerpo de la calle y el de atrás van a distinta cota (scripts/retoques.json, "corta": id -> línea).
for i_, (ax, az, bx, bz) in t.get('corta', {}).items():
    e = next((e for e in d['edificios'] if e['id'] == i_), None)
    if e is None or any(q['id'] == i_ + 'b' for q in d['edificios']): continue
    lado = lambda q: (bx - ax) * (q[1] - az) - (bz - az) * (q[0] - ax); r = pts(e['p']); A, B = [], []
    for q, w in zip(r, r[1:] + r[:1]):
        u, v = lado(q), lado(w); (A if u >= 0 else B).append(q)
        if u * v < 0: c = (round(q[0] + (w[0] - q[0]) * u / (u - v), 2), round(q[1] + (w[1] - q[1]) * u / (u - v), 2)); A.append(c); B.append(c)
    f = dict(e.get('fachada') or {}); [f.pop(k, None) for k in ('frente', 'h', 'no', 'otras')]
    e.update(p=[v for q in A for v in q], plantas=2); e.pop('at', None); d['edificios'].append(dict(e, id=i_ + 'b', p=[v for q in B for v in q], plantas=1, fachada=f))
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
            if v == '' or (v == 0 and k != 'pt'): f.pop(k, None) if k != 'h' else f.update(h='_')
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
# Fachadas colgadas de una medianera: la casa saldría lisa. Solo se mueven si queda un único lado claramente libre; el resto se apunta en data/raw/medianeras.json.
PL = [pts(e['p']) for e in eds]; CJ = [(min(x for x, _ in r), max(x for x, _ in r), min(z for _, z in r), max(z for _, z in r)) for r in PL]
def abierto(a, b, r):
    """Metros abiertos delante del lado (0 a 4), de media en cinco puntos."""
    L = math.dist(a, b); n = ((b[1] - a[1]) / L, -(b[0] - a[0]) / L)
    if dentro((a[0] + b[0]) / 2 + n[0] * .1, (a[1] + b[1]) / 2 + n[1] * .1, r): n = (-n[0], -n[1])
    o = []
    for k in (.1, .3, .5, .7, .9):
        x, z = a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k
        o.append(next((q for q in (.3, .6, 1, 1.5, 2, 3) if any(c[0] <= x + n[0] * q <= c[1] and c[2] <= z + n[1] * q <= c[3] and dentro(x + n[0] * q, z + n[1] * q, w) for c, w in zip(CJ, PL))), 4))
    return sum(o) / 5
MED = []
for i, e in enumerate(eds):
    f = e.get('fachada') or {}; fr = f.get('frente')
    if not fr or not f.get('h', '_').replace('/', '').strip(' _') or e.get('especial'): continue
    A = abierto(fr[:2], fr[2:], PL[i])
    if A >= 1.5: continue
    r = PL[i]; g_ = [(k, a, b) for k, r_ in ((k, PL[k]) for k in range(len(eds)) if eds[k]['id'].split('_')[0] == e['id'].split('_')[0]) for a, b in zip(r_, r_[1:] + r_[:1]) if math.dist(a, b) > 2]
    lb = sorted(((math.dist(a, b), k, a, b) for k, a, b in g_ if abierto(a, b, PL[k]) >= 2), reverse=True)
    ot = [set(((round(o['frente'][0], 1), round(o['frente'][1], 1)), (round(o['frente'][2], 1), round(o['frente'][3], 1)))) for o in f.get('otras') or []]
    lb = [q for q in lb if {(round(q[2][0], 1), round(q[2][1], 1)), (round(q[3][0], 1), round(q[3][1], 1))} not in ot]
    mano = bool((sv.get(e['id']) or {}).get('frente') or e['id'].split('_')[0] in FRENTES)
    cabe = max([float(q.split(':')[0]) + float(q.split(':')[1]) / 2 for q in re.findall(r'@([\d.]+:[\d.]+)', f['h'])] or [0])
    seguro = bool(lb) and not mano and lb[0][0] >= cabe and (len(lb) == 1 or lb[0][0] > 1.4 * lb[1][0])
    MED.append({'id': e['id'], 'x': round(fr[0], 1), 'z': round(fr[1], 1), 'frente': fr, 'abierto_m': round(A, 1), 'h': f['h'], 'puesto_a_mano': mano, 'recolocada': seguro, 'lados_libres': [{'id': eds[k]['id'], 'largo': round(l, 1), 'frente': [*a, *b]} for l, k, a, b in lb[:4]]})
    if seguro:
        _, k, a, b = lb[0]; q = eds[k].setdefault('fachada', {})
        for v in ('h', 'no', 'bc'):
            if v in f and k != i: q[v] = f.pop(v)
        q['frente'] = [*a, *b]; k != i and f.pop('frente', None)
json.dump(MED, open(R + '/data/raw/medianeras.json', 'w'), ensure_ascii=False, indent=1)
print(len(MED), 'fachadas en medianera,', sum(m['recolocada'] for m in MED), 'recolocadas')
# Plantas: manda la foto cuando enseña más pisos que el Catastro y el láser lo confirma.
try: _al = json.load(open(R + '/data/raw/alturas.json'))
except OSError: _al = {}
for e in eds:
    f = e.get('fachada') or {}; k = len(str(f.get('h', '')).split('/')); v = _al.get(e['id'])
    if f.get('frente') and k > (e.get('plantas') or 1) and v and v[1] >= 2.1 * k: e['plantas'] = k
for e in eds:
    if (e.get('fachada') or {}).get('pl'): e['plantas'] = e['fachada']['pl']
# Alturas de cornisa medidas por láser (IGN). La medida incluye el tejado, así que se descuenta media pendiente.
med = 0
try: alt = json.load(open(R + '/data/raw/alturas.json'))
except OSError: alt = {}
for e in eds:
    v, f = alt.get(e['id']), e.get('fachada')
    ar_ = abs(sum(e['p'][i - 2] * e['p'][i + 1] - e['p'][i] * e['p'][i - 1] for i in range(0, len(e['p']), 2))) / 2; ciega = not (f and f.get('frente') and f.get('h', '_').replace('/', '').strip(' _'))
    if not v or v[2] < (max(8, .4 * ar_ / .49) if ciega else min(40, max(8, .4 * ar_ / .49))) or not e.get('plantas') or e.get('especial'): continue
    fijo = (sv.get(e['id']) or {}).get('at') or (sv.get(e['id'][:7]) or {}).get('at') or (t.get(e['id'][:7]) or {}).get('at')
    if fijo: continue
    r = pts(e['p']); fondo = min(max(x for x, _ in r) - min(x for x, _ in r), max(z for _, z in r) - min(z for _, z in r))
    k = e['plantas']; base = 3 + (k - 1) * 2.65
    nv = e.get('uso') in ('industrial', 'agricola'); a = v[0] - min(fondo * .5 * (.2 if nv else .32), 2.5 if nv else 3.2) * .5
    a = max(2.3 if ciega else 2.3 + (k - 1) * 2.2, min(8 if nv else base + 1.8, a))
    # Con pocos puntos de láser la medida puede ser del vecino: solo sirve para bajar un cuerpo demasiado alto, nunca para subirlo.
    if v[2] < (max(20, .4 * ar_ / .49) if ciega else 40) and a > base - 1: e.pop('at', None); continue
    if abs(a - base) > .45: e['at'] = round(a, 2); med += 1
    else: e.pop('at', None)
# Casas en ladera: la cornisa se cuenta desde el suelo de la fachada, no desde el punto más alto del solar (hs), y se contrasta con el láser.
import struct
CT = d['terreno']['casco']; BIN = R + '/public/data/' + d['terreno']['archivo']; ORIG = R + '/data/raw/terreno-original.bin'
if not os.path.exists(ORIG): open(ORIG, 'wb').write(open(BIN, 'rb').read())
crudo = bytearray(open(ORIG, 'rb').read()); VT = list(struct.unpack_from('<%dh' % (CT['nx'] * CT['nz']), crudo, CT['offset']))
# Naves metidas en un desmonte que el modelo del terreno no recoge: explanada bajo la planta (scripts/retoques.json, "explana": id -> cota).
for i_, co in t.get('explana', {}).items():
    for e in eds:
        if e['id'] != i_: continue
        r = pts(e['p'])
        for j in range(CT['nz']):
            for i in range(CT['nx']):
                q = (CT['x0'] + i * CT['paso'], CT['z0'] + j * CT['paso'])
                if abs(q[0] - r[0][0]) < 60 and abs(q[1] - r[0][1]) < 60 and (dentro(*q, r) or min(ds(q, r[k - 1], r[k])[0] for k in range(len(r))) < 2): VT[j * CT['nx'] + i] = min(VT[j * CT['nx'] + i], round(co * 10))
# Calles cuya cuesta no es la del modelo del terreno (malla de 5 m), que mete en la calzada la ladera que en realidad queda detrás de las casas.
# scripts/retoques.json, "rasante": puntos [x, z, cota] del eje. El salto queda bajo las casas: de 6,5 a 11 m del eje si se rebaja, de 3,5 a 7 m si se sube.
V0 = list(VT)
TR = [(a, b) for l in t.get('rasante', {}).values() for a, b in zip(l, l[1:])]  # manda siempre el tramo más cercano, sea del eje que sea
for j in range(CT['nz']):
    for i in range(CT['nx']):
        q = (CT['x0'] + i * CT['paso'], CT['z0'] + j * CT['paso']); m_ = (9e9, 0)
        for a, b in TR:
            if min(math.dist(q, a[:2]), math.dist(q, b[:2])) > 25: continue
            k = max(0, min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (math.dist(a[:2], b[:2]) ** 2 or 1))); m_ = min(m_, (math.dist(q, (a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1]))), a[2] + k * (b[2] - a[2])))
        o_ = V0[j * CT['nx'] + i]; w_ = max(0, min(1, (11 - m_[0]) / 4.5 if m_[1] * 10 < o_ else (7 - m_[0]) / 3.5))
        if w_: VT[j * CT['nx'] + i] = round(o_ * (1 - w_) + m_[1] * 10 * w_)
# Calles llanas de lado a lado (scripts/retoques.json, "llana": calle y, si no es entera, el recuadro x0, z0, x1, z1). El modelo del terreno tiene un punto cada 5 m y mezcla la calle con
# la ladera de detrás: la calzada salía volcada hasta un 60 %. Aquí se conserva la cota del eje, y con ella la cuesta a lo largo, y se quita el vuelco; el salto pasa a las casas y taludes.
def pesos(x, z):
    u, w = (x - CT['x0']) / CT['paso'], (z - CT['z0']) / CT['paso']; i, j = int(u), int(w); fx, fz = u - i, w - j; k = j * CT['nx'] + i
    return ((k, 1 - fx - fz), (k + 1, fx), (k + CT['nx'], fz)) if fx + fz <= 1 else ((k + CT['nx'] + 1, fx + fz - 1), (k + CT['nx'], 1 - fx), (k + 1, 1 - fz))
LL_ = {q['id']: q.get('en') for q in t.get('llana', []) if 'id' in q}; LLANA = set(LL_); REG = []; LADO = []; TOPE = .05; SUJETA, LISO, CURVA, VECINA, TRANS = .15, .3, 2., 2., 1.5
if LLANA:
    F = [v / 10 for v in VT]; val = lambda r, F: sum(F[k] * w for k, w in r); lejos = lambda a, b: math.dist(a, b)
    ejes_ = [(c, [(c['p'][k], c['p'][k + 2]) for k in range(0, len(c['p']), 3)]) for c in d['calles']]
    zona = [q for c, l in ejes_ if c['id'] in LLANA for q in l]
    for c, l in ejes_:
        suya = c['id'] in LLANA; caja_ = LL_.get(c['id'])
        for a, b in zip(l, l[1:]):
            L_ = math.dist(a, b); n_ = max(1, round(L_ / 2))
            if L_ < .3: continue
            nx_, nz_ = -(b[1] - a[1]) / L_, (b[0] - a[0]) / L_; h = max(1.2, min(2.6, c['ancho'] / 2))
            for k in range(n_):
                x, z = a[0] + (b[0] - a[0]) * (k + .5) / n_, a[1] + (b[1] - a[1]) * (k + .5) / n_
                if not (CT['x0'] + 10 < x < CT['x0'] + (CT['nx'] - 3) * CT['paso'] and CT['z0'] + 10 < z < CT['z0'] + (CT['nz'] - 3) * CT['paso']): continue
                mia = suya and (not caja_ or caja_[0] <= x <= caja_[2] and caja_[1] <= z <= caja_[3])
                if not mia and all(abs(x - q[0]) > 60 or abs(z - q[1]) > 60 for q in zona): continue
                e_ = pesos(x, z); REG.append((e_, val(e_, F)))
                m_ = {}
                for s_, (px_, pz_) in ((1, (x + nx_ * h, z + nz_ * h)), (-1, (x - nx_ * h, z - nz_ * h))):
                    for q, w in pesos(px_, pz_): m_[q] = m_.get(q, 0) + s_ * w
                if mia:  # detrás del borde, el lado alto no puede quedar más bajo que la calle ni el bajo más alto: haría una zanja o un lomo junto a las casas
                    for g in (1.6, 3.2, 4.8):
                        for s_ in (1, -1):
                            q_ = dict(pesos(x + s_ * nx_ * (h + g), z + s_ * nz_ * (h + g)))
                            for q, w in pesos(x + s_ * nx_ * h, z + s_ * nz_ * h): q_[q] = q_.get(q, 0) - w
                            LADO.append((tuple(q_.items()), s_ * (1 if sum(F[q] * w for q, w in m_.items()) > 0 else -1)))
                # A lo largo, el firme no hace lomos ni badenes: tres puntos seguidos cada 4 m, en el eje y en los dos bordes, siguen la curva que ya tenía el eje.
                tx_, tz_ = nz_, -nx_; on_ = lambda o, w: {q: w * p for q, p in pesos(x + nx_ * o[0] + tx_ * o[1], z + nz_ * o[0] + tz_ * o[1])}
                def suma(*l):
                    o = {}
                    for u in l:
                        for q, w in u.items(): o[q] = o.get(q, 0) + w
                    return tuple(o.items())
                eje_ = sum(val(tuple(on_((0, g), w).items()), F) for g, w in ((-4, 1), (0, -2), (4, 1)))
                for o in ((-h, 0, h) if mia else (0,)) if CURVA else (): r_ = suma(on_((o, -4), CURVA), on_((o, 0), -2 * CURVA), on_((o, 4), CURVA)); REG.append((r_, max(-.12, min(.12, eje_)) * CURVA))
                m_ = tuple(m_.items()); v = val(m_, F); u = TOPE * 2 * h; REG.append((tuple((q, w * TRANS) for q, w in m_), max(-u, min(u, v)) * TRANS) if mia else (tuple((q, w * VECINA) for q, w in m_), v * VECINA))  # las calles que no se tocan pesan el doble: se quedan como están
    # "fija": línea x, z, x, z... con muro; los puntos a menos de "a" metros no se tocan.
    FIJ_ = set()
    for q in t['llana']:
        l = list(zip(q.get('fija', [])[::2], q.get('fija', [])[1::2]))
        for (x0_, z0_), (x1_, z1_) in zip(l, l[1:]):
            for j in range(CT['nz']):
                for i in range(CT['nx']):
                    x, z = CT['x0'] + i * CT['paso'], CT['z0'] + j * CT['paso']
                    if min(x0_, x1_) - 10 < x < max(x0_, x1_) + 10 and min(z0_, z1_) - 10 < z < max(z0_, z1_) + 10:
                        s_ = max(0, min(1, ((x - x0_) * (x1_ - x0_) + (z - z0_) * (z1_ - z0_)) / lejos((x0_, z0_), (x1_, z1_)) ** 2))
                        if lejos((x, z), (x0_ + s_ * (x1_ - x0_), z0_ + s_ * (z1_ - z0_))) < q['a']: FIJ_.add(j * CT['nx'] + i)
    # Mínimos cuadrados (gradiente conjugado): cumple lo anterior moviendo lo menos posible cada punto y sin dejar hoyos entre vecinos.
    ps = {k for r, _ in REG for k, _ in r}; nx_ = CT['nx']; vec = {k + s_ for k in ps for s_ in (-nx_ - 1, -nx_, -1, 0, 1, nx_, nx_ + 1)}
    EXTRA_ = set()
    for vuelta_ in range(8):
        FI = [(r, o - val(r, F)) for r, o in REG] + [(r, -val(r, F)) for r in EXTRA_] + [(((k, 30. if k in FIJ_ else SUJETA),), 0) for k in vec] + [(((k, LISO), (k + s_, -LISO)), 0) for k in vec for s_ in (1, nx_) if k + s_ in vec]
        def At(v):
            o = {}
            for (r, _), q in zip(FI, v):
                for k, w in r: o[k] = o.get(k, 0) + w * q
            return o
        X = dict.fromkeys(vec, 0.); R_ = At([o for _, o in FI]); D_ = dict(R_); g0 = sum(v * v for v in R_.values())
        for _ in range(300):
            q = [sum(D_.get(k, 0) * w for k, w in r) for r, _ in FI]; al = g0 / (sum(v * v for v in q) or 1); Aq = At(q)
            for k, v in D_.items(): X[k] = X.get(k, 0) + al * v
            for k in R_: R_[k] -= al * Aq.get(k, 0)
            g1 = sum(v * v for v in R_.values())
            if g1 < 1e-8: break
            for k in R_: D_[k] = R_[k] + g1 / g0 * D_[k]
            g0 = g1
        G = list(F)
        for k, v in X.items(): G[k] += v
        mal = [r for r, l in LADO if r not in EXTRA_ and l * val(r, G) < -.05 and l * val(r, F) > -.05]
        if not mal: break
        EXTRA_ |= set(mal)
    VT = [VT[k] if k in FIJ_ else round(v * 10) for k, v in enumerate(G)]
# Nodos sueltos del terreno corregidos a mano (scripts/retoques.json, "cotas": [x, z, cota]).
for x_, z_, c_ in t.get('cotas', []): VT[round((z_ - CT['z0']) / CT['paso']) * CT['nx'] + round((x_ - CT['x0']) / CT['paso'])] = round(c_ * 10)
# Muro de contención que parte el terreno (scripts/retoques.json, "muro": puntos [x, z, desnivel, ancho llano por detrás si no son 5 m], con el lado alto a la derecha). La malla de 5 m convierte el salto en una ladera que se come
# la calle de arriba y la carretera. Las cotas buenas son las de los dos bordes de esa ladera: la del pie de las casas (ARR_ m por detrás) y la del borde lejano de la carretera (ABA_ m por delante).
d['terreno'].pop('muro', None)
def parte_muro(MU, INI_=3.):
    ARR_, ABA_, FIN_, LLANO_ = 9., 8., 3., 5.; V1 = list(VT); LM = [math.dist(a[:2], b[:2]) for a, b in zip(MU, MU[1:])]
    def alt1(x, z):
        u, w = (x - CT['x0']) / CT['paso'], (z - CT['z0']) / CT['paso']; i, j = int(u), int(w); fx, fz = u - i, w - j; q = lambda i, j: V1[j * CT['nx'] + i]
        a, b, c, e = q(i, j), q(i + 1, j), q(i, j + 1), q(i + 1, j + 1); return a + (b - a) * fx + (c - a) * fz if fx + fz <= 1 else e + (c - e) * (1 - fx) + (b - e) * (1 - fz)
    def norm(k): dx, dz = MU[k + 1][0] - MU[k][0], MU[k + 1][1] - MU[k][1]; return (-dz / LM[k], dx / LM[k])
    def en_(s):
        s = max(0, min(sum(LM), s))
        for k, l in enumerate(LM):
            if s <= l or k == len(LM) - 1: f = min(1, s / l); return (MU[k][0] + f * (MU[k + 1][0] - MU[k][0]), MU[k][1] + f * (MU[k + 1][1] - MU[k][1]))
            s -= l
    nodos_ = []; xs_, zs_ = [q[0] for q in MU], [q[1] for q in MU]
    for j in range(CT['nz']):
        for i in range(CT['nx']):
            q = (CT['x0'] + i * CT['paso'], CT['z0'] + j * CT['paso'])
            if not (min(xs_) - 14 < q[0] < max(xs_) + 14 and min(zs_) - 14 < q[1] < max(zs_) + 14): continue
            m_ = None
            for k in range(len(LM)):
                a, b = MU[k], MU[k + 1]; f = ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / LM[k] ** 2; g_ = max(0, min(1, f)); c = (a[0] + g_ * (b[0] - a[0]), a[1] + g_ * (b[1] - a[1])); n = norm(k)
                o = math.dist(q, c); h_ = (q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1]
                if m_ is None or o - abs(h_) * 1e-4 < m_[0]: m_ = (o - abs(h_) * 1e-4, o, h_ > 0, k, g_, c, f)
            _, o, alto_, k, g_, c, f = m_
            LL2 = [q[3] if len(q) > 3 else LLANO_ for q in (MU[k], MU[k + 1])]; ll_ = LL2[0] + g_ * (LL2[1] - LL2[0])  # ancho llano detrás del muro: hasta el pie de las casas
            if o > ll_ + 4: continue
            # Fuera de los extremos no hay salto: ahí las dos cotas son la misma.
            fuera = (k == 0 and f < 0) or (k == len(LM) - 1 and f > 1); s_ = sum(LM[:k]) + g_ * LM[k]; n = norm(k)
            # Dirección general del muro, de 7 m antes a 7 m después: en los quiebros cortos la de cada tramo apunta a otro sitio.
            u_, v_ = en_(s_ - 7), en_(s_ + 7); h_ = math.dist(u_, v_); n = (-(v_[1] - u_[1]) / h_, (v_[0] - u_[0]) / h_)
            de = MU[k][2] + g_ * (MU[k + 1][2] - MU[k][2]); w_ = 0 if fuera else min(1, s_ / INI_, (sum(LM) - s_) / FIN_)
            L_ = alt1(c[0] - n[0] * ABA_, c[1] - n[1] * ABA_); H_ = alt1(c[0] + n[0] * ARR_, c[1] + n[1] * ARR_); b0 = V1[j * CT['nx'] + i]; p0 = min(H_, L_ + de * 10)
            arr = p0 + ((b0 - p0) * max(0, (o - ll_) / 4) if alto_ else 0); aba = L_  # calle llana de lado a lado y, detrás, la ladera de siempre
            arr, aba = b0 + (arr - b0) * w_, b0 + (aba - b0) * w_
            if not alto_ and o > ABA_: continue
            VT[j * CT['nx'] + i] = round(arr if alto_ else aba)
            if o < 7.2: nodos_.append([j * CT['nx'] + i, round(arr), round(aba)])
    # Un segundo muro ("muro2") sigue en la misma línea; "hueco" es el tramo que los une, sin muro (el cruce de Las Costeras).
    M0 = d['terreno'].get('muro'); p_ = [round(v, 2) for q in MU for v in q[:2]]
    if not M0: d['terreno']['muro'] = {'p': p_, 'nodos': nodos_}; return
    nuevos = {n[0] for n in nodos_}; d['terreno']['muro'] = {'p': M0['p'] + p_, 'nodos': [n for n in M0['nodos'] if n[0] not in nuevos] + nodos_, 'hueco': len(M0['p']) // 2 - 1}
if t.get('muro'): parte_muro(t['muro'])
if t.get('muro2'): parte_muro(t['muro2'], 8.)  # arranca casi a ras del cruce
struct.pack_into('<%dh' % len(VT), crudo, CT['offset'], *VT); open(BIN, 'wb').write(crudo)
def terr(x, z, VT=VT):
    u, w = (x - CT['x0']) / CT['paso'], (z - CT['z0']) / CT['paso']
    if not (0 <= u < CT['nx'] - 1 and 0 <= w < CT['nz'] - 1): return None
    i, j = int(u), int(w); fx, fz = u - i, w - j; q = lambda i, j: VT[j * CT['nx'] + i] / 10
    a, b, c, e = q(i, j), q(i + 1, j), q(i, j + 1), q(i + 1, j + 1)
    return a + (b - a) * fx + (c - a) * fz if fx + fz <= 1 else e + (c - e) * (1 - fx) + (b - e) * (1 - fz)
def laser():
    b = open(R + '/data/raw/mdsn_e.tif', 'rb').read(); o = struct.unpack_from('<I', b, 4)[0]; n = struct.unpack_from('<H', b, o)[0]; F = {3: 'H', 4: 'I', 12: 'd'}; g = {}
    for k in range(n):
        a, ty, c, _ = struct.unpack_from('<HHII', b, o + 2 + 12 * k)
        if ty in F: l = struct.calcsize(F[ty]) * c; q = o + 10 + 12 * k; g[a] = struct.unpack_from(f'<{c}{F[ty]}', b, q if l <= 4 else struct.unpack_from('<I', b, q)[0])
    W = g[256][0]; f = struct.unpack('<%dh' % (W * g[257][0]), b''.join(b[x:x + y] for x, y in zip(g[273], g[279]))[:W * g[257][0] * 2]); sx, sy = g[33550][:2]; x0, y0 = g[33922][3:5]; og, mg = d['origen'], d['metrosPorGrado']
    return lambda x, z: f[int((y0 - (og['lat'] - z / mg['lat'])) / sy) * W + int((og['lon'] + x / mg['lon'] - x0) / sx)]
LZ = laser(); lad = 0
cor = {}
for e in sorted(eds, key=lambda e: 0 if (e.get('fachada') or {}).get('frente') and e['fachada'].get('h', '_') != '_' else 1):
    if e.get('fuente') == 'aerea': z_ = [terr(*q) for q in pts(e['p'])]; e['h0'], e['h1'] = (min(z_), max(z_)) if None not in z_ else (e['h0'], e['h1']); continue  # fuera del casco no hay rejilla fina: valen las cotas de retoques.json
    H = e['hs'] = e.get('hs', e['h1']); e['h1'] = H; r = pts(e['p']); f = e.get('fachada') or {}; fr = f.get('frente')
    if e['id'] in t.get('explana', {}): e['h0'] = min(terr(*q) for q in r); H = max(terr(*q) for q in r)
    if any(abs(terr(*q) - terr(*q, V0)) > .05 for q in r if terr(*q) is not None): e['h0'] = round(min(e['h0'], *(terr(*q) - .3 for q in r)), 2)  # la calle rebajada no deja la pared en el aire
    if H - e['h0'] < .8 and e['id'] in t.get('alero', {}): e['at'] = t['alero'][e['id']]  # en llano también manda el alto puesto a mano
    if H - e['h0'] < .8 or e.get('especial') or not e.get('plantas') or e['id'].startswith('osm:'): continue
    xs, zs = [q[0] for q in r], [q[1] for q in r]; P_ = [(min(xs) + .3 + a * .7, min(zs) + .3 + b * .7) for a in range(int((max(xs) - min(xs)) / .7) + 1) for b in range(int((max(zs) - min(zs)) / .7) + 1)]
    P_ = [q for q in P_ if dentro(*q, r) and terr(*q) is not None]
    if not P_ or (fr and (terr(*fr[:2]) is None or terr(*fr[2:]) is None)): continue
    g = sorted(terr(*q) for q in P_); L = sorted(terr(*q, V0) + LZ(*q) for q in P_ if 1.5 < LZ(*q) < 60); medio = min(min(max(xs) - min(xs), max(zs) - min(zs)) * (.1 if e.get('uso') in ('industrial', 'agricola') else .16), 3.2) * .5
    gf = max(terr(fr[0] + (fr[2] - fr[0]) * k / 4, fr[1] + (fr[3] - fr[1]) * k / 4) for k in range(5)) if fr else g[len(g) // 2]
    ve = fr and f.get('h', '_') != '_'; k = len(f['h'].split('/')) if ve else e['plantas']; ref = e['id'].split('_')[0]; bajo = 2.3 + (k - 1) * 2.5 if ve else 2.3  # sin huecos vistos manda el láser, no las plantas del Catastro (cuentan las enterradas)
    nave = e.get('uso') in ('industrial', 'agricola')
    fijo = f.get('at') or (sv.get(e['id']) or {}).get('at') or (sv.get(e['id'][:7]) or {}).get('at')
    a = fijo or (max(bajo, min(8 if nave else 4.8 + (k - 1) * 2.65, L[len(L) // 2] - medio - gf)) if len(L) >= 20 else 3 + (k - 1) * 2.65)
    if not fijo and not ve and len(L) < 20 and ref in cor: a = max(2.3, min(a, cor[ref] - gf))
    if not fijo and len(L) < 20 and len(L) >= max(8, .4 * len(P_)): a = min(a, max(bajo, L[len(L) // 2] - medio - gf))  # pocos puntos: solo para bajar
    if not fijo: a = max(a, H + .45 - gf)  # que el terreno de atrás no asome por el tejado
    # Lado alto que da a una calle: el alero queda como mínimo a esa altura sobre ella (láser del borde; 1,2 m si no hay dato). "sobreCalle": id -> [x, z, metros].
    if e['id'] in t.get('sobreCalle', {}): x_, z_, m_ = t['sobreCalle'][e['id']]; a = max(a, terr(x_, z_) + m_ - gf)
    if e['id'] in t.get('alero', {}): a = t['alero'][e['id']]  # anejo que taparía una ventana vista en foto
    e['h1'] = round(gf, 2); e['at'] = round(a, 2); lad += 1
    if ve: cor[ref] = max(cor.get(ref, -99), gf + a)
print(lad, 'casas en ladera con la cornisa contada desde su fachada')
d['solares'] = d.get('solares') or solares
# Muros y vallas: solo los vistos en Street View (scripts/muros.json). Los que salían de lindes de parcela se descartan.
antes = len(d['tapias'])
if not os.path.exists(R + '/data/raw/tapias-auto.json') or not d.get('soloVistos'): json.dump(d['tapias'], open(R + '/data/raw/tapias-auto.json', 'w'))
M = json.load(open(R + '/scripts/muros.json')) if os.path.exists(R + '/scripts/muros.json') else []
d['tapias'], d['tapiaTipos'] = [m['p'] for m in M], [dict({'porton': 'no'}, **{k: v for k, v in m.items() if k not in ('p', 'n', 'id')}) for m in M]
d['soloVistos'] = 1
def sinCalzada(q):
    """Ningún tronco en la calzada: el que invade el borde se corre hacia fuera (la copa vista desde el aire no da el pie exacto)."""
    if abs(q[0]) > 400 or abs(q[1]) > 400: return q
    m = (.1, 0, 0)
    for c in d['calles']:
        if c['tipo'] in ('track', 'path', 'footway', 'steps'): continue
        for k in range(0, len(c['p']) - 3, 3):
            a, b, u, v = c['p'][k], c['p'][k + 2], c['p'][k + 3], c['p'][k + 5]; w = max(0, min(1, ((q[0] - a) * (u - a) + (q[1] - b) * (v - b)) / ((u - a) ** 2 + (v - b) ** 2 or 1))); x, z = a + w * (u - a), b + w * (v - b)
            m = max(m, (c['ancho'] / 2 + .7 - math.dist(q[:2], (x, z)), x, z))
    if .1 < m[0] < 2.2: l = math.dist(q[:2], m[1:]) or 1; return [round(q[0] + (q[0] - m[1]) / l * m[0], 1), round(q[1] + (q[1] - m[2]) / l * m[0], 1), *q[2:]]
    return q
d['arboles'] = [sinCalzada(q) for q in d['arboles']]
for q in map(sinCalzada, PC.get('arboles', [])):
    if all(math.dist(q[:2], w[:2]) > .5 for w in d['arboles']): d['arboles'].append(q)
d['mobiliario'] = PC.get('mobiliario', []); d['viario'] = PC.get('viario', {'postes': [], 'cables': [], 'senales': []})
for q in d['pois']: q['nombre'] = PC.get('nombres', {}).get(q['osm'], q['nombre'])
d['pois'] = [q for q in d['pois'] if not q['osm'].startswith('propio/')] + [{'nombre': n_, 'tipo': 'propio', 'x': x_, 'y': 0, 'z': z_, 'osm': f'propio/{i_}'} for i_, (n_, x_, z_) in enumerate(PC.get('nuevos', []))]
print(f'tapias: {antes} antes, {len(M)} ahora')
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'{n} volúmenes retocados, {mov} fachadas recolocadas, {num} números de portal, {ejes} tejados orientados, {med} alturas corregidas con láser')
