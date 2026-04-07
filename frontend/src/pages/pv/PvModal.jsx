import React, { useState, useEffect } from 'react';
import FormModal from '../../components/Modals/FormModal';
import { FileText, Calendar, MapPin, User, Info, Search, X, Check, Upload, Trash2 } from 'lucide-react';
import { cn } from '../../utils/cn';

// Composant de liste déroulante personnalisée (extérieur pour éviter la perte de focus)
const CustomSelect = ({ label, value, displayValue, onChange, options, searchTerm, setSearchTerm, isOpen, setIsOpen, placeholder, error, onClear, dropdownClass, showMatriculeInInput = false }) => (
  <div className={cn("relative", dropdownClass)}>
    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block">
      {label}
    </label>
    <div className="relative group">
      <div className={cn(
        "w-full h-10 px-3 bg-white border border-slate-200 rounded-[2rem] text-sm font-bold flex items-center transition-all group-hover:border-fleet/40",
        isOpen ? "ring-2 ring-fleet/10 border-fleet" : "",
        error ? "border-rose-300" : ""
      )}>
        <input
          type="text"
          value={isOpen ? searchTerm : (displayValue || '')}
          onChange={(e) => {
            const val = e.target.value;
            setSearchTerm(val);
            if (!isOpen) setIsOpen(true);
            onChange(val);
          }}
          onFocus={() => {
            setIsOpen(true);
            setSearchTerm(displayValue || '');
          }}
          placeholder={placeholder}
          className="w-full bg-transparent border-none focus:outline-none text-slate-900 font-semibold italic placeholder:text-slate-400 placeholder:font-medium uppercase"
        />
        <div className="flex items-center gap-1.5">
          {value && (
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
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(!isOpen);
            }}
            className={cn("p-1 transition-transform duration-200", isOpen ? "rotate-180" : "")}
          >
            <Search size={14} className="text-slate-400" />
          </button>
        </div>
      </div>
      
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-[1.5rem] shadow-2xl z-[100] overflow-hidden animate-in fade-in slide-in-from-top-1">
          <div className="max-h-48 overflow-y-auto no-scrollbar">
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
                  className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center justify-between transition-colors group border-b border-slate-50 last:border-0"
                >
                  <div className="flex flex-col">
                    <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight italic group-hover:text-fleet transition-colors">
                      {option.nom} {option.prenom || ''}
                    </span>
                    {option.matricule && (
                      <span className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">Matricule: {option.matricule}</span>
                    )}
                  </div>
                  {String(value) === String(option.id) && <Check size={14} className="text-fleet" />}
                </button>
              ))
            ) : (
              <div className="px-4 py-6 text-[10px] font-black text-slate-300 uppercase tracking-widest text-center italic">
                {searchTerm ? 'Aucun résultat trouvé' : 'Commencez à saisir...'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
    {error && <p className="text-rose-500 text-[10px] font-bold mt-1 uppercase tracking-wider">{error}</p>}
  </div>
);

const PvModal = ({ open, onClose, initialData, onSave, agents, projets, user, defaultService }) => {
  const [formData, setFormData] = useState({
    numero_marche: '',
    objet: '',
    date_reception: '',
    lieu: '',
    observations: '',
    agent_id: '',
    projet_id: '',
    service: '',
    fichier: null
  });

  const [errors, setErrors] = useState({});
  const [filePreview, setFilePreview] = useState(null);
  
  const [agentSearchTerm, setAgentSearchTerm] = useState('');
  const [projetSearchTerm, setProjetSearchTerm] = useState('');
  const [agentDropdownOpen, setAgentDropdownOpen] = useState(false);
  const [projetDropdownOpen, setProjetDropdownOpen] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        numero_marche: initialData.numero_marche || '',
        objet: initialData.objet || '',
        date_reception: initialData.date_reception ? initialData.date_reception.split('T')[0] : '',
        lieu: initialData.lieu || '',
        observations: initialData.observations || '',
        agent_id: initialData.agent_id || initialData.agent_nom || '',
        projet_id: initialData.projet_id || initialData.projet_nom || '',
        service: initialData.service || '',
        fichier: initialData.fichier || null
      });
      if (initialData.fichier) {
        setFilePreview(initialData.fichier);
      }
    } else {
      setFormData({
        numero_marche: '',
        objet: '',
        date_reception: '',
        lieu: '',
        observations: '',
        agent_id: '',
        projet_id: '',
        service: user?.role === 'admin' 
          ? (defaultService && defaultService !== 'ALL' ? defaultService : '') 
          : (user?.service || ''),
        fichier: null
      });
      setFilePreview(null);
    }
    setErrors({});
  }, [initialData, open, user, defaultService]);

  // Fermer les dropdowns quand on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (agentDropdownOpen && !event.target.closest('.agent-dropdown')) {
        setAgentDropdownOpen(false);
      }
      if (projetDropdownOpen && !event.target.closest('.projet-dropdown')) {
        setProjetDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [agentDropdownOpen, projetDropdownOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, fichier: file }));
      setFilePreview(file);
    }
  };

  const removeFile = () => {
    setFormData(prev => ({ ...prev, fichier: null }));
    setFilePreview(null);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.numero_marche) newErrors.numero_marche = "Requis";
    if (!formData.objet) newErrors.objet = "Requis";
    if (!formData.date_reception) newErrors.date_reception = "Requis";
    if (!formData.agent_id) newErrors.agent_id = "Requis";
    if (user?.role === 'admin' && !formData.service) newErrors.service = "Requis";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    if (onSave) await onSave(formData);
    onClose();
  };

  // Filtrage par service puis par recherche
  const filteredAgentsByService = (agents || []).filter(agent => {
    if (!formData.service) return true;
    if (formData.service === 'SONABEL' && !agent.service) return true;
    return agent.service === formData.service;
  });
  const filteredAgents = filteredAgentsByService.filter(agent => {
    const search = String(agentSearchTerm || '').toLowerCase();
    const agentData = `${agent.nom || ''} ${agent.prenom || ''} ${agent.matricule || ''}`.toLowerCase();
    return agentData.includes(search);
  });

  const filteredProjetsByService = (projets || []).filter(projet => {
    if (!formData.service) return true;
    if (formData.service === 'SONABEL' && !projet.service) return true;
    return projet.service === formData.service;
  });
  const filteredProjets = filteredProjetsByService.filter(projet => {
    const search = String(projetSearchTerm || '').toLowerCase();
    return (projet.nom || '').toLowerCase().includes(search);
  });

  const getAgentLabel = (val) => {
    if (!val) return '';
    // Si c'est un ID numérique (stocké en tant que nombre ou string numérique)
    const isNumeric = !isNaN(parseFloat(val)) && isFinite(val);
    if (!isNumeric) return val;
    
    // Si c'est un nombre, c'est une sélection de la liste -> On cherche l'agent
    const agent = agents?.find(a => String(a.id) === String(val));
    if (agent) {
      return `${agent.nom} ${agent.prenom} [${agent.matricule}]`;
    }
    return val;
  };

  const getProjetLabel = (val) => {
    if (!val) return '';
    const isNumeric = !isNaN(parseFloat(val)) && isFinite(val);
    if (!isNumeric) return val;
    const projet = projets?.find(p => String(p.id) === String(val));
    return projet ? projet.nom : val;
  };

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title={initialData ? 'Modifier le PV' : 'Nouveau PROCÈS-VERBAL'}
      onSubmit={handleSubmit}
      icon={FileText}
      maxWidth="3xl"
    >
      <div className="space-y-6">
        {/* Section Identifiants */}
        <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
              <Info size={14} /> Références du Marché
            </h3>
            {user?.role === 'admin' && (
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase text-slate-400">Service :</span>
                <select
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  className={cn(
                    "px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-black uppercase focus:outline-none focus:ring-2 focus:ring-fleet/20",
                    errors.service && "border-rose-300"
                  )}
                >
                  <option value="">Sélectionner</option>
                  <option value="SONABEL">SONABEL</option>
                  <option value="PEDCEL">PEDCEL</option>
                </select>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 md:col-span-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Numéro de Marché *</label>
              <input
                type="text"
                name="numero_marche"
                value={formData.numero_marche}
                onChange={handleChange}
                className={cn(
                  "w-full px-3 py-2 bg-white border border-slate-200 rounded-[2rem] text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20",
                  errors.numero_marche && "border-rose-300"
                )}
                placeholder="PV-2024-XXX"
              />
              {errors.numero_marche && <p className="text-rose-500 text-[10px] font-bold mt-1 uppercase">{errors.numero_marche}</p>}
            </div>
            <div className="col-span-2 md:col-span-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Date de Réception *</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input
                  type="date"
                  name="date_reception"
                  value={formData.date_reception}
                  onChange={handleChange}
                  className={cn(
                    "w-full pl-10 pr-3 py-2 bg-white border border-slate-200 rounded-[2rem] text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20",
                    errors.date_reception && "border-rose-300"
                  )}
                />
              </div>
              {errors.date_reception && <p className="text-rose-500 text-[10px] font-bold mt-1 uppercase">{errors.date_reception}</p>}
            </div>
            <div className="col-span-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Objet du PV *</label>
              <input
                type="text"
                name="objet"
                value={formData.objet}
                onChange={handleChange}
                className={cn(
                  "w-full px-3 py-2 bg-white border border-slate-200 rounded-[2rem] text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20",
                  errors.objet && "border-rose-300"
                )}
                placeholder="Ex: ACQUISITION DE MATÉRIEL INFORMATIQUE"
              />
              {errors.objet && <p className="text-rose-500 text-[10px] font-bold mt-1 uppercase">{errors.objet}</p>}
            </div>
          </div>
        </div>

        {/* Section Intervenants */}
        <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
            <User size={14} /> Acteurs & Lieu
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <CustomSelect
              label="Agent Responsable *"
              value={formData.agent_id}
              displayValue={getAgentLabel(formData.agent_id)}
              onChange={(val) => setFormData(p => ({ ...p, agent_id: val }))}
              options={filteredAgents}
              searchTerm={agentSearchTerm}
              setSearchTerm={setAgentSearchTerm}
              isOpen={agentDropdownOpen}
              setIsOpen={setAgentDropdownOpen}
              placeholder="Saisir ou sélectionner..."
              error={errors.agent_id}
              onClear={() => setFormData(p => ({ ...p, agent_id: '' }))}
              dropdownClass="agent-dropdown"
            />
            <CustomSelect
              label="Projet Associé"
              value={formData.projet_id}
              displayValue={getProjetLabel(formData.projet_id)}
              onChange={(val) => setFormData(p => ({ ...p, projet_id: val }))}
              options={filteredProjets}
              searchTerm={projetSearchTerm}
              setSearchTerm={setProjetSearchTerm}
              isOpen={projetDropdownOpen}
              setIsOpen={setProjetDropdownOpen}
              placeholder="Saisir ou sélectionner..."
              onClear={() => setFormData(p => ({ ...p, projet_id: '' }))}
              dropdownClass="projet-dropdown"
            />
            <div className="col-span-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Lieu de Réception</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input
                  type="text"
                  name="lieu"
                  value={formData.lieu}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3 py-2 bg-white border border-slate-200 rounded-[2rem] text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
                  placeholder="Ex: MAGASIN CENTRAL SONABEL"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section Documents et Obs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
              <Upload size={14} /> Document Numérisé
            </h3>
            <div className="relative group">
              {filePreview ? (
                <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-[2rem]">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-fleet/10 flex items-center justify-center text-fleet">
                      <FileText size={16} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase truncate max-w-[120px]">
                        {filePreview.name || (typeof filePreview === 'string' ? filePreview : 'Document')}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={removeFile}
                    className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <label className="w-full h-24 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center gap-2 bg-white cursor-pointer hover:border-fleet/40 transition-all group">
                  <Upload size={20} className="text-slate-300 group-hover:text-fleet transition-colors" />
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-fleet transition-colors">Charger le PV</span>
                  <input type="file" className="hidden" onChange={handleFileChange} accept=".pdf" />
                </label>
              )}
            </div>
          </div>
          <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
              <Info size={14} /> Observations
            </h3>
            <textarea
              name="observations"
              value={formData.observations}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20 resize-none italic"
              placeholder="Notes complémentaires..."
            />
          </div>
        </div>
      </div>
    </FormModal>
  );
};

export default PvModal;
