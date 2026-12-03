/**
 * Journal des opérations : piste d'audit consultable et exportable.
 */
import { useState } from 'react';
import { Download } from 'lucide-react';
import { messageErreur, telecharger } from '../../lib/api';
import { ACTIONS_JOURNAL, ENTITES_JOURNAL } from '../../lib/constantes';
import { dateHeure, nomAgent } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import { useListe } from '../../hooks/useListe';
import {
  ActionJournal,
  Button,
  DataTable,
  DescriptionList,
  Erreur,
  FilterBar,
  FilterSelect,
  Input,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
} from '../../components/ui';
import { optionsDictionnaire } from '../commun/options';
import { LienMateriel } from '../commun/Position';
import { DetailModifications } from '../commun/JournalDetails';

const FILTRES = ['q', 'entite', 'action', 'date_debut', 'date_fin'];

function DetailEntree({ entree, onFermer }) {
  return (
    <Modal ouvert={Boolean(entree)} onFermer={onFermer} titre="Détail de l'opération" pied={<Button onClick={onFermer}>Fermer</Button>}>
      {entree && (
        <div className="space-y-5">
          <DescriptionList
            elements={[
              { libelle: 'Date', valeur: dateHeure(entree.date_mouvement) },
              { libelle: 'Utilisateur', valeur: entree.created_by },
              { libelle: 'Opération', valeur: <ActionJournal valeur={entree.action} /> },
              { libelle: 'Domaine', valeur: ENTITES_JOURNAL[entree.entite] || entree.entite },
              { libelle: 'Description', valeur: entree.commentaire, large: true },
              { libelle: 'Matériel', valeur: entree.materiel && <LienMateriel materiel={entree.materiel} /> },
              { libelle: 'Unité', valeur: entree.unite && entree.unite.nom },
              { libelle: 'Ancien détenteur', valeur: entree.ancienAgent && nomAgent(entree.ancienAgent) },
              { libelle: 'Nouveau détenteur', valeur: entree.nouvelAgent && nomAgent(entree.nouvelAgent) },
              { libelle: 'Ancien projet', valeur: entree.ancienProjet && entree.ancienProjet.nom },
              { libelle: 'Nouveau projet', valeur: entree.nouveauProjet && entree.nouveauProjet.nom },
            ]}
          />
          {entree.details && (
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Champs modifiés</p>
              <DetailModifications details={entree.details} />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

export default function JournalPage() {
  const toast = useToast();
  const liste = useListe('/journal', { limite: 50 });
  const { filtres, filtrer } = liste;
  const [selection, setSelection] = useState(null);
  const [exportEnCours, setExportEnCours] = useState(false);

  const exporter = async () => {
    setExportEnCours(true);
    try {
      const { page, limit, ...criteres } = filtres;
      await telecharger('/journal/export', criteres, 'journal-operations.csv');
    } catch (error) {
      toast.erreur(messageErreur(error, 'L’export a échoué.'));
    } finally {
      setExportEnCours(false);
    }
  };

  const colonnes = [
    { cle: 'date', titre: 'Date', className: 'whitespace-nowrap text-slate-600', rendu: (e) => dateHeure(e.date_mouvement) },
    { cle: 'action', titre: 'Opération', rendu: (e) => <ActionJournal valeur={e.action} /> },
    { cle: 'entite', titre: 'Domaine', rendu: (e) => ENTITES_JOURNAL[e.entite] || e.entite || '—' },
    { cle: 'commentaire', titre: 'Description', className: 'max-w-xl', rendu: (e) => <p className="line-clamp-2">{e.commentaire}</p> },
    { cle: 'utilisateur', titre: 'Utilisateur', className: 'whitespace-nowrap', rendu: (e) => e.created_by || '—' },
  ];

  return (
    <>
      <PageHeader
        titre="Journal des opérations"
        description="Traçabilité de toutes les opérations réalisées dans l'application."
        actions={
          <Button icone={Download} onClick={exporter} chargement={exportEnCours}>
            Exporter (CSV)
          </Button>
        }
      />

      <FilterBar
        filtresActifs={FILTRES.some((f) => filtres[f])}
        onReinitialiser={() => {
          liste.setRecherche('');
          filtrer(Object.fromEntries(FILTRES.map((f) => [f, ''])));
        }}
      >
        <SearchInput className="lg:w-72" value={liste.recherche} onChange={liste.setRecherche} placeholder="Description, utilisateur, n° d'inventaire..." />
        <FilterSelect value={filtres.entite} onChange={(v) => filtrer({ entite: v })} tous="Tous les domaines" options={optionsDictionnaire(ENTITES_JOURNAL)} />
        <FilterSelect value={filtres.action} onChange={(v) => filtrer({ action: v })} tous="Toutes les opérations" options={optionsDictionnaire(ACTIONS_JOURNAL)} />
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span>Du</span>
          <Input type="date" className="w-40" value={filtres.date_debut || ''} onChange={(e) => filtrer({ date_debut: e.target.value })} aria-label="Date de début" />
          <span>au</span>
          <Input type="date" className="w-40" value={filtres.date_fin || ''} onChange={(e) => filtrer({ date_fin: e.target.value })} aria-label="Date de fin" />
        </div>
      </FilterBar>

      {liste.erreur ? (
        <Erreur message={liste.erreur} onReessayer={liste.recharger} />
      ) : (
        <DataTable
          colonnes={colonnes}
          lignes={liste.data}
          chargement={liste.chargement}
          onLigne={setSelection}
          messageVide="Aucune opération ne correspond à ces critères."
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

      <DetailEntree entree={selection} onFermer={() => setSelection(null)} />
    </>
  );
}
