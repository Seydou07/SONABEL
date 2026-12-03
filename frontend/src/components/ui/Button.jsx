/**
 * Boutons de l'application.
 */
import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn';

const VARIANTES = {
  primaire: 'bg-brand-600 text-white hover:bg-brand-700 border-brand-700 shadow-card',
  secondaire: 'bg-white text-slate-700 hover:bg-slate-50 border-slate-300 shadow-card',
  discret: 'bg-transparent text-slate-600 hover:bg-slate-100 border-transparent',
  danger: 'bg-danger-500 text-white hover:bg-danger-600 border-danger-600 shadow-card',
  'danger-discret': 'bg-white text-danger-600 hover:bg-danger-50 border-slate-300 shadow-card',
};

const TAILLES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-4 text-sm gap-2',
};

/**
 * @param {object} props
 * @param {'primaire'|'secondaire'|'discret'|'danger'|'danger-discret'} [props.variante]
 * @param {'sm'|'md'} [props.taille]
 * @param {import('lucide-react').LucideIcon} [props.icone]
 * @param {boolean} [props.chargement] Affiche un indicateur et désactive le bouton
 */
export const Button = forwardRef(function Button(
  { variante = 'secondaire', taille = 'md', icone: Icone, chargement = false, className, children, disabled, type = 'button', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || chargement}
      className={cn(
        'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-md border font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-1',
        'disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTES[variante],
        TAILLES[taille],
        className
      )}
      {...props}
    >
      {chargement ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        Icone && <Icone className={taille === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      )}
      {children}
    </button>
  );
});

/**
 * Bouton icône (actions de ligne). Le libellé est obligatoire pour
 * l'accessibilité et s'affiche en info-bulle.
 */
export function IconButton({ icone: Icone, libelle, ton = 'neutre', className, ...props }) {
  const tons = {
    neutre: 'text-slate-500 hover:text-slate-800 hover:bg-slate-100',
    danger: 'text-slate-500 hover:text-danger-600 hover:bg-danger-50',
    brand: 'text-brand-700 hover:text-brand-800 hover:bg-brand-50',
  };
  return (
    <button
      type="button"
      title={libelle}
      aria-label={libelle}
      className={cn(
        'inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40',
        tons[ton],
        className
      )}
      {...props}
    >
      <Icone className="h-4 w-4" />
    </button>
  );
}
