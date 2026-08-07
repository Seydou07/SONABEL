import React, { useState, useEffect } from 'react';
import FormModal from '../../components/Modals/FormModal';
import ModernModal from '../../components/ModernModal';
import { cn } from '../../utils/cn';
import { Tag } from 'lucide-react';
import { labelClass, inputClass, Card, SectionTitle, textareaClass, DetailCard, FermerButton } from '../../components/form/FormFields';

const TypeModal = ({ open, onClose, initialData, mode, onSave }) => {
  const [formData, setFormData] = useState({
    nom: '',
    description: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData && mode !== 'add') {
      setFormData({
        nom: initialData.nom || '',
        description: initialData.description || ''
      });
    } else {
      setFormData({
        nom: '',
        description: ''
      });
    }
    setErrors({});
  }, [initialData, mode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nom.trim()) newErrors.nom = 'Le nom du type est requis';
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
        title="FICHE TYPE"
        icon={Tag}
        maxWidth="4xl"
        actions={<FermerButton onClick={onClose} />}
      >
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-6">
              <div className="w-24 h-24 rounded-2xl bg-fleet/10 border-2 border-fleet/20 flex items-center justify-center shrink-0">
                <Tag size={36} className="text-fleet" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">Désignation de la Catégorie</p>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight">
                  {formData.nom || '—'}
                </h3>
              </div>
            </div>
          </div>

          <DetailCard title="Description & Portée">
            <div className="px-6 py-5">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
                {formData.description || "Aucune description détaillée n'a été spécifiée pour cette catégorie."}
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
      title="FICHE TYPE"
      icon={Tag}
      maxWidth="4xl"
      className="max-h-[96vh]"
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
      <div className="p-2 space-y-5">
        <div className="grid grid-cols-1 gap-6 items-start">
          {/* ═══════════ 1. DÉFINITION ═══════════ */}
          <Card>
            <SectionTitle>Définition de la Catégorie</SectionTitle>
            <div className="space-y-4">
              <div className="group">
                <label className={labelClass}>Libellé de la Catégorie *</label>
                <div className="relative">
                  <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-fleet transition-colors" size={16} />
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleChange}
                    className={cn(inputClass(errors.nom), "pl-10")}
                    placeholder="Ex: ORDINATEURS, MOBILIER..."
                  />
                  {errors.nom && (
                    <p className="text-rose-500 text-[9px] font-bold mt-2 uppercase ml-1">{errors.nom}</p>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* ═══════════ 2. DESCRIPTION ═══════════ */}
          <Card>
            <SectionTitle>Description & Portée</SectionTitle>
            <div className="space-y-4">
              <div className="group">
                <label className={labelClass}>Description de la catégorie</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={6}
                  className={textareaClass}
                  placeholder="Détails sur les types de matériels inclus..."
                />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </ModernModal>
  );
};

export default TypeModal;

