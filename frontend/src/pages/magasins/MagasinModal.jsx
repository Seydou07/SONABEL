import React, { useState, useEffect } from 'react';
import FormModal from '../../components/Modals/FormModal';
import ModernModal from '../../components/ModernModal';
import { MapPin, Building, Globe, Info, FileText, Layers } from 'lucide-react';

const InfoRow = ({ label, value, icon: Icon }) => (
  <div className="flex justify-between items-center py-2.5 group">
    <div className="flex items-center gap-2">
      {Icon && <Icon size={14} className="text-slate-400 group-hover:text-fleet transition-colors" />}
      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</span>
    </div>
    <span className="text-sm font-black text-slate-900 uppercase tracking-tighter italic">{value || '—'}</span>
  </div>
);

const MagasinModal = ({ open, onClose, initialData, mode, onSave }) => {
  const [formData, setFormData] = useState({
    nom: '',
    adresse: '',
    ville: '',
    pays: '',
    description: '',
    service: ''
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
        service: initialData.service || ''
      });
    } else {
      setFormData({
        nom: '',
        adresse: '',
        ville: '',
        pays: '',
        description: '',
        service: ''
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
        title="Détails du Magasin"
        icon={Building}
        maxWidth="xl"
      >
        <div className="space-y-6">
          <div className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-fleet">
              <Building size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 uppercase tracking-wide italic">{formData.nom}</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{formData.ville}, {formData.pays || 'Burkina Faso'}</p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
              <div className="w-1 h-3 bg-fleet rounded-full" /> Localisation & Contact
            </h4>
            <div className="divide-y divide-slate-50">
              <InfoRow label="Adresse" value={formData.adresse} icon={MapPin} />
              <InfoRow label="Ville" value={formData.ville} icon={MapPin} />
              <InfoRow label="Pays" value={formData.pays} icon={Globe} />
              <InfoRow label="Service" value={formData.service || '—'} icon={Layers} />
            </div>
          </div>

          {formData.description && (
            <div className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
              <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 flex items-center gap-2">
                <FileText size={14} /> Description
              </h4>
              <p className="text-sm font-medium text-slate-700 leading-relaxed italic">{formData.description}</p>
            </div>
          )}
        </div>
      </ModernModal>
    );
  }

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Ajouter un Magasin' : 'Modifier le Magasin'}
      onSubmit={handleSubmit}
      icon={Building}
      maxWidth="2xl"
    >
      <div className="space-y-6">
        <div className="bg-slate-50 rounded-[2rem] border border-slate-100 p-5 space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
              <Info size={14} /> Informations de base
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Nom du Magasin *</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-white border border-slate-100 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
                  placeholder="Ex: MAGASIN CENTRAL SONABEL"
                />
                {errors.nom && <p className="text-red-500 text-[10px] font-bold mt-1 uppercase">{errors.nom}</p>}
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Ville *</label>
                <input
                  type="text"
                  name="ville"
                  value={formData.ville}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-white border border-slate-100 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
                  placeholder="Ex: OUAGADOUGOU"
                />
                {errors.ville && <p className="text-red-500 text-[10px] font-bold mt-1 uppercase">{errors.ville}</p>}
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Pays</label>
                <input
                  type="text"
                  name="pays"
                  value={formData.pays}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-white border border-slate-100 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
                  placeholder="Ex: BURKINA FASO"
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Service</label>
                <select
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-white border border-slate-100 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
                >
                  <option value="">-- Aucun service --</option>
                  <option value="SONABEL">SONABEL</option>
                  <option value="PEDCEL">PEDCEL</option>
                </select>
              </div>
            </div>
        </div>

        <div className="bg-slate-50 rounded-[2rem] border border-slate-100 p-5 space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
              <MapPin size={14} /> Localisation & Détails
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Adresse Physique</label>
                <input
                  type="text"
                  name="adresse"
                  value={formData.adresse}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-white border border-slate-100 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
                  placeholder="Ex: Avenue de l'indépendance..."
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Notes / Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-3 py-2 bg-white border border-slate-100 rounded-lg text-sm font-bold resize-none focus:outline-none focus:ring-2 focus:ring-fleet/20"
                  placeholder="Précisions sur l'emplacement ou le responsable..."
                />
              </div>
            </div>
        </div>
      </div>
    </FormModal>
  );
};

export default MagasinModal;
