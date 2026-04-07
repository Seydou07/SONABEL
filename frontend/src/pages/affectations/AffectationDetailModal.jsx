import React, { useState } from 'react';
import ModernModal from '../../components/ModernModal';
import { 
  User, Monitor, Calendar, ClipboardList, 
  ArrowDownLeft, Clock, History, AlertCircle,
  ShieldCheck, CheckCircle2, MessageSquare,
  Computer, Tag, Briefcase
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

const DetailItem = ({ icon: Icon, label, value, colorClass = "text-slate-900" }) => (
  <div className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 px-2 rounded-xl transition-colors group">
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-fleet transition-colors">
        {Icon && <Icon size={14} />}
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</span>
    </div>
    <span className={cn("text-sm font-bold italic uppercase truncate max-w-[60%]", colorClass)}>
      {value || '—'}
    </span>
  </div>
);

const AffectationDetailModal = ({ open, onClose, affectation, onCheckin, etats }) => {
  const [showCheckinForm, setShowCheckinForm] = useState(false);
  const [checkinData, setCheckinData] = useState({
    etat_retour: '',
    commentaire_retour: ''
  });

  if (!affectation) return null;

  const isEnCours = affectation.statut === 'en_cours';
  const isTermine = affectation.statut === 'termine';
  const isOverdue = isEnCours && affectation.date_retour && new Date(affectation.date_retour) < new Date();

  const handleCheckinSubmit = (e) => {
    e.preventDefault();
    if (onCheckin) {
      onCheckin(affectation.id, checkinData);
      setShowCheckinForm(false);
    }
  };

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="Détails de l'Affectation"
      maxWidth="3xl"
      icon={ClipboardList}
      status={isEnCours ? (isOverdue ? "EN RETARD" : "EN COURS") : "TERMINÉ"}
      statusVariant={isEnCours ? (isOverdue ? "destructive" : "fleet") : "secondary"}
    >
      <div className="space-y-6">
        {/* Main Content Sections - Stacked full width for Tables */}
        <div>
          {/* Agent Section */}
          <div className="p-6 bg-white dark:bg-slate-900/40 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-500">
              <User size={80} />
            </div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-fleet mb-4 border-b border-fleet/5 pb-2 flex items-center gap-2">
              <User size={14} /> Agent Responsable
            </h3>
            <div className="space-y-1">
              <DetailItem label="Nom Complet" value={affectation.Agent ? `${affectation.Agent.nom} ${affectation.Agent.prenom}` : 'Inconnu'} icon={User} />
              <DetailItem label="Matricule" value={affectation.Agent?.matricule} icon={ShieldCheck} />
              <DetailItem label="Service" value={affectation.Agent?.service || '—'} icon={History} />
            </div>
          </div>

          {/* Équipement Section - TABLE Layout */}
          <div className="bg-white dark:bg-slate-900/40 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm transition-all duration-300 hover:shadow-md group relative overflow-hidden">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-fleet mb-4 border-b border-fleet/5 pb-2 flex items-center gap-2">
              <Monitor size={14} /> Équipement Affecté
            </h3>
            <div className="overflow-x-auto mt-2">
              <table className="w-full border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-[8px] font-black uppercase tracking-[0.25em] text-slate-300 text-left px-4">
                    <th className="pb-2 font-black pl-4">Type</th>
                    <th className="pb-2 font-black">Marque</th>
                    <th className="pb-2 font-black">Libellé / Modèle</th>
                    <th className="pb-2 font-black">N° Série</th>
                    <th className="pb-2 font-black">Date Sortie</th>
                    <th className="pb-2 font-black">Retour Prévu</th>
                    <th className="pb-2 font-black text-right pr-4">État</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="group bg-slate-50/50 dark:bg-white/5 transition-all duration-200">
                    <td className="py-3 pl-4 rounded-l-2xl border-y border-l border-transparent">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-fleet/5 flex items-center justify-center text-fleet">
                          <Computer size={12} strokeWidth={2.5} />
                        </div>
                        <span className="text-[10px] font-black text-slate-700 dark:text-slate-300 uppercase italic">
                          {affectation.Materiel?.TypeMateriel?.nom || affectation.materiel?.TypeMateriel?.nom || affectation.Materiel?.type_materiel?.nom || '—'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 border-y border-transparent">
                      <div className="flex items-center gap-1.5">
                        <Tag size={10} className="text-slate-300" />
                        <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase">
                          {affectation.Materiel?.Marque?.nom || affectation.materiel?.Marque?.nom || affectation.Materiel?.marque?.nom || '—'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 border-y border-transparent">
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                        {(affectation.Materiel?.libelle || affectation.materiel?.libelle) || '—'}
                      </span>
                    </td>
                    <td className="py-3 border-y border-transparent">
                      <span className="text-[10px] font-black text-fleet tracking-tighter">
                        {(affectation.Materiel?.numero_serie || affectation.materiel?.numero_serie) || '—'}
                      </span>
                    </td>
                    <td className="py-3 border-y border-transparent">
                      <span className="text-[10px] font-bold text-slate-400">
                        {affectation.date_affectation ? new Date(affectation.date_affectation).toLocaleDateString('fr-FR') : '—'}
                      </span>
                    </td>
                    <td className="py-3 border-y border-transparent">
                      <span className={cn(
                        "text-[10px] font-bold",
                        isOverdue ? "text-rose-500" : "text-slate-500"
                      )}>
                        {affectation.date_retour ? new Date(affectation.date_retour).toLocaleDateString('fr-FR') : 'Indéfini'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 rounded-r-2xl border-y border-r border-transparent text-right">
                      <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[8px] font-black text-emerald-600 uppercase">
                          {affectation.etatSortie?.libelle || 'OK'}
                        </span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Projet Section - TABLE Layout */}
          <div className="bg-white dark:bg-slate-900/40 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm transition-all duration-300 hover:shadow-md group relative overflow-hidden">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-fleet mb-4 border-b border-fleet/5 pb-2 flex items-center gap-2">
              <Briefcase size={14} /> Projet
            </h3>
            <div className="overflow-x-auto mt-2">
              <table className="w-full border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-[8px] font-black uppercase tracking-[0.25em] text-slate-300 text-left px-4">
                    <th className="pb-2 font-black pl-4">Nom du Projet</th>
                    <th className="pb-2 font-black">Date Début</th>
                    <th className="pb-2 font-black">Date Fin Prévue</th>
                    <th className="pb-2 font-black text-right pr-4">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="group bg-slate-50/50 dark:bg-white/5 transition-all duration-200">
                    <td className="py-3 pl-4 rounded-l-2xl border-y border-l border-transparent">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-fleet/5 flex items-center justify-center text-fleet">
                          <Briefcase size={12} strokeWidth={2.5} />
                        </div>
                        <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase italic">
                          {(affectation.projet?.nom || affectation.Projet?.nom) || 'Hors Projet'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 border-y border-transparent">
                      <span className="text-[10px] font-bold text-slate-400">
                        {(affectation.projet?.date_debut || affectation.Projet?.date_debut) ? new Date(affectation.projet?.date_debut || affectation.Projet?.date_debut).toLocaleDateString('fr-FR') : '—'}
                      </span>
                    </td>
                    <td className="py-3 border-y border-transparent">
                      <span className="text-[10px] font-bold text-slate-400">
                        {(affectation.projet?.date_fin || affectation.Projet?.date_fin) ? new Date(affectation.projet?.date_fin || affectation.Projet?.date_fin).toLocaleDateString('fr-FR') : '—'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 rounded-r-2xl border-y border-r border-transparent text-right">
                      <div className={cn(
                        "inline-flex items-center gap-2 px-2 py-0.5 rounded-full",
                        isEnCours ? "bg-emerald-50 dark:bg-emerald-500/10" : "bg-slate-100 dark:bg-slate-800"
                      )}>
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          isEnCours ? "bg-emerald-500" : "bg-slate-400"
                        )} />
                        <span className={cn(
                          "text-[8px] font-black uppercase",
                          isEnCours ? "text-emerald-600" : "text-slate-500"
                        )}>
                          {isEnCours ? "Actif" : "Archivé"}
                        </span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {affectation.commentaire && (
              <div className="mt-4 p-4 rounded-2xl bg-slate-50/50 border border-slate-100/50">
                <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Commentaire</span>
                <p className="text-[10px] text-slate-600 italic leading-relaxed">{affectation.commentaire}</p>
              </div>
            )}
          </div>

          {/* Observations */}
          <div className="p-6 bg-slate-50/10 dark:bg-slate-900/20 rounded-3xl border border-slate-100 dark:border-slate-800">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-3 flex items-center gap-2">
              <MessageSquare size={14} /> Observations & Notes
            </h3>
            <p className="text-[10px] font-medium italic text-slate-600 dark:text-slate-400 leading-relaxed pl-3 border-l-2 border-fleet/20">
              {affectation.commentaire || "Aucune observation particulière enregistrée pour cette affectation."}
            </p>
          </div>
        </div>

        {/* Check-in Form */}
        {isEnCours && showCheckinForm && (
          <div className="p-8 bg-fleet/5 rounded-[2.5rem] border border-fleet/10 animate-in fade-in slide-in-from-top-4 duration-300">
            <h3 className="text-sm font-black uppercase tracking-widest text-fleet mb-6 flex items-center gap-3 italic">
              <ArrowDownLeft size={20} className="p-1 bg-fleet text-white rounded-lg" /> 
              Validation du Retour (Check-in)
            </h3>
            <form onSubmit={handleCheckinSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block ml-1">État au Retour</label>
                  <select
                    required
                    value={checkinData.etat_retour}
                    onChange={(e) => setCheckinData({ ...checkinData, etat_retour: e.target.value })}
                    className="w-full h-12 px-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-fleet/20 transition-all appearance-none italic"
                  >
                    <option value="">Sélectionner l'état...</option>
                    {etats?.map(e => (
                      <option key={e.id} value={e.id}>{e.libelle}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block ml-1">Commentaire de retour</label>
                  <textarea
                    value={checkinData.commentaire_retour}
                    onChange={(e) => setCheckinData({ ...checkinData, commentaire_retour: e.target.value })}
                    className="w-full p-4 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-fleet/20 transition-all resize-none italic"
                    rows={1}
                    placeholder="Note sur l'état du matériel..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="ghost" onClick={() => setShowCheckinForm(false)} className="rounded-xl font-black uppercase tracking-widest text-[10px]">
                  Annuler
                </Button>
                <Button type="submit" variant="fleet" className="rounded-full px-8 font-black uppercase tracking-widest text-[10px] shadow-lg shadow-fleet/20">
                  Valider le retour
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Action Toggle */}
        {isEnCours && !showCheckinForm && (
          <div className="flex justify-center pt-2">
            <Button 
              onClick={() => setShowCheckinForm(true)}
              className="group relative flex items-center gap-3 px-12 py-7 bg-fleet hover:bg-fleet-dark text-white rounded-[2rem] shadow-xl shadow-fleet/20 transition-all hover:-translate-y-1"
            >
              <div className="flex flex-col items-start">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-70">Action Requise</span>
                <span className="text-sm font-black uppercase italic tracking-widest">Effectuer le Check-in</span>
              </div>
              <ArrowDownLeft size={24} className="group-hover:translate-x-1 group-hover:translate-y-1 transition-transform" />
            </Button>
          </div>
        )}
      </div>
    </ModernModal>
  );
};

export default AffectationDetailModal;