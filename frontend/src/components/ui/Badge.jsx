/**
 * Badges de statut.
 */
import { cn } from '../../lib/cn';
import {
  STATUTS_MATERIEL,
  STATUTS_AFFECTATION,
  STATUTS_PROJET,
  ACTIONS_JOURNAL,
  TON,
} from '../../lib/constantes';

const TONS = {
  [TON.NEUTRE]: 'bg-slate-100 text-slate-700 ring-slate-300/60',
  [TON.SUCCES]: 'bg-brand-50 text-brand-800 ring-brand-300/60',
  [TON.INFO]: 'bg-sky-50 text-sky-800 ring-sky-300/60',
  [TON.ALERTE]: 'bg-amber-50 text-amber-800 ring-amber-300/70',
  [TON.DANGER]: 'bg-danger-50 text-danger-700 ring-danger-100',
};

const PASTILLES = {
  [TON.NEUTRE]: 'bg-slate-400',
  [TON.SUCCES]: 'bg-brand-500',
  [TON.INFO]: 'bg-sky-500',
  [TON.ALERTE]: 'bg-amber-500',
  [TON.DANGER]: 'bg-danger-500',
};

export function Badge({ ton = TON.NEUTRE, pastille = false, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        TONS[ton],
        className
      )}
    >
      {pastille && <span className={cn('h-1.5 w-1.5 rounded-full', PASTILLES[ton])} />}
      {children}
    </span>
  );
}

/** Badge construit à partir d'un dictionnaire { code: { libelle, ton } }. */
function badgeDepuis(dictionnaire) {
  return function BadgeStatut({ valeur }) {
    const entree = dictionnaire[valeur];
    if (!entree) return <Badge>{valeur || '—'}</Badge>;
    return (
      <Badge ton={entree.ton} pastille>
        {entree.libelle}
      </Badge>
    );
  };
}

export const StatutMateriel = badgeDepuis(STATUTS_MATERIEL);
export const StatutAffectation = badgeDepuis(STATUTS_AFFECTATION);
export const StatutProjet = badgeDepuis(STATUTS_PROJET);
export const ActionJournal = badgeDepuis(ACTIONS_JOURNAL);

/** Pastille colorée de l'état physique (couleur définie dans le référentiel). */
export function EtatPhysique({ etat }) {
  if (!etat) return <span className="text-slate-400">—</span>;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-slate-700">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: etat.couleur || '#94A3B8' }} />
      {etat.libelle}
    </span>
  );
}
