/**
 * Champs communs à la sortie et au transfert : bénéficiaire (agent,
 * service, projet) et lieu d'affectation.
 */
import { useReferentiels, optionsUnites } from '../../context/ReferentielsContext';
import { Field, FormGrid, SearchSelect, Select } from '../../components/ui';
import { optionsLocalisations, optionsProjets } from '../commun/options';
import { detailAgent, libelleAgent, rechercherAgents } from '../commun/recherches';

/**
 * @param {object} props.valeurs  { agent, unite_id, projet_id, localisation_id }
 * @param {(modifications: object) => void} props.definir
 */
export function BeneficiaireFields({ valeurs, definir }) {
  const referentiels = useReferentiels();

  const choisirAgent = (agent) => {
    // Le service de l'agent est proposé par défaut.
    const modifications = { agent };
    if (agent && agent.unite_id && !valeurs.unite_id) modifications.unite_id = String(agent.unite_id);
    definir(modifications);
  };

  return (
    <FormGrid>
      <Field label="Agent bénéficiaire" className="sm:col-span-2" aide="Personne qui reçoit le matériel et en devient responsable.">
        {(id) => (
          <SearchSelect
            id={id}
            rechercher={rechercherAgents}
            valeur={valeurs.agent}
            onChange={choisirAgent}
            libelle={libelleAgent}
            detail={detailAgent}
            placeholder="Rechercher par nom ou matricule"
          />
        )}
      </Field>
      <Field label="Service bénéficiaire">
        {(id) => (
          <Select
            id={id}
            value={valeurs.unite_id}
            onChange={(e) => definir({ unite_id: e.target.value })}
            vide="Non précisé"
            options={optionsUnites(referentiels.unites)}
          />
        )}
      </Field>
      <Field label="Projet">
        {(id) => (
          <Select
            id={id}
            value={valeurs.projet_id}
            onChange={(e) => definir({ projet_id: e.target.value })}
            vide="Hors projet"
            options={optionsProjets(referentiels.projets.filter((p) => p.statut === 'en_cours'))}
          />
        )}
      </Field>
      <Field label="Lieu d'affectation" className="sm:col-span-2" aide="Bureau ou site où le matériel sera utilisé.">
        {(id) => (
          <Select
            id={id}
            value={valeurs.localisation_id}
            onChange={(e) => definir({ localisation_id: e.target.value })}
            vide="Non précisé"
            options={optionsLocalisations(referentiels.localisations)}
          />
        )}
      </Field>
    </FormGrid>
  );
}

/** Contrôle côté interface : au moins un bénéficiaire. */
export const beneficiaireRenseigne = (valeurs) => Boolean(valeurs.agent || valeurs.unite_id || valeurs.projet_id);
