/**
 * Organigramme : arborescence des unités et fiche de l'unité sélectionnée.
 */
import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronRight, Network, Pencil, Plus, Trash2 } from 'lucide-react';
import api, { messageErreur } from '../../lib/api';
import { STATUTS_MATERIEL, TYPES_UNITE } from '../../lib/constantes';
import { cn } from '../../lib/cn';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useReferentiels } from '../../context/ReferentielsContext';
import { useRessource } from '../../hooks/useRessource';
import {
  Badge,
  Button,
  Card,
  Chargement,
  ConfirmDialog,
  DescriptionList,
  Erreur,
  PageHeader,
  SearchInput,
  StatutProjet,
  Vide,
} from '../../components/ui';
import { UniteForm } from './UniteForm';

/** Construit l'arborescence à partir de la liste à plat. */
function construireArbre(unites) {
  const noeuds = new Map(unites.map((u) => [u.id, { ...u, enfants: [] }]));
  const racines = [];
  noeuds.forEach((noeud) => {
    const parent = noeud.parent_id && noeuds.get(noeud.parent_id);
    if (parent) parent.enfants.push(noeud);
    else racines.push(noeud);
  });
  return racines;
}

/** Indique si le nœud ou l'un de ses descendants correspond à la recherche. */
function correspond(noeud, terme) {
  if (!terme) return true;
  const texte = `${noeud.sigle || ''} ${noeud.nom} ${noeud.code}`.toLowerCase();
  return texte.includes(terme) || noeud.enfants.some((e) => correspond(e, terme));
}

function Noeud({ noeud, niveau, selection, onSelection, terme, ouverts, basculer }) {
  if (!correspond(noeud, terme)) return null;
  const ouvert = terme ? true : ouverts.has(noeud.id);
  const actif = selection === noeud.id;
  const Chevron = ouvert ? ChevronDown : ChevronRight;

  return (
    <li>
      <div
        className={cn('flex items-center gap-1 rounded-md pr-2 text-sm', actif ? 'bg-brand-50 text-brand-900' : 'hover:bg-slate-50')}
        style={{ paddingLeft: `${niveau * 16 + 4}px` }}
      >
        {noeud.enfants.length > 0 ? (
          <button
            type="button"
            onClick={() => basculer(noeud.id)}
            className="rounded p-0.5 text-slate-400 hover:text-slate-700"
            aria-label={ouvert ? 'Replier' : 'Déplier'}
          >
            <Chevron className="h-4 w-4" />
          </button>
        ) : (
          <span className="w-5" />
        )}
        <button type="button" onClick={() => onSelection(noeud.id)} className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left">
          {noeud.sigle && <span className={cn('shrink-0 font-semibold', actif ? 'text-brand-800' : 'text-slate-800')}>{noeud.sigle}</span>}
          <span className="truncate text-slate-600">{noeud.nom}</span>
        </button>
        {Number(noeud.nb_materiels) > 0 && <span className="shrink-0 text-2xs tabular-nums text-slate-400">{noeud.nb_materiels}</span>}
      </div>
      {ouvert && noeud.enfants.length > 0 && (
        <ul>
          {noeud.enfants.map((enfant) => (
            <Noeud
              key={enfant.id}
              noeud={enfant}
              niveau={niveau + 1}
              selection={selection}
              onSelection={onSelection}
              terme={terme}
              ouverts={ouverts}
              basculer={basculer}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

/** Fiche de l'unité sélectionnée. */
function FicheUnite({ uniteId, onModifier, onAjouterSousUnite, onSupprimer, onSelection }) {
  const { peut } = useAuth();
  const navigate = useNavigate();
  const { data: unite, chargement, erreur, recharger } = useRessource(`/unites/${uniteId}`);

  if (chargement && !unite) return <Chargement />;
  if (erreur) return <Erreur message={erreur} onReessayer={recharger} />;
  if (!unite) return null;

  const totalParc = Object.values(unite.parc).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-5">
      <Card
        titre={
          <span className="flex items-center gap-2">
            {unite.sigle && <span>{unite.sigle}</span>}
            <span className="font-normal text-slate-600">{unite.nom}</span>
          </span>
        }
        actions={
          peut('administration') && (
            <>
              <Button taille="sm" icone={Plus} onClick={() => onAjouterSousUnite(unite)}>
                Sous-unité
              </Button>
              <Button taille="sm" icone={Pencil} onClick={() => onModifier(unite)}>
                Modifier
              </Button>
              <Button taille="sm" variante="danger-discret" icone={Trash2} onClick={() => onSupprimer(unite)}>
                Supprimer
              </Button>
            </>
          )
        }
      >
        <DescriptionList
          colonnes={3}
          elements={[
            { libelle: 'Code', valeur: <span className="font-mono">{unite.code}</span> },
            { libelle: 'Niveau', valeur: TYPES_UNITE[unite.type_unite] || unite.type_unite },
            {
              libelle: 'Rattachée à',
              valeur: unite.parent && (
                <button type="button" className="text-brand-700 hover:underline" onClick={() => onSelection(unite.parent.id)}>
                  {unite.parent.sigle || unite.parent.nom}
                </button>
              ),
            },
            { libelle: 'Missions', valeur: unite.description, large: true },
          ]}
        />
      </Card>

      <Card
        titre="Parc matériel"
        description={unite.nb_sous_unites > 0 ? `Unité et ses ${unite.nb_sous_unites} sous-unité(s)` : 'Matériel dont l’unité est propriétaire'}
        actions={
          totalParc > 0 && (
            <Link to={`/materiels?unite_id=${unite.id}`} className="text-sm text-brand-700 hover:underline">
              Voir l'inventaire
            </Link>
          )
        }
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.entries(STATUTS_MATERIEL).map(([statut, s]) => (
            <Link
              key={statut}
              to={`/materiels?unite_id=${unite.id}&statut=${statut}`}
              className="rounded-md border border-slate-200 px-3 py-2.5 hover:bg-slate-50"
            >
              <p className="text-xs text-slate-500">{s.libelle}</p>
              <p className="mt-0.5 text-xl font-semibold tabular-nums text-slate-900">{unite.parc[statut]}</p>
            </Link>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card titre={`Agents rattachés (${unite.agents.length})`} flush>
          {unite.agents.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">Aucun agent directement rattaché.</p>
          ) : (
            <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
              {unite.agents.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => navigate(`/agents/${a.id}`)} className="flex w-full items-center justify-between gap-3 px-5 py-2.5 text-left text-sm hover:bg-slate-50">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-slate-800">
                        {a.nom} {a.prenom}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {a.matricule}
                        {a.fonction ? ` | ${a.fonction.nom}` : ''}
                      </span>
                    </span>
                    {!a.actif && <Badge>Inactif</Badge>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card titre={`Sous-unités et projets`} flush>
          {unite.enfants.length === 0 && unite.projets.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">Aucune sous-unité ni projet.</p>
          ) : (
            <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
              {unite.enfants.map((e) => (
                <li key={`u-${e.id}`}>
                  <button type="button" onClick={() => onSelection(e.id)} className="flex w-full items-center justify-between gap-3 px-5 py-2.5 text-left text-sm hover:bg-slate-50">
                    <span className="truncate">
                      <span className="font-medium text-slate-800">{e.sigle}</span> <span className="text-slate-600">{e.nom}</span>
                    </span>
                    <Badge>{TYPES_UNITE[e.type_unite] || e.type_unite}</Badge>
                  </button>
                </li>
              ))}
              {unite.projets.map((p) => (
                <li key={`p-${p.id}`}>
                  <button type="button" onClick={() => navigate(`/projets/${p.id}`)} className="flex w-full items-center justify-between gap-3 px-5 py-2.5 text-left text-sm hover:bg-slate-50">
                    <span className="truncate text-slate-800">Projet : {p.nom}</span>
                    <StatutProjet valeur={p.statut} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function OrganigrammePage() {
  const { peut } = useAuth();
  const toast = useToast();
  const { unites, recharger } = useReferentiels();
  const { data: unitesDetaillees, recharger: rechargerArbre } = useRessource('/unites');
  const [searchParams, setSearchParams] = useSearchParams();
  const [recherche, setRecherche] = useState('');
  const [ouverts, setOuverts] = useState(() => new Set());
  const [formulaire, setFormulaire] = useState({ ouvert: false, unite: null, parentId: null });
  const [suppression, setSuppression] = useState(null);
  const [version, setVersion] = useState(0);

  const arbre = useMemo(() => construireArbre(unitesDetaillees || unites), [unitesDetaillees, unites]);
  const selection = Number(searchParams.get('unite')) || (arbre[0] && arbre[0].id) || null;

  const selectionner = (id) => setSearchParams({ unite: String(id) }, { replace: true });
  const basculer = (id) =>
    setOuverts((precedents) => {
      const suivants = new Set(precedents);
      if (suivants.has(id)) suivants.delete(id);
      else suivants.add(id);
      return suivants;
    });

  // Les unités de premier niveau sont dépliées par défaut.
  const ouvertsEffectifs = useMemo(() => {
    if (ouverts.size > 0) return ouverts;
    return new Set(arbre.map((r) => r.id));
  }, [ouverts, arbre]);

  const rafraichir = () => {
    rechargerArbre();
    recharger();
    setVersion((v) => v + 1);
  };

  const supprimer = async () => {
    try {
      await api.delete(`/unites/${suppression.id}`);
      toast.succes('Unité supprimée.');
      setSuppression(null);
      setSearchParams({}, { replace: true });
      rafraichir();
    } catch (error) {
      toast.erreur(messageErreur(error, 'La suppression a échoué.'));
      setSuppression(null);
    }
  };

  return (
    <>
      <PageHeader
        titre="Organigramme"
        description="Structure de la société : directions, départements, services et cellules."
        actions={
          peut('administration') && (
            <Button variante="primaire" icone={Plus} onClick={() => setFormulaire({ ouvert: true, unite: null, parentId: null })}>
              Nouvelle unité
            </Button>
          )
        }
      />

      <div className="grid gap-5 lg:grid-cols-[22rem_1fr]">
        <Card flush className="self-start lg:sticky lg:top-20">
          <div className="border-b border-slate-200 p-3">
            <SearchInput value={recherche} onChange={setRecherche} placeholder="Rechercher une unité..." />
          </div>
          <div className="max-h-[calc(100vh-14rem)] overflow-y-auto p-2">
            {arbre.length === 0 ? (
              <Vide icone={Network} titre="Organigramme vide" message="Créez les directions de premier niveau." />
            ) : (
              <ul>
                {arbre.map((racine) => (
                  <Noeud
                    key={racine.id}
                    noeud={racine}
                    niveau={0}
                    selection={selection}
                    onSelection={selectionner}
                    terme={recherche.trim().toLowerCase()}
                    ouverts={ouvertsEffectifs}
                    basculer={(id) => {
                      if (ouverts.size === 0) setOuverts(new Set(ouvertsEffectifs));
                      basculer(id);
                    }}
                  />
                ))}
              </ul>
            )}
          </div>
        </Card>

        <div className="min-w-0">
          {selection ? (
            <FicheUnite
              key={`${selection}-${version}`}
              uniteId={selection}
              onSelection={selectionner}
              onModifier={(unite) => setFormulaire({ ouvert: true, unite, parentId: null })}
              onAjouterSousUnite={(unite) => setFormulaire({ ouvert: true, unite: null, parentId: unite.id })}
              onSupprimer={setSuppression}
            />
          ) : (
            <Card>
              <Vide icone={Network} titre="Sélectionnez une unité" />
            </Card>
          )}
        </div>
      </div>

      <UniteForm
        ouvert={formulaire.ouvert}
        unite={formulaire.unite}
        parentId={formulaire.parentId}
        onFermer={() => setFormulaire({ ouvert: false, unite: null, parentId: null })}
        onEnregistre={(unite) => {
          setFormulaire({ ouvert: false, unite: null, parentId: null });
          rafraichir();
          selectionner(unite.id);
        }}
      />
      <ConfirmDialog
        ouvert={Boolean(suppression)}
        onFermer={() => setSuppression(null)}
        danger
        titre="Supprimer l'unité"
        message={suppression && `L'unité « ${suppression.nom} » sera supprimée. La suppression est refusée si des agents, du matériel ou des sous-unités y sont encore rattachés.`}
        libelleConfirmer="Supprimer"
        onConfirmer={supprimer}
      />
    </>
  );
}
