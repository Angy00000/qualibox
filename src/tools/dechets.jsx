import { Champ } from '../components/Champs.jsx';
import { aujourdhui, dateFr } from '../lib.js';

const CATEGORIES = {
  organique: ['Organiques (épluchures, restes)', '#65a30d', true],
  carton: ['Papier et carton', '#a16207', true],
  plastique: ['Plastiques', '#2563eb', true],
  verre: ['Verre', '#0891b2', true],
  metal: ['Métaux', '#64748b', true],
  huiles: ['Huiles usagées', '#d97706', true],
  dangereux: ['Déchets dangereux (produits chimiques, piles, néons)', '#e5484d', false],
  menager: ['Déchets en mélange', '#1b2538', false],
};
const FILIERES = ['Compostage', 'Recyclage', 'Réemploi', 'Alimentation animale', 'Collecteur agréé (dangereux)', 'Collecte des ordures ménagères', 'Autre'];
const valorise = (l) => ['Compostage', 'Recyclage', 'Réemploi', 'Alimentation animale'].includes(l.filiere);
const ligneVide = () => ({ date: aujourdhui(), categorie: 'organique', detail: '', kg: '', filiere: 'Compostage', enleve: '', bordereau: '' });
const dans = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const kg = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const fk = (n) => `${n.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} kg`;

export const dechets = {
  id: 'dechets',
  nom: 'Registre des déchets',
  ico: '♻️',
  court: 'Suivre les déchets produits, triés et enlevés, par filière, avec le taux de valorisation.',
  fiche: (
    <>
      <p>Savoir ce que l’on jette, combien et où ça part : c’est la base de la maîtrise des déchets (ISO 14001 § 8.1 ; ISO/TS 22002-1 § 7 pour l’hygiène).</p>
      <ul>
        <li>Notez chaque enlèvement : catégorie, poids, filière, qui l’a enlevé.</li>
        <li>Les déchets dangereux (produits chimiques, huiles, piles) ne vont jamais avec les ordures ménagères : gardez le bordereau du collecteur.</li>
        <li>Le taux de valorisation montre la part qui ne finit pas en décharge : fixez-vous un objectif.</li>
      </ul>
    </>
  ),
  vide: () => ({ titre: '', date: aujourdhui(), reference: '', redacteur: '', service: '', objectif: '50', lignes: [ligneVide()] }),
  exemple: () => ({
    titre: 'Registre des déchets, novembre 2026', date: aujourdhui(), reference: 'DEC-11', redacteur: 'Moussa Ndiaye', service: 'Atelier de jus', objectif: '60',
    lignes: [
      { date: dans(-25), categorie: 'organique', detail: 'Fleurs de bissap infusées', kg: '42', filiere: 'Compostage', enleve: 'Maraîcher voisin', bordereau: '' },
      { date: dans(-20), categorie: 'plastique', detail: 'Bouteilles PET abîmées', kg: '6', filiere: 'Recyclage', enleve: 'Récupérateur de plastique', bordereau: '' },
      { date: dans(-18), categorie: 'carton', detail: 'Cartons d’emballage', kg: '15', filiere: 'Réemploi', enleve: 'Boutique voisine', bordereau: '' },
      { date: dans(-11), categorie: 'organique', detail: 'Pulpe de bouye', kg: '30', filiere: 'Alimentation animale', enleve: 'Éleveur', bordereau: '' },
      { date: dans(-6), categorie: 'menager', detail: 'Déchets du bureau et des toilettes', kg: '12', filiere: 'Collecte des ordures ménagères', enleve: 'Collecte municipale', bordereau: '' },
      { date: dans(-3), categorie: 'dangereux', detail: 'Bidons de produits de nettoyage vides', kg: '3', filiere: 'Collecteur agréé (dangereux)', enleve: 'Collecteur agréé', bordereau: 'BSD-0412' },
    ],
  }),
  Formulaire({ data, set }) {
    const maj = (i, patch) => set({ lignes: data.lignes.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
    return (
      <>
        <div className="panneau">
          <h2><span className="num">1</span>Objectif</h2>
          <Champ label="Objectif de valorisation (%)" type="number" value={data.objectif} onChange={(v) => set({ objectif: v })} />
        </div>
        <div className="panneau">
          <h2><span className="num">2</span>Enlèvements</h2>
          {data.lignes.map((x, i) => (
            <div className="risque-bloc" key={i}>
              <div className="trois">
                <Champ label="Date" type="date" value={x.date} onChange={(v) => maj(i, { date: v })} />
                <div className="champ"><label>Catégorie</label><select value={x.categorie} onChange={(ev) => maj(i, { categorie: ev.target.value })}>{Object.entries(CATEGORIES).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)}</select></div>
                <Champ label="Poids (kg)" value={x.kg} onChange={(v) => maj(i, { kg: v })} />
              </div>
              <div className="deux">
                <Champ label="Détail" value={x.detail} onChange={(v) => maj(i, { detail: v })} />
                <div className="champ"><label>Filière</label><select value={x.filiere} onChange={(ev) => maj(i, { filiere: ev.target.value })}>{FILIERES.map((f) => <option key={f}>{f}</option>)}</select></div>
              </div>
              <div className="deux">
                <Champ label="Enlevé par" value={x.enleve} onChange={(v) => maj(i, { enleve: v })} />
                <Champ label="N° de bordereau" value={x.bordereau} onChange={(v) => maj(i, { bordereau: v })} />
              </div>
              {x.categorie === 'dangereux' && x.filiere === 'Collecte des ordures ménagères' && <p className="aide" style={{ color: 'var(--rouge)' }}>Un déchet dangereux ne doit pas partir avec les ordures ménagères.</p>}
              {data.lignes.length > 1 && <div style={{ textAlign: 'right' }}><button type="button" className="btn discret petit" onClick={() => set({ lignes: data.lignes.filter((_, j) => j !== i) })}>Retirer</button></div>}
            </div>
          ))}
          <button type="button" className="btn secondaire" onClick={() => set({ lignes: [...data.lignes, ligneVide()] })}>+ Ajouter un enlèvement</button>
        </div>
      </>
    );
  },
  Document({ data }) {
    const total = data.lignes.reduce((t, l) => t + kg(l.kg), 0);
    const val = data.lignes.filter(valorise).reduce((t, l) => t + kg(l.kg), 0);
    const taux = total ? Math.round((val / total) * 100) : 0;
    const parCat = Object.entries(CATEGORIES).map(([k, [n, c]]) => [n, c, data.lignes.filter((l) => l.categorie === k).reduce((t, l) => t + kg(l.kg), 0)]).filter((x) => x[2] > 0).sort((a, b) => b[2] - a[2]);
    const max = Math.max(1, ...parCat.map((x) => x[2]));
    const alertes = data.lignes.filter((l) => l.categorie === 'dangereux' && (l.filiere !== 'Collecteur agréé (dangereux)' || !l.bordereau));
    return (
      <>
        <h2>Bilan</h2>
        <div className="evite-coupure" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {[['Total', fk(total), '#0a0f0c'], ['Valorisé', fk(val), '#15803d'], [`Taux (objectif ${data.objectif || '—'} %)`, `${taux} %`, taux >= kg(data.objectif) ? '#15803d' : '#e5484d']].map(([l, v, c]) => (
            <div key={l} style={{ border: '1px solid #dfe5ee', borderRadius: 10, padding: '10px 12px' }}><div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: '#8190a8' }}>{l}</div><div style={{ fontFamily: 'Sora', fontWeight: 800, fontSize: 22, color: c }}>{v}</div></div>
          ))}
        </div>
        <h2>Par catégorie</h2>
        <div className="evite-coupure">{parCat.map(([n, c, v]) => <div key={n} style={{ display: 'grid', gridTemplateColumns: '210px 1fr 70px', gap: 10, alignItems: 'center', marginBottom: 6 }}><span>{n}</span><div style={{ background: '#eef2f7', borderRadius: 4, height: 12 }}><div style={{ width: `${(v / max) * 100}%`, background: c, height: 12, borderRadius: 4 }} /></div><b style={{ textAlign: 'right' }}>{fk(v)}</b></div>)}</div>
        <h2>Enlèvements</h2>
        <table className="amdec"><thead><tr><th style={{ width: 62 }}>Date</th><th>Catégorie et détail</th><th style={{ width: 52 }}>Poids</th><th>Filière</th><th>Enlevé par</th><th style={{ width: 66 }}>Bordereau</th></tr></thead>
          <tbody>{[...data.lignes].sort((a, b) => a.date.localeCompare(b.date)).map((l, i) => <tr key={i}><td>{dateFr(l.date)}</td><td><b>{CATEGORIES[l.categorie][0]}</b><div style={{ color: '#66748b' }}>{l.detail}</div></td><td>{fk(kg(l.kg))}</td><td style={{ color: valorise(l) ? '#15803d' : undefined, fontWeight: valorise(l) ? 700 : 400 }}>{l.filiere}</td><td>{l.enleve}</td><td>{l.bordereau}</td></tr>)}</tbody></table>
        {alertes.length > 0 && <><h2>À régulariser</h2><div className="doc-encadre probleme evite-coupure">{alertes.map((l, i) => <div key={i}>{dateFr(l.date)} · {l.detail || 'Déchet dangereux'} : filière agréée et bordereau obligatoires.</div>)}</div></>}
        <p style={{ color: '#66748b', fontSize: 11 }}>Références : ISO 14001:2015 § 8.1 ; ISO/TS 22002-1 § 7.</p>
      </>
    );
  },
};
