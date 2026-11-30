import { creerChecklist } from './checklist.jsx';

/**
 * Diagnostic QHSE d'une PME : première visite (1 h à 2 h) pour situer l'entreprise et choisir les priorités.
 * Thèmes : organisation, documents, clients, fournisseurs, production, hygiène alimentaire, sécurité, environnement, formalisation.
 */
const CHAPITRES = [
  ['1', 'Direction et organisation', [
    ['1.1', 'Le dirigeant a-t-il fixé des objectifs qualité, sécurité ou hygiène (même simples) et les a-t-il communiqués au personnel ?'],
    ['1.2', 'Chaque employé connaît-il son rôle et ses responsabilités (fiche de poste ou consigne écrite) ?'],
    ['1.3', 'Une personne est-elle chargée de la qualité, de l’hygiène ou de la sécurité, avec du temps pour le faire ?'],
    ['1.4', 'Des réunions régulières permettent-elles de faire le point sur les problèmes et les actions ?'],
  ]],
  ['2', 'Documents et enregistrements', [
    ['2.1', 'Les façons de travailler importantes sont-elles écrites (modes opératoires, recettes, consignes) ?'],
    ['2.2', 'Les documents utilisés sont-ils à jour et faciles à trouver au poste de travail ?'],
    ['2.3', 'Les contrôles et activités clés sont-ils enregistrés (fiches remplies, cahiers, registres) ?'],
    ['2.4', 'Les enregistrements sont-ils gardés, classés et retrouvables en cas de contrôle ou de réclamation ?'],
  ]],
  ['3', 'Clients et satisfaction', [
    ['3.1', 'Les exigences des clients (commande, cahier des charges, délais) sont-elles notées et vérifiées avant d’accepter ?'],
    ['3.2', 'Les réclamations clients sont-elles enregistrées et traitées, avec une réponse au client ?'],
    ['3.3', 'L’entreprise mesure-t-elle la satisfaction de ses clients (avis, enquête, retours) ?'],
  ]],
  ['4', 'Fournisseurs et achats', [
    ['4.1', 'Les fournisseurs importants sont-ils choisis selon des critères (qualité, prix, délai, fiabilité) ?'],
    ['4.2', 'Les produits ou services achetés sont-ils contrôlés à la réception ?'],
    ['4.3', 'Les problèmes avec les fournisseurs sont-ils notés et suivis ?'],
  ]],
  ['5', 'Production ou prestation', [
    ['5.1', 'Les étapes de production ou de service sont-elles maîtrisées (méthode, contrôles, responsables) ?'],
    ['5.2', 'Les produits ou prestations non conformes sont-ils identifiés, isolés et traités ?'],
    ['5.3', 'Les équipements sont-ils entretenus et les appareils de mesure vérifiés (balances, thermomètres) ?'],
    ['5.4', 'Les problèmes répétitifs sont-ils analysés pour trouver la cause et éviter qu’ils reviennent ?'],
  ]],
  ['6', 'Hygiène et sécurité des aliments', [
    ['6.1', 'Les locaux, le matériel et les mains sont-ils nettoyés selon un plan de nettoyage suivi ?'],
    ['6.2', 'Le personnel en contact avec les aliments est-il formé à l’hygiène et suit-il les bonnes pratiques (tenue, lavage des mains) ?'],
    ['6.3', 'Les températures (froid, cuisson) et les dates de péremption sont-elles surveillées et notées ?'],
    ['6.4', 'Les dangers (biologiques, chimiques, physiques) ont-ils été analysés (démarche HACCP ou bonnes pratiques d’hygiène) ?'],
    ['6.5', 'Les produits sont-ils traçables (lots, dates, fournisseurs) pour pouvoir retirer un lot en cas de problème ?'],
  ]],
  ['7', 'Santé et sécurité au travail', [
    ['7.1', 'Les risques des postes de travail ont-ils été identifiés et évalués (document unique) ?'],
    ['7.2', 'Le personnel dispose-t-il des équipements de protection adaptés et les porte-t-il ?'],
    ['7.3', 'Extincteurs, trousse de secours et issues de secours sont-ils présents, accessibles et vérifiés ?'],
    ['7.4', 'Les accidents et presque-accidents sont-ils enregistrés et analysés ?'],
  ]],
  ['8', 'Environnement et déchets', [
    ['8.1', 'Les déchets sont-ils triés, stockés proprement et évacués régulièrement ?'],
    ['8.2', 'Les consommations d’eau et d’énergie sont-elles suivies ?'],
    ['8.3', 'Les produits dangereux (chimiques, carburants) sont-ils stockés en sécurité et étiquetés ?'],
  ]],
  ['9', 'Formalisation de l’entreprise', [
    ['9.1', 'L’entreprise est-elle immatriculée (NINEA, RCCM) et ses autorisations d’exercer sont-elles à jour ?'],
    ['9.2', 'Le personnel a-t-il un contrat de travail et est-il déclaré (IPRES, Caisse de sécurité sociale) ?'],
    ['9.3', 'Les produits respectent-ils l’étiquetage et les autorisations obligatoires (ex. FRA pour les produits alimentaires) ?'],
  ]],
];

export const diagnosticPme = creerChecklist({
  id: 'diagnostic-pme',
  nom: 'Diagnostic QHSE de PME',
  ico: '🩺',
  court: 'Faire le point sur la qualité, l’hygiène, la sécurité et l’environnement d’une PME en une visite, avec score par thème et priorités.',
  fiche: (
    <>
      <p>Le <b>diagnostic</b> est la première étape de toute démarche qualité : il montre où en est l’entreprise et par quoi commencer. Comptez 1 h à 2 h sur place, avec le dirigeant puis une visite des locaux.</p>
      <ul>
        <li>Pour chaque question, cherchez une <b>preuve</b> : un document, un enregistrement, une observation.</li>
        <li><b>Conforme</b> : c’est en place. <b>Observation</b> : en partie, ou pas écrit. <b>Non conforme</b> : absent.</li>
        <li><b>Non applicable</b> : par exemple le thème « Hygiène des aliments » pour une entreprise qui ne touche pas aux aliments.</li>
        <li>Les thèmes les plus faibles sont vos <b>priorités</b> : notez-les dans la conclusion, puis ouvrez un <b>plan d’action</b>.</li>
      </ul>
    </>
  ),
  chapitres: CHAPITRES,
  prefixe: '',
  exemple: {
    meta: {
      titre: 'Diagnostic QHSE — unité de transformation de céréales locales', reference: 'DIAG-2026-001', redacteur: 'Angy Qualité', service: 'Atelier de transformation — Thiès',
      perimetre: 'Réception des céréales, nettoyage, mouture, cuisson du thiakry et de l’arraw, conditionnement en sachets, stockage et vente aux boutiques.',
      audites: 'La présidente du GIE, la responsable de production, deux transformatrices.',
      conclusion: 'Bonne motivation de l’équipe et locaux propres. Priorités : 1) mettre en place les enregistrements d’hygiène (plan de nettoyage, températures, lots) ; 2) former les 8 transformatrices aux bonnes pratiques d’hygiène ; 3) obtenir l’autorisation FRA pour vendre en supermarché. Objectif : démarche HACCP complète en 6 mois.',
    },
    reponses: (m) => {
      m('1.1', 'OBS', 'Objectif oral : « vendre en supermarché ». Rien d’écrit pour la qualité.');
      m('1.3', 'NC', 'Personne n’est chargé de l’hygiène.');
      m('2.1', 'OBS', 'Recettes connues de mémoire, non écrites.');
      m('2.3', 'NC', 'Aucun enregistrement de nettoyage, de température ni de lot.');
      m('2.4', 'NC');
      m('3.2', 'OBS', 'Réclamations des boutiques traitées oralement, sans suivi.');
      m('3.3', 'NC');
      m('4.1', 'OBS', 'Un seul fournisseur de mil, choisi pour le prix.');
      m('4.2', 'NC', 'Céréales non contrôlées à la réception (humidité, cailloux, insectes).');
      m('5.3', 'OBS', 'Balance jamais vérifiée.');
      m('5.4', 'NC');
      m('6.2', 'OBS', 'Tenue portée, mais pas de formation à l’hygiène.');
      m('6.3', 'NC', 'Pas de thermomètre ; dates de péremption fixées « au jugé ».');
      m('6.4', 'NC', 'Pas d’analyse des dangers.');
      m('6.5', 'NC', 'Aucun numéro de lot sur les sachets.');
      m('7.1', 'NC');
      m('7.3', 'OBS', 'Un extincteur, jamais vérifié ; pas de trousse de secours.');
      m('7.4', 'NC');
      m('8.2', 'NC');
      m('9.2', 'OBS', 'Membres du GIE non déclarés.');
      m('9.3', 'NC', 'Pas encore d’autorisation FRA ; étiquette sans date limite.');
    },
  },
});
