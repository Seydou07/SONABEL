import React, { useState, useEffect } from 'react';
import FormModal from '../../components/Modals/FormModal';
import ModernModal from '../../components/ModernModal';
import { cn } from '../../utils/cn';
import { Building2, Tag } from 'lucide-react';
import { labelClass, inputClass, Card, SectionTitle, textareaClass, DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const InfoRow = ({ label, value, icon: Icon }) => (
  <div className="flex justify-between items-center py-2 group text-slate-400 group-hover:text-fleet transition-colors">
    <div className="flex items-center gap-2">
      {Icon && <Icon size={14} className="text-slate-400" />}
      <span className="text-sm font-medium text-slate-400">{label}</span>
    </div>
    <span className="text-sm font-semibold text-slate-900 uppercase tracking-tight italic">{value || '—'}</span>
  </div>
);

const MarqueModal = ({ open, onClose, initialData, mode, onSave }) => {
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    type: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData && mode !== 'add') {
      setFormData({
        nom: initialData.nom || '',
        description: initialData.description || '',
        type: initialData.type || ''
      });
    } else {
      setFormData({
        nom: '',
        description: '',
        type: ''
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
    if (!formData.nom.trim()) newErrors.nom = 'Le nom de la marque est requis';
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
      <ModernModal open={open} onClose={onClose} title="FICHE MARQUE" icon={Tag} maxWidth="4xl"
        actions={<FermerButton onClick={onClose} />}
      >
        <div className="space-y-6">
          <div className="pb-1">
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white leading-tight">
              {formData.nom || '—'}
            </h3>
          </div>

          <DetailCard title="Informations">
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row label="Type" value={formData.type} />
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
        </div>
      </ModernModal>
    );
  }

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE MARQUE"
      icon={Tag}
      maxWidth="4xl"
      className="max-h-[96vh]"
      actions={
        <>
          <button
            onClick={onClose}
            type="button"
            className="h-10 px-8 text-sm font-medium text-slate-400 hover:text-slate-600 transition-colors"
          >
            ANNULER
          </button>
          <button
            onClick={handleSubmit}
            type="button"
            className="h-10 px-12 bg-fleet text-white rounded-xl text-sm font-medium shadow-xl shadow-fleet/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            ENREGISTRER
          </button>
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
                <label className={labelClass}>Nom de la Marque *</label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-fleet transition-colors" size={16} />
                  <input type="text" name="nom" value={formData.nom} onChange={handleChange}
                    className={cn(inputClass(errors.nom), "pl-10")}
                    placeholder="Ex: DELL, HP, CISCO..." />
                </div>
                {errors.nom && <p className="text-rose-500 text-xs font-medium mt-2 uppercase ml-1">{errors.nom}</p>}
              </div>

              <div className="group">
                <label className={labelClass}>Type</label>
                <div className="relative">
                  <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <input type="text" name="type" value={formData.type} onChange={handleChange}
                    className={cn(inputClass(false), "pl-10")}
                    placeholder="Ex: INFORMATIQUE, BUREAU..." />
                </div>
              </div>
            </div>
          </Card>

          {/* ═══════════ 2. DESCRIPTION ═══════════ */}
          <Card>
            <SectionTitle>Description</SectionTitle>
            <div className="space-y-4">
              <div className="group">
                <label className={labelClass}>Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} rows={5}
                  className={textareaClass}
                  placeholder="Description..." />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </ModernModal>
  );
};

export default MarqueModal;

