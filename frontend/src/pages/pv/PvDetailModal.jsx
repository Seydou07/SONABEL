import React from 'react';
import ModernModal from '../../components/ModernModal';
import { FileText, Calendar, MapPin, User, Info, Eye, Download, ClipboardList } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';

const InfoRow = ({ label, value, icon: Icon, colorClass = "text-slate-900" }) => (
  <div className="flex justify-between items-center py-2.5 group">
    <div className="flex items-center gap-2">
      {Icon && <Icon size={14} className="text-slate-400 group-hover:text-fleet transition-colors" />}
      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</span>
    </div>
    <span className={cn("text-sm font-bold text-slate-700", colorClass)}>{value || '—'}</span>
  </div>
);

const PvDetailModal = ({ open, onClose, initialData, agents, projets }) => {
  if (!initialData) return null;

  // Recherche ultra-robuste de l'agent
  const agentId = String(initialData.agent_id || '');
  const agent = initialData.Agent || agents?.find(a => String(a.id) === agentId);
  const agentName = agent ? `${agent.nom} ${agent.prenom}` : (initialData.agent_nom || '—');
  
  const projet = initialData.Projet || projets?.find(p => String(p.id) === String(initialData.projet_id));
  const projetNom = projet ? projet.nom : (initialData.projet_nom || '—');

  const getApiUrl = () => {
    if (process.env.REACT_APP_API_URL) return process.env.REACT_APP_API_URL;
    return 'http://localhost:3001';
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

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="Procès-Verbal de Réception"
      icon={FileText}
      maxWidth="3xl"
    >
      <div className="space-y-6">
        {/* Hero Section - Numero de Marche (Sans Couleur) */}
        <div className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
            <FileText size={120} className="text-slate-900" />
          </div>
          <div className="relative z-10">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Numéro de Marché</span>
                <h3 className="text-3xl font-bold mt-1 text-slate-900 tracking-tight">
                  {initialData.numero_marche || 'Sans numéro'}
                </h3>
              </div>
              <div className="bg-slate-100 text-slate-600 border border-slate-200 px-4 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase">
                Réceptionné
              </div>
            </div>
            <div className="mt-8 flex items-center gap-10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-fleet/5 flex items-center justify-center">
                  <Calendar size={16} className="text-fleet" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-400">Date de Réception</span>
                  <span className="text-sm font-bold text-slate-700">
                    {initialData.date_reception ? new Date(initialData.date_reception).toLocaleDateString('fr-FR') : '—'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-fleet/5 flex items-center justify-center">
                  <MapPin size={16} className="text-fleet" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-400">Lieu</span>
                  <span className="text-sm font-bold text-slate-700">
                    {initialData.lieu || 'Non spécifié'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Informations Card */}
          <div className="p-6 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h4 className="text-[10px] font-bold uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
              <ClipboardList size={14} /> Détails du PV
            </h4>
            <div className="divide-y divide-slate-50">
              <InfoRow label="Objet" value={initialData.objet} icon={ClipboardList} />
              <InfoRow label="Lieu" value={initialData.lieu} icon={MapPin} />
              <InfoRow label="Projet" value={projetNom} icon={Info} />
            </div>
          </div>

          {/* Responsable Card */}
          <div className="p-6 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h4 className="text-[10px] font-bold uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
              <User size={14} /> Responsable Réception
            </h4>
            {(agent || agentName !== '—') ? (
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-[1.5rem] border border-slate-100 lg:mt-4">
                <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-fleet shadow-sm border border-slate-100">
                  <User size={24} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {agentName}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400">Matricule: {agent?.matricule || initialData.agent_matricule || '—'}</p>
                </div>
              </div>
            ) : (
                <div className="text-center py-6 text-slate-400 text-xs italic">Aucun agent assigné</div>
            )}
          </div>
        </div>

        {/* Observations Section */}
        {initialData.observations && (
          <div className="p-6 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h4 className="text-[10px] font-bold uppercase text-slate-400 tracking-widest mb-2 flex items-center gap-2">
              Observations
            </h4>
            <p className="text-sm font-medium text-slate-600 leading-relaxed italic border-l-2 border-slate-100 pl-4 py-1">
              "{initialData.observations}"
            </p>
          </div>
        )}

        {/* File Section */}
        <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity pointer-events-none">
            <FileText size={80} className="text-slate-200" />
          </div>
          <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
            <div className="w-1 h-3 bg-fleet rounded-full" /> Document Archivé
          </h4>
          
          {initialData.fichier ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-red-500 shadow-sm border border-slate-100">
                  <FileText size={28} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 tracking-tight truncate max-w-[250px]">
                    {initialData.fichier_original || initialData.fichier}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400 font-mono">FORMAT PDF • {formatFileSize(initialData.taille_fichier)}</p>
                </div>
              </div>
              <div className="flex gap-3 relative z-50">
                <button
                  onClick={(e) => { e.stopPropagation(); handleAction('view'); }}
                  className="h-10 w-10 flex items-center justify-center bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-md active:scale-95 cursor-pointer border-none z-50 pointer-events-auto"
                  title="Consulter"
                >
                  <Eye size={18} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleAction('download'); }}
                  className="h-10 w-10 flex items-center justify-center bg-slate-600 text-white rounded-xl hover:bg-slate-700 transition-all shadow-md active:scale-95 cursor-pointer border-none z-50 pointer-events-auto"
                  title="Télécharger"
                >
                  <Download size={18} />
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 border border-dashed border-slate-800 rounded-xl">
              <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Aucun fichier numérisé</p>
            </div>
          )}
        </div>
      </div>
    </ModernModal>
  );
};

export default PvDetailModal;
