"""Liste des textes français à traduire en espagnol (tools/langue/es/cles.json), tirée de la version anglaise.
Chaque entrée : [texte français, traduction anglaise (repère), origine]. Les morceaux que l'anglais laisse de côté (« - ») sont exclus.
À relancer quand la version anglaise s'enrichit : les nouvelles clés s'ajoutent à la fin, l'ordre des anciennes ne change pas.
  python3 tools/langue/es/cles.py
"""
import json, os, re, subprocess
ICI = os.path.dirname(os.path.abspath(__file__)); LG = os.path.dirname(ICI); RACINE = os.path.abspath(os.path.join(LG, '..', '..'))

def readt(files):
    tr = {}; extra = []
    for f in files:
        for ln in open(os.path.join(LG, f), encoding='utf-8'):
            ln = ln.rstrip('\n')
            if not ln.strip(): continue
            if ln.startswith('X|'):
                _, a, b = ln.split('|', 2); extra.append((a, b)); continue
            n, v = ln.split('|', 1); tr[int(n)] = v
    return tr, extra

out = []; vu = set()
def add(k, en, src):
    if en == '-' or k in vu: return
    vu.add(k); out.append([k, en, src])

# 1) la table écrite à la main dans src/langue.js (EN_SRC)
js = open(os.path.join(RACINE, 'src', 'langue.js'), encoding='utf-8').read()
i = js.index('const EN_SRC={'); j = js.index('\n};', i) + 3
src_obj = json.loads(subprocess.run(['node', '-e', js[i:j] + '\nprocess.stdout.write(JSON.stringify(EN_SRC))'], capture_output=True, text=True).stdout)
for k, v in src_obj.items(): add(k, v, 'src')
# 2) les listes de la version anglaise, dans l'ordre de gen.py
lots = [('all.json', ['t1.txt', 't2.txt', 't3.txt', 't4.txt']), ('play_tpl.json', ['t5.txt'])] + [(f'k{n}.json', [f't{n}.txt']) for n in range(6, 40) if os.path.exists(os.path.join(LG, f'k{n}.json'))]
for keysf, files in lots:
    K = json.load(open(os.path.join(LG, keysf), encoding='utf-8'))
    tr, extra = readt(files)
    for n, k in enumerate(K):
        kk, src = (k[0], k[1]) if isinstance(k, list) else (k, keysf)
        v = tr.get(n)
        if v is None: continue
        add(kk, kk if v == '=' else v, src)
    for a, b in extra: add(a, b, 'x:' + files[0])
# on garde l'ordre d'une liste déjà traduite en partie
p = os.path.join(ICI, 'cles.json')
if os.path.exists(p):
    old = json.load(open(p, encoding='utf-8')); pos = {e[0]: n for n, e in enumerate(old)}
    keep = [None] * len(old); new = []
    for e in out:
        if e[0] in pos: keep[pos[e[0]]] = e
        else: new.append(e)
    out = [e if e is not None else old[n] for n, e in enumerate(keep)] + new
json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(out), 'textes ;', sum(len(e[0]) for e in out), 'caractères')
