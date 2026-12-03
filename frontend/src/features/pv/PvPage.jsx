/**
 * PV de réception des marchés : liste, consultation et saisie.
 */
import { useState } from 'react';
import { Download, Eye, FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import api, { messageErreur, ouvrirDocument, telecharger } from '../../lib/api';
import { date, nomAgent, sigleUnite } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useReferentiels, optionsUnites } from '../../context/ReferentielsContext';
import { useListe } from '../../hooks/useListe';
import { useRessource } from '../../hooks/useRessource';
import {
  Badge,
  Button,
  CelluleActions,
  Chargement,
  ConfirmDialog,
  DataTable,
  DescriptionList,
  Erreur,
  FilterBar,
  FilterSelect,
  IconButton,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  StatutMateriel,
} from '../../components/ui';
import { optionsProjets } from '../commun/options';
import { LienMateriel } from '../commun/Position';
import { PvForm } from './PvForm';

/** Fiche d'un PV : informations, document et matériel reçu. */
function PvDetail({ pvId, onFermer, onModifier, onSupprimer, onDocument }) {
  const { peut } = useAuth();
  const { data: pv, chargement, erreur, recharger } = useRessource(pvId ? `/pv/${pvId}` : null);

  return (
    <Modal
      ouvert={Boolean(pvId)}
      onFermer={onFermer}
      taille="lg"
      titre={pv ? `PV de réception - Marché ${pv.numero_marche}` : 'PV de réception'}
      pied={
        pv && (
          <>
            {peut('administration') && (
              <Button variante="danger-discret" icone={Trash2} onClick={() => onSupprimer(pv)} className="sm:mr-auto">
                Supprimer
              </Button>
            )}
            <Button onClick={onFermer}>Fermer</Button>
            {peut('modification') && (
              <Button variante="primaire" icone={Pencil} onClick={() => onModifier(pv)}>
                Modifier
              </Button>
            )}
          </>
        )
      }
    >
      {chargement && <Chargement />}
      {erreur && <Erreur message={erreur} onReessayer={recharger} />}
      {pv && (
        <div className="space-y-6">
          <DescriptionList
            elements={[
              { libelle: 'Numéro du marché', valeur: pv.numero_marche },
              { libelle: 'Date de réception', valeur: date(pv.date_reception) },
              { libelle: 'Objet', valeur: pv.objet, large: true },
              { libelle: 'Lieu', valeur: pv.lieu },
              { libelle: 'Unité destinataire', valeur: pv.unite && pv.unite.nom },
              { libelle: 'Projet', valeur: pv.projet && pv.projet.nom },
              { libelle: 'Réceptionné par', valeur: pv.agent && nomAgent(pv.agent) },
              { libelle: 'Observations', valeur: pv.observations, large: true },
            ]}
          />

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Document</p>
            {pv.fichier ? (
              <div className="flex items-center gap-3 rounded-md border border-slate-200 px-3 py-2 text-sm">
                <FileText className="h-4 w-4 text-slate-400" />
                <span className="flex-1 truncate">{pv.fichier_original || 'PV signé'}</span>
                <IconButton icone={Eye} libelle="Consulter" onClick={() => onDocument(pv, 'consulter')} />
                <IconButton icone={Download} libelle="Télécharger" onClick={() => onDocument(pv, 'telecharger')} />
              </div>
            ) : (
              <p className="text-sm text-slate-500">Aucun document joint.</p>
            )}
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Matériel entré dans le parc par ce PV ({pv.materiels.length})
            </p>
            {pv.materiels.length === 0 ? (
              <p className="text-sm text-slate-500">
                Aucun matériel rattaché. Le rattachement se fait depuis la fiche matériel (champ « PV de réception »).
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-md border border-slate-200">
                {pv.materiels.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 px-3 py-2">
                    <LienMateriel materiel={m} />
                    <StatutMateriel valeur={m.statut} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function PvPage() {
  const { peut } = useAuth();
  const toast = useToast();
  const referentiels = useReferentiels();
  const liste = useListe('/pv');
  const { filtres, filtrer } = liste;

  const [detailId, setDetailId] = useState(null);
  const [edition, setEdition] = useState({ ouvert: false, pv: null });
  const [suppression, setSuppression] = useState(null);

  const document = (pv, mode) => {
    const url = `/pv/${pv.id}/fichier`;
    const action = mode === 'consulter' ? ouvrirDocument(url) : telecharger(url, {}, pv.fichier_original || 'PV.pdf');
    action.catch((error) => toast.erreur(messageErreur(error, 'Document indisponible.')));
  };

  const supprimer = async () => {
    try {
      await api.delete(`/pv/${suppression.id}`);
      toast.succes('PV supprimé.');
      setSuppression(null);
      setDetailId(null);
      liste.recharger();
    } catch (error) {
      toast.erreur(messageErreur(error, 'La suppression a échoué.'));
    }
  };

  const colonnes = [
    { cle: 'date_reception', titre: 'Réception', tri: 'date_reception', className: 'whitespace-nowrap', rendu: (p) => date(p.date_reception) },
    { cle: 'numero_marche', titre: 'N° de marché', tri: 'numero_marche', className: 'whitespace-nowrap font-medium text-slate-900', rendu: (p) => p.numero_marche },
    { cle: 'objet', titre: 'Objet', className: 'max-w-md', rendu: (p) => <p className="line-clamp-2">{p.objet}</p> },
    { cle: 'projet', titre: 'Projet', className: 'max-w-[14rem] truncate', rendu: (p) => (p.projet ? p.projet.nom : '—') },
    { cle: 'unite', titre: 'Unité', rendu: (p) => sigleUnite(p.unite) },
    { cle: 'nb_materiels', titre: 'Matériels', droite: true, rendu: (p) => p.nb_materiels },
    {
      cle: 'document',
      titre: 'Document',
      droite: true,
      rendu: (p) =>
        p.fichier ? (
          <CelluleActions>
            <IconButton icone={Eye} libelle="Consulter le PV signé" onClick={() => document(p, 'consulter')} />
          </CelluleActions>
        ) : (
          <Badge ton="alerte">Manquant</Badge>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        titre="PV de réception"
        description="Procès-verbaux de réception des marchés, par lesquels le matériel entre dans le parc."
        actions={
          peut('saisie') && (
            <Button variante="primaire" icone={Plus} onClick={() => setEdition({ ouvert: true, pv: null })}>
              Nouveau PV
            </Button>
          )
        }
      />

      <FilterBar
        filtresActifs={['q', 'unite_id', 'projet_id'].some((f) => filtres[f])}
        onReinitialiser={() => {
          liste.setRecherche('');
          filtrer({ q: '', unite_id: '', projet_id: '' });
        }}
      >
        <SearchInput className="lg:w-80" value={liste.recherche} onChange={liste.setRecherche} placeholder="N° de marché ou objet..." />
        <FilterSelect value={filtres.unite_id} onChange={(v) => filtrer({ unite_id: v })} tous="Toutes les unités" options={optionsUnites(referentiels.unites)} className="lg:max-w-[14rem]" />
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
          onLigne={(p) => setDetailId(p.id)}
          messageVide="Aucun PV de réception enregistré."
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

      <PvDetail
        pvId={detailId}
        onFermer={() => setDetailId(null)}
        onDocument={document}
        onModifier={(pv) => {
          setDetailId(null);
          setEdition({ ouvert: true, pv });
        }}
        onSupprimer={(pv) => {
          setDetailId(null);
          setSuppression(pv);
        }}
      />
      <PvForm
        ouvert={edition.ouvert}
        pv={edition.pv}
        onFermer={() => setEdition({ ouvert: false, pv: null })}
        onEnregistre={() => {
          setEdition({ ouvert: false, pv: null });
          liste.recharger();
        }}
      />
      <ConfirmDialog
        ouvert={Boolean(suppression)}
        onFermer={() => setSuppression(null)}
        danger
        titre="Supprimer le PV"
        message={suppression && `Le PV du marché ${suppression.numero_marche} et son document seront supprimés. Le matériel rattaché est conservé.`}
        libelleConfirmer="Supprimer"
        onConfirmer={supprimer}
      />
    </>
  );
}
