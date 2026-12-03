/**
 * Sortie de matériel : affectation d'un ou plusieurs matériels disponibles
 * à un agent, un service et/ou un projet.
 */
import { useState } from 'react';
import api, { versFormData } from '../../lib/api';
import { aujourdhui } from '../../lib/format';
import { useReferentiels } from '../../context/ReferentielsContext';
import { useToast } from '../../context/ToastContext';
import { ErreurSaisie, useALOuverture, useFormulaire } from '../../hooks/useFormulaire';
import {
  Bandeau,
  Button,
  Field,
  FileInput,
  FormGrid,
  FormSection,
  Input,
  Modal,
  SearchSelect,
  Select,
  Textarea,
} from '../../components/ui';
import { optionsDepuis } from '../commun/options';
import { detailMateriel, libelleMateriel, rechercherMateriels } from '../commun/recherches';
import { BeneficiaireFields, beneficiaireRenseigne } from './BeneficiaireFields';

const initiales = ({ materiels = [], agent = null, projetId = '' } = {}) => ({
  materiels,
  agent,
  unite_id: agent && agent.unite_id ? String(agent.unite_id) : '',
  projet_id: projetId ? String(projetId) : '',
  localisation_id: '',
  date_affectation: aujourdhui(),
  date_retour: '',
  etat_sortie: '',
  commentaire: '',
});

/**
 * @param {object} props
 * @param {object[]} [props.materiels] Matériels présélectionnés
 * @param {object} [props.agent]       Agent présélectionné
 * @param {number} [props.projetId]    Projet présélectionné
 */
export function SortieDialog({ ouvert, onFermer, materiels, agent, projetId, onEnregistre }) {
  const referentiels = useReferentiels();
  const toast = useToast();
  const [document, setDocument] = useState(null);

  const formulaire = useFormulaire(initiales(), async (v) => {
    if (v.materiels.length === 0) throw new ErreurSaisie('Sélectionnez au moins un matériel.');
    if (!beneficiaireRenseigne(v)) {
      throw new ErreurSaisie('Indiquez le bénéficiaire : un agent, un service ou un projet.');
    }
    const donnees = {
      materiel_ids: v.materiels.map((m) => m.id),
      agent_id: v.agent ? v.agent.id : '',
      unite_id: v.unite_id,
      projet_id: v.projet_id,
      localisation_id: v.localisation_id,
      date_affectation: v.date_affectation,
      date_retour: v.date_retour,
      etat_sortie: v.etat_sortie,
      commentaire: v.commentaire,
    };
    const { data } = await api.post('/affectations', versFormData(donnees, 'document', document));
    toast.succes(data.message || 'Sortie enregistrée.');
    onEnregistre();
    return data;
  });
  const { valeurs, champ, definir, reinitialiser, soumettre, erreur, envoi } = formulaire;

  useALOuverture(ouvert, () => {
    reinitialiser(initiales({ materiels: materiels || [], agent, projetId }));
    setDocument(null);
  });

  return (
    <Modal
      ouvert={ouvert}
      onFermer={onFermer}
      taille="lg"
      titre="Sortie de matériel"
      sousTitre="Affectation de matériel disponible en stock"
      onSubmit={soumettre}
      pied={
        <>
          <Button onClick={onFermer} disabled={envoi}>
            Annuler
          </Button>
          <Button type="submit" variante="primaire" chargement={envoi}>
            Valider la sortie
            {valeurs.materiels.length > 1 ? ` (${valeurs.materiels.length})` : ''}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {erreur && <Bandeau ton="danger">{erreur}</Bandeau>}

        <FormSection titre="Matériel">
          <Field label="Matériels à affecter" requis aide="Seuls les matériels en stock sont proposés. Plusieurs matériels peuvent être remis au même bénéficiaire.">
            {(id) => (
              <SearchSelect
                id={id}
                multiple
                rechercher={(q) => rechercherMateriels(q, 'en_stock')}
                valeurs={valeurs.materiels}
                onChange={champ('materiels')}
                libelle={libelleMateriel}
                detail={detailMateriel}
                placeholder="Rechercher par n° d'inventaire, n° de série ou désignation"
              />
            )}
          </Field>
        </FormSection>

        <FormSection titre="Bénéficiaire">
          <BeneficiaireFields valeurs={valeurs} definir={definir} />
        </FormSection>

        <FormSection titre="Conditions de la sortie">
          <FormGrid>
            <Field label="Date de sortie" requis>
              {(id) => <Input id={id} type="date" value={valeurs.date_affectation} max={aujourdhui()} onChange={champ('date_affectation')} />}
            </Field>
            <Field label="Retour prévu le" aide="Laisser vide pour une affectation sans échéance.">
              {(id) => <Input id={id} type="date" value={valeurs.date_retour} min={valeurs.date_affectation} onChange={champ('date_retour')} />}
            </Field>
            <Field label="État à la sortie" aide="Par défaut, l'état actuel du matériel.">
              {(id) => (
                <Select id={id} value={valeurs.etat_sortie} onChange={champ('etat_sortie')} vide="État actuel" options={optionsDepuis(referentiels.etats, 'libelle')} />
              )}
            </Field>
            <Field label="PV de remise signé">
              {(id) => <FileInput id={id} fichier={document} onChange={setDocument} />}
            </Field>
            <Field label="Commentaire" className="sm:col-span-2">
              {(id) => <Textarea id={id} value={valeurs.commentaire} onChange={champ('commentaire')} rows={2} />}
            </Field>
          </FormGrid>
        </FormSection>
      </div>
    </Modal>
  );
}
