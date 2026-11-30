"""Extrait les textes affichables du code du jeu (chaînes, gabarits `...${x}...`, HTML).
Chaque morceau de texte entre deux balises devient une entrée ; ${...} devient # (un nombre ou un nom).
Usage : python3 textes.py fichier1.js fichier2.js ... > textes.json
"""
import json, re, sys

REGEX_PREV = set('(,=:[!&|?{};+-*%~^<>')

def scan(s):
    """Renvoie la liste des littéraux : (texte_avec_\\x00_pour_les_${}, est_un_gabarit)."""
    out = []
    n = len(s)

    def read_quoted(i, q):
        j = i + 1; buf = []
        while j < n and s[j] != q:
            if s[j] == '\\' and j + 1 < n:
                buf.append(s[j:j + 2]); j += 2; continue
            if s[j] == '\n':
                break
            buf.append(s[j]); j += 1
        return j + 1, ''.join(buf)

    def read_regex(i):
        j = i + 1; cls = False
        while j < n:
            c = s[j]
            if c == '\\':
                j += 2; continue
            if c == '[': cls = True
            elif c == ']': cls = False
            elif c == '/' and not cls: break
            elif c == '\n': break
            j += 1
        j += 1
        while j < n and s[j].isalpha():
            j += 1
        return j

    def read_template(i):
        # i sur le ` ouvrant ; renvoie (fin, texte avec \x00 à la place des ${...})
        j = i + 1; buf = []
        while j < n and s[j] != '`':
            if s[j] == '\\' and j + 1 < n:
                buf.append(s[j:j + 2]); j += 2; continue
            if s[j] == '$' and j + 1 < n and s[j + 1] == '{':
                j = read_code(j + 2, '}')
                buf.append('\x00'); continue
            buf.append(s[j]); j += 1
        return j + 1, ''.join(buf)

    def read_code(i, stop):
        # lit du code jusqu'au `stop` équilibré ; enregistre les littéraux rencontrés
        depth = 0; j = i; prev = '('
        while j < n:
            c = s[j]
            if c in '([{':
                depth += 1
            elif c in ')]}':
                if depth == 0 and c == stop:
                    return j + 1
                depth -= 1
            if c == '/' and j + 1 < n and s[j + 1] == '/':
                k = s.find('\n', j); j = n if k < 0 else k; continue
            if c == '/' and j + 1 < n and s[j + 1] == '*':
                k = s.find('*/', j + 2); j = n if k < 0 else k + 2; continue
            if c in '\'"':
                j, t = read_quoted(j, c); out.append((t, False)); prev = 'x'; continue
            if c == '`':
                j, t = read_template(j); out.append((t, True)); prev = 'x'; continue
            if c == '/' and (prev in REGEX_PREV or prev == ''):
                j = read_regex(j); prev = 'x'; continue
            if not c.isspace():
                prev = c
                # « return /re/ »
                if c.isalpha():
                    m = re.match(r'[A-Za-z_$][\w$]*', s[j:])
                    if m:
                        w = m.group(0); j += len(w)
                        prev = '(' if w in ('return', 'typeof', 'case', 'in', 'of') else 'x'
                        continue
            j += 1
        return j

    read_code(0, None)
    return out

def unesc(t):
    return re.sub(r"\\(u[0-9a-fA-F]{4}|.)", lambda m: chr(int(m.group(1)[1:], 16)) if m.group(1).startswith('u') and len(m.group(1)) == 5 else {'n': '\n', 't': '\t'}.get(m.group(1), m.group(1)), t)

FR = re.compile(r"\b(le|la|les|un|une|des|du|de|et|ton|ta|tes|ton|pour|avec|sans|est|sont|pas|plus|au|aux|ce|cette|qui|que|dans|sur|tu|vous|il|elle|mon|ma|mes|on|ne|en)\b|[éèêàùçôîûœ]", re.I)
CODE = re.compile(r"(^[#.][\w-]+$)|(?<!\s);|(?<!\s)=(?!\s)|=>|\bfunction\b|\bvar\(|px\b|rgba?\(|#[0-9a-f]{3,6}\b|^[\w./-]+$|\.(png|jpg|js|json|html|svg|mp3)\b", re.I)

def fragment(raw):
    # morceau d'une phrase recollée avec + : il ne s'affiche jamais seul (le texte complet est vérifié en jeu)
    if '<' in raw and '>' in raw:
        return False
    r = raw.replace('\\u00a0', ' ')
    return bool(re.match(r'^[\s,.;:)\]»]', r) or re.search(r'[\s(«:+−×\[]$', r) or re.match(r'^[a-zà-ÿ]', r.strip()) and len(r.split()) <= 3)

def segments(lit, tpl):
    if not tpl and fragment(unesc(lit)):
        return
    t = unesc(lit)
    if tpl:
        t = t.replace('\x00', '#')
    parts = re.split(r'<[^<>]*>', t)
    for p in parts:
        p = re.sub(r'\s+', ' ', p.replace(' ', ' ').replace(' ', ' ')).strip()
        p = re.sub(r'&nbsp;|&thinsp;', ' ', p).strip()
        if len(p) < 3 or not re.search('[a-zà-ÿ]{2}|[A-ZÀ-Ý]{3}', p):
            continue
        if re.fullmatch(r'[#\s\W\d]*', p):
            continue
        if CODE.search(p.replace('{{', '').replace('}}', '')) and '{{' not in p:
            continue
        if not FR.search(p):
            continue
        yield p

def main(files):
    res = []; seen = set()
    for f in files:
        try:
            src = open(f, encoding='utf-8').read()
        except Exception:
            continue
        if f.endswith('.html'):
            m = re.findall(r'<script[^>]*>(.*?)</script>', src, re.S)
            src = '\n'.join(m)
        for lit, tpl in scan(src):
            for p in segments(lit, tpl):
                if p in seen:
                    continue
                seen.add(p); res.append([p, f.split('/')[-1]])
    json.dump(res, sys.stdout, ensure_ascii=False)

if __name__ == '__main__':
    main(sys.argv[1:])
