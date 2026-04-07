import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';
import { 
  X, 
  Building, 
  Calendar, 
  DollarSign, 
  Users, 
  Package, 
  Activity,
  User,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';

const InfoRow = ({ label, value, icon: Icon }) => (
  <div className="flex justify-between items-center py-2 group">
    <div className="flex items-center gap-2">
      {Icon && <Icon size={14} className="text-slate-400 group-hover:text-fleet transition-colors" />}
      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</span>
    </div>
    <span className="text-sm font-black text-slate-900">{value || '—'}</span>
  </div>
);

const SectionCard = ({ title, icon: Icon, children, className }) => (
  <div className={cn("p-5 bg-white rounded-[2rem] border border-slate-100 shadow-sm", className)}>
    <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-50">
      <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-fleet">
        <Icon size={16} />
      </div>
      <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{title}</h4>
    </div>
    <div className="divide-y divide-slate-50">
      {children}
    </div>
  </div>
);

const ProjetDetailModal = ({ open, onClose, projet }) => {
  if (!projet) return null;

  const agents = projet.agents || [];
  const affectations = projet.affectations || [];

  const getStatutLabel = (s) => {
    const m = {
      'en_cours': 'En cours',
      'termine': 'Terminé',
      'suspendu': 'Suspendu',
      'annule': 'Annulé'
    };
    return m[s] || s;
  };

  const getStatutVariant = (s) => {
    const m = {
      'en_cours': 'status_info',
      'termine': 'status_success',
      'suspendu': 'status_warning',
      'annule': 'status_danger'
    };
    return m[s] || 'fleet';
  };

  return (
    <Dialog.Root open={open} onOpenChange={(val) => !val && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-[99999]" />
        <Dialog.Content className="fixed top-1/2 left-[calc(50%+144px)] transform -translate-x-1/2 -translate-y-1/2 max-w-4xl w-[90%] md:w-full bg-white dark:bg-slate-950 rounded-[2.5rem] shadow-2xl overflow-hidden z-[100000] flex flex-col max-h-[85vh] border border-slate-100 dark:border-slate-800">
          {/* Header - Compact h-14 */}
          <div className="bg-fleet h-14 px-8 text-white flex justify-between items-center shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center text-white text-[10px] font-black italic uppercase">
                {projet.nom?.charAt(0)}{projet.nom?.charAt(1)}
              </div>
              <Dialog.Title className="text-[11px] font-black uppercase tracking-[0.25em]">
                Fiche Projet Détaillée
              </Dialog.Title>
            </div>
            
            <div className="flex items-center gap-4">
              <Badge variant={getStatutVariant(projet.statut)} className="uppercase font-black text-[8px] tracking-[0.2em] px-2 py-0.5 rounded-full">
                {getStatutLabel(projet.statut).toUpperCase()}
              </Badge>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-full text-white transition-all"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto no-scrollbar p-8 pt-6 space-y-8">
            {/* Hero Section - Compact */}
            <div className="flex items-start justify-between border-b border-slate-50 pb-6">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 mb-1.5 pl-0.5">
                   <div className="w-1.5 h-1.5 rounded-full bg-fleet shadow-[0_0_5px_rgba(0,100,0,0.5)]" />
                   <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.25em]">Détails Stratégiques</span>
                </div>
                <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tighter italic leading-none">{projet.nom}</h3>
                <p className="text-xs font-bold text-slate-500 mt-3 leading-relaxed max-w-xl">
                   {projet.description || "Ce projet fait partie du plan de modernisation des infrastructures et équipements du réseau."}
                </p>
              </div>
              <div className="hidden md:block text-right bg-slate-50 px-5 py-3 rounded-2xl border border-slate-100">
                 <p className="text-[8px] font-black uppercase text-slate-400 tracking-[0.25em] mb-1">Budget Alloué</p>
                 <p className="text-xl font-black text-fleet italic">
                    {projet.budget ? `${parseFloat(projet.budget).toLocaleString('fr-FR')} FCFA` : '—'}
                 </p>
              </div>
            </div>

            {/* Planning & Infos */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <div className="md:col-span-1 space-y-6">
                  <div>
                    <h4 className="text-[8px] font-black uppercase tracking-[0.3em] text-fleet mb-3 border-b border-fleet/5 pb-1.5 pr-4">Chronologie</h4>
                    <div className="space-y-1">
                       <InfoRow label="Date de Lancement" value={projet.date_debut ? new Date(projet.date_debut).toLocaleDateString() : '—'} icon={Calendar} />
                       <InfoRow label="Échéance Prévue" value={projet.date_fin ? new Date(projet.date_fin).toLocaleDateString() : '—'} icon={Calendar} />
                       <InfoRow label="État Actuel" value={getStatutLabel(projet.statut)} icon={Activity} />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-[8px] font-black uppercase tracking-[0.3em] text-fleet mb-3 border-b border-fleet/5 pb-1.5 pr-4">Organisation</h4>
                    <div className="space-y-1">
                       <InfoRow label="Département" value={projet.service || 'Direction'} icon={Building} />
                       <InfoRow label="ID Interne" value={`PRJ-${projet.id?.toString().padStart(3, '0')}`} icon={ShieldCheck} />
                    </div>
                  </div>
               </div>

               {/* Equipe / Agents */}
               <div className="md:col-span-2">
                 <div className="flex items-center justify-between mb-3 border-b border-fleet/5 pb-1.5">
                   <h4 className="text-[8px] font-black uppercase tracking-[0.3em] text-fleet">Équipe Projectuelle</h4>
                   <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{agents.length} AGENT{agents.length > 1 ? 'S' : ''}</span>
                 </div>
                 
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[220px] overflow-y-auto no-scrollbar pr-1">
                   {agents.length > 0 ? (
                     agents.map((agent, i) => (
                       <div key={i} className="flex items-center gap-3 p-2.5 bg-slate-50/50 rounded-xl border border-slate-100 hover:border-fleet/20 transition-all group">
                         <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-fleet font-black text-[9px] border border-slate-200 group-hover:bg-fleet group-hover:text-white group-hover:border-fleet transition-all uppercase italic">
                           {agent.nom?.charAt(0)}{agent.prenom?.charAt(0)}
                         </div>
                         <div className="min-w-0 flex-1">
                           <p className="text-[11px] font-black text-slate-900 truncate uppercase tracking-tight">{agent.nom} {agent.prenom}</p>
                           <p className="text-[9px] font-bold text-slate-400 truncate tracking-widest uppercase mb-0.5">{agent.Fonction?.nom || agent.service || 'Spécialiste'}</p>
                           <p className="text-[8px] font-black text-fleet/70 uppercase tracking-widest">{agent.matricule || '—'}</p>
                         </div>
                       </div>
                     ))
                   ) : (
                     <div className="col-span-2 py-8 bg-slate-50/30 rounded-2xl border border-dashed border-slate-200 text-center">
                       <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 italic">Aucun agent assigné pour le moment</p>
                     </div>
                   )}
                 </div>
               </div>
            </div>

            {/* Matériels affectés - Table Simple */}
            <div>
               <div className="flex items-center justify-between mb-4 border-b border-fleet/10 pb-2">
                 <h3 className="text-[8px] font-black uppercase tracking-[0.3em] text-fleet">Ressources Matérielles</h3>
                 <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{affectations.length} ITEM{affectations.length > 1 ? 'S' : ''}</span>
               </div>
               
               {affectations.length > 0 ? (
                 <div className="max-h-[200px] overflow-y-auto no-scrollbar border border-slate-100 rounded-2xl">
                    <table className="w-full text-left border-collapse">
                       <thead className="sticky top-0 bg-slate-50 z-10">
                          <tr className="text-[8px] font-black uppercase tracking-widest text-slate-400">
                             <th className="py-2.5 pl-6">Matériel</th>
                             <th className="py-2.5">Marque</th>
                             <th className="py-2.5">Type</th>
                             <th className="py-2.5">N° Série</th>
                             <th className="py-2.5 text-right pr-6">Utilisateur</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-50">
                           {affectations.map((aff, i) => (
                              <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                 <td className="py-3 pl-6">
                                    <div className="flex items-center gap-2">
                                       <Package size={12} className="text-fleet/40" />
                                       <span className="text-[10px] font-bold text-slate-700 uppercase">{aff.Materiel?.libelle}</span>
                                    </div>
                                 </td>
                                 <td className="py-3">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{aff.Materiel?.Marque?.nom || '—'}</span>
                                 </td>
                                 <td className="py-3">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{aff.Materiel?.TypeMateriel?.nom || '—'}</span>
                                 </td>
                                 <td className="py-3">
                                    <span className="text-[10px] font-black text-fleet tracking-tighter uppercase italic">{aff.Materiel?.numero_serie}</span>
                                 </td>
                                 <td className="py-3 text-right pr-6 align-middle">
                                    <div className="flex flex-col items-end gap-0.5">
                                       <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">{aff.Agent?.nom} {aff.Agent?.prenom}</span>
                                       <span className="text-[8px] font-black text-fleet/70 uppercase tracking-widest">{aff.Agent?.matricule || '—'}</span>
                                    </div>
                                 </td>
                              </tr>
                           ))}
                       </tbody>
                    </table>
                 </div>
               ) : (
                 <div className="py-10 bg-slate-50/30 rounded-2xl border border-dashed border-slate-200 text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">Aucune ressource matérielle inventoriée</p>
                 </div>
               )}
            </div>
          </div>

          {/* Footer - Minimal */}
          <div className="h-16 border-t border-slate-50 flex items-center justify-end px-8 shrink-0 bg-white">
            <button 
              onClick={onClose} 
              className="h-9 px-10 rounded-full bg-fleet text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-fleet/20 hover:-translate-y-0.5 transition-all"
            >
              Fermer la Fiche
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default ProjetDetailModal;
