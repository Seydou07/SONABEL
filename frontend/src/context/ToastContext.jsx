/**
 * Notifications brèves (confirmation d'une opération, erreur).
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { cn } from '../lib/cn';

const ToastContext = createContext(null);

/** Durée d'affichage en millisecondes. */
const DUREE = { succes: 3500, erreur: 6000 };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const compteur = useRef(0);

  const fermer = useCallback((id) => setToasts((liste) => liste.filter((t) => t.id !== id)), []);

  const afficher = useCallback(
    (type, message) => {
      compteur.current += 1;
      const id = compteur.current;
      setToasts((liste) => [...liste.slice(-3), { id, type, message }]);
      setTimeout(() => fermer(id), DUREE[type]);
    },
    [fermer]
  );

  const api = useMemo(
    () => ({
      succes: (message) => afficher('succes', message),
      erreur: (message) => afficher('erreur', message),
    }),
    [afficher]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
        {toasts.map((toast) => {
          const Icone = toast.type === 'succes' ? CheckCircle2 : AlertCircle;
          return (
            <div
              key={toast.id}
              role={toast.type === 'erreur' ? 'alert' : 'status'}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-md border bg-white px-4 py-3 text-sm shadow-overlay',
                toast.type === 'succes' ? 'border-l-4 border-brand-500' : 'border-l-4 border-danger-500'
              )}
            >
              <Icone
                className={cn('mt-0.5 h-4 w-4 shrink-0', toast.type === 'succes' ? 'text-brand-600' : 'text-danger-500')}
              />
              <p className="flex-1 text-slate-700">{toast.message}</p>
              <button
                type="button"
                onClick={() => fermer(toast.id)}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Fermer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
