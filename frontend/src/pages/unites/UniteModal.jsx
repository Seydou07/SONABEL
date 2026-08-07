import React, { useState, useEffect } from 'react';
import ModernModal from '../../components/ModernModal';
import { cn } from '../../utils/cn';
import { Badge } from '../../components/ui/Badge';
import { Building2, Code, Type, ChevronDown, X, Check } from 'lucide-react';
import { labelClass, inputClass, Card, SectionTitle, textareaClass, DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const TYPE_UNITE_OPTIONS = [
  { value: 'direction', label: 'Direction' },
  { value: 'service', label: 'Service' },
  { value: 'departement', label: 'Département' },
  { value: 'division', label: 'Division' },
  { value: 'cellule', label: 'Cellule' },
  { value: 'pole', label: 'Pôle' },
  { value: 'autre', label: 'Autre' }
];

const UniteModal = ({ open, onClose, initialData, mode, onSave, unites }) => {
  const [formData, setFormData] = useState({
    code: '',
    nom: '',
    sigle: '',
    description: '',
    type_unite: '',
    sous_unites_ids: []
  });

  const [errors, setErrors] = useState({});
  const [typeSearch, setTypeSearch] = useState('');
  const [subSearch, setSubSearch] = useState('');
  const [typeOpen, setTypeOpen] = useState(false);
  const [subOpen, setSubOpen] = useState(false);

  useEffect(() => {
    if (initialData && mode !== 'add') {
      const existingSubIds = (initialData.sousUnites || []).map(u => u.id);
      setFormData({
        code: initialData.code || '',
        nom: initialData.nom || '',
        sigle: initialData.sigle || '',
        description: initialData.description || '',
        type_unite: initialData.type_unite || '',
        sous_unites_ids: existingSubIds
      });
      setTypeSearch(initialData.type_unite ? (TYPE_UNITE_OPTIONS.find(o => o.value === initialData.type_unite)?.label || initialData.type_unite) : '');
    } else {
      setFormData({ code: '', nom: '', sigle: '', description: '', type_unite: '', sous_unites_ids: [] });
      setTypeSearch('');
    }
    setErrors({});
    setSubSearch('');
  }, [initialData, mode, open]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (typeOpen && !event.target.closest('.type-dropdown')) setTypeOpen(false);
      if (subOpen && !event.target.closest('.sub-dropdown')) setSubOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [typeOpen, subOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.code.trim()) newErrors.code = 'Le code est requis';
    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    const dataToSend = {
      ...formData,
      type_unite: formData.type_unite || typeSearch
    };
    if (onSave) await onSave(dataToSend);
    onClose();
  };

  const selectType = (val, label) => {
    setFormData(prev => ({ ...prev, type_unite: val }));
    setTypeSearch(label);
    setTypeOpen(false);
  };

  const toggleSubUnite = (id) => {
    setFormData(prev => {
      const exists = prev.sous_unites_ids.includes(id);
      return {
        ...prev,
        sous_unites_ids: exists ? prev.sous_unites_ids.filter(x => x !== id) : [...prev.sous_unites_ids, id]
      };
    });
  };

  const removeSubUnite = (id) => {
    setFormData(prev => ({
      ...prev,
      sous_unites_ids: prev.sous_unites_ids.filter(x => x !== id)
    }));
  };

  const filteredTypes = TYPE_UNITE_OPTIONS.filter(o =>
    o.label.toLowerCase().includes(typeSearch.toLowerCase()) ||
    o.value.toLowerCase().includes(typeSearch.toLowerCase())
  );

  const filteredSubs = (unites || [])
    .filter(u => !initialData || u.id !== initialData.id)
    .filter(u =>
      u.nom.toLowerCase().includes(subSearch.toLowerCase()) ||
      (u.sigle && u.sigle.toLowerCase().includes(subSearch.toLowerCase())) ||
      u.code.toLowerCase().includes(subSearch.toLowerCase())
    );

  const getTypeLabel = (val) => {
    const opt = TYPE_UNITE_OPTIONS.find(o => o.value === (val || typeSearch));
    return opt ? opt.label : (val || typeSearch || '—');
  };

  const getParentInfo = () => {
    if (!initialData?.parent) return null;
    return initialData.parent;
  };

  if (mode === 'view') {
    const parent = getParentInfo();
    const sousUnites = initialData?.sousUnites || [];
    return (
      <ModernModal open={open} onClose={onClose} title="FICHE UNITÉ" icon={Building2} maxWidth="4xl"
        actions={<FermerButton onClick={onClose} />}
      >
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-6">
              <div className="w-24 h-24 rounded-2xl bg-fleet/10 border-2 border-fleet/20 flex items-center justify-center shrink-0">
                <Building2 size={36} className="text-fleet" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">{formData.code || 'Désignation de l\'unité'}</p>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight">
                  {formData.nom || '—'}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  {formData.sigle && (
                    <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-fleet/10 text-fleet border border-fleet/20 px-4 rounded-lg">
                      {formData.sigle}
                    </Badge>
                  )}
                  <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-4 rounded-lg">
                    {getTypeLabel(formData.type_unite)}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <DetailCard title="Informations">
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row label="Code" value={formData.code} />
                <Row label="Sigle" value={formData.sigle} />
              </div>
              <div>
                <Row label="Type" value={getTypeLabel(formData.type_unite)} />
                <Row label="Unité parente" value={parent ? (parent.sigle || parent.nom) : '—'} />
                <Row label="Sous-unités" value={sousUnites.length} />
              </div>
            </div>
          </DetailCard>

          <DetailCard title="Description">
            <div className="px-6 py-5">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
                {formData.description || "Aucune description."}
              </p>
            </div>
          </DetailCard>

          {sousUnites.length > 0 && (
            <DetailCard title={`Sous-unités rattachées (${sousUnites.length})`}>
              <div className="px-6 py-4 space-y-2 max-h-[300px] overflow-y-auto no-scrollbar">
                {sousUnites.map(u => (
                  <div key={u.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0 group">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-fleet/10 text-fleet flex items-center justify-center text-xs font-bold uppercase">
                        {u.nom?.charAt(0)}{u.nom?.charAt(1) || ''}
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white block leading-tight">{u.nom}</span>
                        {u.sigle && <span className="text-xs font-medium text-slate-500">{u.sigle}</span>}
                      </div>
                    </div>
                    <span className="text-xs font-medium text-slate-500">{u.code}</span>
                  </div>
                ))}
              </div>
            </DetailCard>
          )}
        </div>
      </ModernModal>
    );
  }

  return (
    <ModernModal open={open} onClose={onClose} title="FICHE UNITÉ" icon={Building2} maxWidth="4xl" className="max-h-[96vh]"
      actions={
        <>
          <button onClick={onClose} type="button" className="h-10 px-8 text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 transition-colors">ANNULER</button>
          <button onClick={handleSubmit} type="button" className="h-10 px-12 bg-fleet text-white rounded-xl text-[10px] font-bold uppercase tracking-wider shadow-xl shadow-fleet/20 hover:scale-[1.02] active:scale-95 transition-all">ENREGISTRER</button>
        </>
      }
    >
      <div className="p-2 space-y-5">
        <div className="grid grid-cols-1 gap-6 items-start">
          {/* ═══════════ 1. IDENTITÉ ═══════════ */}
          <Card>
            <SectionTitle>Identité</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="group">
                <label className={labelClass}>Code *</label>
                <div className="relative">
                  <Code className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-fleet transition-colors" size={16} />
                  <input type="text" name="code" value={formData.code} onChange={handleChange}
                    className={cn(inputClass(errors.code), "pl-10")}
                    placeholder="Ex: DSI, DAF, DRH..." />
                </div>
                {errors.code && <p className="text-rose-500 text-[9px] font-bold mt-2 uppercase ml-1">{errors.code}</p>}
              </div>

              <div className="group">
                <label className={labelClass}>Sigle</label>
                <input type="text" name="sigle" value={formData.sigle} onChange={handleChange}
                  className={inputClass(false)}
                  placeholder="Ex: DSI" />
              </div>

              <div className="group">
                <label className={labelClass}>Nom de l'Unité *</label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-fleet transition-colors" size={16} />
                  <input type="text" name="nom" value={formData.nom} onChange={handleChange}
                    className={cn(inputClass(errors.nom), "pl-10")}
                    placeholder="Ex: Direction des Systèmes d'Information" />
                </div>
                {errors.nom && <p className="text-rose-500 text-[9px] font-bold mt-2 uppercase ml-1">{errors.nom}</p>}
              </div>

              {/* Type d'unité - recherche libre */}
              <div className="type-dropdown relative group">
                <label className={labelClass}>Type d'unité</label>
                <div className="relative">
                  <Type className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={16} />
                  <input type="text" value={typeSearch} onChange={(e) => { setTypeSearch(e.target.value); setFormData(prev => ({ ...prev, type_unite: '' })); if (!typeOpen) setTypeOpen(true); }}
                    onFocus={() => setTypeOpen(true)} placeholder="Ex: service, direction..."
                    className={cn(inputClass(false), "pl-10 pr-10")} />
                  <ChevronDown onClick={() => setTypeOpen(!typeOpen)} className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 cursor-pointer" />
                </div>
                {typeOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 min-w-[320px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-[100001] overflow-hidden overflow-y-auto max-h-48 no-scrollbar">
                    <div className="p-1">
                      {filteredTypes.length > 0 ? filteredTypes.map(opt => (
                        <button key={opt.value} type="button" onClick={() => selectType(opt.value, opt.label)}
                          className="w-full px-4 py-3 text-left hover:bg-fleet hover:text-white transition-all rounded-xl flex items-center justify-between group">
                          <span className="text-[10px] font-bold text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-white transition-colors">{opt.label}</span>
                        </button>
                      )) : (
                        <div className="px-4 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center italic">Aucune correspondance</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* ═══════════ 2. ORGANISATION ═══════════ */}
          <Card>
            <SectionTitle>Organisation</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Sous-unités - multi-select */}
              <div className="sub-dropdown relative group md:col-span-2">
                <label className={labelClass}>Sous-unités</label>

                {formData.sous_unites_ids.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {formData.sous_unites_ids.map(id => {
                      const u = unites?.find(u => u.id === id);
                      return u ? (
                        <span key={id} className="inline-flex items-center gap-2 px-3.5 py-2 bg-fleet/10 text-fleet border border-fleet/20 rounded-xl text-[10px] font-bold uppercase tracking-tight">
                          {u.sigle || u.nom}
                          <button type="button" onClick={() => removeSubUnite(id)} className="hover:text-red-500 transition-colors"><X size={13} /></button>
                        </span>
                      ) : null;
                    })}
                  </div>
                )}

                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={16} />
                  <input type="text" value={subSearch} onChange={(e) => { setSubSearch(e.target.value); if (!subOpen) setSubOpen(true); }}
                    onFocus={() => setSubOpen(true)}
                    placeholder={formData.sous_unites_ids.length > 0 ? "Ajouter une sous-unité..." : "Sélectionner des sous-unités..."}
                    className={cn(inputClass(false), "pl-10 pr-10")} />
                  <ChevronDown onClick={() => setSubOpen(!subOpen)} className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 cursor-pointer" />
                </div>

                {subOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 min-w-[320px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-[100001] overflow-hidden overflow-y-auto max-h-48 no-scrollbar">
                    <div className="p-1">
                      {filteredSubs.length > 0 ? filteredSubs.map(u => {
                        const isSelected = formData.sous_unites_ids.includes(u.id);
                        return (
                          <button key={u.id} type="button" onClick={() => toggleSubUnite(u.id)}
                            className={cn("w-full px-4 py-3 text-left hover:bg-fleet hover:text-white transition-all rounded-xl flex items-center justify-between gap-2 group", isSelected && "bg-fleet/10")}>
                            <div>
                              <span className={cn("text-[10px] font-bold uppercase tracking-tight block", isSelected ? "text-fleet" : "text-slate-900 dark:text-white group-hover:text-white")}>{u.nom}</span>
                              <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider group-hover:text-white/70">{u.code} {u.sigle ? `| ${u.sigle}` : ''}</span>
                            </div>
                            {isSelected && (
                              <div className="w-5 h-5 rounded-md bg-fleet flex items-center justify-center shrink-0"><Check size={12} className="text-white" /></div>
                            )}
                          </button>
                        );
                      }) : (
                        <div className="px-4 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center italic">Aucune correspondance</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="group md:col-span-2">
                <label className={labelClass}>Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} rows={5}
                  className={textareaClass}
                  placeholder="Description de l'unité..." />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </ModernModal>
  );
};

export default UniteModal;
