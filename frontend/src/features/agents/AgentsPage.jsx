/**
 * Liste des agents.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { sigleUnite } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useReferentiels, optionsUnites } from '../../context/ReferentielsContext';
import { useListe } from '../../hooks/useListe';
import {
  Badge,
  Button,
  DataTable,
  Erreur,
  FilterBar,
  FilterSelect,
  PageHeader,
  Pagination,
  SearchInput,
} from '../../components/ui';
import { optionsDepuis, optionsProjets } from '../commun/options';
import { AgentForm } from './AgentForm';

const FILTRES = ['q', 'unite_id', 'fonction_id', 'projet_id'];

export default function AgentsPage() {
  const navigate = useNavigate();
  const { peut } = useAuth();
  const referentiels = useReferentiels();
  const liste = useListe('/agents', { filtresInitiaux: { actif: 'true' } });
  const { filtres, filtrer } = liste;
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);

  const colonnes = [
    { cle: 'matricule', titre: 'Matricule', tri: 'matricule', rendu: (a) => <span className="font-mono text-xs">{a.matricule}</span> },
    {
      cle: 'nom',
      titre: 'Nom et prénom(s)',
      tri: 'nom',
      rendu: (a) => (
        <div className="leading-tight">
          <p className="font-medium text-slate-900">
            {a.nom} {a.prenom}
          </p>
          {a.email && <p className="text-xs text-slate-500">{a.email}</p>}
        </div>
      ),
    },
    { cle: 'fonction', titre: 'Fonction', rendu: (a) => (a.fonction ? a.fonction.nom : '—') },
    { cle: 'unite', titre: 'Unité', rendu: (a) => sigleUnite(a.unite) },
    { cle: 'projet', titre: 'Projet principal', className: 'max-w-[14rem] truncate', rendu: (a) => (a.projetPrincipal ? a.projetPrincipal.nom : '—') },
    {
      cle: 'nb_materiels',
      titre: 'Matériels détenus',
      droite: true,
      rendu: (a) =>
        Number(a.nb_materiels) > 0 ? <Badge ton="succes">{a.nb_materiels}</Badge> : <span className="text-slate-400">0</span>,
    },
    {
      cle: 'actif',
      titre: 'Situation',
      rendu: (a) => (a.actif ? <Badge ton="succes" pastille>Actif</Badge> : <Badge pastille>Inactif</Badge>),
    },
  ];

  return (
    <>
      <PageHeader
        titre="Agents"
        description="Personnel susceptible de détenir du matériel."
        actions={
          peut('saisie') && (
            <Button variante="primaire" icone={Plus} onClick={() => setFormulaireOuvert(true)}>
              Nouvel agent
            </Button>
          )
        }
      />

      <FilterBar
        filtresActifs={FILTRES.some((f) => filtres[f])}
        onReinitialiser={() => {
          liste.setRecherche('');
          filtrer(Object.fromEntries(FILTRES.map((f) => [f, ''])));
        }}
      >
        <SearchInput className="lg:w-72" value={liste.recherche} onChange={liste.setRecherche} placeholder="Nom, prénom ou matricule..." />
        <FilterSelect value={filtres.unite_id} onChange={(v) => filtrer({ unite_id: v })} tous="Toutes les unités" options={optionsUnites(referentiels.unites)} className="lg:max-w-[14rem]" />
        <FilterSelect value={filtres.fonction_id} onChange={(v) => filtrer({ fonction_id: v })} tous="Toutes les fonctions" options={optionsDepuis(referentiels.fonctions)} />
        <FilterSelect value={filtres.projet_id} onChange={(v) => filtrer({ projet_id: v })} tous="Tous les projets" options={optionsProjets(referentiels.projets)} className="lg:max-w-[14rem]" />
        <FilterSelect
          value={filtres.actif}
          onChange={(v) => filtrer({ actif: v })}
          tous="Actifs et inactifs"
          options={[
            { value: 'true', label: 'Agents actifs' },
            { value: 'false', label: 'Agents inactifs' },
          ]}
        />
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
          onLigne={(a) => navigate(`/agents/${a.id}`)}
          messageVide="Aucun agent ne correspond à ces critères."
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

      <AgentForm
        ouvert={formulaireOuvert}
        onFermer={() => setFormulaireOuvert(false)}
        agent={null}
        onEnregistre={(agent) => {
          setFormulaireOuvert(false);
          navigate(`/agents/${agent.id}`);
        }}
      />
    </>
  );
}
