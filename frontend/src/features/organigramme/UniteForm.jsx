/**
 * Formulaire de création et de modification d'une unité de l'organigramme.
 */
import api from '../../lib/api';
import { TYPES_UNITE } from '../../lib/constantes';
import { useReferentiels, optionsUnites } from '../../context/ReferentielsContext';
import { useToast } from '../../context/ToastContext';
import { useALOuverture, useFormulaire } from '../../hooks/useFormulaire';
import { Bandeau, Button, Field, FormGrid, Input, Modal, Select, Textarea } from '../../components/ui';
import { optionsDictionnaire } from '../commun/options';

function valeursInitiales(unite, parentId) {
  const u = unite || {};
  return {
    code: u.code || '',
    sigle: u.sigle || '',
    nom: u.nom || '',
    type_unite: u.type_unite || 'service',
    parent_id: u.parent_id ? String(u.parent_id) : parentId ? String(parentId) : '',
    description: u.description || '',
  };
}

/**
 * @param {object|null} props.unite    Unité modifiée (null = création)
 * @param {number} [props.parentId]    Unité parente proposée à la création
 */
export function UniteForm({ ouvert, onFermer, unite, parentId, onEnregistre }) {
  const referentiels = useReferentiels();
  const toast = useToast();
  const modification = Boolean(unite);

  const { valeurs, champ, reinitialiser, soumettre, erreur, envoi } = useFormulaire(valeursInitiales(unite, parentId), async (v) => {
    const { data } = modification ? await api.put(`/unites/${unite.id}`, v) : await api.post('/unites', v);
    referentiels.recharger();
    toast.succes(modification ? 'Unité mise à jour.' : 'Unité créée.');
    onEnregistre(data);
  });

  useALOuverture(ouvert, () => reinitialiser(valeursInitiales(unite, parentId)));

  // Une unité ne peut pas être rattachée à elle-même.
  const parents = optionsUnites(referentiels.unites).filter((o) => !unite || o.value !== unite.id);

  return (
    <Modal
      ouvert={ouvert}
      onFermer={onFermer}
      titre={modification ? "Modifier l'unité" : 'Nouvelle unité'}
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
      <div className="space-y-5">
        {erreur && <Bandeau ton="danger">{erreur}</Bandeau>}
        <FormGrid>
          <Field label="Code" requis aide="Identifiant unique, ex : DIT-SR">
            {(id) => <Input id={id} value={valeurs.code} onChange={champ('code')} className="font-mono uppercase" maxLength={50} />}
          </Field>
          <Field label="Sigle">
            {(id) => <Input id={id} value={valeurs.sigle} onChange={champ('sigle')} maxLength={20} />}
          </Field>
          <Field label="Dénomination" requis className="sm:col-span-2">
            {(id) => <Input id={id} value={valeurs.nom} onChange={champ('nom')} maxLength={200} />}
          </Field>
          <Field label="Niveau">
            {(id) => <Select id={id} value={valeurs.type_unite} onChange={champ('type_unite')} options={optionsDictionnaire(TYPES_UNITE)} />}
          </Field>
          <Field label="Rattachée à">
            {(id) => <Select id={id} value={valeurs.parent_id} onChange={champ('parent_id')} vide="Aucune (niveau supérieur)" options={parents} />}
          </Field>
          <Field label="Missions" className="sm:col-span-2">
            {(id) => <Textarea id={id} value={valeurs.description} onChange={champ('description')} rows={3} />}
          </Field>
        </FormGrid>
      </div>
    </Modal>
  );
}
