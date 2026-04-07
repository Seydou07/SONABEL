import React, { useState, useEffect } from 'react';
import FormModal from '../../components/Modals/FormModal';
import ModernModal from '../../components/ModernModal';
import { Badge } from '../../components/ui/Badge';
import { Building2, Globe, Link, CheckCircle, Tag } from 'lucide-react';

const InfoRow = ({ label, value, icon: Icon }) => (
  <div className="flex justify-between items-center py-2 group text-slate-400 group-hover:text-fleet transition-colors">
    <div className="flex items-center gap-2">
      {Icon && <Icon size={14} className="text-slate-400" />}
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
    </div>
    <span className="text-sm font-black text-slate-900 uppercase tracking-tighter italic">{value || '—'}</span>
  </div>
);

const MarqueModal = ({ open, onClose, initialData, mode, onSave }) => {
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    site_web: '',
    pays_origine: '',
    statut: 'active'
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData && mode !== 'add') {
      setFormData({
        nom: initialData.nom || '',
        description: initialData.description || '',
        site_web: initialData.site_web || '',
        pays_origine: initialData.pays_origine || '',
        statut: initialData.statut || 'active'
      });
    } else {
      setFormData({
        nom: '',
        description: '',
        site_web: '',
        pays_origine: '',
        statut: 'active'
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
      <ModernModal
        open={open}
        onClose={onClose}
        title="Détails de la Marque"
        icon={Tag}
        maxWidth="xl"
      >
        <div className="space-y-6">
          <div className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-fleet">
                <Building2 size={24} />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-wide italic">{formData.nom}</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{formData.pays_origine || 'Origine non définie'}</p>
              </div>
            </div>
            <Badge variant={formData.statut === 'active' ? 'status_success' : 'status_danger'}>
              {formData.statut?.toUpperCase()}
            </Badge>
          </div>

          <div className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
              <div className="w-1 h-3 bg-fleet rounded-full" /> Informations
            </h4>
            <div className="divide-y divide-slate-50">
              <InfoRow label="Site Web" value={formData.site_web} icon={Globe} />
              <InfoRow label="Pays" value={formData.pays_origine} icon={Globe} />
            </div>
            {formData.description && (
              <div className="mt-4 pt-4 border-t border-slate-50">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Description</p>
                <p className="text-sm font-medium text-slate-700 leading-relaxed italic">{formData.description}</p>
              </div>
            )}
          </div>
        </div>
      </ModernModal>
    );
  }

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Ajouter une Marque' : 'Modifier la Marque'}
      onSubmit={handleSubmit}
      icon={Tag}
      maxWidth="lg"
    >
      <div className="space-y-4">
        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Nom *</label>
          <input
            type="text"
            name="nom"
            value={formData.nom}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
            placeholder="Ex: DELL, HP, CISCO"
          />
          {errors.nom && <p className="text-red-500 text-[10px] font-bold mt-1">{errors.nom}</p>}
        </div>
        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Pays d'origine</label>
          <input
            type="text"
            name="pays_origine"
            value={formData.pays_origine}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
            placeholder="Ex: USA, France"
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Site Web</label>
          <input
            type="text"
            name="site_web"
            value={formData.site_web}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
            placeholder="https://example.com"
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold resize-none focus:outline-none focus:ring-2 focus:ring-fleet/20"
            placeholder="Description optionnelle..."
          />
        </div>
      </div>
    </FormModal>
  );
};

export default MarqueModal;
