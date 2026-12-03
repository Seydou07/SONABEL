/**
 * Fiche d'un matériel : position actuelle, caractéristiques, historique
 * des affectations et journal des opérations.
 */
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRightLeft, Pencil, Printer, RefreshCcw, Trash2, Undo2, UserPlus, MapPin } from 'lucide-react';
import api, { messageErreur } from '../../lib/api';
import { date, estDepassee, montant, sigleUnite } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useRessource } from '../../hooks/useRessource';
import {
  Badge,
  Button,
  Card,
  Chargement,
  ConfirmDialog,
  DataTable,
  DescriptionList,
  EtatPhysique,
  Erreur,
  PageHeader,
  StatutAffectation,
  StatutMateriel,
  Tabs,
} from '../../components/ui';
import { LienAgent } from '../commun/Position';
import { FriseJournal } from '../commun/JournalDetails';
import { SortieDialog } from '../mouvements/SortieDialog';
import { useActionsMouvement } from '../mouvements/useActionsMouvement';
import { beneficiaire } from '../mouvements/AffectationDetail';
import { MaterielForm } from './MaterielForm';
import { StatutDialog } from './StatutDialog';

/** Bloc « où se trouve le matériel ». */
function PositionActuelle({ materiel }) {
  const a = materiel.affectationEnCours;

  if (!a) {
    const messages = {
      en_stock: 'Disponible en stock',
      en_reparation: 'En réparation',
      reforme: 'Réformé, retiré du parc actif',
    };
    return (
      <div className="flex items-start gap-3">
        <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
        <div>
          <p className="font-medium text-slate-900">{messages[materiel.statut] || 'Non affecté'}</p>
          <p className="text-sm text-slate-500">
            Emplacement : {materiel.localisation ? materiel.localisation.nom : 'non renseigné'}
          </p>
        </div>
      </div>
    );
  }

  const enRetard = estDepassee(a.date_retour);
  return (
    <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <p className="text-xs font-medium text-slate-500">Détenteur</p>
        <p className="mt-0.5 font-medium text-slate-900">{a.agent ? <LienAgent agent={a.agent} /> : '—'}</p>
        {a.agent && <p className="text-xs text-slate-500">{a.agent.matricule}</p>}
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500">Service</p>
        <p className="mt-0.5 text-slate-800">{a.unite ? a.unite.nom : '—'}</p>
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500">Projet</p>
        <p className="mt-0.5 text-slate-800">
          {a.projet ? (
            <Link to={`/projets/${a.projet.id}`} className="text-brand-700 hover:underline">
              {a.projet.nom}
            </Link>
          ) : (
            'Hors projet'
          )}
        </p>
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500">Lieu / période</p>
        <p className="mt-0.5 text-slate-800">{a.localisation ? a.localisation.nom : '—'}</p>
        <p className="text-xs text-slate-500">
          Depuis le {date(a.date_affectation)}
          {a.date_retour && (
            <span className={enRetard ? 'font-medium text-danger-600' : undefined}>
              {' '}| retour prévu le {date(a.date_retour)}
              {enRetard && ' (dépassé)'}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}

export default function MaterielDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { peut } = useAuth();
  const toast = useToast();
  const { data: materiel, chargement, erreur, introuvable, recharger } = useRessource(`/materiels/${id}`);

  const [onglet, setOnglet] = useState('affectations');
  const [dialogue, setDialogue] = useState(null);
  const actions = useActionsMouvement(recharger);

  // Liste stable pour la fenêtre de sortie (évite une réinitialisation inutile).
  const selection = useMemo(() => (materiel ? [materiel] : []), [materiel]);

  if (chargement && !materiel) return <Chargement />;
  if (introuvable) return <Erreur message="Ce matériel n'existe pas ou n'est pas dans votre périmètre." />;
  if (erreur) return <Erreur message={erreur} onReessayer={recharger} />;
  if (!materiel) return null;

  const enCours = materiel.affectationEnCours;
  const fermer = () => setDialogue(null);
  const apresEnregistrement = () => {
    setDialogue(null);
    recharger();
  };

  const supprimer = async () => {
    try {
      await api.delete(`/materiels/${materiel.id}`);
      toast.succes('Fiche matériel supprimée.');
      navigate('/materiels', { replace: true });
    } catch (error) {
      toast.erreur(messageErreur(error, 'La suppression a échoué.'));
      setDialogue(null);
    }
  };

  const colonnesAffectations = [
    {
      cle: 'periode',
      titre: 'Période',
      className: 'whitespace-nowrap',
      rendu: (a) => (
        <span>
          {date(a.date_affectation)}
          <span className="text-slate-400"> au </span>
          {a.statut === 'en_cours' ? <span className="text-slate-500">en cours</span> : date(a.date_retour_effective)}
        </span>
      ),
    },
    {
      cle: 'beneficiaire',
      titre: 'Bénéficiaire',
      rendu: (a) => (
        <div className="leading-tight">
          <p className="font-medium text-slate-800">{beneficiaire(a)}</p>
          <p className="text-xs text-slate-500">{[a.agent && a.unite && sigleUnite(a.unite), a.localisation && a.localisation.nom].filter(Boolean).join(' | ')}</p>
        </div>
      ),
    },
    { cle: 'projet', titre: 'Projet', rendu: (a) => (a.projet ? a.projet.nom : '—') },
    {
      cle: 'etat',
      titre: 'État sortie / retour',
      rendu: (a) => (
        <div className="space-y-0.5">
          <EtatPhysique etat={a.etatSortie} />
          {a.etatRetour && <EtatPhysique etat={a.etatRetour} />}
        </div>
      ),
    },
    { cle: 'statut', titre: 'Statut', rendu: (a) => <StatutAffectation valeur={a.statut} /> },
    {
      cle: 'documents',
      titre: 'PV',
      rendu: (a) => (a.documents && a.documents.length > 0 ? <Badge>Joint</Badge> : <span className="text-slate-400">—</span>),
    },
  ];

  return (
    <>
      <PageHeader
        chemin={[{ libelle: 'Inventaire', lien: '/materiels' }, { libelle: materiel.code_inventaire }]}
        titre={materiel.libelle}
        meta={
          <>
            <StatutMateriel valeur={materiel.statut} />
            <span className="font-mono text-sm text-slate-500">{materiel.code_inventaire}</span>
          </>
        }
        actions={
          <div className="no-print flex flex-wrap gap-2">
            <Button icone={Printer} onClick={() => window.print()}>
              Imprimer
            </Button>
            {peut('administration') && !enCours && (
              <Button variante="danger-discret" icone={Trash2} onClick={() => setDialogue('suppression')}>
                Supprimer
              </Button>
            )}
            {peut('modification') && (
              <Button icone={Pencil} onClick={() => setDialogue('modification')}>
                Modifier
              </Button>
            )}
            {peut('modification') && !enCours && (
              <Button icone={RefreshCcw} onClick={() => setDialogue('statut')}>
                Changer le statut
              </Button>
            )}
            {peut('saisie') && enCours && (
              <>
                <Button icone={ArrowRightLeft} onClick={() => actions.transfert({ ...enCours, materiel })}>
                  Transférer
                </Button>
                <Button variante="primaire" icone={Undo2} onClick={() => actions.retour({ ...enCours, materiel })}>
                  Enregistrer le retour
                </Button>
              </>
            )}
            {peut('saisie') && materiel.statut === 'en_stock' && (
              <Button variante="primaire" icone={UserPlus} onClick={() => setDialogue('sortie')}>
                Affecter
              </Button>
            )}
          </div>
        }
      />

      <div className="space-y-5">
        <Card titre="Position actuelle" className="border-l-4 border-l-brand-500">
          <PositionActuelle materiel={materiel} />
        </Card>

        <div className="grid gap-5 lg:grid-cols-2">
          <Card titre="Identification">
            <DescriptionList
              elements={[
                { libelle: "N° d'inventaire", valeur: <span className="font-mono">{materiel.code_inventaire}</span> },
                { libelle: 'N° de série', valeur: <span className="font-mono">{materiel.numero_serie}</span> },
                { libelle: 'Type', valeur: materiel.type && materiel.type.nom },
                { libelle: 'Marque', valeur: materiel.marque && materiel.marque.nom },
                { libelle: 'Modèle', valeur: materiel.modele },
                { libelle: 'État physique', valeur: <EtatPhysique etat={materiel.etat} /> },
                { libelle: 'Observations', valeur: materiel.description, large: true },
              ]}
            />
          </Card>
          <Card titre="Acquisition et rattachement">
            <DescriptionList
              elements={[
                { libelle: 'Unité propriétaire', valeur: materiel.unite && materiel.unite.nom },
                { libelle: 'Lieu de stockage', valeur: materiel.localisation && materiel.localisation.nom },
                {
                  libelle: "Projet d'acquisition",
                  valeur: materiel.projet && (
                    <Link to={`/projets/${materiel.projet.id}`} className="text-brand-700 hover:underline">
                      {materiel.projet.nom}
                    </Link>
                  ),
                },
                {
                  libelle: 'PV de réception',
                  valeur: materiel.pv && `Marché ${materiel.pv.numero_marche} du ${date(materiel.pv.date_reception)}`,
                },
                { libelle: "Date d'acquisition", valeur: materiel.date_acquisition && date(materiel.date_acquisition) },
                { libelle: 'Valeur', valeur: materiel.valeur && montant(materiel.valeur) },
                { libelle: 'Fournisseur', valeur: materiel.fournisseur },
                {
                  libelle: 'Fin de garantie',
                  valeur: materiel.date_fin_garantie && (
                    <span className={estDepassee(materiel.date_fin_garantie) ? 'text-slate-500' : undefined}>
                      {date(materiel.date_fin_garantie)}
                      {estDepassee(materiel.date_fin_garantie) && ' (expirée)'}
                    </span>
                  ),
                },
              ]}
            />
          </Card>
        </div>

        <div className="no-print">
          <Tabs
            className="mb-4"
            valeur={onglet}
            onChange={setOnglet}
            onglets={[
              { valeur: 'affectations', libelle: 'Historique des affectations', compteur: materiel.affectations.length },
              { valeur: 'journal', libelle: 'Journal des opérations', compteur: materiel.journal.length },
            ]}
          />
          {onglet === 'affectations' ? (
            <DataTable
              colonnes={colonnesAffectations}
              lignes={materiel.affectations}
              onLigne={(a) => actions.ouvrirDetail(a.id)}
              messageVide="Ce matériel n'a jamais été affecté."
            />
          ) : (
            <Card>
              <FriseJournal entrees={materiel.journal} />
            </Card>
          )}
        </div>
      </div>

      <MaterielForm
        ouvert={dialogue === 'modification'}
        onFermer={fermer}
        materiel={materiel}
        onEnregistre={apresEnregistrement}
      />
      <StatutDialog ouvert={dialogue === 'statut'} onFermer={fermer} materiel={materiel} onEnregistre={apresEnregistrement} />
      <SortieDialog ouvert={dialogue === 'sortie'} onFermer={fermer} materiels={selection} onEnregistre={apresEnregistrement} />
      <ConfirmDialog
        ouvert={dialogue === 'suppression'}
        onFermer={fermer}
        danger
        titre="Supprimer la fiche"
        message={
          <>
            La fiche <strong>{materiel.code_inventaire}</strong> sera définitivement supprimée. Cette opération est
            réservée aux fiches créées par erreur ; pour un matériel hors d'usage, utilisez la réforme.
          </>
        }
        libelleConfirmer="Supprimer"
        onConfirmer={supprimer}
      />
      {actions.dialogues}
    </>
  );
}

