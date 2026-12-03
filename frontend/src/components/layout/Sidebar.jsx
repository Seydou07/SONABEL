/**
 * Menu latéral aux couleurs institutionnelles.
 */
import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import logo from '../../assets/logo-sonabel.png';
import { cn } from '../../lib/cn';
import { useAuth } from '../../context/AuthContext';
import { NAVIGATION } from './navigation';

/** Filet aux couleurs du logo (rouge, vert, jaune). */
export function FiletInstitutionnel({ className }) {
  return (
    <div className={cn('flex h-1 w-full', className)} aria-hidden="true">
      <span className="flex-1 bg-danger-500" />
      <span className="flex-1 bg-brand-500" />
      <span className="w-1/6 bg-accent-400" />
    </div>
  );
}

export function Sidebar({ ouvert, onFermer }) {
  const { peut } = useAuth();

  return (
    <>
      {ouvert && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={onFermer} aria-hidden="true" />}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-900 text-white transition-transform duration-200 print:hidden',
          'lg:translate-x-0',
          ouvert ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <FiletInstitutionnel />
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-4">
          <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded bg-white p-0.5">
            <img src={logo} alt="SONABEL" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-sm font-bold tracking-wide">SONABEL</p>
            <p className="truncate text-2xs text-white/60">Gestion du parc matériel</p>
          </div>
          <button
            type="button"
            onClick={onFermer}
            className="ml-auto rounded p-1 text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Fermer le menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Menu principal">
          {NAVIGATION.filter((section) => !section.droit || peut(section.droit)).map((section, index) => (
            <div key={section.titre || index} className={cn(index > 0 && 'mt-5')}>
              {section.titre && (
                <p className="mb-1.5 px-3 text-2xs font-semibold uppercase tracking-wider text-white/45">{section.titre}</p>
              )}
              <ul className="space-y-0.5">
                {section.liens.map((lien) => (
                  <li key={lien.chemin}>
                    <NavLink
                      to={lien.chemin}
                      end={lien.exact}
                      onClick={onFermer}
                      className={({ isActive }) =>
                        cn(
                          'relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                          isActive
                            ? 'bg-white/10 font-medium text-white before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded before:bg-accent-400'
                            : 'text-white/75 hover:bg-white/5 hover:text-white'
                        )
                      }
                    >
                      <lien.icone className="h-4 w-4 shrink-0" />
                      {lien.libelle}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 px-4 py-3 text-2xs text-white/40">
          Société Nationale d'Électricité du Burkina
        </div>
      </aside>
    </>
  );
}
