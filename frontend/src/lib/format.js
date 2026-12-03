/**
 * Mise en forme des valeurs affichées (conventions françaises).
 */

const formatDate = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const formatDateHeure = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const formatNombre = new Intl.NumberFormat('fr-FR');

/** Valeur affichée lorsqu'une donnée est absente. */
export const VIDE = '—';

/** Convertit une date « AAAA-MM-JJ » sans décalage de fuseau horaire. */
function versDate(valeur) {
  if (!valeur) return null;
  if (typeof valeur === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valeur)) {
    const [a, m, j] = valeur.split('-').map(Number);
    return new Date(a, m - 1, j);
  }
  const date = new Date(valeur);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** 14/03/2026 */
export const date = (valeur) => {
  const d = versDate(valeur);
  return d ? formatDate.format(d) : VIDE;
};

/** 14/03/2026 09:30 */
export const dateHeure = (valeur) => {
  const d = versDate(valeur);
  return d ? formatDateHeure.format(d) : VIDE;
};

/** 1 250 000 */
export const nombre = (valeur) =>
  valeur === null || valeur === undefined || valeur === '' ? VIDE : formatNombre.format(Number(valeur));

/** 1 250 000 FCFA */
export const montant = (valeur) =>
  valeur === null || valeur === undefined || valeur === '' ? VIDE : `${formatNombre.format(Math.round(Number(valeur)))} FCFA`;

/** NOM Prénom */
export const nomAgent = (agent) => (agent ? `${agent.nom} ${agent.prenom || ''}`.trim() : VIDE);

/** Sigle d'une unité, ou son nom à défaut. */
export const sigleUnite = (unite) => (unite ? unite.sigle || unite.nom : VIDE);

/** Taille de fichier lisible. */
export const taille = (octets) => {
  if (!octets) return VIDE;
  if (octets < 1024) return `${octets} o`;
  if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} Ko`;
  return `${(octets / 1024 / 1024).toFixed(1)} Mo`;
};

/** Date du jour au format AAAA-MM-JJ (valeur des champs de type date). */
export const aujourdhui = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Indique si une date AAAA-MM-JJ est passée. */
export const estDepassee = (valeur) => Boolean(valeur) && valeur < aujourdhui();

/** Nombre de jours écoulés depuis une date. */
export const joursDepuis = (valeur) => {
  const d = versDate(valeur);
  if (!d) return null;
  return Math.floor((Date.now() - d.getTime()) / 86400000);
};
