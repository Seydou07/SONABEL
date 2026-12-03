/**
 * Inventaire du parc : liste filtrable, export et accès aux fiches.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightLeft, Download, Plus } from 'lucide-react';
import api, { messageErreur, nettoyerParametres } from '../../lib/api';
import { STATUTS_MATERIEL } from '../../lib/constantes';
import { date, montant, sigleUnite } from '../../lib/format';
import { exporterExcel } from '../../lib/excel';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useReferentiels, optionsUnites } from '../../context/ReferentielsContext';
import { useListe } from '../../hooks/useListe';
import {
  Button,
  DataTable,
  Erreur,
  FilterBar,
  FilterSelect,
  PageHeader,
  Pagination,
  SearchInput,
  StatutMateriel,
  Tabs,
} from '../../components/ui';
import { optionsDepuis, optionsLocalisations, optionsProjets } from '../commun/options';
import { CellulePosition, positionMateriel } from '../commun/Position';
import { MaterielForm } from './MaterielForm';
import { SortieDialog } from '../mouvements/SortieDialog';

const ONGLETS = [
  { valeur: '', libelle: 'Tout le parc' },
  ...Object.entries(STATUTS_MATERIEL).map(([valeur, s]) => ({ valeur, libelle: s.libelle })),
];

const FILTRES = ['type_id', 'unite_id', 'localisation_id', 'projet_id', 'q'];

/** Colonnes de l'export Excel de l'inventaire. */
const COLONNES_EXPORT = [
  { entete: 'N° inventaire', largeur: 18, valeur: (m) => m.code_inventaire },
  { entete: 'Désignation', largeur: 36, valeur: (m) => m.libelle },
  { entete: 'Type', largeur: 20, valeur: (m) => m.type && m.type.nom },
  { entete: 'Marque', largeur: 14, valeur: (m) => m.marque && m.marque.nom },
  { entete: 'Modèle', largeur: 16, valeur: (m) => m.modele },
  { entete: 'N° de série', largeur: 20, valeur: (m) => m.numero_serie },
  { entete: 'Statut', largeur: 13, valeur: (m) => (STATUTS_MATERIEL[m.statut] || {}).libelle },
  { entete: 'État', largeur: 12, valeur: (m) => m.etat && m.etat.libelle },
  { entete: 'Détenteur', largeur: 24, valeur: (m) => positionMateriel(m).detenteur },
  {
    entete: 'Matricule',
    largeur: 15,
    valeur: (m) => (m.affectationEnCours && m.affectationEnCours.agent ? m.affectationEnCours.agent.matricule : ''),
  },
  { entete: 'Service détenteur', largeur: 16, valeur: (m) => positionMateriel(m).service },
  { entete: 'Projet', largeur: 28, valeur: (m) => (positionMateriel(m).projet || {}).nom },
  { entete: 'Emplacement', largeur: 22, valeur: (m) => positionMateriel(m).lieu },
  { entete: 'Unité propriétaire', largeur: 16, valeur: (m) => (m.unite ? sigleUnite(m.unite) : '') },
  { entete: 'Date d’acquisition', largeur: 14, valeur: (m) => (m.date_acquisition ? date(m.date_acquisition) : '') },
  { entete: 'Valeur (FCFA)', largeur: 14, valeur: (m) => (m.valeur ? Number(m.valeur) : '') },
  { entete: 'Fin de garantie', largeur: 14, valeur: (m) => (m.date_fin_garantie ? date(m.date_fin_garantie) : '') },
];

export default function MaterielsPage() {
  const navigate = useNavigate();
  const { peut } = useAuth();
  const toast = useToast();
  const referentiels = useReferentiels();
  const liste = useListe('/materiels');
  const { filtres, filtrer } = liste;

  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [sortieOuverte, setSortieOuverte] = useState(false);
  const [exportEnCours, setExportEnCours] = useState(false);

  const filtresActifs = FILTRES.some((f) => filtres[f]);

  const exporter = async () => {
    setExportEnCours(true);
    try {
      const { sort, order, page, limit, ...criteres } = filtres;
      const { data } = await api.get('/materiels/export', { params: nettoyerParametres(criteres) });
      await exporterExcel({
        titre: 'Inventaire du parc matériel',
        nomFichier: `inventaire-parc-${new Date().toISOString().slice(0, 10)}`,
        sousTitre: filtres.statut ? `Statut : ${STATUTS_MATERIEL[filtres.statut].libelle}` : undefined,
        colonnes: COLONNES_EXPORT,
        lignes: data,
      });
    } catch (error) {
      toast.erreur(messageErreur(error, 'L’export a échoué.'));
    } finally {
      setExportEnCours(false);
    }
  };

  const colonnes = [
    {
      cle: 'code_inventaire',
      titre: 'N° inventaire',
      tri: 'code_inventaire',
      className: 'whitespace-nowrap',
      rendu: (m) => <span className="font-mono text-xs text-slate-700">{m.code_inventaire}</span>,
    },
    {
      cle: 'libelle',
      titre: 'Désignation',
      tri: 'libelle',
      className: 'max-w-xs',
      rendu: (m) => (
        <div className="min-w-0 leading-tight">
          <p className="truncate font-medium text-slate-900">{m.libelle}</p>
          <p className="truncate text-xs text-slate-500">
            {[m.type && m.type.nom, m.marque && m.marque.nom, m.modele].filter(Boolean).join(' | ')}
          </p>
        </div>
      ),
    },
    {
      cle: 'numero_serie',
      titre: 'N° de série',
      tri: 'numero_serie',
      rendu: (m) => <span className="font-mono text-xs">{m.numero_serie}</span>,
    },
    { cle: 'statut', titre: 'Statut', tri: 'statut', rendu: (m) => <StatutMateriel valeur={m.statut} /> },
    { cle: 'position', titre: 'Détenteur / emplacement', className: 'max-w-[16rem]', rendu: (m) => <CellulePosition materiel={m} /> },
    { cle: 'unite', titre: 'Unité propriétaire', rendu: (m) => sigleUnite(m.unite) },
    {
      cle: 'valeur',
      titre: 'Valeur',
      tri: 'valeur',
      droite: true,
      className: 'whitespace-nowrap hidden xl:table-cell',
      rendu: (m) => montant(m.valeur),
    },
  ];

  return (
    <>
      <PageHeader
        titre="Inventaire du parc"
        description="Ensemble des matériels enregistrés, avec leur statut et leur détenteur actuel."
        actions={
          <>
            <Button icone={Download} onClick={exporter} chargement={exportEnCours}>
              Exporter
            </Button>
            {peut('saisie') && (
              <>
                <Button icone={ArrowRightLeft} onClick={() => setSortieOuverte(true)}>
                  Sortie de matériel
                </Button>
                <Button variante="primaire" icone={Plus} onClick={() => setFormulaireOuvert(true)}>
                  Nouveau matériel
                </Button>
              </>
            )}
          </>
        }
      />

      <Tabs className="mb-4" onglets={ONGLETS} valeur={filtres.statut || ''} onChange={(statut) => filtrer({ statut })} />

      <FilterBar
        filtresActifs={filtresActifs}
        onReinitialiser={() => {
          liste.setRecherche('');
          filtrer(Object.fromEntries(FILTRES.map((f) => [f, ''])));
        }}
      >
        <SearchInput
          className="lg:w-80"
          value={liste.recherche}
          onChange={liste.setRecherche}
          placeholder="N° d'inventaire, n° de série, désignation..."
        />
        <FilterSelect value={filtres.type_id} onChange={(v) => filtrer({ type_id: v })} tous="Tous les types" options={optionsDepuis(referentiels.types)} />
        <FilterSelect value={filtres.unite_id} onChange={(v) => filtrer({ unite_id: v })} tous="Toutes les unités" options={optionsUnites(referentiels.unites)} className="lg:max-w-[14rem]" />
        <FilterSelect value={filtres.localisation_id} onChange={(v) => filtrer({ localisation_id: v })} tous="Tous les emplacements" options={optionsLocalisations(referentiels.localisations)} className="lg:max-w-[14rem]" />
        <FilterSelect value={filtres.projet_id} onChange={(v) => filtrer({ projet_id: v })} tous="Tous les projets" options={optionsProjets(referentiels.projets)} className="lg:max-w-[14rem]" />
      </FilterBar>

      {liste.erreur ? (
        <Erreur message={liste.erreur} onReessayer={liste.recharger} />
      ) : (
        <DataTable
          colonnes={colonnes}
          lignes={liste.data}
          chargement={liste.chargement}
          tri={filtres}
          onTrier={liste.trier}
          onLigne={(m) => navigate(`/materiels/${m.id}`)}
          messageVide={filtresActifs || filtres.statut ? 'Aucun matériel ne correspond à ces critères.' : 'Aucun matériel enregistré.'}
          pied={
            <Pagination
              page={liste.page}
              pages={liste.pages}
              total={liste.total}
              parPage={liste.parPage}
              onPage={liste.allerPage}
              onParPage={liste.changerParPage}
            />
          }
        />
      )}

      <MaterielForm
        ouvert={formulaireOuvert}
        onFermer={() => setFormulaireOuvert(false)}
        materiel={null}
        onEnregistre={(materiel) => {
          setFormulaireOuvert(false);
          navigate(`/materiels/${materiel.id}`);
        }}
      />
      <SortieDialog
        ouvert={sortieOuverte}
        onFermer={() => setSortieOuverte(false)}
        onEnregistre={() => {
          setSortieOuverte(false);
          liste.recharger();
        }}
      />
    </>
  );
}

