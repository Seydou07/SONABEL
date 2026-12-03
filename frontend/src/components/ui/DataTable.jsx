/**
 * Tableau de données avec tri, état de chargement, liste vide et pagination.
 */
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { cn } from '../../lib/cn';
import { nombre } from '../../lib/format';
import { TAILLES_PAGE } from '../../lib/constantes';

/**
 * @typedef {object} Colonne
 * @property {string} cle                  Identifiant de la colonne
 * @property {string} titre                En-tête affiché
 * @property {(ligne) => React.ReactNode} [rendu] Contenu de la cellule (par défaut ligne[cle])
 * @property {string} [tri]                Nom du champ de tri côté API (colonne triable)
 * @property {string} [className]          Classes appliquées aux cellules
 * @property {boolean} [droite]            Alignement à droite (montants, actions)
 */

/**
 * @param {object} props
 * @param {Colonne[]} props.colonnes
 * @param {object[]} props.lignes
 * @param {boolean} [props.chargement]
 * @param {(ligne) => void} [props.onLigne]   Action au clic sur une ligne
 * @param {{sort?: string, order?: string}} [props.tri]
 * @param {(champ: string) => void} [props.onTrier]
 * @param {string} [props.messageVide]
 * @param {(ligne) => string} [props.classeLigne]
 * @param {boolean} [props.sansCadre] Sans bordure (tableau placé dans une carte)
 */
export function DataTable({
  colonnes,
  lignes,
  chargement = false,
  onLigne,
  tri = {},
  onTrier,
  messageVide = 'Aucun élément à afficher.',
  classeLigne,
  pied,
  sansCadre = false,
}) {
  return (
    <div className={cn('overflow-hidden bg-white', !sansCadre && 'rounded-lg border border-slate-200 shadow-card')}>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              {colonnes.map((colonne) => {
                const actif = colonne.tri && tri.sort === colonne.tri;
                const Fleche = tri.order === 'asc' ? ArrowUp : ArrowDown;
                return (
                  <th
                    key={colonne.cle}
                    scope="col"
                    className={cn(
                      'whitespace-nowrap px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500',
                      colonne.droite && 'text-right',
                      colonne.className
                    )}
                  >
                    {colonne.tri && onTrier ? (
                      <button
                        type="button"
                        onClick={() => onTrier(colonne.tri)}
                        className={cn('inline-flex items-center gap-1 uppercase hover:text-slate-800', actif && 'text-slate-800')}
                      >
                        {colonne.titre}
                        {actif && <Fleche className="h-3 w-3" />}
                      </button>
                    ) : (
                      colonne.titre
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className={cn('divide-y divide-slate-100', chargement && lignes.length > 0 && 'opacity-60')}>
            {chargement && lignes.length === 0 &&
              Array.from({ length: 6 }).map((_, index) => (
                <tr key={`chargement-${index}`}>
                  {colonnes.map((colonne) => (
                    <td key={colonne.cle} className="px-4 py-3">
                      <div className="h-3.5 w-3/4 animate-pulse rounded bg-slate-100" />
                    </td>
                  ))}
                </tr>
              ))}

            {!chargement && lignes.length === 0 && (
              <tr>
                <td colSpan={colonnes.length} className="px-4 py-14 text-center">
                  <Inbox className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm text-slate-500">{messageVide}</p>
                </td>
              </tr>
            )}

            {lignes.map((ligne, index) => (
              <tr
                key={ligne.id ?? index}
                onClick={onLigne ? () => onLigne(ligne) : undefined}
                className={cn(
                  'transition-colors',
                  onLigne && 'cursor-pointer hover:bg-brand-50/50',
                  classeLigne && classeLigne(ligne)
                )}
              >
                {colonnes.map((colonne) => (
                  <td
                    key={colonne.cle}
                    className={cn('px-4 py-2.5 align-middle text-slate-700', colonne.droite && 'text-right', colonne.className)}
                  >
                    {colonne.rendu ? colonne.rendu(ligne) : ligne[colonne.cle] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pied}
    </div>
  );
}

/** Empêche le clic d'une cellule d'action de déclencher l'ouverture de la ligne. */
export function CelluleActions({ children }) {
  return (
    <div className="flex items-center justify-end gap-0.5" onClick={(e) => e.stopPropagation()}>
      {children}
    </div>
  );
}

/**
 * Barre de pagination (à placer dans la propriété `pied` du tableau).
 */
export function Pagination({ page, pages, total, parPage, onPage, onParPage }) {
  const debut = total === 0 ? 0 : (page - 1) * parPage + 1;
  const fin = Math.min(page * parPage, total);
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-2.5 text-xs text-slate-600 sm:flex-row">
      <span>
        {total === 0 ? 'Aucun résultat' : `${nombre(debut)} à ${nombre(fin)} sur ${nombre(total)}`}
      </span>
      <div className="flex items-center gap-3">
        {onParPage && (
          <label className="flex items-center gap-2">
            Lignes par page
            <select
              value={parPage}
              onChange={(e) => onParPage(Number(e.target.value))}
              className="h-7 rounded border border-slate-300 bg-white px-1.5 text-xs focus:border-brand-500 focus:outline-none"
            >
              {TAILLES_PAGE.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPage(page - 1)}
            disabled={page <= 1}
            className="rounded p-1 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-transparent"
            aria-label="Page précédente"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[4.5rem] text-center">
            Page {page} / {pages}
          </span>
          <button
            type="button"
            onClick={() => onPage(page + 1)}
            disabled={page >= pages}
            className="rounded p-1 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-transparent"
            aria-label="Page suivante"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
