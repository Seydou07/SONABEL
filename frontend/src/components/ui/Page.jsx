/**
 * Structure des pages : en-tête, fil d'Ariane et barre de filtres.
 */
import { Link } from 'react-router-dom';
import { ChevronRight, Search, X } from 'lucide-react';
import { cn } from '../../lib/cn';

/**
 * En-tête de page.
 * @param {{libelle: string, lien?: string}[]} [props.chemin] Fil d'Ariane
 */
export function PageHeader({ titre, description, chemin, actions, meta }) {
  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {chemin && chemin.length > 0 && (
          <nav className="mb-1.5 flex items-center gap-1 text-xs text-slate-500" aria-label="Fil d'Ariane">
            {chemin.map((element, index) => (
              <span key={element.libelle} className="flex items-center gap-1">
                {index > 0 && <ChevronRight className="h-3 w-3" />}
                {element.lien ? (
                  <Link to={element.lien} className="hover:text-brand-700 hover:underline">
                    {element.libelle}
                  </Link>
                ) : (
                  <span>{element.libelle}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="text-xl font-semibold text-slate-900">{titre}</h1>
          {meta}
        </div>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Champ de recherche des barres de filtres. */
export function SearchInput({ value, onChange, placeholder = 'Rechercher...', className }) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="block h-9 w-full rounded-md border border-slate-300 bg-white pl-9 pr-8 text-sm text-slate-800 shadow-card placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
          aria-label="Effacer la recherche"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/**
 * Barre de filtres au-dessus d'un tableau.
 * @param {boolean} [props.filtresActifs] Affiche le bouton de réinitialisation
 */
export function FilterBar({ children, filtresActifs = false, onReinitialiser }) {
  return (
    <div className="mb-3 flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
      {children}
      {filtresActifs && onReinitialiser && (
        <button
          type="button"
          onClick={onReinitialiser}
          className="inline-flex h-9 items-center gap-1 px-2 text-sm text-slate-500 hover:text-slate-800"
        >
          <X className="h-4 w-4" /> Réinitialiser
        </button>
      )}
    </div>
  );
}

/** Liste déroulante compacte utilisée dans les barres de filtres. */
export function FilterSelect({ value, onChange, options, tous, className }) {
  return (
    <select
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        'h-9 rounded-md border border-slate-300 bg-white pl-3 pr-8 text-sm text-slate-700 shadow-card focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20',
        value && 'border-brand-500 bg-brand-50/40 text-brand-900',
        className
      )}
    >
      <option value="">{tous}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
