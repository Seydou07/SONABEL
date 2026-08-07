// components/form/FormFields.jsx — primitives de formulaire partagées
import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { cn } from '../../utils/cn';

// Intitulés de champs : noirs, taille lisible, pas de majuscules agressives
export const labelClass = "text-sm font-semibold text-slate-900 dark:text-white mb-2 block";

// Champs : rectangle noir visible, fond blanc net, texte lisible, placeholder gris naturel
export const inputClass = (hasError) => cn(
  "w-full h-12 px-4 bg-white dark:bg-slate-950 border-2 rounded-xl text-sm font-medium text-slate-900 dark:text-white outline-none transition-colors placeholder:text-slate-400",
  hasError ? "border-rose-500 dark:border-rose-500" : "border-slate-900 dark:border-slate-600 focus:border-fleet"
);

// Select natif / champ recherche — même style que les champs
export const selectClass = "w-full h-12 px-4 bg-white dark:bg-slate-950 border-2 border-slate-900 dark:border-slate-600 rounded-xl text-sm font-medium text-slate-900 dark:text-white outline-none transition-colors focus:border-fleet cursor-pointer placeholder:text-slate-400";

// Textarea : fond blanc (vide), rectangle noir visible, texte lisible
export const textareaClass = "w-full p-4 bg-white dark:bg-slate-950 border-2 border-slate-900 dark:border-slate-600 rounded-xl text-sm font-medium text-slate-900 dark:text-white outline-none transition-colors resize-none focus:border-fleet placeholder:text-slate-400";

export const SectionTitle = ({ children }) => (
  <h3 className="text-sm font-bold text-fleet flex items-center gap-2">
    <div className="w-1.5 h-1.5 bg-fleet rounded-full" />
    {children}
  </h3>
);

// Carte bordée identique au modal agent
export const Card = ({ children, className }) => (
  <div className={cn("rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5", className)}>
    {children}
  </div>
);

// ════════════════════ Fiche détail (style AgentDetailModal) ════════════════════
export const Row = ({ label, value, mono }) => (
  <div className="flex items-center justify-between gap-6 py-3.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0">{label}</span>
    <span className={cn("text-sm font-bold text-slate-900 dark:text-white text-right break-words", mono && "font-mono text-fleet")}>
      {value || '—'}
    </span>
  </div>
);

export const DetailCard = ({ title, right, children, className }) => (
  <div className={cn("rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden", className)}>
    <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
      <h4 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-white">{title}</h4>
      {right}
    </div>
    {children}
  </div>
);

export const FermerButton = ({ onClick, children = 'FERMER' }) => (
  <button
    onClick={onClick}
    className="h-11 rounded-xl px-10 font-bold text-slate-500 border border-slate-200 text-xs uppercase tracking-widest hover:bg-slate-50 transition-all"
  >
    {children}
  </button>
);

// Liste déroulante avec recherche (look select natif ProjetModal + champ filtrable)
export const SearchableSelect = ({ label, value, onChange, options, placeholder, getLabel, renderOption, error, onClear }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const handle = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  const labelOf = (o) => getLabel
    ? getLabel(o)
    : (o.sigle ? `${o.sigle} — ${o.nom}` : (o.nom || o.libelle || ''));

  const filtered = (options || []).filter(o =>
    String(labelOf(o) || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div ref={ref} className="relative">
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setSearchTerm(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className={cn(selectClass, "pr-9")}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {value && onClear && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClear();
                setSearchTerm('');
              }}
              className="p-1 text-slate-300 hover:text-rose-500 transition-colors"
            >
              <X size={14} />
            </button>
          )}
          <ChevronDown size={16} className={cn("text-slate-400 transition-transform duration-200", isOpen && "rotate-180")} />
        </div>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 min-w-[320px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-[100001] overflow-hidden overflow-y-auto max-h-60 no-scrollbar">
          <div className="p-1">
            {filtered.length > 0 ? (
              filtered.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    onChange(o.id);
                    setIsOpen(false);
                    setSearchTerm('');
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-fleet hover:text-white transition-all rounded-xl group flex flex-col justify-center gap-1"
                >
                  {renderOption ? (
                    renderOption(o)
                  ) : (
                    <span className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-white">
                      {labelOf(o)}
                    </span>
                  )}
                </button>
              ))
            ) : (
              <div className="px-4 py-6 text-sm text-slate-400 text-center italic">
                Aucune correspondance
              </div>
            )}
          </div>
        </div>
      )}

      {error && <p className="text-rose-500 text-xs mt-2">{error}</p>}
    </div>
  );
};
