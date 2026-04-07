import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { 
  ArrowRightLeft, 
  User, 
  Computer, 
  Briefcase, 
  Settings, 
  AlertCircle,
  X,
  MessageSquare
} from 'lucide-react';
import { cn } from '../../utils/cn';

const AffectationModal = ({ open, onClose, mode, initialData, agents, materiels, projets, onSave }) => {
  const [formData, setFormData] = useState({
    agent_id: '',
    materiel_id: '',
    projet_id: '',
    date_affectation: new Date().toISOString().split('T')[0],
    date_retour: '',
    commentaire: ''
  });

  const [errors, setErrors] = useState({});
  
  // Search states
  const [agentSearchTerm, setAgentSearchTerm] = useState('');
  const [materielSearchTerm, setMaterielSearchTerm] = useState('');
  const [projetSearchTerm, setProjetSearchTerm] = useState('');
  
  // Dropdown visibility
  const [agentDropdownOpen, setAgentDropdownOpen] = useState(false);
  const [materielDropdownOpen, setMaterielDropdownOpen] = useState(false);
  const [projetDropdownOpen, setProjetDropdownOpen] = useState(false);

  useEffect(() => {
    if (initialData && mode !== 'add') {
      setFormData({
        agent_id: initialData.agent_id || '',
        materiel_id: initialData.materiel_id || '',
        projet_id: initialData.projet_id || '',
        date_affectation: initialData.date_affectation ? initialData.date_affectation.split('T')[0] : new Date().toISOString().split('T')[0],
        date_retour: initialData.date_retour ? initialData.date_retour.split('T')[0] : '',
        commentaire: initialData.commentaire || ''
      });
    } else {
      setFormData({
        agent_id: initialData?.agent_id || '',
        materiel_id: initialData?.materiel_id || '',
        projet_id: initialData?.projet_id || '',
        date_affectation: new Date().toISOString().split('T')[0],
        date_retour: '',
        commentaire: ''
      });
    }
  }, [initialData, mode, open]);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.agent-dropdown')) setAgentDropdownOpen(false);
      if (!event.target.closest('.materiel-dropdown')) setMaterielDropdownOpen(false);
      if (!event.target.closest('.projet-dropdown')) setProjetDropdownOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    const filledCount = [formData.agent_id, formData.materiel_id, formData.projet_id].filter(Boolean).length;
    
    if (filledCount < 2) {
      newErrors.general = 'Sélectionnez au moins deux éléments (ex: Matériel + Projet, ou Agent + Projet).';
    }
    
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

  // --- Dynamic Filtering ---
  
  // 1. Identify selected contexts
  const selectedAgent = agents?.find(a => String(a.id) === String(formData.agent_id));
  const selectedProjet = projets?.find(p => String(p.id) === String(formData.projet_id));
  
  // 2. Filter rules
  
  // Agents : no specific filter, just full list.
  const filteredAgents = (agents || []).filter(agent => {
    const display = `${agent.nom} ${agent.prenom} - ${agent.service}`;
    return display.toLowerCase().includes(agentSearchTerm.toLowerCase());
  });

  // Projets : Must be 'en_cours'. If Agent is selected, restrict to Agent's service (or "Direction" etc depending on business logic).
  const filteredProjets = (projets || []).filter(projet => {
    const active = projet.statut === 'en_cours' || projet.statut === 'EN COURS';
    let svcMatch = true;
    if (selectedAgent && selectedAgent.service && projet.service) {
      // Optional: you can restrict completely by 'projet.service === selectedAgent.service'
      svcMatch = projet.service.toLowerCase() === selectedAgent.service.toLowerCase() || projet.service.toLowerCase() === 'all';
    }
    return active && svcMatch && (projet.nom || '').toLowerCase().includes(projetSearchTerm.toLowerCase());
  });

  // Materiels : Must be available (no active affectations). If Agent is selected, restrict to agent's service.
  const filteredMateriels = (materiels || []).filter(mat => {
    // Check available status : assuming if it has any 'Affectations', it is not available.
    // The previous implementation used `mat.Affectations?.length > 0` meaning it's "Affecté".
    const isAvailable = !(mat.Affectations?.length > 0 || mat.affectations?.length > 0);
    
    let svcMatch = true;
    const targetService = selectedAgent?.service || selectedProjet?.service;
    if (targetService && mat.service) {
      svcMatch = mat.service.toLowerCase() === targetService.toLowerCase() || mat.service.toLowerCase() === 'all';
    }
    
    const searchMatch = `${mat.libelle} ${mat.numero_serie}`.toLowerCase().includes(materielSearchTerm.toLowerCase());
    
    // In edit mode 'view' or 'edit', we might show the currently assigned material even if it's "not available"
    const isCurrentlyAssignedHere = String(initialData?.materiel_id) === String(mat.id);
    
    return (isAvailable || isCurrentlyAssignedHere) && svcMatch && searchMatch;
  });

  // Labels for CustomSelect
  const getAgentLabel = (id) => {
    const item = agents?.find(m => String(m.id) === String(id));
    return item ? `${item.nom} ${item.prenom} (${item.service})` : '';
  };
  const getMaterielLabel = (id) => {
    const item = materiels?.find(m => String(m.id) === String(id));
    return item ? `${item.libelle} - ${item.numero_serie}` : '';
  };
  const getProjetLabel = (id) => {
    const item = projets?.find(m => String(m.id) === String(id));
    return item ? `${item.nom} (${item.service})` : '';
  };

  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-[99999]" />
        <style jsx>{`
          .agent-dropdown .absolute,
          .materiel-dropdown .absolute,
          .projet-dropdown .absolute {
            z-index: 100001 !important;
          }
        `}</style>
        <Dialog.Content className="fixed top-1/2 left-[calc(50%+144px)] transform -translate-x-1/2 -translate-y-1/2 max-w-4xl w-[90%] md:w-full bg-white dark:bg-slate-950 rounded-[2.5rem] shadow-2xl overflow-hidden z-[100000] flex flex-col max-h-[90vh] border border-slate-100 dark:border-slate-800">
          
          {/* Header */}
          <div className="bg-fleet h-14 px-8 text-white flex justify-between items-center shrink-0">
            <Dialog.Title className="text-xl font-black tracking-tighter flex items-center gap-3 uppercase italic">
              <ArrowRightLeft className="w-6 h-6" />
              {mode === 'add' ? 'Nouvelle Affectation' : 'Modifier Affectation'}
            </Dialog.Title>
            <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
            
            {errors.general && (
              <div className="bg-rose-50 border border-rose-200 text-rose-600 p-4 rounded-2xl flex items-start gap-3">
                <AlertCircle className="shrink-0 w-5 h-5 mt-0.5" />
                <p className="text-sm font-bold">{errors.general}</p>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Entities */}
              <div className="space-y-6">
                
                <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-6 shadow-sm">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
                    <User size={14} className="text-fleet" /> Lier un Agent
                  </h3>
                  <CustomSelect
                    label="Agent Responsable (Optionnel si Projet)"
                    value={getAgentLabel(formData.agent_id)}
                    onChange={(value) => setFormData(prev => ({ ...prev, agent_id: value }))}
                    options={filteredAgents}
                    searchTerm={agentSearchTerm}
                    setSearchTerm={setAgentSearchTerm}
                    isOpen={agentDropdownOpen}
                    setIsOpen={setAgentDropdownOpen}
                    placeholder="Aucun agent..."
                    dropdownClass="agent-dropdown"
                    renderOption={(opt) => `${opt.nom} ${opt.prenom} - ${opt.service || ''}`}
                  />
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-6 shadow-sm">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
                    <Briefcase size={14} className="text-indigo-500" /> Assigner à un Projet
                  </h3>
                  <CustomSelect
                    label="Projet de rattachement (Optionnel si Agent)"
                    value={getProjetLabel(formData.projet_id)}
                    onChange={(value) => setFormData(prev => ({ ...prev, projet_id: value }))}
                    options={filteredProjets}
                    searchTerm={projetSearchTerm}
                    setSearchTerm={setProjetSearchTerm}
                    isOpen={projetDropdownOpen}
                    setIsOpen={setProjetDropdownOpen}
                    placeholder="Aucun projet..."
                    dropdownClass="projet-dropdown"
                    renderOption={(opt) => `${opt.nom} (${opt.service || 'Global'})`}
                  />
                  {formData.projet_id && selectedProjet && (
                    <div className="mt-4 p-4 rounded-xl bg-indigo-50/50 border border-indigo-100/50">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400">Date début</span>
                        <span className="text-xs font-bold text-slate-700">{selectedProjet.date_debut ? new Date(selectedProjet.date_debut).toLocaleDateString('fr-FR') : 'Non définie'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400">Date fin prévue</span>
                        <span className="text-xs font-bold text-slate-700">{selectedProjet.date_fin ? new Date(selectedProjet.date_fin).toLocaleDateString('fr-FR') : 'Non définie'}</span>
                      </div>
                    </div>
                  )}
                </div>
                
              </div>

              {/* Right Column: Materiel & Details */}
              <div className="space-y-6">
                
                <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-6 shadow-sm">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
                    <Computer size={14} className="text-emerald-500" /> Sortir un Matériel
                  </h3>
                  <CustomSelect
                    label="Équipement (Optionnel)"
                    value={getMaterielLabel(formData.materiel_id)}
                    onChange={(value) => setFormData(prev => ({ ...prev, materiel_id: value }))}
                    options={filteredMateriels}
                    searchTerm={materielSearchTerm}
                    setSearchTerm={setMaterielSearchTerm}
                    isOpen={materielDropdownOpen}
                    setIsOpen={setMaterielDropdownOpen}
                    placeholder="Aucun matériel..."
                    dropdownClass="materiel-dropdown"
                    renderOption={(opt) => `${opt.libelle} - ${opt.numero_serie}`}
                  />
                  {filteredMateriels.length === 0 && !formData.materiel_id && (
                    <p className="text-[10px] text-rose-500 font-bold italic mt-2">
                      Aucun matériel disponible pour le service sélectionné.
                    </p>
                  )}
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-6 shadow-sm">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
                    <Settings size={14} className="text-slate-400" /> Informations complémetaires
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                        Date d'affectation *
                      </label>
                      <input
                        type="date"
                        name="date_affectation"
                        value={formData.date_affectation}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20"
                      />
                    </div>
                    {formData.materiel_id && (
                      <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                          Date de retour prévue (Optionnelle)
                        </label>
                        <input
                          type="date"
                          name="date_retour"
                          value={formData.date_retour}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20"
                        />
                      </div>
                    )}
                    
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block flex items-center gap-2">
                        <MessageSquare size={12} /> Commentaire
                      </label>
                      <textarea
                        name="commentaire"
                        value={formData.commentaire}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 resize-none"
                        placeholder="Précisions sur cette affectation..."
                      />
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="shrink-0 p-4 bg-white border-t border-slate-100 dark:border-slate-800 flex items-center justify-end px-6">
            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="h-10 px-6 rounded-xl font-black uppercase tracking-[0.1em] text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors text-xs border border-transparent hover:border-slate-200"
              >
                Annuler
              </button>
              <button
                onClick={handleSubmit}
                className="h-10 px-8 rounded-xl bg-fleet hover:bg-fleet-dark text-white font-black uppercase tracking-[0.1em] transition-all shadow-lg shadow-fleet/20 text-xs"
              >
                Enregistrer Affectation
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

// Custom Select Component for cleaner drop-downs inside React Portals
const CustomSelect = ({ label, value, onChange, options, searchTerm, setSearchTerm, isOpen, setIsOpen, placeholder, dropdownClass, renderOption }) => (
  <div className={`relative ${dropdownClass}`}>
    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block">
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
          className="w-full pl-4 pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 text-left transition-all italic uppercase truncate"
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
              className="p-1 text-slate-300 hover:text-rose-500 transition-colors bg-white rounded-full shadow-sm border border-slate-100"
            >
              <X size={12} strokeWidth={3} />
            </button>
          )}
        </div>
      </div>
      
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl z-[100001] overflow-hidden">
          <div className="p-2 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 text-xs font-bold border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-fleet/20 bg-white"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          
          <div className="max-h-56 overflow-y-auto p-1">
            {options.length > 0 ? (
              options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    onChange(option.id);
                    setIsOpen(false);
                    setSearchTerm('');
                  }}
                  className="w-full px-3 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors border-b border-slate-50 dark:border-slate-700/50 last:border-b-0 rounded-lg group"
                >
                  <div className="text-xs font-black text-slate-700 group-hover:text-fleet uppercase tracking-wider truncate">
                    {renderOption ? renderOption(option) : (option.nom || option.libelle)}
                  </div>
                </button>
              ))
            ) : (
              <div className="px-4 py-8 text-xs font-bold text-slate-400 text-center uppercase tracking-widest italic">
                Aucun résultat valide
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  </div>
);

export default AffectationModal;
