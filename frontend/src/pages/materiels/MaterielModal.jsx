// pages/materiels/MaterielModal.jsx
import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Computer, MapPin, Tag, Calendar, DollarSign, Building, Package, X } from 'lucide-react';
import { cn } from '../../utils/cn';

const MaterielModal = ({ open, onClose, initialData, mode, onSave, types, etats, localisations, marques, projets }) => {
  const [formData, setFormData] = useState({
    libelle: '',
    numero_serie: '',
    type_id: '',
    etat_id: '',
    date_acquisition: '',
    valeur: '',
    localisation_id: '',
    marque_id: '',
    description: '',
    service: '',
    id_projet: ''
  });

  const [errors, setErrors] = useState({});
  
  // États pour les listes déroulantes avec recherche
  const [typeSearchTerm, setTypeSearchTerm] = useState('');
  const [etatSearchTerm, setEtatSearchTerm] = useState('');
  const [localisationSearchTerm, setLocalisationSearchTerm] = useState('');
  const [marqueSearchTerm, setMarqueSearchTerm] = useState('');
  const [projetSearchTerm, setProjetSearchTerm] = useState('');
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const [etatDropdownOpen, setEtatDropdownOpen] = useState(false);
  const [localisationDropdownOpen, setLocalisationDropdownOpen] = useState(false);
  const [marqueDropdownOpen, setMarqueDropdownOpen] = useState(false);
  const [projetDropdownOpen, setProjetDropdownOpen] = useState(false);

  useEffect(() => {
    if (open) {
      if (initialData && mode !== 'add') {
        setFormData({
          libelle: initialData.libelle || '',
          numero_serie: initialData.numero_serie || '',
          type_id: initialData.type_id || '',
          etat_id: initialData.etat_id || '',
          date_acquisition: initialData.date_acquisition ? initialData.date_acquisition.split('T')[0] : '',
          valeur: initialData.valeur || '',
          localisation_id: initialData.localisation_id || '',
          marque_id: initialData.marque_id || '',
          description: initialData.description || '',
          service: initialData.service || '',
          id_projet: initialData.id_projet || ''
        });
      } else {
        resetForm();
        setTypeSearchTerm('');
        setEtatSearchTerm('');
        setLocalisationSearchTerm('');
        setMarqueSearchTerm('');
        setProjetSearchTerm('');
      }
    }
  }, [open, initialData, mode]);

  // Effet pour fermer les dropdowns quand on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.type-dropdown')) {
        setTypeDropdownOpen(false);
      }
      if (!event.target.closest('.etat-dropdown')) {
        setEtatDropdownOpen(false);
      }
      if (!event.target.closest('.marque-dropdown')) {
        setMarqueDropdownOpen(false);
      }
      if (!event.target.closest('.localisation-dropdown')) {
        setLocalisationDropdownOpen(false);
      }
      if (!event.target.closest('.projet-dropdown')) {
        setProjetDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const resetForm = () => {
    setFormData({
      libelle: '',
      numero_serie: '',
      type_id: '',
      etat_id: '',
      date_acquisition: '',
      valeur: '',
      localisation_id: '',
      marque_id: '',
      description: '',
      service: '',
      id_projet: ''
    });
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
    if (!formData.libelle.trim()) newErrors.libelle = 'Le libellé est requis';
    if (!formData.numero_serie.trim()) newErrors.numero_serie = 'Le numéro de série est requis';
    if (!formData.type_id) newErrors.type_id = 'Le type est requis';
    if (!formData.etat_id) newErrors.etat_id = 'L\'état est requis';
    if (!formData.localisation_id) newErrors.localisation_id = 'La localisation est requise';
    if (!formData.marque_id) newErrors.marque_id = 'La marque est requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    if (onSave) {
      await onSave(formData);
    }
    onClose();
  };

  // Filtrer les options pour la recherche
  const filteredTypes = (types || []).filter(type => 
    type && type.nom && type.nom.toLowerCase().includes(typeSearchTerm.toLowerCase())
  );

  const filteredEtats = (etats || []).filter(etat => 
    etat && etat.nom && etat.nom.toLowerCase().includes(etatSearchTerm.toLowerCase())
  );

  const filteredLocalisations = (localisations || []).filter(loc => 
    loc && loc.nom && loc.nom.toLowerCase().includes(localisationSearchTerm.toLowerCase())
  );

  const filteredMarques = (marques || []).filter(marque => 
    marque && marque.nom && marque.nom.toLowerCase().includes(marqueSearchTerm.toLowerCase())
  );

  const filteredProjets = (projets || []).filter(projet => 
    projet && projet.nom && projet.nom.toLowerCase().includes(projetSearchTerm.toLowerCase())
  );

  // Composant de liste déroulante personnalisée (sera défini à l'extérieur ci-dessous)

  // Fonctions pour récupérer les labels
  const getTypeLabel = (typeId) => {
    if (!typeId || !types) return '';
    if (isNaN(typeId)) return typeId;
    const type = types.find(t => t.id === parseInt(typeId));
    return type ? type.nom : typeId;
  };

  const getMarqueLabel = (marqueId) => {
    if (!marqueId || !marques) return '';
    if (isNaN(marqueId)) return marqueId;
    const marque = marques.find(m => m.id === parseInt(marqueId));
    return marque ? marque.nom : marqueId;
  };

  const getEtatLabel = (etatId) => {
    if (!etatId || !etats) return '';
    if (isNaN(etatId)) return etatId;
    const etat = etats.find(e => e.id === parseInt(etatId));
    return etat ? etat.libelle || etat.nom : etatId;
  };

  const getLocalisationLabel = (localisationId) => {
    if (!localisationId || !localisations) return '';
    if (isNaN(localisationId)) return localisationId;
    const localisation = localisations.find(l => l.id === parseInt(localisationId));
    return localisation ? localisation.nom : localisationId;
  };

  const getProjetLabel = (projetId) => {
    if (!projetId || !projets) return '';
    const projet = projets.find(p => p.id === parseInt(projetId));
    return projet ? projet.nom : '';
  };

  // Mode AFFICHAGE (vue détaillée)
  if (mode === 'view') {
    return (
      <Dialog.Root open={open} onOpenChange={onClose}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-[99999]" />
          <Dialog.Content className="fixed top-1/2 left-[calc(50%+144px)] transform -translate-x-1/2 -translate-y-1/2 max-w-4xl w-[90%] md:w-full bg-white dark:bg-slate-950 rounded-[2.5rem] shadow-2xl overflow-hidden z-[100000] flex flex-col max-h-[90vh] border border-slate-100 dark:border-slate-800">
            {/* Header */}
            <div className="bg-fleet h-14 px-8 text-white flex justify-between items-center shrink-0">
              <Dialog.Title className="text-xl font-black tracking-tighter flex items-center gap-3 uppercase italic">
                <Computer className="w-6 h-6" />
                Détails du matériel
              </Dialog.Title>
              <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
              {/* Section Identité */}
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                  <div className="w-1 h-3 bg-fleet rounded-full" />
                  Informations générales
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Libellé</p>
                    <p className="text-base font-medium text-slate-900">{formData.libelle || 'Non défini'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Numéro de série</p>
                    <p className="text-base font-medium text-slate-900">{formData.numero_serie || 'Non défini'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Type</p>
                    <p className="text-base font-medium text-slate-900">{getTypeLabel(formData.type_id)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">État</p>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-fleet/10 text-fleet">
                      {getEtatLabel(formData.etat_id)}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Description</p>
                    <p className="text-sm font-medium text-slate-900">{formData.description || 'Aucune description'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Service</p>
                    <p className="text-base font-medium text-slate-900">{formData.service || 'Non défini'}</p>
                  </div>
                </div>
              </div>

              {/* Section Classification */}
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                  <div className="w-1 h-3 bg-fleet rounded-full" />
                  Classification
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Marque</p>
                    <p className="text-base font-medium text-slate-900">{getMarqueLabel(formData.marque_id)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Localisation</p>
                    <p className="text-base font-medium text-slate-900">{getLocalisationLabel(formData.localisation_id)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Projet affecté</p>
                    <p className="text-base font-medium text-slate-900">{getProjetLabel(formData.id_projet)}</p>
                  </div>
                </div>
              </div>

              {/* Section Acquisition */}
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                  <div className="w-1 h-3 bg-fleet rounded-full" />
                  Informations d'acquisition
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Date d'acquisition</p>
                    <p className="text-base font-medium text-slate-900">
                      {formData.date_acquisition ? new Date(formData.date_acquisition).toLocaleDateString('fr-FR') : 'Non définie'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Valeur</p>
                    <p className="text-base font-medium text-slate-900">
                      {formData.valeur ? `${parseFloat(formData.valeur).toLocaleString('fr-FR')} FCFA` : 'Non définie'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="shrink-0 p-4 bg-white border-t border-slate-100 dark:border-slate-800 flex items-center justify-end px-6">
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
        <Dialog.Overlay className="fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-[99999]" />
        <style jsx>{`
          .type-dropdown .absolute,
          .etat-dropdown .absolute,
          .marque-dropdown .absolute,
          .localisation-dropdown .absolute,
          .projet-dropdown .absolute {
            z-index: 100001 !important;
          }
        `}</style>
        <Dialog.Content className="fixed top-1/2 left-[calc(50%+144px)] transform -translate-x-1/2 -translate-y-1/2 max-w-4xl w-[90%] md:w-full bg-white dark:bg-slate-950 rounded-[2.5rem] shadow-2xl overflow-hidden z-[100000] flex flex-col max-h-[90vh] border border-slate-100 dark:border-slate-800">
          {/* Header */}
          <div className="bg-fleet h-14 px-8 text-white flex justify-between items-center shrink-0">
            <Dialog.Title className="text-xl font-black tracking-tighter flex items-center gap-3 uppercase italic">
              <Computer className="w-6 h-6" />
              {mode === 'add' ? 'Ajouter un matériel' : 'Modifier un matériel'}
            </Dialog.Title>
            <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
            {/* Section Identité */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
              <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                <div className="w-1 h-3 bg-fleet rounded-full" />
                Informations générales
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Libellé *
                  </label>
                  <input
                    type="text"
                    name="libelle"
                    value={formData.libelle}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Ex: Ordinateur portable Dell"
                  />
                  {errors.libelle && <p className="text-red-500 text-xs mt-1">{errors.libelle}</p>}
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Numéro de série *
                  </label>
                  <input
                    type="text"
                    name="numero_serie"
                    value={formData.numero_serie}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Ex: SN123456789"
                  />
                  {errors.numero_serie && <p className="text-red-500 text-xs mt-1">{errors.numero_serie}</p>}
                </div>
                <CustomSelect
                  label="Type *"
                  value={getTypeLabel(formData.type_id)}
                  onChange={(value) => setFormData(prev => ({ ...prev, type_id: value }))}
                  options={filteredTypes}
                  searchTerm={typeSearchTerm}
                  setSearchTerm={setTypeSearchTerm}
                  isOpen={typeDropdownOpen}
                  setIsOpen={setTypeDropdownOpen}
                  placeholder="Sélectionner un type..."
                  dropdownClass="type-dropdown"
                />
                {errors.type_id && <p className="text-red-500 text-xs mt-1">{errors.type_id}</p>}
                <CustomSelect
                  label="État *"
                  value={getEtatLabel(formData.etat_id)}
                  onChange={(value) => setFormData(prev => ({ ...prev, etat_id: value }))}
                  options={filteredEtats}
                  searchTerm={etatSearchTerm}
                  setSearchTerm={setEtatSearchTerm}
                  isOpen={etatDropdownOpen}
                  setIsOpen={setEtatDropdownOpen}
                  placeholder="Sélectionner un état..."
                  dropdownClass="etat-dropdown"
                />
                {errors.etat_id && <p className="text-red-500 text-xs mt-1">{errors.etat_id}</p>}
                <div className="col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none"
                    placeholder="Description détaillée du matériel..."
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Service
                  </label>
                  <input
                    type="text"
                    name="service"
                    value={formData.service}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Ex: SONABEL, DRH"
                  />
                </div>
              </div>
            </div>

            {/* Section Classification */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
              <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                <div className="w-1 h-3 bg-fleet rounded-full" />
                Classification
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <CustomSelect
                  label="Marque *"
                  value={getMarqueLabel(formData.marque_id)}
                  onChange={(value) => setFormData(prev => ({ ...prev, marque_id: value }))}
                  options={filteredMarques}
                  searchTerm={marqueSearchTerm}
                  setSearchTerm={setMarqueSearchTerm}
                  isOpen={marqueDropdownOpen}
                  setIsOpen={setMarqueDropdownOpen}
                  placeholder="Sélectionner une marque..."
                  dropdownClass="marque-dropdown"
                />
                {errors.marque_id && <p className="text-red-500 text-xs mt-1">{errors.marque_id}</p>}
                <CustomSelect
                  label="Localisation *"
                  value={getLocalisationLabel(formData.localisation_id)}
                  onChange={(value) => setFormData(prev => ({ ...prev, localisation_id: value }))}
                  options={filteredLocalisations}
                  searchTerm={localisationSearchTerm}
                  setSearchTerm={setLocalisationSearchTerm}
                  isOpen={localisationDropdownOpen}
                  setIsOpen={setLocalisationDropdownOpen}
                  placeholder="Sélectionner une localisation..."
                  dropdownClass="localisation-dropdown"
                />
                {errors.localisation_id && <p className="text-red-500 text-xs mt-1">{errors.localisation_id}</p>}
                <CustomSelect
                  label="Projet affecté"
                  value={getProjetLabel(formData.id_projet)}
                  onChange={(value) => setFormData(prev => ({ ...prev, id_projet: value }))}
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

            {/* Section Acquisition */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
              <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                <div className="w-1 h-3 bg-fleet rounded-full" />
                Informations d'acquisition
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Date d'acquisition
                  </label>
                  <input
                    type="date"
                    name="date_acquisition"
                    value={formData.date_acquisition}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                    Valeur (FCFA)
                  </label>
                  <input
                    type="number"
                    name="valeur"
                    value={formData.valeur}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Ex: 500000"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="shrink-0 p-4 bg-white border-t border-slate-100 dark:border-slate-800 flex items-center justify-end px-6">
            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="h-9 rounded-xl px-6 font-bold text-slate-500 border border-slate-200 text-[11px] uppercase tracking-widest hover:bg-slate-50 transition-all"
              >
                Annuler
              </button>
              <button
                onClick={handleSubmit}
                className="h-9 rounded-xl px-8 bg-fleet text-white font-bold text-[11px] uppercase tracking-widest hover:bg-fleet-dark transition-all shadow-lg shadow-fleet/20"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

// Composant de liste déroulante personnalisée (extérieur pour éviter focus loss)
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
          className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 text-left flex items-center justify-between italic uppercase"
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
              className="w-full px-2 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded focus:outline-none focus:ring-1 focus:ring-green-500"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          
          {/* Liste des options */}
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

export default MaterielModal;
