/**
 * Compte de l'utilisateur connecté : informations et mot de passe.
 */
import api from '../../lib/api';
import { ROLES } from '../../lib/constantes';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ErreurSaisie, useFormulaire } from '../../hooks/useFormulaire';
import { Bandeau, Button, Card, DescriptionList, Field, Input, PageHeader } from '../../components/ui';

const MOT_DE_PASSE_MIN = 8;
const VIDE = { actuel: '', nouveau: '', confirmation: '' };

export default function MonComptePage() {
  const { user } = useAuth();
  const toast = useToast();

  const { valeurs, champ, reinitialiser, soumettre, erreur, envoi } = useFormulaire(VIDE, async (v) => {
    if (v.nouveau.length < MOT_DE_PASSE_MIN) {
      throw new ErreurSaisie(`Le nouveau mot de passe doit contenir au moins ${MOT_DE_PASSE_MIN} caractères.`);
    }
    if (v.nouveau !== v.confirmation) throw new ErreurSaisie('La confirmation ne correspond pas au nouveau mot de passe.');
    await api.put('/auth/mot-de-passe', { actuel: v.actuel, nouveau: v.nouveau });
    toast.succes('Mot de passe modifié.');
    reinitialiser(VIDE);
  });

  if (!user) return null;

  return (
    <>
      <PageHeader titre="Mon compte" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card titre="Informations">
          <DescriptionList
            colonnes={1}
            elements={[
              { libelle: 'Nom', valeur: `${user.nom || ''} ${user.prenom || ''}`.trim() },
              { libelle: 'Identifiant', valeur: user.username },
              { libelle: 'Courriel', valeur: user.email },
              { libelle: 'Rôle', valeur: ROLES[user.role] ? `${ROLES[user.role].libelle} : ${ROLES[user.role].description}` : user.role },
              {
                libelle: 'Périmètre de données',
                valeur: user.role === 'admin' ? 'Tout le parc' : user.unite ? `${user.unite.nom} et ses sous-unités` : user.projet ? `Projet ${user.projet.nom}` : 'Tout le parc',
              },
            ]}
          />
        </Card>

        <Card titre="Changer de mot de passe">
          <form
            className="space-y-4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              soumettre();
            }}
          >
            {erreur && <Bandeau ton="danger">{erreur}</Bandeau>}
            <Field label="Mot de passe actuel" requis>
              {(id) => <Input id={id} type="password" autoComplete="current-password" value={valeurs.actuel} onChange={champ('actuel')} />}
            </Field>
            <Field label="Nouveau mot de passe" requis aide={`${MOT_DE_PASSE_MIN} caractères minimum. Évitez les mots de passe déjà utilisés ailleurs.`}>
              {(id) => <Input id={id} type="password" autoComplete="new-password" value={valeurs.nouveau} onChange={champ('nouveau')} />}
            </Field>
            <Field label="Confirmation" requis>
              {(id) => <Input id={id} type="password" autoComplete="new-password" value={valeurs.confirmation} onChange={champ('confirmation')} />}
            </Field>
            <div className="flex justify-end">
              <Button type="submit" variante="primaire" chargement={envoi}>
                Modifier le mot de passe
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
