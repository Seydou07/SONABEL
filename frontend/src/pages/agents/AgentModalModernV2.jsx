// pages/agents/AgentModalModernV2.jsx - Multi-projets
import React, { useState, useEffect, useRef } from 'react';
import { X, User, Phone, Mail, Check, ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';
import ModernModal from '../../components/ModernModal';

const labelClass = "text-sm font-semibold text-slate-900 dark:text-white mb-2 block";
const inputClass = (hasError) => cn(
  "w-full h-12 px-4 bg-white dark:bg-slate-950 border-2 rounded-xl text-sm font-medium text-slate-900 dark:text-white outline-none transition-colors placeholder:text-slate-400",
  hasError ? "border-rose-500 ring-rose-500/10" : "border-slate-900 dark:border-slate-600 focus:border-fleet"
);
// Style identique au select de ProjetModal (Unité, statut...) — champ recherche inclus
const selectClass = "w-full h-11 px-3.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-900 dark:text-white outline-none transition-all focus:border-fleet focus:ring-2 focus:ring-fleet/15 cursor-pointer placeholder:text-slate-400";

const SectionTitle = ({ children }) => (
  <h3 className="text-sm font-bold text-fleet flex items-center gap-2">
    <div className="w-1.5 h-1.5 bg-fleet rounded-full" />
    {children}
  </h3>
);

// Liste déroulante avec recherche (look select natif ProjetModal + champ filtrable)
const SearchableSelect = ({ label, value, onChange, options, placeholder }) => {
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

  const filtered = (options || []).filter(o =>
    String(o.nom || o.sigle || '').toLowerCase().includes(searchTerm.toLowerCase())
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
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <ChevronDown size={16} className={cn("text-slate-400 transition-transform duration-200", isOpen && "rotate-180")} />
        </div>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 min-w-[320px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-[100001] overflow-hidden overflow-y-auto max-h-60 no-scrollbar">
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
                  className="w-full px-4 py-3 text-left hover:bg-fleet hover:text-white transition-all rounded-xl group"
                >
                  <span className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-white">
                    {o.sigle ? `${o.sigle} — ${o.nom}` : o.nom}
                  </span>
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
    </div>
  );
};

const AgentModalModernV2 = ({ open, onClose, initialData, mode, onSave, fonctions, projets, unites }) => {
  const [formData, setFormData] = useState({
    matricule: '',
    nom: '',
    prenom: '',
    fonction: '',
    unite_id: '',
    telephone: '',
    email: '',
    projet_id: '',
    projets_ids: []
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // États pour le multi-select projets
  const [projetSearchTerm, setProjetSearchTerm] = useState('');
  const [projetDropdownOpen, setProjetDropdownOpen] = useState(false);

  useEffect(() => {
    if (initialData && mode !== 'add') {
      const existingProjetsIds = (initialData.projetsAffectes || []).map(p => p.id);

      setFormData({
        matricule: initialData.matricule || '',
        nom: initialData.nom || '',
        prenom: initialData.prenom || '',
        fonction: initialData.fonction || initialData.Fonction?.nom || '',
        unite_id: initialData.unite_id || initialData.unite?.id || '',
        telephone: initialData.telephone || '',
        email: initialData.email || '',
        projet_id: initialData.projet_id || '',
        projets_ids: existingProjetsIds
      });
    } else {
      resetForm();
    }
  }, [initialData, mode]);

  // Fermer le dropdown projets quand on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (projetDropdownOpen && !event.target.closest('.projet-dropdown')) setProjetDropdownOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [projetDropdownOpen]);

  const resetForm = () => {
    setFormData({
      matricule: '',
      nom: '',
      prenom: '',
      fonction: '',
      unite_id: '',
      telephone: '',
      email: '',
      projet_id: '',
      projets_ids: []
    });
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const getFonctionLabel = (value) => {
    const f = (fonctions || []).find(x => String(x.id) === String(value));
    return f ? f.nom : value;
  };

  const getUniteLabel = (value) => {
    const u = (unites || []).find(x => String(x.id) === String(value));
    return u ? (u.sigle ? `${u.sigle} — ${u.nom}` : u.nom) : value;
  };

  const toggleProjet = (projetId) => {
    setProjetSearchTerm('');
    setFormData(prev => {
      const exists = prev.projets_ids.includes(projetId);
      return {
        ...prev,
        projets_ids: exists
          ? prev.projets_ids.filter(id => id !== projetId)
          : [...prev.projets_ids, projetId]
      };
    });
  };

  const removeProjet = (projetId) => {
    setFormData(prev => ({
      ...prev,
      projets_ids: prev.projets_ids.filter(id => id !== projetId)
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.matricule.trim()) newErrors.matricule = 'Le matricule est requis';
    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      if (onSave) await onSave(formData);
      onClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProjets = projets?.filter(projet =>
    projet.nom.toLowerCase().includes(projetSearchTerm.toLowerCase())
  ) || [];

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Nouvel Agent' : 'Modification Agent'}
      icon={User}
      maxWidth="4xl"
      className="max-h-[96vh]"
      actions={
        <>
          <button
            onClick={onClose}
            type="button"
            className="h-10 px-8 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 transition-colors"
          >
            ANNULER
          </button>
          <button
            onClick={handleSubmit}
            type="button"
            disabled={loading}
            className="h-10 px-12 bg-fleet text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-xl shadow-fleet/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
          >
            {loading ? 'OPÉRATION EN COURS...' : 'ENREGISTRER'}
          </button>
        </>
      }
    >
      <div className="p-2 space-y-5">
        <div className="grid grid-cols-1 gap-6 items-start">
          {/* ═══════════ 1. IDENTITÉ & COORDONNÉES ═══════════ */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
            <SectionTitle>Identité & Coordonnées</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="group">
                <label className={labelClass}>Numéro de Matricule *</label>
                <input
                  type="text"
                  name="matricule"
                  value={formData.matricule}
                  onChange={handleChange}
                  className={inputClass(errors.matricule)}
                  placeholder="Ex: SN-00125"
                />
                {errors.matricule && <p className="text-rose-500 text-xs mt-2">{errors.matricule}</p>}
              </div>

              <div className="group">
                <label className={labelClass}>Nom de famille *</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  className={inputClass(errors.nom)}
                  placeholder="KABORE"
                />
                {errors.nom && <p className="text-rose-500 text-xs mt-2">{errors.nom}</p>}
              </div>

              <div className="group">
                <label className={labelClass}>Prénoms *</label>
                <input
                  type="text"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  className={inputClass(false)}
                  placeholder="Jean-Pierre"
                />
              </div>

              <div className="group">
                <label className={labelClass}>Téléphone Mobile</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                  <input
                    type="text"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleChange}
                    className={cn(inputClass(false), "pl-9")}
                    placeholder="+226 XX XX XX XX"
                  />
                </div>
              </div>

              <div className="group md:col-span-2">
                <label className={labelClass}>Adresse Email Professionnelle</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={cn(inputClass(errors.email), "pl-9")}
                    placeholder="agent@sonabel.bf"
                  />
                </div>
                {errors.email && <p className="text-rose-500 text-xs mt-2">{errors.email}</p>}
              </div>
            </div>
          </div>

          {/* ═══════════ 2. FONCTION & AFFECTATION ═══════════ */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
            <SectionTitle>Fonction & Affectation</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SearchableSelect
                label="Fonction"
                value={getFonctionLabel(formData.fonction)}
                onChange={(value) => {
                  setFormData(prev => ({ ...prev, fonction: value }));
                  if (errors.fonction) setErrors(prev => ({ ...prev, fonction: '' }));
                }}
                options={fonctions || []}
                placeholder="Rechercher une fonction..."
              />

              <SearchableSelect
                label="Unité"
                value={getUniteLabel(formData.unite_id)}
                onChange={(value) => setFormData(prev => ({ ...prev, unite_id: value }))}
                options={unites || []}
                placeholder="Rechercher une unité..."
              />

              {/* Multi-Select Projets */}
              <div className="projet-dropdown relative md:col-span-2">
                <label className={labelClass}>Projets</label>

                {formData.projets_ids.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {formData.projets_ids.map(pid => {
                      const p = projets?.find(proj => proj.id === pid);
                      return p ? (
                        <span key={pid} className="inline-flex items-center gap-2 px-3.5 py-2 bg-fleet/10 text-fleet border border-fleet/20 rounded-xl text-xs font-semibold tracking-tight">
                          {p.nom}
                          <button type="button" onClick={() => removeProjet(pid)} className="hover:text-red-500 transition-colors">
                            <X size={13} />
                          </button>
                        </span>
                      ) : null;
                    })}
                  </div>
                )}

                <div className="relative">
                  <input
                    type="text"
                    value={projetSearchTerm}
                    onChange={(e) => {
                      setProjetSearchTerm(e.target.value);
                      if (!projetDropdownOpen) setProjetDropdownOpen(true);
                    }}
                    onFocus={() => setProjetDropdownOpen(true)}
                    placeholder={formData.projets_ids.length > 0 ? "Ajouter un projet..." : "Rechercher des projets..."}
                    className={cn(selectClass, "pr-9")}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <ChevronDown size={16} className={cn("text-slate-400 transition-transform duration-200", projetDropdownOpen && "rotate-180")} />
                  </div>
                </div>

                {projetDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 min-w-[320px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-[100001] overflow-hidden overflow-y-auto max-h-60 no-scrollbar">
                    <div className="p-1">
                      {filteredProjets.length > 0 ? (
                        filteredProjets.map((projet) => {
                          const isSelected = formData.projets_ids.includes(projet.id);
                          return (
                            <button
                              key={projet.id}
                              type="button"
                              onClick={() => toggleProjet(projet.id)}
                              className={cn(
                                "w-full px-4 py-3 text-left transition-all rounded-xl flex items-center justify-between gap-2 group",
                                isSelected ? "bg-fleet/10" : "hover:bg-fleet hover:text-white"
                              )}
                            >
                              <span className={cn(
                                "text-sm font-medium transition-colors",
                                isSelected ? "text-fleet" : "text-slate-900 dark:text-white group-hover:text-white"
                              )}>
                                {projet.nom}
                              </span>
                              {isSelected && (
                                <div className="w-5 h-5 rounded-md bg-fleet flex items-center justify-center shrink-0">
                                  <Check size={12} className="text-white" />
                                </div>
                              )}
                            </button>
                          );
                        })
                      ) : (
                        <div className="px-4 py-6 text-sm text-slate-400 text-center italic">
                          Aucune correspondance
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModernModal>
  );
};

export default AgentModalModernV2;
