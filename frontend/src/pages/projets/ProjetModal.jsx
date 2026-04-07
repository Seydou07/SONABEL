// pages/projets/ProjetModal.jsx — Vue détaillée avec agents + matériels dynamiques
import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Calendar, DollarSign, Building, Users, Package, User, XCircle } from 'lucide-react';
import api from '../../services/api';

const ProjetModal = ({ open, onClose, initialData, mode, onSave }) => {
  const [formData, setFormData] = useState({
    nom: '', description: '', date_debut: '', date_fin: '',
    statut: 'en_cours', budget: '', service: ''
  });
  const [errors, setErrors] = useState({});
  const [projetDetail, setProjetDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    if (initialData && mode !== 'add') {
      setFormData({
        nom: initialData.nom || '', description: initialData.description || '',
        date_debut: initialData.date_debut || '', date_fin: initialData.date_fin || '',
        statut: initialData.statut || 'en_cours', budget: initialData.budget || '',
        service: initialData.service || ''
      });
      if (mode === 'view' && initialData.id) loadProjetDetail(initialData.id);
    } else {
      resetForm();
      setProjetDetail(null);
    }
  }, [initialData, mode]);

  const loadProjetDetail = async (id) => {
    setLoadingDetail(true);
    try {
      const res = await api.get(`/projets/${id}`);
      setProjetDetail(res.data);
    } catch (e) { console.error('Erreur chargement détails projet:', e); }
    finally { setLoadingDetail(false); }
  };

  const resetForm = () => {
    setFormData({ nom: '', description: '', date_debut: '', date_fin: '', statut: 'en_cours', budget: '', service: '' });
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const validateForm = () => {
    const e = {};
    if (!formData.nom.trim()) e.nom = 'Le nom est requis';
    if (!formData.date_debut) e.date_debut = 'Requise';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    if (onSave) await onSave(formData);
    onClose();
  };

  const getStatutStyle = (s) => {
    const m = {
      'en_cours': { label: 'En cours', bg: 'bg-fleet/10', text: 'text-fleet' },
      'termine': { label: 'Terminé', bg: 'bg-green-100', text: 'text-green-700' },
      'suspendu': { label: 'Suspendu', bg: 'bg-amber-100', text: 'text-amber-700' },
      'annule': { label: 'Annulé', bg: 'bg-red-100', text: 'text-red-700' }
    };
    return m[s] || { label: s, bg: 'bg-slate-100', text: 'text-slate-600' };
  };

  // ─── VIEW MODE ─────────────────────────────────────────
  if (mode === 'view') {
    const detail = projetDetail || initialData;
    const agents = detail?.agents || [];
    const affectations = detail?.affectations || [];
    const statut = getStatutStyle(formData.statut);

    return (
      <Dialog.Root open={open} onOpenChange={onClose}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-[99999]" />
          <Dialog.Content className="fixed top-1/2 left-[calc(50%+144px)] transform -translate-x-1/2 -translate-y-1/2 max-w-3xl w-[90%] md:w-full bg-white dark:bg-slate-950 rounded-[2.5rem] shadow-2xl overflow-hidden z-[100000] flex flex-col max-h-[90vh] border border-slate-100 dark:border-slate-800">
            {/* Header - Compact h-14 */}
            <div className="sticky top-0 z-50 bg-fleet text-white h-14 shrink-0 flex items-center justify-between px-8">
              <Dialog.Title className="text-[11px] font-black uppercase tracking-[0.25em] flex items-center gap-3">
                <Building className="w-4 h-4" /> Fiche Projet
              </Dialog.Title>
              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white transition-all">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-4">
              {/* Project Hero */}
              <div className="bg-white rounded-[2rem] border border-slate-100 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xl font-black text-slate-900 uppercase tracking-wide">{formData.nom || '—'}</p>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{formData.service || 'Service non défini'}</p>
                  </div>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${statut.bg} ${statut.text}`}>
                    {statut.label}
                  </span>
                </div>
              </div>

              {/* Description */}
              {formData.description && (
                <div className="bg-white rounded-[2rem] border border-slate-100 p-5 shadow-sm">
                  <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3 flex items-center gap-2">
                    <div className="w-1 h-3 bg-fleet rounded-full" />Description
                  </h3>
                  <p className="text-sm font-medium text-slate-700 leading-relaxed">{formData.description}</p>
                </div>
              )}

              {/* Planning & Budget */}
              <div className="bg-white rounded-[2rem] border border-slate-100 p-5 shadow-sm">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                  <div className="w-1 h-3 bg-fleet rounded-full" />Planning & Budget
                </h3>
                <div className="grid grid-cols-3 gap-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-fleet/10 flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4 text-fleet" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Début</p>
                      <p className="text-sm font-bold text-slate-900">{formData.date_debut ? new Date(formData.date_debut).toLocaleDateString('fr-FR') : '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4 text-red-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Fin</p>
                      <p className="text-sm font-bold text-slate-900">{formData.date_fin ? new Date(formData.date_fin).toLocaleDateString('fr-FR') : '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                      <DollarSign className="w-4 h-4 text-amber-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Budget</p>
                      <p className="text-sm font-bold text-slate-900">{formData.budget ? `${parseFloat(formData.budget).toLocaleString('fr-FR')} FCFA` : '—'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* AGENTS Section */}
              <div className="bg-white rounded-[2rem] border border-slate-100 p-5 shadow-sm">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                  <div className="w-1 h-3 bg-fleet rounded-full" />
                  <Users className="w-3 h-3" /> Agents ({agents.length})
                </h3>
                {agents.length > 0 ? (
                  <div className="space-y-2">
                    {agents.map(agent => (
                      <div key={agent.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                        <div className="w-9 h-9 rounded-lg bg-fleet/10 flex items-center justify-center shrink-0">
                          <User className="w-4 h-4 text-fleet" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-slate-900">{agent.nom} {agent.prenom}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{agent.matricule} {agent.service ? `• ${agent.service}` : ''}</p>
                        </div>
                        {agent.telephone && <span className="text-xs text-slate-400 shrink-0">{agent.telephone}</span>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <p className="text-sm text-slate-400">Aucun agent affecté</p>
                  </div>
                )}
              </div>

              {/* MATÉRIELS Section */}
              <div className="bg-white rounded-[2rem] border border-slate-100 p-5 shadow-sm">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                  <div className="w-1 h-3 bg-fleet rounded-full" />
                  <Package className="w-3 h-3" /> Matériels affectés ({affectations.length})
                </h3>
                {affectations.length > 0 ? (
                  <div className="space-y-2">
                    {affectations.map(aff => (
                      <div key={aff.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                        <div className="w-9 h-9 rounded-lg bg-fleet/10 flex items-center justify-center shrink-0">
                          <Package className="w-4 h-4 text-fleet" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-slate-900">{aff.Materiel?.libelle || '—'}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SN: {aff.Materiel?.numero_serie || '—'}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[10px] font-bold text-slate-500">{aff.Agent ? `${aff.Agent.nom} ${aff.Agent.prenom}` : '—'}</p>
                          {aff.etatSortie && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black uppercase mt-0.5"
                              style={{ backgroundColor: `${aff.etatSortie.couleur || '#999'}20`, color: aff.etatSortie.couleur || '#999' }}>
                              {aff.etatSortie.libelle}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <p className="text-sm text-slate-400">Aucun matériel affecté</p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="shrink-0 p-4 bg-white border-t border-slate-100 flex items-center justify-end px-6">
              <button onClick={onClose} className="h-9 rounded-xl px-6 font-bold text-slate-500 border border-slate-200 text-[11px] uppercase tracking-widest hover:bg-slate-50 transition-all">
                Fermer
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  // ─── ADD / EDIT MODE ───────────────────────────────────
  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-[99999]" />
        <Dialog.Content className="fixed top-1/2 left-[calc(50%+144px)] transform -translate-x-1/2 -translate-y-1/2 max-w-3xl w-[90%] md:w-full bg-white dark:bg-slate-950 rounded-[2.5rem] shadow-2xl overflow-hidden z-[100000] flex flex-col max-h-[90vh] border border-slate-100 dark:border-slate-800">
          {/* Header - Compact h-14 */}
          <div className="sticky top-0 z-50 bg-fleet text-white h-14 shrink-0 flex items-center px-8">
            <Dialog.Title className="text-[11px] font-black uppercase tracking-[0.25em] flex items-center gap-3 italic">
              <Calendar className="w-5 h-5 italic" />
              {mode === 'add' ? 'Ajouter un projet' : 'Modifier le projet'}
            </Dialog.Title>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar p-8 pt-6 space-y-6">
            <div className="bg-slate-50/50 rounded-[2rem] border border-slate-100 p-6">
              <h3 className="text-[9px] font-black uppercase tracking-[0.3em] text-fleet mb-5 flex items-center gap-2">
                <div className="w-1 h-3 bg-fleet rounded-full" />Informations Stratégiques
              </h3>
              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2 md:col-span-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block ml-1">Nom du projet *</label>
                  <input type="text" name="nom" value={formData.nom} onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet outline-none transition-all" placeholder="Ex: Déploiement Fibre Optique" />
                  {errors.nom && <p className="text-red-500 text-[10px] font-bold mt-1.5 ml-1 italic">{errors.nom}</p>}
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block ml-1">Service / Département</label>
                  <input type="text" name="service" value={formData.service} onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet outline-none transition-all" placeholder="Ex: DSI, Logistique" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block ml-1">Description Détaillée</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} rows={3}
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-600 resize-none focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet outline-none transition-all leading-relaxed" placeholder="Objectifs et périmètre du projet..." />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block ml-1">Statut Initial</label>
                  <select name="statut" value={formData.statut} onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet outline-none transition-all appearance-none cursor-pointer uppercase tracking-tight italic">
                    <option value="en_cours">En cours</option>
                    <option value="termine">Terminé</option>
                    <option value="suspendu">Suspendu</option>
                    <option value="annule">Annulé</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="bg-slate-50/50 rounded-[2rem] border border-slate-100 p-6">
              <h3 className="text-[9px] font-black uppercase tracking-[0.3em] text-fleet mb-5 flex items-center gap-2">
                <div className="w-1 h-3 bg-fleet rounded-full" />Planning & Budgetisation
              </h3>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block ml-1">Date de lancement *</label>
                  <input type="date" name="date_debut" value={formData.date_debut} onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet outline-none transition-all" />
                  {errors.date_debut && <p className="text-red-500 text-[10px] font-bold mt-1.5 ml-1 italic">{errors.date_debut}</p>}
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block ml-1">Échéance prévue</label>
                  <input type="date" name="date_fin" value={formData.date_fin} onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet outline-none transition-all" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block ml-1">Budget Total (FCFA)</label>
                  <div className="relative">
                     <input type="number" name="budget" value={formData.budget} onChange={handleChange}
                       className="w-full pl-4 pr-12 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-black text-fleet focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet outline-none transition-all" placeholder="0" />
                     <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-300 uppercase italic">FCFA</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="shrink-0 p-6 bg-white border-t border-slate-50 px-8">
            <div className="flex justify-end gap-3">
              <button 
                onClick={onClose} 
                className="h-9 rounded-full px-8 font-black text-slate-400 border border-slate-100 text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all active:scale-95"
              >
                Annuler
              </button>
              <button 
                onClick={handleSubmit} 
                className="h-9 rounded-full px-10 bg-fleet text-white font-black text-[10px] uppercase tracking-widest hover:-translate-y-0.5 transition-all shadow-lg shadow-fleet/20 active:scale-95"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default ProjetModal;
