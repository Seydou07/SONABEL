/**
 * Affichage des entrées du journal : détail des champs modifiés et frise
 * chronologique.
 */
import { useReferentiels } from '../../context/ReferentielsContext';
import { LIBELLES_CHAMPS, STATUTS_MATERIEL } from '../../lib/constantes';
import { date, dateHeure, montant } from '../../lib/format';
import { ActionJournal, Vide } from '../../components/ui';

/** Champs dont la valeur est un identifiant à traduire en libellé. */
const REFERENCES = {
  type_id: ['types', 'nom'],
  marque_id: ['marques', 'nom'],
  etat_id: ['etats', 'libelle'],
  localisation_id: ['localisations', 'nom'],
  unite_id: ['unites', 'nom'],
  projet_id: ['projets', 'nom'],
  fonction_id: ['fonctions', 'nom'],
};

function valeurLisible(champ, valeur, referentiels) {
  if (valeur === null || valeur === undefined || valeur === '' || valeur === '—') return '—';
  if (REFERENCES[champ]) {
    const [liste, libelle] = REFERENCES[champ];
    const element = (referentiels[liste] || []).find((e) => String(e.id) === String(valeur));
    return element ? element[libelle] : `n°${valeur}`;
  }
  if (champ === 'statut' && STATUTS_MATERIEL[valeur]) return STATUTS_MATERIEL[valeur].libelle;
  if (champ === 'valeur' || champ === 'budget') return montant(valeur);
  if (champ === 'actif') return valeur === 'true' || valeur === true || valeur === '1' ? 'Oui' : 'Non';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(valeur))) return date(valeur);
  return String(valeur);
}

/** Tableau « champ : ancienne valeur -> nouvelle valeur ». */
export function DetailModifications({ details }) {
  const referentiels = useReferentiels();
  if (!details || typeof details !== 'object') return null;
  const lignes = Object.entries(details).filter(([, v]) => v && typeof v === 'object' && 'ancien' in v);
  if (lignes.length === 0) return null;

  return (
    <table className="mt-2 w-full text-xs">
      <tbody className="divide-y divide-slate-100">
        {lignes.map(([champ, { ancien, nouveau }]) => (
          <tr key={champ}>
            <td className="py-1 pr-3 font-medium text-slate-600">{LIBELLES_CHAMPS[champ] || champ}</td>
            <td className="py-1 pr-2 text-slate-500 line-through decoration-slate-300">{valeurLisible(champ, ancien, referentiels)}</td>
            <td className="py-1 text-slate-800">{valeurLisible(champ, nouveau, referentiels)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Frise chronologique des opérations. */
export function FriseJournal({ entrees }) {
  if (!entrees || entrees.length === 0) {
    return <Vide titre="Aucune opération enregistrée" />;
  }
  return (
    <ol className="relative space-y-5 border-l border-slate-200 pl-5">
      {entrees.map((entree) => (
        <li key={entree.id} className="relative">
          <span className="absolute -left-[1.6rem] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-500 ring-1 ring-slate-200" />
          <div className="flex flex-wrap items-center gap-2">
            <ActionJournal valeur={entree.action} />
            <span className="text-xs text-slate-500">
              {dateHeure(entree.date_mouvement)} par {entree.created_by || 'système'}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-700">{entree.commentaire}</p>
          <DetailModifications details={entree.details} />
        </li>
      ))}
    </ol>
  );
}
