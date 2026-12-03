/**
 * Changement de statut d'un matériel non affecté : mise en réparation,
 * réforme ou remise en stock.
 */
import api from '../../lib/api';
import { STATUTS_MATERIEL } from '../../lib/constantes';
import { useReferentiels } from '../../context/ReferentielsContext';
import { useToast } from '../../context/ToastContext';
import { useALOuverture, useFormulaire } from '../../hooks/useFormulaire';
import { Bandeau, Button, Field, Modal, Select, Textarea } from '../../components/ui';
import { optionsLocalisations } from '../commun/options';

/** Statuts accessibles depuis chaque statut. */
const TRANSITIONS = {
  en_stock: ['en_reparation', 'reforme'],
  en_reparation: ['en_stock', 'reforme'],
  reforme: ['en_stock'],
};

const LIBELLES_ACTION = {
  en_stock: 'Remettre en stock',
  en_reparation: 'Envoyer en réparation',
  reforme: 'Réformer (sortie définitive du parc)',
};

export function StatutDialog({ ouvert, onFermer, materiel, onEnregistre }) {
  const referentiels = useReferentiels();
  const toast = useToast();
  const possibles = materiel ? TRANSITIONS[materiel.statut] || [] : [];

  const formulaire = useFormulaire({ statut: '', motif: '', localisation_id: '' }, async (valeurs) => {
    await api.post(`/materiels/${materiel.id}/statut`, valeurs);
    toast.succes(`Statut mis à jour : ${STATUTS_MATERIEL[valeurs.statut].libelle}.`);
    onEnregistre();
  });
  const { valeurs, champ, reinitialiser, soumettre, erreur, envoi } = formulaire;

  useALOuverture(ouvert, () => {
    const premier = materiel ? (TRANSITIONS[materiel.statut] || [])[0] || '' : '';
    reinitialiser({ statut: premier, motif: '', localisation_id: '' });
  });

  if (!materiel) return null;

  return (
    <Modal
      ouvert={ouvert}
      onFermer={onFermer}
      taille="sm"
      titre="Changer le statut"
      sousTitre={`${materiel.code_inventaire} - ${materiel.libelle}`}
      onSubmit={soumettre}
      pied={
        <>
          <Button onClick={onFermer} disabled={envoi}>
            Annuler
          </Button>
          <Button
            type="submit"
            variante={valeurs.statut === 'reforme' ? 'danger' : 'primaire'}
            chargement={envoi}
            disabled={!valeurs.statut || !valeurs.motif.trim()}
          >
            Valider
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {erreur && <Bandeau ton="danger">{erreur}</Bandeau>}
        <Field label="Opération" requis>
          {(id) => (
            <Select
              id={id}
              value={valeurs.statut}
              onChange={champ('statut')}
              options={possibles.map((s) => ({ value: s, label: LIBELLES_ACTION[s] }))}
            />
          )}
        </Field>
        {valeurs.statut === 'reforme' && (
          <Bandeau ton="alerte">Un matériel réformé ne peut plus être affecté. Il reste consultable dans l'inventaire.</Bandeau>
        )}
        <Field label="Motif" requis aide="Ex : panne d'alimentation, envoi chez le prestataire, obsolescence...">
          {(id) => <Textarea id={id} value={valeurs.motif} onChange={champ('motif')} rows={3} />}
        </Field>
        <Field label="Lieu" aide="Atelier, prestataire ou magasin où se trouve désormais le matériel.">
          {(id) => (
            <Select id={id} value={valeurs.localisation_id} onChange={champ('localisation_id')} vide="Inchangé" options={optionsLocalisations(referentiels.localisations)} />
          )}
        </Field>
      </div>
    </Modal>
  );
}
