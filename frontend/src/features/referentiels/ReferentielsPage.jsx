/**
 * Référentiels : listes de valeurs utilisées dans toute l'application.
 *
 * Les cinq référentiels partagent un même écran, décrit par la table
 * RESSOURCES (champs du formulaire et colonnes de la liste).
 */
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import api, { messageErreur } from '../../lib/api';
import { TYPES_LOCALISATION } from '../../lib/constantes';
import { sigleUnite } from '../../lib/format';
import { useReferentiels, optionsUnites } from '../../context/ReferentielsContext';
import { useToast } from '../../context/ToastContext';
import { useRessource } from '../../hooks/useRessource';
import { useALOuverture, useFormulaire } from '../../hooks/useFormulaire';
import {
  Bandeau,
  Button,
  CelluleActions,
  ConfirmDialog,
  DataTable,
  EtatPhysique,
  Erreur,
  Field,
  FormGrid,
  IconButton,
  Input,
  Modal,
  PageHeader,
  SearchInput,
  Select,
  Tabs,
  Textarea,
} from '../../components/ui';
import { optionsDictionnaire } from '../commun/options';

/**
 * Description des référentiels.
 * champs : { nom, label, type: 'texte'|'zone'|'liste'|'couleur', requis, options(referentiels), large }
 */
const RESSOURCES = {
  types: {
    titre: 'Types de matériel',
    nouveau: 'Nouveau type',
    libelleUsage: 'Matériels',
    champs: [{ nom: 'nom', label: 'Nom', requis: true, large: true }],
    colonnes: [{ cle: 'nom', titre: 'Nom', rendu: (e) => <span className="font-medium text-slate-900">{e.nom}</span> }],
  },
  marques: {
    titre: 'Marques',
    nouveau: 'Nouvelle marque',
    libelleUsage: 'Matériels',
    champs: [
      { nom: 'nom', label: 'Nom', requis: true },
      { nom: 'type', label: 'Domaine', aide: 'Informatique, électrique, réseau...' },
      { nom: 'description', label: 'Description', type: 'zone', large: true },
    ],
    colonnes: [
      { cle: 'nom', titre: 'Nom', rendu: (e) => <span className="font-medium text-slate-900">{e.nom}</span> },
      { cle: 'type', titre: 'Domaine' },
      { cle: 'description', titre: 'Description', className: 'max-w-md truncate' },
    ],
  },
  etats: {
    titre: 'États physiques',
    nouveau: 'Nouvel état',
    libelleUsage: 'Matériels',
    champs: [
      { nom: 'libelle', label: 'Libellé', requis: true },
      { nom: 'couleur', label: 'Couleur', type: 'couleur' },
      { nom: 'description', label: 'Description', type: 'zone', large: true },
    ],
    colonnes: [
      { cle: 'libelle', titre: 'Libellé', rendu: (e) => <EtatPhysique etat={e} /> },
      { cle: 'description', titre: 'Description', className: 'max-w-md truncate' },
    ],
  },
  fonctions: {
    titre: 'Fonctions',
    nouveau: 'Nouvelle fonction',
    libelleUsage: 'Agents',
    champs: [
      { nom: 'nom', label: 'Intitulé', requis: true, large: true },
      { nom: 'description', label: 'Description', type: 'zone', large: true },
    ],
    colonnes: [
      { cle: 'nom', titre: 'Intitulé', rendu: (e) => <span className="font-medium text-slate-900">{e.nom}</span> },
      { cle: 'description', titre: 'Description', className: 'max-w-md truncate' },
    ],
  },
  localisations: {
    titre: 'Localisations',
    nouveau: 'Nouvelle localisation',
    libelleUsage: 'Matériels',
    champs: [
      { nom: 'nom', label: 'Nom', requis: true },
      { nom: 'type_localisation', label: 'Nature', type: 'liste', options: () => optionsDictionnaire(TYPES_LOCALISATION) },
      { nom: 'adresse', label: 'Adresse' },
      { nom: 'ville', label: 'Ville' },
      { nom: 'pays', label: 'Pays' },
      { nom: 'unite_id', label: 'Unité gestionnaire', type: 'liste', vide: 'Aucune', options: (r) => optionsUnites(r.unites) },
      { nom: 'description', label: 'Description', type: 'zone', large: true },
    ],
    colonnes: [
      { cle: 'nom', titre: 'Nom', rendu: (e) => <span className="font-medium text-slate-900">{e.nom}</span> },
      { cle: 'type_localisation', titre: 'Nature', rendu: (e) => TYPES_LOCALISATION[e.type_localisation] || '—' },
      { cle: 'ville', titre: 'Ville' },
      { cle: 'unite', titre: 'Unité gestionnaire', rendu: (e) => sigleUnite(e.unite) },
    ],
  },
};

const ONGLETS = Object.entries(RESSOURCES).map(([valeur, r]) => ({ valeur, libelle: r.titre }));

/** Valeurs initiales du formulaire d'un référentiel. */
function valeursInitiales(conf, element) {
  return Object.fromEntries(
    conf.champs.map((c) => {
      const valeur = element ? element[c.nom] : '';
      if (c.type === 'couleur') return [c.nom, valeur || '#45A863'];
      if (c.nom === 'type_localisation') return [c.nom, valeur || 'magasin'];
      return [c.nom, valeur === null || valeur === undefined ? '' : String(valeur)];
    })
  );
}

function FormulaireReferentiel({ ressource, element, ouvert, onFermer, onEnregistre }) {
  const conf = RESSOURCES[ressource];
  const referentiels = useReferentiels();
  const toast = useToast();

  const { valeurs, champ, reinitialiser, soumettre, erreur, envoi } = useFormulaire(valeursInitiales(conf, element), async (v) => {
    if (element) await api.put(`/referentiels/${ressource}/${element.id}`, v);
    else await api.post(`/referentiels/${ressource}`, v);
    toast.succes('Enregistrement effectué.');
    onEnregistre();
  });

  useALOuverture(ouvert, () => reinitialiser(valeursInitiales(conf, element)));

  return (
    <Modal
      ouvert={ouvert}
      onFermer={onFermer}
      titre={element ? `Modifier : ${element.nom || element.libelle}` : conf.nouveau}
      sousTitre={conf.titre}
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
      <div className="space-y-4">
        {erreur && <Bandeau ton="danger">{erreur}</Bandeau>}
        <FormGrid>
          {conf.champs.map((c) => (
            <Field key={c.nom} label={c.label} requis={c.requis} aide={c.aide} className={c.large ? 'sm:col-span-2' : undefined}>
              {(id) => {
                if (c.type === 'zone') return <Textarea id={id} value={valeurs[c.nom]} onChange={champ(c.nom)} rows={3} />;
                if (c.type === 'liste') {
                  return <Select id={id} value={valeurs[c.nom]} onChange={champ(c.nom)} vide={c.vide} options={c.options(referentiels)} />;
                }
                if (c.type === 'couleur') {
                  return (
                    <div className="flex items-center gap-3">
                      <input id={id} type="color" value={valeurs[c.nom]} onChange={champ(c.nom)} className="h-9 w-14 cursor-pointer rounded border border-slate-300 bg-white p-1" />
                      <span className="font-mono text-sm text-slate-600">{valeurs[c.nom]}</span>
                    </div>
                  );
                }
                return <Input id={id} value={valeurs[c.nom]} onChange={champ(c.nom)} />;
              }}
            </Field>
          ))}
        </FormGrid>
      </div>
    </Modal>
  );
}

export default function ReferentielsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const ressource = RESSOURCES[searchParams.get('liste')] ? searchParams.get('liste') : 'types';
  const conf = RESSOURCES[ressource];
  const toast = useToast();
  const referentiels = useReferentiels();
  const { data, chargement, erreur, recharger } = useRessource(`/referentiels/${ressource}`);
  const [recherche, setRecherche] = useState('');
  const [edition, setEdition] = useState({ ouvert: false, element: null });
  const [suppression, setSuppression] = useState(null);

  const lignes = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    if (!data) return [];
    if (!terme) return data;
    return data.filter((e) => `${e.nom || ''} ${e.libelle || ''} ${e.ville || ''}`.toLowerCase().includes(terme));
  }, [data, recherche]);

  const apresModification = () => {
    recharger();
    referentiels.recharger();
  };

  const supprimer = async () => {
    try {
      await api.delete(`/referentiels/${ressource}/${suppression.id}`);
      toast.succes('Élément supprimé.');
      apresModification();
    } catch (error) {
      toast.erreur(messageErreur(error, 'La suppression a échoué.'));
    } finally {
      setSuppression(null);
    }
  };

  const colonnes = [
    ...conf.colonnes,
    { cle: 'nb_utilisations', titre: conf.libelleUsage, droite: true, rendu: (e) => Number(e.nb_utilisations) || 0 },
    {
      cle: 'actions',
      titre: '',
      droite: true,
      rendu: (e) => (
        <CelluleActions>
          <IconButton icone={Pencil} libelle="Modifier" onClick={() => setEdition({ ouvert: true, element: e })} />
          <IconButton icone={Trash2} libelle="Supprimer" ton="danger" onClick={() => setSuppression(e)} />
        </CelluleActions>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        titre="Référentiels"
        description="Listes de valeurs proposées dans les formulaires de saisie."
        actions={
          <Button variante="primaire" icone={Plus} onClick={() => setEdition({ ouvert: true, element: null })}>
            {conf.nouveau}
          </Button>
        }
      />

      <Tabs
        className="mb-4"
        onglets={ONGLETS}
        valeur={ressource}
        onChange={(valeur) => {
          setRecherche('');
          setSearchParams({ liste: valeur }, { replace: true });
        }}
      />

      <div className="mb-3 max-w-sm">
        <SearchInput value={recherche} onChange={setRecherche} placeholder="Filtrer la liste..." />
      </div>

      {erreur ? (
        <Erreur message={erreur} onReessayer={recharger} />
      ) : (
        <DataTable
          colonnes={colonnes}
          lignes={lignes}
          chargement={chargement}
          onLigne={(e) => setEdition({ ouvert: true, element: e })}
          messageVide="Aucun élément."
        />
      )}

      <FormulaireReferentiel
        key={ressource}
        ressource={ressource}
        ouvert={edition.ouvert}
        element={edition.element}
        onFermer={() => setEdition({ ouvert: false, element: null })}
        onEnregistre={() => {
          setEdition({ ouvert: false, element: null });
          apresModification();
        }}
      />
      <ConfirmDialog
        ouvert={Boolean(suppression)}
        onFermer={() => setSuppression(null)}
        danger
        titre="Supprimer l'élément"
        message={suppression && `« ${suppression.nom || suppression.libelle} » sera supprimé. La suppression est refusée si l'élément est utilisé.`}
        libelleConfirmer="Supprimer"
        onConfirmer={supprimer}
      />
    </>
  );
}
