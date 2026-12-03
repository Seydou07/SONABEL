/**
 * Barre supérieure : recherche rapide d'un matériel et menu utilisateur.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Search, UserCog } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../lib/constantes';

/** Recherche globale : localise un matériel par n° d'inventaire, n° de série ou désignation. */
function RechercheMateriel() {
  const [saisie, setSaisie] = useState('');
  const navigate = useNavigate();

  const rechercher = (e) => {
    e.preventDefault();
    const terme = saisie.trim();
    if (!terme) return;
    navigate(`/materiels?q=${encodeURIComponent(terme)}`);
    setSaisie('');
  };

  return (
    <form onSubmit={rechercher} className="relative hidden w-full max-w-md md:block" role="search">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={saisie}
        onChange={(e) => setSaisie(e.target.value)}
        placeholder="Localiser un matériel : n° d'inventaire, n° de série..."
        className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        aria-label="Rechercher un matériel"
      />
    </form>
  );
}

function MenuUtilisateur() {
  const { user, deconnexion } = useAuth();
  const [ouvert, setOuvert] = useState(false);
  const conteneur = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const surClic = (event) => {
      if (conteneur.current && !conteneur.current.contains(event.target)) setOuvert(false);
    };
    document.addEventListener('mousedown', surClic);
    return () => document.removeEventListener('mousedown', surClic);
  }, []);

  if (!user) return null;
  const initiales = `${(user.prenom || '').charAt(0)}${(user.nom || user.username).charAt(0)}`.toUpperCase();

  return (
    <div ref={conteneur} className="relative">
      <button
        type="button"
        onClick={() => setOuvert((v) => !v)}
        className="flex items-center gap-2.5 rounded-md py-1 pl-1 pr-2 hover:bg-slate-100"
        aria-expanded={ouvert}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-xs font-semibold text-white">
          {initiales}
        </span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-sm font-medium text-slate-800">
            {user.prenom} {user.nom}
          </span>
          <span className="block text-2xs text-slate-500">
            {ROLES[user.role] ? ROLES[user.role].libelle : user.role}
            {user.unite ? ` - ${user.unite.sigle || user.unite.nom}` : ''}
          </span>
        </span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>

      {ouvert && (
        <div className="absolute right-0 z-30 mt-1 w-56 rounded-md border border-slate-200 bg-white py-1 shadow-overlay">
          <div className="border-b border-slate-100 px-3 py-2 text-xs text-slate-500">
            Connecté en tant que <span className="font-medium text-slate-700">{user.username}</span>
          </div>
          <Link
            to="/mon-compte"
            onClick={() => setOuvert(false)}
            className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            <UserCog className="h-4 w-4 text-slate-400" /> Mon compte
          </Link>
          <button
            type="button"
            onClick={() => {
              deconnexion();
              navigate('/connexion', { replace: true });
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-danger-600 hover:bg-danger-50"
          >
            <LogOut className="h-4 w-4" /> Se déconnecter
          </button>
        </div>
      )}
    </div>
  );
}

export function Topbar({ onMenu }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4 print:hidden md:px-6">
      <button
        type="button"
        onClick={onMenu}
        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
        aria-label="Ouvrir le menu"
      >
        <Menu className="h-5 w-5" />
      </button>
      <RechercheMateriel />
      <div className="ml-auto">
        <MenuUtilisateur />
      </div>
    </header>
  );
}
