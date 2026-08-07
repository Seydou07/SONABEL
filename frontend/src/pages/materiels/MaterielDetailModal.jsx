import React from 'react';
import ModernModal from '../../components/ModernModal';
import { DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const MaterielDetailModal = ({ open, onClose, materiel }) => {
  if (!materiel) return null;

  const currentAffectation = (materiel.Affectations || []).find(a => a.statut === 'en_cours');

  const valeur = materiel.valeur
    ? `${parseFloat(materiel.valeur).toLocaleString('fr-FR')} CFA`
    : 'Valeur non définie';

  const etat = materiel.EtatMateriel?.libelle || 'Opérationnel';

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE MATÉRIEL"
      maxWidth="4xl"
      actions={<FermerButton onClick={onClose} />}
    >
      <div className="space-y-6">
        {/* ═══════════ 1. IDENTITÉ DU MATÉRIEL ═══════════ */}
        <div className="pb-1">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white leading-tight">
            {materiel.libelle}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            État : {etat} · N° de série : {materiel.numero_serie}
          </p>
        </div>

        {/* ═══════════ 2. CONFIGURATION & MARQUE ═══════════ */}
        <DetailCard title="Configuration & marque">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Marque / constructeur" value={materiel.Marque?.nom || 'Non spécifiée'} />
              <Row label="Catégorie" value={materiel.TypeMateriel?.nom || '—'} />
            </div>
            <div>
              <Row label="N° de série" value={materiel.numero_serie} mono />
              <Row label="Investissement" value={valeur} />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 3. OBSERVATIONS ═══════════ */}
        <DetailCard title="Observations">
          <div className="px-6 py-5">
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {materiel.description || "Aucun détail complémentaire enregistré."}
            </p>
          </div>
        </DetailCard>

        {/* ═══════════ 4. SITUATION ACTUELLE ═══════════ */}
        <DetailCard title="Situation actuelle">
          {currentAffectation ? (
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row
                  label="Détenteur actuel"
                  value={currentAffectation.Agent ? `${currentAffectation.Agent.nom} ${currentAffectation.Agent.prenom}` : '—'}
                />
              </div>
              <div>
                <Row
                  label="Projet d'affectation"
                  value={(currentAffectation.Projet?.nom || currentAffectation.projet?.nom) || 'Non affecté'}
                />
              </div>
            </div>
          ) : (
            <div className="px-6 py-8 text-center">
              <p className="text-sm text-slate-500">Disponible en stock central</p>
              <p className="text-xs text-slate-400 mt-1">Ce matériel n'est actuellement affecté à aucun agent.</p>
            </div>
          )}
        </DetailCard>
      </div>
    </ModernModal>
  );
};

export default MaterielDetailModal;
