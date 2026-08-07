import React, { useState } from 'react';
import ModernModal from '../../components/ModernModal';
import { ArrowDownLeft } from 'lucide-react';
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

  const statutLabel = isEnCours ? (isOverdue ? 'Retard de restitution' : 'En cours') : 'Dossier clôturé';

  const agentName = affectation.Agent ? `${affectation.Agent.nom} ${affectation.Agent.prenom}` : '—';

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE AFFECTATION"
      maxWidth="4xl"
      actions={<FermerButton onClick={onClose} />}
    >
      <div className="space-y-6">
        {/* ═══════════ 1. IDENTITÉ DU MOUVEMENT ═══════════ */}
        <div className="pb-1">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white leading-tight">
            {agentName}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Statut : {statutLabel}
            {affectation.Projet?.nom && <> · Projet : {affectation.Projet.nom}</>}
          </p>
        </div>

        {/* ═══════════ 2. CADRE TEMPOREL ═══════════ */}
        <DetailCard title="Cadre temporel">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Date d'affectation" value={new Date(affectation.date_affectation).toLocaleDateString('fr-FR')} />
            </div>
            <div>
              <Row
                label="Échéance prévue"
                value={affectation.date_retour ? new Date(affectation.date_retour).toLocaleDateString('fr-FR') : 'Durée indéterminée'}
              />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 3. RESPONSABLE RATTACHÉ ═══════════ */}
        <DetailCard title="Responsable rattaché">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Nom & prénom" value={agentName} />
            </div>
            <div>
              <Row label="Matricule" value={affectation.Agent?.matricule || '—'} />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 4. MATÉRIEL SOUS RESPONSABILITÉ ═══════════ */}
        <DetailCard title="Matériel sous responsabilité">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Libellé" value={affectation.Materiel?.libelle || '—'} />
            </div>
            <div>
              <Row label="Numéro de série" value={affectation.Materiel?.numero_serie || '—'} mono />
              <Row label="Catégorie technique" value={affectation.Materiel?.TypeMateriel?.nom || '—'} />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 5. CONTEXTE DE MISSION ═══════════ */}
        <DetailCard title="Contexte de mission">
          <div className="px-6 py-5">
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {affectation.commentaire || "Aucune observation consignée."}
            </p>
          </div>
        </DetailCard>

        {/* ═══════════ 6. RESTITUTION ═══════════ */}
        {isEnCours && (
          <DetailCard title="Restitution du matériel">
            {!showCheckinForm ? (
              <div className="px-6 py-6">
                <button
                  onClick={() => setShowCheckinForm(true)}
                  className="flex items-center gap-3 px-6 h-10 bg-fleet text-white rounded-lg text-sm font-medium hover:bg-fleet-dark transition-colors"
                >
                  <ArrowDownLeft size={16} />
                  Enregistrer la restitution
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckinSubmit} className="px-6 py-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SearchableSelect
                    label="État au retour *"
                    value={etats?.find(e => String(e.id) === String(checkinData.etat_retour))?.libelle || ""}
                    options={etats || []}
                    onChange={(val) => setCheckinData({ ...checkinData, etat_retour: val })}
                    getLabel={(o) => o.libelle}
                    placeholder="Sélectionner l'état"
                  />
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Commentaire</label>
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
                  <button type="button" onClick={() => setShowCheckinForm(false)} className="h-10 px-6 text-sm text-slate-500 hover:text-slate-700 transition-colors">
                    Annuler
                  </button>
                  <button type="submit" className="h-10 px-8 bg-fleet text-white rounded-lg text-sm font-medium hover:bg-fleet-dark transition-colors">
                    Valider le retour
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
