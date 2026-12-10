import { Champ } from '../components/Champs.jsx';
import { aujourdhui } from '../lib.js';

const num = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const lire = (txt) => String(txt || '').split(/[\s;]+/).map(num).filter((x) => x !== null);
const f = (x, d = 2) => (Number.isFinite(x) ? x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—');

export function calculer(data) {
  const m = lire(data.mesures);
  const lsi = num(data.lsi), lss = num(data.lss);
  const n = m.length;
  if (n < 2) return { n, m };
  const moy = m.reduce((a, b) => a + b, 0) / n;
  const sigma = Math.sqrt(m.reduce((a, b) => a + (b - moy) ** 2, 0) / (n - 1));
  const cp = lsi !== null && lss !== null && sigma > 0 ? (lss - lsi) / (6 * sigma) : NaN;
  const cps = lss !== null && sigma > 0 ? (lss - moy) / (3 * sigma) : NaN;
  const cpi = lsi !== null && sigma > 0 ? (moy - lsi) / (3 * sigma) : NaN;
  const cpk = Math.min(...[cps, cpi].filter(Number.isFinite));
  const horsTol = m.filter((x) => (lsi !== null && x < lsi) || (lss !== null && x > lss)).length;
  return { n, m, moy, sigma, cp, cpk: Number.isFinite(cpk) ? cpk : NaN, lsi, lss, horsTol, min: Math.min(...m), max: Math.max(...m) };
}
export const verdict = (cpk) => (!Number.isFinite(cpk) ? ['À calculer', '#8190a8'] : cpk >= 1.33 ? ['Procédé capable', '#15803d'] : cpk >= 1 ? ['Juste capable : à surveiller', '#a16207'] : ['Procédé non capable', '#e5484d']);

function Histogramme({ r, cible }) {
  if (r.n < 2) return null;
  const W = 680, H = 230, g = 36, d = 16, h = 28, b = 34;
  const bas = Math.min(r.min, r.lsi ?? r.min), haut = Math.max(r.max, r.lss ?? r.max);
  const marge = (haut - bas) * 0.08 || 1;
  const x0 = bas - marge, x1 = haut + marge;
  const X = (v) => g + ((v - x0) / (x1 - x0)) * (W - g - d);
  const k = Math.max(5, Math.min(14, Math.round(Math.sqrt(r.n))));
  const pas = (r.max - r.min) / k || 1;
  const classes = Array.from({ length: k }, (_, i) => r.m.filter((v) => (i === k - 1 ? v >= r.min + i * pas : v >= r.min + i * pas && v < r.min + (i + 1) * pas)).length);
  const maxC = Math.max(...classes);
  const Y = (c) => H - b - (c / maxC) * (H - b - h);
  const courbe = Array.from({ length: 80 }, (_, i) => { const v = x0 + ((x1 - x0) * i) / 79; const dens = Math.exp(-((v - r.moy) ** 2) / (2 * r.sigma ** 2)) / (r.sigma * Math.sqrt(2 * Math.PI)); return `${i ? 'L' : 'M'}${X(v).toFixed(1)},${(H - b - dens * r.n * pas * ((H - b - h) / maxC)).toFixed(1)}`; }).join('');
  const ligne = (v, coul, txt) => v !== null && <g key={txt}><line x1={X(v)} x2={X(v)} y1={h - 8} y2={H - b} stroke={coul} strokeWidth="2" strokeDasharray="5 4" /><text x={X(v)} y={h - 12} textAnchor="middle" fontSize="12" fontWeight="700" fill={coul}>{txt}</text></g>;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
      {classes.map((c, i) => <rect key={i} x={X(r.min + i * pas) + 1} y={Y(c)} width={Math.max(1, X(r.min + (i + 1) * pas) - X(r.min + i * pas) - 2)} height={H - b - Y(c)} fill="#86efac" />)}
      <path d={courbe} fill="none" stroke="#0a0f0c" strokeWidth="2" />
      <line x1={g} x2={W - d} y1={H - b} y2={H - b} stroke="#1b2538" />
      {[x0 + marge, (x0 + x1) / 2, x1 - marge].map((v) => <text key={v} x={X(v)} y={H - b + 18} textAnchor="middle" fontSize="11" fill="#66748b">{f(v)}</text>)}
      {ligne(r.lsi, '#e5484d', 'LSI')}{ligne(r.lss, '#e5484d', 'LSS')}{cible !== null && ligne(cible, '#2563eb', 'Cible')}
    </svg>
  );
}

export const capabilite = {
  id: 'capabilite',
  nom: 'Capabilité (Cp, Cpk)',
  ico: '📐',
  court: 'Savoir si un procédé tient ses tolérances, à partir d’une série de mesures.',
  fiche: (
    <>
      <p>La capabilité compare la dispersion d’un procédé à la tolérance demandée (ISO 22514-2). Exemple : le poids des sachets doit rester entre 495 et 515 g.</p>
      <ul>
        <li><b>Cp</b> = (LSS − LSI) / 6σ : le procédé est-il assez précis ?</li>
        <li><b>Cpk</b> = plus petit écart entre la moyenne et une limite, divisé par 3σ : est-il aussi bien centré ?</li>
        <li>Repère courant : Cpk ≥ 1,33 capable ; entre 1 et 1,33 juste ; moins de 1, des pièces sortent des tolérances.</li>
        <li>Prenez au moins 30 mesures, sur un procédé stable (vérifiez avec la carte de contrôle).</li>
      </ul>
    </>
  ),
  vide: () => ({ titre: '', date: aujourdhui(), reference: '', redacteur: '', service: '', caracteristique: '', unite: '', lsi: '', lss: '', cible: '', mesures: '', conclusion: '' }),
  exemple: () => ({
    titre: 'Poids des sachets d’arraw 500 g', date: aujourdhui(), reference: 'CAP-07', redacteur: 'Awa Diop', service: 'Conditionnement', caracteristique: 'Poids net du sachet', unite: 'g', lsi: '495', lss: '515', cible: '505',
    mesures: '503 506 501 508 504 507 499 505 510 502 506 504 503 509 505 501 507 504 506 502 505 508 503 500 506 504 507 505 502 509 504 506',
    conclusion: 'Procédé juste capable : Cpk de 1,20 pour un objectif de 1,33. Réduire la dispersion de la doseuse (réglage, entretien), puis refaire 30 mesures.',
  }),
  Formulaire({ data, set }) {
    const r = calculer(data);
    const [v, c] = verdict(r.cpk);
    return (
      <>
        <div className="panneau">
          <h2><span className="num">1</span>Caractéristique et tolérances</h2>
          <div className="deux">
            <Champ label="Caractéristique mesurée" value={data.caracteristique} onChange={(x) => set({ caracteristique: x })} placeholder="Ex. : Poids net du sachet" />
            <Champ label="Unité" value={data.unite} onChange={(x) => set({ unite: x })} placeholder="g, mm, °C…" />
          </div>
          <div className="trois">
            <Champ label="Limite inférieure (LSI)" value={data.lsi} onChange={(x) => set({ lsi: x })} />
            <Champ label="Cible" value={data.cible} onChange={(x) => set({ cible: x })} />
            <Champ label="Limite supérieure (LSS)" value={data.lss} onChange={(x) => set({ lss: x })} />
          </div>
        </div>
        <div className="panneau">
          <h2><span className="num">2</span>Mesures ({r.n})</h2>
          <Champ label="Collez ou tapez les mesures, séparées par des espaces ou des retours à la ligne" multi rows={5} value={data.mesures} onChange={(x) => set({ mesures: x })} />
          {r.n >= 2 && <p className="aide" style={{ margin: 0 }}>Moyenne {f(r.moy)} · écart-type {f(r.sigma, 3)} · Cp {f(r.cp)} · Cpk {f(r.cpk)} · <b style={{ color: c }}>{v}</b>{r.n < 30 ? ' · moins de 30 mesures : résultat indicatif' : ''}</p>}
        </div>
        <div className="panneau"><h2><span className="num">3</span>Conclusion</h2><Champ label="Décision et actions" multi value={data.conclusion} onChange={(x) => set({ conclusion: x })} /></div>
      </>
    );
  },
  Document({ data }) {
    const r = calculer(data);
    const [v, c] = verdict(r.cpk);
    const u = data.unite ? ` ${data.unite}` : '';
    const cases = [['Mesures', r.n], ['Moyenne', `${f(r.moy)}${u}`], ['Écart-type σ', `${f(r.sigma, 3)}${u}`], ['Cp', f(r.cp)], ['Cpk', f(r.cpk)], ['Hors tolérance', r.horsTol ?? '—']];
    return (
      <>
        <div className="doc-encadre evite-coupure">{`${data.caracteristique || 'Caractéristique'} · tolérance ${data.lsi || '—'} à ${data.lss || '—'}${u}${data.cible ? ` · cible ${data.cible}${u}` : ''}`}</div>
        <h2>Résultats</h2>
        <div className="evite-coupure" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
          {cases.map(([l, x]) => <div key={l} style={{ border: '1px solid #dfe5ee', borderRadius: 10, padding: '8px 10px' }}><div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: '#8190a8' }}>{l}</div><div style={{ fontFamily: 'Sora', fontWeight: 800, fontSize: 18 }}>{x}</div></div>)}
        </div>
        <div className="doc-encadre evite-coupure" style={{ marginTop: 10, borderColor: c, color: c, fontWeight: 800 }}>{v}{r.n > 0 && r.n < 30 ? ' (moins de 30 mesures : résultat indicatif)' : ''}</div>
        <h2>Répartition des mesures</h2>
        <div className="evite-coupure"><Histogramme r={r} cible={num(data.cible)} /></div>
        <h2>Conclusion</h2>
        <div className="doc-encadre">{data.conclusion || '—'}</div>
        <p style={{ color: '#66748b', fontSize: 11 }}>Méthode : ISO 22514-2 ; σ calculé sur l’échantillon (n − 1). Repères : Cpk ≥ 1,33 capable, 1 à 1,33 juste, moins de 1 non capable.</p>
      </>
    );
  },
};
