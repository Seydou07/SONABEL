/**
 * Fenêtres modales : fenêtre générique et boîte de confirmation.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/cn';
import { Button } from './Button';
import { Field, Textarea } from './Form';

const LARGEURS = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
};

/**
 * Fenêtre modale.
 * - fermeture par la touche Échap ou le bouton de fermeture ;
 * - un clic à l'extérieur ne ferme pas la fenêtre (évite la perte d'une saisie) ;
 * - le défilement de la page est bloqué tant qu'elle est ouverte.
 *
 * @param {object} props
 * @param {boolean} props.ouvert
 * @param {() => void} props.onFermer
 * @param {string} props.titre
 * @param {string} [props.sousTitre]
 * @param {'sm'|'md'|'lg'|'xl'} [props.taille]
 * @param {React.ReactNode} [props.pied]   Boutons d'action
 * @param {(e) => void} [props.onSubmit]  Si fourni, le contenu est un formulaire
 */
export function Modal({ ouvert, onFermer, titre, sousTitre, taille = 'md', pied, onSubmit, children }) {
  const panneau = useRef(null);
  // Référence stable : l'effet ci-dessous ne doit s'exécuter qu'à l'ouverture,
  // et non à chaque nouveau rendu du parent (sinon le curseur quitterait le champ en cours).
  const fermer = useRef(onFermer);
  fermer.current = onFermer;

  useEffect(() => {
    if (!ouvert) return undefined;
    const surTouche = (event) => {
      if (event.key === 'Escape') fermer.current();
    };
    const debordement = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', surTouche);

    // Place le curseur dans le premier champ de saisie.
    const minuterie = setTimeout(() => {
      const premier = panneau.current && panneau.current.querySelector('input:not([type=hidden]):not([disabled]), select, textarea');
      if (premier) premier.focus();
    }, 50);

    return () => {
      document.body.style.overflow = debordement;
      document.removeEventListener('keydown', surTouche);
      clearTimeout(minuterie);
    };
  }, [ouvert]);

  if (!ouvert) return null;

  const Conteneur = onSubmit ? 'form' : 'div';
  const proprietes = onSubmit
    ? {
        onSubmit: (e) => {
          e.preventDefault();
          onSubmit(e);
        },
        noValidate: true,
      }
    : {};

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center sm:py-8">
      <div
        ref={panneau}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titre-modale"
        className={cn('relative flex max-h-full w-full flex-col rounded-lg bg-white shadow-overlay', LARGEURS[taille])}
      >
        <Conteneur className="flex max-h-[calc(100vh-4rem)] flex-col" {...proprietes}>
          <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
            <div className="min-w-0">
              <h2 id="titre-modale" className="text-base font-semibold text-slate-900">
                {titre}
              </h2>
              {sousTitre && <p className="mt-0.5 text-sm text-slate-500">{sousTitre}</p>}
            </div>
            <button
              type="button"
              onClick={onFermer}
              className="-mr-1 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Fermer"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
          {pied && (
            <footer className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 sm:flex-row sm:justify-end">
              {pied}
            </footer>
          )}
        </Conteneur>
      </div>
    </div>,
    document.body
  );
}

/**
 * Boîte de confirmation d'une action.
 *
 * @param {object} props
 * @param {string} props.titre
 * @param {React.ReactNode} props.message
 * @param {string} [props.libelleConfirmer]
 * @param {boolean} [props.danger]         Action destructive (bouton rouge)
 * @param {string} [props.libelleMotif]    Si renseigné, un motif est demandé et obligatoire
 * @param {(motif?: string) => Promise<void>} props.onConfirmer
 */
export function ConfirmDialog({
  ouvert,
  onFermer,
  titre,
  message,
  libelleConfirmer = 'Confirmer',
  danger = false,
  libelleMotif,
  onConfirmer,
}) {
  const [chargement, setChargement] = useState(false);
  const [motif, setMotif] = useState('');

  useEffect(() => {
    if (ouvert) setMotif('');
  }, [ouvert]);

  const confirmer = async () => {
    setChargement(true);
    try {
      await onConfirmer(motif.trim());
    } finally {
      setChargement(false);
    }
  };

  return (
    <Modal
      ouvert={ouvert}
      onFermer={chargement ? () => {} : onFermer}
      titre={titre}
      taille="sm"
      onSubmit={confirmer}
      pied={
        <>
          <Button onClick={onFermer} disabled={chargement}>
            Annuler
          </Button>
          <Button
            type="submit"
            variante={danger ? 'danger' : 'primaire'}
            chargement={chargement}
            disabled={Boolean(libelleMotif) && !motif.trim()}
          >
            {libelleConfirmer}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        {danger && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-danger-50">
            <AlertTriangle className="h-5 w-5 text-danger-500" />
          </div>
        )}
        <div className="flex-1 space-y-4 text-sm text-slate-600">
          <div>{message}</div>
          {libelleMotif && (
            <Field label={libelleMotif} requis>
              {(id) => <Textarea id={id} value={motif} onChange={(e) => setMotif(e.target.value)} rows={3} />}
            </Field>
          )}
        </div>
      </div>
    </Modal>
  );
}
