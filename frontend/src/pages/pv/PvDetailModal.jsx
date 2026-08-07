import React from 'react';
import ModernModal from '../../components/ModernModal';
import { FileText, MapPin, User, Info, Eye, Download, ClipboardList, Fingerprint } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const PvDetailModal = ({ open, onClose, initialData, agents, projets }) => {
  if (!initialData) return null;

  // Recherche ultra-robuste de l'agent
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
      icon={FileText}
      maxWidth="4xl"
      actions={<FermerButton onClick={onClose} />}
    >
      <div className="space-y-6">
        {/* ═══════════ 1. IDENTITÉ DU PV ═══════════ */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-6">
            <div className="w-24 h-24 rounded-2xl bg-fleet/10 border-2 border-fleet/20 flex items-center justify-center shrink-0">
              <FileText size={36} className="text-fleet" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2 flex items-center gap-2">
                <Fingerprint size={13} /> Référence du Marché / Commande
              </p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight">
                {initialData.numero_marche || 'SANS NUMÉRO'}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20 px-4 rounded-lg">
                  Projet Réceptionné
                </Badge>
                {initialData.lieu && (
                  <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-4 rounded-lg">
                    <MapPin size={13} className="mr-1.5" /> {initialData.lieu}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════ 2. INFORMATIONS DOSSIER ═══════════ */}
        <DetailCard title="Informations Dossier">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Objet du PV" value={initialData.objet || '—'} />
              <Row label="Date de Réception" value={dateReception} />
            </div>
            <div>
              <Row label="Projet de Rattachement" value={projetNom} />
              <Row label="Lieu de Livraison" value={initialData.lieu || '—'} />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 3. RESPONSABLE RÉCEPTION ═══════════ */}
        <DetailCard title="Responsable Réception">
          <div className="px-6 py-5 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-fleet/10 border-2 border-fleet/20 flex items-center justify-center text-fleet shrink-0">
              <User size={26} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Signataire / Agent</p>
              <p className="text-lg font-black text-slate-900 dark:text-white uppercase leading-tight">{agentName}</p>
              <p className="text-[11px] font-bold text-fleet uppercase tracking-tight mt-1">
                Matricule : {agent?.matricule || initialData.agent_matricule || '—'}
              </p>
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 4. OBSERVATIONS TECHNIQUES ═══════════ */}
        <DetailCard title="Observations Techniques">
          <div className="px-6 py-5">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
              {initialData.observations || "Aucune observation technique complémentaire n'a été consignée lors de la séance de réception."}
            </p>
          </div>
        </DetailCard>

        {/* ═══════════ 5. PIÈCE JOINTE ═══════════ */}
        <DetailCard title="Pièce Jointe (Scan)">
          {initialData.fichier ? (
            <div className="px-6 py-5">
              <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center text-rose-500 shrink-0">
                    <FileText size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white tracking-tight truncate max-w-[180px]">
                      {initialData.fichier_original || initialData.fichier}
                    </p>
                    <p className="text-[9px] font-bold text-slate-400 font-mono mt-0.5">PDF • {formatFileSize(initialData.taille_fichier)}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAction('view')}
                    className="h-9 w-9 flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-blue-600 hover:text-white transition-all"
                    title="Consulter"
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    onClick={() => handleAction('download')}
                    className="h-9 w-9 flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-fleet hover:text-white transition-all"
                    title="Télécharger"
                  >
                    <Download size={16} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="px-6 py-10 text-center">
              <div className="flex flex-col items-center gap-2 opacity-60">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center">
                  <ClipboardList size={28} className="text-slate-300" />
                </div>
                <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Aucun scan attaché</p>
              </div>
            </div>
          )}
        </DetailCard>
      </div>
    </ModernModal>
  );
};

export default PvDetailModal;
