import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';
import { 
  X, 
  Monitor, 
  Calendar, 
  MapPin, 
  ShieldCheck, 
  Package,
  User,
  BadgeAlert,
  FileText
} from 'lucide-react';

const InfoRow = ({ label, value, icon: Icon, isExpired = false }) => (
  <div className="flex justify-between items-center py-2 group">
    <div className="flex items-center gap-2">
      {Icon && <Icon size={14} className="text-slate-400 group-hover:text-fleet transition-colors" />}
      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</span>
    </div>
    <div className="flex items-center gap-2">
      <span className={cn(
        "text-sm font-black",
        isExpired ? "text-rose-600" : "text-slate-900"
      )}>
        {value || '—'}
      </span>
      {isExpired && (
        <Badge variant="status_danger" className="h-4 p-0 px-1 text-[8px]">EXPIRÉ</Badge>
      )}
    </div>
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

const MaterielDetailModal = ({ open, onClose, materiel }) => {
  const [activeTab, setActiveTab] = useState('details');

  if (!materiel) return null;

  const isAffecte = materiel.Affectations?.length > 0 || materiel.affectations?.length > 0;
  const status = isAffecte ? 'Affecté' : 'Disponible';
  const statusVariant = isAffecte ? 'status_danger' : 'status_success';

  // Check for expired status (dummy logic for demo)
  const isExpired = materiel.EtatMateriel?.libelle === 'En Panne' || materiel.status === 'Expired';

  return (
    <Dialog.Root open={open} onOpenChange={(val) => !val && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-[99999]" />
        <Dialog.Content className="fixed top-1/2 left-[calc(50%+144px)] transform -translate-x-1/2 -translate-y-1/2 max-w-4xl w-[90%] md:w-full bg-white dark:bg-slate-950 rounded-[2.5rem] shadow-2xl overflow-hidden z-[100000] flex flex-col max-h-[85vh] border border-slate-100 dark:border-slate-800">
          {/* Header */}
          <div className="bg-fleet h-14 px-8 text-white flex justify-between items-center shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white/10 rounded-xl hidden">
                <Monitor size={24} className="text-white" />
              </div>
              <div>
                <Dialog.Title className="text-[11px] font-black uppercase tracking-[0.25em]">
                  Fiche Détail Matériel
                </Dialog.Title>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Badge variant="fleet" className="bg-white/10 text-white border-white/20 uppercase font-black text-[10px]">
                {status}
              </Badge>
              <button 
                onClick={onClose}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Banner Alert for Critical Issues */}
          {isExpired && (
            <div className="bg-rose-50 border-b border-rose-100 p-3 flex items-center justify-center gap-2 animate-pulse">
              <BadgeAlert size={16} className="text-rose-600" />
              <span className="text-[10px] font-black uppercase tracking-widest text-rose-600">Attention : Équipement hors service ou expiré</span>
            </div>
          )}

          <div className="p-6 h-[70vh] overflow-y-auto no-scrollbar">
            {/* Quick Summary Card */}
            <div className="p-4 bg-white rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between gap-4 mb-6">
               <div className="flex items-center gap-4">
                 <div className="w-14 h-14 bg-fleet rounded-[2rem] flex items-center justify-center text-white shadow-lg shadow-fleet/20">
                   <Package size={28} />
                 </div>
                 <div>
                   <h3 className="font-black text-lg uppercase leading-tight text-slate-900">{materiel.libelle}</h3>
                   <div className="flex items-center gap-2">
                     <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{materiel.numero_serie}</span>
                     <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                     <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{materiel.Marque?.nom || 'Marque Inconnue'}</span>
                   </div>
                 </div>
               </div>
               <div className="text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1">Valeur Estimée</p>
                  <p className="font-black text-xl text-fleet">
                    {materiel.valeur ? `${parseFloat(materiel.valeur).toLocaleString()} FCFA` : 'N/A'}
                  </p>
               </div>
            </div>

            <div className="w-full space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  {/* Technical Data */}
                  <SectionCard title="Données Techniques" icon={ShieldCheck}>
                    <InfoRow label="Type" value={materiel.TypeMateriel?.nom} icon={Package} />
                    <InfoRow label="État" value={materiel.EtatMateriel?.libelle} icon={ShieldCheck} isExpired={isExpired} />
                    <InfoRow label="N° Série" value={materiel.numero_serie} icon={FileText} />
                    <InfoRow label="Marque" value={materiel.Marque?.nom} />
                  </SectionCard>

                  {/* Administration */}
                  <SectionCard title="Administration" icon={User}>
                    <div className="flex justify-between items-center py-2 group">
                      <div className="flex items-center gap-2">
                        <User size={14} className="text-slate-400 group-hover:text-fleet transition-colors" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Détenteur</span>
                      </div>
                      <div className="text-right">
                        {(() => {
                           const aff = materiel.Affectations?.[0] || materiel.affectations?.[0];
                           const agent = aff?.Agent || aff?.agent;
                           if (agent) {
                             return (
                               <>
                                 <p className="text-[11px] font-black text-slate-900 leading-tight uppercase">{agent.nom} {agent.prenom}</p>
                                 <p className="text-[9px] font-bold text-fleet/70 uppercase tracking-widest mt-0.5">{agent.matricule || '—'}</p>
                               </>
                             );
                           }
                           return <Badge variant="status_success" className="h-5 px-3 text-[9px] font-black uppercase border border-emerald-200">Disponible</Badge>;
                        })()}
                      </div>
                    </div>
                    <div className="flex justify-between items-center py-2 group border-t border-slate-50 mt-1 pt-3">
                      <div className="flex items-center gap-2">
                        <Package size={14} className="text-slate-400 group-hover:text-fleet transition-colors" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Projet AFFECTÉ</span>
                      </div>
                      <div className="text-right">
                         <span className="text-[11px] font-black text-fleet uppercase tracking-tighter italic">
                           {(() => {
                             const activeAff = (materiel.Affectations || materiel.affectations || []).find(a => a.statut === 'en_cours' || a.statut === 'EN COURS');
                             return activeAff?.Projet?.nom || activeAff?.projet?.nom || materiel.Projet?.nom || materiel.projet?.nom || 'AUCUN PROJET';
                           })()}
                         </span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center py-2 group">
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-slate-400 group-hover:text-fleet transition-colors" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Service</span>
                      </div>
                      <div className="text-right">
                         <span className="text-[11px] font-black text-slate-900 uppercase tracking-wider">{materiel.service || '—'}</span>
                      </div>
                    </div>
                  </SectionCard>
                </div>
                
                {/* Description Card */}
                <div className="p-5 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">Description Complète</h4>
                  <p className="text-sm text-slate-600 leading-relaxed font-medium bg-slate-50 p-4 rounded-xl border border-slate-100">
                    {materiel.description || "Aucune description supplémentaire fournie pour cet équipement."}
                  </p>
                </div>
             </div>
          </div>

          <div className="h-16 border-t border-slate-100 flex items-center justify-end px-8 shrink-0 bg-white gap-3 rounded-b-[2.5rem]">
            <Button 
              onClick={onClose} 
              variant="outline"
              className="font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-slate-50"
            >
              Fermer la Fiche
            </Button>
            <Button 
              variant="fleet"
              className="font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-fleet/20"
            >
              Imprimer PV
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default MaterielDetailModal;
