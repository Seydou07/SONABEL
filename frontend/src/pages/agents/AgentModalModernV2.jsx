// pages/agents/AgentModalModern.jsx - Version avec design system moderne
import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, User, Phone, Mail, Briefcase, Building, Calendar, Computer } from 'lucide-react';
import { cn } from '../../utils/cn';

const AgentModalModern = ({ open, onClose, initialData, mode, onSave, fonctions, projets }) => {
  const [formData, setFormData] = useState({
    matricule: '',
    nom: '',
    prenom: '',
    date_naissance: '',
    fonction: '',
    telephone: '',
    email: '',
    service: '',
    projet_id: ''
  });

  const [errors, setErrors] = useState({});
  const [selectedFonction, setSelectedFonction] = useState(null);
  const [selectedProjet, setSelectedProjet] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // États pour les listes déroulantes avec recherche
  const [fonctionSearchTerm, setFonctionSearchTerm] = useState('');
  const [projetSearchTerm, setProjetSearchTerm] = useState('');
  const [fonctionDropdownOpen, setFonctionDropdownOpen] = useState(false);
  const [projetDropdownOpen, setProjetDropdownOpen] = useState(false);

  useEffect(() => {
    if (initialData && mode !== 'add') {
      setFormData({
        matricule: initialData.matricule || '',
        nom: initialData.nom || '',
        prenom: initialData.prenom || '',
        date_naissance: initialData.date_naissance || '',
        fonction: initialData.fonction || initialData.Fonction?.nom || '',
        telephone: initialData.telephone || '',
        email: initialData.email || '',
        service: initialData.service || '',
        projet_id: initialData.projet_id || ''
      });

      setSelectedFonction(initialData.fonction || initialData.Fonction?.nom || null);
      setSelectedProjet(initialData.projet_id || null);
    } else {
      resetForm();
    }
  }, [initialData, mode]);

  // Fermer les dropdowns quand on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (fonctionDropdownOpen && !event.target.closest('.fonction-dropdown')) {
        setFonctionDropdownOpen(false);
      }
      if (projetDropdownOpen && !event.target.closest('.projet-dropdown')) {
        setProjetDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [fonctionDropdownOpen, projetDropdownOpen]);

  const resetForm = () => {
    setFormData({
      matricule: '',
      nom: '',
      prenom: '',
      date_naissance: '',
      fonction: '',
      telephone: '',
      email: '',
      service: '',
      projet_id: ''
    });
    setSelectedFonction(null);
    setSelectedProjet(null);
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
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
      if (onSave) {
        await onSave(formData);
      }
      onClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fonctions pour récupérer les labels (pour l'affichage dans l'input)
  const getFonctionLabel = (val) => {
    if (!val) return '';
    if (isNaN(val)) return val;
    const f = fonctions?.find(fonc => fonc.id === parseInt(val));
    return f ? f.nom : val;
  };

  const getProjetLabel = (id) => {
    if (!id) return '';
    const p = projets?.find(proj => proj.id === parseInt(id));
    return p ? p.nom : '';
  };

  // Filtrer les fonctions et projets pour la recherche
  const filteredFonctions = fonctions?.filter(fonc => 
    fonc.nom.toLowerCase().includes(fonctionSearchTerm.toLowerCase())
  ) || [];

  const filteredProjets = projets?.filter(projet => 
    projet.nom.toLowerCase().includes(projetSearchTerm.toLowerCase())
  ) || [];

  // Mode AFFICHAGE (vue détaillée)
  if (mode === 'view') {
    return (
      <Dialog.Root open={open} onOpenChange={onClose}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-slate-950/40 backdrop-blur-md z-[99999]" />
          <Dialog.Content className="fixed top-1/2 left-[calc(50%+var(--sidebar-width,128px)/2)] transform -translate-x-1/2 -translate-y-1/2 max-w-3xl w-full bg-white dark:bg-slate-950 rounded-[2rem] shadow-xl overflow-hidden z-[100000] flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-fleet text-white h-16 shrink-0 flex items-center justify-between px-6">
              <Dialog.Title className="text-xl font-black tracking-tighter flex items-center gap-3 uppercase italic leading-none">
                <User className="w-6 h-6" />
                Fiche Agent
              </Dialog.Title>
              <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
              {/* Hero — Nom complet */}
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-fleet/10 flex items-center justify-center">
                    <User className="w-7 h-7 text-fleet" />
                  </div>
                  <div>
                    <p className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-wide">
                      {formData.nom} {formData.prenom}
                    </p>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
                      Matricule : {formData.matricule || '—'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Section Identité */}
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                  <div className="w-1 h-3 bg-fleet rounded-full" />
                  Informations personnelles
                </h3>
                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Fonction</p>
                    <p className="text-base font-medium text-slate-900 dark:text-white">{formData.fonction || '—'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Service</p>
                    <p className="text-base font-medium text-slate-900 dark:text-white">{formData.service || '—'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Date de naissance</p>
                    <p className="text-base font-medium text-slate-900 dark:text-white">
                      {formData.date_naissance ? new Date(formData.date_naissance).toLocaleDateString('fr-FR') : '—'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Section Coordonnées */}
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                  <div className="w-1 h-3 bg-fleet rounded-full" />
                  Coordonnées
                </h3>
                <div className="grid grid-cols-2 gap-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-fleet/10 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-4 h-4 text-fleet" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Téléphone</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{formData.telephone || '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
                      <Mail className="w-4 h-4 text-amber-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{formData.email || '—'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section Projet */}
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                  <div className="w-1 h-3 bg-fleet rounded-full" />
                  Projet affecté
                </h3>
                {formData.projet_id ? (() => {
                  const projet = projets?.find(p => p.id === formData.projet_id);
                  return (
                    <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                      <p className="text-base font-black text-slate-900 dark:text-white mb-3">{projet?.nom || 'Inconnu'}</p>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Statut</p>
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-fleet/10 text-fleet">
                            {projet?.statut === 'en_cours' ? 'En cours' : projet?.statut === 'termine' ? 'Terminé' : projet?.statut || '—'}
                          </span>
                        </div>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Début</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {projet?.date_debut ? new Date(projet.date_debut).toLocaleDateString('fr-FR') : '—'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Fin</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {projet?.date_fin ? new Date(projet.date_fin).toLocaleDateString('fr-FR') : '—'}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })() : (
                  <div className="text-center py-6 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                    <Briefcase className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-400 font-medium">Aucun projet affecté</p>
                  </div>
                )}
              </div>

              {/* Section Matériels */}
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                  <div className="w-1 h-3 bg-fleet rounded-full" />
                  Matériels affectés
                  {initialData?.Affectations?.length > 0 && (
                    <span className="ml-auto text-[10px] font-black bg-fleet/10 text-fleet px-2 py-0.5 rounded-full">
                      {initialData.Affectations.length}
                    </span>
                  )}
                </h3>
                {initialData?.Affectations?.length > 0 ? (
                  <div className="space-y-3">
                    {initialData.Affectations.map((aff) => (
                      <div key={aff.id} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700 flex items-center gap-4">
                        <div className="w-10 h-10 bg-fleet/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Computer className="w-5 h-5 text-fleet" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{aff.Materiel?.libelle || 'Matériel inconnu'}</p>
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                            SN: {aff.Materiel?.numero_serie || '—'}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Affecté le</p>
                          <p className="text-xs font-bold text-slate-600 dark:text-slate-300">{new Date(aff.date_affectation).toLocaleDateString('fr-FR')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                    <Computer className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-400 font-medium">Aucun matériel affecté</p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="shrink-0 p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end px-6">
              <button
                onClick={onClose}
                className="h-9 rounded-xl px-6 font-bold text-slate-500 border border-slate-200 text-[11px] uppercase tracking-widest hover:bg-slate-50 transition-all"
              >
                Fermer
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  // Mode AJOUT / MODIFICATION
  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-slate-950/40 backdrop-blur-md z-[99999]" />
        <Dialog.Content className="fixed top-1/2 left-[calc(50%+144px)] transform -translate-x-1/2 -translate-y-1/2 max-w-3xl w-full bg-white dark:bg-slate-950 rounded-[2rem] shadow-2xl overflow-hidden z-[100000]">
          {/* Header */}
          <div className="sticky top-0 z-50 bg-fleet text-white h-16 flex items-center px-6">
            <Dialog.Title className="text-xl font-black tracking-tighter flex items-center gap-3 uppercase italic leading-none">
              <User className="w-6 h-6" />
              {mode === 'add' ? 'Ajouter un agent' : 'Modifier un agent'}
            </Dialog.Title>
          </div>

          {/* Body */}
          <div className="overflow-y-auto max-h-[60vh] scrollbar-hide p-4 space-y-4">
            {/* Section Identité */}
            <div className="bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">
                Informations personnelles
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Matricule *
                  </label>
                  <input
                    type="text"
                    name="matricule"
                    value={formData.matricule}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet"
                    placeholder="Ex: AG001"
                  />
                  {errors.matricule && <p className="text-red-500 text-xs mt-1">{errors.matricule}</p>}
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Nom *
                  </label>
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet"
                    placeholder="Ex: KABORE"
                  />
                  {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Prénom
                  </label>
                  <input
                    type="text"
                    name="prenom"
                    value={formData.prenom}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet"
                    placeholder="Ex: Jean"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Date de naissance
                  </label>
                  <input
                    type="date"
                    name="date_naissance"
                    value={formData.date_naissance}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet"
                  />
                </div>
              </div>
            </div>

            {/* Section Coordonnées */}
            <div className="bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">
                Coordonnées
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Téléphone
                  </label>
                  <input
                    type="tel"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet"
                    placeholder="Ex: +226 70 00 00 00"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet"
                    placeholder="Ex: nom@email.com"
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Service
                  </label>
                  <input
                    type="text"
                    name="service"
                    value={formData.service}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet"
                    placeholder="Ex: SONABEL, DRH"
                  />
                </div>
              </div>
            </div>

            {/* Section Professionnelle */}
            <div className="bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">
                Informations professionnelles
              </h3>
              <div className="space-y-4">
                <CustomSelect
                  label="Fonction"
                  value={getFonctionLabel(formData.fonction)}
                  onChange={(val) => setFormData(prev => ({ ...prev, fonction: val }))}
                  options={filteredFonctions}
                  searchTerm={fonctionSearchTerm}
                  setSearchTerm={setFonctionSearchTerm}
                  isOpen={fonctionDropdownOpen}
                  setIsOpen={setFonctionDropdownOpen}
                  placeholder="Sélectionner une fonction..."
                  dropdownClass="fonction-dropdown"
                />
                <CustomSelect
                  label="Projet affecté"
                  value={getProjetLabel(formData.projet_id)}
                  onChange={(val) => setFormData(prev => ({ ...prev, projet_id: val }))}
                  options={filteredProjets}
                  searchTerm={projetSearchTerm}
                  setSearchTerm={setProjetSearchTerm}
                  isOpen={projetDropdownOpen}
                  setIsOpen={setProjetDropdownOpen}
                  placeholder="Sélectionner un projet..."
                  dropdownClass="projet-dropdown"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-6 py-4">
            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-8 py-2.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-300 dark:hover:bg-slate-600 transition-all"
              >
                Annuler
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-8 py-2.5 bg-fleet text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-fleet/20 hover:-translate-y-0.5 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Chargement...' : (mode === 'add' ? 'Ajouter' : 'Modifier')}
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

// Composant de liste déroulante personnalisée (défini à l'extérieur pour éviter de perdre le focus)
const CustomSelect = ({ label, value, onChange, options, searchTerm, setSearchTerm, isOpen, setIsOpen, placeholder, dropdownClass }) => (
  <div className={`relative ${dropdownClass}`}>
    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
      {label}
    </label>
    <div className="relative">
      <div className="relative group">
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
          className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet text-left flex items-center justify-between italic uppercase"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {value && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
                setSearchTerm('');
              }}
              className="p-1 text-slate-300 hover:text-rose-500 transition-colors"
            >
              <X size={14} />
            </button>
          )}
          <div 
            className="cursor-pointer p-1"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(!isOpen);
            }}
          >
            <svg className={cn("w-4 h-4 text-slate-400 transition-transform duration-200", isOpen && "rotate-180")} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>
      
      {isOpen && (
        <div className="absolute bottom-full left-0 right-0 mb-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-[100001]">
          {/* Barre de recherche */}
          <div className="p-2 border-b border-slate-200 dark:border-slate-700">
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-2 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded focus:outline-none focus:ring-1 focus:ring-fleet"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          
          {/* Liste des options - limitée à 5 éléments maximum */}
          <div className="max-h-40 overflow-y-auto">
            {options.length > 0 ? (
              options.slice(0, 5).map((option) => (
                <button
                  key={option.id || option}
                  type="button"
                  onClick={() => {
                    onChange(option.id || option);
                    setIsOpen(false);
                    setSearchTerm('');
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 transition-colors border-b border-slate-100 dark:border-slate-700 last:border-b-0"
                >
                  <div className="font-medium text-slate-900">{option.nom || option}</div>
                  {option.description && (
                    <div className="text-xs text-slate-500 mt-1 truncate">{option.description}</div>
                  )}
                </button>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-slate-500 text-center">
                Aucun résultat
              </div>
            )}
            {options.length > 5 && (
              <div className="px-3 py-2 text-xs text-slate-400 text-center border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                {options.length - 5} autres résultats...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  </div>
);

export default AgentModalModern;
