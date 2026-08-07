import React from 'react';
import ModernModal from '../../components/ModernModal';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';
import {
  Package,
  Tag,
  Building,
  ShieldCheck,
  User,
  Briefcase,
  Fingerprint,
  Info
} from 'lucide-react';
import { DetailCard, Row, FermerButton } from '../../components/form/FormFields';

const MaterielDetailModal = ({ open, onClose, materiel }) => {
  if (!materiel) return null;

  const currentAffectation = (materiel.Affectations || []).find(a => a.statut === 'en_cours');
  const isExpired = materiel.EtatMateriel?.libelle === 'En Panne';

  const valeur = materiel.valeur
    ? `${parseFloat(materiel.valeur).toLocaleString('fr-FR')} CFA`
    : 'Valeur non définie';

  const etat = materiel.EtatMateriel?.libelle || 'Opérationnel';

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title="FICHE MATÉRIEL"
      icon={Package}
      maxWidth="4xl"
      actions={<FermerButton onClick={onClose} />}
    >
      <div className="space-y-6">
        {/* ═══════════ 1. IDENTITÉ DU MATÉRIEL ═══════════ */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-6">
            <div className="w-24 h-24 rounded-2xl bg-fleet/10 border-2 border-fleet/20 flex items-center justify-center shrink-0">
              <Package size={36} className="text-fleet" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2 flex items-center gap-2">
                <Fingerprint size={13} /> Désignation du Matériel
              </p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight">
                {materiel.libelle}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <Badge className={cn(
                  "h-8 text-xs font-bold uppercase tracking-wider px-4 rounded-lg border",
                  isExpired ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20" : "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20"
                )}>
                  <ShieldCheck size={13} className="mr-1.5" /> {etat}
                </Badge>
                <Badge className="h-8 text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 px-4 rounded-lg">
                  <Tag size={13} className="mr-1.5" /> {materiel.TypeMateriel?.nom || 'STANDARD'}
                </Badge>
                <span className="inline-flex items-center h-8 px-4 rounded-lg bg-fleet/10 text-fleet border border-fleet/20 text-xs font-bold font-mono uppercase tracking-wider">
                  {materiel.numero_serie}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════ 2. CONFIGURATION & MARQUE ═══════════ */}
        <DetailCard title="Configuration & Marque">
          <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            <div>
              <Row label="Marque / Constructeur" value={materiel.Marque?.nom || 'Non spécifiée'} />
              <Row label="Catégorie" value={materiel.TypeMateriel?.nom || 'STANDARD'} />
            </div>
            <div>
              <Row label="N° de Série" value={materiel.numero_serie} mono />
              <Row label="Investissement" value={valeur} />
            </div>
          </div>
        </DetailCard>

        {/* ═══════════ 3. OBSERVATIONS ═══════════ */}
        <DetailCard title="Observations">
          <div className="px-6 py-5">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
              {materiel.description || "Aucun détail complémentaire enregistré."}
            </p>
          </div>
        </DetailCard>

        {/* ═══════════ 4. SITUATION ACTUELLE ═══════════ */}
        <DetailCard
          title="Situation Actuelle"
          right={<Building size={16} className="text-slate-400" />}
        >
          {currentAffectation ? (
            <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-14">
              <div>
                <Row
                  label="Détenteur Actuel"
                  value={currentAffectation.Agent ? `${currentAffectation.Agent.nom} ${currentAffectation.Agent.prenom}` : '—'}
                />
              </div>
              <div>
                <Row
                  label="Projet d'Affectation"
                  value={(currentAffectation.Projet?.nom || currentAffectation.projet?.nom) || 'Non affecté'}
                />
              </div>
            </div>
          ) : (
            <div className="px-6 py-8 text-center">
              <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Disponible en Stock Central</p>
              <p className="text-xs text-slate-400 mt-1">Ce matériel n'est actuellement affecté à aucun agent.</p>
            </div>
          )}
        </DetailCard>

        {/* ═══════════ 5. NOTE ═══════════ */}
        <div className="flex gap-3 p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <Info size={16} className="text-slate-400 shrink-0 mt-0.5" />
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
            Cette fiche retrace l'historique complet de l'unité depuis son entrée en service.
            Toute anomalie doit être signalée au gestionnaire de stock.
          </p>
        </div>
      </div>
    </ModernModal>
  );
};

export default MaterielDetailModal;
