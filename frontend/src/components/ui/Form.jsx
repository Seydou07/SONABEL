/**
 * Éléments de formulaire : champ libellé, saisie, liste, zone de texte,
 * case à cocher et pièce jointe.
 */
import { forwardRef, useId, useRef } from 'react';
import { Paperclip, X } from 'lucide-react';
import { cn } from '../../lib/cn';
import { taille } from '../../lib/format';

const BASE_SAISIE =
  'block w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 shadow-card ' +
  'placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 ' +
  'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500';

/**
 * Conteneur d'un champ : libellé, mention obligatoire, aide et erreur.
 * L'identifiant est transmis à l'enfant via la fonction `children(id)`
 * ou par la propriété `htmlFor`.
 */
export function Field({ label, requis = false, aide, erreur, className, children }) {
  const id = useId();
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-slate-700">
          {label}
          {requis && <span className="ml-0.5 text-danger-500">*</span>}
        </label>
      )}
      {typeof children === 'function' ? children(id) : children}
      {erreur ? (
        <p className="text-xs text-danger-600">{erreur}</p>
      ) : (
        aide && <p className="text-xs text-slate-500">{aide}</p>
      )}
    </div>
  );
}

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn(BASE_SAISIE, 'h-9', className)} {...props} />;
});

export const Textarea = forwardRef(function Textarea({ className, rows = 3, ...props }, ref) {
  return <textarea ref={ref} rows={rows} className={cn(BASE_SAISIE, 'py-2', className)} {...props} />;
});

/**
 * Liste déroulante.
 * @param {{value: string|number, label: string}[]} props.options
 * @param {string} [props.vide] Libellé de l'option vide (ex : « Toutes les unités »)
 */
export const Select = forwardRef(function Select({ options = [], vide, className, ...props }, ref) {
  return (
    <select ref={ref} className={cn(BASE_SAISIE, 'h-9 pr-8', className)} {...props}>
      {vide !== undefined && <option value="">{vide}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
});

export function Checkbox({ label, description, className, ...props }) {
  const id = useId();
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-start gap-2.5', className)}>
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500/30"
        {...props}
      />
      <span className="text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        {description && <span className="block text-xs text-slate-500">{description}</span>}
      </span>
    </label>
  );
}

/**
 * Sélection d'une pièce jointe.
 * @param {File|null} props.fichier       Fichier sélectionné
 * @param {(f: File|null) => void} props.onChange
 * @param {string} [props.existant]       Nom du document déjà enregistré
 */
export function FileInput({ id, fichier, onChange, existant, accept = '.pdf,.jpg,.jpeg,.png,.doc,.docx' }) {
  const ref = useRef(null);
  return (
    <div>
      <input
        id={id}
        ref={ref}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => onChange(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
      />
      {fichier ? (
        <div className="flex items-center gap-3 rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm">
          <Paperclip className="h-4 w-4 shrink-0 text-slate-500" />
          <span className="min-w-0 flex-1 truncate text-slate-700">{fichier.name}</span>
          <span className="text-xs text-slate-500">{taille(fichier.size)}</span>
          <button
            type="button"
            className="text-slate-400 hover:text-danger-600"
            aria-label="Retirer le fichier"
            onClick={() => {
              onChange(null);
              if (ref.current) ref.current.value = '';
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => ref.current && ref.current.click()}
          className="flex w-full items-center gap-3 rounded-md border border-dashed border-slate-300 px-3 py-2.5 text-left text-sm text-slate-600 hover:border-brand-500 hover:bg-brand-50/40"
        >
          <Paperclip className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="flex-1">
            {existant ? `Document actuel : ${existant}. Cliquer pour le remplacer.` : 'Joindre un document (PDF, image, Word, 10 Mo maximum)'}
          </span>
        </button>
      )}
    </div>
  );
}

/** Grille de formulaire responsive (une colonne sur mobile, deux au-delà). */
export function FormGrid({ className, children }) {
  return <div className={cn('grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2', className)}>{children}</div>;
}

/** Titre de section à l'intérieur d'un formulaire. */
export function FormSection({ titre, children }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-3 w-full border-b border-slate-200 pb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {titre}
      </legend>
      {children}
    </fieldset>
  );
}
