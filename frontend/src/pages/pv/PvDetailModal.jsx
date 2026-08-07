import React from 'react';
import ModernModal from '../../components/ModernModal';
import { Eye, Download, FileText } from 'lucide-react';
import { DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const PvDetailModal = ({ open, onClose, initialData, agents, projets }) => {
  if (!initialData) return null;

  const agentId = String(initialData.agent_id || '');
  const agent = initialData.Agent || agents?.find(a => String(a.id) === agentId);
  const agentName = agent ? `${agent.nom} ${agent.prenom}` : (initialData.agent_nom || '—');

  const projet = initialData.Projet || projets?.find(p => String(p.id) === String(initialData.projet_id));
  const projetNom = projet ? projet.nom : (initialData.projet_nom || '—');

  const getApiUrl = () => {
    if (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.trim() !== '') {
      return process.env.REACT_APP_API_URL.replace(/\/$/, '');
    }
    return window.location.hostname === 'localhost' ? 'http://localhost:3000' : '';
  };

  const handleAction = (type) => {
    const token = localStorage.getItem('token');
    const url = `${getApiUrl()}/api/pv/${initialData.id}/${type}${token ? `?token=${token}` : ''}`;
    window.open(url, '_blank');
  };

  const handleDownloadFile = () => {
    if (initialData.id) {
      const token = localStorage.getItem('token');
      const downloadUrl = `${getApiUrl()}/api/pv/${initialData.id}/download${token ? `?token=${token}` : ''}`;
      window.open(downloadUrl, '_blank');
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' o';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' Ko';
    return (bytes / (1024 * 1024)).toFixed(1) + ' Mo';
  };

  const dateReception = initialData.date_reception
    ? new Date(initialData.date_reception).toLocaleDateString('fr-FR')
    : '—';

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE PV"
      maxWidth="4xl"
      actions={<FermerButton onClick={onClose} />}
    >
      <div className="space-y-6">
        {/* ═══════════ 1. IDENTITÉ DU PV ═══════════ */}
        <div className="pb-1">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white leading-tight">
            {initialData.numero_marche || 'Sans numéro'}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Projet : {projetNom}
            {initialData.lieu && <> · Lieu : {initialData.lieu}</>}
          </p>
        </div>

        {/* ═══════════ 2. INFORMATIONS DOSSIER ═══════════ */}
        <DetailCard title="Informations dossier">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Objet du PV" value={initialData.objet || '—'} />
              <Row label="Date de réception" value={dateReception} />
            </div>
            <div>
              <Row label="Projet de rattachement" value={projetNom} />
              <Row label="Lieu de livraison" value={initialData.lieu || '—'} />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 3. RESPONSABLE RÉCEPTION ═══════════ */}
        <DetailCard title="Responsable réception">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Nom & prénom" value={agentName} />
            </div>
            <div>
              <Row label="Matricule" value={agent?.matricule || initialData.agent_matricule || '—'} />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 4. OBSERVATIONS TECHNIQUES ═══════════ */}
        <DetailCard title="Observations techniques">
          <div className="px-6 py-5">
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {initialData.observations || "Aucune observation complémentaire n'a été consignée lors de la réception."}
            </p>
          </div>
        </DetailCard>

        {/* ═══════════ 5. PIÈCE JOINTE ═══════════ */}
        <DetailCard title="Pièce jointe (scan)">
          {initialData.fichier ? (
            <div className="px-6 py-5">
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText size={20} className="text-slate-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate max-w-[220px]">
                      {initialData.fichier_original || initialData.fichier}
                    </p>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">PDF • {formatFileSize(initialData.taille_fichier)}</p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleAction('view')}
                    className="h-9 px-3 flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-sm hover:text-fleet transition-colors"
                    title="Consulter"
                  >
                    <Eye size={16} />
                    Consulter
                  </button>
                  <button
                    onClick={handleDownloadFile}
                    className="h-9 px-3 flex items-center gap-2 bg-fleet text-white rounded-lg text-sm hover:bg-fleet-dark transition-colors"
                    title="Télécharger"
                  >
                    <Download size={16} />
                    Télécharger
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm text-slate-500">Aucun scan attaché</p>
            </div>
          )}
        </DetailCard>
      </div>
    </ModernModal>
  );
};

export default PvDetailModal;
