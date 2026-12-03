/**
 * Fiche d'un agent : informations, matériel détenu, historique et fiche
 * de détention imprimable (à faire signer lors des remises).
 */
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRightLeft, Pencil, Printer, Trash2, Undo2, UserPlus } from 'lucide-react';
import logo from '../../assets/logo-sonabel.png';
import api, { messageErreur } from '../../lib/api';
import { date, dateHeure, estDepassee, nomAgent } from '../../lib/format';
import { STATUTS_PROJET } from '../../lib/constantes';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useRessource } from '../../hooks/useRessource';
import {
  Badge,
  Button,
  Card,
  CelluleActions,
  Chargement,
  ConfirmDialog,
  DataTable,
  DescriptionList,
  EtatPhysique,
  Erreur,
  IconButton,
  PageHeader,
  StatutAffectation,
} from '../../components/ui';
import { LienMateriel } from '../commun/Position';
import { SortieDialog } from '../mouvements/SortieDialog';
import { useActionsMouvement } from '../mouvements/useActionsMouvement';
import { AgentForm } from './AgentForm';

/** Fiche de détention, visible uniquement à l'impression. */
function FicheDetention({ agent }) {
  return (
    <div className="hidden text-[11pt] text-black print:block">
      <div className="flex items-center justify-between border-b-2 border-black pb-3">
        <img src={logo} alt="SONABEL" className="h-16 w-auto" />
        <div className="text-right">
          <p className="text-lg font-bold uppercase">Fiche de détention de matériel</p>
          <p className="text-sm">Éditée le {dateHeure(new Date())}</p>
        </div>
      </div>

      <table className="mt-5 w-full text-sm">
        <tbody>
          <tr>
            <td className="w-40 py-1 font-semibold">Agent</td>
            <td>{nomAgent(agent)}</td>
            <td className="w-32 font-semibold">Matricule</td>
            <td>{agent.matricule}</td>
          </tr>
          <tr>
            <td className="py-1 font-semibold">Fonction</td>
            <td>{agent.fonction ? agent.fonction.nom : ''}</td>
            <td className="font-semibold">Unité</td>
            <td>{agent.unite ? agent.unite.nom : ''}</td>
          </tr>
        </tbody>
      </table>

      <table className="mt-5 w-full border-collapse text-sm">
        <thead>
          <tr>
            {['N° inventaire', 'Désignation', 'N° de série', 'Remis le', 'État', 'Projet'].map((t) => (
              <th key={t} className="border border-black px-2 py-1.5 text-left">
                {t}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {agent.materiels_detenus.length === 0 && (
            <tr>
              <td colSpan={6} className="border border-black px-2 py-3 text-center">
                Aucun matériel détenu à ce jour.
              </td>
            </tr>
          )}
          {agent.materiels_detenus.map((a) => (
            <tr key={a.id}>
              <td className="border border-black px-2 py-1.5 font-mono">{a.materiel && a.materiel.code_inventaire}</td>
              <td className="border border-black px-2 py-1.5">{a.materiel && a.materiel.libelle}</td>
              <td className="border border-black px-2 py-1.5 font-mono">{a.materiel && a.materiel.numero_serie}</td>
              <td className="border border-black px-2 py-1.5">{date(a.date_affectation)}</td>
              <td className="border border-black px-2 py-1.5">{a.etatSortie ? a.etatSortie.libelle : ''}</td>
              <td className="border border-black px-2 py-1.5">{a.projet ? a.projet.nom : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-5 text-sm">
        L'agent soussigné reconnaît détenir le matériel ci-dessus, s'engage à en faire un usage strictement
        professionnel, à le conserver en bon état et à le restituer à première demande ou à la fin de son affectation.
      </p>

      <div className="mt-10 grid grid-cols-2 gap-10 text-sm">
        <div>
          <p className="font-semibold">Signature de l'agent</p>
          <div className="mt-2 h-20 border border-black" />
        </div>
        <div>
          <p className="font-semibold">Visa du gestionnaire du parc</p>
          <div className="mt-2 h-20 border border-black" />
        </div>
      </div>
    </div>
  );
}

export default function AgentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { peut } = useAuth();
  const toast = useToast();
  const { data: agent, chargement, erreur, introuvable, recharger } = useRessource(`/agents/${id}`);
  const [dialogue, setDialogue] = useState(null);
  const actions = useActionsMouvement(recharger);

  if (chargement && !agent) return <Chargement />;
  if (introuvable) return <Erreur message="Cet agent n'existe pas ou n'est pas dans votre périmètre." />;
  if (erreur) return <Erreur message={erreur} onReessayer={recharger} />;
  if (!agent) return null;

  const fermer = () => setDialogue(null);
  const apres = () => {
    setDialogue(null);
    recharger();
  };

  const supprimer = async () => {
    try {
      await api.delete(`/agents/${agent.id}`);
      toast.succes('Agent supprimé.');
      navigate('/agents', { replace: true });
    } catch (error) {
      toast.erreur(messageErreur(error, 'La suppression a échoué.'));
      setDialogue(null);
    }
  };

  const avecMateriel = (a) => ({ ...a, agent });

  const colonnesDetenus = [
    { cle: 'materiel', titre: 'Matériel', rendu: (a) => <LienMateriel materiel={a.materiel} /> },
    { cle: 'type', titre: 'Type', rendu: (a) => (a.materiel && a.materiel.type ? a.materiel.type.nom : '—') },
    { cle: 'serie', titre: 'N° de série', rendu: (a) => <span className="font-mono text-xs">{a.materiel && a.materiel.numero_serie}</span> },
    { cle: 'date', titre: 'Remis le', className: 'whitespace-nowrap', rendu: (a) => date(a.date_affectation) },
    {
      cle: 'retour',
      titre: 'Retour prévu',
      className: 'whitespace-nowrap',
      rendu: (a) =>
        a.date_retour ? (
          <span className={estDepassee(a.date_retour) ? 'font-medium text-danger-600' : undefined}>{date(a.date_retour)}</span>
        ) : (
          '—'
        ),
    },
    { cle: 'projet', titre: 'Projet', rendu: (a) => (a.projet ? a.projet.nom : '—') },
    {
      cle: 'actions',
      titre: '',
      droite: true,
      rendu: (a) =>
        peut('saisie') && (
          <CelluleActions>
            <IconButton icone={Undo2} libelle="Enregistrer le retour" ton="brand" onClick={() => actions.retour(avecMateriel(a))} />
            <IconButton icone={ArrowRightLeft} libelle="Transférer" onClick={() => actions.transfert(avecMateriel(a))} />
          </CelluleActions>
        ),
    },
  ];

  const colonnesHistorique = [
    { cle: 'materiel', titre: 'Matériel', rendu: (a) => <LienMateriel materiel={a.materiel} /> },
    {
      cle: 'periode',
      titre: 'Période',
      className: 'whitespace-nowrap',
      rendu: (a) => `${date(a.date_affectation)} au ${date(a.date_retour_effective)}`,
    },
    { cle: 'etat', titre: 'État à la sortie', rendu: (a) => <EtatPhysique etat={a.etatSortie} /> },
    { cle: 'projet', titre: 'Projet', rendu: (a) => (a.projet ? a.projet.nom : '—') },
    { cle: 'statut', titre: 'Statut', rendu: (a) => <StatutAffectation valeur={a.statut} /> },
  ];

  return (
    <>
      <FicheDetention agent={agent} />

      <div className="print:hidden">
        <PageHeader
          chemin={[{ libelle: 'Agents', lien: '/agents' }, { libelle: agent.matricule }]}
          titre={nomAgent(agent)}
          meta={agent.actif ? <Badge ton="succes" pastille>Actif</Badge> : <Badge pastille>Inactif</Badge>}
          description={[agent.fonction && agent.fonction.nom, agent.unite && agent.unite.nom].filter(Boolean).join(' | ')}
          actions={
            <>
              <Button icone={Printer} onClick={() => window.print()}>
                Fiche de détention
              </Button>
              {peut('administration') && (
                <Button variante="danger-discret" icone={Trash2} onClick={() => setDialogue('suppression')}>
                  Supprimer
                </Button>
              )}
              {peut('modification') && (
                <Button icone={Pencil} onClick={() => setDialogue('modification')}>
                  Modifier
                </Button>
              )}
              {peut('saisie') && agent.actif && (
                <Button variante="primaire" icone={UserPlus} onClick={() => setDialogue('sortie')}>
                  Remettre du matériel
                </Button>
              )}
            </>
          }
        />

        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-3">
            <Card titre="Informations" className="lg:col-span-2">
              <DescriptionList
                elements={[
                  { libelle: 'Matricule', valeur: <span className="font-mono">{agent.matricule}</span> },
                  { libelle: 'Fonction', valeur: agent.fonction && agent.fonction.nom },
                  { libelle: 'Unité', valeur: agent.unite && agent.unite.nom },
                  { libelle: 'Date de naissance', valeur: agent.date_naissance && date(agent.date_naissance) },
                  { libelle: 'Téléphone', valeur: agent.telephone },
                  { libelle: 'Courriel', valeur: agent.email },
                ]}
              />
            </Card>
            <Card titre="Projets">
              {agent.projets.length === 0 && !agent.projetPrincipal ? (
                <p className="text-sm text-slate-500">Aucun projet.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {agent.projetPrincipal && (
                    <li className="flex items-center justify-between gap-2">
                      <Link to={`/projets/${agent.projetPrincipal.id}`} className="truncate text-brand-700 hover:underline">
                        {agent.projetPrincipal.nom}
                      </Link>
                      <Badge ton="info">Principal</Badge>
                    </li>
                  )}
                  {agent.projets
                    .filter((p) => !agent.projetPrincipal || p.id !== agent.projetPrincipal.id)
                    .map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-2">
                        <Link to={`/projets/${p.id}`} className="truncate text-brand-700 hover:underline">
                          {p.nom}
                        </Link>
                        <span className="text-xs text-slate-500">{STATUTS_PROJET[p.statut] ? STATUTS_PROJET[p.statut].libelle : ''}</span>
                      </li>
                    ))}
                </ul>
              )}
            </Card>
          </div>

          <Card titre="Matériel détenu" description={`${agent.materiels_detenus.length} matériel(s) actuellement sous la responsabilité de l'agent`} flush>
            <DataTable
              colonnes={colonnesDetenus}
              lignes={agent.materiels_detenus}
              onLigne={(a) => actions.ouvrirDetail(a.id)}
              messageVide="Aucun matériel détenu."
              sansCadre
            />
          </Card>

          <Card titre="Historique" description="Matériels détenus par le passé" flush>
            <DataTable
              colonnes={colonnesHistorique}
              lignes={agent.historique}
              onLigne={(a) => actions.ouvrirDetail(a.id)}
              messageVide="Aucun historique."
              sansCadre
            />
          </Card>
        </div>
      </div>

      <AgentForm ouvert={dialogue === 'modification'} onFermer={fermer} agent={agent} onEnregistre={apres} />
      <SortieDialog ouvert={dialogue === 'sortie'} onFermer={fermer} agent={agent} onEnregistre={apres} />
      <ConfirmDialog
        ouvert={dialogue === 'suppression'}
        onFermer={fermer}
        danger
        titre="Supprimer l'agent"
        message="Cette opération est réservée aux fiches créées par erreur. Un agent ayant déjà détenu du matériel doit être désactivé."
        libelleConfirmer="Supprimer"
        onConfirmer={supprimer}
      />
      {actions.dialogues}
    </>
  );
}
