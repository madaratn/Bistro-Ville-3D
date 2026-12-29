// Chez Odette : le serveur du classement (Cloudflare Workers et base D1). Noms de bistrots, scores et aménagements : pas de compte, pas de messages.
//   POST   /api/score   {s,n,lv,p,wk,ic}   ma fiche de la semaine ; rend le classement
//   POST   /api/top     {s?}            le classement seul
//   POST   /api/plan    {s,d}           l'aménagement de mon bistrot (meubles, sols, murs, tapis), pour qu'on puisse le visiter
//   POST   /api/visite  {s,id}          l'aménagement d'un bistrot du classement
//   POST   /api/retrait {s}             efface ma fiche et mon aménagement
//   POST   /api/signale {s,id}          signale un nom ; à trois signalements de joueurs différents, il est remplacé par « Bistrot »
// s : une clé au hasard gardée dans la partie du joueur. La base n'en garde que l'empreinte. Ni adresse IP, ni prénom, ni appareil.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Max-Age': '86400' };
const TOP = 50, JOURS = 45, PAUSE = 20e3, SIGNALEMENTS = 3;
const rend = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS } });
export const semaine = t => 'w' + Math.floor((t / 864e5 + 3) / 7);      // la même que mpWk (src/ville.js)
const INTERDITS = ['putain', 'connard', 'connasse', 'salope', 'encule', 'nique', 'pute', 'bite', 'negre', 'nazi', 'hitler', 'fuck', 'shit', 'cunt', 'bitch', 'nigger', 'nigga', 'faggot', 'rape', 'porn', 'puta', 'puto', 'mierda', 'cabron', 'maricon', 'polla'];
// un mot interdit compte s'il est seul (« bite »), ou collé à d'autres quand il est assez long pour ne pas se trouver par hasard dans un vrai nom
export function nomPropre(x) {
  const n = String(x == null ? '' : x).normalize('NFC').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 18);
  const p = n.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[013457@$]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' })[c]);
  const mots = p.split(/[^a-z]+/), colle = p.replace(/[^a-z]/g, '');
  if (!n || /https?:|www\.|\.(com|fr|net|org)\b|\d{6,}/i.test(n)) return 'Bistrot';
  return INTERDITS.some(m => mots.includes(m) || mots.includes(m + 's') || (m.length >= 6 && colle.includes(m))) ? 'Bistrot' : n;
}
async function empreinte(s) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('odette:' + s)); return [...new Uint8Array(h)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join(''); }
const entier = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, Math.floor(v))) : a;
// un aménagement ne contient que des nombres et des noms de meubles du jeu : tout le reste est jeté, aucun texte libre ne passe
const PLAN = 24000, mot = v => typeof v === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,23}$/.test(v), nb = v => Number.isInteger(v) && v >= 0 && v < 500;
export function planPropre(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.furn)) return null;
  const objets = (L, max) => (Array.isArray(L) ? L : []).slice(0, max).filter(f => Array.isArray(f) && f.length === 4 && mot(f[0]) && f.slice(1).every(nb));
  const paires = (o, cle, ok, max) => Object.fromEntries((o && typeof o === 'object' ? Object.entries(o) : []).filter(([k, v]) => cle.test(k) && ok(v)).slice(0, max));
  const k = d.kz && typeof d.kz === 'object' && mot(d.kz.c) && nb(d.kz.w) && nb(d.kz.d) ? { c: d.kz.c, w: d.kz.w, d: d.kz.d } : null, murs = d.wallObj && typeof d.wallObj === 'object' ? d.wallObj : {};
  const mur = o => paires(o, /^\d{1,2}$/, v => v === null || mot(v), 20);
  return { v: 1, size: entier(d.size, 8, 16), floor: entier(d.floor, 0, 499), wall: entier(d.wall, 0, 499), kz: k, tiles: paires(d.tiles, /^\d{1,2},\d{1,2}$/, nb, 256), wallObj: { N: mur(murs.N), W: mur(murs.W) }, rugs: objets(d.rugs, 40), furn: objets(d.furn, 400) };
}
let pret = null;
const prepare = db => pret || (pret = db.batch([
  db.prepare('CREATE TABLE IF NOT EXISTS joueurs (id TEXT PRIMARY KEY, n TEXT NOT NULL, ic TEXT NOT NULL, lv INTEGER NOT NULL, p INTEGER NOT NULL, wk TEXT NOT NULL, vu INTEGER NOT NULL, cache INTEGER NOT NULL DEFAULT 0)'),
  db.prepare('CREATE INDEX IF NOT EXISTS rang ON joueurs (wk, p DESC, id)'),
  db.prepare('CREATE TABLE IF NOT EXISTS plans (id TEXT PRIMARY KEY, d TEXT NOT NULL, t INTEGER NOT NULL)'),
  db.prepare('CREATE TABLE IF NOT EXISTS signalements (id TEXT NOT NULL, par TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (id, par))'),
]).catch(e => { pret = null; throw e; }));
async function classement(db, wk, moi) {
  const L = (await db.prepare('SELECT id,n,ic,lv,p,cache,EXISTS(SELECT 1 FROM plans WHERE plans.id=joueurs.id) AS v FROM joueurs WHERE wk=? ORDER BY p DESC, id LIMIT ?').bind(wk, TOP).all()).results;
  const o = { wk, top: L.map(x => ({ id: x.id, n: x.cache ? 'Bistrot' : x.n, ic: x.ic, lv: x.lv, p: x.p, ...(x.v ? { v: 1 } : {}), ...(x.id === moi ? { me: 1 } : {}) })) };
  if (moi) {
    const m = await db.prepare('SELECT id,n,ic,lv,p,cache,EXISTS(SELECT 1 FROM plans WHERE plans.id=joueurs.id) AS v FROM joueurs WHERE id=? AND wk=?').bind(moi, wk).first();
    if (m) { const i = L.findIndex(x => x.id === moi), r = i >= 0 ? i + 1 : (await db.prepare('SELECT COUNT(*) AS c FROM joueurs WHERE wk=? AND (p>? OR (p=? AND id<?))').bind(wk, m.p, m.p, moi).first()).c + 1; o.moi = { rang: r, n: m.cache ? 'Bistrot' : m.n, ic: m.ic, lv: m.lv, p: m.p, ...(m.v ? { v: 1 } : {}) }; }
  }
  return o;
}
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const ou = new URL(req.url).pathname, db = env.DB;
    if (req.method === 'GET' && ou === '/') return rend({ jeu: 'Chez Odette', serveur: 'classement v1' });
    if (req.method !== 'POST') return rend({ error: 'inconnu' }, 404);
    try {
      const txt = await req.text(); if (txt.length > (ou === '/api/plan' ? PLAN : 1000)) return rend({ error: 'trop gros' }, 413);
      let b; try { b = JSON.parse(txt); } catch { b = null; } if (!b || typeof b !== 'object') return rend({ error: 'demande' }, 400);
      const cle = typeof b.s === 'string' && /^[0-9a-f]{32,64}$/.test(b.s), t = Date.now(), wk = semaine(t);
      if (!cle && !(ou === '/api/top' && b.s === undefined)) return rend({ error: 'clé' }, 400);
      await prepare(db); const moi = cle ? await empreinte(b.s) : null;
      if (ou === '/api/top') return rend(await classement(db, wk, moi));
      if (ou === '/api/retrait') { await db.batch([db.prepare('DELETE FROM joueurs WHERE id=?').bind(moi), db.prepare('DELETE FROM plans WHERE id=?').bind(moi), db.prepare('DELETE FROM signalements WHERE id=? OR par=?').bind(moi, moi)]); return rend({ ok: true }); }
      if (ou === '/api/plan') {
        const d = planPropre(b.d); if (!d) return rend({ error: 'plan' }, 400);
        const v = await db.prepare('SELECT t FROM plans WHERE id=?').bind(moi).first(); if (v && t - v.t < PAUSE) return rend({ error: 'attends' }, 429);
        // il faut participer soi-même : sans fiche, rien n'est gardé
        const w = await db.prepare('INSERT INTO plans (id,d,t) SELECT id,?,? FROM joueurs WHERE id=? ON CONFLICT(id) DO UPDATE SET d=excluded.d, t=excluded.t').bind(JSON.stringify(d), t, moi).run();
        return w.changes === 0 || (w.meta && w.meta.changes === 0) ? rend({ error: 'joueur' }, 403) : rend({ ok: true });
      }
      if (ou === '/api/visite') {
        if (typeof b.id !== 'string' || !/^[0-9a-f]{24}$/.test(b.id)) return rend({ error: 'joueur' }, 400);
        const v = await db.prepare('SELECT d FROM plans WHERE id=?').bind(b.id).first(); return v ? rend({ d: JSON.parse(v.d) }) : rend({ error: 'joueur' }, 404);
      }
      if (ou === '/api/signale') {
        if (typeof b.id !== 'string' || !/^[0-9a-f]{24}$/.test(b.id) || b.id === moi) return rend({ error: 'joueur' }, 400);
        if (!await db.prepare('SELECT 1 AS x FROM joueurs WHERE id=?').bind(moi).first()) return rend({ error: 'joueur' }, 403);      // il faut participer soi-même
        await db.prepare('INSERT OR IGNORE INTO signalements (id,par,t) SELECT id,?,? FROM joueurs WHERE id=?').bind(moi, t, b.id).run();
        const c = (await db.prepare('SELECT COUNT(*) AS c FROM signalements WHERE id=?').bind(b.id).first()).c;
        if (c >= SIGNALEMENTS) await db.prepare('UPDATE joueurs SET cache=1 WHERE id=?').bind(b.id).run();
        return rend({ ok: true });
      }
      if (ou === '/api/score') {
        const v = await db.prepare('SELECT p,wk,vu,n,lv FROM joueurs WHERE id=?').bind(moi).first(), n = nomPropre(b.n), lv = entier(b.lv, 1, 99), ic = /^[tbp][1-9]$/.test(b.ic) ? b.ic : 't1';      // ic : une des icônes du jeu, jamais une image
        let p = b.wk === wk ? entier(b.p, 0, 60000) : 0;      // l'horloge du serveur fait foi : une autre semaine repart de zéro
        // pas de bond : un point par client servi, donc au plus un par seconde écoulée (et 600 d'avance pour les premiers envois)
        const base = v && v.wk === wk ? v.p : 0, dt = v ? (t - v.vu) / 1000 : 0; p = Math.min(p, base + 600 + Math.floor(Math.min(dt, 6 * 864e2)));
        if (!v || v.wk !== wk || t - v.vu >= (v.n !== n ? 3e3 : PAUSE)) await db.prepare('INSERT INTO joueurs (id,n,ic,lv,p,wk,vu) VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET cache=CASE WHEN n=excluded.n THEN cache ELSE 0 END, n=excluded.n, ic=excluded.ic, lv=excluded.lv, p=excluded.p, wk=excluded.wk, vu=excluded.vu').bind(moi, n, ic, lv, p, wk, t).run();
        return rend(await classement(db, wk, moi));
      }
      return rend({ error: 'inconnu' }, 404);
    } catch (e) { console.error(e); return rend({ error: 'serveur' }, 500); }
  },
  // chaque nuit : les fiches muettes depuis 45 jours disparaissent
  async scheduled(ev, env) { await prepare(env.DB); const lim = Date.now() - JOURS * 864e5; await env.DB.batch([env.DB.prepare('DELETE FROM joueurs WHERE vu<?').bind(lim), env.DB.prepare('DELETE FROM plans WHERE id NOT IN (SELECT id FROM joueurs)'), env.DB.prepare('DELETE FROM signalements WHERE t<? OR id NOT IN (SELECT id FROM joueurs)').bind(lim)]); },
};
