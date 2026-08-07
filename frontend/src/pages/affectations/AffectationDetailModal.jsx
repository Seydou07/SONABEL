import React, { useState } from 'react';
import ModernModal from '../../components/ModernModal';
import {
  User,
  Monitor,
  ClipboardList,
  ArrowDownLeft,
  ShieldCheck,
  Briefcase,
  Info,
  ArrowRightLeft,
  Fingerprint,
  CheckCircle
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';
import { DetailCard, Row, FermerButton, SearchableSelect, inputClass } from '../../components/form/FormFields';

const AffectationDetailModal = ({ open, onClose, affectation, onCheckin, etats }) => {
  const [showCheckinForm, setShowCheckinForm] = useState(false);
  const [checkinData, setCheckinData] = useState({
    etat_retour: '',
    commentaire_retour: ''
  });

  if (!affectation) return null;

  const isEnCours = affectation.statut === 'en_cours' || affectation.statut === 'EN COURS';
  const isOverdue = isEnCours && affectation.date_retour && new Date(affectation.date_retour) < new Date();

  const handleCheckinSubmit = (e) => {
    e.preventDefault();
    if (onCheckin) {
      onCheckin(affectation.id, checkinData);
      setShowCheckinForm(false);
    }
  };

  const statutBadge = isEnCours
    ? (isOverdue
      ? "bg-rose-50 text-rose-600 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20"
      : "bg-fleet/10 text-fleet border border-fleet/20")
    : "bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700";

  const agentName = affectation.Agent ? `${affectation.Agent.nom} ${affectation.Agent.prenom}` : '—';

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE AFFECTATION"
      maxWidth="4xl"
      icon={ClipboardList}
      actions={<FermerButton onClick={onClose} />}
    >
      <div className="space-y-6">
        {/* ═══════════ 1. IDENTITÉ DU MOUVEMENT ═══════════ */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-6">
            <div className="w-24 h-24 rounded-2xl bg-fleet/10 border-2 border-fleet/20 flex items-center justify-center shrink-0">
              <ArrowRightLeft size={36} className="text-fleet" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2 flex items-center gap-2">
                <Fingerprint size={13} /> Mouvement Logistique
              </p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight">
                {agentName}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <Badge className={cn("h-8 text-xs font-bold uppercase tracking-wider px-4 rounded-lg", statutBadge)}>
                  {isEnCours ? (isOverdue ? "RETARD DE RESTITUTION" : "EN COURS") : "DOSSIER CLÔTURÉ"}
                </Badge>
                {affectation.Projet?.nom && (
                  <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-4 rounded-lg">
                    <Briefcase size={13} className="mr-1.5" /> {affectation.Projet.nom}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════ 2. CADRE TEMPOREL ═══════════ */}
        <DetailCard title="Cadre Temporel">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Date d'Affectation" value={new Date(affectation.date_affectation).toLocaleDateString('fr-FR')} />
            </div>
            <div>
              <Row
                label="Échéance Prévue"
                value={affectation.date_retour ? new Date(affectation.date_retour).toLocaleDateString('fr-FR') : 'Durée indéterminée'}
              />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 3. RESPONSABLE RATTACHÉ ═══════════ */}
        <DetailCard title="Responsable Rattaché">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Nom & Prénom" value={agentName} />
            </div>
            <div>
              <Row label="Matricule Interne" value={affectation.Agent?.matricule || '—'} />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 4. MATÉRIEL SOUS RESPONSABILITÉ ═══════════ */}
        <DetailCard title="Matériel Sous Responsabilité">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Libellé Matériel" value={affectation.Materiel?.libelle || '—'} />
            </div>
            <div>
              <Row label="Numéro de Série" value={affectation.Materiel?.numero_serie || '—'} mono />
              <Row label="Catégorie Technique" value={affectation.Materiel?.TypeMateriel?.nom || 'STANDARD'} />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 5. CONTEXTE DE MISSION ═══════════ */}
        <DetailCard title="Contexte de Mission">
          <div className="px-6 py-5">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
              {affectation.commentaire || "Aucune observation technique consignée."}
            </p>
          </div>
        </DetailCard>

        {/* ═══════════ 6. RESTITUTION ═══════════ */}
        {isEnCours && (
          <DetailCard
            title="Restitution du Matériel"
            right={<ShieldCheck size={16} className="text-slate-400" />}
          >
            {!showCheckinForm ? (
              <div className="px-6 py-6">
                <button
                  onClick={() => setShowCheckinForm(true)}
                  className="flex items-center gap-3 px-6 h-10 bg-fleet text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-fleet/20 hover:scale-[1.02] transition-all"
                >
                  <ArrowDownLeft size={16} />
                  Enregistrer la Restitution
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckinSubmit} className="px-6 py-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SearchableSelect
                    label="État au Retour *"
                    value={etats?.find(e => String(e.id) === String(checkinData.etat_retour))?.libelle || ""}
                    options={etats || []}
                    onChange={(val) => setCheckinData({ ...checkinData, etat_retour: val })}
                    getLabel={(o) => o.libelle}
                    placeholder="SÉLECTIONNER L'ÉTAT"
                  />
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-900 dark:text-white mb-2 block">Commentaire d'Audit</label>
                    <input
                      type="text"
                      value={checkinData.commentaire_retour}
                      onChange={(e) => setCheckinData({ ...checkinData, commentaire_retour: e.target.value })}
                      className={inputClass()}
                      placeholder="Observations sur l'état..."
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setShowCheckinForm(false)} className="h-10 px-6 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors">
                    Annuler
                  </button>
                  <button type="submit" className="h-10 px-8 bg-fleet text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-fleet/10 hover:scale-[1.02] transition-all">
                    Valider Retour
                  </button>
                </div>
              </form>
            )}
          </DetailCard>
        )}
      </div>
    </ModernModal>
  );
};

export default AffectationDetailModal;
