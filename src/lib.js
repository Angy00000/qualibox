// Outils communs : stockage sur l'appareil, entreprise, PDF, partage.

export const WHATSAPP = '221710538917';
export const SITE = 'qualibox-sn.vercel.app';

const lire = (cle, defaut) => {
  try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch { return defaut; }
};
const ecrire = (cle, valeur) => {
  try { localStorage.setItem(cle, JSON.stringify(valeur)); return true; } catch { return false; }
};

export const ENTREPRISE_VIDE = { nom: '', service: '', redacteur: '', logo: '' };
export const lireEntreprise = () => ({ ...ENTREPRISE_VIDE, ...lire('qb:entreprise', {}) });
export const ecrireEntreprise = (e) => ecrire('qb:entreprise', e);

export const lireBrouillon = (id, defaut) => lire(`qb:outil:${id}`, defaut);
export const ecrireBrouillon = (id, data) => ecrire(`qb:outil:${id}`, data);

export const aujourdhui = () => new Date().toISOString().slice(0, 10);
export const dateFr = (iso) => {
  if (!iso) return '';
  const [a, m, j] = iso.split('-');
  return a && m && j ? `${j}/${m}/${a}` : iso;
};

/** Réduit une image (logo) pour la garder sur l'appareil sans dépasser la place disponible. */
export function reduireImage(fichier, max = 360) {
  return new Promise((resolve, reject) => {
    const lecteur = new FileReader();
    lecteur.onerror = reject;
    lecteur.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const r = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/png'));
      };
      img.src = lecteur.result;
    };
    lecteur.readAsDataURL(fichier);
  });
}

/** Transforme le document A4 affiché en PDF (une ou plusieurs pages). */
/** Bandeau QualiBox en bas de chaque page du PDF (fait partie de la page, ne peut pas être retiré à l'écran). */
let logoPied = null;
async function bandeauQualiBox(pdf, largeur, hauteurPage, pied) {
  if (logoPied === null) {
    logoPied = await fetch('/q-entete.png').then((r) => (r.ok ? r.blob() : null)).then((b) => b && new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); })).catch(() => '') || '';
  }
  const n = pdf.getNumberOfPages();
  const y0 = hauteurPage - pied + 2;
  for (let i = 1; i <= n; i++) {
    pdf.setPage(i);
    pdf.setFillColor(11, 27, 51); pdf.rect(0, y0, largeur, hauteurPage - y0, 'F');
    pdf.setFillColor(22, 163, 74); pdf.rect(0, y0, largeur, 0.8, 'F');
    let x = 8;
    if (logoPied) { try { pdf.addImage(logoPied, 'PNG', x, y0 + 2.2, 5, 5); x += 6.5; } catch { /* logo facultatif */ } }
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(8.5); pdf.setTextColor(255, 255, 255);
    pdf.text('Réalisé avec QualiBox', x, y0 + 5.9);
    pdf.setFont('helvetica', 'normal'); pdf.setTextColor(190, 205, 225);
    pdf.text(`outils qualité gratuits · ${SITE} · accompagnement : Angy Qualité +221 71 053 89 17`, x + 33, y0 + 5.9);
    pdf.setTextColor(255, 255, 255);
    pdf.text(`${i} / ${n}`, largeur - 8, y0 + 5.9, { align: 'right' });
  }
}

export async function creerPdf(element) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
  await document.fonts?.ready;
  const echelle = 2;
  // Endroits où l'on peut couper une page : entre deux lignes de tableau ou deux blocs.
  const haut = element.getBoundingClientRect().top;
  const coupures = [...element.querySelectorAll('tr, h2, .evite-coupure, .maillon, .doc-encadre, .doc-meta')]
    .filter((el) => !el.parentElement?.closest('.evite-coupure')) // on ne coupe jamais à l'intérieur d'un bloc insécable
    .filter((el) => !(el.tagName === 'TR' && el.parentElement?.tagName === 'TBODY' && !el.previousElementSibling)) // ni entre l'en-tête d'un tableau et sa première ligne
    .map((el) => ({ y: Math.round((el.getBoundingClientRect().top - haut) * echelle), titre: el.tagName === 'H2' }))
    .filter((c) => c.y > 0);
  const titres = coupures.filter((c) => c.titre).map((c) => c.y);
  // Un titre de section ne reste jamais seul en bas de page : on ne coupe pas juste après lui.
  const coupuresOk = coupures.filter((c) => c.titre || !titres.some((t) => c.y > t && c.y - t < 90 * echelle)).map((c) => c.y).sort((a, b) => a - b);
  const canvas = await html2canvas(element, { scale: echelle, backgroundColor: '#ffffff', useCORS: true, logging: false });
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const largeur = 210, hauteurPage = 297;
  const pxParMm = canvas.width / largeur;
  const PIED = 11; // mm réservés en bas de chaque page pour le bandeau QualiBox
  const hauteurPagePx = Math.floor((hauteurPage - PIED) * pxParMm);
  const marge = Math.round(14 * pxParMm); // marge en haut des pages suivantes
  let y = 0, page = 0;
  while (y < canvas.height - 4) {
    const dispo = page === 0 ? hauteurPagePx : hauteurPagePx - marge;
    const reste = canvas.height - y;
    // Tolérance : si ce qui reste dépasse la page de 6 % au plus, on le réduit légèrement pour tout garder sur la page.
    let h = reste <= dispo * 1.06 ? reste : dispo;
    if (h < reste) {
      const coupe = coupuresOk.filter((c) => c > y + dispo * 0.5 && c <= y + dispo).pop();
      if (coupe) h = coupe - y;
    }
    const morceau = document.createElement('canvas');
    morceau.width = canvas.width; morceau.height = h;
    const ctx = morceau.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, morceau.width, h);
    ctx.drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
    if (page > 0) pdf.addPage();
    const reduction = Math.min(1, dispo / h); // 1 sauf pour un dernier morceau un peu trop haut
    const l = largeur * reduction;
    pdf.addImage(morceau.toDataURL('image/jpeg', 0.92), 'JPEG', (largeur - l) / 2, page === 0 ? 0 : marge / pxParMm, l, (h / pxParMm) * reduction);
    y += h; page += 1;
  }
  await bandeauQualiBox(pdf, largeur, hauteurPage, PIED);
  return pdf.output('blob');
}

export const nomFichier = (outil, data) => {
  const sujet = (data?.titre || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  return `QualiBox-${outil}${sujet ? '-' + sujet : ''}.pdf`;
};

export function telecharger(blob, nom) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Partage le PDF (téléphone : WhatsApp, e-mail…) ; sinon télécharge et ouvre WhatsApp avec un message. */
export async function partager(blob, nom, texte) {
  const fichier = new File([blob], nom, { type: 'application/pdf' });
  if (navigator.canShare?.({ files: [fichier] })) {
    try { await navigator.share({ files: [fichier], title: nom, text: texte }); return 'partage'; }
    catch (e) { if (e?.name === 'AbortError') return 'annule'; }
  }
  telecharger(blob, nom);
  window.open(`https://wa.me/?text=${encodeURIComponent(texte)}`, '_blank', 'noopener');
  return 'whatsapp';
}

export const lienDiagnostic = (outil) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Bonjour Angy Qualité, j'utilise QualiBox${outil ? ` (outil : ${outil})` : ''} et je souhaite un diagnostic qualité gratuit pour mon entreprise.`)}`;
export const lienExpert = (sujet) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Bonjour Angy Company, j'utilise QualiBox et j'aimerais l'aide d'un expert qualité${sujet ? ` (${sujet})` : ''}.`)}`;

/** Demande de diagnostic : message WhatsApp structuré vers Angy Qualité. */
export const messageDemande = (d) => [
  'Bonjour Angy Qualité, je souhaite un diagnostic qualité gratuit.',
  '',
  `Nom : ${d.nom}`,
  `Entreprise : ${d.entreprise}`,
  d.secteur && `Secteur : ${d.secteur}`,
  d.ville && `Ville : ${d.ville}`,
  d.effectif && `Effectif : ${d.effectif}`,
  d.besoins?.length && `Besoin : ${d.besoins.join(', ')}`,
  d.telephone && `Téléphone : ${d.telephone}`,
  d.message && `Message : ${d.message}`,
  d.outil && `(depuis QualiBox, outil : ${d.outil})`,
].filter(Boolean).join('\n');
export const lienDemande = (d) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(messageDemande(d))}`;
