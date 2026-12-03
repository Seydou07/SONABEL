/**
 * Mouvements : affectations en cours, retours en retard et historique.
 */
import { useState } from 'react';
import { ArrowRightLeft, MoreHorizontal, Undo2 } from 'lucide-react';
import { date, estDepassee, sigleUnite } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useReferentiels, optionsUnites } from '../../context/ReferentielsContext';
import { useListe } from '../../hooks/useListe';
import {
  Button,
  CelluleActions,
  DataTable,
  Erreur,
  FilterBar,
  FilterSelect,
  IconButton,
  Input,
  PageHeader,
  Pagination,
  SearchInput,
  StatutAffectation,
  Tabs,
} from '../../components/ui';
import { optionsProjets } from '../commun/options';
import { LienMateriel } from '../commun/Position';
import { beneficiaire } from './AffectationDetail';
import { SortieDialog } from './SortieDialog';
import { useActionsMouvement } from './useActionsMouvement';

/** Onglets : chaque onglet correspond à une combinaison de filtres. */
const ONGLETS = [
  { valeur: 'en_cours', libelle: 'En cours', filtres: { statut: 'en_cours', en_retard: '' } },
  { valeur: 'retard', libelle: 'Retours en retard', filtres: { statut: '', en_retard: '1' } },
  { valeur: 'termine', libelle: 'Clôturées', filtres: { statut: 'termine', en_retard: '' } },
  { valeur: 'tout', libelle: 'Tout l’historique', filtres: { statut: '', en_retard: '' } },
];

const FILTRES = ['q', 'unite_id', 'projet_id', 'date_debut', 'date_fin'];

export default function MouvementsPage() {
  const { peut } = useAuth();
  const referentiels = useReferentiels();
  const liste = useListe('/affectations', { filtresInitiaux: { statut: 'en_cours' } });
  const { filtres, filtrer } = liste;
  const [sortieOuverte, setSortieOuverte] = useState(false);
  const actions = useActionsMouvement(liste.recharger);

  const ongletActif =
    filtres.en_retard === '1' ? 'retard' : filtres.statut === 'en_cours' ? 'en_cours' : filtres.statut === 'termine' ? 'termine' : 'tout';

  const colonnes = [
    { cle: 'id', titre: 'N°', className: 'w-14 text-slate-500 tabular-nums', rendu: (a) => a.id },
    { cle: 'materiel', titre: 'Matériel', className: 'max-w-xs', rendu: (a) => <LienMateriel materiel={a.materiel} /> },
    {
      cle: 'beneficiaire',
      titre: 'Bénéficiaire',
      rendu: (a) => (
        <div className="leading-tight">
          <p className="font-medium text-slate-800">{beneficiaire(a)}</p>
          <p className="text-xs text-slate-500">{[a.agent && a.agent.matricule, a.agent && a.unite && sigleUnite(a.unite)].filter(Boolean).join(' | ')}</p>
        </div>
      ),
    },
    { cle: 'projet', titre: 'Projet', className: 'max-w-[14rem] truncate', rendu: (a) => (a.projet ? a.projet.nom : '—') },
    { cle: 'date_affectation', titre: 'Sortie', tri: 'date_affectation', className: 'whitespace-nowrap', rendu: (a) => date(a.date_affectation) },
    {
      cle: 'date_retour',
      titre: 'Retour prévu',
      tri: 'date_retour',
      className: 'whitespace-nowrap',
      rendu: (a) => {
        if (!a.date_retour) return <span className="text-slate-400">—</span>;
        const retard = a.statut === 'en_cours' && estDepassee(a.date_retour);
        return <span className={retard ? 'font-medium text-danger-600' : undefined}>{date(a.date_retour)}</span>;
      },
    },
    {
      cle: 'retour',
      titre: 'Retour effectif',
      className: 'whitespace-nowrap',
      rendu: (a) => (a.date_retour_effective ? date(a.date_retour_effective) : <span className="text-slate-400">—</span>),
    },
    { cle: 'statut', titre: 'Statut', rendu: (a) => <StatutAffectation valeur={a.statut} /> },
    {
      cle: 'actions',
      titre: '',
      droite: true,
      rendu: (a) => (
        <CelluleActions>
          {a.statut === 'en_cours' && peut('saisie') && (
            <>
              <IconButton icone={Undo2} libelle="Enregistrer le retour" ton="brand" onClick={() => actions.retour(a)} />
              <IconButton icone={ArrowRightLeft} libelle="Transférer" onClick={() => actions.transfert(a)} />
            </>
          )}
          <IconButton icone={MoreHorizontal} libelle="Voir la fiche" onClick={() => actions.ouvrirDetail(a.id)} />
        </CelluleActions>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        titre="Mouvements"
        description="Sorties, retours et transferts de matériel."
        actions={
          peut('saisie') && (
            <Button variante="primaire" icone={ArrowRightLeft} onClick={() => setSortieOuverte(true)}>
              Nouvelle sortie
            </Button>
          )
        }
      />

      <Tabs
        className="mb-4"
        onglets={ONGLETS}
        valeur={ongletActif}
        onChange={(valeur) => filtrer(ONGLETS.find((o) => o.valeur === valeur).filtres)}
      />

      <FilterBar
        filtresActifs={FILTRES.some((f) => filtres[f])}
        onReinitialiser={() => {
          liste.setRecherche('');
          filtrer(Object.fromEntries(FILTRES.map((f) => [f, ''])));
        }}
      >
        <SearchInput className="lg:w-72" value={liste.recherche} onChange={liste.setRecherche} placeholder="Matériel, agent, matricule..." />
        <FilterSelect value={filtres.unite_id} onChange={(v) => filtrer({ unite_id: v })} tous="Toutes les unités" options={optionsUnites(referentiels.unites)} className="lg:max-w-[14rem]" />
        <FilterSelect value={filtres.projet_id} onChange={(v) => filtrer({ projet_id: v })} tous="Tous les projets" options={optionsProjets(referentiels.projets)} className="lg:max-w-[14rem]" />
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span>Sortis du</span>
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
          tri={filtres}
          onTrier={liste.trier}
          onLigne={(a) => actions.ouvrirDetail(a.id)}
          classeLigne={(a) => (a.statut === 'en_cours' && estDepassee(a.date_retour) ? 'bg-danger-50/40' : undefined)}
          messageVide="Aucun mouvement ne correspond à ces critères."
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

      <SortieDialog
        ouvert={sortieOuverte}
        onFermer={() => setSortieOuverte(false)}
        onEnregistre={() => {
          setSortieOuverte(false);
          liste.recharger();
        }}
      />
      {actions.dialogues}
    </>
  );
}
