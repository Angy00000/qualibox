import { Champ } from '../components/Champs.jsx';
import { T } from '../components/Doc.jsx';
import { aujourdhui, dateFr } from '../lib.js';

const POSTES = ['Boîte d’appât rongeurs (extérieur)', 'Piège mécanique rongeurs', 'Plaque de glu', 'Désinsectiseur UV', 'Piège à phéromones (insectes des stocks)'];
const NUISIBLES = ['Rien', 'Rongeurs', 'Cafards', 'Mouches', 'Fourmis', 'Insectes des stocks', 'Oiseaux', 'Autre'];
const posteVide = (n) => ({ num: `P${n}`, type: POSTES[0], lieu: '' });
const passageVide = () => ({ date: aujourdhui(), intervenant: '', interne: true, actifs: '', nuisible: 'Rien', produit: '', actions: '' });
const dans = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const liste = (s) => String(s || '').split(/[,;\s]+/).map((x) => x.trim().toUpperCase()).filter(Boolean);

export const nuisibles = {
  id: 'nuisibles',
  nom: 'Lutte contre les nuisibles',
  ico: '🐀',
  court: 'Plan des postes de piégeage, passages de contrôle, constats et actions.',
  fiche: (
    <>
      <p>Rongeurs, cafards et mouches transportent des microbes. La lutte contre les nuisibles est un programme prérequis obligatoire (ISO/TS 22002-1 § 12 ; Codex CXC 1-1969).</p>
      <ul>
        <li>Numérotez chaque poste et placez-le sur un plan. Appâts toxiques seulement à l’extérieur, jamais près des aliments.</li>
        <li>Contrôlez les postes à chaque passage (au moins une fois par mois, une fois par semaine en cas d’activité) et notez ceux où il y a une trace.</li>
        <li>Pour un prestataire, gardez le nom du produit et son numéro d’homologation.</li>
      </ul>
    </>
  ),
  vide: () => ({ titre: '', date: aujourdhui(), reference: '', redacteur: '', service: '', prestataire: '', frequence: 30, postes: [posteVide(1)], passages: [passageVide()] }),
  exemple: () => ({
    titre: 'Lutte contre les nuisibles 2026', date: aujourdhui(), reference: 'NUI-2026', redacteur: 'Moussa Ndiaye', service: 'Atelier de transformation', prestataire: 'Prestataire de dératisation agréé', frequence: 30,
    postes: [
      { num: 'P1', type: POSTES[0], lieu: 'Mur extérieur, côté magasin' }, { num: 'P2', type: POSTES[0], lieu: 'Mur extérieur, côté poubelles' },
      { num: 'P3', type: POSTES[1], lieu: 'Magasin matières premières' }, { num: 'P4', type: POSTES[1], lieu: 'Salle de production, près de la porte' },
      { num: 'P5', type: POSTES[3], lieu: 'Entrée de la salle de production' }, { num: 'P6', type: POSTES[4], lieu: 'Stock de mil' },
    ],
    passages: [
      { date: dans(-62), intervenant: 'Prestataire', interne: false, actifs: '', nuisible: 'Rien', produit: '', actions: 'Contrôle de tous les postes' },
      { date: dans(-31), intervenant: 'Prestataire', interne: false, actifs: 'P2', nuisible: 'Rongeurs', produit: 'Appât en bloc (n° d’homologation sur le bon)', actions: 'Appât remplacé, trou bouché près des poubelles' },
      { date: dans(-10), intervenant: 'Moussa Ndiaye', interne: true, actifs: 'P6', nuisible: 'Insectes des stocks', produit: '', actions: 'Sac de mil isolé et contrôlé, stock nettoyé' },
    ],
  }),
  Formulaire({ data, set }) {
    const majP = (i, patch) => set({ postes: data.postes.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
    const majV = (i, patch) => set({ passages: data.passages.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
    return (
      <>
        <div className="panneau">
          <h2><span className="num">1</span>Organisation</h2>
          <div className="deux">
            <Champ label="Prestataire (si contrat)" value={data.prestataire} onChange={(v) => set({ prestataire: v })} />
            <Champ label="Fréquence des passages (jours)" type="number" value={data.frequence} onChange={(v) => set({ frequence: Math.max(1, Number(v) || 30) })} />
          </div>
        </div>
        <div className="panneau">
          <h2><span className="num">2</span>Plan des postes</h2>
          {data.postes.map((x, i) => (
            <div className="trois" key={i}>
              <Champ label="N°" value={x.num} onChange={(v) => majP(i, { num: v })} />
              <div className="champ"><label>Type</label><select value={x.type} onChange={(ev) => majP(i, { type: ev.target.value })}>{POSTES.map((p) => <option key={p}>{p}</option>)}</select></div>
              <div className="champ"><label>Emplacement</label><div className="ligne-cause"><input value={x.lieu} onChange={(ev) => majP(i, { lieu: ev.target.value })} />{data.postes.length > 1 && <button type="button" className="x" aria-label="Retirer" onClick={() => set({ postes: data.postes.filter((_, j) => j !== i) })}>×</button>}</div></div>
            </div>
          ))}
          <button type="button" className="btn secondaire" onClick={() => set({ postes: [...data.postes, posteVide(data.postes.length + 1)] })}>+ Ajouter un poste</button>
        </div>
        <div className="panneau">
          <h2><span className="num">3</span>Passages de contrôle</h2>
          {data.passages.map((x, i) => (
            <div className="risque-bloc" key={i}>
              <div className="trois">
                <Champ label="Date" type="date" value={x.date} onChange={(v) => majV(i, { date: v })} />
                <Champ label="Intervenant" value={x.intervenant} onChange={(v) => majV(i, { intervenant: v })} />
                <div className="champ"><label>Nuisible observé</label><select value={x.nuisible} onChange={(ev) => majV(i, { nuisible: ev.target.value })}>{NUISIBLES.map((p) => <option key={p}>{p}</option>)}</select></div>
              </div>
              <div className="deux">
                <Champ label="Postes avec activité (ex. : P2, P6)" value={x.actifs} onChange={(v) => majV(i, { actifs: v })} />
                <Champ label="Produit utilisé et n° d’homologation" value={x.produit} onChange={(v) => majV(i, { produit: v })} />
              </div>
              <Champ label="Actions" value={x.actions} onChange={(v) => majV(i, { actions: v })} />
              {data.passages.length > 1 && <div style={{ textAlign: 'right' }}><button type="button" className="btn discret petit" onClick={() => set({ passages: data.passages.filter((_, j) => j !== i) })}>Retirer</button></div>}
            </div>
          ))}
          <button type="button" className="btn secondaire" onClick={() => set({ passages: [...data.passages, passageVide()] })}>+ Ajouter un passage</button>
        </div>
      </>
    );
  },
  Document({ data }) {
    const tries = [...data.passages].sort((a, b) => a.date.localeCompare(b.date));
    const dernier = tries[tries.length - 1]?.date;
    const ecart = dernier ? Math.floor((new Date(aujourdhui()) - new Date(dernier)) / 86400000) : null;
    const activite = Object.fromEntries(data.postes.map((p) => [p.num.toUpperCase(), 0]));
    tries.forEach((v) => liste(v.actifs).forEach((n) => { activite[n] = (activite[n] || 0) + 1; }));
    return (
      <>
        <div className="doc-encadre evite-coupure">{`${data.postes.length} postes · passage tous les ${data.frequence} jours${data.prestataire ? ` · ${data.prestataire}` : ''}\nDernier passage : ${dateFr(dernier) || 'aucun'}${ecart !== null && ecart > data.frequence ? ` · EN RETARD de ${ecart - data.frequence} jours` : ''}\nPassages avec activité : ${tries.filter((v) => v.nuisible !== 'Rien' || liste(v.actifs).length).length} sur ${tries.length}`}</div>
        <h2>Plan des postes</h2>
        <table><thead><tr><th style={{ width: 50 }}>N°</th><th>Type</th><th>Emplacement</th><th style={{ width: 80, textAlign: 'center' }}>Activités</th></tr></thead>
          <tbody>{data.postes.map((p, i) => <tr key={i}><td><b>{p.num}</b></td><td>{p.type}</td><td><T v={p.lieu} /></td><td style={{ textAlign: 'center', fontWeight: 800, color: activite[p.num.toUpperCase()] ? '#e5484d' : '#15803d' }}>{activite[p.num.toUpperCase()] || 0}</td></tr>)}</tbody></table>
        <h2>Passages</h2>
        <table className="amdec"><thead><tr><th style={{ width: 62 }}>Date</th><th style={{ width: 90 }}>Intervenant</th><th style={{ width: 70 }}>Constat</th><th style={{ width: 60 }}>Postes</th><th>Produit</th><th>Actions</th></tr></thead>
          <tbody>{tries.map((v, i) => <tr key={i}><td>{dateFr(v.date)}</td><td>{v.intervenant}</td><td style={{ fontWeight: 700, color: v.nuisible !== 'Rien' ? '#e5484d' : undefined }}>{v.nuisible}</td><td>{liste(v.actifs).join(', ') || '—'}</td><td>{v.produit}</td><td>{v.actions}</td></tr>)}</tbody></table>
        <p style={{ color: '#66748b', fontSize: 11 }}>Références : ISO/TS 22002-1 § 12 ; Codex CXC 1-1969. Aucun produit biocide sur les denrées ni sur les surfaces en contact.</p>
      </>
    );
  },
};
