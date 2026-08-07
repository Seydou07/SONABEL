// pages/projets/ProjetModal.jsx — Vue détaillée avec agents + matériels dynamiques
import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Calendar, DollarSign, Building, Package, User, FileText } from 'lucide-react';
import api from '../../services/api';
import ModernModal from '../../components/ModernModal';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';
import { labelClass, inputClass, Card, SectionTitle, SearchableSelect, textareaClass, DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const ProjetModal = ({ open, onClose, initialData, mode, onSave, unites }) => {
  const [formData, setFormData] = useState({
    nom: '', description: '', date_debut: '', date_fin: '',
    statut: 'en_cours', budget: '', unite_id: ''
  });
  const [errors, setErrors] = useState({});
  const [projetDetail, setProjetDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    if (open) {
      if (initialData && mode !== 'add') {
        setFormData({
          nom: initialData.nom || '', description: initialData.description || '',
          date_debut: initialData.date_debut || '', date_fin: initialData.date_fin || '',
          statut: initialData.statut || 'en_cours', budget: initialData.budget || '',
          unite_id: initialData.unite_id || ''
        });
        if (mode === 'view' && initialData.id) loadProjetDetail(initialData.id);
      } else {
        resetForm();
        setProjetDetail(null);
      }
    }
  }, [initialData, mode, open]);

  const loadProjetDetail = async (id) => {
    setLoadingDetail(true);
    try {
      const res = await api.get(`/projets/${id}`);
      setProjetDetail(res.data);
    } catch (e) { console.error('Erreur chargement détails projet:', e); }
    finally { setLoadingDetail(false); }
  };

  const resetForm = () => {
    setFormData({ nom: '', description: '', date_debut: '', date_fin: '', statut: 'en_cours', budget: '', unite_id: '' });
    setErrors({});
  };

  const getUniteLabel = (id) => {
    if (!id) return '—';
    const unite = (unites || []).find(u => String(u.id) === String(id));
    return unite ? unite.sigle || unite.nom : id;
  };

  const getUniteDisplay = (id) => {
    const unite = (unites || []).find(u => String(u.id) === String(id));
    return unite ? (unite.sigle ? `${unite.sigle} — ${unite.nom}` : unite.nom) : '';
  };

  const STATUT_OPTIONS = [
    { id: 'en_cours', nom: 'En cours' },
    { id: 'termine', nom: 'Terminé' },
    { id: 'suspendu', nom: 'Suspendu' },
    { id: 'annule', nom: 'Annulé' }
  ];

  const getStatutLabel = (id) => {
    const s = STATUT_OPTIONS.find(o => o.id === id);
    return s ? s.nom : '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const validateForm = () => {
    const e = {};
    if (!formData.nom.trim()) e.nom = 'Le nom est requis';
    if (!formData.date_debut) e.date_debut = 'Requise';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    if (onSave) await onSave(formData);
    onClose();
  };

  const getStatutStyle = (s) => {
    const m = {
      'en_cours': { label: 'En cours', bg: 'bg-fleet/10', text: 'text-fleet' },
      'termine': { label: 'Terminé', bg: 'bg-green-100', text: 'text-green-700' },
      'suspendu': { label: 'Suspendu', bg: 'bg-amber-100', text: 'text-amber-700' },
      'annule': { label: 'Annulé', bg: 'bg-red-100', text: 'text-red-700' }
    };
    return m[s] || { label: s, bg: 'bg-slate-100', text: 'text-slate-600' };
  };

  // ─── VIEW MODE ─────────────────────────────────────────
  if (mode === 'view') {
    const detail = projetDetail || initialData;
    const agents = detail?.agents || [];
    const affectations = (detail?.affectations || []).filter(aff => aff.materiel_id || aff.Materiel);
    const statut = getStatutStyle(formData.statut);
    const budget = formData.budget ? `${parseFloat(formData.budget).toLocaleString('fr-FR')} FCFA` : '—';

    return (
      <ModernModal
        open={open}
        onClose={onClose}
        title="FICHE PROJET"
        icon={Building}
        maxWidth="4xl"
        actions={<FermerButton onClick={onClose} />}
      >
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-6">
              <div className="w-24 h-24 rounded-2xl bg-fleet/10 border-2 border-fleet/20 flex items-center justify-center shrink-0">
                <Building size={36} className="text-fleet" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">Projet Sectoriel</p>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight">
                  {formData.nom || '—'}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  <Badge className={cn("h-8 text-xs font-bold uppercase tracking-wider border px-4 rounded-lg", statut.bg, statut.text)}>
                    {statut.label}
                  </Badge>
                  <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-fleet/10 text-fleet border border-fleet/20 px-4 rounded-lg">
                    <DollarSign size={13} className="mr-1.5" /> {budget}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <DetailCard title="Informations Administratives">
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row label="Date Lancement" value={formData.date_debut ? new Date(formData.date_debut).toLocaleDateString('fr-FR') : '—'} />
                <Row label="Statut" value={statut.label} />
              </div>
              <div>
                <Row label="Échéance Prévue" value={formData.date_fin ? new Date(formData.date_fin).toLocaleDateString('fr-FR') : '—'} />
                <Row label="Unité" value={getUniteLabel(formData.unite_id)} />
              </div>
            </div>
          </DetailCard>

          <DetailCard title="Objectifs & Périmètre">
            <div className="px-6 py-5">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
                {formData.description || "Aucune description technique spécifiée pour ce projet."}
              </p>
            </div>
          </DetailCard>

          <DetailCard title={`Ressources Humaines (${agents.length})`}>
            {agents.length > 0 ? (
              <div className="px-6 py-4 space-y-2">
                {agents.map(agent => (
                  <div key={agent.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0 group">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-fleet/10 text-fleet flex items-center justify-center text-xs font-bold uppercase">
                        {agent.nom?.charAt(0)}{agent.prenom?.charAt(0)}
                      </div>
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">{agent.nom} {agent.prenom}</span>
                    </div>
                    <span className="text-xs font-medium text-slate-500">{agent.matricule}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-6 py-10 text-center">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Aucun agent affecté</p>
              </div>
            )}
          </DetailCard>

          <DetailCard title={`Parc Matériel (${affectations.length})`}>
            {affectations.length > 0 ? (
              <div className="px-6 py-4 space-y-2">
                {affectations.map(aff => (
                  <div key={aff.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0 group">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-fleet/10 text-fleet flex items-center justify-center shrink-0">
                        <Package size={15} />
                      </div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white uppercase truncate max-w-[220px]">{aff.Materiel?.libelle || '—'}</span>
                    </div>
                    <span className="font-mono text-xs font-bold text-fleet">{aff.Materiel?.numero_serie || '—'}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-6 py-10 text-center">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Aucun matériel listé</p>
              </div>
            )}
          </DetailCard>
        </div>
      </ModernModal>
    );
  }

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Nouveau Projet' : 'Modification du Projet'}
      icon={Building}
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
          {/* ═══════════ 1. IDENTITÉ & STRATÉGIE ═══════════ */}
          <Card>
            <SectionTitle>Identité & Stratégie</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="group">
                <label className={labelClass}>Nom du projet *</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  className={inputClass(errors.nom)}
                  placeholder="Ex: EXTENSION RÉSEAU NORD"
                />
                {errors.nom && <p className="text-rose-500 text-xs mt-2">{errors.nom}</p>}
              </div>

              <SearchableSelect
                label="État actuel"
                value={getStatutLabel(formData.statut)}
                onChange={(value) => {
                  setFormData(p => ({ ...p, statut: value }));
                  if (errors.statut) setErrors(p => ({ ...p, statut: '' }));
                }}
                options={STATUT_OPTIONS}
                placeholder="Choisir un état..."
              />

              <div className="group md:col-span-2">
                <label className={labelClass}>Notes & Objectifs</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className={textareaClass}
                  placeholder="Détails techniques et périmètre d'exécution..."
                />
              </div>
            </div>
          </Card>

          {/* ═══════════ 2. ÉCHÉANCIER & BUDGET ═══════════ */}
          <Card>
            <SectionTitle>Échéancier & Budget</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="group">
                <label className={labelClass}>Date de Lancement *</label>
                <input
                  type="date"
                  name="date_debut"
                  value={formData.date_debut}
                  onChange={handleChange}
                  className={cn(inputClass(errors.date_debut), "text-xs")}
                />
                {errors.date_debut && <p className="text-rose-500 text-xs mt-2">{errors.date_debut}</p>}
              </div>
              <div className="group">
                <label className={labelClass}>Date de Livraison</label>
                <input
                  type="date"
                  name="date_fin"
                  value={formData.date_fin}
                  onChange={handleChange}
                  className={cn(inputClass(false), "text-xs")}
                />
              </div>

              <div className="group">
                <label className={labelClass}>Budget Prévisionnel (FCFA)</label>
                <div className="relative">
                  <input
                    type="number"
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    className={cn(inputClass(false), "pr-16")}
                    placeholder="0.00"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">FCFA</span>
                </div>
              </div>

              <SearchableSelect
                label="Unité"
                value={getUniteDisplay(formData.unite_id)}
                onChange={(value) => setFormData(p => ({ ...p, unite_id: value }))}
                options={unites || []}
                placeholder="Rechercher une unité..."
              />
            </div>
          </Card>
        </div>
      </div>
    </ModernModal>
  );
};

export default ProjetModal;

