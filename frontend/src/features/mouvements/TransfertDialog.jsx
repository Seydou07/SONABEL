/**
 * Transfert d'un matériel affecté vers un nouveau bénéficiaire, sans
 * passage par le magasin.
 */
import { useState } from 'react';
import api, { versFormData } from '../../lib/api';
import { aujourdhui, nomAgent } from '../../lib/format';
import { useReferentiels } from '../../context/ReferentielsContext';
import { useToast } from '../../context/ToastContext';
import { ErreurSaisie, useALOuverture, useFormulaire } from '../../hooks/useFormulaire';
import { Bandeau, Button, Field, FileInput, FormGrid, FormSection, Input, Modal, Select, Textarea } from '../../components/ui';
import { optionsDepuis } from '../commun/options';
import { BeneficiaireFields, beneficiaireRenseigne } from './BeneficiaireFields';

const initiales = () => ({
  agent: null,
  unite_id: '',
  projet_id: '',
  localisation_id: '',
  date_affectation: aujourdhui(),
  date_retour: '',
  etat_sortie: '',
  commentaire: '',
});

export function TransfertDialog({ ouvert, onFermer, affectation, onEnregistre }) {
  const referentiels = useReferentiels();
  const toast = useToast();
  const [document, setDocument] = useState(null);

  const formulaire = useFormulaire(initiales(), async (v) => {
    if (!beneficiaireRenseigne(v)) {
      throw new ErreurSaisie('Indiquez le nouveau bénéficiaire : un agent, un service ou un projet.');
    }
    const donnees = {
      agent_id: v.agent ? v.agent.id : '',
      unite_id: v.unite_id,
      projet_id: v.projet_id,
      localisation_id: v.localisation_id,
      date_affectation: v.date_affectation,
      date_retour: v.date_retour,
      etat_sortie: v.etat_sortie,
      commentaire: v.commentaire,
    };
    await api.post(`/affectations/${affectation.id}/transfert`, versFormData(donnees, 'document', document));
    toast.succes('Transfert enregistré.');
    onEnregistre();
  });
  const { valeurs, champ, definir, reinitialiser, soumettre, erreur, envoi } = formulaire;

  useALOuverture(ouvert, () => {
    reinitialiser(initiales());
    setDocument(null);
  });

  if (!affectation) return null;
  const materiel = affectation.materiel || {};
  const detenteurActuel = affectation.agent
    ? nomAgent(affectation.agent)
    : (affectation.unite && affectation.unite.nom) || (affectation.projet && affectation.projet.nom) || 'non précisé';

  return (
    <Modal
      ouvert={ouvert}
      onFermer={onFermer}
      taille="lg"
      titre="Transfert de matériel"
      sousTitre={`${materiel.code_inventaire || ''} - ${materiel.libelle || ''}`}
      onSubmit={soumettre}
      pied={
        <>
          <Button onClick={onFermer} disabled={envoi}>
            Annuler
          </Button>
          <Button type="submit" variante="primaire" chargement={envoi}>
            Valider le transfert
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {erreur && <Bandeau ton="danger">{erreur}</Bandeau>}
        <Bandeau ton="info">
          Détenteur actuel : <strong>{detenteurActuel}</strong>. L'affectation en cours sera clôturée et une nouvelle
          affectation sera ouverte au nom du nouveau bénéficiaire.
        </Bandeau>

        <FormSection titre="Nouveau bénéficiaire">
          <BeneficiaireFields valeurs={valeurs} definir={definir} />
        </FormSection>

        <FormSection titre="Conditions du transfert">
          <FormGrid>
            <Field label="Date du transfert" requis>
              {(id) => (
                <Input id={id} type="date" value={valeurs.date_affectation} min={affectation.date_affectation} max={aujourdhui()} onChange={champ('date_affectation')} />
              )}
            </Field>
            <Field label="Retour prévu le">
              {(id) => <Input id={id} type="date" value={valeurs.date_retour} min={valeurs.date_affectation} onChange={champ('date_retour')} />}
            </Field>
            <Field label="État constaté">
              {(id) => (
                <Select id={id} value={valeurs.etat_sortie} onChange={champ('etat_sortie')} vide="Inchangé" options={optionsDepuis(referentiels.etats, 'libelle')} />
              )}
            </Field>
            <Field label="PV de remise signé">
              {(id) => <FileInput id={id} fichier={document} onChange={setDocument} />}
            </Field>
            <Field label="Motif / commentaire" className="sm:col-span-2">
              {(id) => <Textarea id={id} value={valeurs.commentaire} onChange={champ('commentaire')} rows={2} />}
            </Field>
          </FormGrid>
        </FormSection>
      </div>
    </Modal>
  );
}
