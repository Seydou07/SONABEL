/**
 * Fiche d'un projet : informations, équipe, matériel affecté et PV.
 */
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRightLeft, Pencil, Trash2, Undo2, UserPlus } from 'lucide-react';
import api, { messageErreur } from '../../lib/api';
import { date, estDepassee, montant } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useReferentiels } from '../../context/ReferentielsContext';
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
  Erreur,
  IconButton,
  PageHeader,
  StatutProjet,
} from '../../components/ui';
import { LienAgent, LienMateriel } from '../commun/Position';
import { SortieDialog } from '../mouvements/SortieDialog';
import { useActionsMouvement } from '../mouvements/useActionsMouvement';
import { ProjetForm } from './ProjetForm';

export default function ProjetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { peut } = useAuth();
  const toast = useToast();
  const referentiels = useReferentiels();
  const { data: projet, chargement, erreur, introuvable, recharger } = useRessource(`/projets/${id}`);
  const [dialogue, setDialogue] = useState(null);
  const actions = useActionsMouvement(recharger);

  if (chargement && !projet) return <Chargement />;
  if (introuvable) return <Erreur message="Ce projet n'existe pas ou n'est pas dans votre périmètre." />;
  if (erreur) return <Erreur message={erreur} onReessayer={recharger} />;
  if (!projet) return null;

  const fermer = () => setDialogue(null);
  const apres = () => {
    setDialogue(null);
    recharger();
  };

  const supprimer = async () => {
    try {
      await api.delete(`/projets/${projet.id}`);
      referentiels.recharger();
      toast.succes('Projet supprimé.');
      navigate('/projets', { replace: true });
    } catch (error) {
      toast.erreur(messageErreur(error, 'La suppression a échoué.'));
      setDialogue(null);
    }
  };

  const avecProjet = (a) => ({ ...a, projet });

  const colonnesMateriel = [
    { cle: 'materiel', titre: 'Matériel', rendu: (a) => <LienMateriel materiel={a.materiel} /> },
    { cle: 'type', titre: 'Type', rendu: (a) => (a.materiel && a.materiel.type ? a.materiel.type.nom : '—') },
    { cle: 'agent', titre: 'Détenteur', rendu: (a) => <LienAgent agent={a.agent} /> },
    { cle: 'date', titre: 'Depuis le', className: 'whitespace-nowrap', rendu: (a) => date(a.date_affectation) },
    {
      cle: 'retour',
      titre: 'Retour prévu',
      className: 'whitespace-nowrap',
      rendu: (a) =>
        a.date_retour ? <span className={estDepassee(a.date_retour) ? 'font-medium text-danger-600' : undefined}>{date(a.date_retour)}</span> : '—',
    },
    {
      cle: 'actions',
      titre: '',
      droite: true,
      rendu: (a) =>
        peut('saisie') && (
          <CelluleActions>
            <IconButton icone={Undo2} libelle="Enregistrer le retour" ton="brand" onClick={() => actions.retour(avecProjet(a))} />
            <IconButton icone={ArrowRightLeft} libelle="Transférer" onClick={() => actions.transfert(avecProjet(a))} />
          </CelluleActions>
        ),
    },
  ];

  const colonnesMembres = [
    { cle: 'matricule', titre: 'Matricule', rendu: (a) => <span className="font-mono text-xs">{a.matricule}</span> },
    { cle: 'nom', titre: 'Nom et prénom(s)', rendu: (a) => <LienAgent agent={a} /> },
    { cle: 'fonction', titre: 'Fonction', rendu: (a) => (a.fonction ? a.fonction.nom : '—') },
    {
      cle: 'role',
      titre: '',
      droite: true,
      rendu: (a) => (projet.responsable && projet.responsable.id === a.id ? <Badge ton="info">Responsable</Badge> : null),
    },
  ];

  const clos = projet.statut === 'termine' || projet.statut === 'annule';

  return (
    <>
      <PageHeader
        chemin={[{ libelle: 'Projets', lien: '/projets' }, { libelle: projet.nom }]}
        titre={projet.nom}
        meta={<StatutProjet valeur={projet.statut} />}
        description={`Du ${date(projet.date_debut)} au ${date(projet.date_fin)}${projet.unite ? ` | ${projet.unite.nom}` : ''}`}
        actions={
          <>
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
            {peut('saisie') && projet.statut === 'en_cours' && (
              <Button variante="primaire" icone={UserPlus} onClick={() => setDialogue('sortie')}>
                Affecter du matériel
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
                { libelle: 'Unité porteuse', valeur: projet.unite && projet.unite.nom },
                { libelle: 'Responsable', valeur: projet.responsable && <LienAgent agent={projet.responsable} /> },
                { libelle: 'Période', valeur: `${date(projet.date_debut)} au ${date(projet.date_fin)}` },
                { libelle: 'Budget', valeur: projet.budget && montant(projet.budget) },
                { libelle: 'Objet', valeur: projet.description, large: true },
              ]}
            />
          </Card>
          <Card titre="Synthèse">
            <dl className="space-y-3 text-sm">
              {[
                ['Membres de l’équipe', projet.membres.length],
                ['Matériels affectés', projet.affectations.length],
                ['Matériels acquis par le projet', projet.nb_materiels_acquis],
                ['PV de réception', projet.pvs.length],
              ].map(([libelle, valeur]) => (
                <div key={libelle} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                  <dt className="text-slate-500">{libelle}</dt>
                  <dd className="font-semibold tabular-nums text-slate-900">{valeur}</dd>
                </div>
              ))}
            </dl>
            {projet.nb_materiels_acquis > 0 && (
              <Link to={`/materiels?projet_id=${projet.id}`} className="mt-4 inline-block text-sm text-brand-700 hover:underline">
                Voir le matériel du projet dans l'inventaire
              </Link>
            )}
          </Card>
        </div>

        {clos && projet.affectations.length > 0 && (
          <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Ce projet est clôturé mais {projet.affectations.length} matériel(s) lui sont encore affectés. Enregistrez leur
            retour ou transférez-les.
          </div>
        )}

        <Card titre="Matériel affecté au projet" flush>
          <DataTable
            colonnes={colonnesMateriel}
            lignes={projet.affectations}
            onLigne={(a) => actions.ouvrirDetail(a.id)}
            messageVide="Aucun matériel n'est actuellement affecté à ce projet."
            sansCadre
          />
        </Card>

        <div className="grid gap-5 lg:grid-cols-2">
          <Card titre="Équipe" flush>
            <DataTable colonnes={colonnesMembres} lignes={projet.membres} onLigne={(a) => navigate(`/agents/${a.id}`)} messageVide="Aucun membre." sansCadre />
          </Card>
          <Card titre="PV de réception" flush>
            {projet.pvs.length === 0 ? (
              <p className="px-5 py-6 text-sm text-slate-500">Aucun PV de réception rattaché.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {projet.pvs.map((pv) => (
                  <li key={pv.id} className="px-5 py-3 text-sm">
                    <p className="font-medium text-slate-800">Marché {pv.numero_marche}</p>
                    <p className="text-xs text-slate-500">
                      Reçu le {date(pv.date_reception)} | {pv.objet}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <ProjetForm ouvert={dialogue === 'modification'} onFermer={fermer} projet={projet} onEnregistre={apres} />
      <SortieDialog ouvert={dialogue === 'sortie'} onFermer={fermer} projetId={projet.id} onEnregistre={apres} />
      <ConfirmDialog
        ouvert={dialogue === 'suppression'}
        onFermer={fermer}
        danger
        titre="Supprimer le projet"
        message="Cette opération est réservée aux projets créés par erreur. Un projet ayant du matériel, des mouvements ou des PV doit être clôturé."
        libelleConfirmer="Supprimer"
        onConfirmer={supprimer}
      />
      {actions.dialogues}
    </>
  );
}

