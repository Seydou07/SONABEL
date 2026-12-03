/**
 * Liste des projets.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { STATUTS_PROJET } from '../../lib/constantes';
import { date, estDepassee, montant, nomAgent, sigleUnite } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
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
  StatutProjet,
  Tabs,
} from '../../components/ui';
import { ProjetForm } from './ProjetForm';

const ONGLETS = [
  { valeur: '', libelle: 'Tous les projets' },
  ...Object.entries(STATUTS_PROJET).map(([valeur, s]) => ({ valeur, libelle: s.libelle })),
];

export default function ProjetsPage() {
  const navigate = useNavigate();
  const { peut } = useAuth();
  const referentiels = useReferentiels();
  const liste = useListe('/projets');
  const { filtres, filtrer } = liste;
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);

  const colonnes = [
    {
      cle: 'nom',
      titre: 'Projet',
      tri: 'nom',
      className: 'max-w-md',
      rendu: (p) => (
        <div className="min-w-0 leading-tight">
          <p className="truncate font-medium text-slate-900">{p.nom}</p>
          <p className="truncate text-xs text-slate-500">{p.responsable ? `Responsable : ${nomAgent(p.responsable)}` : 'Responsable non désigné'}</p>
        </div>
      ),
    },
    { cle: 'unite', titre: 'Unité porteuse', rendu: (p) => sigleUnite(p.unite) },
    { cle: 'date_debut', titre: 'Début', tri: 'date_debut', className: 'whitespace-nowrap', rendu: (p) => date(p.date_debut) },
    {
      cle: 'date_fin',
      titre: 'Fin prévue',
      tri: 'date_fin',
      className: 'whitespace-nowrap',
      rendu: (p) => (
        <span className={p.statut === 'en_cours' && estDepassee(p.date_fin) ? 'font-medium text-danger-600' : undefined}>{date(p.date_fin)}</span>
      ),
    },
    { cle: 'budget', titre: 'Budget', tri: 'budget', droite: true, className: 'whitespace-nowrap', rendu: (p) => montant(p.budget) },
    { cle: 'nb_membres', titre: 'Membres', droite: true, rendu: (p) => p.nb_membres },
    { cle: 'nb_materiels', titre: 'Matériels affectés', droite: true, rendu: (p) => p.nb_materiels },
    { cle: 'statut', titre: 'Statut', tri: 'statut', rendu: (p) => <StatutProjet valeur={p.statut} /> },
  ];

  return (
    <>
      <PageHeader
        titre="Projets"
        description="Projets de la société, leurs équipes et le matériel mis à leur disposition."
        actions={
          peut('saisie') && (
            <Button variante="primaire" icone={Plus} onClick={() => setFormulaireOuvert(true)}>
              Nouveau projet
            </Button>
          )
        }
      />

      <Tabs className="mb-4" onglets={ONGLETS} valeur={filtres.statut || ''} onChange={(statut) => filtrer({ statut })} />

      <FilterBar
        filtresActifs={Boolean(filtres.q || filtres.unite_id)}
        onReinitialiser={() => {
          liste.setRecherche('');
          filtrer({ q: '', unite_id: '' });
        }}
      >
        <SearchInput className="lg:w-80" value={liste.recherche} onChange={liste.setRecherche} placeholder="Intitulé du projet..." />
        <FilterSelect value={filtres.unite_id} onChange={(v) => filtrer({ unite_id: v })} tous="Toutes les unités" options={optionsUnites(referentiels.unites)} className="lg:max-w-[16rem]" />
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
          onLigne={(p) => navigate(`/projets/${p.id}`)}
          messageVide="Aucun projet ne correspond à ces critères."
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

      <ProjetForm
        ouvert={formulaireOuvert}
        onFermer={() => setFormulaireOuvert(false)}
        projet={null}
        onEnregistre={(projet) => {
          setFormulaireOuvert(false);
          navigate(`/projets/${projet.id}`);
        }}
      />
    </>
  );
}
