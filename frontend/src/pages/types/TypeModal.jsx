import React, { useState, useEffect } from 'react';
import FormModal from '../../components/Modals/FormModal';
import ModernModal from '../../components/ModernModal';
import { Tag, FileText } from 'lucide-react';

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
        title="Détails du Type"
        icon={Tag}
        maxWidth="lg"
      >
        <div className="space-y-6">
          <div className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-fleet">
              <Tag size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 uppercase tracking-wide italic">{formData.nom}</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Catégorie de Matériel</p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
              <div className="w-1 h-3 bg-fleet rounded-full" /> Description
            </h4>
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-lg bg-fleet/10 flex items-center justify-center flex-shrink-0">
                <FileText className="w-4 h-4 text-fleet" />
              </div>
              <p className="text-sm font-medium text-slate-700 leading-relaxed italic">
                {formData.description || "Aucune description fournie pour ce type de matériel."}
              </p>
            </div>
          </div>
        </div>
      </ModernModal>
    );
  }

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Ajouter un Type' : 'Modifier le Type'}
      onSubmit={handleSubmit}
      icon={Tag}
      maxWidth="lg"
    >
      <div className="space-y-4">
        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Libellé du Type *</label>
          <input
            type="text"
            name="nom"
            value={formData.nom}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
            placeholder="Ex: ORDINATEUR, IMPRIMANTE, SCANNER"
          />
          {errors.nom && <p className="text-red-500 text-[10px] font-bold mt-1">{errors.nom}</p>}
        </div>
        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold resize-none focus:outline-none focus:ring-2 focus:ring-fleet/20"
            placeholder="Description des équipements inclus dans ce type..."
          />
        </div>
      </div>
    </FormModal>
  );
};

export default TypeModal;
