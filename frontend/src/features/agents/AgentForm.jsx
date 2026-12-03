/**
 * Formulaire de création et de modification d'un agent.
 */
import api from '../../lib/api';
import { useReferentiels, optionsUnites } from '../../context/ReferentielsContext';
import { useToast } from '../../context/ToastContext';
import { useALOuverture, useFormulaire } from '../../hooks/useFormulaire';
import {
  Bandeau,
  Button,
  Checkbox,
  Field,
  FormGrid,
  FormSection,
  Input,
  Modal,
  Select,
} from '../../components/ui';
import { optionsDepuis, optionsProjets } from '../commun/options';

function valeursInitiales(agent) {
  const a = agent || {};
  const id = (v) => (v ? String(v) : '');
  return {
    matricule: a.matricule || '',
    nom: a.nom || '',
    prenom: a.prenom || '',
    date_naissance: a.date_naissance || '',
    telephone: a.telephone || '',
    email: a.email || '',
    fonction_id: id(a.fonction_id),
    unite_id: id(a.unite_id),
    projet_id: id(a.projet_id),
    projets_ids: (a.projets || []).map((p) => p.id),
    actif: a.actif !== undefined ? a.actif : true,
  };
}

export function AgentForm({ ouvert, onFermer, agent, onEnregistre }) {
  const referentiels = useReferentiels();
  const toast = useToast();
  const modification = Boolean(agent);

  const { valeurs, champ, definir, reinitialiser, soumettre, erreur, envoi, enErreur } = useFormulaire(
    valeursInitiales(agent),
    async (v) => {
      const { data } = modification ? await api.put(`/agents/${agent.id}`, v) : await api.post('/agents', v);
      toast.succes(modification ? 'Fiche agent mise à jour.' : 'Agent enregistré.');
      onEnregistre(data);
    }
  );

  useALOuverture(ouvert, () => reinitialiser(valeursInitiales(agent)));

  const basculerProjet = (projetId) =>
    definir({
      projets_ids: valeurs.projets_ids.includes(projetId)
        ? valeurs.projets_ids.filter((p) => p !== projetId)
        : [...valeurs.projets_ids, projetId],
    });

  // Projets proposés : projets en cours et projets déjà associés à l'agent.
  const projetsProposes = referentiels.projets.filter((p) => p.statut === 'en_cours' || valeurs.projets_ids.includes(p.id));

  return (
    <Modal
      ouvert={ouvert}
      onFermer={onFermer}
      taille="lg"
      titre={modification ? "Modifier l'agent" : 'Nouvel agent'}
      sousTitre={modification ? `${agent.nom} ${agent.prenom || ''} (${agent.matricule})` : undefined}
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

        <FormSection titre="Identité">
          <FormGrid>
            <Field label="Matricule" requis erreur={enErreur('matricule') ? 'Matricule déjà attribué.' : undefined}>
              {(id) => <Input id={id} value={valeurs.matricule} onChange={champ('matricule')} className="font-mono uppercase" maxLength={50} />}
            </Field>
            <Field label="Date de naissance">
              {(id) => <Input id={id} type="date" value={valeurs.date_naissance} onChange={champ('date_naissance')} />}
            </Field>
            <Field label="Nom" requis>
              {(id) => <Input id={id} value={valeurs.nom} onChange={champ('nom')} className="uppercase" maxLength={100} />}
            </Field>
            <Field label="Prénom(s)">
              {(id) => <Input id={id} value={valeurs.prenom} onChange={champ('prenom')} maxLength={100} />}
            </Field>
            <Field label="Téléphone">
              {(id) => <Input id={id} type="tel" value={valeurs.telephone} onChange={champ('telephone')} placeholder="+226 70 00 00 00" maxLength={20} />}
            </Field>
            <Field label="Courriel professionnel">
              {(id) => <Input id={id} type="email" value={valeurs.email} onChange={champ('email')} maxLength={100} />}
            </Field>
          </FormGrid>
        </FormSection>

        <FormSection titre="Affectation administrative">
          <FormGrid>
            <Field label="Fonction">
              {(id) => <Select id={id} value={valeurs.fonction_id} onChange={champ('fonction_id')} vide="Non renseignée" options={optionsDepuis(referentiels.fonctions)} />}
            </Field>
            <Field label="Unité (service)">
              {(id) => <Select id={id} value={valeurs.unite_id} onChange={champ('unite_id')} vide="Non rattaché" options={optionsUnites(referentiels.unites)} />}
            </Field>
            <Field label="Projet principal" className="sm:col-span-2">
              {(id) => <Select id={id} value={valeurs.projet_id} onChange={champ('projet_id')} vide="Aucun" options={optionsProjets(referentiels.projets)} />}
            </Field>
          </FormGrid>
          {projetsProposes.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-700">Membre des projets</p>
              <div className="grid max-h-40 gap-2 overflow-y-auto rounded-md border border-slate-200 p-3 sm:grid-cols-2">
                {projetsProposes.map((projet) => (
                  <Checkbox
                    key={projet.id}
                    label={projet.nom}
                    checked={valeurs.projets_ids.includes(projet.id)}
                    onChange={() => basculerProjet(projet.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </FormSection>

        {modification && (
          <Checkbox
            label="Agent actif"
            description="Un agent inactif (départ, retraite) ne peut plus recevoir de matériel. Il reste visible dans l'historique."
            checked={valeurs.actif}
            onChange={champ('actif')}
          />
        )}
      </div>
    </Modal>
  );
}
