/**
 * Actions sur une affectation, partagées par toutes les pages qui
 * affichent des mouvements (inventaire, fiche matériel, agent, projet).
 *
 * Usage :
 *   const actions = useActionsMouvement(recharger);
 *   actions.ouvrirDetail(id) / actions.retour(affectation) / ...
 *   {actions.dialogues}
 */
import { useState } from 'react';
import api, { messageErreur } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog } from '../../components/ui';
import { AffectationDetail } from './AffectationDetail';
import { RetourDialog } from './RetourDialog';
import { TransfertDialog } from './TransfertDialog';

/**
 * @param {() => void} onTermine Appelé après chaque mouvement enregistré
 */
export function useActionsMouvement(onTermine) {
  const toast = useToast();
  const [detailId, setDetailId] = useState(null);
  const [dialogue, setDialogue] = useState({ type: null, affectation: null });

  const fermer = () => setDialogue({ type: null, affectation: null });
  const terminer = () => {
    fermer();
    setDetailId(null);
    onTermine();
  };

  const ouvrir = (type) => (affectation) => setDialogue({ type, affectation });

  const annuler = async (motif) => {
    try {
      await api.post(`/affectations/${dialogue.affectation.id}/annulation`, { motif });
      toast.succes('Affectation annulée. Le matériel est de nouveau en stock.');
      terminer();
    } catch (error) {
      toast.erreur(messageErreur(error, 'L’annulation a échoué.'));
    }
  };

  const dialogues = (
    <>
      <AffectationDetail
        affectationId={detailId}
        onFermer={() => setDetailId(null)}
        onAction={(type, affectation) => {
          // La fiche est refermée pour ne pas superposer deux fenêtres.
          setDetailId(null);
          setDialogue({ type, affectation });
        }}
      />
      <RetourDialog
        ouvert={dialogue.type === 'retour'}
        affectation={dialogue.affectation}
        onFermer={fermer}
        onEnregistre={terminer}
      />
      <TransfertDialog
        ouvert={dialogue.type === 'transfert'}
        affectation={dialogue.affectation}
        onFermer={fermer}
        onEnregistre={terminer}
      />
      <ConfirmDialog
        ouvert={dialogue.type === 'annulation'}
        onFermer={fermer}
        danger
        titre="Annuler l'affectation"
        message="À utiliser uniquement pour corriger une sortie enregistrée par erreur. Le matériel sera remis en stock et l'annulation sera tracée dans le journal."
        libelleMotif="Motif de l'annulation"
        libelleConfirmer="Annuler l'affectation"
        onConfirmer={annuler}
      />
    </>
  );

  return {
    ouvrirDetail: setDetailId,
    retour: ouvrir('retour'),
    transfert: ouvrir('transfert'),
    annulation: ouvrir('annulation'),
    dialogues,
  };
}
