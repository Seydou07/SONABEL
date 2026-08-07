import React, { useState, useEffect } from 'react';
import ModernModal from '../../components/ModernModal';
import { FileText, MapPin, Upload, Trash2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { labelClass, inputClass, Card, SectionTitle, SearchableSelect, textareaClass } from '../../components/form/FormFields';

const PvModal = ({ open, onClose, initialData, onSave, agents, projets, unites, user }) => {
  const [formData, setFormData] = useState({
    numero_marche: '',
    objet: '',
    date_reception: '',
    lieu: '',
    observations: '',
    agent_id: '',
    projet_id: '',
    unite_id: '',
    fichier: null
  });

  const [errors, setErrors] = useState({});
  const [filePreview, setFilePreview] = useState(null);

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
        unite_id: initialData.unite_id || '',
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
        unite_id: '',
        fichier: null
      });
      setFilePreview(null);
    }
    setErrors({});
  }, [initialData, open, user]);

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
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    if (onSave) await onSave(formData);
    onClose();
  };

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

  const getUniteLabel = (val) => {
    if (!val) return '';
    const isNumeric = !isNaN(parseFloat(val)) && isFinite(val);
    if (!isNumeric) return val;
    const unite = unites?.find(u => String(u.id) === String(val));
    return unite ? (unite.sigle ? `${unite.sigle} — ${unite.nom}` : unite.nom) : val;
  };

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE PV"
      icon={FileText}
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
            className="h-10 px-12 bg-fleet text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-xl shadow-fleet/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            ENREGISTRER
          </button>
        </>
      }
    >
      <div className="p-2 space-y-5">
        <div className="grid grid-cols-1 gap-6 items-start">
          {/* ═══════════ 1. RÉFÉRENCES ADMINISTRATIVES ═══════════ */}
          <Card>
            <SectionTitle>Références Administratives</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="group">
                <label className={labelClass}>Objet du Procès-Verbal *</label>
                <input
                  type="text"
                  name="objet"
                  value={formData.objet}
                  onChange={handleChange}
                  className={inputClass(errors.objet)}
                  placeholder="Ex: ACQUISITION DE MATÉRIEL INFORMATIQUE..."
                />
                {errors.objet && <p className="text-rose-500 text-xs mt-2">{errors.objet}</p>}
              </div>

              <div className="group">
                <label className={labelClass}>N° de Marché / Référence *</label>
                <input
                  type="text"
                  name="numero_marche"
                  value={formData.numero_marche}
                  onChange={handleChange}
                  className={inputClass(errors.numero_marche)}
                  placeholder="PV-2024-XXX"
                />
                {errors.numero_marche && <p className="text-rose-500 text-xs mt-2">{errors.numero_marche}</p>}
              </div>

              <div className="group">
                <label className={labelClass}>Date de Réception *</label>
                <input
                  type="date"
                  name="date_reception"
                  value={formData.date_reception}
                  onChange={handleChange}
                  className={cn(inputClass(errors.date_reception), "text-xs")}
                />
                {errors.date_reception && <p className="text-rose-500 text-xs mt-2">{errors.date_reception}</p>}
              </div>

              <div className="group">
                <label className={labelClass}>Magasin / Lieu de Réception</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                  <input
                    type="text"
                    name="lieu"
                    value={formData.lieu}
                    onChange={handleChange}
                    className={cn(inputClass(false), "pl-10")}
                    placeholder="Ex: MAGASIN CENTRAL SONABEL..."
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* ═══════════ 2. INTERVENANTS & LOCALISATION ═══════════ */}
          <Card>
            <SectionTitle>Intervenants & Liens</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SearchableSelect
                label="Agent Signataire *"
                value={getAgentLabel(formData.agent_id)}
                onChange={(val) => {
                  setFormData(p => ({ ...p, agent_id: val }));
                  if (errors.agent_id) setErrors(p => ({ ...p, agent_id: '' }));
                }}
                options={agents || []}
                getLabel={(o) => `${o.nom} ${o.prenom} [${o.matricule}]`}
                placeholder="Sélectionner le signataire..."
                error={errors.agent_id}
                onClear={() => setFormData(p => ({ ...p, agent_id: '' }))}
              />

              <SearchableSelect
                label="Projet Source"
                value={getProjetLabel(formData.projet_id)}
                onChange={(val) => setFormData(p => ({ ...p, projet_id: val }))}
                options={projets || []}
                getLabel={(o) => o.nom}
                placeholder="Lier à un projet..."
                onClear={() => setFormData(p => ({ ...p, projet_id: '' }))}
              />

              <SearchableSelect
                label="Unité"
                value={getUniteLabel(formData.unite_id)}
                onChange={(val) => setFormData(p => ({ ...p, unite_id: val }))}
                options={unites || []}
                getLabel={(o) => (o.sigle ? `${o.sigle} — ${o.nom}` : o.nom)}
                placeholder="Lier à une unité..."
                onClear={() => setFormData(p => ({ ...p, unite_id: '' }))}
              />

              <div className="group">
                <label className={labelClass}>Observations</label>
                <textarea
                  name="observations"
                  value={formData.observations}
                  onChange={handleChange}
                  rows={4}
                  className={textareaClass}
                  placeholder="Notes confidentielles ou techniques sur la réception..."
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Scan du document */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
          <SectionTitle>Scan du Document</SectionTitle>
          <div className="relative group">
            {filePreview ? (
              <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl group transition-all shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-fleet/10 flex items-center justify-center text-fleet group-hover:scale-110 transition-transform">
                    <FileText size={20} />
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-sm font-medium truncate max-w-[150px] text-slate-900 dark:text-white">
                      {filePreview.name || (typeof filePreview === 'string' ? filePreview.split('/').pop() : 'Document')}
                    </span>
                    <span className="text-xs font-medium text-emerald-500 mt-0.5">Fichier prêt</span>
                  </div>
                </div>
                <button
                  onClick={removeFile}
                  className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ) : (
              <label className="w-full h-24 border-2 border-dashed border-slate-900 dark:border-slate-600 rounded-2xl flex flex-col items-center justify-center gap-2 bg-white dark:bg-slate-950 cursor-pointer hover:border-fleet hover:bg-slate-50 dark:hover:bg-slate-900 transition-all group overflow-hidden relative">
                <Upload size={22} className="text-slate-300 group-hover:text-fleet transition-all group-hover:-translate-y-1" />
                <span className="text-sm font-medium text-slate-400 group-hover:text-fleet transition-colors">Charger le PV (PDF)</span>
                <input type="file" className="hidden" onChange={handleFileChange} accept=".pdf" />
              </label>
            )}
          </div>
        </div>
      </div>
    </ModernModal>
  );
};

export default PvModal;
