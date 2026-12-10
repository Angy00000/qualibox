// QualiBox PME : base de connaissances (activités, dangers, limites de référence, bonnes pratiques, procédures).
// Chaque limite critique porte sa référence. L'entreprise peut l'adapter dans son plan HACCP.

export const TYPES = { B: 'Biologique', C: 'Chimique', P: 'Physique', A: 'Allergène', S: 'Sécurité', H: 'Hygiène et santé', E: 'Éducatif', O: 'Organisation' };
export const STATUTS = { ccp: 'CCP', oprp: 'PRPo', prp: 'BP' };

const R = {
  oms: 'OMS, Cinq clefs pour des aliments plus sûrs',
  arrete: 'Arrêté (France) du 21/12/2009, annexe I',
  arrete7: 'Arrêté (France) du 21/12/2009, art. 7',
  fdaJus: 'FDA 21 CFR 120.24 (réduction de 5 log)',
  fdaCode: 'FDA Food Code, § 3-401.11',
  codexPoisson: 'Codex CXC 52-2003 ; Règl. CE 853/2004',
  codexHist: 'Codex (ex. CXS 70-1981) : histamine ≤ 10 mg/100 g',
  codexHap: 'Codex CXC 68-2009 ; Règl. UE 2023/915 (BaP ≤ 2 µg/kg)',
  codexMil: 'Codex CXS 170-1989 : humidité ≤ 13 %',
  aflaUe: 'Règl. UE 2023/915 : aflatoxine B1 ≤ 2 µg/kg, totales ≤ 4 µg/kg',
  codexLait: 'Codex CXC 57-2004',
  ce853: 'Règl. CE 853/2004, annexe III, section IX',
  cxc1: 'Codex CXC 1-1969 (révision 2022)',
  bp: 'Bonne pratique professionnelle (pas de valeur chiffrée dans les normes)',
  viande: 'Règl. CE 853/2004, annexe III, section I (viandes ≤ +7 °C, abats ≤ +3 °C)',
  eauCodex: 'Codex CXS 227-2001 et CXC 48-1983 ; OMS, directives eau de boisson',
  aflaArachide: 'Codex CXS 193-1995 : aflatoxines totales ≤ 15 µg/kg (arachides à transformer) ; Codex CXC 55-2004',
  huile: 'Codex CXS 210-1999 : huiles vierges, acidité ≤ 4 mg KOH/g, peroxydes ≤ 15 meq O2/kg',
  iso21001: 'ISO 21001:2018 (systèmes de management des organismes d’éducation)',
  cosm: 'ISO 22716 (bonnes pratiques de fabrication des cosmétiques) ; Règl. CE 1223/2009',
};
export const REFS = R;

/* num : valeur mesurée comparée automatiquement dans les registres (min ou max). */
export const ACTIVITES = {
  jus: {
    nom: 'Jus locaux (bissap, bouye, gingembre)', produit: 'Jus de bissap', court: 'Jus locaux',
    steps: [
      { e: 'Réception des matières', t: 'prp', d: [['C', 'Résidus de pesticides sur fleurs et fruits'], ['B', 'Moisissures sur fleurs de bissap humides'], ['P', 'Sable, pierres, débris végétaux']], m: 'Fournisseurs suivis, refus des lots humides ou moisis, stockage au sec sur palettes' },
      { e: 'Tri et lavage', t: 'prp', w: 1, d: [['P', 'Corps étrangers restants'], ['B', 'Germes apportés par une eau non potable']], m: 'Tri manuel sur table propre, trois eaux de lavage, eau potable' },
      { e: 'Infusion ou extraction', t: 'prp', d: [['B', 'Contamination par les mains et les ustensiles']], m: 'Lavage des mains, ustensiles inox réservés à la production' },
      { e: 'Filtration', t: 'oprp', d: [['P', 'Fibres, pulpe, fragments de tamis']], m: 'Double filtration sur tamis fin propre', p: { lim: 'Aucun corps étranger visible après filtration', ref: R.bp, surv: 'Contrôle visuel de chaque cuve et de l’état du tamis', corr: 'Refiltrer, remplacer le tamis abîmé', enr: 'Fiche filtration' } },
      { e: 'Sucrage et aromatisation', t: 'prp', d: [['C', 'Surdosage d’additifs ou d’arômes'], ['A', 'Ingrédient non déclaré sur l’étiquette']], m: 'Recette écrite, pesée, additifs autorisés uniquement (Codex CXS 192-1995)' },
      { e: 'Pasteurisation', t: 'ccp', d: [['B', 'Survie de germes pathogènes, levures et moisissures']], m: 'Chauffage maîtrisé et chronométré', p: { lim: '≥ 85 °C maintenu 15 minutes dans toute la cuve', ref: `${R.fdaJus} ; barème usuel des jus acides`, num: { min: 85, u: '°C' }, surv: 'Thermomètre dans la cuve, chaque lot, relevé début et fin', corr: 'Prolonger le chauffage, sinon lot détruit', enr: 'Fiche pasteurisation' } },
      { e: 'Conditionnement à chaud', t: 'ccp', d: [['B', 'Recontamination par bouteilles mal désinfectées']], m: 'Remplissage à chaud, bouteilles neuves ou désinfectées, bouchage immédiat', p: { lim: 'Remplissage ≥ 80 °C, bouteille retournée 2 minutes', ref: 'Procédé de remplissage à chaud (hot-fill)', num: { min: 80, u: '°C' }, surv: 'Température au remplissage, chaque lot', corr: 'Réchauffer le jus avant remplissage, isoler les bouteilles concernées', enr: 'Fiche conditionnement' } },
      { e: 'Refroidissement et stockage', t: 'oprp', f: 1, d: [['B', 'Développement de germes si rupture du froid']], m: 'Stockage au froid, date limite sur chaque bouteille', p: { lim: '≤ +4 °C', ref: `${R.arrete} (denrées très périssables)`, num: { max: 4, u: '°C' }, surv: 'Température du réfrigérateur matin et soir', corr: 'Réparer, vendre en priorité ou détruire selon la durée', enr: 'Fiche températures' } },
      { e: 'Vente et transport', t: 'prp', f: 1, d: [['B', 'Bouteilles exposées à la chaleur']], m: 'Glacière avec pains de glace, pas d’exposition au soleil' },
    ],
  },
  cer: {
    nom: 'Céréales transformées (thiakry, arraw, couscous de mil)', produit: 'Arraw de mil', court: 'Céréales',
    steps: [
      { e: 'Réception du mil', t: 'oprp', d: [['C', 'Aflatoxines et autres mycotoxines'], ['P', 'Pierres, sable, insectes']], m: 'Grain sec, sans odeur de moisi, fournisseur suivi', p: { lim: 'Grain sec, sans moisissure ni charançon ; aflatoxine B1 ≤ 2 µg/kg sur analyse', ref: R.aflaUe, surv: 'Contrôle visuel et odeur à chaque sac ; analyse une fois par an', corr: 'Refus du sac, information du fournisseur', enr: 'Fiche réception' } },
      { e: 'Vannage et épierrage', t: 'oprp', d: [['P', 'Pierres et sable restants']], m: 'Vannage, lavage par décantation', p: { lim: 'Aucune pierre dans un échantillon de 100 g', ref: R.bp, surv: 'Test sur échantillon, chaque lot', corr: 'Recommencer l’épierrage', enr: 'Fiche épierrage' } },
      { e: 'Lavage', t: 'prp', w: 1, d: [['B', 'Germes apportés par l’eau']], m: 'Eau potable, bassines propres réservées' },
      { e: 'Décorticage et mouture', t: 'prp', d: [['P', 'Particules métalliques du moulin'], ['B', 'Moulin collectif mal nettoyé']], m: 'Moulin nettoyé avant passage, tamisage' },
      { e: 'Roulage', t: 'prp', d: [['B', 'Contamination par les mains']], m: 'Lavage des mains, cheveux couverts, bassines propres' },
      { e: 'Cuisson vapeur', t: 'ccp', d: [['B', 'Survie des germes apportés au roulage']], m: 'Cuisson complète au couscoussier', p: { lim: 'Vapeur continue, deux passages, au moins 40 minutes au total', ref: R.bp, num: { min: 40, u: 'min' }, surv: 'Chronomètre, chaque fournée', corr: 'Prolonger la cuisson', enr: 'Fiche cuisson' } },
      { e: 'Séchage', t: 'ccp', d: [['B', 'Moisissures si séchage incomplet'], ['P', 'Poussière, insectes, oiseaux']], m: 'Séchoir couvert de moustiquaire, claies surélevées', p: { lim: 'Humidité finale ≤ 13 %', ref: R.codexMil, num: { max: 13, u: '%' }, surv: 'Pesée avant et après séchage ou humidimètre, chaque lot', corr: 'Prolonger le séchage, sinon lot écarté', enr: 'Fiche séchage' } },
      { e: 'Conditionnement', t: 'prp', d: [['B', 'Reprise d’humidité']], m: 'Sachets alimentaires scellés, étiquette avec lot et date limite' },
      { e: 'Stockage', t: 'prp', d: [['P', 'Rongeurs et insectes']], m: 'Local sec, hors sol, lutte contre les nuisibles' },
    ],
  },
  poi: {
    nom: 'Poisson fumé ou séché (kéthiakh, guedj)', produit: 'Kéthiakh', court: 'Poisson transformé',
    steps: [
      { e: 'Réception du poisson', t: 'ccp', d: [['C', 'Histamine sur poisson mal conservé'], ['B', 'Poisson altéré']], m: 'Achat au débarquement, poisson sous glace', p: { lim: 'Poisson sous glace fondante, entre 0 et +2 °C ; histamine ≤ 10 mg/100 g sur analyse', ref: `${R.codexPoisson} ; ${R.codexHist}`, num: { max: 2, u: '°C' }, surv: 'Température et examen sensoriel à chaque arrivage', corr: 'Refus du lot', enr: 'Fiche réception' } },
      { e: 'Glaçage d’attente', t: 'oprp', f: 1, d: [['B', 'Développement bactérien']], m: 'Caisses isothermes, glace en paillettes', p: { lim: 'Poisson entre 0 et +2 °C jusqu’au traitement', ref: R.codexPoisson, num: { max: 2, u: '°C' }, surv: 'Température toutes les 2 heures', corr: 'Ajouter de la glace, traiter en priorité', enr: 'Fiche températures' } },
      { e: 'Écaillage et éviscération', t: 'prp', w: 1, d: [['B', 'Contamination par les viscères']], m: 'Plan de travail lavé, eau potable, déchets évacués' },
      { e: 'Salage', t: 'prp', d: [['B', 'Saumure sale ou réutilisée']], m: 'Sel propre, saumure renouvelée chaque jour' },
      { e: 'Fumage', t: 'ccp', d: [['C', 'Hydrocarbures (HAP) dans la fumée'], ['B', 'Cuisson insuffisante']], m: 'Four amélioré type FTT-Thiaroye, bois dur sec, jamais de pneus ni de plastique', p: { lim: 'Four amélioré, bois autorisé uniquement ; benzo(a)pyrène ≤ 2 µg/kg sur analyse', ref: R.codexHap, surv: 'Contrôle du combustible et de la cuisson, chaque fournée', corr: 'Lot écarté si combustible interdit, prolonger si pas cuit', enr: 'Fiche fumage' } },
      { e: 'Séchage', t: 'ccp', d: [['C', 'Insecticides pulvérisés sur le poisson'], ['P', 'Sable, insectes, mouches']], m: 'Claies surélevées sous moustiquaire, aucun insecticide', p: { lim: 'Aucun insecticide utilisé, poisson sec et ferme', ref: `${R.codexPoisson} (aucun pesticide autorisé sur le produit)`, surv: 'Inspection des claies deux fois par jour', corr: 'Lot détruit si traité, protection renforcée', enr: 'Fiche séchage' } },
      { e: 'Conditionnement', t: 'prp', d: [['B', 'Reprise d’humidité, moisissures']], m: 'Emballage propre et sec, étiquette avec lot' },
      { e: 'Stockage', t: 'prp', d: [['P', 'Rongeurs, insectes']], m: 'Local ventilé, hors sol, lutte contre les nuisibles' },
    ],
  },
  lait: {
    nom: 'Produits laitiers (lait caillé, yaourt, thiakry au lait)', produit: 'Lait caillé sucré', court: 'Produits laitiers',
    steps: [
      { e: 'Réception du lait', t: 'oprp', d: [['B', 'Germes du lait cru, lait mouillé ou altéré'], ['C', 'Résidus d’antibiotiques']], m: 'Producteurs suivis, test d’acidité, lait refroidi', p: { lim: 'Lait ≤ +6 °C à la réception, sinon pasteurisé sans attendre', ref: R.ce853, num: { max: 6, u: '°C' }, surv: 'Température et odeur à chaque livraison', corr: 'Pasteuriser immédiatement ou refuser', enr: 'Fiche réception' } },
      { e: 'Filtration', t: 'prp', w: 1, d: [['P', 'Poils, paille, insectes']], m: 'Filtration sur tissu propre bouilli' },
      { e: 'Pasteurisation', t: 'ccp', d: [['B', 'Survie de pathogènes (Brucella, Listeria, E. coli)']], m: 'Chauffage chronométré', p: { lim: '≥ 63 °C pendant 30 minutes, ou ≥ 72 °C pendant 15 secondes', ref: R.codexLait, num: { min: 63, u: '°C' }, surv: 'Thermomètre et chronomètre, chaque lot', corr: 'Reprendre la pasteurisation', enr: 'Fiche pasteurisation' } },
      { e: 'Ensemencement et étuvage', t: 'ccp', d: [['B', 'Fermentation ratée, germes indésirables']], m: 'Ferment propre, étuvage à température stable', p: { lim: 'pH ≤ 4,6 en fin d’étuvage', ref: R.bp, num: { max: 4.6, u: 'pH' }, surv: 'Mesure du pH ou de l’acidité, chaque lot', corr: 'Prolonger l’étuvage, sinon lot détruit', enr: 'Fiche fermentation' } },
      { e: 'Sucrage et conditionnement', t: 'prp', d: [['B', 'Contamination au remplissage'], ['A', 'Lait non déclaré sur l’étiquette']], m: 'Pots propres, mains lavées, étiquette « contient du lait »' },
      { e: 'Stockage au froid', t: 'oprp', f: 1, d: [['B', 'Développement de germes']], m: 'Réfrigérateur réservé, date limite sur chaque pot', p: { lim: '≤ +4 °C', ref: `${R.arrete} (lait pasteurisé)`, num: { max: 4, u: '°C' }, surv: 'Température matin et soir', corr: 'Réparer, vendre en priorité ou détruire', enr: 'Fiche températures' } },
      { e: 'Vente et transport', t: 'prp', f: 1, d: [['B', 'Rupture du froid']], m: 'Glacière avec pains de glace' },
    ],
  },
  resto: {
    nom: 'Restauration (restaurant, cantine, traiteur, dibiterie)', produit: 'Repas du jour', court: 'Restauration',
    steps: [
      { e: 'Réception des denrées', t: 'oprp', d: [['B', 'Viande ou poisson contaminé, rupture du froid'], ['P', 'Emballages abîmés, corps étrangers']], m: 'Fournisseurs suivis, contrôle à la livraison', p: { lim: 'Denrées très périssables ≤ +4 °C ; poisson frais et viande hachée ≤ +2 °C', ref: R.arrete, num: { max: 4, u: '°C' }, surv: 'Thermomètre et contrôle visuel à chaque livraison', corr: 'Refus de la marchandise', enr: 'Fiche réception' } },
      { e: 'Stockage au froid', t: 'oprp', f: 1, d: [['B', 'Multiplication des germes']], m: 'Cru en bas, cuit en haut, produits filmés et datés', p: { lim: 'Réfrigérateur ≤ +4 °C (préparations à l’avance ≤ +3 °C), congélateur ≤ −18 °C', ref: R.arrete, num: { max: 4, u: '°C' }, surv: 'Température matin et soir', corr: 'Transférer les produits, réparer, détruire si la limite est dépassée trop longtemps', enr: 'Fiche températures' } },
      { e: 'Préparation', t: 'prp', w: 1, d: [['B', 'Contamination croisée cru et cuit'], ['A', 'Arachide, crustacés, gluten non signalés']], m: 'Planches et couteaux séparés, lavage des mains, liste des allergènes affichée' },
      { e: 'Cuisson', t: 'ccp', d: [['B', 'Survie des pathogènes (salmonelle, E. coli)']], m: 'Cuisson à cœur contrôlée au thermomètre', p: { lim: '≥ 70 °C à cœur ; volaille et viande hachée ≥ 74 °C', ref: `${R.oms} ; ${R.fdaCode}`, num: { min: 70, u: '°C' }, surv: 'Thermomètre sonde, chaque préparation à risque', corr: 'Prolonger la cuisson', enr: 'Fiche cuisson' } },
      { e: 'Maintien au chaud', t: 'ccp', d: [['B', 'Développement de germes entre +10 et +63 °C']], m: 'Bain-marie ou marmite sur feu doux', p: { lim: '≥ +63 °C jusqu’au service', ref: R.arrete, num: { min: 63, u: '°C' }, surv: 'Température toutes les heures', corr: 'Réchauffer à cœur si moins de 2 h, sinon jeter', enr: 'Fiche maintien au chaud' } },
      { e: 'Refroidissement des restes', t: 'ccp', f: 1, d: [['B', 'Germes sporulés (Clostridium, Bacillus)']], m: 'Portions plates, refroidissement rapide', p: { lim: 'De +63 °C à moins de +10 °C en moins de 2 heures', ref: R.arrete7, num: { max: 10, u: '°C' }, surv: 'Heure et température au début et après 2 h', corr: 'Jeter le plat', enr: 'Fiche refroidissement' } },
      { e: 'Service', t: 'prp', d: [['B', 'Contamination par le personnel']], m: 'Mains lavées, pinces et louches, pas de contact direct' },
    ],
  },
  boul: {
    nom: 'Boulangerie et pâtisserie (pain, gâteaux, beignets)', produit: 'Pain tapalapa', court: 'Boulangerie-pâtisserie',
    steps: [
      { e: 'Réception farine, œufs, beurre', t: 'oprp', d: [['P', 'Insectes et corps étrangers dans la farine'], ['B', 'Œufs sales ou fêlés (salmonelle)'], ['A', 'Gluten, œuf, lait, arachide']], m: 'Fournisseurs suivis, sacs intacts, œufs propres non fêlés', p: { lim: 'Emballages intacts, aucun insecte ; produits laitiers ≤ +4 °C', ref: R.arrete, num: { max: 4, u: '°C' }, surv: 'Contrôle visuel et température à chaque livraison', corr: 'Refus du lot', enr: 'Fiche réception' } },
      { e: 'Stockage', t: 'prp', f: 1, d: [['P', 'Rongeurs, charançons'], ['B', 'Rupture du froid (crème, beurre)']], m: 'Farine sur palettes, fermée ; frais au réfrigérateur' },
      { e: 'Tamisage et pesée', t: 'oprp', d: [['P', 'Fils de sac, insectes, ficelles']], m: 'Tamisage de toute la farine', p: { lim: 'Toute la farine passe au tamis, tamis intact', ref: R.bp, surv: 'Contrôle du tamis à chaque fournée', corr: 'Retamiser, remplacer le tamis', enr: 'Fiche tamisage' } },
      { e: 'Pétrissage et façonnage', t: 'prp', w: 1, d: [['B', 'Contamination par les mains'], ['C', 'Surdosage d’améliorant']], m: 'Mains lavées, recette écrite, améliorants pesés' },
      { e: 'Cuisson', t: 'ccp', d: [['B', 'Survie des germes dans une mie crue']], m: 'Four à température stable, temps contrôlé', p: { lim: 'Mie cuite à cœur (≥ 92 °C au centre du pain)', ref: R.bp, num: { min: 92, u: '°C' }, surv: 'Sonde à cœur sur un pain par fournée', corr: 'Prolonger la cuisson, écarter les pains crus', enr: 'Fiche cuisson' } },
      { e: 'Crèmes et garnitures', t: 'ccp', f: 1, d: [['B', 'Salmonelle, staphylocoque dans les crèmes']], m: 'Crème cuite, refroidie vite, gardée au froid', p: { lim: 'Refroidie de +63 °C à moins de +10 °C en moins de 2 h, puis ≤ +3 °C', ref: `${R.arrete7} ; ${R.arrete}`, num: { max: 10, u: '°C' }, surv: 'Température après 2 h de refroidissement', corr: 'Jeter la crème', enr: 'Fiche refroidissement' } },
      { e: 'Refroidissement et emballage', t: 'prp', d: [['B', 'Moisissures si emballé chaud']], m: 'Refroidir sur grille propre avant emballage, étiquette avec allergènes' },
      { e: 'Vente', t: 'prp', f: 1, d: [['B', 'Pâtisseries à la crème hors du froid']], m: 'Vitrine réfrigérée pour les pâtisseries à la crème, pinces pour servir' },
    ],
  },
  viande: {
    nom: 'Viande (boucherie, dibiterie, grillades)', produit: 'Dibi d’agneau', court: 'Viande et dibiterie',
    steps: [
      { e: 'Achat et réception', t: 'ccp', d: [['B', 'Viande d’animal malade ou non inspecté'], ['B', 'Germes si la viande est chaude']], m: 'Achat à l’abattoir agréé, estampille sanitaire, transport au froid', p: { lim: 'Estampille vétérinaire présente ; viande ≤ +7 °C, abats ≤ +3 °C', ref: R.viande, num: { max: 7, u: '°C' }, surv: 'Contrôle de l’estampille et de la température à chaque arrivage', corr: 'Refus de la viande', enr: 'Fiche réception' } },
      { e: 'Stockage au froid', t: 'oprp', f: 1, d: [['B', 'Multiplication des germes']], m: 'Chambre froide ou réfrigérateur réservé, viande crue en bas', p: { lim: '≤ +4 °C', ref: R.arrete, num: { max: 4, u: '°C' }, surv: 'Température matin et soir', corr: 'Transférer, réparer, détruire si trop longtemps hors limite', enr: 'Fiche températures' } },
      { e: 'Découpe', t: 'prp', w: 1, d: [['B', 'Contamination par couteaux et billots'], ['P', 'Esquilles d’os']], m: 'Billot nettoyé et désinfecté, couteaux réservés, tenue propre' },
      { e: 'Marinade et assaisonnement', t: 'prp', d: [['B', 'Marinade laissée au chaud'], ['A', 'Moutarde, arachide']], m: 'Marinade au froid, jetée après usage' },
      { e: 'Cuisson au grill', t: 'ccp', d: [['B', 'Survie des pathogènes dans les morceaux épais']], m: 'Morceaux de taille régulière, cuisson contrôlée', p: { lim: '≥ 70 °C à cœur ; viande hachée ≥ 74 °C', ref: `${R.oms} ; ${R.fdaCode}`, num: { min: 70, u: '°C' }, surv: 'Thermomètre sonde, plusieurs morceaux par service', corr: 'Remettre au grill', enr: 'Fiche cuisson' } },
      { e: 'Service et vente', t: 'prp', d: [['B', 'Recontamination par la planche du cru']], m: 'Planche et pinces différentes pour le cru et le cuit, papier propre' },
    ],
  },
  eau: {
    nom: 'Eau en sachet ou en bouteille', produit: 'Eau en sachet 400 mL', court: 'Eau conditionnée',
    steps: [
      { e: 'Captage (forage ou réseau)', t: 'oprp', d: [['B', 'Contamination fécale de la source'], ['C', 'Nitrates, fluor, fer']], m: 'Forage protégé, analyse complète de la source', p: { lim: 'Analyse de la source conforme aux directives OMS (E. coli absent dans 100 mL)', ref: R.eauCodex, surv: 'Analyse en laboratoire au moins deux fois par an', corr: 'Arrêt de la production, recherche de la cause', enr: 'Résultats d’analyse' } },
      { e: 'Stockage en cuve', t: 'prp', d: [['B', 'Biofilm, eau stagnante']], m: 'Cuve couverte, nettoyée et désinfectée régulièrement' },
      { e: 'Filtration', t: 'oprp', d: [['P', 'Sable, particules'], ['B', 'Germes accrochés aux particules']], m: 'Filtres à sable et cartouches, changés selon le fabricant', p: { lim: 'Cartouches changées à la date prévue, eau limpide', ref: R.bp, surv: 'Date des cartouches et aspect de l’eau chaque jour', corr: 'Changer les cartouches, reprendre la filtration', enr: 'Fiche filtration' } },
      { e: 'Désinfection (UV ou chlore)', t: 'ccp', d: [['B', 'Bactéries, virus pathogènes']], m: 'Lampe UV en service et dans sa durée de vie, ou chloration dosée', p: { lim: 'Lampe UV allumée et dans sa durée de vie ; si chloration, chlore libre de 0,2 à 0,5 mg/L', ref: R.eauCodex, num: { min: 0.2, u: 'mg/L' }, surv: 'Voyant UV et heures de la lampe, ou chlore libre mesuré à chaque démarrage', corr: 'Arrêt, réparation, lots produits isolés', enr: 'Fiche désinfection' } },
      { e: 'Ensachage et soudure', t: 'ccp', w: 1, d: [['B', 'Recontamination par la machine ou les mains'], ['P', 'Soudure ouverte']], m: 'Machine nettoyée, film stocké fermé, opérateur en tenue', p: { lim: 'Aucune fuite sur 10 sachets testés par heure', ref: R.bp, surv: 'Test de pression sur échantillon chaque heure', corr: 'Régler la soudeuse, écarter les sachets depuis le dernier contrôle bon', enr: 'Fiche conditionnement' } },
      { e: 'Stockage et distribution', t: 'prp', d: [['C', 'Migration du plastique au soleil']], m: 'Stockage à l’ombre, sur palettes, rotation rapide' },
    ],
  },
  huile: {
    nom: 'Huile d’arachide artisanale', produit: 'Huile d’arachide 1 L', court: 'Huile d’arachide',
    steps: [
      { e: 'Réception des arachides', t: 'ccp', d: [['C', 'Aflatoxines (graines moisies)'], ['P', 'Pierres, coques']], m: 'Graines sèches, fournisseur suivi, analyse par lot', p: { lim: 'Graines sèches, sans moisissure ; aflatoxines totales ≤ 15 µg/kg sur analyse', ref: R.aflaArachide, surv: 'Contrôle visuel de chaque sac ; analyse par lot important', corr: 'Refus du lot ou tri renforcé', enr: 'Fiche réception' } },
      { e: 'Tri des graines', t: 'ccp', d: [['C', 'Aflatoxines concentrées dans les graines abîmées']], m: 'Tri manuel : retirer graines moisies, ridées, noircies ou cassées', p: { lim: 'Aucune graine moisie, noircie ou ridée dans un échantillon de 500 g', ref: R.aflaArachide, surv: 'Contrôle d’un échantillon de 500 g par lot', corr: 'Reprendre le tri', enr: 'Fiche tri' } },
      { e: 'Torréfaction', t: 'prp', d: [['C', 'Composés brûlés si surchauffe']], m: 'Feu régulier, brassage, couleur contrôlée' },
      { e: 'Pressage', t: 'prp', w: 1, d: [['P', 'Particules métalliques'], ['B', 'Matériel sale']], m: 'Presse nettoyée avant chaque lot' },
      { e: 'Décantation et filtration', t: 'oprp', d: [['P', 'Dépôts, impuretés'], ['C', 'Rancissement si l’eau reste']], m: 'Décantation, filtration sur tissu propre, chauffage doux pour chasser l’eau', p: { lim: 'Huile limpide ; acidité ≤ 4 mg KOH/g et peroxydes ≤ 15 meq O2/kg sur analyse', ref: R.huile, surv: 'Aspect à chaque lot ; analyse deux fois par an', corr: 'Refiltrer ; lot déclassé si hors norme', enr: 'Fiche filtration' } },
      { e: 'Conditionnement', t: 'prp', d: [['C', 'Bidons ayant contenu des produits chimiques']], m: 'Bouteilles neuves de qualité alimentaire, jamais de bidons récupérés' },
      { e: 'Stockage', t: 'prp', d: [['C', 'Rancissement à la lumière et à la chaleur']], m: 'À l’abri de la lumière et de la chaleur, date limite sur l’étiquette' },
    ],
  },
  ecole: {
    nom: 'École (préscolaire, élémentaire, collège)', produit: 'Enseignement', court: 'École', ecole: true,
    steps: [
      { e: 'Inscription et dossier de l’élève', t: 'prp', d: [['O', 'Dossier incomplet : pas d’extrait de naissance, de carnet de vaccination ou de contact d’urgence'], ['H', 'Allergie ou maladie de l’enfant non connue']], m: 'Liste des pièces exigées, fiche de renseignements avec allergies, traitements et 2 contacts d’urgence' },
      { e: 'Arrivée et sortie des élèves', t: 'ccp', d: [['S', 'Enfant remis à une personne non autorisée'], ['S', 'Enfant qui sort seul de l’école']], m: 'Portail surveillé aux heures d’entrée et de sortie, liste des personnes autorisées par élève', p: { lim: 'Aucun enfant du préscolaire ou du CI-CP remis à une personne absente de sa fiche d’autorisation', ref: `${R.iso21001} § 8.5 ; ${R.bp}`, surv: 'Contrôle au portail par l’enseignant ou le surveillant à chaque sortie', corr: 'Garder l’enfant, appeler les parents, informer la direction', enr: 'Registre des sorties' } },
      { e: 'Présence des élèves et des enseignants', t: 'oprp', d: [['S', 'Absence d’un élève non signalée aux parents'], ['E', 'Classe sans enseignant']], m: 'Appel matin et après-midi, parents prévenus le jour même, remplacement organisé', p: { lim: 'Appel fait dans chaque classe avant 8 h 30 ; parents d’un élève absent prévenus le jour même', ref: R.iso21001, surv: 'Cahier d’appel visé par la direction chaque jour', corr: 'Appeler les parents, organiser le remplacement de l’enseignant', enr: 'Cahier d’appel' } },
      { e: 'Enseignement et progression', t: 'oprp', d: [['E', 'Programme officiel non couvert à la fin de l’année'], ['E', 'Préparations de cours absentes']], m: 'Progression annuelle par classe, cahier de textes, visite de classe par la direction', p: { lim: 'Retard sur la progression annuelle inférieur à 2 semaines', ref: `${R.iso21001} § 8.3 ; programmes officiels de l’éducation de base`, num: { max: 2, u: 'semaines' }, surv: 'Contrôle du cahier de textes chaque semaine, visite de classe chaque mois', corr: 'Plan de rattrapage avec l’enseignant', enr: 'Fiche de suivi pédagogique' } },
      { e: 'Évaluations et bulletins', t: 'oprp', d: [['E', 'Erreur de note ou de moyenne sur un bulletin'], ['O', 'Bulletin remis en retard']], m: 'Saisie par l’enseignant, vérification par une deuxième personne avant édition', p: { lim: 'Chaque bulletin vérifié par une deuxième personne avant remise ; 0 erreur signalée par les parents', ref: `${R.iso21001} § 8.5.1`, surv: 'Contrôle de 100 % des bulletins avant remise', corr: 'Corriger et rééditer, informer la famille', enr: 'Fiche de vérification des bulletins' } },
      { e: 'Cantine et goûter', t: 'ccp', f: 1, d: [['H', 'Intoxication alimentaire'], ['H', 'Allergie alimentaire (arachide, lait, œuf)']], m: 'Repas servis chauds, liste des enfants allergiques affichée en cantine, vendeuses de la cour contrôlées', p: { lim: 'Plats chauds ≥ +63 °C jusqu’au service ; aucun aliment interdit servi à un enfant allergique', ref: `${R.arrete} ; ${R.oms}`, num: { min: 63, u: '°C' }, surv: 'Température des plats à chaque service, liste des allergies vérifiée', corr: 'Réchauffer ou ne pas servir, prévenir les parents en cas d’incident', enr: 'Fiche cantine' } },
      { e: 'Eau, toilettes et hygiène des locaux', t: 'prp', w: 1, d: [['H', 'Maladies liées aux mains sales et à l’eau'], ['H', 'Toilettes sales ou sans eau']], m: 'Points de lavage des mains avec savon, toilettes nettoyées deux fois par jour, eau de boisson potable' },
      { e: 'Sécurité des locaux et évacuation', t: 'ccp', d: [['S', 'Incendie, panique, sortie bloquée'], ['S', 'Chute, blessure dans la cour']], m: 'Plan d’évacuation affiché, extincteurs vérifiés, exercice d’évacuation chaque trimestre, cour contrôlée', p: { lim: 'Exercice d’évacuation chaque trimestre ; toute l’école dehors en moins de 3 minutes', ref: `${R.iso21001} § 7.1.4 et 8.2 ; ${R.bp}`, num: { max: 3, u: 'min' }, surv: 'Chronométrage de chaque exercice, compte des élèves au point de rassemblement', corr: 'Analyser les retards, revoir les consignes et les sorties', enr: 'Fiche d’exercice d’évacuation' } },
      { e: 'Santé et infirmerie', t: 'oprp', d: [['H', 'Médicament donné sans accord des parents'], ['H', 'Maladie contagieuse non signalée']], m: 'Trousse de secours complète, personne formée aux premiers secours, parents appelés', p: { lim: 'Aucun médicament sans autorisation écrite des parents ; chaque passage à l’infirmerie noté', ref: `${R.iso21001} § 8.5 ; ${R.bp}`, surv: 'Revue du registre infirmerie chaque semaine', corr: 'Prévenir les parents, orienter vers un médecin si besoin', enr: 'Registre infirmerie' } },
      { e: 'Sorties et activités', t: 'oprp', d: [['S', 'Enfant perdu ou blessé pendant une sortie']], m: 'Autorisation parentale, liste nominative, encadrement suffisant, trousse de secours', p: { lim: 'Autorisation signée pour chaque élève ; au moins 1 adulte pour 10 élèves (1 pour 8 en préscolaire)', ref: R.bp, surv: 'Compte des élèves au départ, à chaque étape et au retour', corr: 'Annuler la sortie si l’encadrement manque', enr: 'Fiche de sortie' } },
      { e: 'Écoute des parents et réclamations', t: 'prp', d: [['O', 'Réclamation non traitée'], ['O', 'Parents non informés']], m: 'Registre des réclamations, réponse sous 7 jours, réunions de parents chaque trimestre' },
    ],
    chapitres: [
      { k: 'e_contexte', nom: 'Projet et direction de l’école', ref: 'ISO 21001 § 4, 5', items: ['Projet d’école écrit et connu des enseignants', 'Politique qualité signée par la direction et affichée', 'Rôles écrits : direction, enseignants, secrétariat, surveillants', 'Autorisation d’ouverture et documents officiels à jour'] },
      { k: 'e_pedagogie', nom: 'Enseignement', ref: 'ISO 21001 § 8.3', items: ['Progression annuelle par classe conforme au programme officiel', 'Cahier de textes tenu dans chaque classe', 'Visites de classe par la direction au moins une fois par trimestre', 'Élèves en difficulté repérés et suivis (soutien, remédiation)'] },
      { k: 'e_evaluation', nom: 'Évaluations et résultats', ref: 'ISO 21001 § 8.5.1, 9.1', items: ['Calendrier des évaluations communiqué aux parents', 'Bulletins vérifiés avant remise', 'Résultats analysés chaque trimestre (moyennes, taux de réussite par classe)', 'Résultats aux examens officiels suivis d’une année sur l’autre'] },
      { k: 'e_personnel', nom: 'Enseignants et personnel', ref: 'ISO 21001 § 7.1.2, 7.2', items: ['Dossier de chaque enseignant à jour (diplômes, contrat)', 'Formation continue des enseignants au moins une fois par an', 'Au moins une personne formée aux premiers secours', 'Réunions pédagogiques régulières avec compte rendu'] },
      { k: 'e_securite', nom: 'Sécurité des enfants', ref: 'ISO 21001 § 7.1.4, 8.5', items: ['Portail surveillé aux entrées et sorties', 'Liste des personnes autorisées à récupérer chaque enfant', 'Plan d’évacuation affiché et exercice fait chaque trimestre', 'Extincteurs vérifiés dans l’année', 'Cour et équipements de jeux sans danger', 'Règlement intérieur connu des élèves et des parents'] },
      { k: 'e_sante', nom: 'Hygiène, santé et cantine', ref: 'ISO 21001 § 7.1.4 ; Codex CXC 1-1969', items: ['Points de lavage des mains avec savon', 'Toilettes propres et en nombre suffisant', 'Eau de boisson potable', 'Trousse de secours complète et registre infirmerie', 'Fiche santé de chaque élève (allergies, contacts d’urgence)', 'Cantine : repas chauds, propreté, liste des allergies'] },
      { k: 'e_parents', nom: 'Parents et communication', ref: 'ISO 21001 § 7.4, 9.1.2', items: ['Réunions de parents chaque trimestre', 'Réclamations enregistrées et traitées', 'Enquête de satisfaction des parents chaque année', 'Données des élèves protégées (accès limité, pas de diffusion)'] },
      { k: 'e_amelioration', nom: 'Suivi et amélioration', ref: 'ISO 21001 § 9.2, 9.3, 10', items: ['Non-conformités enregistrées et actions suivies', 'Audit interne au moins une fois par an', 'Bilan annuel de la direction avec décisions écrites'] },
    ],
  },
  cosm: {
    nom: 'Cosmétiques et savons (savon, beurre de karité, crèmes)', produit: 'Savon au karité', court: 'Cosmétiques et savons',
    steps: [
      { e: 'Réception des matières', t: 'oprp', d: [['C', 'Soude caustique mal étiquetée'], ['B', 'Beurre de karité rance ou moisi']], m: 'Fiches de données de sécurité, étiquettes claires', p: { lim: 'Matière identifiée et étiquetée, fiche de sécurité disponible pour les produits chimiques', ref: R.cosm, surv: 'Contrôle à chaque livraison', corr: 'Refus ou mise en quarantaine', enr: 'Fiche réception' } },
      { e: 'Pesée', t: 'ccp', d: [['C', 'Excès de soude : brûlures de la peau']], m: 'Balance vérifiée, recette écrite, double contrôle', p: { lim: 'Pesée conforme à la recette à ± 1 %, contrôlée par une deuxième personne', ref: R.cosm, surv: 'Double pesée à chaque lot', corr: 'Reprendre la pesée, lot bloqué si doute', enr: 'Fiche de fabrication' } },
      { e: 'Mélange et saponification', t: 'prp', w: 1, d: [['C', 'Projections de soude (risque pour l’opérateur)']], m: 'Gants, lunettes, tablier ; soude versée dans l’eau, jamais l’inverse' },
      { e: 'Moulage et cure', t: 'ccp', d: [['C', 'Savon encore caustique']], m: 'Cure de 4 à 6 semaines dans un local aéré', p: { lim: 'pH du savon ≤ 10 en fin de cure', ref: `${R.cosm} ; ${R.bp}`, num: { max: 10, u: 'pH' }, surv: 'Bandelette pH sur chaque lot avant mise en vente', corr: 'Prolonger la cure, lot bloqué', enr: 'Fiche de cure' } },
      { e: 'Crèmes et produits avec eau', t: 'oprp', d: [['B', 'Bactéries et moisissures dans les produits contenant de l’eau']], m: 'Eau bouillie ou purifiée, conservateur autorisé, pots propres', p: { lim: 'Conservateur autorisé à la dose prévue ; aucun développement visible à 30 jours', ref: R.cosm, surv: 'Échantillon témoin observé à 30 jours', corr: 'Rappel du lot', enr: 'Fiche de fabrication' } },
      { e: 'Étiquetage et stockage', t: 'prp', d: [['A', 'Allergènes de parfum non déclarés']], m: 'Étiquette : nom, ingrédients, lot, date, fabricant, précautions' },
    ],
  },
};

/* Bonnes pratiques et exigences : base du diagnostic et de l'audit interne. */
const CH_ALIM = [
  { k: 'locaux', nom: 'Locaux et équipements', ref: 'ISO/TS 22002-1 § 4, 5, 8', items: [
    'Murs, sols et plafonds lisses, lavables et en bon état',
    'Marche en avant : la zone sale ne croise pas la zone propre',
    'Plans de travail et ustensiles en matériau alimentaire (inox, plastique alimentaire)',
    'Éclairage protégé et aération suffisante',
    'Toilettes séparées de la zone de production',
  ] },
  { k: 'eau', nom: 'Eau et énergie', ref: 'ISO/TS 22002-1 § 6 ; OMS, directives eau de boisson', items: [
    'Eau potable (réseau ou eau traitée) pour la production et le nettoyage',
    'Analyse microbiologique de l’eau au moins une fois par an',
    'Réservoirs d’eau couverts et nettoyés régulièrement',
  ] },
  { k: 'personnel', nom: 'Hygiène du personnel', ref: 'ISO/TS 22002-1 § 13 ; Codex CXC 1-1969 § 7', items: [
    'Lave-mains à commande non manuelle ou proche de la production, avec savon',
    'Tenue propre réservée : blouse, coiffe, chaussures',
    'Pas de bijoux, ongles courts, plaies protégées',
    'Visite médicale ou carnet de santé à jour pour chaque employé',
    'Règle d’exclusion des malades (diarrhée, fièvre, plaie infectée) affichée',
  ] },
  { k: 'nettoyage', nom: 'Nettoyage et désinfection', ref: 'ISO/TS 22002-1 § 11', items: [
    'Plan de nettoyage écrit et affiché',
    'Produits de nettoyage étiquetés et rangés hors de la production',
    'Nettoyage enregistré et vérifié',
  ] },
  { k: 'nuisibles', nom: 'Nuisibles et déchets', ref: 'ISO/TS 22002-1 § 7, 12', items: [
    'Ouvertures protégées : moustiquaires, bas de portes',
    'Pièges ou contrat de dératisation, avec plan des postes',
    'Poubelles fermées, vidées chaque jour, loin des denrées',
  ] },
  { k: 'matieres', nom: 'Achats et stockage', ref: 'ISO/TS 22002-1 § 9, 16', items: [
    'Liste des fournisseurs agréés tenue à jour',
    'Contrôle à réception enregistré (température, état, date limite)',
    'Stockage hors sol, à distance des murs, premier entré premier sorti',
    'Produits chimiques jamais stockés avec les denrées',
  ] },
  { k: 'maitrise', nom: 'Maîtrise de la production', ref: 'ISO 22000:2018 § 8.5, 8.7', items: [
    'Plan HACCP écrit, validé et connu de l’équipe',
    'Surveillance des CCP enregistrée à chaque lot',
    'Thermomètres vérifiés au moins une fois par an (glace fondante et eau bouillante)',
    'Séparation cru et cuit, matériel distinct pour les allergènes',
  ] },
  { k: 'tracabilite', nom: 'Traçabilité et étiquetage', ref: 'ISO 22000:2018 § 8.3, 8.9.5 ; Codex CXS 1-1985', items: [
    'Chaque lot de produit fini est numéroté',
    'Lien tenu entre lots de matières premières et lots de produits finis',
    'Procédure de retrait et rappel testée au moins une fois par an',
    'Étiquette complète : nom, ingrédients, allergènes, lot, date limite, fabricant',
  ] },
  { k: 'systeme', nom: 'Système et réglementation', ref: 'ISO 22000:2018 § 5.2, 7.2, 9.2, 9.3', items: [
    'Politique qualité et sécurité des aliments signée',
    'Personnel formé à l’hygiène, formations enregistrées',
    'Non-conformités enregistrées et actions correctives suivies',
    'Audit interne réalisé au moins une fois par an',
    'Autorisation de mise sur le marché (FRA) obtenue ou dossier déposé',
  ] },
];
const itemsDe = (ch) => ch.flatMap((c) => c.items.map((t, i) => ({ id: `${c.k}${i}`, t, ch: c.k })));
export let CHAPITRES = CH_ALIM;
export let ITEMS = itemsDe(CH_ALIM);

/* Zones de nettoyage. */
export function zones(act, froid) {
  const z = [
    ['Plans de travail', 'Après chaque usage', 'Racler, laver au savon, rincer, désinfecter à l’eau javellisée, laisser sécher', 'Savon, eau de javel diluée'],
    ['Ustensiles et matériel', 'Après chaque usage', 'Laver, rincer, sécher à l’air sur égouttoir', 'Liquide vaisselle'],
    ['Sols', 'Chaque fin de journée', 'Balayer, laver, rincer', 'Détergent, eau de javel diluée'],
    ['Lave-mains et toilettes', 'Chaque jour', 'Laver et désinfecter, recharger savon et essuie-mains', 'Détergent désinfectant'],
    ['Poubelles', 'Chaque jour', 'Vider, laver, désinfecter', 'Eau de javel diluée'],
    ['Murs, portes, poignées', 'Chaque semaine', 'Laver, rincer, désinfecter les poignées', 'Détergent désinfectant'],
  ];
  if (froid) z.splice(2, 0, ['Réfrigérateur ou chambre froide', 'Chaque semaine', 'Vider, laver, rincer, désinfecter, contrôler les joints', 'Eau bicarbonatée puis eau javellisée']);
  const x = { jus: ['Cuves et tamis', 'Après chaque lot', 'Démonter, laver, ébouillanter', 'Eau chaude, savon'], cer: ['Couscoussiers et claies de séchage', 'Après chaque lot', 'Laver, sécher au soleil, couvrir', 'Savon'], poi: ['Four de fumage et claies', 'Chaque semaine', 'Gratter la suie, laver les claies', 'Brosse, eau chaude'], lait: ['Marmites, bidons et pots', 'Après chaque lot', 'Laver, rincer, ébouillanter, retourner pour sécher', 'Eau chaude, savon'], resto: ['Hotte et plaques de cuisson', 'Chaque semaine', 'Dégraisser, rincer', 'Dégraissant alimentaire'], boul: ['Pétrin, plaques et four', 'Chaque jour', 'Gratter, brosser, essuyer ; pétrin lavé et séché', 'Eau chaude, savon'], viande: ['Billot, couteaux et grill', 'Après chaque service', 'Gratter, laver, désinfecter, rincer', 'Eau chaude, eau javellisée'], eau: ['Cuves, filtres et ensacheuse', 'Chaque semaine', 'Vider, brosser, désinfecter, rincer à l’eau traitée', 'Désinfectant alimentaire'], huile: ['Presse, décanteurs et filtres', 'Après chaque lot', 'Dégraisser, laver, sécher', 'Eau chaude, savon'], ecole: ['Classes, cour et cantine', 'Chaque jour', 'Balayer, essuyer les tables, nettoyer les toilettes deux fois par jour, laver la cantine après le repas', 'Détergent, eau de javel diluée'], cosm: ['Marmites, moules et spatules', 'Après chaque lot', 'Laver, rincer, sécher ; matériel réservé', 'Eau chaude, savon'] }[act];
  if (x) z.push(x);
  return z;
}

/* Procédures générées. p = profil, a = activité, s = étapes du plan. */
const PR_ALIM = [
  { id: 'politique', ref: 'PQ-01', nom: 'Politique qualité et sécurité des aliments', norme: 'ISO 22000:2018 § 5.2',
    corps: (p, a) => ({
      intro: `${p.nom || 'L’entreprise'} fabrique et vend des produits de la famille « ${a.court.toLowerCase()} ». Notre engagement est simple : chaque produit qui sort de nos ateliers est sûr, conforme à son étiquette et fabriqué dans le respect de la réglementation.`,
      engagements: [
        'Respecter les exigences légales et réglementaires applicables aux denrées alimentaires au Sénégal et dans les pays où nos produits sont vendus.',
        'Appliquer la méthode HACCP et maintenir nos programmes prérequis (hygiène, nettoyage, eau, nuisibles).',
        'Former chaque membre du personnel aux règles d’hygiène avant sa prise de poste.',
        'Écouter nos clients et traiter chaque réclamation.',
        'Mesurer nos résultats et nous améliorer chaque année.',
      ],
      objectifs: ['100 % des lots surveillés aux points critiques', 'Zéro réclamation pour un danger sanitaire', 'Score de bonnes pratiques supérieur à 80 % à l’audit interne', 'Personnel 100 % formé à l’hygiène'],
    }) },
  { id: 'personnel', ref: 'PR-02', nom: 'Hygiène du personnel', norme: 'ISO/TS 22002-1 § 13 ; Codex CXC 1-1969',
    etapes: [
      'À l’arrivée : se changer, mettre la tenue propre (blouse, coiffe couvrant les cheveux, chaussures réservées).',
      'Retirer bagues, bracelets, montres et boucles d’oreilles. Ongles courts, sans vernis.',
      'Se laver les mains au savon pendant au moins 20 secondes : à l’entrée en production, après les toilettes, après avoir touché un produit cru, une poubelle, le téléphone ou l’argent.',
      'Protéger toute plaie par un pansement étanche coloré et un gant.',
      'Tout employé qui a de la diarrhée, des vomissements, de la fièvre ou une plaie infectée le signale au responsable et ne manipule pas les aliments.',
      'Interdiction de manger, fumer, cracher ou utiliser le téléphone en zone de production.',
      'Les visiteurs portent une tenue et respectent les mêmes règles.',
    ], enr: ['Registre du personnel (visites médicales, formations)'] },
  { id: 'nettoyage', ref: 'PR-03', nom: 'Nettoyage et désinfection', norme: 'ISO/TS 22002-1 § 11',
    etapes: [
      'Appliquer le plan de nettoyage : chaque zone a sa fréquence, sa méthode, son produit et son responsable.',
      'Méthode en 5 temps : racler et enlever les déchets, laver au détergent, rincer à l’eau potable, désinfecter, laisser sécher à l’air.',
      'Eau javellisée : diluer selon la notice du flacon, préparer chaque jour, ne jamais mélanger avec un autre produit.',
      'Ranger les produits de nettoyage dans un placard fermé, hors de la zone de production, dans leur emballage d’origine.',
      'Le responsable vérifie visuellement chaque soir et signe le registre de nettoyage.',
    ], enr: ['Plan de nettoyage', 'Registre de nettoyage'] },
  { id: 'eau', ref: 'PR-04', nom: 'Maîtrise de l’eau', norme: 'ISO/TS 22002-1 § 6.2 ; OMS, directives de qualité pour l’eau de boisson',
    etapes: [
      'Seule l’eau potable est utilisée pour les produits, le lavage des mains et le nettoyage du matériel.',
      'Eau de forage ou de puits : chloration avant usage ; viser un chlore libre résiduel d’au moins 0,2 mg/L au point d’utilisation.',
      'Faire analyser l’eau (E. coli absent dans 100 mL) au moins une fois par an par un laboratoire agréé.',
      'Nettoyer et désinfecter les réservoirs tous les 6 mois. Les garder fermés.',
    ], enr: ['Résultats d’analyse d’eau', 'Registre de nettoyage des réservoirs'] },
  { id: 'nuisibles', ref: 'PR-05', nom: 'Lutte contre les nuisibles', norme: 'ISO/TS 22002-1 § 12',
    etapes: [
      'Protéger les ouvertures : moustiquaires aux fenêtres, bas de portes, trous bouchés.',
      'Installer des postes d’appâts à l’extérieur et des pièges mécaniques à l’intérieur, jamais d’appât toxique près des denrées. Les numéroter sur un plan.',
      'Contrôler les postes chaque semaine ou faire intervenir un prestataire agréé.',
      'En cas de trace (crottes, emballage rongé, insectes) : isoler les produits touchés, nettoyer, ouvrir une non-conformité.',
      'Aucun insecticide n’est pulvérisé sur les denrées ni sur les surfaces en contact.',
    ], enr: ['Plan des postes de piégeage', 'Rapports de passage'] },
  { id: 'reception', ref: 'PR-06', nom: 'Réception et stockage', norme: 'ISO/TS 22002-1 § 9, 16',
    etapes: [
      'Acheter uniquement chez les fournisseurs de la liste des fournisseurs agréés.',
      'À chaque livraison : vérifier l’état des emballages, la date limite, l’odeur, l’aspect et la température des produits frais.',
      'Noter chaque réception dans le registre de traçabilité avec le numéro de lot du fournisseur.',
      'Refuser ou isoler tout produit non conforme et ouvrir une non-conformité.',
      'Stocker hors sol, à 10 cm des murs, en premier entré premier sorti. Produits frais au froid sans attendre.',
    ], enr: ['Registre de réception', 'Liste des fournisseurs agréés'] },
  { id: 'tracabilite', ref: 'PR-07', nom: 'Traçabilité, retrait et rappel', norme: 'ISO 22000:2018 § 8.3, 8.9.5',
    etapes: [
      'Chaque lot de produit fini reçoit un numéro (exemple : année, mois, jour, numéro de fournée).',
      'Pour chaque production, noter les lots de matières premières utilisés et les clients livrés.',
      'En cas de danger sur un lot : le responsable qualité bloque le lot, identifie les clients grâce au registre et les prévient dans la journée.',
      'Informer les autorités compétentes si un produit dangereux a été mis sur le marché.',
      'Tester la procédure une fois par an par une simulation de rappel ; viser 100 % des produits retrouvés en moins de 4 heures.',
    ], enr: ['Registre de traçabilité', 'Rapport de simulation de rappel'] },
  { id: 'nc', ref: 'PR-08', nom: 'Non-conformités et actions correctives', norme: 'ISO 22000:2018 § 8.9 ; ISO 9001:2015 § 10.2',
    etapes: [
      'Toute personne qui constate un écart (limite dépassée, réclamation, contrôle raté) le signale au responsable.',
      'Le responsable isole le produit concerné et décide de son devenir : retraitement, déclassement ou destruction.',
      'Il recherche la cause avec la méthode des 5 Pourquoi.',
      'Il définit une action corrective, un responsable et une échéance.',
      'À l’échéance, il vérifie que l’action a été efficace avant de clôturer.',
    ], enr: ['Registre des non-conformités'] },
  { id: 'allergenes', ref: 'PR-09', nom: 'Allergènes et étiquetage', norme: 'Codex CXS 1-1985 (étiquetage des denrées préemballées)',
    etapes: [
      'Tenir la liste des allergènes présents dans l’atelier (arachide, lait, gluten, œuf, poisson, crustacés, soja, sésame, fruits à coque).',
      'Fabriquer les produits sans allergène en premier, puis nettoyer le matériel avant le produit suivant.',
      'Chaque étiquette porte : nom du produit, liste des ingrédients, allergènes mis en évidence, poids net, numéro de lot, date limite, nom et adresse du fabricant, conditions de conservation.',
      'Vérifier l’étiquette au premier produit de chaque lot.',
    ], enr: ['Fiche de vérification des étiquettes'] },
  { id: 'formation', ref: 'PR-10', nom: 'Formation du personnel', norme: 'ISO 22000:2018 § 7.2',
    etapes: [
      'Chaque nouvel employé reçoit une formation à l’hygiène avant de manipuler les aliments.',
      'Chaque année, un rappel de formation est fait à toute l’équipe (hygiène, HACCP, nouvelles règles).',
      'Les personnes qui surveillent les CCP sont formées à la mesure et aux actions en cas d’écart.',
      'Chaque formation est enregistrée : date, sujet, formateur, participants.',
    ], enr: ['Registre du personnel', 'Feuilles de présence'] },
  { id: 'mesure', ref: 'PR-11', nom: 'Vérification des thermomètres', norme: 'ISO 22000:2018 § 8.7',
    etapes: [
      'Chaque thermomètre porte un numéro.',
      'Au moins une fois par an, et après une chute : le plonger dans de la glace fondante (doit indiquer 0 °C ± 1 °C), puis dans l’eau bouillante (100 °C ± 1 °C au niveau de la mer).',
      'Un thermomètre hors tolérance est retiré et remplacé.',
      'Si un thermomètre était faux, revoir les lots mesurés depuis la dernière vérification.',
    ], enr: ['Fiche de vérification des thermomètres'] },
  { id: 'audit', ref: 'PR-12', nom: 'Audit interne et revue de direction', norme: 'ISO 22000:2018 § 9.2, 9.3',
    etapes: [
      'Un audit interne de bonnes pratiques est réalisé au moins une fois par an avec la grille QualiBox PME.',
      'Chaque écart devient une non-conformité avec une action corrective.',
      'Une fois par an, la direction fait le point : résultats d’audit, non-conformités, réclamations, indicateurs, formations, besoins en moyens.',
      'Les décisions sont écrites et suivies.',
    ], enr: ['Rapports d’audit', 'Compte rendu de revue de direction'] },
];

/* ---------- École : procédures ---------- */
const PR_ECOLE = [
  { id: 'politique', ref: 'PQ-01', nom: 'Politique qualité de l’école', norme: 'ISO 21001:2018 § 5.2',
    corps: (p) => ({
      intro: `${p.nom || 'L’école'} accueille chaque enfant dans un cadre sûr, propre et bienveillant, et l’accompagne pour qu’il réussisse ses apprentissages. Notre démarche qualité met l’élève et sa famille au centre de toutes nos décisions.`,
      engagements: ['Appliquer les programmes officiels et suivre la progression de chaque classe.', 'Assurer la sécurité des enfants à l’arrivée, pendant la journée et à la sortie.', 'Garder des locaux, des toilettes et une cantine propres et sains.', 'Informer les parents régulièrement et répondre à chaque réclamation.', 'Former nos enseignants chaque année.', 'Protéger les informations personnelles des élèves et des familles.'],
      objectifs: ['Taux de réussite aux examens officiels en progrès chaque année', 'Zéro incident de sécurité grave', 'Bulletins remis à la date prévue, sans erreur', 'Plus de 80 % de parents satisfaits à l’enquête annuelle'],
    }) },
  { id: 'sorties', ref: 'PR-02', nom: 'Arrivée et sortie des élèves', norme: 'ISO 21001 § 8.5',
    etapes: ['Le portail est ouvert et surveillé 30 minutes avant le début des cours et jusqu’à la sortie du dernier élève.', 'Chaque famille remplit à l’inscription la liste des personnes autorisées à récupérer l’enfant, avec leur téléphone.', 'Les enfants du préscolaire et du CI-CP ne sont remis qu’à une personne de cette liste. En cas de doute, on appelle les parents.', 'Un enfant non récupéré reste sous la garde d’un adulte de l’école ; la direction appelle la famille.', 'Tout incident est noté dans le registre des sorties.'], enr: ['Liste des personnes autorisées', 'Registre des sorties'] },
  { id: 'inscriptions', ref: 'PR-03', nom: 'Inscriptions et dossier de l’élève', norme: 'ISO 21001 § 8.2, 8.5',
    etapes: ['Remettre aux parents la liste des pièces : extrait de naissance, carnet de vaccination, photos, fiche de renseignements.', 'Faire remplir la fiche santé : allergies, traitements, maladies, deux contacts d’urgence.', 'Vérifier le dossier complet avant la rentrée ; relancer les familles pour les pièces manquantes.', 'Ranger les dossiers sous clé ; seules la direction et le secrétariat y ont accès.'], enr: ['Dossiers des élèves', 'Fiches santé'] },
  { id: 'evaluations', ref: 'PR-04', nom: 'Évaluations et bulletins', norme: 'ISO 21001 § 8.5.1',
    etapes: ['Le calendrier des évaluations est fixé en début d’année et communiqué aux parents.', 'Chaque enseignant saisit les notes de sa classe dans le logiciel de l’école.', 'Une deuxième personne vérifie chaque bulletin (notes, moyennes, rang, appréciation) avant l’édition.', 'Les bulletins sont remis à la date annoncée ; toute erreur signalée est corrigée sous 48 heures.', 'Chaque trimestre, la direction analyse les résultats par classe et décide des actions de soutien.'], enr: ['Fiche de vérification des bulletins', 'Analyse des résultats'] },
  { id: 'securite', ref: 'PR-05', nom: 'Sécurité et évacuation', norme: 'ISO 21001 § 7.1.4',
    etapes: ['Le plan d’évacuation est affiché dans chaque classe avec le point de rassemblement.', 'Un exercice d’évacuation est fait chaque trimestre ; il est chronométré et les élèves sont comptés au point de rassemblement.', 'Les extincteurs sont vérifiés chaque année ; leur date est notée sur l’étiquette.', 'La cour et les jeux sont contrôlés chaque semaine ; tout danger est signalé et retiré.', 'En cas d’accident : protéger, alerter les secours et les parents, noter l’incident.'], enr: ['Fiche d’exercice d’évacuation', 'Registre des incidents'] },
  { id: 'hygiene', ref: 'PR-06', nom: 'Hygiène des locaux et cantine', norme: 'ISO 21001 § 7.1.4 ; Codex CXC 1-1969',
    etapes: ['Les classes sont balayées chaque jour, les toilettes nettoyées deux fois par jour.', 'Du savon et de l’eau sont disponibles à chaque point de lavage des mains ; les élèves se lavent les mains avant de manger et après les toilettes.', 'L’eau de boisson est potable ; les récipients sont nettoyés chaque jour.', 'À la cantine, les plats sont servis chauds (au moins 63 °C) et la liste des enfants allergiques est affichée.', 'Les vendeuses de la cour sont autorisées par l’école et respectent des règles d’hygiène.'], enr: ['Plan de nettoyage', 'Fiche cantine'] },
  { id: 'sante', ref: 'PR-07', nom: 'Santé et infirmerie', norme: 'ISO 21001 § 8.5',
    etapes: ['Une trousse de secours complète est disponible ; son contenu est vérifié chaque mois.', 'Au moins une personne de l’école est formée aux premiers secours.', 'Aucun médicament n’est donné sans autorisation écrite des parents.', 'Chaque passage à l’infirmerie est noté et les parents sont prévenus.', 'En cas de maladie contagieuse, la direction informe les familles concernées.'], enr: ['Registre infirmerie', 'Autorisations de soins'] },
  { id: 'sorties-scolaires', ref: 'PR-08', nom: 'Sorties et activités', norme: 'ISO 21001 § 8.5',
    etapes: ['Chaque sortie est validée par la direction : programme, lieu, transport, encadrement.', 'Une autorisation parentale signée est exigée pour chaque élève.', 'Encadrement : au moins 1 adulte pour 10 élèves, 1 pour 8 en préscolaire.', 'Les élèves sont comptés au départ, à chaque étape et au retour.', 'La trousse de secours et la liste des contacts d’urgence accompagnent le groupe.'], enr: ['Fiche de sortie', 'Autorisations parentales'] },
  { id: 'reclamations', ref: 'PR-09', nom: 'Écoute des parents et réclamations', norme: 'ISO 21001 § 9.1.2 ; ISO 10002',
    etapes: ['Toute réclamation (orale, écrite, WhatsApp) est notée dans le registre des réclamations.', 'La direction répond à la famille sous 7 jours.', 'Si la réclamation révèle un écart, une non-conformité est ouverte avec une action corrective.', 'Une enquête de satisfaction est faite auprès des parents chaque année ; les résultats sont présentés en réunion.'], enr: ['Registre des réclamations', 'Résultats de l’enquête de satisfaction'] },
  { id: 'nc', ref: 'PR-10', nom: 'Non-conformités et actions correctives', norme: 'ISO 21001 § 10.2',
    etapes: ['Toute personne qui constate un écart le signale à la direction.', 'La direction prend une mesure immédiate pour protéger les élèves.', 'Elle recherche la cause avec la méthode des 5 Pourquoi.', 'Elle définit une action, un responsable et une échéance.', 'À l’échéance, elle vérifie que l’action a été efficace avant de clôturer.'], enr: ['Registre des non-conformités'] },
  { id: 'formation', ref: 'PR-11', nom: 'Formation des enseignants et du personnel', norme: 'ISO 21001 § 7.2',
    etapes: ['Chaque nouvel enseignant est accueilli et accompagné par un collègue expérimenté.', 'Un plan de formation est fait chaque année : pédagogie, évaluation, gestion de classe, premiers secours.', 'Chaque formation est enregistrée : date, sujet, formateur, participants.', 'La direction vérifie l’effet de la formation lors des visites de classe.'], enr: ['Registre du personnel', 'Plan de formation'] },
  { id: 'audit', ref: 'PR-12', nom: 'Audit interne et bilan annuel', norme: 'ISO 21001 § 9.2, 9.3',
    etapes: ['Un audit interne est fait au moins une fois par an avec la grille QualiBox École.', 'Chaque écart devient une non-conformité avec une action.', 'En fin d’année, la direction fait le bilan : résultats scolaires, sécurité, satisfaction des parents, réclamations, formations, besoins.', 'Les décisions sont écrites et suivies l’année suivante.'], enr: ['Rapports d’audit', 'Compte rendu du bilan annuel'] },
];

/* Libellés qui changent selon le secteur. */
export let LIB = {};
const LIB_ALIM = { plan: 'Plan HACCP', planCourt: 'Plan HACCP', points: 'points critiques', etapes: 'étapes analysées', formation: 'Formation hygiène', politique: 'Politique qualité et sécurité des aliments', entreprise: 'Entreprise', diag: 'exigences tirées de l’ISO/TS 22002-1, de l’ISO 22000 et du Codex', analyse: 'Analyse des dangers', dangers: 'Dangers', methode: 'Méthode : Codex CXC 1-1969, chapitre 2 (HACCP) ; ISO 22000:2018 § 8.5.', dossier: 'Dossier qualité et sécurité des aliments' };
const LIB_ECOLE = { plan: 'Maîtrise des risques', planCourt: 'Plan de maîtrise des risques', points: 'points critiques', etapes: 'processus analysés', formation: 'Formation (pédagogie, premiers secours)', politique: 'Politique qualité de l’école', entreprise: 'École', diag: 'exigences tirées de l’ISO 21001 (organismes d’éducation)', analyse: 'Analyse des risques', dangers: 'Risques', methode: 'Méthode : ISO 21001:2018, approche par les risques (§ 6.1) et maîtrise des processus (§ 8).', dossier: 'Dossier qualité de l’école' };
export function choisirSecteur(act) {
  const e = ACTIVITES[act]?.ecole;
  CHAPITRES = e ? ACTIVITES[act].chapitres : CH_ALIM;
  ITEMS = itemsDe(CHAPITRES);
  PROCEDURES = e ? PR_ECOLE : PR_ALIM;
  LIB = e ? LIB_ECOLE : LIB_ALIM;
}
export let PROCEDURES = PR_ALIM;
LIB = LIB_ALIM;
