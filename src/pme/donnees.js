// QualiBox PME : base de connaissances (activités, dangers, limites de référence, bonnes pratiques, procédures).
// Chaque limite critique porte sa référence. L'entreprise peut l'adapter dans son plan HACCP.

export const TYPES = { B: 'Biologique', C: 'Chimique', P: 'Physique', A: 'Allergène' };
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
export const CHAPITRES = [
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
export const ITEMS = CHAPITRES.flatMap((c) => c.items.map((t, i) => ({ id: `${c.k}${i}`, t, ch: c.k })));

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
  const x = { jus: ['Cuves et tamis', 'Après chaque lot', 'Démonter, laver, ébouillanter', 'Eau chaude, savon'], cer: ['Couscoussiers et claies de séchage', 'Après chaque lot', 'Laver, sécher au soleil, couvrir', 'Savon'], poi: ['Four de fumage et claies', 'Chaque semaine', 'Gratter la suie, laver les claies', 'Brosse, eau chaude'], lait: ['Marmites, bidons et pots', 'Après chaque lot', 'Laver, rincer, ébouillanter, retourner pour sécher', 'Eau chaude, savon'], resto: ['Hotte et plaques de cuisson', 'Chaque semaine', 'Dégraisser, rincer', 'Dégraissant alimentaire'], boul: ['Pétrin, plaques et four', 'Chaque jour', 'Gratter, brosser, essuyer ; pétrin lavé et séché', 'Eau chaude, savon'], viande: ['Billot, couteaux et grill', 'Après chaque service', 'Gratter, laver, désinfecter, rincer', 'Eau chaude, eau javellisée'], eau: ['Cuves, filtres et ensacheuse', 'Chaque semaine', 'Vider, brosser, désinfecter, rincer à l’eau traitée', 'Désinfectant alimentaire'], huile: ['Presse, décanteurs et filtres', 'Après chaque lot', 'Dégraisser, laver, sécher', 'Eau chaude, savon'], cosm: ['Marmites, moules et spatules', 'Après chaque lot', 'Laver, rincer, sécher ; matériel réservé', 'Eau chaude, savon'] }[act];
  if (x) z.push(x);
  return z;
}

/* Procédures générées. p = profil, a = activité, s = étapes du plan. */
export const PROCEDURES = [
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
