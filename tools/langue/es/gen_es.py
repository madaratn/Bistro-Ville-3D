"""Produit src/langue_es.js (dictionnaire espagnol) à partir de tools/langue/es/cles.json et des fichiers es/t*.txt.
Lignes des fichiers t*.txt :  N|texte espagnol   (N = rang dans cles.json)
                              N|=                (identique au français : noms propres…)
                              N|-                (on laisse tel quel, morceau jamais affiché seul)
                              X|texte français|texte espagnol   (une phrase de plus)
  python3 tools/langue/es/gen_es.py        → écrit le dictionnaire et dit ce qu'il reste à traduire
"""
import glob, json, os, re
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.abspath(os.path.join(ICI, '..', '..', '..'))
C = json.load(open(os.path.join(ICI, 'cles.json'), encoding='utf-8'))
tr = {}; extra = []
for f in sorted(glob.glob(os.path.join(ICI, 't*.txt')), key=lambda x: int(re.findall(r'\d+', os.path.basename(x))[0])):
    for ln in open(f, encoding='utf-8'):
        ln = ln.rstrip('\n')
        if not ln.strip() or ln.startswith('#'): continue
        if ln.startswith('X|'):
            _, a, b = ln.split('|', 2); extra.append((a, b)); continue
        n, v = ln.split('|', 1); n = int(n)
        assert n not in tr, (os.path.basename(f), n)
        assert 0 <= n < len(C), (os.path.basename(f), n)
        tr[n] = v
D = {}
for n, (k, en, src) in enumerate(C):
    v = tr.get(n)
    if v is None or v == '-': continue
    if v == '=': v = k
    D.setdefault(k, v)
    if src == 'achd': D.setdefault('# ' + k, '# ' + v)   # succès : « 3 chapitres de l'histoire »
for a, b in extra: D.setdefault(a, b)
NUM = re.compile(r'\d+(?:[ .,  ]\d+)*')
for k, v in list(D.items()):
    if '#' in k or not re.search(r'\d', k): continue
    if len(NUM.findall(k)) != len(NUM.findall(v)): continue
    D.setdefault(NUM.sub('#', k).replace('’', "'"), NUM.sub('#', v))
bad = [(k, v) for k, v in D.items() if k.count('#') != v.count('#') or k.count('@') != v.count('@') or k.count('{{N}}') != v.count('{{N}}')]
assert not bad, bad[:5]
open(os.path.join(RACINE, 'src', 'langue_es.js'), 'w', encoding='utf-8').write(
    '/* Version espagnole : l’interface et l’histoire. Clé = texte français normalisé (# = un nombre, @ = un nom de plat, d’ingrédient ou de voisin), valeur = espagnol. Fichier produit par tools/langue/es/gen_es.py. */\nconst ES_UI='
    + json.dumps(D, ensure_ascii=False, indent=0).replace('\n', '') + ';\n')
reste = [n for n in range(len(C)) if n not in tr]
print('dictionnaire espagnol :', len(D), 'entrées ;', len(C) - len(reste), '/', len(C), 'textes traduits')
if reste: print('à traduire :', len(reste), '(premiers rangs :', reste[:8], ')')
