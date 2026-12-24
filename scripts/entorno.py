"""Aplica data/raw/sv-24.json (material y remate de tapias, solares con hierba, árboles y cierres vistos) sobre lo que dejan unir.py y retocar.py.
Se puede repetir sin acumular. Uso: python3 scripts/entorno.py   (después de retocar.py y antes de franjas.py)"""
import json, math, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = R + '/public/data/pueblo.json'
d = json.load(open(P)); M = json.load(open(R + '/scripts/muros.json')); S = json.load(open(R + '/data/raw/sv-24.json'))
falta, n = [], 0
for c in S['ajustes_muros']:
    # "en" es el primer punto de la tapia; si trae "p", ese es su trazado corregido.
    c = dict(c); en = c.pop('en'); m = next((m for m in M if m['p'][:2] == en or m['p'] == c.get('p')), None)
    if m: m.update(c); n += 1
    else: falta.append(en)
if falta: print('tapias sin encontrar:', falta)
for q in S['muros']:
    if not any(m['p'] == q['p'] for m in M): M.append(q)
json.dump(M, open(R + '/scripts/muros.json', 'w'), ensure_ascii=False, indent=1)
d['tapias'] = [m['p'] for m in M]; d['tapiaTipos'] = [dict({'porton': 'no'}, **{k: v for k, v in m.items() if k not in ('p', 'n', 'id')}) for m in M]
d['maleza'] = S['maleza']
for q in S['arboles']:
    if all(math.dist(q[:2], w[:2]) > .5 for w in d['arboles']): d['arboles'].append(q)
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'entorno: {n} tapias ajustadas de {len(M)}, {len(S["arboles"])} árboles y {len(S["maleza"])} solares con hierba')
