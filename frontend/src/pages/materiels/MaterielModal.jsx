// pages/materiels/MaterielModal.jsx
import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Computer, Tag, Calendar, DollarSign } from 'lucide-react';
import { cn } from '../../utils/cn';
import ModernModal from '../../components/ModernModal';
import { Badge } from '../../components/ui/Badge';
import { labelClass, inputClass, Card, SectionTitle, SearchableSelect, textareaClass } from '../../components/form/FormFields';

const MaterielModal = ({ open, onClose, initialData, mode, onSave, types, etats, localisations, marques, projets, unites }) => {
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
    id_projet: '',
    unite_id: ''
  });

  const [errors, setErrors] = useState({});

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
          id_projet: initialData.id_projet || '',
          unite_id: initialData.unite_id || ''
        });
      } else {
        resetForm();
      }
    }
  }, [open, initialData, mode]);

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
      id_projet: '',
      unite_id: ''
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

  // Fonctions pour récupérer les labels
  const getTypeLabel = (typeId) => {
    if (!typeId) return '';
    const type = (types || []).find(t => String(t.id) === String(typeId));
    return type ? type.nom : typeId;
  };

  const getMarqueLabel = (marqueId) => {
    if (!marqueId) return '';
    const marque = (marques || []).find(m => String(m.id) === String(marqueId));
    return marque ? marque.nom : marqueId;
  };

  const getEtatLabel = (etatId) => {
    if (!etatId) return '';
    const etat = (etats || []).find(e => String(e.id) === String(etatId));
    return etat ? etat.libelle || etat.nom : etatId;
  };

  const getLocalisationLabel = (localisationId) => {
    if (!localisationId) return '';
    const localisation = (localisations || []).find(l => String(l.id) === String(localisationId));
    return localisation ? localisation.nom : localisationId;
  };

  const getProjetLabel = (projetId) => {
    if (!projetId) return '';
    const projet = (projets || []).find(p => String(p.id) === String(projetId));
    return projet ? projet.nom : '';
  };

  const getUniteLabel = (uniteId) => {
    if (!uniteId) return '';
    const unite = (unites || []).find(u => String(u.id) === String(uniteId));
    return unite ? (unite.sigle ? `${unite.sigle} — ${unite.nom}` : unite.nom) : uniteId;
  };

  // Mode AFFICHAGE (vue détaillée)
  if (mode === 'view') {
    return (
      <ModernModal
        open={open}
        onClose={onClose}
        title="FICHE MATÉRIEL"
        icon={Computer}
        maxWidth="4xl"
        actions={<FermerButton onClick={onClose} />}
      >
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-6">
              <div className="w-24 h-24 rounded-2xl bg-fleet/10 border-2 border-fleet/20 flex items-center justify-center shrink-0">
                <Computer size={36} className="text-fleet" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2 flex items-center gap-2">
                  <Tag size={13} /> {getTypeLabel(formData.type_id)} • SN : {formData.numero_serie}
                </p>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight">
                  {formData.libelle || 'Désignation Inconnue'}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-fleet/10 text-fleet border border-fleet/20 px-4 rounded-lg">
                    {getEtatLabel(formData.etat_id)}
                  </Badge>
                  <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-4 rounded-lg">
                    {getLocalisationLabel(formData.localisation_id)}
                  </Badge>
                  {getUniteLabel(formData.unite_id) && (
                    <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-4 rounded-lg">
                      {getUniteLabel(formData.unite_id)}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>

          <DetailCard title="Spécificités & Description">
            <div className="px-6 py-5">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
                {formData.description || "Aucune spécification technique détaillée n'a été renseignée pour cet équipement."}
              </p>
            </div>
          </DetailCard>

          <DetailCard title="Configuration & Origine">
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row label="Marque / Constructeur" value={getMarqueLabel(formData.marque_id)} />
                <Row label="Catégorie" value={getTypeLabel(formData.type_id)} />
              </div>
              <div>
                <Row label="Localisation" value={getLocalisationLabel(formData.localisation_id)} />
                <Row label="Unité" value={getUniteLabel(formData.unite_id) || '—'} />
              </div>
            </div>
          </DetailCard>

          <DetailCard title="Données d'Acquisition">
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row label="Entrée en Stock" value={formData.date_acquisition ? new Date(formData.date_acquisition).toLocaleDateString('fr-FR') : '—'} />
              </div>
              <div>
                <Row label="Valeur Estimée" value={formData.valeur ? `${parseFloat(formData.valeur).toLocaleString('fr-FR')} FCFA` : '—'} />
              </div>
            </div>
          </DetailCard>

          <DetailCard title="Affectation Actuelle">
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row label="Projet / Mission" value={getProjetLabel(formData.id_projet) || 'Stock Central'} />
              </div>
            </div>
          </DetailCard>
        </div>
      </ModernModal>
    );
  }

  // Mode AJOUT / MODIFICATION
  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Référencement Matériel' : 'Mise à jour Matériel'}
      icon={Computer}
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
          {/* ═══════════ 1. IDENTITÉ TECHNIQUE ═══════════ */}
          <Card>
            <SectionTitle>Identité Technique</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="group">
                <label className={labelClass}>Libellé / Désignation *</label>
                <input
                  type="text"
                  name="libelle"
                  value={formData.libelle}
                  onChange={handleChange}
                  className={inputClass(errors.libelle)}
                  placeholder="Ex: UNITÉ CENTRALE HP ELITEDESK"
                />
                {errors.libelle && <p className="text-rose-500 text-xs mt-2">{errors.libelle}</p>}
              </div>

              <div className="group">
                <label className={labelClass}>Numéro de Série (S/N) *</label>
                <input
                  type="text"
                  name="numero_serie"
                  value={formData.numero_serie}
                  onChange={handleChange}
                  className={inputClass(errors.numero_serie)}
                  placeholder="Ex: ABC-12345-XYZ"
                />
                {errors.numero_serie && <p className="text-rose-500 text-xs mt-2">{errors.numero_serie}</p>}
              </div>

              <SearchableSelect
                label="Nature / Type *"
                value={getTypeLabel(formData.type_id)}
                onChange={(value) => {
                  setFormData(prev => ({ ...prev, type_id: value }));
                  if (errors.type_id) setErrors(prev => ({ ...prev, type_id: '' }));
                }}
                options={types || []}
                placeholder="Rechercher un type..."
              />

              <SearchableSelect
                label="État de Marche *"
                value={getEtatLabel(formData.etat_id)}
                onChange={(value) => {
                  setFormData(prev => ({ ...prev, etat_id: value }));
                  if (errors.etat_id) setErrors(prev => ({ ...prev, etat_id: '' }));
                }}
                options={etats || []}
                placeholder="Rechercher un état..."
              />
            </div>
          </Card>

          {/* ═══════════ 2. CLASSIFICATION & LOCALISATION ═══════════ */}
          <Card>
            <SectionTitle>Classification & Localisation</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SearchableSelect
                label="Marque / Constructeur *"
                value={getMarqueLabel(formData.marque_id)}
                onChange={(value) => {
                  setFormData(prev => ({ ...prev, marque_id: value }));
                  if (errors.marque_id) setErrors(prev => ({ ...prev, marque_id: '' }));
                }}
                options={marques || []}
                placeholder="Rechercher une marque..."
              />

              <SearchableSelect
                label="Localisation Physique *"
                value={getLocalisationLabel(formData.localisation_id)}
                onChange={(value) => {
                  setFormData(prev => ({ ...prev, localisation_id: value }));
                  if (errors.localisation_id) setErrors(prev => ({ ...prev, localisation_id: '' }));
                }}
                options={localisations || []}
                placeholder="Rechercher une localisation..."
              />

              <SearchableSelect
                label="Affectation Projet (Optionnel)"
                value={getProjetLabel(formData.id_projet)}
                onChange={(value) => setFormData(prev => ({ ...prev, id_projet: value }))}
                options={projets || []}
                placeholder="Projet de rattachement..."
              />

              <SearchableSelect
                label="Unité"
                value={getUniteLabel(formData.unite_id)}
                onChange={(value) => setFormData(prev => ({ ...prev, unite_id: value }))}
                options={unites || []}
                placeholder="Unité de rattachement..."
              />

              <div className="group">
                <label className={labelClass}>Date d'acquisition</label>
                <input
                  type="date"
                  name="date_acquisition"
                  value={formData.date_acquisition}
                  onChange={handleChange}
                  className={cn(inputClass(false), "text-xs")}
                />
              </div>
              <div className="group">
                <label className={labelClass}>Valeur (FCFA)</label>
                <input
                  type="number"
                  name="valeur"
                  value={formData.valeur}
                  onChange={handleChange}
                  className={inputClass(false)}
                  placeholder="0"
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Spécifications & Notes Techniques */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
          <div className="group">
            <label className={labelClass}>Spécifications & Notes Techniques</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className={textareaClass}
              placeholder="Détails sur la configuration, l'état précis ou composants..."
            />
          </div>
        </div>
      </div>
    </ModernModal>
  );
};

export default MaterielModal;
