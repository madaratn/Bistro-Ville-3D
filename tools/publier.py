#!/usr/bin/env python3
"""Publie le jeu construit : copie www/index.html à la racine du dépôt (la page servie par GitHub Pages) et écrit
version.json à côté.

    python3 src/build3d.py && python3 tools/publier.py

version.json est ce que lit l'appli Android pour se mettre à jour toute seule (src/maj_noyau.js) :
  v        le numéro de version de index.html
  taille   sa taille en octets
  sha256   son empreinte : l'appli refuse un téléchargement qui ne lui correspond pas
  apk      la version minimale de l'appli installée que demande cette version du jeu (vide : aucune)
  date     le jour de la publication

Règle : un contenu différent demande un numéro de version différent. Une appli déjà passée à une version ne la
retélécharge pas ; publier deux contenus sous le même numéro laisserait donc des téléphones sur l'ancien.
Le script refuse de publier, sous le numéro du dernier commit, un index.html qui a changé.
"""
import datetime, hashlib, json, os, re, shutil, subprocess, sys

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(RACINE, 'www', 'index.html')
DEST = os.path.join(RACINE, 'index.html')
FICHE = os.path.join(RACINE, 'version.json')
# À remplir seulement si le jeu se met à dépendre d'un changement de l'appli elle-même (nouveau module natif, par exemple) :
# le numéro de la première version dont l'APK convient, « 0.99.40 ». Les applis plus anciennes n'installeront pas cette version
# et diront au joueur d'installer la nouvelle appli. Vide : toutes les applis conviennent.
APK_MIN = ''


def version(page):
    m = re.search(rb'var V="([0-9.]+)"/\*MAJ_V\*/', page)
    return m.group(1).decode() if m else None


def cmp(a, b):
    x = [int(n) for n in a.split('.')]; y = [int(n) for n in b.split('.')]
    n = max(len(x), len(y)); x += [0] * (n - len(x)); y += [0] * (n - len(y))
    return (x > y) - (x < y)


def main():
    page = open(SRC, 'rb').read()
    v = version(page)
    if not v:
        sys.exit('www/index.html : numéro de version introuvable (le noyau des mises à jour manque).')
    if b'__MAJ_' in page or b'window.__dbg' in page:
        sys.exit('www/index.html est une version de test : reconstruire avec « python3 src/build3d.py ».')
    aff = re.search(rb'prototype v([0-9.]+)', page)      # le numéro affiché en bas de Réglages → Partie
    if not aff or aff.group(1).decode() != v:
        sys.exit('www/index.html : le numéro affiché dans le jeu ne correspond pas à celui des mises à jour.')
    f = {'v': v, 'taille': len(page), 'sha256': hashlib.sha256(page).hexdigest(), 'apk': APK_MIN, 'date': datetime.date.today().isoformat()}
    try:
        publie = json.loads(subprocess.run(['git', 'show', 'HEAD:version.json'], cwd=RACINE, capture_output=True, check=True).stdout)
    except Exception:
        publie = None      # première publication avec version.json
    if publie and isinstance(publie.get('v'), str):
        if cmp(v, publie['v']) < 0:
            sys.exit('La version %s est plus ancienne que la version publiée (%s).' % (v, publie['v']))
        if publie['v'] == v and publie.get('sha256') != f['sha256']:
            sys.exit('La version %s est déjà publiée avec un autre contenu : changer le numéro de version (src/build3d.py), reconstruire, puis relancer.' % v)
        if publie['v'] == v:
            f['date'] = publie.get('date', f['date'])      # même contenu : la fiche ne change pas
    shutil.copyfile(SRC, DEST)
    with open(FICHE, 'w', encoding='utf-8') as o:
        o.write(json.dumps(f, ensure_ascii=False, indent=1) + '\n')
    print('publié : version %s, %d octets, sha256 %s…' % (v, f['taille'], f['sha256'][:12]))


if __name__ == '__main__':
    main()
