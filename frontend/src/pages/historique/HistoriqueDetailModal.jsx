import React from 'react';
import ModernModal from '../../components/ModernModal';
import {
  History,
  User,
  Monitor,
  ClipboardList,
  ArrowRight,
  ShieldCheck,
  FileText,
  Fingerprint,
  Clock
} from 'lucide-react';
import { DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const HistoriqueDetailModal = ({ open, onClose, event, buildDescription, getTypeLabel, getTypeColor, getTypeIcon }) => {
  if (!event) return null;

  const desc = buildDescription(event);
  const dateObj = new Date(event.date_mouvement);
  const type_mouvement = event.type_mouvement?.toLowerCase();

  const isAgentOp = type_mouvement === 'agent';
  const isMaterielOp = type_mouvement === 'materiel';
  const isAffectation = type_mouvement === 'affectation' || type_mouvement.includes('affect');
  const isRetour = type_mouvement === 'retour' || type_mouvement === 'desaffectation' || type_mouvement.includes('ret');
  const isTransfert = type_mouvement === 'transfert_projet' || type_mouvement.includes('transf');

  const showMaterielCard = !!event.Materiel;
  const showAgentCard = !!(event.nouvelAgent || event.ancienAgent || event.agent_nom);
  const showProjectCard = !!(event.nouvelProjet || event.ancienProjet);
  const showChangesCard = event.details && typeof event.details === 'object' && Object.keys(event.details).length > 0;

  const getHeaderTitle = () => {
    if (isAgentOp) return showChangesCard ? "MODIFICATION PROFIL AGENT" : "CRÉATION DOSSIER AGENT";
    if (isMaterielOp) return showChangesCard ? "MAJ TECHNIQUE MATÉRIEL" : "ENREGISTREMENT RESSOURCE";
    if (isAffectation) return "AFFECTATION LOGISTIQUE";
    if (isRetour) return "RESTITUTION MAGASIN";
    if (isTransfert) return "MOUVEMENT INTER-PROJET";
    return getTypeLabel(event.type_mouvement).toUpperCase();
  };

  const typeColor = getTypeColor(event.type_mouvement);
  const TypeIcon = getTypeIcon(event.type_mouvement) || History;
  const agent = event.nouvelAgent || event.ancienAgent;

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE HISTORIQUE"
      icon={History}
      maxWidth="4xl"
      actions={<FermerButton onClick={onClose} />}
    >
      <div className="space-y-6">
        {/* ═══════════ 1. IDENTITÉ DE L'ÉVÈNEMENT ═══════════ */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-6">
            <div className="w-24 h-24 rounded-2xl bg-fleet/10 border-2 border-fleet/20 flex items-center justify-center shrink-0">
              <TypeIcon size={36} className="text-fleet" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2 flex items-center gap-2">
                <Fingerprint size={13} /> Nature de l'Évènement
              </p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight">
                {desc}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <span
                  className="inline-flex items-center h-8 px-4 rounded-lg text-xs font-bold uppercase tracking-wider border"
                  style={{ color: typeColor, backgroundColor: `${typeColor}14`, borderColor: `${typeColor}30` }}
                >
                  {getHeaderTitle()}
                </span>
                <span className="inline-flex items-center h-8 px-4 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 text-xs font-bold uppercase tracking-wider">
                  <Clock size={13} className="mr-1.5" />
                  {dateObj.toLocaleDateString('fr-FR')} • {dateObj.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════ 2. ENTITÉS CONCERNÉES ═══════════ */}
        {showMaterielCard && (
          <DetailCard title="Ressource Concernée">
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row label="Matériel" value={event.Materiel.libelle || '—'} />
              </div>
              <div>
                <Row label="N° de Série" value={event.Materiel.numero_serie || '—'} mono />
              </div>
            </div>
          </DetailCard>
        )}

        {showAgentCard && (
          <DetailCard title="Acteur / Responsable">
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row label="Identité" value={agent ? `${agent.nom} ${agent.prenom}` : (event.agent_nom || 'Action système')} />
              </div>
              <div>
                <Row label="Matricule" value={agent?.matricule || '—'} />
              </div>
            </div>
          </DetailCard>
        )}

        {showProjectCard && (
          <DetailCard title="Flux Projet">
            <div className="px-6 py-5 flex items-center gap-4">
              <div className="flex-1 p-4 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2">Origine</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white uppercase">{event.ancienProjet?.nom || 'STOCK CENTRAL'}</p>
              </div>
              <ArrowRight size={16} className="text-slate-300 shrink-0" />
              <div className="flex-1 p-4 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2">Destination</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white uppercase">{event.nouvelProjet?.nom || 'RETOUR STOCK'}</p>
              </div>
            </div>
          </DetailCard>
        )}

        {/* ═══════════ 3. DIFFÉRENTIEL DE DONNÉES ═══════════ */}
        <DetailCard title={showChangesCard ? 'Différentiel de Données' : 'Observations Système'}>
          {showChangesCard ? (
            <div className="px-6 py-4 space-y-3">
              {Object.entries(event.details).map(([field, vals]) => (
                <div key={field} className="px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between group hover:border-fleet/40 transition-all">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider min-w-[120px]">{field.replace(/_/g, ' ')}</p>
                  <div className="flex items-center gap-4 flex-1 justify-end">
                    <span className="text-[10px] font-bold text-slate-300 line-through uppercase truncate max-w-[150px]">{vals.ancien || 'VIDE'}</span>
                    <ArrowRight size={10} className="text-slate-200" />
                    <span className="text-[10px] font-bold text-slate-900 dark:text-white uppercase truncate max-w-[150px]">{vals.nouveau || 'N/A'}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <div className="flex flex-col items-center gap-2 opacity-60">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center">
                  <FileText size={28} className="text-slate-300" />
                </div>
                <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Aucune modification de champ détectée</p>
              </div>
            </div>
          )}
        </DetailCard>

        {/* ═══════════ 4. NOTE ═══════════ */}
        <div className="flex gap-3 p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <ShieldCheck size={16} className="text-slate-400 shrink-0 mt-0.5" />
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
            Ce rapport est généré automatiquement par le moteur de traçabilité.
            Toute altération de ces données est soumise à un audit de sécurité strict.
          </p>
        </div>
      </div>
    </ModernModal>
  );
};

export default HistoriqueDetailModal;
