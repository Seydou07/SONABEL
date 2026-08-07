import React, { useState, useEffect } from 'react';
import FormModal from '../../components/Modals/FormModal';
import ModernModal from '../../components/ModernModal';
import { User, Mail, Lock } from 'lucide-react';
import { cn } from '../../utils/cn';
import { labelClass, inputClass, Card, SectionTitle, SearchableSelect, DetailCard, Row, FermerButton } from '../../components/form/FormFields';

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
          <div className="pb-1">
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white leading-tight">
              {formData.nom} {formData.prenom}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
              Rôle : {getRoleLabel(formData.role)} · Login : {formData.username}
            </p>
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
