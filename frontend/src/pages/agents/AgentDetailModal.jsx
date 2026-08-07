import React from 'react';
import ModernModal from '../../components/ModernModal';
import { Badge } from '../../components/ui/Badge';
import { User, Briefcase, Building, Computer, Package, Fingerprint } from 'lucide-react';

const Row = ({ label, value }) => (
  <div className="flex items-center justify-between gap-6 py-3.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0">{label}</span>
    <span className="text-sm font-bold text-slate-900 dark:text-white text-right break-words">{value || '—'}</span>
  </div>
);

const AgentDetailModal = ({ open, onClose, agent }) => {
  if (!agent) return null;

  const affectations = agent.Affectations || agent.affectations || [];
  const projetsAffectes = agent.projetsAffectes || [];
  const unite = agent.unite;
  const fonction = agent.Fonction?.nom || agent.fonction || null;
  const initials = `${agent.nom?.charAt(0) || ''}${agent.prenom?.charAt(0) || ''}`.toUpperCase();

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE AGENT"
      icon={User}
      maxWidth="4xl"
      actions={
        <button
          onClick={onClose}
          className="h-11 rounded-xl px-10 font-bold text-slate-500 border border-slate-200 text-xs uppercase tracking-widest hover:bg-slate-50 transition-all"
        >
          FERMER
        </button>
      }
    >
      <div className="space-y-6">
        {/* ═══════════ 1. IDENTITÉ ═══════════ */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-6">
            <div className="w-24 h-24 rounded-2xl bg-fleet/10 border-2 border-fleet/20 flex items-center justify-center shrink-0">
              {initials ? (
                <span className="text-3xl font-black text-fleet">{initials}</span>
              ) : (
                <User size={36} className="text-fleet" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2 flex items-center gap-2">
                <Fingerprint size={13} /> Matricule : {agent.matricule || 'Sans matricule'}
              </p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight">
                {agent.nom} {agent.prenom}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-4">
                {fonction && (
                  <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-fleet/10 text-fleet border border-fleet/20 px-4 rounded-lg">
                    <Briefcase size={13} className="mr-1.5" /> {fonction}
                  </Badge>
                )}
                {unite && (
                  <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-4 rounded-lg">
                    <Building size={13} className="mr-1.5" /> {unite.sigle ? `${unite.sigle} — ${unite.nom}` : unite.nom}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════ 2. INFORMATIONS ADMINISTRATIVES ═══════════ */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-white">Informations Administratives</h4>
          </div>
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Matricule" value={agent.matricule} />
              <Row label="Téléphone" value={agent.telephone} />
              <Row label="Email Professionnel" value={agent.email} />
            </div>
            <div>
              <Row label="Fonction" value={fonction} />
              <Row label="Unité" value={unite ? (unite.sigle ? `${unite.sigle} — ${unite.nom}` : unite.nom) : '—'} />
              <Row label="Projet Principal" value={agent.Projet?.nom || agent.projet?.nom || 'Hors projet'} />
            </div>
          </div>
        </div>

        {/* ═══════════ 3. PROJETS MULTI-AFFECTATIONS ═══════════ */}
        {projetsAffectes.length > 0 && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-white">
                Projets Multi-Affectations ({projetsAffectes.length})
              </h4>
            </div>
            <div className="px-6 py-4 flex flex-wrap gap-2">
              {projetsAffectes.map(p => (
                <span key={p.id} className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 rounded-xl text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-tight">
                  <Briefcase size={14} className="shrink-0" /> {p.nom}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ═══════════ 4. MATÉRIEL SOUS RESPONSABILITÉ ═══════════ */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-white">
              Matériel sous Responsabilité ({affectations.length})
            </h4>
          </div>

          {affectations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-white dark:bg-slate-950">
                    <th className="px-6 py-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">Type</th>
                    <th className="px-6 py-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">Désignation</th>
                    <th className="px-6 py-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">Marque</th>
                    <th className="px-6 py-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">N° de Série</th>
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
                      <td className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-300 uppercase">{aff.Materiel?.Marque?.nom || '—'}</td>
                      <td className="px-6 py-4 font-mono text-sm font-bold text-fleet">{aff.Materiel?.numero_serie || '—'}</td>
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
                <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Aucune ressource rattachée</p>
                <p className="text-xs text-slate-400">Aucun matériel n'est actuellement affecté à cet agent.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </ModernModal>
  );
};

export default AgentDetailModal;
