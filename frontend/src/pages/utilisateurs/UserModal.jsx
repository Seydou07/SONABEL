import React, { useState, useEffect } from 'react';
import { EditIcon } from 'lucide-react';
import FormModal from '../../components/Modals/FormModal';
import ModernModal from '../../components/ModernModal';
import { User, Shield, Mail, Building, Lock, Info, CheckCircle } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';

const InfoRow = ({ label, value, icon: Icon, colorClass = "text-slate-900" }) => (
  <div className="flex flex-col py-3 group hover:bg-slate-50/50 px-4 rounded-2xl transition-all border-b border-slate-50 last:border-0 border-dashed">
    <div className="flex items-center gap-2 mb-1.5">
      {Icon && <Icon size={12} className="text-slate-400 group-hover:text-fleet transition-colors" />}
      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 leading-none">{label}</span>
    </div>
    <span className={cn("text-sm font-black uppercase tracking-tight italic text-slate-800 break-all", colorClass)}>{value || '—'}</span>
  </div>
);

const UserModal = ({ open, onClose, initialData, mode, onSave }) => {
  // ... (keeping formData and effects)
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    nom: '',
    prenom: '',
    role: 'user',
    service: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData && mode !== 'add') {
      setFormData({
        username: initialData.username || '',
        password: '',
        email: initialData.email || '',
        nom: initialData.nom || '',
        prenom: initialData.prenom || '',
        role: initialData.role || 'user',
        service: initialData.service || ''
      });
    } else {
      setFormData({
        username: '',
        password: '',
        email: '',
        nom: '',
        prenom: '',
        role: 'user',
        service: ''
      });
    }
    setErrors({});
  }, [initialData, mode, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.username) newErrors.username = "Requis";
    if (mode === 'add' && !formData.password) newErrors.password = 'Requis';
    if (!formData.email) newErrors.email = 'Requis';
    if (!formData.nom) newErrors.nom = 'Requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    if (onSave) await onSave(formData);
    onClose();
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin': return 'Administrateur';
      case 'manager': return 'Manager';
      case 'user': return 'Utilisateur';
      default: return role;
    }
  };

  if (mode === 'view') {
    return (
      <ModernModal
        open={open}
        onClose={onClose}
        title="Fiche Utilisateur"
        icon={User}
        maxWidth="xl"
      >
        <div className="space-y-6">
          <div className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
               <Shield size={80} />
            </div>
            <div className="w-16 h-16 rounded-[2rem] bg-fleet flex items-center justify-center text-white shadow-xl shadow-fleet/20 shrink-0">
              <User size={32} />
            </div>
            <div className="relative z-10">
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter italic leading-none mb-2">
                {formData.nom} {formData.prenom}
              </h3>
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">@{formData.username}</span>
                <div className="w-1.5 h-1.5 bg-slate-200 rounded-full" />
                <Badge 
                   style={{ 
                     backgroundColor: formData.role === 'admin' ? '#ef444415' : formData.role === 'manager' ? '#3b82f615' : '#10b98115',
                     color: formData.role === 'admin' ? '#ef4444' : formData.role === 'manager' ? '#3b82f6' : '#10b981',
                     borderColor: formData.role === 'admin' ? '#ef444430' : formData.role === 'manager' ? '#3b82f630' : '#10b98130'
                   }}
                   className="font-black uppercase tracking-widest border"
                >
                  {getRoleLabel(formData.role)}
                </Badge>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-1 bg-white rounded-[2.2rem] border border-slate-100 shadow-sm">
                <div className="bg-slate-50/50 p-4 rounded-[2rem]">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-4 flex items-center gap-2 px-2">
                     Contact & Affectation
                  </h4>
                  <div className="space-y-1">
                    <InfoRow label="Adresse Email" value={formData.email} icon={Mail} />
                    <InfoRow label="Service / Direction" value={formData.service} icon={Building} />
                  </div>
                </div>
            </div>

            <div className="p-1 bg-white rounded-[2.2rem] border border-slate-100 shadow-sm">
                <div className="bg-slate-50/50 p-4 rounded-[2rem]">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-4 flex items-center gap-2 px-2">
                     Sécurité & Système
                  </h4>
                  <div className="space-y-1">
                    <InfoRow label="Nom d'Utilisateur" value={formData.username} icon={Shield} />
                    <InfoRow label="Privilèges d'Accès" value={getRoleLabel(formData.role)} icon={Lock} />
                  </div>
                </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
               <CheckCircle size={16} />
            </div>
            <p className="text-[11px] font-black uppercase tracking-[0.1em] text-slate-500">Statut : Compte actif et certifié sur le domaine SONABEL</p>
          </div>
        </div>
      </ModernModal>
    );
  }

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Nouveau Compte' : 'Modifier le Compte'}
      onSubmit={handleSubmit}
      icon={mode === 'add' ? User : EditIcon}
      maxWidth="2xl"
    >
      <div className="space-y-6">
        <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
            <Info size={14} /> Identité de l'utilisateur
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Nom *</label>
              <input
                type="text"
                name="nom"
                value={formData.nom}
                onChange={handleChange}
                className={cn("w-full h-11 px-4 bg-slate-50 border border-slate-100 rounded-[2rem] text-sm font-bold transition-all focus:outline-none focus:ring-4 focus:ring-fleet/10 focus:border-fleet/40 focus:bg-white placeholder:text-slate-300", errors.nom && "border-rose-200 focus:ring-rose-500/10 focus:border-rose-300")}
                placeholder="Ex: TRAORE"
              />
              {errors.nom && <p className="text-rose-500 text-[10px] font-bold mt-1 uppercase">{errors.nom}</p>}
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Prénom</label>
              <input
                type="text"
                name="prenom"
                value={formData.prenom}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
                placeholder="Ex: Moussa"
              />
            </div>
            <div className="col-span-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Email Professionnel *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
                placeholder="m.traore@sonabel.bf"
              />
              {errors.email && <p className="text-rose-500 text-[10px] font-bold mt-1 uppercase">{errors.email}</p>}
            </div>
          </div>
        </div>

        <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
            <Lock size={14} /> Paramètres de sécurité
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Nom d'utilisateur *</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
                placeholder="moussa_t"
              />
              {errors.username && <p className="text-rose-500 text-[10px] font-bold mt-1 uppercase">{errors.username}</p>}
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Rôle / Privilèges</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full h-10 px-3 bg-white border border-slate-200 rounded-lg text-sm font-black uppercase italic focus:outline-none focus:ring-2 focus:ring-fleet/20"
              >
                <option value="user">Utilisateur</option>
                <option value="manager">Manager</option>
                <option value="admin">Administrateur</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">
                {mode === 'add' ? 'Mot de passe *' : 'Changer le mot de passe (laisser vide pour inchangé)'}
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
                placeholder="••••••••"
              />
              {errors.password && <p className="text-rose-500 text-[10px] font-bold mt-1 uppercase">{errors.password}</p>}
            </div>
            <div className="col-span-2">
              <label className={cn("text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block group-hover:text-fleet transition-colors")}>Service / Direction</label>
              <input
                type="text"
                name="service"
                value={formData.service}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20"
                placeholder="Ex: DIRECTION DE LA DISTRIBUTION"
              />
            </div>
          </div>
        </div>
      </div>
    </FormModal>
  );
};

export default UserModal;

