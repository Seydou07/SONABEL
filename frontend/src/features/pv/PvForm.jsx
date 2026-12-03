/**
 * Formulaire d'enregistrement d'un PV de réception.
 */
import { useState } from 'react';
import api, { versFormData } from '../../lib/api';
import { useReferentiels, optionsUnites } from '../../context/ReferentielsContext';
import { useToast } from '../../context/ToastContext';
import { useALOuverture, useFormulaire } from '../../hooks/useFormulaire';
import {
  Bandeau,
  Button,
  Field,
  FileInput,
  FormGrid,
  Input,
  Modal,
  SearchSelect,
  Select,
  Textarea,
} from '../../components/ui';
import { optionsProjets } from '../commun/options';
import { detailAgent, libelleAgent, rechercherAgents } from '../commun/recherches';

function valeursInitiales(pv) {
  const p = pv || {};
  return {
    numero_marche: p.numero_marche || '',
    objet: p.objet || '',
    date_reception: p.date_reception || '',
    lieu: p.lieu || '',
    observations: p.observations || '',
    projet_id: p.projet_id ? String(p.projet_id) : '',
    unite_id: p.unite_id ? String(p.unite_id) : '',
    agent: p.agent || null,
  };
}

export function PvForm({ ouvert, onFermer, pv, onEnregistre }) {
  const referentiels = useReferentiels();
  const toast = useToast();
  const modification = Boolean(pv);
  const [fichier, setFichier] = useState(null);

  const { valeurs, champ, reinitialiser, soumettre, erreur, envoi } = useFormulaire(valeursInitiales(pv), async (v) => {
    const { agent, ...donnees } = v;
    const formData = versFormData({ ...donnees, agent_id: agent ? agent.id : '' }, 'fichier', fichier);
    const { data } = modification ? await api.put(`/pv/${pv.id}`, formData) : await api.post('/pv', formData);
    toast.succes(modification ? 'PV mis à jour.' : 'PV de réception enregistré.');
    onEnregistre(data);
  });

  useALOuverture(ouvert, () => {
    reinitialiser(valeursInitiales(pv));
    setFichier(null);
  });

  return (
    <Modal
      ouvert={ouvert}
      onFermer={onFermer}
      taille="lg"
      titre={modification ? 'Modifier le PV de réception' : 'Nouveau PV de réception'}
      sousTitre={modification ? `Marché ${pv.numero_marche}` : 'Réception d’un marché de fournitures'}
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
          <Field label="Numéro du marché" requis>
            {(id) => <Input id={id} value={valeurs.numero_marche} onChange={champ('numero_marche')} maxLength={50} placeholder="Ex : N°2026-0041/MINEFID/DGB" />}
          </Field>
          <Field label="Date de réception" requis>
            {(id) => <Input id={id} type="date" value={valeurs.date_reception} onChange={champ('date_reception')} />}
          </Field>
          <Field label="Objet du marché" requis className="sm:col-span-2">
            {(id) => <Textarea id={id} value={valeurs.objet} onChange={champ('objet')} rows={2} />}
          </Field>
          <Field label="Lieu de réception">
            {(id) => <Input id={id} value={valeurs.lieu} onChange={champ('lieu')} maxLength={200} />}
          </Field>
          <Field label="Unité destinataire">
            {(id) => <Select id={id} value={valeurs.unite_id} onChange={champ('unite_id')} vide="Non précisée" options={optionsUnites(referentiels.unites)} />}
          </Field>
          <Field label="Projet">
            {(id) => <Select id={id} value={valeurs.projet_id} onChange={champ('projet_id')} vide="Hors projet" options={optionsProjets(referentiels.projets)} />}
          </Field>
          <Field label="Réceptionné par">
            {(id) => (
              <SearchSelect
                id={id}
                rechercher={rechercherAgents}
                valeur={valeurs.agent}
                onChange={champ('agent')}
                libelle={libelleAgent}
                detail={detailAgent}
                placeholder="Membre de la commission de réception"
              />
            )}
          </Field>
          <Field label="Observations / réserves" className="sm:col-span-2">
            {(id) => <Textarea id={id} value={valeurs.observations} onChange={champ('observations')} rows={2} />}
          </Field>
          <Field label="PV signé (document scanné)" className="sm:col-span-2">
            {(id) => <FileInput id={id} fichier={fichier} onChange={setFichier} existant={pv && pv.fichier_original} />}
          </Field>
        </FormGrid>
      </div>
    </Modal>
  );
}
