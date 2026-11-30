import json
def readt(files):
  tr={}; extra=[]
  for f in files:
    for ln in open(f,encoding='utf-8'):
      ln=ln.rstrip('\n')
      if not ln.strip(): continue
      if ln.startswith('X|'):
        _,a,b=ln.split('|',2); extra.append((a,b)); continue
      n,v=ln.split('|',1); n=int(n); assert n not in tr,(f,n); tr[n]=v
  return tr,extra
D={}
for keysf,files in [('all.json',['t1.txt','t2.txt','t3.txt','t4.txt']),('play_tpl.json',['t5.txt'])]+[(f'k{n}.json',[f't{n}.txt']) for n in range(6,20) if __import__('os').path.exists(f'/tmp/lg/k{n}.json')]:
  K=json.load(open(keysf)); K=[k[0] if isinstance(k,list) else k for k in K]
  tr,extra=readt(files)
  miss=[i for i in range(len(K)) if i not in tr]; assert not miss,(keysf,miss[:10])
  for i,k in enumerate(K):
    v=tr[i]
    if v=='-': continue
    if v=='=': v=k
    D.setdefault(k,v)
  for a,b in extra: D.setdefault(a,b)
bad=[(k,v) for k,v in D.items() if k.count('#')!=v.count('#') or k.count('@')!=v.count('@')]
assert not bad,bad[:5]
open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','src','langue_en.js'),'w',encoding='utf-8').write('/* Version anglaise : l’interface. Clé = texte français normalisé (# = un nombre, @ = un nom de plat, d’ingrédient ou de voisin), valeur = anglais. */\nconst EN_UI='+json.dumps(D,ensure_ascii=False,indent=0).replace('\n','')+';\n')
print('dict',len(D))
