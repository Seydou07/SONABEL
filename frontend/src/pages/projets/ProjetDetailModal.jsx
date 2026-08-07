import React from 'react';
import ModernModal from '../../components/ModernModal';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';
import {
  Building,
  Calendar,
  DollarSign,
  Users,
  Package,
  Briefcase,
  Fingerprint,
  FileText
} from 'lucide-react';
import { DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const ProjetDetailModal = ({ open, onClose, projet, unites }) => {
  if (!projet) return null;

  const agents = projet.agents || [];
  const affectations = (projet.affectations || []).filter(aff => aff.materiel_id || aff.Materiel);

  const getUniteLabel = (id) => {
    if (!id) return '—';
    const unite = (unites || []).find(u => String(u.id) === String(id));
    return unite ? (unite.sigle ? `${unite.sigle} — ${unite.nom}` : unite.nom) : id;
  };

  const getStatutLabel = (s) => {
    const m = {
      'en_cours': 'En cours',
      'termine': 'Terminé',
      'suspendu': 'Suspendu',
      'annule': 'Annulé'
    };
    return m[s] || s;
  };

  const statut = projet.statut;
  const statutStyle = statut === 'en_cours'
    ? "bg-fleet/10 text-fleet border border-fleet/20"
    : "bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700";

  const unite = getUniteLabel(projet.unite_id);
  const budget = projet.budget
    ? `${parseFloat(projet.budget).toLocaleString('fr-FR')} CFA`
    : 'Non défini';

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE PROJET"
      icon={Building}
      maxWidth="4xl"
      actions={<FermerButton onClick={onClose} />}
    >
      <div className="space-y-6">
        {/* ═══════════ 1. IDENTITÉ DU PROJET ═══════════ */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-6">
            <div className="w-24 h-24 rounded-2xl bg-fleet/10 border-2 border-fleet/20 flex items-center justify-center shrink-0">
              <Building size={36} className="text-fleet" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2 flex items-center gap-2">
                <Fingerprint size={13} /> Désignation du Projet
              </p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight">
                {projet.nom}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <Badge className={cn("h-8 text-xs font-bold uppercase tracking-wider px-4 rounded-lg", statutStyle)}>
                  {getStatutLabel(statut).toUpperCase()}
                </Badge>
                <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-fleet/10 text-fleet border border-fleet/20 px-4 rounded-lg">
                  <DollarSign size={13} className="mr-1.5" /> {budget}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════ 2. INFORMATIONS ADMINISTRATIVES ═══════════ */}
        <DetailCard title="Informations Administratives">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Date Lancement" value={projet.date_debut ? new Date(projet.date_debut).toLocaleDateString('fr-FR') : '—'} />
              <Row label="Statut" value={getStatutLabel(statut)} />
            </div>
            <div>
              <Row label="Échéance Prévue" value={projet.date_fin ? new Date(projet.date_fin).toLocaleDateString('fr-FR') : '—'} />
              <Row label="Unité" value={unite} />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 3. OBSERVATIONS & SCOPE ═══════════ */}
        <DetailCard title="Observations & Scope Technique">
          <div className="px-6 py-5">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
              {projet.description || "Aucune note technique n'a été rattachée à ce dossier de mission."}
            </p>
          </div>
        </DetailCard>

        {/* ═══════════ 4. RESSOURCES HUMAINES ═══════════ */}
        <DetailCard
          title={`Ressources Humaines (${agents.length})`}
          right={<Users size={16} className="text-slate-400" />}
        >
          {agents.length > 0 ? (
            <div className="px-6 py-4 space-y-2">
              {agents.map((agent, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0 group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-fleet/10 text-fleet flex items-center justify-center text-[10px] font-bold uppercase transition-colors">
                      {agent.nom?.charAt(0)}{agent.prenom?.charAt(0)}
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase">{agent.nom} {agent.prenom}</span>
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">{agent.matricule}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Aucun personnel affecté</p>
            </div>
          )}
        </DetailCard>

        {/* ═══════════ 5. PARC MATÉRIEL ASSIGNÉ ═══════════ */}
        <DetailCard title={`Parc Matériel Assigné (${affectations.length})`}>
          {affectations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-white dark:bg-slate-950">
                    <th className="px-6 py-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">Type</th>
                    <th className="px-6 py-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">Désignation</th>
                    <th className="px-6 py-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">N° de Série</th>
                    <th className="px-6 py-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">Responsable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {affectations.map((aff) => (
                    <tr key={aff.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase">
                          {aff.Materiel?.TypeMateriel?.nom || 'ITEM'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white uppercase">{aff.Materiel?.libelle || '—'}</td>
                      <td className="px-6 py-4 font-mono text-sm font-bold text-fleet">{aff.Materiel?.numero_serie || '—'}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                          {aff.Agent ? `${aff.Agent.nom} ${aff.Agent.prenom}` : '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <div className="flex flex-col items-center gap-2 opacity-60">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center">
                  <Package size={28} className="text-slate-300" />
                </div>
                <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Aucun équipement rattaché</p>
              </div>
            </div>
          )}
        </DetailCard>
      </div>
    </ModernModal>
  );
};

export default ProjetDetailModal;
