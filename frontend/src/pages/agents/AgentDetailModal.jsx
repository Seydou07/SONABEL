import React from 'react';
import ModernModal from '../../components/ModernModal';
import { DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const AgentDetailModal = ({ open, onClose, agent }) => {
  if (!agent) return null;

  const affectations = agent.Affectations || agent.affectations || [];
  const projetsAffectes = agent.projetsAffectes || [];
  const unite = agent.unite;
  const fonction = agent.Fonction?.nom || agent.fonction || null;

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE AGENT"
      maxWidth="4xl"
      actions={<FermerButton onClick={onClose} />}
    >
      <div className="space-y-6">
        {/* ═══════════ 1. IDENTITÉ ═══════════ */}
        <div className="pb-1">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white leading-tight">
            {agent.nom} {agent.prenom}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Matricule : {agent.matricule || '—'}
            {fonction && <> · Fonction : {fonction}</>}
            {unite && <> · Unité : {unite.sigle ? `${unite.sigle} — ${unite.nom}` : unite.nom}</>}
          </p>
        </div>

        {/* ═══════════ 2. INFORMATIONS ADMINISTRATIVES ═══════════ */}
        <DetailCard title="Informations administratives">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Matricule" value={agent.matricule} />
              <Row label="Téléphone" value={agent.telephone} />
              <Row label="Email professionnel" value={agent.email} />
            </div>
            <div>
              <Row label="Fonction" value={fonction || '—'} />
              <Row label="Unité" value={unite ? (unite.sigle ? `${unite.sigle} — ${unite.nom}` : unite.nom) : '—'} />
              <Row label="Projet principal" value={agent.Projet?.nom || agent.projet?.nom || 'Hors projet'} />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 3. PROJETS ═══════════ */}
        {projetsAffectes.length > 0 && (
          <DetailCard title="Projets">
            <div className="px-6 py-3 divide-y divide-slate-100 dark:divide-slate-800">
              {projetsAffectes.map(p => (
                <div key={p.id} className="text-sm text-slate-700 dark:text-slate-300 py-2.5">
                  {p.nom}
                </div>
              ))}
            </div>
          </DetailCard>
        )}

        {/* ═══════════ 4. MATÉRIEL SOUS RESPONSABILITÉ ═══════════ */}
        <DetailCard title={`Matériel sous responsabilité (${affectations.length})`}>
          {affectations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-white dark:bg-slate-950">
                    <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">Type</th>
                    <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">Désignation</th>
                    <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">Marque</th>
                    <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">N° de série</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {affectations.map((aff) => (
                    <tr key={aff.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors">
                      <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                        {aff.Materiel?.TypeMateriel?.nom || '—'}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-white">{aff.Materiel?.libelle || '—'}</td>
                      <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{aff.Materiel?.Marque?.nom || '—'}</td>
                      <td className="px-6 py-4 font-mono text-sm text-fleet">{aff.Materiel?.numero_serie || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm text-slate-500">Aucun matériel n'est actuellement affecté à cet agent.</p>
            </div>
          )}
        </DetailCard>
      </div>
    </ModernModal>
  );
};

export default AgentDetailModal;
