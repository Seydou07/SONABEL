/**
 * Fiche d'une affectation (consultation, documents joints, actions).
 */
import { FileText, Download, Eye } from 'lucide-react';
import { ouvrirDocument, telecharger, messageErreur } from '../../lib/api';
import { date, nomAgent, taille } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useRessource } from '../../hooks/useRessource';
import {
  Button,
  Chargement,
  DescriptionList,
  EtatPhysique,
  Erreur,
  IconButton,
  Modal,
  StatutAffectation,
} from '../../components/ui';
import { LienAgent, LienMateriel } from '../commun/Position';

/**
 * @param {object} props
 * @param {number|null} props.affectationId
 * @param {(action: 'retour'|'transfert'|'annulation', affectation) => void} [props.onAction]
 */
export function AffectationDetail({ affectationId, onFermer, onAction }) {
  const { peut } = useAuth();
  const toast = useToast();
  const { data: a, chargement, erreur, recharger } = useRessource(affectationId ? `/affectations/${affectationId}` : null);
  const enCours = a && a.statut === 'en_cours';

  const consulter = (document) =>
    ouvrirDocument(`/affectations/${a.id}/documents/${document.id}`).catch((error) => toast.erreur(messageErreur(error)));
  const enregistrer = (document) =>
    telecharger(`/affectations/${a.id}/documents/${document.id}`, {}, document.nom_fichier).catch((error) =>
      toast.erreur(messageErreur(error))
    );

  return (
    <Modal
      ouvert={Boolean(affectationId)}
      onFermer={onFermer}
      taille="lg"
      titre={`Affectation n°${affectationId || ''}`}
      sousTitre={a && a.materiel ? `${a.materiel.code_inventaire || ''} - ${a.materiel.libelle}` : undefined}
      pied={
        <>
          {enCours && onAction && peut('modification') && (
            <Button variante="danger-discret" onClick={() => onAction('annulation', a)} className="sm:mr-auto">
              Annuler l'affectation
            </Button>
          )}
          <Button onClick={onFermer}>Fermer</Button>
          {enCours && onAction && peut('saisie') && (
            <>
              <Button onClick={() => onAction('transfert', a)}>Transférer</Button>
              <Button variante="primaire" onClick={() => onAction('retour', a)}>
                Enregistrer le retour
              </Button>
            </>
          )}
        </>
      }
    >
      {chargement && <Chargement />}
      {erreur && <Erreur message={erreur} onReessayer={recharger} />}
      {a && (
        <div className="space-y-6">
          <DescriptionList
            elements={[
              { libelle: 'Statut', valeur: <StatutAffectation valeur={a.statut} /> },
              { libelle: 'Matériel', valeur: <LienMateriel materiel={a.materiel} /> },
              { libelle: 'Agent bénéficiaire', valeur: a.agent ? <LienAgent agent={a.agent} /> : null },
              { libelle: 'Matricule', valeur: a.agent && a.agent.matricule },
              { libelle: 'Service', valeur: a.unite && a.unite.nom },
              { libelle: 'Projet', valeur: a.projet && a.projet.nom },
              { libelle: "Lieu d'affectation", valeur: a.localisation && a.localisation.nom },
              { libelle: 'Enregistrée par', valeur: a.created_by },
            ]}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-md border border-slate-200 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Sortie</p>
              <DescriptionList
                colonnes={1}
                elements={[
                  { libelle: 'Date de sortie', valeur: date(a.date_affectation) },
                  { libelle: 'Retour prévu', valeur: a.date_retour ? date(a.date_retour) : 'Sans échéance' },
                  { libelle: 'État à la sortie', valeur: <EtatPhysique etat={a.etatSortie} /> },
                  { libelle: 'Commentaire', valeur: a.commentaire },
                ]}
              />
            </div>
            <div className="rounded-md border border-slate-200 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Retour</p>
              {a.statut === 'en_cours' ? (
                <p className="text-sm text-slate-500">Matériel toujours en possession du bénéficiaire.</p>
              ) : (
                <DescriptionList
                  colonnes={1}
                  elements={[
                    { libelle: 'Date de retour', valeur: date(a.date_retour_effective) },
                    { libelle: 'État au retour', valeur: <EtatPhysique etat={a.etatRetour} /> },
                    { libelle: 'Destination', valeur: a.destination_retour },
                    { libelle: 'Observations', valeur: a.commentaire_retour },
                  ]}
                />
              )}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">PV de remise</p>
            {a.documents && a.documents.length > 0 ? (
              <ul className="divide-y divide-slate-100 rounded-md border border-slate-200">
                {a.documents.map((document) => (
                  <li key={document.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                    <FileText className="h-4 w-4 text-slate-400" />
                    <span className="flex-1 truncate text-slate-700">PV de remise ({taille(document.taille_fichier)})</span>
                    <IconButton icone={Eye} libelle="Consulter" onClick={() => consulter(document)} />
                    <IconButton icone={Download} libelle="Télécharger" onClick={() => enregistrer(document)} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">Aucun document joint.</p>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

/** Désignation courte du bénéficiaire d'une affectation. */
export const beneficiaire = (a) =>
  a.agent ? nomAgent(a.agent) : (a.unite && (a.unite.sigle || a.unite.nom)) || (a.projet && a.projet.nom) || '—';
