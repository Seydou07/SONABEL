import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, User, MessageSquare } from 'lucide-react';
import ModernModal from '../../components/ModernModal';
import { cn } from '../../utils/cn';
import { labelClass, inputClass, Card, SectionTitle, SearchableSelect, textareaClass } from '../../components/form/FormFields';

const AffectationModal = ({ open, onClose, mode, initialData, agents, materiels, projets, unites, onSave }) => {
  const [formData, setFormData] = useState({
    agent_id: '',
    materiel_id: '',
    projet_id: '',
    unite_id: '',
    date_affectation: new Date().toISOString().split('T')[0],
    date_retour: '',
    commentaire: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData && mode !== 'add') {
      setFormData({
        agent_id: initialData.agent_id || '',
        materiel_id: initialData.materiel_id || '',
        projet_id: initialData.projet_id || '',
        unite_id: initialData.unite_id || '',
        date_affectation: initialData.date_affectation ? initialData.date_affectation.split('T')[0] : new Date().toISOString().split('T')[0],
        date_retour: initialData.date_retour ? initialData.date_retour.split('T')[0] : '',
        commentaire: initialData.commentaire || ''
      });
    } else {
      setFormData({
        agent_id: initialData?.agent_id || '',
        materiel_id: initialData?.materiel_id || '',
        projet_id: initialData?.projet_id || '',
        unite_id: initialData?.unite_id || '',
        date_affectation: new Date().toISOString().split('T')[0],
        date_retour: '',
        commentaire: ''
      });
    }
  }, [initialData, mode, open]);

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

  // Agents : no specific filter, just full list.
  const availableAgents = agents || [];

  // Projets : Must be 'en_cours'.
  const availableProjets = (projets || []).filter(projet => {
    const active = projet.statut === 'en_cours' || projet.statut === 'EN COURS';
    return active;
  });

  // Materiels : Must be available (no active affectations).
  const availableMateriels = (materiels || []).filter(mat => {
    const isAvailable = !(mat.Affectations?.length > 0 || mat.affectations?.length > 0);
    const isCurrentlyAssignedHere = String(initialData?.materiel_id) === String(mat.id);
    return isAvailable || isCurrentlyAssignedHere;
  });

  // Labels for SearchableSelect
  const getAgentLabel = (o) => `${o.nom} ${o.prenom}`;
  const getMaterielLabel = (o) => `${o.libelle} - ${o.numero_serie}`;
  const getUniteLabel = (o) => (o.sigle ? `${o.sigle} — ${o.nom}` : o.nom);

  const getAgentDisplay = (id) => {
    const item = agents?.find(m => String(m.id) === String(id));
    return item ? getAgentLabel(item) : '';
  };
  const getMaterielDisplay = (id) => {
    const item = materiels?.find(m => String(m.id) === String(id));
    return item ? getMaterielLabel(item) : '';
  };
  const getProjetDisplay = (id) => {
    const item = projets?.find(m => String(m.id) === String(id));
    return item ? item.nom : '';
  };
  const getUniteDisplay = (id) => {
    const item = unites?.find(m => String(m.id) === String(id));
    return item ? getUniteLabel(item) : '';
  };

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE AFFECTATION"
      maxWidth="4xl"
      className="max-h-[96vh]"
      icon={ArrowRightLeft}
      actions={
        <>
          <button
            onClick={onClose}
            type="button"
            className="h-10 px-8 text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 transition-colors"
          >
            ANNULER
          </button>
          <button
            onClick={handleSubmit}
            type="button"
            className="h-10 px-12 bg-fleet text-white rounded-xl text-[10px] font-bold uppercase tracking-wider shadow-xl shadow-fleet/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            ENREGISTRER
          </button>
        </>
      }
    >
      {errors.general && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-500/5 border border-rose-200 dark:border-rose-500/20 text-rose-600 text-[10px] font-bold uppercase tracking-wide">
          {errors.general}
        </div>
      )}

      <div className="p-2 space-y-5">
        <div className="grid grid-cols-1 gap-6 items-start">
          {/* ═══════════ 1. ACTEUR & MISSION ═══════════ */}
          <Card>
            <SectionTitle>Acteur & Mission</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SearchableSelect
                label="Agent Responsable"
                value={getAgentDisplay(formData.agent_id)}
                onChange={(value) => setFormData(prev => ({ ...prev, agent_id: value }))}
                options={availableAgents}
                getLabel={getAgentLabel}
                placeholder="Sélectionner l'agent..."
              />

              <SearchableSelect
                label="Projet de rattachement"
                value={getProjetDisplay(formData.projet_id)}
                onChange={(value) => setFormData(prev => ({ ...prev, projet_id: value }))}
                options={availableProjets}
                getLabel={(o) => o.nom}
                placeholder="Affecter à un projet..."
              />

              <div className="md:col-span-2">
                <SearchableSelect
                  label="Unité"
                  value={getUniteDisplay(formData.unite_id)}
                  onChange={(value) => setFormData(prev => ({ ...prev, unite_id: value }))}
                  options={unites || []}
                  getLabel={getUniteLabel}
                  placeholder="Affecter à une unité..."
                />
              </div>

              {formData.projet_id && selectedProjet && (
                <div className="md:col-span-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex justify-between animate-in fade-in slide-in-from-top-2">
                  <div className="text-center flex-1 border-r border-slate-200 dark:border-slate-700">
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">DÉBUT</p>
                    <p className="text-[10px] font-bold text-slate-900 dark:text-white uppercase">
                      {selectedProjet.date_debut ? new Date(selectedProjet.date_debut).toLocaleDateString('fr-FR') : '—'}
                    </p>
                  </div>
                  <div className="text-center flex-1">
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">FIN PRÉVUE</p>
                    <p className="text-[10px] font-bold text-slate-900 dark:text-white uppercase">
                      {selectedProjet.date_fin ? new Date(selectedProjet.date_fin).toLocaleDateString('fr-FR') : '—'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* ═══════════ 2. ÉQUIPEMENT & DATES ═══════════ */}
          <Card>
            <SectionTitle>Équipement & Dates</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <SearchableSelect
                  label="Choisir un matériel"
                  value={getMaterielDisplay(formData.materiel_id)}
                  onChange={(value) => setFormData(prev => ({ ...prev, materiel_id: value }))}
                  options={availableMateriels}
                  getLabel={getMaterielLabel}
                  placeholder="Rechercher par S/N ou Libellé..."
                />
              </div>

              <div className="group">
                <label className={labelClass}>Date Début *</label>
                <input
                  type="date"
                  name="date_affectation"
                  value={formData.date_affectation}
                  onChange={handleChange}
                  className={cn(inputClass(false), "text-xs")}
                />
              </div>
              <div className="group">
                <label className={labelClass}>Date Retour</label>
                <input
                  type="date"
                  name="date_retour"
                  value={formData.date_retour}
                  onChange={handleChange}
                  className={cn(inputClass(false), "text-xs")}
                />
              </div>

              <div className="group md:col-span-2">
                <label className={labelClass}>Observations & Notes</label>
                <textarea
                  name="commentaire"
                  value={formData.commentaire}
                  onChange={handleChange}
                  rows={4}
                  className={textareaClass}
                  placeholder="Détails sur l'état de remise, accessoires fournis ou conditions spécifiques..."
                />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </ModernModal>
  );
};

export default AffectationModal;
