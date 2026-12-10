import { useEffect, useRef, useState } from 'react';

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
    try { const r = await api('moi', { jeton: j }); setEspaces(r.espaces); return r.espaces; } catch (e) { echec(e); return []; }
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

/* Barre de compte et fenêtres de connexion / partage. */
export function BarreCompte({ ligne, s, VIDE }) {
  const { session, espaces, actif, etat } = ligne;
  const [vue, setVue] = useState(null);
  if (!session) {
    return (
      <div className="pm-compte">
        <span>Mode local : les données restent sur cet appareil.</span>
        <button type="button" className="btn principal petit" onClick={() => setVue(vue ? null : 'connexion')}>Se connecter ou créer un compte</button>
        {vue && <Connexion ligne={ligne} s={s} fermer={() => setVue(null)} />}
      </div>
    );
  }
  return (
    <div className="pm-compte">
      <span className="pm-qui">{session.compte.nom || session.compte.email}</span>
      <select aria-label="Entreprise" value={actif?.id || ''} onChange={(e) => (e.target.value === '+' ? ligne.creer({ ...VIDE(), profil: { ...VIDE().profil, nom: 'Nouvelle entreprise' } }) : e.target.value && ligne.ouvrir(e.target.value))}>
        {!actif && <option value="">Choisir une entreprise</option>}
        {espaces.map((e) => <option key={e.id} value={e.id}>{e.nom}{e.role === 'client' ? ' (client)' : ''}</option>)}
        <option value="+">+ Nouvelle entreprise</option>
      </select>
      {!actif && !s.exemple && <button type="button" className="btn secondaire petit" onClick={() => ligne.creer(s)}>Mettre cette entreprise en ligne</button>}
      {actif?.role === 'qualiticien' && <button type="button" className="btn secondaire petit" onClick={() => setVue(vue === 'partage' ? null : 'partage')}>Partager</button>}
      <span className="pm-sync">{etat}</span>
      <button type="button" className="btn discret petit" onClick={ligne.deconnecter}>Déconnexion</button>
      {vue === 'partage' && actif && <Partage ligne={ligne} fermer={() => setVue(null)} />}
    </div>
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
