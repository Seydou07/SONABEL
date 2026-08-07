import React, { useState, useEffect } from 'react';
import FormModal from '../../components/Modals/FormModal';
import ModernModal from '../../components/ModernModal';
import { cn } from '../../utils/cn';
import { Building } from 'lucide-react';
import { labelClass, inputClass, Card, SectionTitle, SearchableSelect, textareaClass, DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const MagasinModal = ({ open, onClose, initialData, mode, onSave, unites }) => {
  const [formData, setFormData] = useState({
    nom: '',
    adresse: '',
    ville: '',
    pays: '',
    description: '',
    unite_id: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData && mode !== 'add') {
      setFormData({
        nom: initialData.nom || '',
        adresse: initialData.adresse || '',
        ville: initialData.ville || '',
        pays: initialData.pays || '',
        description: initialData.description || '',
        unite_id: initialData.unite_id || ''
      });
    } else {
      setFormData({
        nom: '',
        adresse: '',
        ville: '',
        pays: '',
        description: '',
        unite_id: ''
      });
    }
    setErrors({});
  }, [initialData, mode]);

  const getUniteLabel = (id) => {
    if (!id) return '—';
    const unite = (unites || []).find(u => String(u.id) === String(id));
    return unite ? (unite.sigle ? `${unite.sigle} — ${unite.nom}` : unite.nom) : id;
  };

  const getUniteDisplay = (id) => {
    if (!id) return '';
    const unite = (unites || []).find(u => String(u.id) === String(id));
    return unite ? (unite.sigle ? `${unite.sigle} — ${unite.nom}` : unite.nom) : '';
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
    if (!formData.nom.trim()) newErrors.nom = 'Le nom du magasin est requis';
    if (!formData.ville.trim()) newErrors.ville = 'La ville est requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    if (onSave) await onSave(formData);
    onClose();
  };

  if (mode === 'view') {
    return (
      <ModernModal
        open={open}
        onClose={onClose}
        title="FICHE MAGASIN"
        icon={Building}
        maxWidth="4xl"
        actions={<FermerButton onClick={onClose} />}
      >
        <div className="space-y-6">
          <div className="pb-1">
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white leading-tight">
              {formData.nom || '—'}
            </h3>
          </div>

          <DetailCard title="Emplacement & Géo">
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row label="Ville de Résidence" value={formData.ville} />
                <Row label="Pays / Territoire" value={formData.pays} />
              </div>
              <div>
                <Row label="Unité" value={getUniteLabel(formData.unite_id)} />
                <Row label="Adresse Physique" value={formData.adresse} mono />
              </div>
            </div>
          </DetailCard>

          <DetailCard title="Notes & Spécificités">
            <div className="px-6 py-5">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
                {formData.description || "Aucune observation technique ou description de capacité consignée pour ce magasin."}
              </p>
            </div>
          </DetailCard>

        </div>
      </ModernModal>
    );
  }

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Nouveau Magasin' : 'Modifier le Magasin'}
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
          {/* ═══════════ 1. DÉSIGNATION ═══════════ */}
          <Card>
            <SectionTitle>Désignation du Magasin</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="group">
                <label className={labelClass}>Nom officiel *</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  className={inputClass(errors.nom)}
                  placeholder="Ex: MAGASIN CENTRAL SONABEL"
                />
                {errors.nom && <p className="text-rose-500 text-xs mt-2">{errors.nom}</p>}
              </div>

              <SearchableSelect
                label="Unité"
                value={getUniteDisplay(formData.unite_id)}
                onChange={(value) => setFormData(prev => ({ ...prev, unite_id: value }))}
                options={unites || []}
                placeholder="Rechercher une unité..."
              />

              <div className="group md:col-span-2">
                <label className={labelClass}>Localisation précise</label>
                <input
                  type="text"
                  name="adresse"
                  value={formData.adresse}
                  onChange={handleChange}
                  className={inputClass(false)}
                  placeholder="Quartier, Secteur, Rue..."
                />
              </div>
            </div>
          </Card>

          {/* ═══════════ 2. LOCALISATION & NOTES ═══════════ */}
          <Card>
            <SectionTitle>Localisation & Notes</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="group">
                <label className={labelClass}>Ville *</label>
                <input
                  type="text"
                  name="ville"
                  value={formData.ville}
                  onChange={handleChange}
                  className={inputClass(errors.ville)}
                  placeholder="Ex: OUAGADOUGOU"
                />
                {errors.ville && <p className="text-rose-500 text-xs mt-2">{errors.ville}</p>}
              </div>
              <div className="group">
                <label className={labelClass}>Pays</label>
                <input
                  type="text"
                  name="pays"
                  value={formData.pays}
                  onChange={handleChange}
                  className={inputClass(false)}
                  placeholder="Ex: BURKINA FASO"
                />
              </div>

              <div className="group md:col-span-2">
                <label className={labelClass}>Notes & Description technique</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className={textareaClass}
                  placeholder="Renseignements sur la capacité d'accueil ou spécificités..."
                />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </ModernModal>
  );
};

export default MagasinModal;

