import React, { useState, useEffect } from 'react';
import { EditIcon } from 'lucide-react';
import FormModal from '../../components/Modals/FormModal';
import ModernModal from '../../components/ModernModal';
import { User, Shield, Mail, Building, Lock, CheckCircle } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';
import { labelClass, inputClass, Card, SectionTitle, SearchableSelect, DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const InfoRow = ({ label, value, icon: Icon, colorClass = "text-slate-900" }) => (
  <div className="flex flex-col py-3 group hover:bg-slate-50/50 px-4 rounded-2xl transition-all border-b border-slate-50 last:border-0 border-dashed">
    <div className="flex items-center gap-2 mb-1.5">
      {Icon && <Icon size={12} className="text-slate-400 group-hover:text-fleet transition-colors" />}
      <span className="text-xs font-semibold text-slate-500 leading-none">{label}</span>
    </div>
    <span className={cn("text-sm font-semibold text-slate-800 break-all", colorClass)}>{value || '—'}</span>
  </div>
);

const UserModal = ({ open, onClose, initialData, mode, onSave, projets = [] }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    nom: '',
    prenom: '',
    role: 'user',
    projet_id: ''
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
        projet_id: initialData.projet_id || ''
      });
    } else {
      setFormData({
        username: '',
        password: '',
        email: '',
        nom: '',
        prenom: '',
        role: 'user',
        projet_id: ''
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

  const ROLE_OPTIONS = [
    { id: 'user', nom: 'Utilisateur' },
    { id: 'manager', nom: 'Manager' },
    { id: 'admin', nom: 'Administrateur' }
  ];

  const getRoleDisplay = (role) => getRoleLabel(role) || '';

  const getProjetDisplay = (id) => {
    if (!id) return '';
    const p = projets.find(x => String(x.id) === String(id));
    return p ? p.nom : '';
  };

  if (mode === 'view') {
    const roleColor =
      formData.role === 'admin' ? '#ef4444' : formData.role === 'manager' ? '#3b82f6' : '#10b981';
    const projetNom = projets.find(p => p.id === formData.projet_id)?.nom || 'SONABEL (Global)';

    return (
      <ModernModal
        open={open}
        onClose={onClose}
        title="FICHE UTILISATEUR"
        icon={User}
        maxWidth="4xl"
        actions={<FermerButton onClick={onClose} />}
      >
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-6">
              <div className="w-24 h-24 rounded-2xl bg-fleet/10 border-2 border-fleet/20 flex items-center justify-center shrink-0">
                <User size={36} className="text-fleet" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2 flex items-center gap-2">
                  <Shield size={13} /> Compte @{formData.username}
                </p>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight">
                  {formData.nom} {formData.prenom}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  <Badge
                    style={{ backgroundColor: `${roleColor}15`, color: roleColor, borderColor: `${roleColor}30` }}
                    className="h-8 text-xs font-bold uppercase tracking-wider border px-4 rounded-lg"
                  >
                    {getRoleLabel(formData.role)}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <DetailCard title="Identité & Contact">
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row label="Email" value={formData.email} />
              </div>
              <div>
                <Row label="Login" value={formData.username} />
              </div>
            </div>
          </DetailCard>

          <DetailCard title="Accès Système">
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row label="Rôle" value={getRoleLabel(formData.role)} />
              </div>
              <div>
                <Row label="Projet" value={projetNom} />
                <Row label="Sécurité" value="Accès Authentifié" />
              </div>
            </div>
          </DetailCard>

          <div className="flex gap-3 p-4 bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl">
            <CheckCircle size={16} className="text-emerald-500 shrink-0 mt-0.5" />
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Compte actif et certifié sur le domaine central de gestion SONABEL
            </p>
          </div>
        </div>
      </ModernModal>
    );
  }

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE UTILISATEUR"
      icon={User}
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
          {/* ═══════════ 1. IDENTITÉ & CONTACT ═══════════ */}
          <Card>
            <SectionTitle>Identité & Contact</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="group">
                <label className={labelClass}>Nom de famille *</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  className={inputClass(errors.nom)}
                  placeholder="Ex: TRAORE"
                />
                {errors.nom && <p className="text-rose-500 text-xs mt-2">{errors.nom}</p>}
              </div>
              <div className="group">
                <label className={labelClass}>Prénom(s)</label>
                <input
                  type="text"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  className={inputClass(false)}
                  placeholder="Ex: MOUSSA"
                />
              </div>

              <div className="group">
                <label className={labelClass}>Email Professionnel *</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={cn(inputClass(errors.email), "pl-10")}
                    placeholder="m.traore@sonabel.bf"
                  />
                </div>
                {errors.email && <p className="text-rose-500 text-xs mt-2">{errors.email}</p>}
              </div>

              <div className="group">
                <label className={labelClass}>
                  {mode === 'add' ? 'Mot de passe initial *' : 'Changer le mot de passe'}
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className={cn(inputClass(errors.password), "pl-10")}
                    placeholder="••••••••"
                  />
                </div>
                {errors.password && <p className="text-rose-500 text-xs mt-2">{errors.password}</p>}
              </div>
            </div>
          </Card>

          {/* ═══════════ 2. SÉCURITÉ & PROFIL ═══════════ */}
          <Card>
            <SectionTitle>Sécurité & Profil</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="group">
                <label className={labelClass}>Login (Username) *</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className={inputClass(errors.username)}
                  placeholder="moussa_t"
                />
                {errors.username && <p className="text-rose-500 text-xs mt-2">{errors.username}</p>}
              </div>

              <SearchableSelect
                label="Rôle Système"
                value={getRoleDisplay(formData.role)}
                onChange={(val) => setFormData(p => ({ ...p, role: val }))}
                options={ROLE_OPTIONS}
                placeholder="Choisir un rôle..."
              />

              <SearchableSelect
                label="Portée de l'utilisateur (Projet)"
                value={getProjetDisplay(formData.projet_id)}
                onChange={(val) => setFormData(p => ({ ...p, projet_id: val }))}
                options={projets || []}
                getLabel={(o) => o.nom}
                placeholder="Accès Global (SONABEL)..."
                onClear={() => setFormData(p => ({ ...p, projet_id: '' }))}
              />
            </div>
          </Card>
        </div>
      </div>
    </ModernModal>
  );
};

export default UserModal;
