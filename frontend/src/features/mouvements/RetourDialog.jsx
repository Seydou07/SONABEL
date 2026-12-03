/**
 * Retour d'un matériel affecté (restitution au magasin).
 */
import api from '../../lib/api';
import { aujourdhui, date, nomAgent } from '../../lib/format';
import { useReferentiels } from '../../context/ReferentielsContext';
import { useToast } from '../../context/ToastContext';
import { useALOuverture, useFormulaire } from '../../hooks/useFormulaire';
import { Bandeau, Button, Field, FormGrid, Input, Modal, Select, Textarea } from '../../components/ui';
import { optionsDepuis, optionsLocalisations } from '../commun/options';
import { cn } from '../../lib/cn';

const initiales = () => ({
  date_retour_effective: aujourdhui(),
  etat_retour: '',
  localisation_id: '',
  statut_apres: 'en_stock',
  commentaire_retour: '',
});

const DEVENIRS = [
  { valeur: 'en_stock', titre: 'Remis en stock', texte: 'Le matériel est disponible pour une nouvelle affectation.' },
  { valeur: 'en_reparation', titre: 'Envoyé en réparation', texte: 'Le matériel est indisponible jusqu’à sa remise en stock.' },
];

/**
 * @param {object} props.affectation Affectation en cours (avec materiel et agent)
 */
export function RetourDialog({ ouvert, onFermer, affectation, onEnregistre }) {
  const referentiels = useReferentiels();
  const toast = useToast();

  const formulaire = useFormulaire(initiales(), async (valeurs) => {
    await api.post(`/affectations/${affectation.id}/retour`, valeurs);
    toast.succes('Retour enregistré.');
    onEnregistre();
  });
  const { valeurs, champ, definir, reinitialiser, soumettre, erreur, envoi } = formulaire;

  useALOuverture(ouvert, () => reinitialiser(initiales()));

  if (!affectation) return null;
  const materiel = affectation.materiel || {};

  return (
    <Modal
      ouvert={ouvert}
      onFermer={onFermer}
      titre="Retour de matériel"
      sousTitre={`${materiel.code_inventaire || ''} - ${materiel.libelle || ''}`}
      onSubmit={soumettre}
      pied={
        <>
          <Button onClick={onFermer} disabled={envoi}>
            Annuler
          </Button>
          <Button type="submit" variante="primaire" chargement={envoi}>
            Enregistrer le retour
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {erreur && <Bandeau ton="danger">{erreur}</Bandeau>}

        <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Affecté à <span className="font-medium text-slate-800">{affectation.agent ? nomAgent(affectation.agent) : affectation.unite ? affectation.unite.nom : 'un bénéficiaire'}</span>{' '}
          depuis le {date(affectation.date_affectation)}
          {affectation.date_retour && <> (retour prévu le {date(affectation.date_retour)})</>}.
        </div>

        <FormGrid>
          <Field label="Date de retour" requis>
            {(id) => (
              <Input id={id} type="date" value={valeurs.date_retour_effective} min={affectation.date_affectation} max={aujourdhui()} onChange={champ('date_retour_effective')} />
            )}
          </Field>
          <Field label="État constaté">
            {(id) => (
              <Select id={id} value={valeurs.etat_retour} onChange={champ('etat_retour')} vide="Inchangé" options={optionsDepuis(referentiels.etats, 'libelle')} />
            )}
          </Field>
          <Field label="Lieu de retour" className="sm:col-span-2" aide="Magasin qui réceptionne le matériel.">
            {(id) => (
              <Select id={id} value={valeurs.localisation_id} onChange={champ('localisation_id')} vide="Inchangé" options={optionsLocalisations(referentiels.localisations)} />
            )}
          </Field>
        </FormGrid>

        <fieldset>
          <legend className="mb-2 text-xs font-semibold text-slate-700">Devenir du matériel</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {DEVENIRS.map((devenir) => (
              <label
                key={devenir.valeur}
                className={cn(
                  'flex cursor-pointer gap-3 rounded-md border px-3 py-2.5',
                  valeurs.statut_apres === devenir.valeur ? 'border-brand-500 bg-brand-50/60' : 'border-slate-200 hover:bg-slate-50'
                )}
              >
                <input
                  type="radio"
                  name="statut_apres"
                  value={devenir.valeur}
                  checked={valeurs.statut_apres === devenir.valeur}
                  onChange={() => definir({ statut_apres: devenir.valeur })}
                  className="mt-0.5 h-4 w-4 border-slate-300 text-brand-600 focus:ring-brand-500/30"
                />
                <span className="text-sm">
                  <span className="block font-medium text-slate-800">{devenir.titre}</span>
                  <span className="block text-xs text-slate-500">{devenir.texte}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field label="Observations">
          {(id) => <Textarea id={id} value={valeurs.commentaire_retour} onChange={champ('commentaire_retour')} rows={2} />}
        </Field>
      </div>
    </Modal>
  );
}
