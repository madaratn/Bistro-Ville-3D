// Extrait du script assemblé toutes les phrases que le jeu peut fabriquer, y compris celles recollées par morceaux
// ('Encore '+n+' bonjours pour devenir '+x), que textes.py laissait de côté.
//   node tools/langue/phrases.js build/main.js > phrases.json     (acorn vient de tests/node_modules)
// Sortie : [[phrase, ligne]…]. Un trou de la phrase est noté {n} (un nombre, c'est sûr) ou {?} (on ne sait pas : nombre, nom, autre texte).
const fs = require('fs'), path = require('path');
const mod = m => require(path.join(__dirname, '..', '..', 'tests', 'node_modules', m));
const acorn = mod('acorn');
const src = fs.readFileSync(process.argv[2], 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
const MAX = 24;   // variantes gardées pour une même phrase (choix « a ? b : c » à l'intérieur)
const NUM = /^(fmt|round|floor|ceil|max|min|abs|toFixed|toLocaleString|parseInt|Number|size|length)$/;
const TRANSPARENT = /^(typoS|lgW|String|scT|esc|cap|lgCap|trim|toUpperCase|toLowerCase|\$html)$/;

const isStr = n => n && ((n.type === 'Literal' && typeof n.value === 'string') || n.type === 'TemplateLiteral' || (n.type === 'BinaryExpression' && n.operator === '+' && (isStr(n.left) || isStr(n.right)))
  || (n.type === 'ConditionalExpression' && (isStr(n.consequent) || isStr(n.alternate))) || (n.type === 'LogicalExpression' && isStr(n.right)));
const nomAppel = n => n.callee.type === 'Identifier' ? n.callee.name : n.callee.type === 'MemberExpression' && !n.callee.computed ? n.callee.property.name : '';
const res = new Map();
// une forme : [texte, {condition: branche prise}] ; deux morceaux qui dépendent de la même condition (« n>1?'s':'' ») prennent la même branche
const F = (t, c) => [t, c || {}];
const croise = (A, B) => { const o = []; for (const a of A) for (const b of B) { let bon = true; for (const k in b[1]) if (k in a[1] && a[1][k] !== b[1][k]) { bon = false; break; } if (!bon) continue; o.push([a[0] + b[0], Object.assign({}, a[1], b[1])]); if (o.length >= MAX) return o; } return o; };
const avec = (L, k, v) => L.filter(f => !(k in f[1]) || f[1][k] === v).map(f => [f[0], Object.assign({}, f[1], { [k]: v })]);
const union = (...L) => { const o = []; const n = Math.max(...L.map(l => l.length)); for (let i = 0; i < n; i++) for (const l of L) if (i < l.length) o.push(l[i]); return o.slice(0, MAX); };
const cle = n => src.slice(n.start, n.end).replace(/\s|\.length|[+()]/g, '').replace(/(>1|!==1|>=2)$/, '~pluriel');

// les formes possibles d'une expression ; les trous sont visités à part (« aVoir »)
function formes(n, portee, aVoir, prof) {
  if (!n) return [F('')];
  if (prof > 14) { aVoir.push(n); return [F('{?}')]; }
  switch (n.type) {
    case 'Literal': return [F(typeof n.value === 'string' ? n.value : typeof n.value === 'number' ? '{n}' : '')];
    case 'TemplateLiteral': { let r = [F(n.quasis[0].value.cooked || '')]; n.expressions.forEach((e, i) => { r = croise(croise(r, formes(e, portee, aVoir, prof + 1)), [F(n.quasis[i + 1].value.cooked || '')]); }); return r; }
    case 'BinaryExpression': if (n.operator === '+' && (isStr(n.left) || isStr(n.right) || portee.texte(n.left) || portee.texte(n.right))) return croise(formes(n.left, portee, aVoir, prof + 1), formes(n.right, portee, aVoir, prof + 1)); aVoir.push(n); return [F('{n}')];
    case 'ConditionalExpression': aVoir.push(n.test); { const k = cle(n.test); return union(avec(formes(n.consequent, portee, aVoir, prof + 1), k, 1), avec(formes(n.alternate, portee, aVoir, prof + 1), k, 0)); };
    case 'LogicalExpression': if (n.operator === '&&') { aVoir.push(n.left); { const k = cle(n.left); return union(avec(formes(n.right, portee, aVoir, prof + 1), k, 1), [F('', { [k]: 0 })]); }; } return union(formes(n.left, portee, aVoir, prof + 1), formes(n.right, portee, aVoir, prof + 1));
    case 'Identifier': { const i = portee.init(n.name); if (i && !portee.vu.has(i)) { portee.vu.add(i); const r = formes(i, portee, [], prof + 1); portee.vu.delete(i); return r; } return [F('{?}')]; }
    case 'UpdateExpression': case 'UnaryExpression': aVoir.push(n); return [F('{n}')];
    case 'CallExpression': { const f = nomAppel(n);
      if (TRANSPARENT.test(f) && n.arguments.length && n.callee.type === 'Identifier') return formes(n.arguments[0], portee, aVoir, prof + 1);
      aVoir.push(n); if (f === 'join') return [F('{h}')]; return [F(NUM.test(f) ? '{n}' : '{?}')]; }
    case 'MemberExpression': aVoir.push(n); return [F(!n.computed && NUM.test(n.property.name) ? '{n}' : '{?}')];
    default: aVoir.push(n); return [F('{?}')];
  }
}
function garde(f, n) {
  for (const [t] of f) {
    if (!/[A-Za-zÀ-ÿ]{2}/.test(t)) continue;
    // une balise coupée par un trou reste une balise ; {h} : une liste de balises fabriquée ailleurs
    for (let p of t.split(/<[^<>]*>|<[^<>]*$|\{h\}|\n/)) {
      p = p.replace(/^[^<>]*">/, '').replace(/&nbsp;|&thinsp;|\s+/g, ' ').replace(/&amp;/g, '&').trim();
      if (!/[A-Za-zÀ-ÿ]{2}/.test(p.replace(/\{.\}/g, ''))) continue;
      if (!res.has(p)) res.set(p, n.loc.start.line);
    }
  }
}
// portées : les « const s = n>1 ? 's' : '' » d'une fonction, pour les remettre à leur place dans la phrase
class Portee {
  constructor(p) { this.p = p; this.m = new Map(); this.vu = p ? p.vu : new Set(); }
  init(k) { for (let s = this; s; s = s.p) if (s.m.has(k)) return s.m.get(k); return null; }
  texte(n) { return n.type === 'Identifier' && !!this.init(n.name); }
}
const FONC = /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression|BlockStatement|Program)$/;
function declare(n, P) {   // les déclarations directes de ce bloc
  const deb = n.type === 'BlockStatement' || n.type === 'Program' ? n.body : n.body && n.body.type === 'BlockStatement' ? n.body.body : [];
  for (const p of n.params || []) for (const id of p.type === 'Identifier' ? [p.name] : []) P.m.set(id, null);
  for (const s of deb) if (s.type === 'VariableDeclaration') for (const d of s.declarations) if (d.id.type === 'Identifier') P.m.set(d.id.name, s.kind === 'const' && isStr(d.init) ? d.init : null);
}
function visite(n, P) {
  if (!n || typeof n.type !== 'string') return;
  if (FONC.test(n.type)) { const Q = new Portee(P); declare(n, Q); P = Q; }
  if (isStr(n)) { const a = []; garde(formes(n, P, a, 0), n); for (const x of a) visite(x, P); return; }
  if (n.type === 'BinaryExpression' && /^[!=]==?$/.test(n.operator)) { for (const x of [n.left, n.right]) if (!isStr(x)) visite(x, P); return; }   // une comparaison n'affiche rien
  if (n.type === 'ImportDeclaration') return;
  for (const k in n) { if (k === 'type' || k === 'loc' || k === 'start' || k === 'end') continue; if ((k === 'key' || k === 'property') && !n.computed) continue; const v = n[k]; if (Array.isArray(v)) for (const x of v) visite(x, P); else if (v && typeof v === 'object') visite(v, P); }
}
visite(ast, null);
process.stdout.write(JSON.stringify([...res]));
