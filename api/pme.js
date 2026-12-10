// QualiBox PME : comptes et espaces en ligne (une entreprise = un espace).
import { neon } from '@neondatabase/serverless';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const sql = globalThis.__qbSql || neon(process.env.DATABASE_URL || 'postgresql://absent@localhost/absent');
const SECRET = process.env.QB_SECRET || '';
const DUREE = 60 * 60 * 24 * 30; // 30 jours
const TAILLE_MAX = 4_000_000;
const ADMINS = String(process.env.QB_ADMINS || 'angejacques99@gmail.com').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);

const b64 = (b) => Buffer.from(b).toString('base64url');
const signer = (txt) => createHmac('sha256', SECRET).update(txt).digest('base64url');
function jeton(id) {
  const corps = b64(JSON.stringify({ id, exp: Math.floor(Date.now() / 1000) + DUREE }));
  return `${corps}.${signer(corps)}`;
}
function lireJeton(req) {
  const t = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const [corps, sig] = t.split('.');
  if (!corps || !sig || !SECRET) return null;
  const attendu = Buffer.from(signer(corps)); const recu = Buffer.from(sig);
  if (attendu.length !== recu.length || !timingSafeEqual(attendu, recu)) return null;
  try { const p = JSON.parse(Buffer.from(corps, 'base64url').toString()); return p.exp > Date.now() / 1000 ? p.id : null; } catch { return null; }
}
const hacher = (mdp) => { const sel = randomBytes(16).toString('hex'); return `${sel}:${scryptSync(mdp, sel, 64).toString('hex')}`; };
const verifier = (mdp, h) => { const [sel, v] = String(h).split(':'); if (!sel || !v) return false; const a = scryptSync(mdp, sel, 64); const b = Buffer.from(v, 'hex'); return a.length === b.length && timingSafeEqual(a, b); };
const email = (e) => String(e || '').trim().toLowerCase();
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 200;
const nomDe = (d) => String(d?.profil?.nom || 'Entreprise sans nom').slice(0, 200);

async function role(espace, compte) {
  const r = await sql`SELECT role FROM acces WHERE espace_id = ${espace} AND compte_id = ${compte}`;
  return r[0]?.role || null;
}
async function rattacherInvitations(compte, mail) {
  await sql`INSERT INTO acces (espace_id, compte_id, role) SELECT espace_id, ${compte}, role FROM invitations WHERE email = ${mail} ON CONFLICT DO NOTHING`;
  await sql`DELETE FROM invitations WHERE email = ${mail}`;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const action = String(req.query.action || '');
  const corps = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const envoyer = (code, data) => res.status(code).json(data);
  try {
    if (!process.env.DATABASE_URL || !SECRET) return envoyer(503, { erreur: 'Service en ligne non configuré.' });

    if (action === 'inscription' && req.method === 'POST') {
      const mail = email(corps.email); const mdp = String(corps.mdp || '');
      if (!emailOk(mail)) return envoyer(400, { erreur: 'Adresse e-mail invalide.' });
      if (mdp.length < 8) return envoyer(400, { erreur: 'Le mot de passe doit faire au moins 8 caractères.' });
      const deja = await sql`SELECT 1 FROM comptes WHERE email = ${mail}`;
      if (deja.length) return envoyer(409, { erreur: 'Un compte existe déjà avec cette adresse. Connectez-vous.' });
      const [c] = await sql`INSERT INTO comptes (email, nom, hash) VALUES (${mail}, ${String(corps.nom || '').slice(0, 120)}, ${hacher(mdp)}) RETURNING id, email, nom`;
      await rattacherInvitations(c.id, mail);
      return envoyer(200, { jeton: jeton(c.id), compte: { ...c, admin: ADMINS.includes(c.email) } });
    }
    if (action === 'connexion' && req.method === 'POST') {
      const mail = email(corps.email);
      const [c] = await sql`SELECT id, email, nom, hash FROM comptes WHERE email = ${mail}`;
      if (!c || !verifier(String(corps.mdp || ''), c.hash)) return envoyer(401, { erreur: 'E-mail ou mot de passe incorrect.' });
      await rattacherInvitations(c.id, mail);
      return envoyer(200, { jeton: jeton(c.id), compte: { id: c.id, email: c.email, nom: c.nom, admin: ADMINS.includes(c.email) } });
    }

    const moi = lireJeton(req);
    if (!moi) return envoyer(401, { erreur: 'Session expirée. Reconnectez-vous.' });

    if (action === 'moi') {
      const [c] = await sql`SELECT id, email, nom FROM comptes WHERE id = ${moi}`;
      if (!c) return envoyer(401, { erreur: 'Compte introuvable.' });
      const espaces = await sql`SELECT e.id, e.nom, e.maj_le, e.version, a.role FROM acces a JOIN espaces e ON e.id = a.espace_id WHERE a.compte_id = ${moi} ORDER BY e.nom`;
      return envoyer(200, { compte: { ...c, admin: ADMINS.includes(c.email) }, espaces });
    }

    if (action.startsWith('admin_')) {
      const [c] = await sql`SELECT email FROM comptes WHERE id = ${moi}`;
      if (!c || !ADMINS.includes(c.email)) return envoyer(403, { erreur: 'Réservé à l’administrateur.' });
      if (action === 'admin_vue') {
        const [st] = await sql`SELECT (SELECT count(*) FROM comptes)::int AS comptes, (SELECT count(*) FROM espaces)::int AS entreprises, (SELECT count(*) FROM espaces WHERE maj_le > now() - interval '7 days')::int AS actives7, (SELECT count(*) FROM comptes WHERE cree_le > now() - interval '30 days')::int AS nouveaux30, (SELECT count(*) FROM invitations)::int AS invitations`;
        const comptes = await sql`SELECT c.id, c.email, c.nom, c.cree_le, count(a.espace_id)::int AS entreprises, max(e.maj_le) AS derniere FROM comptes c LEFT JOIN acces a ON a.compte_id = c.id LEFT JOIN espaces e ON e.id = a.espace_id GROUP BY c.id ORDER BY c.cree_le DESC`;
        const entreprises = await sql`SELECT e.id, e.nom, e.data->'profil'->>'activite' AS activite, e.data->'profil'->>'responsable' AS responsable, e.version, e.maj_le, e.cree_le, jsonb_array_length(COALESCE(e.data->'registres', '[]'::jsonb))::int AS registres, jsonb_array_length(COALESCE(e.data->'nc', '[]'::jsonb))::int AS nc, (SELECT string_agg(c.email || ' (' || a.role || ')', ', ' ORDER BY a.role DESC) FROM acces a JOIN comptes c ON c.id = a.compte_id WHERE a.espace_id = e.id) AS membres FROM espaces e ORDER BY e.maj_le DESC`;
        return envoyer(200, { stats: st, comptes, entreprises, admins: ADMINS });
      }
      if (action === 'admin_acces' && req.method === 'POST') {
        const id = String(corps.id || '');
        await sql`INSERT INTO acces (espace_id, compte_id, role) VALUES (${id}, ${moi}, 'qualiticien') ON CONFLICT (espace_id, compte_id) DO NOTHING`;
        return envoyer(200, { ok: true });
      }
      if (action === 'admin_mdp' && req.method === 'POST') {
        const tmp = randomBytes(6).toString('base64url');
        const r2 = await sql`UPDATE comptes SET hash = ${hacher(tmp)} WHERE id = ${String(corps.compte || '')} RETURNING email`;
        if (!r2.length) return envoyer(404, { erreur: 'Compte introuvable.' });
        return envoyer(200, { email: r2[0].email, mdp: tmp });
      }
      if (action === 'admin_suppr_compte' && req.method === 'POST') {
        if (String(corps.compte) === moi) return envoyer(400, { erreur: 'Vous ne pouvez pas supprimer votre propre compte.' });
        await sql`DELETE FROM comptes WHERE id = ${String(corps.compte || '')}`;
        return envoyer(200, { ok: true });
      }
      if (action === 'admin_suppr_espace' && req.method === 'POST') {
        await sql`DELETE FROM espaces WHERE id = ${String(corps.id || '')}`;
        return envoyer(200, { ok: true });
      }
      return envoyer(404, { erreur: 'Action inconnue.' });
    }
    if (action === 'mdp' && req.method === 'POST') {
      const [c] = await sql`SELECT hash FROM comptes WHERE id = ${moi}`;
      if (!c || !verifier(String(corps.ancien || ''), c.hash)) return envoyer(401, { erreur: 'Mot de passe actuel incorrect.' });
      if (String(corps.nouveau || '').length < 8) return envoyer(400, { erreur: 'Le nouveau mot de passe doit faire au moins 8 caractères.' });
      await sql`UPDATE comptes SET hash = ${hacher(String(corps.nouveau))} WHERE id = ${moi}`;
      return envoyer(200, { ok: true });
    }
    if (action === 'creer' && req.method === 'POST') {
      const data = corps.data || {};
      if (JSON.stringify(data).length > TAILLE_MAX) return envoyer(413, { erreur: 'Données trop volumineuses.' });
      const [e] = await sql`INSERT INTO espaces (nom, data, cree_par, maj_par) VALUES (${nomDe(data)}, ${JSON.stringify(data)}::jsonb, ${moi}, ${moi}) RETURNING id, nom, version, maj_le`;
      await sql`INSERT INTO acces (espace_id, compte_id, role) VALUES (${e.id}, ${moi}, 'qualiticien')`;
      return envoyer(200, { ...e, role: 'qualiticien' });
    }

    const id = String(corps.id || req.query.id || '');
    if (!/^[0-9a-f-]{36}$/.test(id)) return envoyer(400, { erreur: 'Espace inconnu.' });
    const r = await role(id, moi);
    if (!r) return envoyer(403, { erreur: 'Vous n’avez pas accès à cette entreprise.' });

    if (action === 'lire') {
      const [e] = await sql`SELECT id, nom, data, version, maj_le FROM espaces WHERE id = ${id}`;
      return envoyer(200, { ...e, role: r });
    }
    if (action === 'enregistrer' && req.method === 'POST') {
      const data = corps.data || {};
      if (JSON.stringify(data).length > TAILLE_MAX) return envoyer(413, { erreur: 'Données trop volumineuses.' });
      const v = Number(corps.version) || 0;
      const maj = await sql`UPDATE espaces SET data = ${JSON.stringify(data)}::jsonb, nom = ${nomDe(data)}, version = version + 1, maj_le = now(), maj_par = ${moi} WHERE id = ${id} AND version = ${v} RETURNING version, maj_le`;
      if (!maj.length) {
        const [e] = await sql`SELECT data, version, maj_le FROM espaces WHERE id = ${id}`;
        return envoyer(409, { erreur: 'Quelqu’un a modifié cette entreprise entre-temps.', ...e });
      }
      return envoyer(200, maj[0]);
    }
    if (action === 'membres') {
      const membres = await sql`SELECT c.email, c.nom, a.role, false AS attente FROM acces a JOIN comptes c ON c.id = a.compte_id WHERE a.espace_id = ${id} UNION ALL SELECT email, '' AS nom, role, true AS attente FROM invitations WHERE espace_id = ${id} ORDER BY role, email`;
      return envoyer(200, { membres });
    }
    if (r !== 'qualiticien') return envoyer(403, { erreur: 'Seul le qualiticien peut gérer les accès.' });
    if (action === 'partager' && req.method === 'POST') {
      const mail = email(corps.email); const rl = corps.role === 'qualiticien' ? 'qualiticien' : 'client';
      if (!emailOk(mail)) return envoyer(400, { erreur: 'Adresse e-mail invalide.' });
      const [c] = await sql`SELECT id FROM comptes WHERE email = ${mail}`;
      if (c) await sql`INSERT INTO acces (espace_id, compte_id, role) VALUES (${id}, ${c.id}, ${rl}) ON CONFLICT (espace_id, compte_id) DO UPDATE SET role = ${rl}`;
      else await sql`INSERT INTO invitations (espace_id, email, role) VALUES (${id}, ${mail}, ${rl}) ON CONFLICT (espace_id, email) DO UPDATE SET role = ${rl}`;
      return envoyer(200, { ok: true, attente: !c });
    }
    if (action === 'retirer' && req.method === 'POST') {
      const mail = email(corps.email);
      const [c] = await sql`SELECT id FROM comptes WHERE email = ${mail}`;
      if (c && c.id === moi) return envoyer(400, { erreur: 'Vous ne pouvez pas retirer votre propre accès.' });
      if (c) await sql`DELETE FROM acces WHERE espace_id = ${id} AND compte_id = ${c.id}`;
      await sql`DELETE FROM invitations WHERE espace_id = ${id} AND email = ${mail}`;
      return envoyer(200, { ok: true });
    }
    if (action === 'supprimer' && req.method === 'POST') {
      await sql`DELETE FROM espaces WHERE id = ${id}`;
      return envoyer(200, { ok: true });
    }
    return envoyer(404, { erreur: 'Action inconnue.' });
  } catch (e) {
    console.error('api/pme', action, e);
    return envoyer(500, { erreur: 'Erreur du serveur. Réessayez dans un instant.' });
  }
}
