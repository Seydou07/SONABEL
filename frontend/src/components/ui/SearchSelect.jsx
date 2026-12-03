/**
 * Sélecteur avec recherche côté serveur (agents, matériels...).
 *
 * Adapté aux listes volumineuses : seuls les résultats correspondant à la
 * saisie sont chargés, ce qui limite la consommation de bande passante.
 */
import { useEffect, useRef, useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import { cn } from '../../lib/cn';

/** Délai avant l'envoi de la recherche. */
const DELAI = 300;

/**
 * @param {object} props
 * @param {(q: string) => Promise<object[]>} props.rechercher  Fonction de recherche
 * @param {(option) => string} props.libelle                    Texte principal d'une option
 * @param {(option) => string} [props.detail]                   Texte secondaire d'une option
 * @param {object|null} [props.valeur]          Option sélectionnée (mode simple)
 * @param {object[]} [props.valeurs]            Options sélectionnées (mode multiple)
 * @param {boolean} [props.multiple]
 * @param {(valeur) => void} props.onChange     Option ou liste d'options
 */
export function SearchSelect({
  id,
  rechercher,
  libelle,
  detail,
  valeur = null,
  valeurs = [],
  multiple = false,
  onChange,
  placeholder = 'Rechercher...',
  disabled = false,
}) {
  const [saisie, setSaisie] = useState('');
  const [options, setOptions] = useState([]);
  const [ouvert, setOuvert] = useState(false);
  const [chargement, setChargement] = useState(false);
  const conteneur = useRef(null);
  const fonctionRecherche = useRef(rechercher);
  fonctionRecherche.current = rechercher;

  // Fermeture au clic à l'extérieur.
  useEffect(() => {
    const surClic = (event) => {
      if (conteneur.current && !conteneur.current.contains(event.target)) setOuvert(false);
    };
    document.addEventListener('mousedown', surClic);
    return () => document.removeEventListener('mousedown', surClic);
  }, []);

  // Recherche différée.
  useEffect(() => {
    if (!ouvert) return undefined;
    let annule = false;
    setChargement(true);
    const minuterie = setTimeout(async () => {
      try {
        const resultats = await fonctionRecherche.current(saisie.trim());
        if (!annule) setOptions(resultats);
      } catch {
        if (!annule) setOptions([]);
      } finally {
        if (!annule) setChargement(false);
      }
    }, DELAI);
    return () => {
      annule = true;
      clearTimeout(minuterie);
    };
  }, [saisie, ouvert]);

  const selectionnes = multiple ? valeurs : [];
  const dejaChoisi = (option) => selectionnes.some((v) => v.id === option.id);

  const choisir = (option) => {
    if (multiple) {
      if (!dejaChoisi(option)) onChange([...valeurs, option]);
      setSaisie('');
    } else {
      onChange(option);
      setSaisie('');
      setOuvert(false);
    }
  };

  // Mode simple avec une valeur choisie : affichage de la sélection.
  if (!multiple && valeur) {
    return (
      <div className="flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-slate-50 px-3 text-sm shadow-card">
        <span className="min-w-0 flex-1 truncate text-slate-800">
          {libelle(valeur)}
          {detail && <span className="ml-2 text-xs text-slate-500">{detail(valeur)}</span>}
        </span>
        {!disabled && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-slate-400 hover:text-slate-700"
            aria-label="Effacer la sélection"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div ref={conteneur} className="relative">
      {multiple && valeurs.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1.5">
          {valeurs.map((v) => (
            <li
              key={v.id}
              className="inline-flex max-w-full items-center gap-1.5 rounded border border-brand-200 bg-brand-50 py-0.5 pl-2 pr-1 text-xs text-brand-900"
            >
              <span className="truncate">{libelle(v)}</span>
              <button
                type="button"
                onClick={() => onChange(valeurs.filter((x) => x.id !== v.id))}
                className="rounded p-0.5 text-brand-700 hover:bg-brand-100"
                aria-label={`Retirer ${libelle(v)}`}
              >
                <X className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id={id}
          type="text"
          value={saisie}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete="off"
          onFocus={() => setOuvert(true)}
          onChange={(e) => {
            setSaisie(e.target.value);
            setOuvert(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOuvert(false);
            if (e.key === 'Enter') e.preventDefault();
          }}
          className="block h-9 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 shadow-card placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      {ouvert && (
        <div className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-md border border-slate-200 bg-white py-1 shadow-overlay">
          {chargement && (
            <div className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Recherche...
            </div>
          )}
          {!chargement && options.length === 0 && (
            <div className="px-3 py-2 text-sm text-slate-500">Aucun résultat.</div>
          )}
          {!chargement &&
            options.map((option) => (
              <button
                key={option.id}
                type="button"
                disabled={dejaChoisi(option)}
                onClick={() => choisir(option)}
                className={cn(
                  'block w-full px-3 py-2 text-left text-sm hover:bg-brand-50',
                  dejaChoisi(option) && 'cursor-default opacity-50 hover:bg-transparent'
                )}
              >
                <span className="block truncate text-slate-800">{libelle(option)}</span>
                {detail && <span className="block truncate text-xs text-slate-500">{detail(option)}</span>}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
