import React from 'react';
import ModernModal from '../../components/ModernModal';
import { History, Calendar, Clock, User, Monitor, ClipboardList, Info, ArrowRight, Edit3, ShieldCheck } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';

const InfoRow = ({ label, value, icon: Icon, colorClass = "text-slate-900" }) => (
  <div className="flex justify-between items-center py-1.5 group border-b border-slate-50 last:border-0 last:pb-0 transition-all hover:bg-slate-50/50 px-1 rounded-lg">
    <div className="flex items-center gap-2 shrink-0 pr-4">
      {Icon && <Icon size={14} className="text-slate-400 group-hover:text-fleet transition-colors truncate" />}
      <span className="text-[9px] font-black uppercase tracking-[0.1em] text-slate-400">{label}</span>
    </div>
    <span className={cn("text-[13px] font-black uppercase tracking-tight italic text-right truncate max-w-[60%]", colorClass)} title={value || ''}>{value || '—'}</span>
  </div>
);

const HistoriqueDetailModal = ({ open, onClose, event, buildDescription, getTypeLabel, getTypeColor, getTypeIcon }) => {
  if (!event) return null;

  const desc = buildDescription(event);
  const dateObj = new Date(event.date_mouvement);
  const type_mouvement = event.type_mouvement?.toLowerCase();

  // Scenarios Definition
  const isAgentOp = type_mouvement === 'agent';
  const isMaterielOp = type_mouvement === 'materiel';
  const isAffectation = type_mouvement === 'affectation';
  const isRetour = type_mouvement === 'retour' || type_mouvement === 'desaffectation';
  const isTransfert = type_mouvement === 'transfert_projet';

  // Card Visibility Logic
  const showMaterielCard = isMaterielOp || isAffectation || isRetour || isTransfert;
  const showAgentCard = isAgentOp || isAffectation || isRetour || isTransfert;
  const showProjectCard = isAffectation || isRetour || isTransfert;
  const showChangesCard = event.details && typeof event.details === 'object' && Object.keys(event.details).length > 0;

  // Header Title Logic
  const getHeaderTitle = () => {
    if (isAgentOp) return showChangesCard ? "Modification de Profil Agent" : "Enregistrement Nouvel Agent";
    if (isMaterielOp) return showChangesCard ? "Mise à Jour Fiche Matériel" : "Enregistrement Nouveau Matériel";
    if (isAffectation) return "Affectation de Matériel";
    if (isRetour) return "Check-in (Retour Matériel)";
    if (isTransfert) return "Transfert Inter-Projet";
    return getTypeLabel(event.type_mouvement);
  };

  const extractAgentName = (comm) => {
    if (!comm) return null;
    const match = comm.match(/(?:Ajout|Modification) de l'agent: (.*) \(/i);
    return match ? match[1] : null;
  };

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="Détails de l'Historique"
      icon={History}
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {/* Main Header Card */}
        <div 
          className="p-5 bg-white rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden"
          style={{ borderLeft: `8px solid ${getTypeColor(event.type_mouvement)}` }}
        >
          <div className="absolute top-0 right-0 p-6 opacity-5">
            {getTypeIcon(event.type_mouvement)}
          </div>
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-start gap-3">
              <div className="flex-1">
                <Badge 
                  style={{ backgroundColor: `${getTypeColor(event.type_mouvement)}15`, color: getTypeColor(event.type_mouvement), borderColor: `${getTypeColor(event.type_mouvement)}30` }}
                  className="font-black uppercase tracking-widest px-3 py-0.5 mb-2 border text-[10px]"
                >
                  {getHeaderTitle()}
                </Badge>
                <h3 className="text-xl font-black tracking-tight leading-tight italic uppercase text-slate-900">
                  {desc}
                </h3>
              </div>
              <div className="flex md:flex-col items-center md:items-end gap-3 md:gap-1 text-slate-500 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-fleet" />
                  <span className="text-xs font-black italic">{dateObj.toLocaleDateString('fr-FR')}</span>
                </div>
                <div className="flex items-center gap-2 pt-0.5 border-l md:border-l-0 md:border-t border-slate-200 pl-3 md:pl-0 md:mt-1">
                  <Clock size={14} className="text-fleet" />
                  <span className="text-[10px] font-black uppercase tracking-widest">
                    {dateObj.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 1. Matériel Card */}
          {showMaterielCard && (
            <div className="p-5 bg-white rounded-[2rem] border border-slate-100 shadow-sm border-t-4 border-t-fleet/20">
              <h4 className="text-[10px] font-black uppercase text-fleet tracking-widest mb-3 flex items-center gap-2 bg-fleet/5 p-2 rounded-xl border border-fleet/10">
                <Monitor size={12} /> Informations du Matériel
              </h4>
              {event.Materiel ? (
                <div className="space-y-0.5">
                  <InfoRow label="Libellé" value={event.Materiel.libelle} />
                  <InfoRow label="N° Série" value={event.Materiel.numero_serie} colorClass="text-fleet font-bold" />
                  <InfoRow label="Type" value={event.Materiel.TypeMateriel?.nom} />
                  <InfoRow label="Marque" value={event.Materiel.Marque?.nom} />
                  {event.Materiel.Localisation && <InfoRow label="Localisation" value={event.Materiel.Localisation.nom} />}
                  {event.Materiel.EtatMateriel && <InfoRow label="État Actuel" value={event.Materiel.EtatMateriel.libelle} colorClass="text-emerald-600" />}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 opacity-40">
                  <Monitor size={24} strokeWidth={1} />
                  <p className="text-[9px] font-bold uppercase italic mt-1">Détails indisponibles</p>
                </div>
              )}
            </div>
          )}

          {/* 2. Agent Card */}
          {showAgentCard && (
            <div className={cn(
              "p-5 bg-white rounded-[2rem] border border-slate-100 shadow-sm border-t-4",
              isRetour ? "border-t-rose-200" : "border-t-emerald-200"
            )}>
              <h4 className={cn(
                "text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-2 p-2 rounded-xl border",
                isRetour ? "text-rose-500 bg-rose-50 border-rose-100" : "text-emerald-500 bg-emerald-50 border-emerald-100"
              )}>
                <User size={12} /> {isRetour ? "Ancien Détenteur" : "Agent Responsable"}
              </h4>
              {(event.nouvelAgent || event.ancienAgent || extractAgentName(event.commentaire)) ? (
                <div className="space-y-0.5">
                  {(() => {
                    const agent = isRetour ? (event.ancienAgent || event.nouvelAgent) : (event.nouvelAgent || event.ancienAgent);
                    const fallbackName = extractAgentName(event.commentaire);
                    return (
                      <>
                        <InfoRow label="Nom Complet" value={agent ? `${agent.nom} ${agent.prenom || ''}` : fallbackName} colorClass="text-slate-900 font-bold" />
                        {agent ? (
                          <>
                            <InfoRow label="Matricule" value={agent.matricule} />
                            {agent.Fonction && <InfoRow label="Fonction" value={agent.Fonction.nom} />}
                            {agent.telephone && <InfoRow label="Téléphone" value={agent.telephone} />}
                            {agent.email && <InfoRow label="Email" value={agent.email} colorClass="text-slate-500 lowercase font-medium" />}
                          </>
                        ) : (
                          <p className="text-[10px] font-bold text-slate-400 italic mt-2 text-center py-2 bg-slate-50 rounded-lg">Fiche détaillée non liée (log ancien)</p>
                        )}
                      </>
                    );
                  })()}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 opacity-40">
                  <User size={24} strokeWidth={1} />
                  <p className="text-[9px] font-bold uppercase italic mt-1">Agent non identifié</p>
                </div>
              )}
            </div>
          )}

          {/* 3. Projets Card */}
          {showProjectCard && (
            <div className="p-5 bg-white rounded-[2rem] border border-slate-100 shadow-sm md:col-span-2">
              <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2 bg-slate-100 p-2 rounded-xl border border-slate-200">
                <ClipboardList size={12} /> Contexte & Destination
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
                <div className="flex flex-col">
                  <span className="text-[8px] font-black uppercase text-rose-400 mb-1">ORIGINE</span>
                  <div className="p-3 bg-rose-50/30 rounded-2xl border border-rose-100 border-dashed">
                    <p className="text-xs font-black text-rose-900 uppercase italic">
                      {event.ancienProjet?.nom || (isAffectation ? "Stock Magasin" : "Inconnu")}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end text-right">
                  <span className="text-[8px] font-black uppercase text-emerald-400 mb-1">DESTINATION</span>
                  <div className="p-3 bg-emerald-50/30 rounded-2xl border border-emerald-100 border-dashed w-full">
                    <p className="text-xs font-black text-emerald-900 uppercase italic">
                      {event.nouvelProjet?.nom || (isRetour ? (event.commentaire?.includes('→') ? event.commentaire.split('→')[1].trim() : "Magasin Central") : "Stock")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 4. Modification Details */}
        {showChangesCard && (
          <div className="p-5 bg-white rounded-[2rem] border border-emerald-100 shadow-sm overflow-hidden relative bg-emerald-50/10">
            <h4 className="text-[10px] font-black uppercase text-emerald-600 tracking-widest mb-4 flex items-center gap-3">
              <div className="w-1.5 h-3 bg-emerald-500 rounded-full" /> 
              Détails des Modifications (Changements Détectés)
            </h4>
            <div className="grid grid-cols-1 gap-2 mb-6">
              {Object.entries(event.details).map(([field, vals]) => (
                <div key={field} className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 bg-white/80 rounded-2xl border border-slate-100 group transition-all">
                  <div className="flex items-center gap-2">
                    <Edit3 size={12} className="text-slate-300" />
                    <span className="text-[9px] font-black uppercase tracking-tight text-slate-500 min-w-[100px]">
                      {field.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-1 justify-end max-w-full">
                    <div className="bg-red-50 px-2 py-1 rounded-lg border border-red-100">
                      <p className="text-[10px] font-bold text-red-600 line-through truncate leading-tight">{vals.ancien || '—'}</p>
                    </div>
                    <ArrowRight size={10} className="text-slate-200" />
                    <div className="bg-green-50 px-2 py-1 rounded-lg border border-green-100">
                      <p className="text-[11px] font-black text-green-600 italic uppercase truncate leading-tight">{vals.nouveau || '—'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Comprehensive View Section - User Requested "Toutes les informations" */}
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3 flex items-center gap-2 px-2 mt-4 border-t border-slate-100 pt-4">
              <ClipboardList size={12} /> Résumé Complet du Changement
            </h4>
            <div className="bg-white/50 p-4 rounded-2xl border border-slate-100 space-y-2">
              {Object.entries(event.details).map(([field, vals]) => (
                <div key={`summary-${field}`} className="flex justify-between items-center text-[10px] pb-1 border-b border-slate-50 last:border-0 last:pb-0">
                  <span className="font-bold text-slate-400 uppercase">{field.replace(/_/g, ' ')} :</span>
                  <span className="font-black text-green-600 italic uppercase ml-4 text-right">{vals.nouveau || '—'}</span>
                </div>
              ))}
              {/* Contextual Information based on Relations */}
              {isMaterielOp && event.Materiel && (
                <div className="pt-2 mt-2 border-t border-slate-100">
                   <p className="text-[8px] font-black uppercase text-slate-300 mb-2">État des Relations au moment du log</p>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col"><span className="text-[8px] font-bold text-slate-400 uppercase">Matériel</span><span className="text-[10px] font-black text-slate-900 truncate">{event.Materiel.libelle}</span></div>
                      <div className="flex flex-col"><span className="text-[8px] font-bold text-slate-400 uppercase">Agent</span><span className="text-[10px] font-black text-slate-900 truncate">{event.nouvelAgent ? `${event.nouvelAgent.nom} ${event.nouvelAgent.prenom || ''}` : 'N/A'}</span></div>
                      <div className="flex flex-col"><span className="text-[8px] font-bold text-slate-400 uppercase">Projet</span><span className="text-[10px] font-black text-slate-900 truncate">{event.nouvelProjet?.nom || 'N/A'}</span></div>
                      <div className="flex flex-col"><span className="text-[8px] font-bold text-slate-400 uppercase">Service</span><span className="text-[10px] font-black text-fleet">{event.Materiel.service || 'N/A'}</span></div>
                   </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Comment section */}
        {event.commentaire && (
          <div className="p-4 bg-amber-50/50 rounded-[2rem] border border-amber-100 shadow-sm border-l-4 border-l-amber-400">
            <h4 className="text-[9px] font-black uppercase text-amber-500 tracking-widest mb-1 flex items-center gap-2">
              <div className="w-1 h-1 bg-amber-500 rounded-full" /><Info size={12} /> Note de l'Action
            </h4>
            <p className="text-xs font-bold text-amber-900 leading-relaxed italic">
              {event.commentaire}
            </p>
          </div>
        )}

        {/* Footer Audit */}
        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-fleet shrink-0" size={16} />
            <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 italic">Audit Système</p>
          </div>
          <span className="text-[8px] font-bold text-slate-200 uppercase tracking-tighter">ID: {event.id}</span>
        </div>
      </div>
    </ModernModal>
  );
};

export default HistoriqueDetailModal;
