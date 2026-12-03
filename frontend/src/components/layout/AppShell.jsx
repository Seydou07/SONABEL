/**
 * Gabarit des pages authentifiées : menu latéral, barre supérieure et contenu.
 */
import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppShell() {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const { pathname } = useLocation();

  // Retour en haut de page à chaque changement d'écran.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-slate-100/70">
      <Sidebar ouvert={menuOuvert} onFermer={() => setMenuOuvert(false)} />
      <div className="flex min-h-screen flex-col lg:pl-64 print:pl-0">
        <Topbar onMenu={() => setMenuOuvert(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 md:px-6 md:py-6 print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
