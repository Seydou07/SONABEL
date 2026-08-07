import React from 'react';
import ModernModal from '../../components/ModernModal';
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
  const unite = getUniteLabel(projet.unite_id);
  const budget = projet.budget
    ? `${parseFloat(projet.budget).toLocaleString('fr-FR')} CFA`
    : 'Non défini';

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE PROJET"
      maxWidth="4xl"
      actions={<FermerButton onClick={onClose} />}
    >
      <div className="space-y-6">
        {/* ═══════════ 1. IDENTITÉ DU PROJET ═══════════ */}
        <div className="pb-1">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white leading-tight">
            {projet.nom}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Statut : {getStatutLabel(statut)} · Budget : {budget}
            {unite !== '—' && <> · Unité : {unite}</>}
          </p>
        </div>

        {/* ═══════════ 2. INFORMATIONS ADMINISTRATIVES ═══════════ */}
        <DetailCard title="Informations administratives">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Date de lancement" value={projet.date_debut ? new Date(projet.date_debut).toLocaleDateString('fr-FR') : '—'} />
              <Row label="Statut" value={getStatutLabel(statut)} />
            </div>
            <div>
              <Row label="Échéance prévue" value={projet.date_fin ? new Date(projet.date_fin).toLocaleDateString('fr-FR') : '—'} />
              <Row label="Unité" value={unite} />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 3. OBSERVATIONS & SCOPE ═══════════ */}
        <DetailCard title="Observations & périmètre">
          <div className="px-6 py-5">
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {projet.description || "Aucune note technique n'a été rattachée à ce dossier."}
            </p>
          </div>
        </DetailCard>

        {/* ═══════════ 4. RESSOURCES HUMAINES ═══════════ */}
        <DetailCard title={`Ressources humaines (${agents.length})`}>
          {agents.length > 0 ? (
            <div className="px-6 py-3">
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {agents.map((agent, i) => (
                  <div key={i} className="flex items-center justify-between py-2.5">
                    <span className="text-sm text-slate-900 dark:text-white">{agent.nom} {agent.prenom}</span>
                    <span className="text-sm text-slate-500 font-mono">{agent.matricule}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm text-slate-500">Aucun personnel affecté</p>
            </div>
          )}
        </DetailCard>

        {/* ═══════════ 5. PARC MATÉRIEL ASSIGNÉ ═══════════ */}
        <DetailCard title={`Parc matériel assigné (${affectations.length})`}>
          {affectations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-white dark:bg-slate-950">
                    <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">Type</th>
                    <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">Désignation</th>
                    <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">N° de série</th>
                    <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">Responsable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {affectations.map((aff) => (
                    <tr key={aff.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors">
                      <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                        {aff.Materiel?.TypeMateriel?.nom || '—'}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-white">{aff.Materiel?.libelle || '—'}</td>
                      <td className="px-6 py-4 font-mono text-sm text-fleet">{aff.Materiel?.numero_serie || '—'}</td>
                      <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                        {aff.Agent ? `${aff.Agent.nom} ${aff.Agent.prenom}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm text-slate-500">Aucun équipement rattaché</p>
            </div>
          )}
        </DetailCard>
      </div>
    </ModernModal>
  );
};

export default ProjetDetailModal;
