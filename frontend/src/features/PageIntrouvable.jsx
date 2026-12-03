import { Link } from 'react-router-dom';

export default function PageIntrouvable() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p className="text-sm font-semibold text-brand-700">Erreur 404</p>
      <h1 className="mt-2 text-xl font-semibold text-slate-900">Page introuvable</h1>
      <p className="mt-2 text-sm text-slate-500">L'adresse demandée n'existe pas ou n'est plus disponible.</p>
      <Link
        to="/"
        className="mt-6 inline-flex h-9 items-center rounded-md border border-brand-700 bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700"
      >
        Retour au tableau de bord
      </Link>
    </div>
  );
}
