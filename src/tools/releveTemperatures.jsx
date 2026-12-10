import { Champ } from '../components/Champs.jsx';
import { T } from '../components/Doc.jsx';
import { aujourdhui, dateFr } from '../lib.js';

const TYPES = {
  positif: { nom: 'Froid positif (réfrigérateur)', min: 0, max: 4 },
  negatif: { nom: 'Froid négatif (congélateur)', min: '', max: -18 },
  chaud: { nom: 'Maintien au chaud', min: 63, max: '' },
};
const num = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const hors = (eq, v) => { const n = num(v); if (n === null) return false; return (num(eq.min) !== null && n < num(eq.min)) || (num(eq.max) !== null && n > num(eq.max)); };
const limite = (eq) => [num(eq.min) !== null && `≥ ${eq.min} °C`, num(eq.max) !== null && `≤ ${eq.max} °C`].filter(Boolean).join(' et ') || '—';
const equipementVide = () => ({ nom: '', type: 'positif', min: 0, max: 4 });
const releveVide = (n) => ({ date: aujourdhui(), moment: 'Matin', valeurs: Array(n).fill(''), visa: '', action: '' });
const dans = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export const releveTemperatures = {
  id: 'releve-temperatures',
  nom: 'Relevé de températures',
  ico: '🌡️',
  court: 'Suivre les températures des frigos, congélateurs et bains-marie, avec les écarts repérés tout seuls.',
  fiche: (
    <>
      <p>Le froid et le chaud sont les premières barrières contre les microbes. Le relevé prouve que vos équipements tiennent leurs limites (HACCP, ISO 22000 § 8.5.4).</p>
      <ul>
        <li>Limites de référence : réfrigérateur entre 0 et +4 °C, congélateur ≤ −18 °C, maintien au chaud ≥ +63 °C (arrêté français du 21/12/2009, annexe I). Vous pouvez les adapter.</li>
        <li>Relevez au moins matin et soir, toujours au même endroit, avec un thermomètre vérifié.</li>
        <li>Toute valeur hors limite est marquée en rouge : notez l’action faite (produits déplacés, réparation, destruction).</li>
      </ul>
    </>
  ),
  vide: () => ({ titre: '', date: aujourdhui(), reference: '', redacteur: '', service: '', equipements: [equipementVide()], releves: [releveVide(1)] }),
  exemple: () => ({
    titre: 'Relevé des températures de la cuisine', date: aujourdhui(), reference: 'REL-T-12', redacteur: 'Fatou Sarr', service: 'Cuisine centrale',
    equipements: [
      { nom: 'Réfrigérateur viandes', type: 'positif', min: 0, max: 4 },
      { nom: 'Réfrigérateur légumes', type: 'positif', min: 0, max: 8 },
      { nom: 'Congélateur coffre', type: 'negatif', min: '', max: -18 },
      { nom: 'Bain-marie service', type: 'chaud', min: 63, max: '' },
    ],
    releves: [
      { date: dans(-2), moment: 'Matin', valeurs: ['3', '6', '-20', ''], visa: 'FS', action: '' },
      { date: dans(-2), moment: 'Soir', valeurs: ['4', '7', '-19', '66'], visa: 'FS', action: '' },
      { date: dans(-1), moment: 'Matin', valeurs: ['7', '6', '-21', ''], visa: 'MN', action: 'Porte mal fermée : produits contrôlés, porte réglée' },
      { date: dans(-1), moment: 'Soir', valeurs: ['4', '5', '-20', '61'], visa: 'FS', action: 'Bain-marie relancé, plat réchauffé à cœur' },
      { date: aujourdhui(), moment: 'Matin', valeurs: ['3', '5', '-20', ''], visa: 'FS', action: '' },
    ],
  }),
  Formulaire({ data, set }) {
    const majEq = (i, patch) => set({ equipements: data.equipements.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
    const majRel = (i, patch) => set({ releves: data.releves.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
    const ajouterEq = () => set({ equipements: [...data.equipements, equipementVide()], releves: data.releves.map((r) => ({ ...r, valeurs: [...r.valeurs, ''] })) });
    const retirerEq = (i) => set({ equipements: data.equipements.filter((_, j) => j !== i), releves: data.releves.map((r) => ({ ...r, valeurs: r.valeurs.filter((_, j) => j !== i) })) });
    return (
      <>
        <div className="panneau">
          <h2><span className="num">1</span>Équipements suivis</h2>
          {data.equipements.map((x, i) => (
            <div className="risque-bloc" key={i}>
              <div className="deux">
                <Champ label="Équipement" value={x.nom} onChange={(v) => majEq(i, { nom: v })} placeholder="Ex. : Réfrigérateur viandes" />
                <div className="champ"><label>Type</label><select value={x.type} onChange={(ev) => { const t = TYPES[ev.target.value]; majEq(i, { type: ev.target.value, min: t.min, max: t.max }); }}>{Object.entries(TYPES).map(([k, t]) => <option key={k} value={k}>{t.nom}</option>)}</select></div>
              </div>
              <div className="trois">
                <Champ label="Minimum (°C)" type="number" value={x.min} onChange={(v) => majEq(i, { min: v })} />
                <Champ label="Maximum (°C)" type="number" value={x.max} onChange={(v) => majEq(i, { max: v })} />
                {data.equipements.length > 1 ? <div className="champ"><label>&nbsp;</label><button type="button" className="btn discret petit" onClick={() => retirerEq(i)}>Retirer</button></div> : <span />}
              </div>
            </div>
          ))}
          <button type="button" className="btn secondaire" onClick={ajouterEq}>+ Ajouter un équipement</button>
        </div>
        <div className="panneau">
          <h2><span className="num">2</span>Relevés</h2>
          {data.releves.map((r, i) => (
            <div className="risque-bloc" key={i}>
              <div className="trois">
                <Champ label="Date" type="date" value={r.date} onChange={(v) => majRel(i, { date: v })} />
                <div className="champ"><label>Moment</label><select value={r.moment} onChange={(ev) => majRel(i, { moment: ev.target.value })}>{['Matin', 'Midi', 'Soir', 'Nuit'].map((m) => <option key={m}>{m}</option>)}</select></div>
                <Champ label="Visa" value={r.visa} onChange={(v) => majRel(i, { visa: v })} placeholder="Initiales" />
              </div>
              <div className="trois">
                {data.equipements.map((eq, j) => (
                  <div className="champ" key={j}>
                    <label style={{ color: hors(eq, r.valeurs[j]) ? 'var(--rouge)' : undefined }}>{eq.nom || `Équipement ${j + 1}`} (°C){hors(eq, r.valeurs[j]) ? ' · hors limite' : ''}</label>
                    <input inputMode="decimal" value={r.valeurs[j] ?? ''} onChange={(ev) => majRel(i, { valeurs: data.equipements.map((_, k) => (k === j ? ev.target.value : r.valeurs[k] ?? '')) })} />
                  </div>
                ))}
              </div>
              {data.equipements.some((eq, j) => hors(eq, r.valeurs[j])) && <Champ label="Action faite en cas d’écart" value={r.action} onChange={(v) => majRel(i, { action: v })} />}
              {data.releves.length > 1 && <div style={{ textAlign: 'right' }}><button type="button" className="btn discret petit" onClick={() => set({ releves: data.releves.filter((_, j) => j !== i) })}>Retirer</button></div>}
            </div>
          ))}
          <button type="button" className="btn secondaire" onClick={() => set({ releves: [...data.releves, releveVide(data.equipements.length)] })}>+ Ajouter un relevé</button>
        </div>
      </>
    );
  },
  Document({ data }) {
    const total = data.releves.reduce((t, r) => t + data.equipements.filter((_, j) => num(r.valeurs[j]) !== null).length, 0);
    const ecarts = data.releves.flatMap((r) => data.equipements.map((eq, j) => (hors(eq, r.valeurs[j]) ? { r, eq, v: r.valeurs[j] } : null)).filter(Boolean));
    const sansAction = ecarts.filter((x) => !x.r.action);
    return (
      <>
        <h2>Équipements et limites</h2>
        <table><thead><tr><th>Équipement</th><th>Type</th><th>Limite</th></tr></thead>
          <tbody>{data.equipements.map((eq, i) => <tr key={i}><td><b><T v={eq.nom} /></b></td><td>{TYPES[eq.type].nom}</td><td>{limite(eq)}</td></tr>)}</tbody></table>
        <h2>Bilan</h2>
        <div className="doc-encadre evite-coupure">{`${total} mesures, ${ecarts.length} hors limite (${total ? Math.round((1 - ecarts.length / total) * 100) : 0} % conformes).${sansAction.length ? `\n${sansAction.length} écart(s) sans action notée : à compléter.` : ''}`}</div>
        <h2>Relevés</h2>
        <table className="amdec">
          <thead><tr><th style={{ width: 62 }}>Date</th><th style={{ width: 42 }}>Moment</th>{data.equipements.map((eq, i) => <th key={i} style={{ textAlign: 'center' }}>{eq.nom || `Éq. ${i + 1}`}</th>)}<th>Action</th><th style={{ width: 34 }}>Visa</th></tr></thead>
          <tbody>{data.releves.map((r, i) => (
            <tr key={i}><td>{dateFr(r.date)}</td><td>{r.moment}</td>
              {data.equipements.map((eq, j) => <td key={j} style={{ textAlign: 'center', fontWeight: 700, color: hors(eq, r.valeurs[j]) ? '#fff' : undefined, background: hors(eq, r.valeurs[j]) ? '#e5484d' : undefined }}>{r.valeurs[j] !== '' && r.valeurs[j] != null ? `${r.valeurs[j]} °C` : '—'}</td>)}
              <td>{r.action}</td><td>{r.visa}</td></tr>
          ))}</tbody>
        </table>
        <p style={{ color: '#66748b', fontSize: 11 }}>Référence des limites : arrêté du 21 décembre 2009 (France), annexe I ; HACCP, Codex CXC 1-1969. Limites adaptables par l’entreprise.</p>
      </>
    );
  },
};
