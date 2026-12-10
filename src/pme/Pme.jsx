import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Champ } from '../components/Champs.jsx';
import { Doc } from '../components/Doc.jsx';
import { aujourdhui, creerPdf, dateFr, ecrireBrouillon, ecrireEntreprise, lireBrouillon, lireEntreprise, telecharger } from '../lib.js';
import { CATEGORIES, outil as trouverOutil } from '../tools/index.js';
import { ACTIVITES, CHAPITRES, ITEMS, LIB, PROCEDURES, STATUTS, TYPES, choisirSecteur, zones } from './donnees.js';
import { Accueil, Admin, EntrepriseActive, MonCompte, cacheDe, espaceActif, useEnLigne } from './EnLigne.jsx';
import './pme.css';

/* ---------- Données et outils ---------- */
const CLE = 'qb:pme';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const jours = (iso) => (iso ? Math.floor((new Date(aujourdhui()) - new Date(iso)) / 86400000) : Infinity);
const ajoute = (iso, n) => { const d = new Date(iso); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const nombre = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const POINTS = { oui: 1, partiel: 0.5, non: 0 };

const VIDE = () => ({
  profil: { nom: '', activite: 'jus', responsable: '', effectif: '', adresse: '', telephone: '', eau: 'reseau', froid: true, produits: '' },
  limites: {}, valide: null, diag: {}, audits: [], registres: [], nettoyage: [], nc: [], mp: [], prod: [], fournisseurs: [], personnel: [], exemple: false,
  delais: { visite: 365, formation: 365 },
});

function exemple() {
  const j = (n) => ajoute(aujourdhui(), -n);
  const d = VIDE();
  const mp1 = uid(), mp2 = uid(), mp3 = uid();
  return {
    ...d, exemple: true,
    profil: { nom: 'Jus Kër Yaay', activite: 'jus', responsable: 'Awa Diop', effectif: '6', adresse: 'Parcelles Assainies, Unité 15, Dakar', telephone: '77 000 00 00', eau: 'reseau', froid: true, produits: 'Jus de bissap, bouye et gingembre en bouteilles de 33 cl et 1 L' },
    diag: Object.fromEntries(ITEMS.map((it, i) => [it.id, i % 5 === 3 ? 'non' : i % 4 === 1 ? 'partiel' : 'oui'])),
    audits: [{ id: uid(), date: j(160), auditeur: 'Awa Diop', score: 54 }, { id: uid(), date: j(20), auditeur: 'Awa Diop', score: 68 }],
    registres: [
      { id: uid(), etape: 5, date: j(2), heure: '09:10', lot: 'B-1207-1', valeur: '88', conforme: true, commentaire: '', visa: 'AD' },
      { id: uid(), etape: 6, date: j(2), heure: '09:40', lot: 'B-1207-1', valeur: '84', conforme: true, commentaire: '', visa: 'AD' },
      { id: uid(), etape: 7, date: j(2), heure: '18:00', lot: '', valeur: '3', conforme: true, commentaire: '', visa: 'FS' },
      { id: uid(), etape: 5, date: j(1), heure: '09:05', lot: 'B-1208-1', valeur: '82', conforme: false, commentaire: 'Gaz terminé en cours de chauffe', visa: 'AD' },
      { id: uid(), etape: 5, date: j(1), heure: '10:20', lot: 'B-1208-1', valeur: '86', conforme: true, commentaire: 'Lot repasteurisé', visa: 'AD' },
      { id: uid(), etape: 7, date: j(1), heure: '08:00', lot: '', valeur: '4', conforme: true, commentaire: '', visa: 'FS' },
    ],
    nettoyage: [{ id: uid(), date: j(1), zone: 'Plans de travail', visa: 'FS' }, { id: uid(), date: j(1), zone: 'Cuves et tamis', visa: 'MN' }],
    nc: [
      { id: uid(), num: 'NC-001', date: j(1), source: 'Registre CCP', description: 'Pasteurisation : 82 °C (limite ≥ 85 °C)', lot: 'B-1208-1', gravite: 'majeure', correction: 'Lot repasteurisé à 86 °C pendant 15 min', pq: ['La température n’a pas atteint 85 °C', 'Le gaz s’est terminé pendant la chauffe', 'La bouteille de gaz n’a pas été vérifiée avant', 'Pas de bouteille de réserve', 'Aucun stock minimum défini pour le gaz'], action: 'Toujours une bouteille de gaz pleine en réserve ; vérification avant chaque lot', resp: 'Awa Diop', echeance: ajoute(aujourdhui(), 7), statut: 'en cours', efficacite: '' },
      { id: uid(), num: 'NC-002', date: j(20), source: 'Audit interne', description: 'Pas de moustiquaire à la fenêtre de la salle de production', lot: '', gravite: 'mineure', correction: '', pq: ['', '', '', '', ''], action: 'Poser une moustiquaire', resp: 'Moussa Ndiaye', echeance: j(5), statut: 'ouverte', efficacite: '' },
    ],
    mp: [
      { id: mp1, date: j(4), matiere: 'Fleurs de bissap séchées', fournisseur: 'GIE Ndeye Fatou', lotF: 'BS-25-11', qte: '25 kg', dlc: ajoute(aujourdhui(), 200), lot: 'MP-1204-1' },
      { id: mp2, date: j(4), matiere: 'Sucre en poudre', fournisseur: 'CSS distributeur Thiaroye', lotF: 'S2611', qte: '50 kg', dlc: ajoute(aujourdhui(), 500), lot: 'MP-1204-2' },
      { id: mp3, date: j(3), matiere: 'Bouteilles PET 33 cl', fournisseur: 'Emballages Dakar', lotF: 'PET-881', qte: '1 000', dlc: '', lot: 'MP-1205-1' },
    ],
    prod: [
      { id: uid(), date: j(2), produit: 'Jus de bissap 33 cl', lot: 'B-1207-1', qte: '240 bouteilles', mps: [mp1, mp2, mp3], clients: 'Boutique Keur Massar ; Cantine École Saint Jean' },
      { id: uid(), date: j(1), produit: 'Jus de bissap 33 cl', lot: 'B-1208-1', qte: '200 bouteilles', mps: [mp1, mp2, mp3], clients: 'Supérette Unité 15' },
    ],
    fournisseurs: [
      { id: uid(), nom: 'GIE Ndeye Fatou', produit: 'Fleurs de bissap', contact: '77 111 11 11', notes: { q: 4, d: 4, h: 3, doc: 2 }, date: j(60) },
      { id: uid(), nom: 'Emballages Dakar', produit: 'Bouteilles PET', contact: '33 800 00 00', notes: { q: 5, d: 3, h: 4, doc: 5 }, date: j(60) },
      { id: uid(), nom: 'Vendeur marché Tilène', produit: 'Gingembre frais', contact: '', notes: { q: 2, d: 3, h: 1, doc: 1 }, date: j(30) },
    ],
    personnel: [
      { id: uid(), nom: 'Awa Diop', poste: 'Gérante, responsable qualité', visite: j(100), formation: j(100) },
      { id: uid(), nom: 'Fatou Sarr', poste: 'Opératrice production', visite: j(380), formation: j(200) },
      { id: uid(), nom: 'Moussa Ndiaye', poste: 'Livreur, entretien', visite: j(30), formation: '' },
    ],
  };
}

const fusion = (v) => ({ ...VIDE(), ...v, profil: { ...VIDE().profil, ...(v?.profil || {}) }, delais: { ...VIDE().delais, ...(v?.delais || {}) } });
function charger() {
  try { const a = espaceActif(); const c = a && JSON.parse(localStorage.getItem(cacheDe(a.id)) || 'null'); if (c) return fusion(c); } catch { /* rien */ }
  try { const v = JSON.parse(localStorage.getItem(CLE) || 'null'); if (v) return { ...VIDE(), ...v, profil: { ...VIDE().profil, ...v.profil } }; } catch { /* rien */ }
  return exemple();
}

/* Étapes du plan avec les limites adaptées par l'entreprise. */
export function etapesDe(s) {
  const a = ACTIVITES[s.profil.activite] || ACTIVITES.jus;
  const eauRisque = s.profil.eau !== 'reseau';
  return a.steps.map((st, i) => {
    const c = { ...st, i, d: [...st.d] };
    if (st.w && eauRisque) { c.d.push(['B', `Eau de ${s.profil.eau} non traitée`]); c.m += ' ; eau chlorée avant usage et analysée chaque année'; }
    if (st.p) {
      const o = s.limites[`${s.profil.activite}:${i}`];
      c.p = { ...st.p, norme: st.p.lim, adapte: !!o, ...(o || {}) };
    }
    return c;
  });
}
const conformeA = (p, valeur) => {
  const v = nombre(valeur);
  if (!p?.num || v === null) return null;
  if (p.num.min != null) return v >= p.num.min;
  return v <= p.num.max;
};
const scoreDiag = (diag) => {
  const rep = ITEMS.filter((it) => diag[it.id] && diag[it.id] !== 'na');
  return rep.length ? Math.round((rep.reduce((t, it) => t + POINTS[diag[it.id]], 0) / rep.length) * 100) : 0;
};
const scoreFournisseur = (f) => Math.round(((f.notes.q * 2 + f.notes.d + f.notes.h * 2 + f.notes.doc) / 30) * 100);
const statutFournisseur = (sc) => (sc >= 70 ? ['Agréé', 'ok'] : sc >= 50 ? ['Sous surveillance', 'att'] : ['Non agréé', 'ko']);

const MODULES = [
  ['', 'Tableau de bord'], ['profil', 'Entreprise'], ['diagnostic', 'Diagnostic et audit'], ['haccp', 'Plan HACCP'],
  ['documents', 'Documents'], ['registres', 'Registres'], ['nc', 'Non-conformités'], ['tracabilite', 'Traçabilité'],
  ['fournisseurs', 'Fournisseurs'], ['personnel', 'Personnel'], ['indicateurs', 'Indicateurs'], ['outils', 'Tous les outils'],
];

const NOMS = Object.fromEntries(MODULES);
const nomModule = (k) => (k === 'haccp' ? LIB.plan : k === 'profil' ? LIB.entreprise : NOMS[k]);
const ICONES = { '': '📊', indicateurs: '📈', profil: '🏭', diagnostic: '✅', haccp: '🛡️', documents: '📄', registres: '📝', nc: '⚠️', tracabilite: '🔗', fournisseurs: '🚚', personnel: '👥', outils: '🧰' };
const GROUPES = [
  ['Piloter', ['', 'indicateurs']],
  ['Mettre en place', ['profil', 'diagnostic', 'haccp', 'documents']],
  ['Au quotidien', ['registres', 'nc', 'tracabilite']],
  ['Ressources', ['fournisseurs', 'personnel']],
  ['Aller plus loin', ['outils']],
];

/* Outils QualiBox proposés dans chaque module. */
const LIES = {
  '': ['diagnostic-pme', 'plan-action', 'revue-direction'],
  diagnostic: ['diagnostic-pme', 'audit-haccp', 'audit-iso-9001', 'audit-5s', 'programme-audits', 'swot'],
  haccp: ['haccp', 'nuisibles', 'amdec', 'matrice-risques', 'controle-reception', 'plan-nettoyage'],
  documents: ['politique-qualite', 'cartographie', 'fiche-processus', 'mode-operatoire', 'veille-reglementaire', 'document-unique', 'plan-urgence', 'aspects-env', 'dechets'],
  registres: ['releve-temperatures', 'carte-controle', 'plan-nettoyage', 'etalonnage', 'nuisibles', 'dechets'],
  nc: ['pareto', 'plan-action', 'reclamations', 'pdca'],
  tracabilite: ['tracabilite', 'controle-reception'],
  fournisseurs: ['eval-fournisseurs', 'controle-reception'],
  personnel: ['fiche-poste', 'matrice-competences', 'plan-formation', 'registre-accidents', 'document-unique'],
  indicateurs: ['indicateurs', 'carte-controle', 'capabilite', 'pareto', 'satisfaction-client', 'revue-direction', 'pdca'],
};
const ORIG_PA = ['Audit interne', 'Audit externe', 'Réclamation client', 'Non-conformité', 'Revue de direction', 'Analyse des risques', 'Idée d’amélioration', 'Autre'];

/* Données de l'entreprise reprises dans les outils QualiBox. */
function preRemplir(id, s, nc) {
  const d = nc?.description || '';
  const racine = nc ? nc.pq.filter(Boolean).pop() || '' : '';
  const ouvertes = s.nc.filter((n) => n.statut !== 'clôturée');
  const parOrigine = Object.entries(s.nc.reduce((t, n) => ({ ...t, [n.source || 'Autre']: (t[n.source || 'Autre'] || 0) + 1 }), {}));
  const base = { titre: d || s.profil.nom, redacteur: s.profil.responsable, service: ACTIVITES[s.profil.activite]?.court || '' };
  const f = {
    ishikawa: nc && { effet: d, principale: racine, action: nc.action },
    '5-pourquoi': nc && { probleme: d, pourquoi: nc.pq, racine, action: nc.action, responsable: nc.resp, echeance: nc.echeance },
    '8d': nc && { produit: nc.lot },
    'fiche-nc': nc && { reference: nc.num, detecte: nc.date, produit: nc.lot, description: d, gravite: nc.gravite, cause: nc.pq.filter(Boolean).join(' → '), corrective: nc.action, resp: nc.resp, echeance: nc.echeance, verification: nc.efficacite },
    pareto: parOrigine.length ? { titre: 'Non-conformités par origine', objet: 'Non-conformités', unite: 'NC', categories: parOrigine.sort((a, b) => b[1] - a[1]).map(([nom, nb]) => ({ nom, nb: String(nb) })) } : null,
    'plan-action': ouvertes.length ? { titre: 'Plan d’actions qualité', contexte: 'Actions issues des non-conformités, des registres et de l’audit interne.', actions: ouvertes.map((n) => ({ action: n.action || n.description, origine: ORIG_PA.includes(n.source) ? n.source : 'Non-conformité', resp: n.resp, echeance: n.echeance, statut: 'a_faire', avancement: 0, preuve: '' })) } : null,
    ...autres(id, s),
  }[id];
  return f ? { ...base, ...f } : null;
}

/* Reprise des modules dans les autres outils QualiBox. */
function autres(id, s) {
  const act = ACTIVITES[s.profil.activite] || ACTIVITES.jus;
  const et = etapesDe(s);
  const mois = new Date().getMonth() + 2 > 12 ? 1 : new Date().getMonth() + 2;
  const freq = (f) => (/usage|lot|service/i.test(f) ? 'Après chaque usage' : /semaine/i.test(f) ? 'Hebdomadaire' : /mois/i.test(f) ? 'Mensuelle' : 'Quotidienne');
  const persoAFormer = s.personnel.filter((p) => !p.formation || jours(p.formation) > s.delais.formation);
  const dernierLot = [...s.prod].sort((a, b) => a.date.localeCompare(b.date)).pop();
  const temp = et.filter((e) => e.p?.num?.u === '°C');
  const ouvertes = s.nc.filter((n) => n.statut !== 'clôturée');
  const ind = calculer(s);
  const c = act === ACTIVITES.cosm ? 'ISO 22716' : 'HACCP / ISO 22000';
  const out = {};
  if (id === 'haccp') out.haccp = { titre: `Plan HACCP · ${s.profil.nom || act.court}`, produit: s.profil.produits || act.produit, usage: 'Consommation par le grand public', etapes: et.flatMap((e) => e.d.map(([t, d]) => ({ etape: `${e.i + 1}. ${e.e}`, type: t, danger: d, mesure: e.m, niveau: e.t === 'ccp' ? 'ccp' : e.t === 'oprp' ? 'prpo' : 'non', limite: e.p?.lim || '', surveillance: e.p?.surv || '', correction: e.p?.corr || '', enregistrement: e.p?.enr || '' }))), verification: 'Audit interne annuel, revue des registres chaque semaine, vérification des thermomètres chaque année.' };
  if (id === 'eval-fournisseurs' && s.fournisseurs.length) out['eval-fournisseurs'] = { titre: 'Évaluation des fournisseurs', periode: String(new Date().getFullYear()), criteres: [{ nom: 'Qualité des produits', poids: 33 }, { nom: 'Respect des délais', poids: 17 }, { nom: 'Hygiène du transport et du site', poids: 33 }, { nom: 'Documents (factures, lots, analyses)', poids: 17 }], fournisseurs: s.fournisseurs.map((f) => ({ nom: f.nom, produit: f.produit, notes: ['q', 'd', 'h', 'doc'].map((k) => Math.max(1, Math.min(4, Math.round(((f.notes[k] - 1) * 3) / 4) + 1))), commentaire: f.contact ? `Contact : ${f.contact}` : '' })) };
  if (id === 'plan-formation') out['plan-formation'] = { titre: 'Plan de formation', annee: String(new Date().getFullYear() + (new Date().getMonth() > 9 ? 1 : 0)), formations: [
    { formation: act === ACTIVITES.cosm ? 'Bonnes pratiques de fabrication (ISO 22716)' : 'Hygiène alimentaire et bonnes pratiques', public: persoAFormer.map((p) => p.nom).join(', ') || 'Toute l’équipe', objectif: 'Appliquer les règles d’hygiène au poste', type: 'Interne', organisme: s.profil.responsable, mois, heures: 4, personnes: Math.max(1, persoAFormer.length || s.personnel.length), cout: 0, statut: 'prevue', efficacite: 'Observation au poste après 1 mois', evaluation: '' },
    { formation: 'Surveillance des points critiques et actions en cas d’écart', public: 'Personnes qui remplissent les registres', objectif: 'Mesurer, enregistrer, réagir', type: 'Interne', organisme: s.profil.responsable, mois, heures: 2, personnes: Math.max(1, s.personnel.length), cout: 0, statut: 'prevue', efficacite: 'Registres complets et justes', evaluation: '' },
  ] };
  if (id === 'matrice-competences' && s.personnel.length) out['matrice-competences'] = { titre: 'Matrice des compétences', competences: ['Hygiène', 'Surveillance des CCP', 'Nettoyage', 'Traçabilité'], personnes: s.personnel.map((p) => ({ nom: p.nom, fonction: p.poste, niveaux: [p.formation && jours(p.formation) <= s.delais.formation ? 2 : 0, 0, 0, 0] })), plan: persoAFormer.length ? `Former à l’hygiène : ${persoAFormer.map((p) => p.nom).join(', ')}.` : '' };
  if (id === 'tracabilite' && dernierLot) out.tracabilite = { titre: `Fiche de traçabilité · lot ${dernierLot.lot}`, lot: dernierLot.lot, produit: dernierLot.produit, fabrication: dernierLot.date, quantite: dernierLot.qte, unite: '', matieres: dernierLot.mps.map((mid) => s.mp.find((m) => m.id === mid)).filter(Boolean).map((m) => ({ matiere: m.matiere, fournisseur: m.fournisseur, lot: m.lotF || m.lot, quantite: m.qte, reception: m.date })), etapes: et.filter((e) => e.p).map((e) => ({ etape: e.e, date: dernierLot.date, operateur: '', controle: e.p.lim })), expeditions: dernierLot.clients.split(';').map((x) => x.trim()).filter(Boolean).map((cl) => ({ client: cl, date: dernierLot.date, quantite: '', document: '' })) };
  if (id === 'plan-nettoyage') out['plan-nettoyage'] = { titre: 'Plan de nettoyage et désinfection', lieu: s.profil.adresse, lignes: zones(s.profil.activite, s.profil.froid).map(([zone, f, methode, produit]) => ({ zone, element: '', frequence: freq(f), produit, methode, resp: s.profil.responsable })) };
  if (id === 'controle-reception' && s.mp.length) out['controle-reception'] = { titre: 'Contrôle à réception', periode: '', livraisons: s.mp.slice(-15).map((m) => ({ date: m.date, fournisseur: m.fournisseur, produit: m.matiere, lot: m.lotF, temp: '', tempMax: '', checks: { quantite: true, emballage: true, etiquetage: true, aspect: true, documents: true }, decision: 'accepte', commentaire: m.qte ? `Quantité : ${m.qte}` : '', visa: '' })) };
  if (id === 'politique-qualite') { const pq = PROCEDURES[0].corps(s.profil, act); out['politique-qualite'] = { titre: LIB.politique, mission: pq.intro, vision: '', axes: pq.objectifs.map((o) => ({ axe: act.ecole ? 'Réussite et sécurité des élèves' : 'Sécurité et conformité des produits', objectif: o, indicateur: '', cible: '' })), engagements: pq.engagements, signataire: s.profil.responsable, fonction: 'Gérant(e)' }; }
  if (id === 'releve-temperatures' && temp.length) { const rs = s.registres.filter((r) => temp.some((e) => e.i === r.etape)).sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure)); out['releve-temperatures'] = { titre: 'Relevé de températures', equipements: temp.map((e) => ({ nom: e.e, type: e.p.num.min != null && e.p.num.min >= 50 ? 'chaud' : 'positif', min: e.p.num.min ?? '', max: e.p.num.max ?? '' })), releves: rs.length ? rs.map((r) => ({ date: r.date, moment: r.heure < '12:00' ? 'Matin' : r.heure < '15:00' ? 'Midi' : 'Soir', valeurs: temp.map((e) => (e.i === r.etape ? r.valeur : '')), visa: r.visa, action: r.commentaire })) : [{ date: aujourdhui(), moment: 'Matin', valeurs: temp.map(() => ''), visa: '', action: '' }] }; }
  if (id === 'programme-audits') out['programme-audits'] = { titre: 'Programme d’audits', annee: String(new Date().getFullYear() + 1), objectifs: 'Vérifier l’application des bonnes pratiques et du plan HACCP, et l’efficacité des actions.', audits: [{ theme: 'Bonnes pratiques et plan HACCP', type: 'Audit interne', referentiel: c, auditeur: s.profil.responsable, audite: s.profil.nom, mois, statut: 'prevu' }, ...s.fournisseurs.filter((f) => scoreFournisseur(f) < 70).map((f) => ({ theme: `Fournisseur ${f.nom}`, type: 'Audit fournisseur', referentiel: c, auditeur: s.profil.responsable, audite: f.nom, mois: mois === 12 ? 1 : mois + 1, statut: 'prevu' }))] };
  if (id === 'revue-direction') { const t = (k) => ind.find((x) => x[0].startsWith(k)); const v = (r) => (r ? `${r[1]}${r[2]}` : '—'); out['revue-direction'] = { titre: 'Revue de direction', periode: String(new Date().getFullYear()), participants: [s.profil.responsable, 'Direction'].filter(Boolean).join(', '), points: { actions: { texte: '', avis: '' }, enjeux: { texte: '', avis: '' }, clients: { texte: '', avis: '' }, objectifs: { texte: `Bonnes pratiques : ${v(t('Bonnes'))} (objectif ≥ 80 %).`, avis: scoreDiag(s.diag) >= 80 ? 'ok' : 'surveiller' }, processus: { texte: `Relevés conformes sur 30 jours : ${v(t('Relevés'))} ; lots tracés : ${v(t('Lots'))}.`, avis: '' }, nc: { texte: `${s.nc.length} non-conformités dont ${ouvertes.length} ouvertes ; délai moyen de clôture : ${v(t('Délai'))}.`, avis: ouvertes.length ? 'surveiller' : 'ok' }, mesures: { texte: '', avis: '' }, audits: { texte: s.audits.length ? `Dernier audit : ${[...s.audits].sort((a, b) => a.date.localeCompare(b.date)).pop().score} %.` : 'Aucun audit interne réalisé.', avis: s.audits.length ? 'ok' : 'insuffisant' }, fournisseurs: { texte: `Fournisseurs agréés : ${v(t('Fournisseurs'))}.`, avis: '' }, ressources: { texte: `Personnel à jour (visite et formation) : ${v(t('Personnel'))}.`, avis: '' }, risques: { texte: '', avis: '' }, amelioration: { texte: '', avis: '' } }, decisions: ouvertes.slice(0, 5).map((n) => ({ decision: n.action || n.description, type: 'Amélioration', resp: n.resp, echeance: n.echeance })), conclusion: '' }; }
  return out;
}

/* ---------- Petits composants ---------- */
const Sel = ({ label, value, onChange, options }) => (
  <div className="champ"><label>{label}</label>
    <select value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </div>
);
const Pill = ({ t }) => <span className={`pm-pill ${t}`}>{STATUTS[t]}</span>;
const Etat = ({ k, children }) => <span className={`pm-etat ${k}`}>{children}</span>;
const Vide = ({ children }) => <p className="pm-vide">{children}</p>;
function Tete({ titre, texte, children }) {
  return <div className="pm-tete"><div><h2>{titre}</h2>{texte && <p>{texte}</p>}</div>{children && <div className="pm-actions">{children}</div>}</div>;
}

/* ---------- Page principale ---------- */
export function Pme() {
  const { module = '' } = useParams();
  const [s, setS] = useState(charger);
  const [job, setJob] = useState(null);
  const [toast, setToast] = useState('');
  const [menu, setMenu] = useState(false);
  const capture = useRef(null);
  const aller = useNavigate();
  choisirSecteur(s.profil.activite);
  const ent = useMemo(() => { const e = lireEntreprise(); return { ...e, nom: s.profil.nom || e.nom }; }, [s.profil.nom]);

  const ligne = useEnLigne(s, (d) => setS(fusion(d)), setToast);
  useEffect(() => { if (ligne.actif) return; try { localStorage.setItem(CLE, JSON.stringify(s)); } catch { /* plein */ } }, [s, ligne.actif]);
  useEffect(() => { document.title = 'QualiBox PME · Système qualité de votre entreprise'; }, []);
  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(''), 3000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => {
    if (!job) return;
    let annule = false;
    (async () => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      try {
        const blob = await creerPdf(capture.current);
        if (!annule) { telecharger(blob, `QualiBox-PME-${job.fichier}.pdf`); setToast('PDF téléchargé.'); }
      } catch { setToast('Le PDF n’a pas pu être créé. Réessayez.'); }
      if (!annule) setJob(null);
    })();
    return () => { annule = true; };
  }, [job]);

  if (module !== 'admin' && !MODULES.some(([k]) => k === module)) return <Navigate to="/pme" replace />;
  const maj = (patch) => setS((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) }));
  const pdf = (titre, fichier, contenu, sujet) => { if (!job) setJob({ titre, fichier, contenu, sujet }); };
  const pret = !ligne.session || !!ligne.actif;
  const titreModule = module === 'admin' ? 'Console admin' : nomModule(module) || 'Tableau de bord';
  const ouvrir = (id, nc) => {
    const o = trouverOutil(id);
    if (!o) return;
    const e = lireEntreprise();
    if (!s.exemple) ecrireEntreprise({ ...e, nom: e.nom || s.profil.nom, redacteur: e.redacteur || s.profil.responsable });
    const pre = preRemplir(id, s, nc);
    if (pre) ecrireBrouillon(o.id, { ...o.vide(), ...pre });
    else if (!Object.keys(lireBrouillon(o.id, {})).length) ecrireBrouillon(o.id, { ...o.vide(), redacteur: s.profil.responsable });
    aller(`/outil/${o.id}?pme=1`);
  };
  const ctx = { s, maj, pdf, ouvrir, occupe: !!job, toast: setToast, etapes: etapesDe(s), act: ACTIVITES[s.profil.activite] || ACTIVITES.jus };
  const Vue = { admin: () => null, outils: ToutOutils, '': Bord, profil: Profil, diagnostic: Diagnostic, haccp: Haccp, documents: Documents, registres: Registres, nc: NonConf, tracabilite: Traca, fournisseurs: Fournisseurs, personnel: Personnel, indicateurs: Indicateurs }[module];

  return (
    <div className="pa-shell">
      <aside className={`pa-side${menu ? ' open' : ''}`}>
        <div className="pa-head">
          <Link to="/pme" className="pa-logo" onClick={() => setMenu(false)}><img src="/q-entete.png" alt="" /><span>QualiBox <b>PME</b></span></Link>
          <EntrepriseActive ligne={ligne} s={s} VIDE={VIDE} act={ctx.act} />
        </div>
        <nav className="pa-nav" aria-label="Modules" onClick={(e) => { if (e.target.closest('a')) setMenu(false); }}>
          {GROUPES.map(([g, ks]) => (
            <div key={g} className="pa-groupe">
              <span>{g}</span>
              {ks.filter((k) => !(ctx.act.ecole && k === 'tracabilite')).map((k) => <NavLink key={k} end to={k ? `/pme/${k}` : '/pme'} className={({ isActive }) => (isActive ? 'on' : '')}><i className="ic">{k === 'profil' && ctx.act.ecole ? '🏫' : ICONES[k]}</i>{nomModule(k)}</NavLink>)}
            </div>
          ))}
          {ligne.session?.compte?.admin && <div className="pa-groupe"><span>Administration</span><NavLink to="/pme/admin" className={({ isActive }) => (isActive ? 'on' : '')}><i className="ic">⚙️</i>Console admin</NavLink></div>}
        </nav>
        <div className="pa-foot">
          <MonCompte ligne={ligne} s={s} />
          <Link to="/" className="pa-retour">← Boîte à outils QualiBox</Link>
        </div>
      </aside>
      {menu && <div className="pa-voile" onClick={() => setMenu(false)} aria-hidden="true" />}
      <div className="pa-main">
        <div className="pa-topbar"><button type="button" aria-label="Ouvrir le menu" onClick={() => setMenu(true)}>☰</button><b>{titreModule}</b></div>
        <div className="pa-content">
          {s.exemple && !ligne.session && module !== 'admin' && (
            <div className="pa-note">
              <span>Ceci est un <b>exemple</b> (Jus Kër Yaay) pour découvrir l’outil.</span>
              <button type="button" className="btn secondaire petit" onClick={() => { if (window.confirm('Effacer l’exemple et commencer avec votre entreprise ?')) setS(VIDE()); }}>Commencer avec mon entreprise</button>
            </div>
          )}
          {module === 'admin' ? <Admin ligne={ligne} secteurs={Object.fromEntries(Object.entries(ACTIVITES).map(([k, a]) => [k, a.court]))} />
            : !pret ? <Accueil ligne={ligne} s={s} VIDE={VIDE} />
            : <><Vue ctx={ctx} />{LIES[module] && <OutilsLies ids={LIES[module]} ouvrir={ouvrir} />}</>}
        </div>
      </div>
      <div className="hors-ecran" aria-hidden="true">
        {job && <div ref={capture}><Doc outil={{ nom: job.titre }} entreprise={ent} meta={{ titre: job.sujet || s.profil.nom, date: aujourdhui(), redacteur: s.profil.responsable, reference: 'QB-PME' }}>{job.contenu}</Doc></div>}
      </div>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

/* ---------- Tableau de bord ---------- */
function alertesDe(s, etapes) {
  const a = [];
  s.personnel.forEach((p) => {
    if (jours(p.visite) > s.delais.visite) a.push(['ko', `Visite médicale expirée : ${p.nom}`, 'personnel']);
    else if (jours(p.visite) > s.delais.visite - 30) a.push(['att', `Visite médicale à renouveler bientôt : ${p.nom}`, 'personnel']);
    if (!p.formation) a.push(['ko', `${LIB.formation} jamais faite : ${p.nom}`, 'personnel']);
    else if (jours(p.formation) > s.delais.formation) a.push(['att', `${LIB.formation} à renouveler : ${p.nom}`, 'personnel']);
  });
  s.nc.filter((n) => n.statut !== 'clôturée' && n.echeance && n.echeance < aujourdhui()).forEach((n) => a.push(['ko', `${n.num} en retard : ${n.description}`, 'nc']));
  s.fournisseurs.filter((f) => scoreFournisseur(f) < 50).forEach((f) => a.push(['att', `Fournisseur non agréé encore utilisé ? ${f.nom}`, 'fournisseurs']));
  const derAudit = s.audits.map((x) => x.date).sort().pop();
  if (!derAudit || jours(derAudit) > 365) a.push(['att', 'Audit interne à réaliser (plus d’un an ou jamais fait)', 'diagnostic']);
  if (!s.valide) a.push(['att', `${LIB.planCourt} pas encore validé`, 'haccp']);
  const aSurveiller = etapes.filter((e) => e.p);
  if (aSurveiller.length && !s.registres.some((r) => jours(r.date) <= 1)) a.push(['att', 'Aucun relevé de surveillance hier ni aujourd’hui', 'registres']);
  return a;
}

function Bord({ ctx }) {
  const { s, etapes } = ctx;
  const sc = scoreDiag(s.diag);
  const rec = s.registres.filter((r) => jours(r.date) <= 30);
  const ouvertes = s.nc.filter((n) => n.statut !== 'clôturée');
  const alertes = alertesDe(s, etapes);
  const route = [
    [ACTIVITES[s.profil.activite]?.ecole ? 'Décrire l’école' : 'Décrire l’entreprise', !!(s.profil.nom && s.profil.responsable), 'profil'],
    ['Faire le diagnostic de départ', Object.keys(s.diag).length >= ITEMS.length * 0.8, 'diagnostic'],
    [`Valider le ${LIB.planCourt.charAt(0).toLowerCase()}${LIB.planCourt.slice(1)}`, !!s.valide, 'haccp'],
    ['Imprimer et afficher les documents', !!s.docsImprimes, 'documents'],
    ['Remplir les registres chaque jour', rec.length >= 5, 'registres'],
    ['Évaluer les fournisseurs', s.fournisseurs.length > 0, 'fournisseurs'],
    ['Suivre le personnel', s.personnel.length > 0, 'personnel'],
    ...(ACTIVITES[s.profil.activite]?.ecole ? [] : [['Tenir la traçabilité', s.prod.length > 0, 'tracabilite']]),
    ['Faire un audit interne', s.audits.length > 0, 'diagnostic'],
  ];
  const fait = route.filter((r) => r[1]).length;
  const suite = route.find((r) => !r[1]);
  return (
    <>
      <Tete titre="Tableau de bord" texte={suite ? <>Prochaine étape : <Link to={`/pme/${suite[2]}`}>{suite[0]}</Link></> : 'Toutes les étapes de la démarche sont en place.'}>
        <button type="button" className="btn principal petit" disabled={ctx.occupe} onClick={() => ctx.pdf(LIB.dossier, 'dossier-complet', <DossierComplet ctx={ctx} />, 'Dossier complet')}>{ctx.occupe ? 'Préparation du PDF…' : 'Dossier complet en PDF'}</button>
      </Tete>
      <div className="pm-chiffres">
        <div className="cle"><b>{sc} %</b><span>Bonnes pratiques en place</span></div>
        <div><b>{rec.length ? pct(rec.filter((r) => r.conforme).length, rec.length) : '—'}{rec.length ? ' %' : ''}</b><span>Relevés conformes, 30 jours ({rec.length})</span></div>
        <div><b>{ouvertes.length}</b><span>Non-conformités ouvertes</span></div>
        <div><b>{fait}/{route.length}</b><span>Étapes de la démarche</span></div>
      </div>
      <div className="pm-deux">
        <section className="panneau">
          <h2>Feuille de route</h2>
          <ol className="pm-route">
            {route.map(([t, ok, k], i) => <li key={t} className={ok ? 'ok' : ''}><span>{ok ? '✓' : i + 1}</span><Link to={`/pme/${k}`}>{t}</Link></li>)}
          </ol>
        </section>
        <section className="panneau">
          <h2>Alertes ({alertes.length})</h2>
          {alertes.length ? <ul className="pm-alertes">{alertes.map(([k, t, m], i) => <li key={i} className={k}><Link to={`/pme/${m}`}>{t}</Link></li>)}</ul> : <Vide>Rien à signaler. Tout est à jour.</Vide>}
        </section>
      </div>
      <section className="panneau" style={{ marginTop: 16 }}>
        <h2>Bonnes pratiques par chapitre</h2>
        <Barres lignes={CHAPITRES.map((c) => [c.nom, scoreDiag(Object.fromEntries(c.items.map((_, i) => [`${c.k}${i}`, s.diag[`${c.k}${i}`]]).filter(([, v]) => v)))])} />
      </section>
    </>
  );
}

function Barres({ lignes, unite = '%' }) {
  return (
    <div className="pm-barres">
      {lignes.map(([n, v]) => <div key={n} className="pm-barre"><span>{n}</span><div><i style={{ width: `${Math.max(0, Math.min(100, v))}%` }} className={v >= 80 ? 'ok' : v >= 50 ? 'att' : 'ko'} /></div><b>{v}{unite}</b></div>)}
    </div>
  );
}

/* ---------- Entreprise ---------- */
function Profil({ ctx }) {
  const { s, maj } = ctx;
  const p = s.profil;
  const set = (patch) => maj((x) => ({ profil: { ...x.profil, ...patch }, exemple: false }));
  return (
    <>
      <Tete titre={ACTIVITES[p.activite]?.ecole ? 'Votre école' : 'Votre entreprise'} texte={`Ces réponses servent à rédiger le ${LIB.planCourt.charAt(0).toLowerCase()}${LIB.planCourt.slice(1)}, les procédures et tous les documents.`} />
      <div className="pm-deux">
        <section className="panneau">
          <Champ label={ACTIVITES[p.activite]?.ecole ? 'Nom de l’école' : 'Nom de l’entreprise'} value={p.nom} onChange={(v) => set({ nom: v })} />
          <Sel label="Activité" value={p.activite} onChange={(v) => set({ activite: v })} options={Object.entries(ACTIVITES).map(([k, a]) => [k, a.nom])} />
          <Champ label={ACTIVITES[p.activite]?.ecole ? 'Cycles et classes (ex. : préscolaire, CI à CM2)' : 'Produits fabriqués'} value={p.produits} onChange={(v) => set({ produits: v })} multi rows={2} />
          <div className="deux">
            <Champ label="Responsable qualité" value={p.responsable} onChange={(v) => set({ responsable: v })} />
            <Champ label="Nombre d’employés" type="number" value={p.effectif} onChange={(v) => set({ effectif: v })} />
          </div>
        </section>
        <section className="panneau">
          <Champ label="Adresse" value={p.adresse} onChange={(v) => set({ adresse: v })} />
          <Champ label="Téléphone" value={p.telephone} onChange={(v) => set({ telephone: v })} />
          <Sel label="Source d’eau" value={p.eau} onChange={(v) => set({ eau: v })} options={[['reseau', 'Réseau public (SEN’EAU)'], ['forage', 'Forage'], ['puits', 'Puits']]} />
          <Sel label="Froid disponible" value={p.froid ? 'oui' : 'non'} onChange={(v) => set({ froid: v === 'oui' })} options={[['oui', 'Réfrigérateur ou chambre froide'], ['non', 'Aucun']]} />
          <div className="deux">
            <Champ label="Validité visite médicale (jours)" type="number" value={s.delais.visite} onChange={(v) => maj((x) => ({ delais: { ...x.delais, visite: Number(v) || 365 } }))} />
            <Champ label="Rappel formation (jours)" type="number" value={s.delais.formation} onChange={(v) => maj((x) => ({ delais: { ...x.delais, formation: Number(v) || 365 } }))} />
          </div>
          <p className="aide">Le logo se règle dans <Link to="/mon-entreprise">Mon entreprise</Link> ; il apparaît sur tous les PDF.</p>
        </section>
      </div>
      {p.eau === 'puits' && <p className="pm-alerte ko">Eau de puits : chloration obligatoire et analyse microbiologique avant tout usage en production.</p>}
      {!p.froid && ACTIVITES[p.activite].steps.some((x) => x.f) && <p className="pm-alerte ko">Sans froid, les étapes de stockage ne peuvent pas être maîtrisées : production et vente le jour même, ou réfrigérateur à prévoir en priorité.</p>}
    </>
  );
}

/* ---------- Diagnostic et audit ---------- */
function Diagnostic({ ctx }) {
  const { s, maj, pdf, occupe, toast } = ctx;
  const [auditeur, setAuditeur] = useState(s.profil.responsable);
  const sc = scoreDiag(s.diag);
  const repondre = (id, v) => maj((x) => ({ diag: { ...x.diag, [id]: v } }));
  const ecarts = ITEMS.filter((it) => s.diag[it.id] === 'non' || s.diag[it.id] === 'partiel');
  const enregistrer = () => {
    maj((x) => ({ audits: [...x.audits, { id: uid(), date: aujourdhui(), auditeur, score: sc, reponses: x.diag }] }));
    toast('Audit enregistré.');
  };
  const creerNc = () => {
    maj((x) => {
      const exist = new Set(x.nc.map((c) => c.description));
      const nouvelles = ecarts.filter((it) => !exist.has(it.t)).map((it, k) => nouvelleNc(x, { source: 'Audit interne', description: it.t, gravite: x.diag[it.id] === 'non' ? 'majeure' : 'mineure' }, k + 1));
      return { nc: [...x.nc, ...nouvelles] };
    });
    toast('Actions créées dans les non-conformités.');
  };
  return (
    <>
      <Tete titre={`Diagnostic : ${sc} %`} texte={`${ITEMS.length} ${LIB.diag}. Répondez honnêtement : chaque « non » devient une action.`}>
        <button type="button" className="btn secondaire petit" onClick={creerNc} disabled={!ecarts.length}>Créer les actions ({ecarts.length})</button>
        <button type="button" className="btn secondaire petit" disabled={occupe} onClick={() => pdf('Rapport d’audit interne', 'audit', <DocAudit s={s} auditeur={auditeur} />, `Audit du ${dateFr(aujourdhui())}`)}>Rapport PDF</button>
      </Tete>
      {CHAPITRES.map((c) => (
        <section className="panneau pm-chap" key={c.k}>
          <h2>{c.nom} <small>{c.ref}</small></h2>
          {c.items.map((t, i) => {
            const id = `${c.k}${i}`;
            return (
              <div className="pm-q" key={id}>
                <span>{t}</span>
                <div className="pm-rep" role="radiogroup" aria-label={t}>
                  {[['oui', 'Oui'], ['partiel', 'Partiel'], ['non', 'Non'], ['na', 'N/A']].map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={s.diag[id] === v} className={`r-${v}${s.diag[id] === v ? ' on' : ''}`} onClick={() => repondre(id, v)}>{l}</button>)}
                </div>
              </div>
            );
          })}
        </section>
      ))}
      <section className="panneau">
        <h2>Enregistrer comme audit interne</h2>
        <div className="pm-ligne">
          <Champ label="Auditeur" value={auditeur} onChange={setAuditeur} />
          <button type="button" className="btn principal" onClick={enregistrer}>Enregistrer l’audit du {dateFr(aujourdhui())}</button>
        </div>
        {s.audits.length > 0 && <Barres lignes={[...s.audits].sort((a, b) => a.date.localeCompare(b.date)).map((a) => [`${dateFr(a.date)} · ${a.auditeur || ''}`, a.score])} />}
      </section>
    </>
  );
}

function nouvelleNc(x, champs, decal = 1) {
  const num = `NC-${String(x.nc.length + decal).padStart(3, '0')}`;
  return { id: uid(), num, date: aujourdhui(), source: '', description: '', lot: '', gravite: 'mineure', correction: '', pq: ['', '', '', '', ''], action: '', resp: x.profil.responsable, echeance: ajoute(aujourdhui(), 15), statut: 'ouverte', efficacite: '', ...champs };
}

/* ---------- Plan HACCP ---------- */
function Haccp({ ctx }) {
  const { s, maj, pdf, occupe, etapes, act } = ctx;
  const [sel, setSel] = useState(etapes.findIndex((e) => e.t === 'ccp'));
  const e = etapes[Math.max(0, Math.min(sel, etapes.length - 1))];
  const cle = `${s.profil.activite}:${e.i}`;
  const adapter = (patch) => maj((x) => ({ limites: { ...x.limites, [cle]: { ...(x.limites[cle] || {}), ...patch } }, valide: null }));
  const remettre = () => maj((x) => { const l = { ...x.limites }; delete l[cle]; return { limites: l, valide: null }; });
  const nb = etapes.filter((x) => x.t === 'ccp').length;
  return (
    <>
      <Tete titre={`${LIB.plan} · ${act.court}`} texte={`${etapes.length} ${LIB.etapes}, ${nb} ${LIB.points}. Les limites suivent les références citées ; adaptez-les à votre fonctionnement.`}>
        <button type="button" className="btn secondaire petit" disabled={occupe} onClick={() => pdf(LIB.planCourt, 'plan-maitrise', <DocHaccp s={s} etapes={etapes} act={act} />, act.nom)}>PDF</button>
      </Tete>
      <div className="pm-flux" style={{ '--n': etapes.length > 9 ? Math.ceil(etapes.length / 2) : etapes.length }}>
        {etapes.map((x, i) => <button key={i} type="button" className={`pm-st ${x.t}${i === e.i ? ' on' : ''}`} onClick={() => setSel(i)}><b>{i + 1}</b><span>{x.e}</span><Pill t={x.t} /></button>)}
      </div>
      <section className="panneau pm-detail">
        <div>
          <h2>Étape {e.i + 1} : {e.e}</h2>
          <ul className="pm-dangers">{e.d.map(([t, d], i) => <li key={i}><span className={`pm-chip c${t}`} title={TYPES[t]}>{t}</span>{d}</li>)}</ul>
          <p><b>Mesure de maîtrise :</b> {e.m}.</p>
        </div>
        <div>
          {e.p ? (
            <>
              <Champ label="Limite critique" value={e.p.lim} onChange={(v) => adapter({ lim: v })} multi rows={2} />
              <p className="pm-ref">{e.p.adapte ? <>Adaptée par l’entreprise. Norme : {e.p.norme} <button type="button" className="lien" onClick={remettre}>Revenir à la norme</button></> : <>Référence : {e.p.ref}</>}</p>
              {e.p.num && (
                <div className="deux">
                  <Sel label="Contrôle automatique" value={e.p.num.min != null ? 'min' : 'max'} onChange={(v) => { const val = e.p.num.min ?? e.p.num.max; adapter({ num: { u: e.p.num.u, [v]: val } }); }} options={[['min', 'Valeur minimale'], ['max', 'Valeur maximale']]} />
                  <Champ label={`Valeur (${e.p.num.u})`} type="number" value={e.p.num.min ?? e.p.num.max} onChange={(v) => adapter({ num: { u: e.p.num.u, [e.p.num.min != null ? 'min' : 'max']: nombre(v) ?? 0 } })} />
                </div>
              )}
              <Champ label="Surveillance" value={e.p.surv} onChange={(v) => adapter({ surv: v })} />
              <Champ label="Action corrective" value={e.p.corr} onChange={(v) => adapter({ corr: v })} />
            </>
          ) : <Vide>Étape maîtrisée par les bonnes pratiques d’hygiène. Pas de surveillance enregistrée spécifique.</Vide>}
        </div>
      </section>
      <section className="panneau">
        <h2>Validation du plan</h2>
        {s.valide ? <p>Plan validé le <b>{dateFr(s.valide.date)}</b> par <b>{s.valide.par}</b>. Toute modification d’une limite demande une nouvelle validation.</p>
          : <div className="pm-ligne"><p style={{ margin: 0 }}>{act.ecole ? 'La direction et l’équipe qualité relisent chaque processus, puis valident.' : 'L’équipe HACCP relit chaque étape, puis valide.'}</p><button type="button" className="btn principal" onClick={() => maj({ valide: { date: aujourdhui(), par: s.profil.responsable || 'Responsable qualité' } })}>Valider le plan</button></div>}
      </section>
      <section className="panneau"><h2>Plan de maîtrise</h2><TablePlan etapes={etapes} /></section>
      <section className="panneau"><h2>{LIB.analyse}</h2><TableAnalyse etapes={etapes} /></section>
    </>
  );
}

const TablePlan = ({ etapes }) => (
  <div className="pm-scroll"><table className="pm-table">
    <thead><tr><th>Étape</th><th>Statut</th><th>Limite critique</th><th>Référence</th><th>Surveillance</th><th>Action corrective</th><th>Enregistrement</th></tr></thead>
    <tbody>{etapes.filter((x) => x.p).map((x) => <tr key={x.i}><td><b>{x.i + 1}. {x.e}</b></td><td><Pill t={x.t} /></td><td>{x.p.lim}</td><td className="pm-petit">{x.p.adapte ? `Adaptée (norme : ${x.p.ref})` : x.p.ref}</td><td>{x.p.surv}</td><td>{x.p.corr}</td><td>{x.p.enr}</td></tr>)}</tbody>
  </table></div>
);
const TableAnalyse = ({ etapes }) => (
  <div className="pm-scroll"><table className="pm-table">
    <thead><tr><th>Étape</th><th>{LIB.dangers}</th><th>Mesure de maîtrise</th><th>Statut</th></tr></thead>
    <tbody>{etapes.map((x) => <tr key={x.i}><td><b>{x.i + 1}. {x.e}</b></td><td>{x.d.map(([t, d], j) => <div key={j}><b>{t}</b> {d}</div>)}</td><td>{x.m}</td><td><Pill t={x.t} /></td></tr>)}</tbody>
  </table></div>
);

/* ---------- Documents ---------- */
function Documents({ ctx }) {
  const { s, maj, pdf, occupe, act } = ctx;
  const [vu, setVu] = useState('politique');
  const pr = PROCEDURES.find((x) => x.id === vu);
  const imprimer = (x) => { maj({ docsImprimes: true }); pdf(x.nom, x.ref, <Procedure pr={x} s={s} act={act} />, `${x.ref} · ${x.nom}`); };
  return (
    <>
      <Tete titre="Documents du système" texte={`${PROCEDURES.length} documents rédigés pour ${s.profil.nom || 'votre entreprise'}, avec la norme de référence de chacun. Imprimez-les, faites-les signer et affichez-les.`}>
        <button type="button" className="btn secondaire petit" disabled={occupe} onClick={() => pdf('Plan de nettoyage et désinfection', 'plan-nettoyage', <TableNettoyage s={s} />, 'Plan de nettoyage')}>Plan de nettoyage PDF</button>
      </Tete>
      <div className="pm-docs">
        <ul className="pm-liste-docs">
          {PROCEDURES.map((x) => <li key={x.id}><button type="button" className={x.id === vu ? 'on' : ''} onClick={() => setVu(x.id)}><small>{x.ref}</small>{x.nom}</button></li>)}
        </ul>
        <section className="panneau">
          <div className="pm-ligne" style={{ marginBottom: 8 }}><h2 style={{ margin: 0 }}>{pr.ref} · {pr.nom}</h2><button type="button" className="btn principal petit" disabled={occupe} onClick={() => imprimer(pr)}>PDF</button></div>
          <div className="pm-lecture"><Procedure pr={pr} s={s} act={act} /></div>
        </section>
      </div>
    </>
  );
}

function Procedure({ pr, s, act }) {
  const nom = s.profil.nom || 'L’entreprise';
  if (pr.corps) {
    const c = pr.corps(s.profil, act);
    return (
      <div>
        <p className="pm-norme">Référence : {pr.norme}</p>
        <p>{c.intro}</p>
        <h2>Nos engagements</h2>
        <ul>{c.engagements.map((t) => <li key={t}>{t}</li>)}</ul>
        <h2>Nos objectifs mesurables</h2>
        <ul>{c.objectifs.map((t) => <li key={t}>{t}</li>)}</ul>
        <Signature s={s} />
      </div>
    );
  }
  return (
    <div>
      <p className="pm-norme">Référence : {pr.norme}</p>
      <h2>Objet et domaine</h2>
      <p>Cette procédure décrit comment {nom} maîtrise : {pr.nom.toLowerCase()}. Elle s’applique à toute l’équipe ({s.profil.effectif || '…'} personnes) et à toutes les activités : {act.court.toLowerCase()}.</p>
      <h2>Responsable</h2>
      <p>{s.profil.responsable || 'Le responsable qualité'} veille à l’application de cette procédure et à la tenue des enregistrements.</p>
      <h2>Déroulement</h2>
      <ol>{pr.etapes.map((t) => <li key={t}>{t}</li>)}</ol>
      {pr.id === 'nettoyage' && <TableNettoyage s={s} />}
      <h2>Enregistrements</h2>
      <ul>{pr.enr.map((t) => <li key={t}>{t}</li>)}</ul>
      <Signature s={s} />
    </div>
  );
}
const Signature = ({ s }) => (
  <table className="pm-table pm-sign evite-coupure"><thead><tr><th>Rédigé par</th><th>Approuvé par</th><th>Date d’application</th></tr></thead>
    <tbody><tr><td>{s.profil.responsable || ' '}</td><td>Direction</td><td>{dateFr(aujourdhui())}</td></tr></tbody></table>
);
const TableNettoyage = ({ s }) => (
  <div className="pm-scroll"><table className="pm-table">
    <thead><tr><th>Zone ou équipement</th><th>Fréquence</th><th>Méthode</th><th>Produit</th><th>Responsable</th></tr></thead>
    <tbody>{zones(s.profil.activite, s.profil.froid).map((z) => <tr key={z[0]}><td><b>{z[0]}</b></td><td>{z[1]}</td><td>{z[2]}</td><td>{z[3]}</td><td>{s.profil.responsable || 'Équipe'}</td></tr>)}</tbody>
  </table></div>
);

/* ---------- Registres ---------- */
const MOTS = {
  fr: { titre: 'Registres', texte: 'Une saisie prend dix secondes. La valeur est comparée à la limite ; en cas d’écart, la non-conformité s’ouvre toute seule.', date: 'Date', heure: 'Heure', lot: 'Lot', mesure: 'Mesure', resultat: 'Résultat', ok: 'Conforme', ko: 'Non conforme', ecart: 'Écart', hors: 'Hors limite', comm: 'Commentaire ou correction', visa: 'Visa', initiales: 'Initiales', enreg: 'Enregistrer', limite: 'Limite', nett: 'Nettoyage', regNett: 'Registre de nettoyage', zone: 'Zone', fait: 'Nettoyage fait', etape: 'étape', vide: 'Aucune ligne pour l’instant.', okT: 'Relevé enregistré.', koT: 'Écart enregistré : une non-conformité a été ouverte.', nettT: 'Nettoyage enregistré.' },
  wo: { titre: 'Kayiti topp', texte: 'Bind natt bi ci saa si. Bu natt bi weesoo dayo bi, QualiBox dina ubbi benn njuumte.', date: 'Bés', heure: 'Waxtu', lot: 'Lot', mesure: 'Natt', resultat: 'Njureef', ok: 'Baax na', ko: 'Baaxul', ecart: 'Baaxul', hors: 'Weesu na dayo bi', comm: 'Lu ñu def', visa: 'Xaatim', initiales: 'Sa tur', enreg: 'Denc', limite: 'Dayo', nett: 'Setal', regNett: 'Kayitu setal', zone: 'Bérab', fait: 'Setal nañu ko', etape: 'tolluwaay', vide: 'Amul dara fi ba leegi.', okT: 'Denc nañu ko.', koT: 'Denc nañu ko : ubbi nañu benn njuumte.', nettT: 'Denc nañu setal bi.' },
};
function Registres({ ctx }) {
  const { s, maj, pdf, occupe, etapes, toast } = ctx;
  const suivis = etapes.filter((x) => x.p);
  const [onglet, setOnglet] = useState(String(suivis[0]?.i ?? 'net'));
  const vide = { date: aujourdhui(), heure: new Date().toTimeString().slice(0, 5), lot: '', valeur: '', conforme: 'oui', commentaire: '', visa: '' };
  const [f, setF] = useState(vide);
  const [zone, setZone] = useState(zones(s.profil.activite, s.profil.froid)[0][0]);
  const [visaN, setVisaN] = useState('');
  const e = etapes.find((x) => String(x.i) === onglet && x.p);
  const auto = e?.p ? conformeA(e.p, f.valeur) : null;
  const ajouter = () => {
    const conforme = auto ?? f.conforme === 'oui';
    const r = { id: uid(), etape: e.i, ...f, conforme };
    maj((x) => {
      const out = { registres: [...x.registres, r] };
      if (!conforme) out.nc = [...x.nc, nouvelleNc(x, { source: 'Registre CCP', description: `${e.e} : ${f.valeur || 'non conforme'}${e.p.num ? ` ${e.p.num.u}` : ''} (limite : ${e.p.lim})`, lot: f.lot, gravite: e.t === 'ccp' ? 'majeure' : 'mineure', correction: f.commentaire })];
      return out;
    });
    toast(conforme ? MOTS[s.langue || 'fr'].okT : MOTS[s.langue || 'fr'].koT);
    setF({ ...vide, visa: f.visa });
  };
  const L = MOTS[s.langue] || MOTS.fr;
  const lignes = s.registres.filter((r) => String(r.etape) === onglet).sort((a, b) => (b.date + b.heure).localeCompare(a.date + a.heure));
  return (
    <>
      <Tete titre={L.titre} texte={L.texte}>
        <div className="pm-langue" role="group" aria-label="Langue">{[['fr', 'Français'], ['wo', 'Wolof']].map(([k, n]) => <button key={k} type="button" className={(s.langue || 'fr') === k ? 'on' : ''} onClick={() => maj({ langue: k })}>{n}</button>)}</div>
      </Tete>
      <div className="puces pm-puces">
        {suivis.map((x) => <button key={x.i} type="button" className={`puce${onglet === String(x.i) ? ' active' : ''}`} onClick={() => setOnglet(String(x.i))}>{x.p.enr}</button>)}
        <button type="button" className={`puce${onglet === 'net' ? ' active' : ''}`} onClick={() => setOnglet('net')}>{L.nett}</button>
      </div>
      {onglet === 'net' ? (
        <section className="panneau">
          <h2>{L.regNett}</h2>
          <div className="pm-saisie">
            <Sel label={L.zone} value={zone} onChange={setZone} options={zones(s.profil.activite, s.profil.froid).map((z) => [z[0], z[0]])} />
            <Champ label={L.visa} value={visaN} onChange={setVisaN} placeholder={L.initiales} />
            <button type="button" className="btn principal" onClick={() => { maj((x) => ({ nettoyage: [...x.nettoyage, { id: uid(), date: aujourdhui(), zone, visa: visaN }] })); toast(L.nettT); }}>{L.fait}</button>
          </div>
          <TableSimple vide={L.vide} tete={[L.date, L.zone, L.visa, '']} lignes={[...s.nettoyage].reverse().map((n) => [dateFr(n.date), n.zone, n.visa, <Suppr key="x" onClick={() => maj((x) => ({ nettoyage: x.nettoyage.filter((y) => y.id !== n.id) }))} />])} />
        </section>
      ) : e && (
        <section className="panneau">
          <div className="pm-ligne"><h2 style={{ margin: 0 }}>{e.p.enr} · {L.etape} {e.i + 1}</h2><button type="button" className="btn secondaire petit" disabled={occupe} onClick={() => pdf(e.p.enr, `registre-${e.i + 1}`, <DocRegistre e={e} lignes={lignes} />, `${e.e} · limite : ${e.p.lim}`)}>PDF</button></div>
          <p className="pm-limite"><b>{L.limite} :</b> {e.p.lim}</p>
          <div className="pm-saisie">
            <Champ label={L.date} type="date" value={f.date} onChange={(v) => setF({ ...f, date: v })} />
            <Champ label={L.heure} type="time" value={f.heure} onChange={(v) => setF({ ...f, heure: v })} />
            <Champ label={L.lot} value={f.lot} onChange={(v) => setF({ ...f, lot: v })} />
            {e.p.num ? <Champ label={`${L.mesure} (${e.p.num.u})`} value={f.valeur} onChange={(v) => setF({ ...f, valeur: v })} placeholder={String(e.p.num.min ?? e.p.num.max)} />
              : <Sel label={L.resultat} value={f.conforme} onChange={(v) => setF({ ...f, conforme: v })} options={[['oui', L.ok], ['non', L.ko]]} />}
            <Champ label={L.comm} value={f.commentaire} onChange={(v) => setF({ ...f, commentaire: v })} />
            <Champ label={L.visa} value={f.visa} onChange={(v) => setF({ ...f, visa: v })} placeholder={L.initiales} />
          </div>
          <div className="pm-ligne">
            <span>{auto === null ? '' : auto ? <Etat k="ok">{L.ok}</Etat> : <Etat k="ko">{L.hors}</Etat>}</span>
            <button type="button" className="btn principal" disabled={e.p.num && nombre(f.valeur) === null} onClick={ajouter}>{L.enreg}</button>
          </div>
          <TableSimple vide={L.vide} tete={[L.date, L.heure, L.lot, L.mesure, L.resultat, L.comm, L.visa, '']} lignes={lignes.map((r) => [dateFr(r.date), r.heure, r.lot, r.valeur, r.conforme ? <Etat k="ok">{L.ok}</Etat> : <Etat k="ko">{L.ecart}</Etat>, r.commentaire, r.visa, <Suppr key="x" onClick={() => maj((x) => ({ registres: x.registres.filter((y) => y.id !== r.id) }))} />])} />
        </section>
      )}
    </>
  );
}
const Suppr = ({ onClick }) => <button type="button" className="x" aria-label="Supprimer" onClick={() => { if (window.confirm('Supprimer cette ligne ?')) onClick(); }}>×</button>;
const TableSimple = ({ tete, lignes, vide = 'Aucune ligne pour l’instant.' }) => (lignes.length ? (
  <div className="pm-scroll"><table className="pm-table"><thead><tr>{tete.map((t, i) => <th key={i}>{t}</th>)}</tr></thead>
    <tbody>{lignes.map((l, i) => <tr key={i}>{l.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>
) : <Vide>{vide}</Vide>);

/* ---------- Non-conformités ---------- */
function NonConf({ ctx }) {
  const { s, maj, pdf, occupe } = ctx;
  const [ouvert, setOuvert] = useState(null);
  const [filtre, setFiltre] = useState('actives');
  const liste = s.nc.filter((n) => filtre === 'toutes' || (filtre === 'actives' ? n.statut !== 'clôturée' : n.statut === 'clôturée')).slice().reverse();
  const set = (id, patch) => maj((x) => ({ nc: x.nc.map((n) => (n.id === id ? { ...n, ...patch } : n)) }));
  return (
    <>
      <Tete titre="Non-conformités et actions correctives" texte="Constat, correction immédiate, cause racine par les 5 Pourquoi, action, échéance, vérification de l’efficacité.">
        <button type="button" className="btn principal petit" onClick={() => { const id = uid(); maj((x) => ({ nc: [...x.nc, nouvelleNc(x, { source: 'Constat interne', id })] })); setOuvert(id); setFiltre('actives'); }}>Nouvelle</button>
        <button type="button" className="btn secondaire petit" disabled={occupe} onClick={() => pdf('Registre des non-conformités', 'non-conformites', <DocNc s={s} />, `${s.nc.length} fiches`)}>PDF</button>
      </Tete>
      <div className="puces pm-puces">{[['actives', 'Actives'], ['closes', 'Clôturées'], ['toutes', 'Toutes']].map(([k, l]) => <button key={k} type="button" className={`puce${filtre === k ? ' active' : ''}`} onClick={() => setFiltre(k)}>{l}</button>)}</div>
      {!liste.length && <Vide>Aucune non-conformité dans cette liste.</Vide>}
      {liste.map((n) => {
        const retard = n.statut !== 'clôturée' && n.echeance && n.echeance < aujourdhui();
        return (
          <section className="panneau pm-nc" key={n.id}>
            <button type="button" className="pm-nc-tete" onClick={() => setOuvert(ouvert === n.id ? null : n.id)} aria-expanded={ouvert === n.id}>
              <b>{n.num}</b><span>{n.description || 'Nouvelle non-conformité'}</span>
              <Etat k={n.statut === 'clôturée' ? 'ok' : retard ? 'ko' : 'att'}>{retard ? 'En retard' : n.statut}</Etat>
            </button>
            {ouvert === n.id && (
              <div className="pm-nc-corps">
                <div className="trois">
                  <Champ label="Date" type="date" value={n.date} onChange={(v) => set(n.id, { date: v })} />
                  <Sel label="Origine" value={n.source} onChange={(v) => set(n.id, { source: v })} options={['Constat interne', 'Registre CCP', 'Audit interne', 'Réclamation client', 'Réception fournisseur', 'Inspection officielle'].map((o) => [o, o])} />
                  <Sel label="Gravité" value={n.gravite} onChange={(v) => set(n.id, { gravite: v })} options={[['mineure', 'Mineure'], ['majeure', 'Majeure'], ['critique', 'Critique (danger sanitaire)']]} />
                </div>
                <Champ label="Description de l’écart" multi rows={2} value={n.description} onChange={(v) => set(n.id, { description: v })} />
                <div className="deux">
                  <Champ label="Produit ou lot concerné" value={n.lot} onChange={(v) => set(n.id, { lot: v })} />
                  <Champ label="Correction immédiate" value={n.correction} onChange={(v) => set(n.id, { correction: v })} />
                </div>
                <div className="pm-pq">
                  <label>Cause racine : 5 Pourquoi</label>
                  {n.pq.map((q, i) => <div key={i} className="pm-pq-l"><span>Pourquoi {i + 1}</span><input value={q} onChange={(ev) => set(n.id, { pq: n.pq.map((y, j) => (j === i ? ev.target.value : y)) })} /></div>)}
                </div>
                <Champ label="Action corrective (supprime la cause)" multi rows={2} value={n.action} onChange={(v) => set(n.id, { action: v })} />
                <div className="trois">
                  <Champ label="Responsable" value={n.resp} onChange={(v) => set(n.id, { resp: v })} />
                  <Champ label="Échéance" type="date" value={n.echeance} onChange={(v) => set(n.id, { echeance: v })} />
                  <Sel label="Statut" value={n.statut} onChange={(v) => set(n.id, { statut: v, cloture: v === 'clôturée' ? aujourdhui() : '' })} options={[['ouverte', 'Ouverte'], ['en cours', 'En cours'], ['clôturée', 'Clôturée']]} />
                </div>
                <Champ label="Vérification de l’efficacité" value={n.efficacite} onChange={(v) => set(n.id, { efficacite: v })} placeholder="Ex. : 10 lots suivants conformes" />
                <div className="pm-analyse">
                  <span>Analyser avec :</span>
                  {['5-pourquoi', 'ishikawa', 'qqoqcp', '8d', 'fiche-nc'].map((id) => { const o = trouverOutil(id); return <button key={id} type="button" className="puce" onClick={() => ctx.ouvrir(id, n)}>{o.ico} {o.nom}</button>; })}
                </div>
                <div className="pm-ligne">
                  <button type="button" className="btn discret petit" onClick={() => { if (window.confirm('Supprimer cette fiche ?')) maj((x) => ({ nc: x.nc.filter((y) => y.id !== n.id) })); }}>Supprimer</button>
                  <button type="button" className="btn secondaire petit" disabled={occupe} onClick={() => pdf('Fiche de non-conformité', n.num, <DocNc s={{ ...s, nc: [n] }} detail />, n.num)}>Fiche PDF</button>
                </div>
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}

/* ---------- Traçabilité ---------- */
function Traca({ ctx }) {
  const { s, maj, pdf, occupe, toast, act } = ctx;
  const j = aujourdhui().replace(/-/g, '').slice(2);
  const [m, setM] = useState({ matiere: '', fournisseur: '', lotF: '', qte: '', dlc: '' });
  const [p, setP] = useState({ produit: act.produit, qte: '', mps: [], clients: '' });
  const [rappel, setRappel] = useState('');
  const lotsMp = s.mp.slice().reverse();
  const ajouterMp = () => { maj((x) => ({ mp: [...x.mp, { id: uid(), date: aujourdhui(), ...m, lot: `MP-${j}-${x.mp.filter((y) => y.date === aujourdhui()).length + 1}` }] })); setM({ matiere: '', fournisseur: '', lotF: '', qte: '', dlc: '' }); toast('Réception enregistrée.'); };
  const ajouterProd = () => { maj((x) => ({ prod: [...x.prod, { id: uid(), date: aujourdhui(), ...p, lot: `${(p.produit || 'P')[0].toUpperCase()}-${j}-${x.prod.filter((y) => y.date === aujourdhui()).length + 1}` }] })); setP({ ...p, qte: '', mps: [], clients: '' }); toast('Production enregistrée.'); };
  const touches = rappel ? s.prod.filter((x) => x.mps.includes(rappel)) : [];
  const mpR = s.mp.find((x) => x.id === rappel);
  return (
    <>
      <Tete titre="Traçabilité" texte="De la matière première au client : en cas de problème, retrouvez en une seconde les lots et les clients concernés." />
      <div className="pm-deux">
        <section className="panneau">
          <h2>Réception d’une matière</h2>
          <Champ label="Matière" value={m.matiere} onChange={(v) => setM({ ...m, matiere: v })} />
          <Sel label="Fournisseur" value={m.fournisseur} onChange={(v) => setM({ ...m, fournisseur: v })} options={[['', 'Choisir'], ...s.fournisseurs.map((f) => [f.nom, f.nom]), ['Autre', 'Autre (non évalué)']]} />
          <div className="trois">
            <Champ label="Lot fournisseur" value={m.lotF} onChange={(v) => setM({ ...m, lotF: v })} />
            <Champ label="Quantité" value={m.qte} onChange={(v) => setM({ ...m, qte: v })} />
            <Champ label="Date limite" type="date" value={m.dlc} onChange={(v) => setM({ ...m, dlc: v })} />
          </div>
          <button type="button" className="btn principal" disabled={!m.matiere} onClick={ajouterMp}>Enregistrer la réception</button>
        </section>
        <section className="panneau">
          <h2>Production d’un lot</h2>
          <div className="deux">
            <Champ label="Produit" value={p.produit} onChange={(v) => setP({ ...p, produit: v })} />
            <Champ label="Quantité" value={p.qte} onChange={(v) => setP({ ...p, qte: v })} />
          </div>
          <div className="champ"><label>Matières utilisées</label>
            <div className="pm-coches">{lotsMp.slice(0, 12).map((x) => <label key={x.id}><input type="checkbox" checked={p.mps.includes(x.id)} onChange={(ev) => setP({ ...p, mps: ev.target.checked ? [...p.mps, x.id] : p.mps.filter((y) => y !== x.id) })} />{x.matiere} <small>{x.lot}</small></label>)}</div>
          </div>
          <Champ label="Clients livrés" value={p.clients} onChange={(v) => setP({ ...p, clients: v })} placeholder="Séparés par ;" />
          <button type="button" className="btn principal" disabled={!p.produit} onClick={ajouterProd}>Enregistrer le lot</button>
        </section>
      </div>
      <section className="panneau pm-rappel">
        <h2>Simulation de retrait ou de rappel</h2>
        <Sel label="Matière première suspecte" value={rappel} onChange={setRappel} options={[['', 'Choisir un lot de matière'], ...lotsMp.map((x) => [x.id, `${x.lot} · ${x.matiere} (${x.fournisseur || '?'})`])]} />
        {rappel && (
          <>
            <p><b>{touches.length}</b> lot(s) de produit fini à bloquer, <b>{new Set(touches.flatMap((x) => x.clients.split(';').map((c) => c.trim()).filter(Boolean))).size}</b> client(s) à prévenir.</p>
            <TableSimple tete={['Lot', 'Produit', 'Date', 'Quantité', 'Clients']} lignes={touches.map((x) => [<b key="l">{x.lot}</b>, x.produit, dateFr(x.date), x.qte, x.clients])} />
            <button type="button" className="btn secondaire petit" disabled={occupe} onClick={() => pdf('Rapport de retrait / rappel', 'rappel', <DocRappel mp={mpR} touches={touches} />, `${mpR.lot} · ${mpR.matiere}`)}>Rapport de rappel PDF</button>
          </>
        )}
      </section>
      <section className="panneau"><div className="pm-ligne"><h2 style={{ margin: 0 }}>Registre de traçabilité</h2><button type="button" className="btn secondaire petit" disabled={occupe} onClick={() => pdf('Registre de traçabilité', 'tracabilite', <DocTraca s={s} />, 'Réceptions et productions')}>PDF</button></div>
        <h3>Réceptions</h3>
        <TableSimple tete={['Date', 'Lot interne', 'Matière', 'Fournisseur', 'Lot fournisseur', 'Qté', 'Date limite', '']} lignes={lotsMp.map((x) => [dateFr(x.date), <b key="l">{x.lot}</b>, x.matiere, x.fournisseur, x.lotF, x.qte, dateFr(x.dlc), <Suppr key="s" onClick={() => maj((y) => ({ mp: y.mp.filter((z) => z.id !== x.id) }))} />])} />
        <h3>Productions</h3>
        <TableSimple tete={['Date', 'Lot', 'Produit', 'Qté', 'Matières', 'Clients', '']} lignes={s.prod.slice().reverse().map((x) => [dateFr(x.date), <b key="l">{x.lot}</b>, x.produit, x.qte, x.mps.map((id) => s.mp.find((y) => y.id === id)?.lot).filter(Boolean).join(', '), x.clients, <Suppr key="s" onClick={() => maj((y) => ({ prod: y.prod.filter((z) => z.id !== x.id) }))} />])} />
      </section>
    </>
  );
}

/* ---------- Fournisseurs ---------- */
const CRITERES = [['q', 'Qualité des produits', 2], ['d', 'Respect des délais', 1], ['h', 'Hygiène du transport et du site', 2], ['doc', 'Documents (factures, lots, analyses)', 1]];
function Fournisseurs({ ctx }) {
  const { s, maj, pdf, occupe } = ctx;
  const [n, setN] = useState({ nom: '', produit: '', contact: '' });
  const set = (id, patch) => maj((x) => ({ fournisseurs: x.fournisseurs.map((f) => (f.id === id ? { ...f, ...patch, date: aujourdhui() } : f)) }));
  return (
    <>
      <Tete titre="Fournisseurs" texte="Note de 1 à 5 sur quatre critères, la qualité et l’hygiène comptent double. 70 % et plus : agréé ; de 50 à 69 % : sous surveillance ; moins de 50 % : à remplacer.">
        <button type="button" className="btn secondaire petit" disabled={occupe} onClick={() => pdf('Liste des fournisseurs agréés', 'fournisseurs', <DocFournisseurs s={s} />, `${s.fournisseurs.length} fournisseurs`)}>PDF</button>
      </Tete>
      <section className="panneau">
        <div className="pm-saisie">
          <Champ label="Fournisseur" value={n.nom} onChange={(v) => setN({ ...n, nom: v })} />
          <Champ label="Produit fourni" value={n.produit} onChange={(v) => setN({ ...n, produit: v })} />
          <Champ label="Contact" value={n.contact} onChange={(v) => setN({ ...n, contact: v })} />
          <button type="button" className="btn principal" disabled={!n.nom} onClick={() => { maj((x) => ({ fournisseurs: [...x.fournisseurs, { id: uid(), ...n, notes: { q: 3, d: 3, h: 3, doc: 3 }, date: aujourdhui() }] })); setN({ nom: '', produit: '', contact: '' }); }}>Ajouter</button>
        </div>
      </section>
      <div className="pm-cartes">
        {s.fournisseurs.map((f) => {
          const sc = scoreFournisseur(f); const [st, k] = statutFournisseur(sc);
          return (
            <section className="panneau" key={f.id}>
              <div className="pm-ligne"><div><h2 style={{ margin: 0 }}>{f.nom}</h2><small>{f.produit}{f.contact ? ` · ${f.contact}` : ''}</small></div><div className="pm-score"><b>{sc} %</b><Etat k={k}>{st}</Etat></div></div>
              {CRITERES.map(([c, l]) => (
                <div className="pm-note" key={c}><span>{l}</span>
                  <div>{[1, 2, 3, 4, 5].map((v) => <button key={v} type="button" aria-label={`${l} : ${v}`} className={f.notes[c] >= v ? 'on' : ''} onClick={() => set(f.id, { notes: { ...f.notes, [c]: v } })}>{v}</button>)}</div>
                </div>
              ))}
              <div className="pm-ligne"><small>Évalué le {dateFr(f.date)}</small><button type="button" className="btn discret petit" onClick={() => { if (window.confirm('Retirer ce fournisseur ?')) maj((x) => ({ fournisseurs: x.fournisseurs.filter((y) => y.id !== f.id) })); }}>Retirer</button></div>
            </section>
          );
        })}
      </div>
    </>
  );
}

/* ---------- Personnel ---------- */
function Personnel({ ctx }) {
  const { s, maj, pdf, occupe } = ctx;
  const [n, setN] = useState({ nom: '', poste: '', visite: '', formation: '' });
  const set = (id, patch) => maj((x) => ({ personnel: x.personnel.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  const etat = (iso, delai) => (!iso ? ['ko', 'Jamais'] : jours(iso) > delai ? ['ko', `Expirée depuis ${jours(iso) - delai} j`] : jours(iso) > delai - 30 ? ['att', `Expire dans ${delai - jours(iso)} j`] : ['ok', `Jusqu’au ${dateFr(ajoute(iso, delai))}`]);
  return (
    <>
      <Tete titre="Personnel" texte={`Visite médicale valable ${s.delais.visite} jours, rappel « ${LIB.formation.toLowerCase()} » tous les ${s.delais.formation} jours (modifiable dans ${LIB.entreprise}).`}>
        <button type="button" className="btn secondaire petit" disabled={occupe} onClick={() => pdf('Registre du personnel', 'personnel', <DocPersonnel s={s} etat={etat} />, `${s.personnel.length} personnes`)}>PDF</button>
      </Tete>
      <section className="panneau">
        <div className="pm-saisie">
          <Champ label="Nom" value={n.nom} onChange={(v) => setN({ ...n, nom: v })} />
          <Champ label="Poste" value={n.poste} onChange={(v) => setN({ ...n, poste: v })} />
          <Champ label="Dernière visite médicale" type="date" value={n.visite} onChange={(v) => setN({ ...n, visite: v })} />
          <Champ label={`Dernière ${LIB.formation.charAt(0).toLowerCase()}${LIB.formation.slice(1)}`} type="date" value={n.formation} onChange={(v) => setN({ ...n, formation: v })} />
          <button type="button" className="btn principal" disabled={!n.nom} onClick={() => { maj((x) => ({ personnel: [...x.personnel, { id: uid(), ...n }] })); setN({ nom: '', poste: '', visite: '', formation: '' }); }}>Ajouter</button>
        </div>
      </section>
      <section className="panneau">
        <TableSimple tete={['Nom', 'Poste', 'Visite médicale', LIB.formation, '']} lignes={s.personnel.map((p) => {
          const [kv, tv] = etat(p.visite, s.delais.visite); const [kf, tf] = etat(p.formation, s.delais.formation);
          return [<b key="n">{p.nom}</b>, p.poste,
            <div key="v" className="pm-date"><input type="date" value={p.visite} onChange={(ev) => set(p.id, { visite: ev.target.value })} /><Etat k={kv}>{tv}</Etat></div>,
            <div key="f" className="pm-date"><input type="date" value={p.formation} onChange={(ev) => set(p.id, { formation: ev.target.value })} /><Etat k={kf}>{tf}</Etat></div>,
            <Suppr key="s" onClick={() => maj((x) => ({ personnel: x.personnel.filter((y) => y.id !== p.id) }))} />];
        })} />
      </section>
    </>
  );
}

/* ---------- Indicateurs ---------- */
function calculer(s) {
  const r30 = s.registres.filter((r) => jours(r.date) <= 30);
  const closes = s.nc.filter((n) => n.statut === 'clôturée' && n.cloture);
  const delai = closes.length ? Math.round(closes.reduce((t, n) => t + Math.max(0, (new Date(n.cloture) - new Date(n.date)) / 86400000), 0) / closes.length) : null;
  const persoOk = s.personnel.filter((p) => jours(p.visite) <= s.delais.visite && p.formation && jours(p.formation) <= s.delais.formation).length;
  return [
    ['Bonnes pratiques en place (diagnostic)', scoreDiag(s.diag), '%', '≥ 80 %'],
    ['Relevés conformes sur 30 jours', r30.length ? pct(r30.filter((r) => r.conforme).length, r30.length) : 0, '%', '100 %'],
    ['Nombre de relevés sur 30 jours', r30.length, '', 'Chaque lot'],
    ['Non-conformités ouvertes', s.nc.filter((n) => n.statut !== 'clôturée').length, '', 'En baisse'],
    ['Actions en retard', s.nc.filter((n) => n.statut !== 'clôturée' && n.echeance < aujourdhui()).length, '', '0'],
    ['Délai moyen de clôture', delai ?? '—', delai === null ? '' : ' j', '≤ 30 j'],
    ['Fournisseurs agréés', pct(s.fournisseurs.filter((f) => scoreFournisseur(f) >= 70).length, s.fournisseurs.length), '%', '100 %'],
    ['Personnel à jour (visite et formation)', pct(persoOk, s.personnel.length), '%', '100 %'],
    ['Lots tracés sur 30 jours', s.prod.filter((p) => jours(p.date) <= 30).length, '', 'Tous'],
  ];
}
function Indicateurs({ ctx }) {
  const { s, pdf, occupe } = ctx;
  const ind = calculer(s);
  return (
    <>
      <Tete titre="Indicateurs" texte="Calculés tout seuls à partir des registres, des non-conformités, des fournisseurs et du personnel. À présenter à la revue de direction.">
        <button type="button" className="btn secondaire petit" disabled={occupe} onClick={() => pdf('Tableau des indicateurs', 'indicateurs', <TableSimple tete={['Indicateur', 'Valeur', 'Objectif']} lignes={ind.map(([n, v, u, o]) => [n, `${v}${u}`, o])} />, `Au ${dateFr(aujourdhui())}`)}>PDF</button>
      </Tete>
      <div className="pm-chiffres pm-ind">{ind.map(([n, v, u, o]) => <div key={n}><b>{v}{u}</b><span>{n}</span><small>Objectif : {o}</small></div>)}</div>
      <section className="panneau"><h2>Évolution des audits internes</h2>
        {s.audits.length ? <Barres lignes={[...s.audits].sort((a, b) => a.date.localeCompare(b.date)).map((a) => [dateFr(a.date), a.score])} /> : <Vide>Aucun audit enregistré.</Vide>}
      </section>
    </>
  );
}

/* ---------- Documents PDF ---------- */
function DocHaccp({ s, etapes, act }) {
  return (
    <>
      <h2>Description</h2>
      <div className="doc-encadre">{`Activité : ${act.nom}\n${act.ecole ? 'Cycles' : 'Produits'} : ${s.profil.produits || act.produit}\n${act.ecole ? 'Équipe qualité' : 'Équipe HACCP'} : ${s.profil.responsable || '…'} et ${s.profil.effectif || '…'} ${act.ecole ? 'membre(s) du personnel' : 'employé(s)'}\nEau : ${{ reseau: 'réseau public', forage: 'forage', puits: 'puits' }[s.profil.eau]} · Froid : ${s.profil.froid ? 'oui' : 'non'}\nValidation : ${s.valide ? `le ${dateFr(s.valide.date)} par ${s.valide.par}` : 'à faire'}`}</div>
      <h2>{act.ecole ? 'Processus de l’école' : 'Diagramme de fabrication'}</h2>
      <div className="pm-doc-flux">{etapes.map((x) => <span key={x.i} className={x.t}>{x.i + 1}. {x.e}{x.t !== 'prp' ? ` (${STATUTS[x.t]})` : ''}</span>)}</div>
      <h2>{LIB.analyse}</h2><TableAnalyse etapes={etapes} />
      <h2>Plan de maîtrise des points critiques</h2><TablePlan etapes={etapes} />
      <p className="pm-petit">{act.ecole ? 'S sécurité, H hygiène et santé, E éducatif, O organisation.' : 'B biologique, C chimique, P physique, A allergène.'} {LIB.methode}</p>
    </>
  );
}
function DocAudit({ s, auditeur }) {
  return (
    <>
      <div className="doc-encadre">{`Auditeur : ${auditeur || '…'}\nScore global : ${scoreDiag(s.diag)} %`}</div>
      {CHAPITRES.map((c) => (
        <div key={c.k}><h2>{c.nom}</h2>
          <table className="pm-table"><thead><tr><th>Exigence ({c.ref})</th><th>Réponse</th></tr></thead>
            <tbody>{c.items.map((t, i) => <tr key={t}><td>{t}</td><td>{{ oui: 'Oui', partiel: 'Partiel', non: 'Non', na: 'N/A' }[s.diag[`${c.k}${i}`]] || '—'}</td></tr>)}</tbody></table>
        </div>
      ))}
    </>
  );
}
const DocRegistre = ({ e, lignes }) => (
  <>
    <div className="doc-encadre">{`Limite : ${e.p.lim}\nRéférence : ${e.p.ref}\nSurveillance : ${e.p.surv}\nEn cas d’écart : ${e.p.corr}`}</div>
    <h2>Relevés</h2>
    <table className="pm-table"><thead><tr><th>Date</th><th>Heure</th><th>Lot</th><th>Mesure</th><th>Résultat</th><th>Commentaire</th><th>Visa</th></tr></thead>
      <tbody>{lignes.map((r) => <tr key={r.id}><td>{dateFr(r.date)}</td><td>{r.heure}</td><td>{r.lot}</td><td>{r.valeur}</td><td>{r.conforme ? 'Conforme' : 'Écart'}</td><td>{r.commentaire}</td><td>{r.visa}</td></tr>)}
        {Array.from({ length: 8 }, (_, i) => <tr key={`v${i}`}><td>&nbsp;</td><td /><td /><td /><td /><td /><td /></tr>)}</tbody></table>
  </>
);
function DocNc({ s, detail }) {
  if (detail) {
    const n = s.nc[0];
    return (
      <>
        <div className="doc-encadre">{`${n.num} · ${dateFr(n.date)} · ${n.source} · gravité ${n.gravite}\nLot : ${n.lot || '—'}\n\n${n.description}`}</div>
        <h2>Correction immédiate</h2><div className="doc-encadre">{n.correction || '—'}</div>
        <h2>Cause racine (5 Pourquoi)</h2><ol>{n.pq.filter(Boolean).map((q) => <li key={q}>{q}</li>)}</ol>
        <h2>Action corrective</h2><div className="doc-encadre">{`${n.action || '—'}\nResponsable : ${n.resp || '—'} · Échéance : ${dateFr(n.echeance)} · Statut : ${n.statut}`}</div>
        <h2>Efficacité</h2><div className="doc-encadre">{n.efficacite || 'À vérifier'}</div>
      </>
    );
  }
  return <table className="pm-table"><thead><tr><th>N°</th><th>Date</th><th>Écart</th><th>Action</th><th>Resp.</th><th>Échéance</th><th>Statut</th></tr></thead>
    <tbody>{s.nc.map((n) => <tr key={n.id}><td>{n.num}</td><td>{dateFr(n.date)}</td><td>{n.description}</td><td>{n.action}</td><td>{n.resp}</td><td>{dateFr(n.echeance)}</td><td>{n.statut}</td></tr>)}</tbody></table>;
}
const DocRappel = ({ mp, touches }) => (
  <>
    <div className="doc-encadre">{`Matière suspecte : ${mp.matiere}\nLot interne : ${mp.lot} · Lot fournisseur : ${mp.lotF || '—'} · Fournisseur : ${mp.fournisseur || '—'}\nReçue le ${dateFr(mp.date)}`}</div>
    <h2>Lots à bloquer et clients à prévenir</h2>
    <table className="pm-table"><thead><tr><th>Lot</th><th>Produit</th><th>Date</th><th>Quantité</th><th>Clients</th><th>Prévenu le</th></tr></thead>
      <tbody>{touches.map((x) => <tr key={x.id}><td>{x.lot}</td><td>{x.produit}</td><td>{dateFr(x.date)}</td><td>{x.qte}</td><td>{x.clients}</td><td /></tr>)}</tbody></table>
    <h2>Décision</h2><div className="doc-encadre">{'Retrait / rappel / pas d’action (rayer la mention inutile)\nAutorités informées le : ……………\nSignature du responsable :'}</div>
  </>
);
const DocTraca = ({ s }) => (
  <>
    <h2>Réceptions</h2>
    <table className="pm-table"><thead><tr><th>Date</th><th>Lot</th><th>Matière</th><th>Fournisseur</th><th>Lot fourn.</th><th>Qté</th><th>Date limite</th></tr></thead>
      <tbody>{s.mp.map((x) => <tr key={x.id}><td>{dateFr(x.date)}</td><td>{x.lot}</td><td>{x.matiere}</td><td>{x.fournisseur}</td><td>{x.lotF}</td><td>{x.qte}</td><td>{dateFr(x.dlc)}</td></tr>)}</tbody></table>
    <h2>Productions</h2>
    <table className="pm-table"><thead><tr><th>Date</th><th>Lot</th><th>Produit</th><th>Qté</th><th>Matières</th><th>Clients</th></tr></thead>
      <tbody>{s.prod.map((x) => <tr key={x.id}><td>{dateFr(x.date)}</td><td>{x.lot}</td><td>{x.produit}</td><td>{x.qte}</td><td>{x.mps.map((id) => s.mp.find((y) => y.id === id)?.lot).filter(Boolean).join(', ')}</td><td>{x.clients}</td></tr>)}</tbody></table>
  </>
);
const DocFournisseurs = ({ s }) => (
  <table className="pm-table"><thead><tr><th>Fournisseur</th><th>Produit</th><th>Contact</th><th>Score</th><th>Statut</th><th>Évalué le</th></tr></thead>
    <tbody>{s.fournisseurs.map((f) => { const sc = scoreFournisseur(f); return <tr key={f.id}><td>{f.nom}</td><td>{f.produit}</td><td>{f.contact}</td><td>{sc} %</td><td>{statutFournisseur(sc)[0]}</td><td>{dateFr(f.date)}</td></tr>; })}</tbody></table>
);
const DocPersonnel = ({ s, etat }) => (
  <table className="pm-table"><thead><tr><th>Nom</th><th>Poste</th><th>Visite médicale</th><th>État</th><th>{LIB.formation}</th><th>État</th></tr></thead>
    <tbody>{s.personnel.map((p) => <tr key={p.id}><td>{p.nom}</td><td>{p.poste}</td><td>{dateFr(p.visite)}</td><td>{etat(p.visite, s.delais.visite)[1]}</td><td>{dateFr(p.formation)}</td><td>{etat(p.formation, s.delais.formation)[1]}</td></tr>)}</tbody></table>
);
function DossierComplet({ ctx }) {
  const { s, etapes, act } = ctx;
  return (
    <>
      <h2>Sommaire</h2>
      <ol><li>{LIB.planCourt}</li><li>Politique et procédures</li><li>Plan de nettoyage</li><li>Fournisseurs</li><li>Personnel</li><li>Indicateurs</li></ol>
      <DocHaccp s={s} etapes={etapes} act={act} />
      {PROCEDURES.map((pr) => <div key={pr.id}><h2>{pr.ref} · {pr.nom}</h2><Procedure pr={pr} s={s} act={act} /></div>)}
      <h2>Plan de nettoyage</h2><TableNettoyage s={s} />
      <h2>Fournisseurs</h2><DocFournisseurs s={s} />
      <h2>Indicateurs</h2>
      <table className="pm-table"><thead><tr><th>Indicateur</th><th>Valeur</th><th>Objectif</th></tr></thead><tbody>{calculer(s).map(([n, v, u, o]) => <tr key={n}><td>{n}</td><td>{v}{u}</td><td>{o}</td></tr>)}</tbody></table>
    </>
  );
}

/* ---------- Outils QualiBox ---------- */
function OutilsLies({ ids, ouvrir }) {
  return (
    <section className="pm-lies">
      <h2>Outils QualiBox pour aller plus loin</h2>
      <p>Ils s’ouvrent avec le nom de l’entreprise et, quand c’est possible, les données déjà saisies ici.</p>
      <div className="pm-lies-grille">
        {ids.map(trouverOutil).filter(Boolean).map((o) => <button key={o.id} type="button" onClick={() => ouvrir(o.id)}><span>{o.ico}</span><b>{o.nom}</b><small>{o.court}</small></button>)}
      </div>
    </section>
  );
}
function ToutOutils({ ctx }) {
  const n = CATEGORIES.reduce((t, c) => t + c.outils.length, 0);
  return (
    <>
      <Tete titre={`Tous les outils (${n})`} texte="Toute la boîte à outils QualiBox, au nom de l’entreprise. Les outils d’analyse s’ouvrent aussi depuis chaque non-conformité." />
      {CATEGORIES.map((c) => (
        <section key={c.k} className="pm-lies" style={{ marginTop: 0, marginBottom: 18 }}>
          <h2>{c.nom}</h2>
          <div className="pm-lies-grille">{c.outils.map((o) => <button key={o.id} type="button" onClick={() => ctx.ouvrir(o.id)}><span>{o.ico}</span><b>{o.nom}</b><small>{o.court}</small></button>)}</div>
        </section>
      ))}
    </>
  );
}
