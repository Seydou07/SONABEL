/**
 * Formulaire de création et de modification d'un projet.
 */
import api from '../../lib/api';
import { STATUTS_PROJET } from '../../lib/constantes';
import { useReferentiels, optionsUnites } from '../../context/ReferentielsContext';
import { useToast } from '../../context/ToastContext';
import { useALOuverture, useFormulaire } from '../../hooks/useFormulaire';
import {
  Bandeau,
  Button,
  Field,
  FormGrid,
  FormSection,
  Input,
  Modal,
  SearchSelect,
  Select,
  Textarea,
} from '../../components/ui';
import { optionsDictionnaire } from '../commun/options';
import { detailAgent, libelleAgent, rechercherAgents } from '../commun/recherches';

function valeursInitiales(projet) {
  const p = projet || {};
  return {
    nom: p.nom || '',
    description: p.description || '',
    date_debut: p.date_debut || '',
    date_fin: p.date_fin || '',
    statut: p.statut || 'en_cours',
    budget: p.budget ? String(Math.round(Number(p.budget))) : '',
    unite_id: p.unite_id ? String(p.unite_id) : '',
    responsable: p.responsable || null,
    membres: p.membres || [],
  };
}

export function ProjetForm({ ouvert, onFermer, projet, onEnregistre }) {
  const referentiels = useReferentiels();
  const toast = useToast();
  const modification = Boolean(projet);

  const { valeurs, champ, reinitialiser, soumettre, erreur, envoi } = useFormulaire(valeursInitiales(projet), async (v) => {
    const { responsable, membres, ...donnees } = v;
    const charge = {
      ...donnees,
      responsable_id: responsable ? responsable.id : null,
      membres_ids: membres.map((m) => m.id),
    };
    const { data } = modification ? await api.put(`/projets/${projet.id}`, charge) : await api.post('/projets', charge);
    referentiels.recharger();
    toast.succes(modification ? 'Projet mis à jour.' : 'Projet créé.');
    onEnregistre(data);
  });

  useALOuverture(ouvert, () => reinitialiser(valeursInitiales(projet)));

  return (
    <Modal
      ouvert={ouvert}
      onFermer={onFermer}
      taille="lg"
      titre={modification ? 'Modifier le projet' : 'Nouveau projet'}
      sousTitre={modification ? projet.nom : undefined}
      onSubmit={soumettre}
      pied={
        <>
          <Button onClick={onFermer} disabled={envoi}>
            Annuler
          </Button>
          <Button type="submit" variante="primaire" chargement={envoi}>
            Enregistrer
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {erreur && <Bandeau ton="danger">{erreur}</Bandeau>}

        <FormSection titre="Description">
          <FormGrid>
            <Field label="Intitulé du projet" requis className="sm:col-span-2">
              {(id) => <Input id={id} value={valeurs.nom} onChange={champ('nom')} maxLength={100} />}
            </Field>
            <Field label="Unité porteuse">
              {(id) => <Select id={id} value={valeurs.unite_id} onChange={champ('unite_id')} vide="Non précisée" options={optionsUnites(referentiels.unites)} />}
            </Field>
            <Field label="Statut">
              {(id) => <Select id={id} value={valeurs.statut} onChange={champ('statut')} options={optionsDictionnaire(STATUTS_PROJET)} />}
            </Field>
            <Field label="Date de début" requis>
              {(id) => <Input id={id} type="date" value={valeurs.date_debut} onChange={champ('date_debut')} />}
            </Field>
            <Field label="Date de fin prévue" requis>
              {(id) => <Input id={id} type="date" value={valeurs.date_fin} min={valeurs.date_debut} onChange={champ('date_fin')} />}
            </Field>
            <Field label="Budget (FCFA)">
              {(id) => <Input id={id} type="number" min="0" step="1" inputMode="numeric" value={valeurs.budget} onChange={champ('budget')} />}
            </Field>
            <Field label="Objet / description" className="sm:col-span-2">
              {(id) => <Textarea id={id} value={valeurs.description} onChange={champ('description')} rows={3} />}
            </Field>
          </FormGrid>
          {valeurs.statut !== 'en_cours' && modification && projet.statut === 'en_cours' && (
            <Bandeau ton="alerte">
              Le matériel encore affecté à ce projet n'est pas retourné automatiquement : il apparaîtra dans les
              points d'attention du tableau de bord jusqu'à son retour ou son transfert.
            </Bandeau>
          )}
        </FormSection>

        <FormSection titre="Équipe">
          <Field label="Responsable (chef de projet)">
            {(id) => (
              <SearchSelect
                id={id}
                rechercher={rechercherAgents}
                valeur={valeurs.responsable}
                onChange={champ('responsable')}
                libelle={libelleAgent}
                detail={detailAgent}
                placeholder="Rechercher par nom ou matricule"
              />
            )}
          </Field>
          <Field label="Membres de l'équipe">
            {(id) => (
              <SearchSelect
                id={id}
                multiple
                rechercher={rechercherAgents}
                valeurs={valeurs.membres}
                onChange={champ('membres')}
                libelle={libelleAgent}
                detail={detailAgent}
                placeholder="Ajouter un membre"
              />
            )}
          </Field>
        </FormSection>
      </div>
    </Modal>
  );
}
