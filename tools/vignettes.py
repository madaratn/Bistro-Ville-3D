#!/usr/bin/env python3
"""Photographie une fois pour toutes les vignettes du jeu et les range dans src/vignettes.json (images WebP), avec la lumière d'ambiance.

À relancer quand on ajoute ou change un meuble, un objet de mur, un plat, un ingrédient, un personnage de l'histoire, un sol, un mur ou un tapis :
    python3 tools/vignettes.py
puis reconstruire le jeu (python3 src/build3d.py). tests/t_rendu.py prévient quand une image manque ou n'est plus à jour.

Le jeu est ouvert cinq fois (français, anglais, espagnol, un autre nom de restaurant, puis une seconde fois en français pour mesurer le hasard du dessin) :
ce qui change avec la langue est gardé par langue, ce qui change avec le nom (les enseignes) est noté dans « n » et refait sur le téléphone."""
import asyncio, base64, io, json, os, struct, subprocess, sys, tempfile
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(RACINE, 'tests'))
from commun import navigateur, partie, serveur, url, SORTIE   # noqa: E402
from playwright.async_api import async_playwright             # noqa: E402
from PIL import Image, ImageChops                             # noqa: E402

HASARD = "(()=>{ let a=123456789; Math.random=()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; })();"
LIT = "JSON.stringify({t:thumbs,s:SWC,f:Object.fromEntries(Object.entries(foodThumbs).filter(([k])=>!k.startsWith('who:'))),w:Object.fromEntries(Object.entries(foodThumbs).filter(([k,v])=>k.startsWith('who:')&&v.startsWith('data:image/png')).map(([k,v])=>[k.slice(4),v]))})"


# la lumière d'ambiance (src/render3d.js, « envFait ») : la petite image à virgule que le jeu calculait à chaque lancement, relue telle quelle
LUMIERE = """(()=>{ const gl=renderer.getContext(), t=renderer.properties.get(ENV).__webglTexture, fb=gl.createFramebuffer(), N=128, M=256, F=new Float32Array(N*M*4); gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0); gl.readPixels(0,0,N,M,gl.RGBA,gl.FLOAT,F); const err=gl.getError(); gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.deleteFramebuffer(fb); renderer.resetState(); return JSON.stringify({err,v:Array.from(F)}); })()"""


async def photos(p, page, langue, nom, lum=None):
    b = await navigateur(p); ctx = await b.new_context(viewport={'width': 390, 'height': 780}, device_scale_factor=1); pg = await ctx.new_page()
    s = json.loads(partie()); s['name'] = nom; s['lang'] = langue
    await pg.add_init_script(HASARD + "localStorage.setItem('bistroville_v2',%s); localStorage.setItem('bv_lang','%s'); localStorage.setItem('bv_vig','0'); localStorage.setItem('bv_lite','0'); localStorage.setItem('bv_seen97','1');" % (json.dumps(json.dumps(s)), langue))
    await pg.goto(url(page), wait_until='commit')
    await pg.wait_for_function("()=>{ try{ return window.__dbg('thumbsReady&&!BUST.shots&&Object.keys(WHO_LOOK).every(k=>(foodThumbs[\"who:\"+k]||\"\").startsWith(\"data:image/png\"))&&Object.keys(SWC).length>=FLOORS.length+WALLS.length+Object.keys(RUGS).length'); }catch(e){ return false; } }", timeout=240000)
    r = json.loads(await pg.evaluate("c=>window.__dbg(c)", LIT))
    if lum is not None:
        q = json.loads(await pg.evaluate("c=>window.__dbg(c)", LUMIERE)); assert not q['err'] and len(q['v']) == 128 * 256 * 4 and max(q['v']) > .5, 'lumière illisible'
        lum.append(base64.b64encode(struct.pack('<%de' % len(q['v']), *q['v'])).decode())
    await b.close()
    print('  %s, « %s » : %s' % (langue, nom, ', '.join('%d' % len(r[k]) for k in 'tfws')), flush=True)
    return {(g, k): Image.open(io.BytesIO(base64.b64decode(v.split(',', 1)[1]))).convert('RGBA') for g in r for k, v in r[g].items()}


def ecart(a, b):
    """Part des pixels nettement différents entre deux photos (0 à 1)."""
    if a.size != b.size:
        return 1.0
    fond = [Image.alpha_composite(Image.new('RGBA', i.size, (255, 255, 255, 255)), i).convert('RGB') for i in (a, b)]
    h = ImageChops.difference(*fond).convert('L').histogram()
    return sum(h[25:]) / float(a.size[0] * a.size[1])


def webp(im, g):
    o = io.BytesIO(); (im if im.getextrema()[3][0] < 255 else im.convert('RGB')).save(o, 'WEBP', quality=84 if g == 's' else 90, method=6, alpha_quality=90)
    return base64.b64encode(o.getvalue()).decode()


async def main():
    page = os.path.join(tempfile.mkdtemp(dir=SORTIE), 'vignettes.html')
    subprocess.run([sys.executable, 'src/build3d.py'], cwd=RACINE, env=dict(os.environ, DEBUG='1', OUT=page), check=True, stdout=subprocess.DEVNULL)
    serveur()
    async with async_playwright() as p:
        lum = []; fr = await photos(p, page, 'fr', 'Chez Odette', lum); en = await photos(p, page, 'en', 'Chez Odette'); es = await photos(p, page, 'es', 'Chez Odette')
        autre = await photos(p, page, 'fr', 'La Lune Bleue'); bis = await photos(p, page, 'fr', 'Chez Odette')
    os.remove(page)
    SEUIL = .002
    hasard = [k for k in fr if ecart(fr[k], bis[k]) > SEUIL]
    noms = [k for k in fr if k[0] != 'w' and k not in hasard and ecart(fr[k], autre[k]) > SEUIL]      # (un visage ne porte pas le nom du restaurant : une mèche qui respire suffisait à le croire)
    out = {'v': 1, 't': {}, 'f': {}, 'w': {}, 's': {}, 'l': {'en': {}, 'es': {}}, 'n': sorted(k for g, k in noms), 'e': lum[0]}
    assert all(g == 't' for g, k in noms), noms
    for (g, k), im in fr.items():
        out[g][k] = webp(im, g)
    for l, autres in (('en', en), ('es', es)):
        for (g, k), im in autres.items():
            if g != 'w' and (g, k) not in hasard and ecart(fr[(g, k)], im) > SEUIL:
                out['l'][l].setdefault(g, {})[k] = webp(im, g)
    f = os.path.join(RACINE, 'src', 'vignettes.json')
    json.dump(out, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    print('src/vignettes.json : %d images, %.2f Mo' % (sum(len(out[g]) for g in 'tfws'), os.path.getsize(f) / 1048576))
    print('au nom du restaurant : %s' % ' '.join(out['n'])); print('par langue : %s' % {l: sorted(k for g in d.values() for k in g) for l, d in out['l'].items()}); print('changent d’une fois sur l’autre : %s' % ' '.join(sorted(k for g, k in hasard)))
    print('par groupe (Ko) : %s' % {g: round(sum(len(v) for v in out[g].values()) / 1024) for g in 'tfws'})

if __name__ == '__main__':
    asyncio.run(main())
