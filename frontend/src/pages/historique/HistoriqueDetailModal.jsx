import React from 'react';
import ModernModal from '../../components/ModernModal';
import { ArrowRight } from 'lucide-react';
import { DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const HistoriqueDetailModal = ({ open, onClose, event, buildDescription, getTypeLabel }) => {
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
    if (isAgentOp) return showChangesCard ? 'Modification du profil agent' : 'Création du dossier agent';
    if (isMaterielOp) return showChangesCard ? 'Mise à jour du matériel' : 'Enregistrement de la ressource';
    if (isAffectation) return 'Affectation logistique';
    if (isRetour) return 'Restitution magasin';
    if (isTransfert) return 'Mouvement inter-projet';
    return getTypeLabel ? getTypeLabel(event.type_mouvement) : event.type_mouvement;
  };

  const agent = event.nouvelAgent || event.ancienAgent;

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE HISTORIQUE"
      maxWidth="4xl"
      actions={<FermerButton onClick={onClose} />}
    >
      <div className="space-y-6">
        {/* ═══════════ 1. IDENTITÉ DE L'ÉVÈNEMENT ═══════════ */}
        <div className="pb-1">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white leading-tight">
            {desc}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            {getHeaderTitle()} · {dateObj.toLocaleDateString('fr-FR')} à {dateObj.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>

        {/* ═══════════ 2. ENTITÉS CONCERNÉES ═══════════ */}
        {showMaterielCard && (
          <DetailCard title="Ressource concernée">
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row label="Matériel" value={event.Materiel.libelle || '—'} />
              </div>
              <div>
                <Row label="N° de série" value={event.Materiel.numero_serie || '—'} mono />
              </div>
            </div>
          </DetailCard>
        )}

        {showAgentCard && (
          <DetailCard title="Acteur / responsable">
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
          <DetailCard title="Flux projet">
            <div className="px-6 py-5 flex items-center gap-4">
              <div className="flex-1 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Origine</p>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{event.ancienProjet?.nom || 'STOCK CENTRAL'}</p>
              </div>
              <ArrowRight size={16} className="text-slate-300 shrink-0" />
              <div className="flex-1 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Destination</p>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{event.nouvelProjet?.nom || 'RETOUR STOCK'}</p>
              </div>
            </div>
          </DetailCard>
        )}

        {/* ═══════════ 3. DIFFÉRENTIEL DE DONNÉES ═══════════ */}
        <DetailCard title={showChangesCard ? 'Différentiel de données' : 'Observations système'}>
          {showChangesCard ? (
            <div className="px-6 py-4 space-y-3">
              {Object.entries(event.details).map(([field, vals]) => (
                <div key={field} className="px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg flex items-center justify-between gap-4">
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 min-w-[120px]">{field.replace(/_/g, ' ')}</p>
                  <div className="flex items-center gap-4 flex-1 justify-end">
                    <span className="text-sm text-slate-400 line-through truncate max-w-[180px]">{vals.ancien || 'Vide'}</span>
                    <ArrowRight size={12} className="text-slate-300" />
                    <span className="text-sm font-medium text-slate-900 dark:text-white truncate max-w-[180px]">{vals.nouveau || 'N/A'}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm text-slate-500">Aucune modification de champ détectée</p>
            </div>
          )}
        </DetailCard>

        {/* ═══════════ 4. NOTE ═══════════ */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Ce rapport est généré automatiquement par le moteur de traçabilité du système.
          </p>
        </div>
      </div>
    </ModernModal>
  );
};

export default HistoriqueDetailModal;
