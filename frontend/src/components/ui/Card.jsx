/**
 * Conteneurs d'information : carte, liste de propriétés, indicateur chiffré.
 */
import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn';

/**
 * Carte avec titre et actions facultatifs.
 * @param {boolean} [props.flush] Contenu sans marge interne (tableau pleine largeur)
 */
export function Card({ titre, description, actions, flush = false, className, children }) {
  return (
    <section className={cn('rounded-lg border border-slate-200 bg-white shadow-card', className)}>
      {(titre || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
          <div className="min-w-0">
            {titre && <h2 className="text-sm font-semibold text-slate-900">{titre}</h2>}
            {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn(!flush && 'p-5')}>{children}</div>
    </section>
  );
}

/**
 * Liste de propriétés « libellé : valeur ».
 * @param {{libelle: string, valeur: React.ReactNode, large?: boolean}[]} props.elements
 */
export function DescriptionList({ elements, colonnes = 2 }) {
  return (
    <dl className={cn('grid grid-cols-1 gap-x-6 gap-y-4', colonnes === 2 && 'sm:grid-cols-2', colonnes === 3 && 'sm:grid-cols-3')}>
      {elements.map((element) => (
        <div key={element.libelle} className={cn('min-w-0', element.large && 'sm:col-span-full')}>
          <dt className="text-xs font-medium text-slate-500">{element.libelle}</dt>
          <dd className="mt-0.5 break-words text-sm text-slate-800">
            {element.valeur === null || element.valeur === undefined || element.valeur === '' ? (
              <span className="text-slate-400">—</span>
            ) : (
              element.valeur
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const TONS_INDICATEUR = {
  brand: 'border-l-brand-500',
  info: 'border-l-sky-500',
  alerte: 'border-l-amber-500',
  danger: 'border-l-danger-500',
  neutre: 'border-l-slate-400',
};

/**
 * Indicateur chiffré du tableau de bord.
 * @param {string} [props.lien] Page ouverte au clic
 */
export function StatCard({ libelle, valeur, detail, ton = 'brand', icone: Icone, lien }) {
  const contenu = (
    <div
      className={cn(
        'flex h-full items-start justify-between gap-3 rounded-lg border border-l-4 border-slate-200 bg-white p-4 shadow-card',
        TONS_INDICATEUR[ton],
        lien && 'transition-colors hover:bg-slate-50'
      )}
    >
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{libelle}</p>
        <p className="mt-1.5 text-2xl font-semibold tabular-nums text-slate-900">{valeur}</p>
        {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
      </div>
      {Icone && <Icone className="h-5 w-5 shrink-0 text-slate-400" />}
    </div>
  );
  return lien ? (
    <Link to={lien} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40">
      {contenu}
    </Link>
  ) : (
    contenu
  );
}
