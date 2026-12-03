/**
 * Retours visuels : chargement, message d'erreur, état vide, bandeau.
 */
import { AlertCircle, AlertTriangle, Info, Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn';
import { Button } from './Button';

export function Chargement({ message = 'Chargement...', className }) {
  return (
    <div className={cn('flex items-center justify-center gap-2 py-16 text-sm text-slate-500', className)}>
      <Loader2 className="h-4 w-4 animate-spin" />
      {message}
    </div>
  );
}

export function Erreur({ message, onReessayer }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-danger-100 bg-danger-50 px-6 py-10 text-center">
      <AlertCircle className="h-6 w-6 text-danger-500" />
      <p className="text-sm text-danger-700">{message}</p>
      {onReessayer && (
        <Button taille="sm" onClick={onReessayer}>
          Réessayer
        </Button>
      )}
    </div>
  );
}

export function Vide({ icone: Icone = Info, titre, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <Icone className="h-7 w-7 text-slate-300" />
      {titre && <p className="mt-3 text-sm font-medium text-slate-700">{titre}</p>}
      {message && <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

const BANDEAUX = {
  info: { classe: 'border-sky-200 bg-sky-50 text-sky-800', icone: Info },
  alerte: { classe: 'border-amber-200 bg-amber-50 text-amber-800', icone: AlertTriangle },
  danger: { classe: 'border-danger-100 bg-danger-50 text-danger-700', icone: AlertCircle },
};

/** Bandeau d'information dans une page ou un formulaire. */
export function Bandeau({ ton = 'info', children, className }) {
  const { classe, icone: Icone } = BANDEAUX[ton];
  return (
    <div className={cn('flex gap-2.5 rounded-md border px-3.5 py-2.5 text-sm', classe, className)}>
      <Icone className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
