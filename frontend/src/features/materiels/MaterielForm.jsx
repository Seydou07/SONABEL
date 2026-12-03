/**
 * Formulaire de création et de modification d'un matériel.
 */
import api from '../../lib/api';
import { useReferentiels, optionsUnites } from '../../context/ReferentielsContext';
import { useALOuverture, useFormulaire } from '../../hooks/useFormulaire';
import { useToast } from '../../context/ToastContext';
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
import { optionsDepuis, optionsLocalisations, optionsProjets } from '../commun/options';
import { date as formatDate } from '../../lib/format';

/** Valeurs du formulaire à partir d'un matériel existant (ou vides). */
function valeursInitiales(materiel) {
  const m = materiel || {};
  const id = (valeur) => (valeur ? String(valeur) : '');
  return {
    libelle: m.libelle || '',
    type_id: id(m.type_id),
    marque_id: id(m.marque_id),
    modele: m.modele || '',
    numero_serie: m.numero_serie || '',
    code_inventaire: m.code_inventaire || '',
    etat_id: id(m.etat_id),
    unite_id: id(m.unite_id),
    localisation_id: id(m.localisation_id),
    projet_id: id(m.projet_id),
    pv: m.pv || null,
    date_acquisition: m.date_acquisition || '',
    valeur: m.valeur ? String(Math.round(Number(m.valeur))) : '',
    fournisseur: m.fournisseur || '',
    date_fin_garantie: m.date_fin_garantie || '',
    description: m.description || '',
  };
}

async function rechercherPv(q) {
  const { data } = await api.get('/pv', { params: { q: q || undefined, limit: 15 } });
  return data.data;
}

export function MaterielForm({ ouvert, onFermer, materiel, onEnregistre }) {
  const referentiels = useReferentiels();
  const toast = useToast();
  const modification = Boolean(materiel);

  const formulaire = useFormulaire(valeursInitiales(materiel), async (valeurs) => {
    const { pv, ...donnees } = valeurs;
    const charge = { ...donnees, pv_reception_id: pv ? pv.id : null };
    const { data } = modification
      ? await api.put(`/materiels/${materiel.id}`, charge)
      : await api.post('/materiels', charge);
    toast.succes(modification ? 'Fiche matériel mise à jour.' : `Matériel enregistré sous le n° ${data.code_inventaire || ''}.`);
    onEnregistre(data);
    return data;
  });
  const { valeurs, champ, reinitialiser, soumettre, erreur, envoi, enErreur } = formulaire;

  useALOuverture(ouvert, () => reinitialiser(valeursInitiales(materiel)));

  return (
    <Modal
      ouvert={ouvert}
      onFermer={onFermer}
      taille="lg"
      titre={modification ? 'Modifier la fiche matériel' : 'Nouveau matériel'}
      sousTitre={modification ? `${materiel.code_inventaire} - ${materiel.libelle}` : 'Entrée d’un équipement dans le parc'}
      onSubmit={soumettre}
      pied={
        <>
          <Button onClick={onFermer} disabled={envoi}>
            Annuler
          </Button>
          <Button type="submit" variante="primaire" chargement={envoi}>
            {modification ? 'Enregistrer les modifications' : 'Enregistrer le matériel'}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {erreur && <Bandeau ton="danger">{erreur}</Bandeau>}

        <FormSection titre="Identification">
          <FormGrid>
            <Field label="Désignation" requis className="sm:col-span-2">
              {(id) => (
                <Input id={id} value={valeurs.libelle} onChange={champ('libelle')} placeholder="Ex : Ordinateur portable HP ProBook 450" maxLength={100} />
              )}
            </Field>
            <Field label="Type de matériel" requis>
              {(id) => (
                <Select id={id} value={valeurs.type_id} onChange={champ('type_id')} vide="Sélectionner" options={optionsDepuis(referentiels.types)} />
              )}
            </Field>
            <Field label="Marque">
              {(id) => (
                <Select id={id} value={valeurs.marque_id} onChange={champ('marque_id')} vide="Non renseignée" options={optionsDepuis(referentiels.marques)} />
              )}
            </Field>
            <Field label="Modèle">
              {(id) => <Input id={id} value={valeurs.modele} onChange={champ('modele')} maxLength={100} />}
            </Field>
            <Field label="Numéro de série" requis erreur={enErreur('numero_serie') ? 'Numéro déjà enregistré.' : undefined}>
              {(id) => <Input id={id} value={valeurs.numero_serie} onChange={champ('numero_serie')} maxLength={100} className="font-mono" />}
            </Field>
            <Field
              label="Numéro d'inventaire"
              aide={modification ? undefined : 'Laisser vide pour une numérotation automatique.'}
              erreur={enErreur('code_inventaire') ? 'Numéro déjà utilisé.' : undefined}
            >
              {(id) => <Input id={id} value={valeurs.code_inventaire} onChange={champ('code_inventaire')} maxLength={50} className="font-mono uppercase" />}
            </Field>
            <Field label="État physique">
              {(id) => (
                <Select id={id} value={valeurs.etat_id} onChange={champ('etat_id')} vide="Non renseigné" options={optionsDepuis(referentiels.etats, 'libelle')} />
              )}
            </Field>
          </FormGrid>
        </FormSection>

        <FormSection titre="Rattachement">
          <FormGrid>
            <Field label="Unité propriétaire" aide="Service gestionnaire du matériel.">
              {(id) => (
                <Select id={id} value={valeurs.unite_id} onChange={champ('unite_id')} vide="Non rattaché" options={optionsUnites(referentiels.unites)} />
              )}
            </Field>
            <Field label="Lieu de stockage" aide="Magasin ou site où se trouve le matériel lorsqu'il n'est pas affecté.">
              {(id) => (
                <Select id={id} value={valeurs.localisation_id} onChange={champ('localisation_id')} vide="Non renseigné" options={optionsLocalisations(referentiels.localisations)} />
              )}
            </Field>
            <Field label="Projet d'acquisition">
              {(id) => (
                <Select id={id} value={valeurs.projet_id} onChange={champ('projet_id')} vide="Aucun" options={optionsProjets(referentiels.projets)} />
              )}
            </Field>
            <Field label="PV de réception">
              {(id) => (
                <SearchSelect
                  id={id}
                  rechercher={rechercherPv}
                  valeur={valeurs.pv}
                  onChange={champ('pv')}
                  libelle={(pv) => `Marché ${pv.numero_marche}`}
                  detail={(pv) => `${formatDate(pv.date_reception)} | ${pv.objet}`}
                  placeholder="Rechercher par n° de marché ou objet"
                />
              )}
            </Field>
          </FormGrid>
        </FormSection>

        <FormSection titre="Acquisition">
          <FormGrid>
            <Field label="Date d'acquisition">
              {(id) => <Input id={id} type="date" value={valeurs.date_acquisition} onChange={champ('date_acquisition')} />}
            </Field>
            <Field label="Valeur d'acquisition (FCFA)">
              {(id) => <Input id={id} type="number" min="0" step="1" inputMode="numeric" value={valeurs.valeur} onChange={champ('valeur')} />}
            </Field>
            <Field label="Fournisseur">
              {(id) => <Input id={id} value={valeurs.fournisseur} onChange={champ('fournisseur')} maxLength={150} />}
            </Field>
            <Field label="Fin de garantie">
              {(id) => <Input id={id} type="date" value={valeurs.date_fin_garantie} onChange={champ('date_fin_garantie')} />}
            </Field>
            <Field label="Observations" className="sm:col-span-2">
              {(id) => <Textarea id={id} value={valeurs.description} onChange={champ('description')} rows={3} />}
            </Field>
          </FormGrid>
        </FormSection>
      </div>
    </Modal>
  );
}
