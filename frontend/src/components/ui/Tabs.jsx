/**
 * Onglets (navigation entre sous-ensembles d'une même page).
 */
import { cn } from '../../lib/cn';

/**
 * @param {{valeur: string, libelle: string, compteur?: number}[]} props.onglets
 * @param {string} props.valeur
 * @param {(valeur: string) => void} props.onChange
 */
export function Tabs({ onglets, valeur, onChange, className }) {
  return (
    <div className={cn('border-b border-slate-200', className)}>
      <nav className="-mb-px flex gap-6 overflow-x-auto" aria-label="Onglets">
        {onglets.map((onglet) => {
          const actif = onglet.valeur === valeur;
          return (
            <button
              key={onglet.valeur}
              type="button"
              onClick={() => onChange(onglet.valeur)}
              aria-current={actif ? 'page' : undefined}
              className={cn(
                'flex items-center gap-2 whitespace-nowrap border-b-2 px-0.5 py-2.5 text-sm font-medium transition-colors',
                actif
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
              )}
            >
              {onglet.libelle}
              {onglet.compteur !== undefined && (
                <span
                  className={cn(
                    'rounded px-1.5 py-px text-2xs font-semibold tabular-nums',
                    actif ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-slate-600'
                  )}
                >
                  {onglet.compteur}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
