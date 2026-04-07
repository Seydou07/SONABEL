import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';
import { 
  X, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Briefcase, 
  Calendar, 
  Package, 
  Building,
  Computer,
  Info,
  Clock,
  ArrowRight,
  ShieldCheck,
  Tag,
  Activity
} from 'lucide-react';

const DataRow = ({ icon: Icon, label, value, className }) => (
  <div className={cn("flex items-center justify-between py-3 border-b border-slate-50 dark:border-slate-800/50 last:border-0", className)}>
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 group-hover:text-fleet transition-colors">
        {Icon && <Icon size={14} />}
      </div>
      <span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">{label}</span>
    </div>
    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{value || '—'}</span>
  </div>
);

const AgentDetailModal = ({ open, onClose, agent }) => {
  if (!agent) return null;

  const affectations = agent.Affectations || agent.affectations || [];
  const activeAffectations = affectations.filter(a => a.statut === 'en_cours' || a.statut === 'EN COURS');
  
  // Extraire les projets uniques de l'agent
  const assignedProjects = activeAffectations.map(a => a.Projet || a.projet).filter((p, idx, self) => p && self.findIndex(s => s?.id === p.id) === idx);
  const directProject = agent.Projet || agent.projet;
  if (directProject && !assignedProjects.find(p => p.id === directProject.id)) {
    assignedProjects.unshift(directProject);
  }

  return (
    <Dialog.Root open={open} onOpenChange={(val) => !val && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-[99999]" />        <Dialog.Content className="fixed top-1/2 left-[calc(50%+144px)] transform -translate-x-1/2 -translate-y-1/2 max-w-4xl w-[90%] md:w-full bg-white dark:bg-slate-950 rounded-[2.5rem] shadow-2xl overflow-hidden z-[100000] flex flex-col max-h-[85vh] border border-slate-100 dark:border-slate-800">
          
          {/* Top Bar - Green */}
          <div className="flex items-center justify-between px-8 h-14 bg-fleet text-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center text-white text-[10px] font-black italic">
                {agent.nom?.charAt(0)}{agent.prenom?.charAt(0)}
              </div>
              <Dialog.Title className="text-[11px] font-black uppercase tracking-[0.25em]">
                Fiche Agent Détaillée
              </Dialog.Title>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white transition-all">
              <X size={16} />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto no-scrollbar p-8 pt-6 space-y-8">
            
            {/* Header / Hero - Compact */}
            <div className="flex items-start justify-between border-b border-slate-50 dark:border-slate-900 pb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Badge className="bg-fleet/5 text-fleet border-fleet/10 font-bold text-[8px] tracking-[0.2em] px-2 py-0.5 rounded-full">
                    {agent.matricule}
                  </Badge>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" />
                    <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">Actif</span>
                  </div>
                </div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">
                  {agent.nom} <span className="text-fleet">{agent.prenom}</span>
                </h1>
                <div className="flex items-center gap-4 mt-1.5">
                  <p className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                    <ShieldCheck size={12} className="text-fleet" />
                    {agent.Fonction?.nom || agent.fonction || 'Non défini'}
                  </p>
                  <span className="text-slate-200">|</span>
                  <p className="text-xs font-bold text-fleet uppercase tracking-widest italic">{agent.service || 'Direction'}</p>
                </div>
              </div>
              
              <div className="hidden md:block bg-slate-50 dark:bg-slate-900/50 px-4 py-2 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.25em] mb-1">Dernière mise à jour</p>
                <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase italic">
                   {new Date().toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>

            {/* Identité & Coordonnées */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12">
              <div>
                <h3 className="text-[8px] font-black uppercase tracking-[0.3em] text-fleet mb-3 border-b border-fleet/5 pb-1.5">Identité & Statut</h3>
                <DataRow icon={User} label="Nom de famille" value={agent.nom} className="py-2" />
                <DataRow icon={User} label="Prénoms" value={agent.prenom} className="py-2" />
                <DataRow icon={Calendar} label="Date Naissance" value={agent.date_naissance ? new Date(agent.date_naissance).toLocaleDateString('fr-FR') : '—'} className="py-2" />
              </div>
              <div>
                <h3 className="text-[8px] font-black uppercase tracking-[0.3em] text-fleet mb-3 border-b border-fleet/5 pb-1.5">Coordonnées</h3>
                <DataRow icon={Phone} label="Contact Direct" value={agent.telephone} className="py-2" />
                <DataRow icon={Mail} label="Email Pro" value={agent.email} className="py-2" />
                <DataRow icon={MapPin} label="Bureau Principal" value={agent.service} className="py-2" />
              </div>
            </div>

            {/* Projets Section - TABLE Layout */}
            <div>
               <h3 className="text-[8px] font-black uppercase tracking-[0.3em] text-fleet mb-3 border-b border-fleet/5 pb-1.5">Projets Assignés</h3>
               {assignedProjects.length > 0 ? (
                 <div className="overflow-x-auto">
                   <table className="w-full border-separate border-spacing-y-2">
                     <thead>
                       <tr className="text-[8px] font-black uppercase tracking-[0.25em] text-slate-300 text-left px-4">
                         <th className="pb-2 font-black pl-4">Projet</th>
                         <th className="pb-2 font-black">Date Début</th>
                         <th className="pb-2 font-black">Date Fin Prévue</th>
                         <th className="pb-2 font-black text-right pr-4">Statut</th>
                       </tr>
                     </thead>
                     <tbody>
                       {assignedProjects.map((project, idx) => (
                         <tr key={idx} className="group hover:bg-slate-50 dark:hover:bg-white/5 transition-all duration-200">
                           <td className="py-3 pl-4 rounded-l-2xl border-y border-l border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-800">
                             <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-lg bg-fleet/5 flex items-center justify-center text-fleet">
                                   <Briefcase size={12} strokeWidth={2.5} />
                                </div>
                                <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase italic">
                                  {project.nom}
                                </span>
                             </div>
                           </td>
                           <td className="py-3 border-y border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-800">
                              <span className="text-[10px] font-bold text-slate-400">
                                {project.date_debut ? new Date(project.date_debut).toLocaleDateString('fr-FR') : '—'}
                              </span>
                           </td>
                           <td className="py-3 border-y border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-800">
                              <span className="text-[10px] font-bold text-slate-400">
                                {project.date_fin ? new Date(project.date_fin).toLocaleDateString('fr-FR') : '—'}
                              </span>
                           </td>
                           <td className="py-3 pr-4 rounded-r-2xl border-y border-r border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-800 text-right">
                              <div className={cn(
                                "inline-flex items-center gap-2 px-2 py-0.5 rounded-full",
                                project.statut === 'en_cours' ? "bg-emerald-50 dark:bg-emerald-500/10" : "bg-slate-100 dark:bg-slate-800"
                              )}>
                                 <div className={cn(
                                   "w-1.5 h-1.5 rounded-full",
                                   project.statut === 'en_cours' ? "bg-emerald-500" : "bg-slate-400"
                                 )} />
                                 <span className={cn(
                                   "text-[8px] font-black uppercase",
                                   project.statut === 'en_cours' ? "text-emerald-600" : "text-slate-500"
                                 )}>
                                   {project.statut === 'en_cours' ? 'EN COURS' : 'TERMINÉ'}
                                 </span>
                              </div>
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 </div>
               ) : (
                 <div className="py-4 px-6 bg-slate-50 dark:bg-slate-900/30 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Aucun projet affecté</p>
                 </div>
               )}
            </div>

            {/* Materials Section - TABLE Layout */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-4 border-b border-fleet/10 pb-2">
                <h3 className="text-[8px] font-black uppercase tracking-[0.3em] text-fleet">Matériels Affectés</h3>
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{affectations.length} ITEM{affectations.length > 1 ? 'S' : ''}</span>
              </div>

              {activeAffectations.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full border-separate border-spacing-y-2">
                    <thead>
                      <tr className="text-[8px] font-black uppercase tracking-[0.25em] text-slate-300 text-left px-4">
                        <th className="pb-2 font-black pl-4">Type</th>
                        <th className="pb-2 font-black">Marque</th>
                        <th className="pb-2 font-black">Libellé / Modèle</th>
                        <th className="pb-2 font-black">N° Série</th>
                        <th className="pb-2 font-black">Date Affectation</th>
                        <th className="pb-2 font-black text-right pr-4">État</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeAffectations.map((aff, i) => (
                        <tr key={i} className="group hover:bg-slate-50 dark:hover:bg-white/5 transition-all duration-200">
                          <td className="py-3 pl-4 rounded-l-2xl border-y border-l border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-800">
                            <div className="flex items-center gap-2">
                               <div className="w-6 h-6 rounded-lg bg-fleet/5 flex items-center justify-center text-fleet">
                                  <Computer size={12} strokeWidth={2.5} />
                               </div>
                               <span className="text-[10px] font-black text-slate-700 dark:text-slate-300 uppercase italic">
                                 {aff.Materiel?.TypeMateriel?.nom || 'Autre'}
                               </span>
                            </div>
                          </td>
                          <td className="py-3 border-y border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-800">
                             <div className="flex items-center gap-1.5">
                               <Tag size={10} className="text-slate-300" />
                               <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase">{aff.Materiel?.Marque?.nom || 'N/A'}</span>
                             </div>
                          </td>
                          <td className="py-3 border-y border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-800">
                             <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase truncate max-w-[150px] inline-block">
                               {aff.Materiel?.libelle}
                             </span>
                          </td>
                          <td className="py-3 border-y border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-800">
                             <span className="text-[10px] font-black text-fleet tracking-tighter">
                               {aff.Materiel?.numero_serie}
                             </span>
                          </td>
                          <td className="py-3 border-y border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-800">
                             <span className="text-[10px] font-bold text-slate-400">
                               {new Date(aff.date_affectation).toLocaleDateString('fr-FR')}
                             </span>
                          </td>
                          <td className="py-3 pr-4 rounded-r-2xl border-y border-r border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-800 text-right">
                             <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                <span className="text-[8px] font-black text-emerald-600 uppercase">OK</span>
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-10 text-center">
                   <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">Aucun matériel à l'inventaire</p>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="h-16 border-t border-slate-50 dark:border-slate-900 flex items-center justify-end px-8 shrink-0 bg-white dark:bg-slate-950">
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

export default AgentDetailModal;

