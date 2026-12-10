import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

/* Compte en ligne QualiBox PME : connexion, entreprises, partage, sauvegarde automatique. */
const CLE_SESSION = 'qb:pme:session';
const CLE_ESPACE = 'qb:pme:espace';
const lire = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const ecrire = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* rien */ } };
export const cacheDe = (id) => `qb:pme:cache:${id}`;
const saleDe = (id) => `qb:pme:sale:${id}`;
export const espaceActif = () => lire(CLE_ESPACE);

async function api(action, { jeton, corps, id } = {}) {
  const r = await fetch(`/api/pme?action=${action}${id ? `&id=${id}` : ''}`, {
    method: corps ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}) },
    body: corps ? JSON.stringify(corps) : undefined,
  });
  let data = {};
  try { data = await r.json(); } catch { data = { erreur: 'Service en ligne indisponible.' }; }
  if (!r.ok) { const e = new Error(data.erreur || 'Erreur'); e.code = r.status; e.data = data; throw e; }
  return data;
}

/* Hook : gère la session et la synchronisation de l'état s. */
export function useEnLigne(s, remplacer, toast) {
  const [session, setSession] = useState(() => lire(CLE_SESSION));
  const [espaces, setEspaces] = useState([]);
  const [actif, setActif] = useState(() => lire(CLE_ESPACE));
  const [etat, setEtat] = useState('');
  const ignorer = useRef(true);
  const versionRef = useRef(actif?.version || 0);
  const minuteur = useRef(null);
  const sRef = useRef(s); sRef.current = s;
  const attente = useRef(false);

  const deconnecter = () => { ecrire(CLE_SESSION, null); ecrire(CLE_ESPACE, null); setSession(null); setActif(null); setEspaces([]); setEtat(''); };
  const echec = (e) => { if (e.code === 401) { deconnecter(); toast('Session expirée : reconnectez-vous.'); } else toast(e.message); };

  const rafraichir = async (j = session?.jeton) => {
    if (!j) return [];
    try {
      const r = await api('moi', { jeton: j }); setEspaces(r.espaces);
      setSession((x) => { if (!x || x.compte?.admin === r.compte.admin) return x; const n = { ...x, compte: { ...x.compte, ...r.compte } }; ecrire(CLE_SESSION, n); return n; });
      return r.espaces;
    } catch (e) { echec(e); return []; }
  };
  useEffect(() => { if (session) rafraichir(); /* eslint-disable-next-line */ }, [session?.jeton]);

  const ouvrir = async (id, j = session?.jeton) => {
    setEtat('Chargement…');
    try {
      const e = await api('lire', { jeton: j, id });
      const a = { id: e.id, nom: e.nom, role: e.role, version: e.version };
      versionRef.current = e.version; ecrire(CLE_ESPACE, a); setActif(a);
      const base = lire(saleDe(id)); const cache = lire(cacheDe(id));
      if (base === e.version && cache) { ignorer.current = false; remplacer(cache); setEtat('Envoi des dernières modifications…'); }
      else { ecrire(saleDe(id), null); ignorer.current = true; remplacer(e.data); setEtat('Enregistré en ligne'); }
    } catch (err) { setEtat(''); echec(err); }
  };
  useEffect(() => { if (session && actif?.id) ouvrir(actif.id); /* eslint-disable-next-line */ }, []);

  // Sauvegarde automatique, 1,5 s après la dernière modification.
  useEffect(() => {
    if (!session || !actif?.id) return undefined;
    try { localStorage.setItem(cacheDe(actif.id), JSON.stringify(s)); } catch { /* plein */ }
    if (ignorer.current) { ignorer.current = false; return undefined; }
    setEtat('Modifications en attente…');
    ecrire(saleDe(actif.id), versionRef.current); attente.current = true;
    clearTimeout(minuteur.current);
    minuteur.current = setTimeout(async () => {
      setEtat('Enregistrement…');
      try {
        const r = await api('enregistrer', { jeton: session.jeton, corps: { id: actif.id, version: versionRef.current, data: s } });
        versionRef.current = r.version; ecrire(CLE_ESPACE, { ...actif, version: r.version, nom: s.profil?.nom || actif.nom });
        setEspaces((l) => l.map((x) => (x.id === actif.id ? { ...x, nom: s.profil?.nom || x.nom } : x)));
        if (sRef.current === s) { ecrire(saleDe(actif.id), null); attente.current = false; setEtat('Enregistré en ligne'); }
      } catch (e) {
        if (e.code === 409) { ecrire(saleDe(actif.id), null); attente.current = false; versionRef.current = e.data.version; ignorer.current = true; remplacer(e.data.data); setEtat('Version la plus récente chargée'); toast('Quelqu’un a modifié cette entreprise en même temps : la dernière version a été chargée.'); }
        else if (e.code === 401) echec(e);
        else setEtat('Hors ligne : sera renvoyé à la prochaine modification');
      }
    }, 1500);
    return () => clearTimeout(minuteur.current);
    // eslint-disable-next-line
  }, [s]);

  // Fermeture de la page : envoi immédiat de ce qui reste.
  useEffect(() => {
    const partir = () => {
      if (!attente.current || !session || !actif?.id) return;
      try { fetch('/api/pme?action=enregistrer', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.jeton}` }, body: JSON.stringify({ id: actif.id, version: versionRef.current, data: sRef.current }) }); } catch { /* le cache local prendra le relais */ }
    };
    window.addEventListener('pagehide', partir);
    return () => window.removeEventListener('pagehide', partir);
  }, [session, actif?.id]);

  const connecte = async (r) => {
    const sess = { jeton: r.jeton, compte: r.compte };
    ecrire(CLE_SESSION, sess); setSession(sess);
    const liste = await rafraichir(r.jeton);
    if (liste.length) await ouvrir(liste[0].id, r.jeton);
    return liste;
  };
  const creer = async (data, j = session?.jeton) => {
    try {
      const e = await api('creer', { jeton: j, corps: { data } });
      await rafraichir(j); await ouvrir(e.id, j);
      toast('Entreprise créée en ligne.');
    } catch (err) { echec(err); }
  };
  return { session, espaces, actif, etat, api: (a, o) => api(a, { jeton: session?.jeton, ...o }), connecte, creer, ouvrir, deconnecter, rafraichir, echec };
}

/* Haut du menu : l'entreprise affichée et le changement d'entreprise. */
export function EntrepriseActive({ ligne, s, VIDE, act }) {
  const { session, espaces, actif, etat } = ligne;
  const [partage, setPartage] = useState(false);
  if (!session) return <div className="pm-ent"><b>{s.profil.nom || 'Votre entreprise'}</b><small>{act.court} · enregistré sur cet appareil</small></div>;
  return (
    <div className="pm-ent">
      <label htmlFor="pm-choix">Entreprise</label>
      <select id="pm-choix" value={actif?.id || ''} onChange={(e) => (e.target.value === '+' ? ligne.creer({ ...VIDE(), profil: { ...VIDE().profil, nom: 'Nouvelle entreprise' } }) : e.target.value && ligne.ouvrir(e.target.value))}>
        {!actif && <option value="">Choisir…</option>}
        {espaces.map((e) => <option key={e.id} value={e.id}>{e.nom}{e.role === 'client' ? ' (client)' : ''}</option>)}
        <option value="+">+ Nouvelle entreprise</option>
      </select>
      {actif && <small>{act.court}{etat ? ` · ${etat}` : ''}</small>}
      {actif?.role === 'qualiticien' && <button type="button" className="lien" onClick={() => setPartage(!partage)}>Partager cette entreprise</button>}
      {partage && actif && <Partage ligne={ligne} fermer={() => setPartage(false)} />}
    </div>
  );
}

/* Bas du menu : connexion ou compte. */
export function MonCompte({ ligne, s }) {
  const { session } = ligne;
  const [vue, setVue] = useState(null);
  if (!session) {
    return (
      <div className="pm-moi">
        <small>Créez un compte pour retrouver vos entreprises sur tous vos appareils et suivre vos clients.</small>
        <button type="button" className="btn secondaire petit" onClick={() => setVue(vue ? null : 'connexion')}>Se connecter ou créer un compte</button>
        {vue && <Connexion ligne={ligne} s={s} fermer={() => setVue(null)} />}
      </div>
    );
  }
  return (
    <div className="pm-moi">
      <b>{session.compte.nom || session.compte.email}</b>
      <small>{session.compte.email}</small>
      <div className="pm-moi-liens">
        <button type="button" className="lien" onClick={() => setVue(vue === 'mdp' ? null : 'mdp')}>Mot de passe</button>
        <button type="button" className="lien" onClick={ligne.deconnecter}>Déconnexion</button>
      </div>
      {vue === 'mdp' && <ChangerMdp ligne={ligne} fermer={() => setVue(null)} />}
    </div>
  );
}

/* Écran d'accueil d'un compte sans entreprise ouverte. */
export function Accueil({ ligne, s, VIDE }) {
  const prenom = (ligne.session.compte.nom || '').split(' ')[0];
  const local = !s.exemple && s.profil.nom;
  return (
    <section className="pm-accueil">
      <h2>Bienvenue{prenom ? `, ${prenom}` : ''}</h2>
      {ligne.espaces.length ? (
        <>
          <p>Choisissez l’entreprise sur laquelle vous voulez travailler.</p>
          <div className="pm-accueil-liste">{ligne.espaces.map((e) => <button key={e.id} type="button" onClick={() => ligne.ouvrir(e.id)}><b>{e.nom}</b><small>{e.role === 'client' ? 'Votre espace client' : 'Vous êtes qualiticien'}</small></button>)}</div>
        </>
      ) : <p>Votre compte est prêt. Créez la première entreprise que vous accompagnez : vous pourrez ensuite en ajouter d’autres et les partager avec vos clients.</p>}
      <div className="pm-ligne" style={{ justifyContent: 'flex-start' }}>
        <button type="button" className="btn principal" onClick={() => ligne.creer({ ...VIDE(), profil: { ...VIDE().profil, nom: 'Nouvelle entreprise' } })}>Créer une entreprise</button>
        {local && <button type="button" className="btn secondaire" onClick={() => ligne.creer(s)}>Mettre en ligne « {s.profil.nom} » (sur cet appareil)</button>}
        <button type="button" className="btn discret" onClick={() => ligne.creer({ ...s, exemple: false, profil: { ...s.profil, nom: 'Exemple Jus Kër Yaay' } })} hidden={!s.exemple}>Créer à partir de l’exemple</button>
      </div>
    </section>
  );
}

function Connexion({ ligne, s, fermer }) {
  const [mode, setMode] = useState('connexion');
  const [f, setF] = useState({ nom: '', email: '', mdp: '' });
  const [err, setErr] = useState('');
  const [occupe, setOccupe] = useState(false);
  const envoyer = async (ev) => {
    ev.preventDefault(); setErr(''); setOccupe(true);
    try {
      const r = await ligne.api(mode, { corps: f });
      const liste = await ligne.connecte(r);
      if (!liste.length && !s.exemple) await ligne.creer(s, r.jeton);
      fermer();
    } catch (e) { setErr(e.message); }
    setOccupe(false);
  };
  return (
    <form className="pm-fenetre" onSubmit={envoyer}>
      <div className="pm-langue">{[['connexion', 'Se connecter'], ['inscription', 'Créer un compte']].map(([k, n]) => <button key={k} type="button" className={mode === k ? 'on' : ''} onClick={() => setMode(k)}>{n}</button>)}</div>
      <p>{mode === 'inscription' ? 'Un compte permet de retrouver vos entreprises sur tous vos appareils, de suivre plusieurs clients et de partager un espace avec chaque entreprise.' : 'Retrouvez vos entreprises sur tous vos appareils.'}</p>
      {mode === 'inscription' && <div className="champ"><label htmlFor="pm-nom">Votre nom</label><input id="pm-nom" value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} autoComplete="name" /></div>}
      <div className="champ"><label htmlFor="pm-mail">E-mail</label><input id="pm-mail" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></div>
      <div className="champ"><label htmlFor="pm-mdp">Mot de passe{mode === 'inscription' ? ' (8 caractères minimum)' : ''}</label><input id="pm-mdp" type="password" required minLength={mode === 'inscription' ? 8 : 1} value={f.mdp} onChange={(e) => setF({ ...f, mdp: e.target.value })} autoComplete={mode === 'inscription' ? 'new-password' : 'current-password'} /></div>
      {err && <p className="pm-erreur">{err}</p>}
      <div className="pm-ligne"><button type="button" className="btn discret petit" onClick={fermer}>Annuler</button><button type="submit" className="btn principal" disabled={occupe}>{occupe ? 'Patientez…' : mode === 'inscription' ? 'Créer mon compte' : 'Se connecter'}</button></div>
      {!s.exemple && mode === 'inscription' && <p className="aide">L’entreprise affichée ici sera mise en ligne dans votre compte.</p>}
    </form>
  );
}

function Partage({ ligne, fermer }) {
  const { actif } = ligne;
  const [membres, setMembres] = useState([]);
  const [f, setF] = useState({ email: '', role: 'client' });
  const [msg, setMsg] = useState('');
  const charger = async () => { try { setMembres((await ligne.api('membres', { id: actif.id })).membres); } catch (e) { ligne.echec(e); } };
  useEffect(() => { charger(); /* eslint-disable-next-line */ }, [actif.id]);
  const inviter = async (ev) => {
    ev.preventDefault(); setMsg('');
    try {
      const r = await ligne.api('partager', { corps: { id: actif.id, ...f } });
      setMsg(r.attente ? `Invitation enregistrée : ${f.email} aura accès dès qu’il crée son compte avec cette adresse.` : `${f.email} a maintenant accès.`);
      setF({ ...f, email: '' }); charger();
    } catch (e) { setMsg(e.message); }
  };
  const retirer = async (mail) => { if (!window.confirm(`Retirer l’accès de ${mail} ?`)) return; try { await ligne.api('retirer', { corps: { id: actif.id, email: mail } }); charger(); } catch (e) { setMsg(e.message); } };
  return (
    <form className="pm-fenetre" onSubmit={inviter}>
      <h3>Partager « {actif.nom} »</h3>
      <p>Le client voit et remplit son espace (registres, non-conformités…). Un autre qualiticien peut en plus gérer les accès.</p>
      <ul className="pm-membres">{membres.map((m) => <li key={m.email}><span>{m.nom || m.email}{m.nom ? <small> {m.email}</small> : null}{m.attente ? <small> · invitation en attente</small> : null}</span><b>{m.role}</b><button type="button" className="x" aria-label={`Retirer ${m.email}`} onClick={() => retirer(m.email)}>×</button></li>)}</ul>
      <div className="pm-saisie">
        <div className="champ"><label htmlFor="pm-inv">E-mail</label><input id="pm-inv" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div className="champ"><label htmlFor="pm-role">Rôle</label><select id="pm-role" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option value="client">Client (l’entreprise)</option><option value="qualiticien">Qualiticien</option></select></div>
        <button type="submit" className="btn principal">Donner l’accès</button>
      </div>
      {msg && <p className="aide">{msg}</p>}
      <div style={{ textAlign: 'right' }}><button type="button" className="btn discret petit" onClick={fermer}>Fermer</button></div>
    </form>
  );
}

function ChangerMdp({ ligne, fermer }) {
  const [f, setF] = useState({ ancien: '', nouveau: '' });
  const [msg, setMsg] = useState('');
  const envoyer = async (ev) => {
    ev.preventDefault();
    try { await ligne.api('mdp', { corps: f }); setMsg('Mot de passe changé.'); setF({ ancien: '', nouveau: '' }); } catch (e) { setMsg(e.message); }
  };
  return (
    <form className="pm-fenetre" onSubmit={envoyer}>
      <h3>Changer le mot de passe</h3>
      <div className="champ"><label htmlFor="pm-a">Mot de passe actuel</label><input id="pm-a" type="password" required value={f.ancien} onChange={(e) => setF({ ...f, ancien: e.target.value })} autoComplete="current-password" /></div>
      <div className="champ"><label htmlFor="pm-n">Nouveau mot de passe (8 caractères minimum)</label><input id="pm-n" type="password" required minLength={8} value={f.nouveau} onChange={(e) => setF({ ...f, nouveau: e.target.value })} autoComplete="new-password" /></div>
      {msg && <p className="aide">{msg}</p>}
      <div className="pm-ligne"><button type="button" className="btn discret petit" onClick={fermer}>Fermer</button><button type="submit" className="btn principal">Changer</button></div>
    </form>
  );
}

const jourFr = (d) => (d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—');
/* Console d'administration : réservée aux adresses administrateur. */
export function Admin({ ligne, secteurs }) {
  const aller = useNavigate();
  const [v, setV] = useState(null);
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const charger = async () => { try { setV(await ligne.api('admin_vue')); } catch (e) { setMsg(e.message); } };
  useEffect(() => { if (ligne.session?.compte?.admin) charger(); /* eslint-disable-next-line */ }, [ligne.session?.compte?.admin]);
  if (!ligne.session) return <p className="pm-vide">Connectez-vous avec le compte administrateur pour ouvrir la console.</p>;
  if (!ligne.session.compte.admin) return <p className="pm-vide">Cette console est réservée à l’administrateur de QualiBox.</p>;
  if (!v) return <p className="pm-vide">{msg || 'Chargement de la console…'}</p>;
  const t = q.trim().toLowerCase();
  const ent = v.entreprises.filter((e) => !t || `${e.nom} ${e.membres} ${e.responsable}`.toLowerCase().includes(t));
  const cpt = v.comptes.filter((c) => !t || `${c.email} ${c.nom}`.toLowerCase().includes(t));
  const ouvrir = async (id) => { try { await ligne.api('admin_acces', { corps: { id } }); await ligne.rafraichir(); await ligne.ouvrir(id); aller('/pme'); } catch (e) { setMsg(e.message); } };
  const act = async (action, corps, question) => { if (question && !window.confirm(question)) return; try { const r = await ligne.api(action, { corps }); if (r.mdp) setMsg(`Nouveau mot de passe provisoire de ${r.email} : ${r.mdp} (à lui transmettre ; il pourra le changer depuis « Mot de passe »).`); else setMsg('Fait.'); charger(); } catch (e) { setMsg(e.message); } };
  return (
    <>
      <div className="pm-tete"><div><h2>Console d’administration</h2><p>Tous les comptes et toutes les entreprises de QualiBox PME.</p></div>
        <div className="pm-actions"><input className="pm-cherche" placeholder="Rechercher une entreprise, un e-mail…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" /><button type="button" className="btn secondaire petit" onClick={charger}>Actualiser</button></div></div>
      <div className="pm-chiffres">
        <div className="cle"><b>{v.stats.entreprises}</b><span>Entreprises</span></div>
        <div><b>{v.stats.comptes}</b><span>Comptes</span></div>
        <div><b>{v.stats.actives7}</b><span>Entreprises actives sur 7 jours</span></div>
        <div><b>{v.stats.nouveaux30}</b><span>Nouveaux comptes sur 30 jours</span></div>
        <div><b>{v.stats.invitations}</b><span>Invitations en attente</span></div>
      </div>
      {msg && <p className="pm-alerte" style={{ borderColor: 'var(--teal)', background: 'var(--teal-pale)' }}>{msg}</p>}
      <section className="panneau"><h2>Entreprises ({ent.length})</h2>
        <div className="pm-scroll"><table className="pm-table"><thead><tr><th>Entreprise</th><th>Secteur</th><th>Accès</th><th>Relevés</th><th>NC</th><th>Modifiée</th><th /></tr></thead>
          <tbody>{ent.map((e) => <tr key={e.id}><td><b>{e.nom}</b><div className="pm-petit">{e.responsable || ''}</div></td><td>{secteurs[e.activite] || '—'}</td><td className="pm-petit">{e.membres || '—'}</td><td>{e.registres}</td><td>{e.nc}</td><td>{jourFr(e.maj_le)}</td>
            <td style={{ whiteSpace: 'nowrap' }}><button type="button" className="btn secondaire petit" onClick={() => ouvrir(e.id)}>Ouvrir</button> <button type="button" className="btn discret petit" onClick={() => act('admin_suppr_espace', { id: e.id }, `Supprimer définitivement « ${e.nom} » et toutes ses données ?`)}>Supprimer</button></td></tr>)}</tbody></table></div>
      </section>
      <section className="panneau"><h2>Comptes ({cpt.length})</h2>
        <div className="pm-scroll"><table className="pm-table"><thead><tr><th>Compte</th><th>Créé le</th><th>Entreprises</th><th>Dernière activité</th><th /></tr></thead>
          <tbody>{cpt.map((c) => <tr key={c.id}><td><b>{c.nom || c.email}</b>{c.nom && <div className="pm-petit">{c.email}</div>}{v.admins.includes(c.email) && <div className="pm-petit">Administrateur</div>}</td><td>{jourFr(c.cree_le)}</td><td>{c.entreprises}</td><td>{jourFr(c.derniere)}</td>
            <td style={{ whiteSpace: 'nowrap' }}><button type="button" className="btn secondaire petit" onClick={() => act('admin_mdp', { compte: c.id }, `Créer un mot de passe provisoire pour ${c.email} ?`)}>Réinitialiser le mot de passe</button> {!v.admins.includes(c.email) && <button type="button" className="btn discret petit" onClick={() => act('admin_suppr_compte', { compte: c.id }, `Supprimer le compte ${c.email} ? Ses entreprises restent, sans cet accès.`)}>Supprimer</button>}</td></tr>)}</tbody></table></div>
      </section>
    </>
  );
}
