/**
 * Comptes utilisateurs et droits d'accès (administrateurs).
 */
import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api, { messageErreur } from '../../lib/api';
import { ROLES } from '../../lib/constantes';
import { dateHeure, sigleUnite } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useReferentiels, optionsUnites } from '../../context/ReferentielsContext';
import { useRessource } from '../../hooks/useRessource';
import { useALOuverture, useFormulaire } from '../../hooks/useFormulaire';
import {
  Badge,
  Bandeau,
  Button,
  CelluleActions,
  Checkbox,
  ConfirmDialog,
  DataTable,
  Erreur,
  Field,
  FormGrid,
  FormSection,
  IconButton,
  Input,
  Modal,
  PageHeader,
  SearchInput,
  Select,
} from '../../components/ui';
import { optionsProjets } from '../commun/options';

const MOT_DE_PASSE_MIN = 8;

function valeursInitiales(u) {
  const user = u || {};
  return {
    username: user.username || '',
    email: user.email || '',
    nom: user.nom || '',
    prenom: user.prenom || '',
    role: user.role || 'user',
    unite_id: user.unite_id ? String(user.unite_id) : '',
    projet_id: user.projet_id ? String(user.projet_id) : '',
    actif: user.actif !== undefined ? user.actif : true,
    password: '',
  };
}

function FormulaireUtilisateur({ ouvert, onFermer, utilisateur, onEnregistre }) {
  const referentiels = useReferentiels();
  const toast = useToast();
  const modification = Boolean(utilisateur);

  const { valeurs, champ, reinitialiser, soumettre, erreur, envoi, enErreur } = useFormulaire(valeursInitiales(utilisateur), async (v) => {
    const charge = { ...v };
    if (modification && !charge.password) delete charge.password;
    if (modification) await api.put(`/utilisateurs/${utilisateur.id}`, charge);
    else await api.post('/utilisateurs', charge);
    toast.succes(modification ? 'Compte mis à jour.' : 'Compte créé.');
    onEnregistre();
  });

  useALOuverture(ouvert, () => reinitialiser(valeursInitiales(utilisateur)));

  return (
    <Modal
      ouvert={ouvert}
      onFermer={onFermer}
      taille="lg"
      titre={modification ? 'Modifier le compte' : 'Nouveau compte utilisateur'}
      sousTitre={modification ? utilisateur.username : undefined}
      onSubmit={soumettre}
      pied={
        <>
          <Button onClick={onFermer} disabled={envoi}>
            Annuler
          </Button>
          <Button type="submit" variante="primaire" chargement={envoi}>
            Enregistrer
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {erreur && <Bandeau ton="danger">{erreur}</Bandeau>}

        <FormSection titre="Identité">
          <FormGrid>
            <Field label="Nom" requis>
              {(id) => <Input id={id} value={valeurs.nom} onChange={champ('nom')} maxLength={100} />}
            </Field>
            <Field label="Prénom(s)">
              {(id) => <Input id={id} value={valeurs.prenom} onChange={champ('prenom')} maxLength={100} />}
            </Field>
            <Field label="Courriel" requis className="sm:col-span-2">
              {(id) => <Input id={id} type="email" value={valeurs.email} onChange={champ('email')} maxLength={100} />}
            </Field>
          </FormGrid>
        </FormSection>

        <FormSection titre="Connexion">
          <FormGrid>
            <Field label="Identifiant" requis erreur={enErreur('username') ? 'Identifiant déjà utilisé.' : undefined}>
              {(id) => <Input id={id} value={valeurs.username} onChange={champ('username')} autoComplete="off" maxLength={50} />}
            </Field>
            <Field
              label={modification ? 'Nouveau mot de passe' : 'Mot de passe'}
              requis={!modification}
              aide={modification ? 'Laisser vide pour conserver le mot de passe actuel.' : `${MOT_DE_PASSE_MIN} caractères minimum.`}
            >
              {(id) => <Input id={id} type="password" value={valeurs.password} onChange={champ('password')} autoComplete="new-password" />}
            </Field>
          </FormGrid>
        </FormSection>

        <FormSection titre="Droits et périmètre">
          <Field label="Rôle">
            {(id) => (
              <Select
                id={id}
                value={valeurs.role}
                onChange={champ('role')}
                options={Object.entries(ROLES).map(([value, r]) => ({ value, label: `${r.libelle} : ${r.description}` }))}
              />
            )}
          </Field>
          {valeurs.role !== 'admin' && (
            <FormGrid>
              <Field label="Unité de rattachement" aide="L'utilisateur voit cette unité et ses sous-unités. Vide : tout le parc.">
                {(id) => <Select id={id} value={valeurs.unite_id} onChange={champ('unite_id')} vide="Aucune (tout le parc)" options={optionsUnites(referentiels.unites)} />}
              </Field>
              <Field label="Projet de rattachement" aide="Utilisé uniquement si aucune unité n'est choisie.">
                {(id) => <Select id={id} value={valeurs.projet_id} onChange={champ('projet_id')} vide="Aucun" options={optionsProjets(referentiels.projets)} />}
              </Field>
            </FormGrid>
          )}
          <Checkbox label="Compte actif" description="Un compte désactivé ne peut plus se connecter." checked={valeurs.actif} onChange={champ('actif')} />
        </FormSection>
      </div>
    </Modal>
  );
}

export default function UtilisateursPage() {
  const { user } = useAuth();
  const toast = useToast();
  const { data, chargement, erreur, recharger } = useRessource('/utilisateurs');
  const [recherche, setRecherche] = useState('');
  const [edition, setEdition] = useState({ ouvert: false, utilisateur: null });
  const [suppression, setSuppression] = useState(null);

  const lignes = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    if (!data) return [];
    return terme ? data.filter((u) => `${u.username} ${u.nom} ${u.prenom || ''} ${u.email}`.toLowerCase().includes(terme)) : data;
  }, [data, recherche]);

  const supprimer = async () => {
    try {
      await api.delete(`/utilisateurs/${suppression.id}`);
      toast.succes('Compte supprimé.');
      recharger();
    } catch (error) {
      toast.erreur(messageErreur(error, 'La suppression a échoué.'));
    } finally {
      setSuppression(null);
    }
  };

  const colonnes = [
    {
      cle: 'nom',
      titre: 'Utilisateur',
      rendu: (u) => (
        <div className="leading-tight">
          <p className="font-medium text-slate-900">
            {u.nom} {u.prenom}
          </p>
          <p className="text-xs text-slate-500">{u.email}</p>
        </div>
      ),
    },
    { cle: 'username', titre: 'Identifiant', rendu: (u) => <span className="font-mono text-xs">{u.username}</span> },
    { cle: 'role', titre: 'Rôle', rendu: (u) => <Badge ton={u.role === 'admin' ? 'danger' : u.role === 'manager' ? 'info' : 'neutre'}>{ROLES[u.role] ? ROLES[u.role].libelle : u.role}</Badge> },
    {
      cle: 'perimetre',
      titre: 'Périmètre',
      rendu: (u) => (u.role === 'admin' ? 'Tout le parc' : u.unite ? sigleUnite(u.unite) : u.projet ? `Projet : ${u.projet.nom}` : 'Tout le parc'),
    },
    { cle: 'connexion', titre: 'Dernière connexion', className: 'whitespace-nowrap', rendu: (u) => (u.derniere_connexion ? dateHeure(u.derniere_connexion) : 'Jamais') },
    { cle: 'actif', titre: 'Statut', rendu: (u) => (u.actif ? <Badge ton="succes" pastille>Actif</Badge> : <Badge pastille>Désactivé</Badge>) },
    {
      cle: 'actions',
      titre: '',
      droite: true,
      rendu: (u) =>
        u.id !== user.id && (
          <CelluleActions>
            <IconButton icone={Trash2} libelle="Supprimer le compte" ton="danger" onClick={() => setSuppression(u)} />
          </CelluleActions>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        titre="Utilisateurs"
        description="Comptes d'accès à l'application, rôles et périmètres de données."
        actions={
          <Button variante="primaire" icone={Plus} onClick={() => setEdition({ ouvert: true, utilisateur: null })}>
            Nouveau compte
          </Button>
        }
      />

      <div className="mb-3 max-w-sm">
        <SearchInput value={recherche} onChange={setRecherche} placeholder="Nom, identifiant ou courriel..." />
      </div>

      {erreur ? (
        <Erreur message={erreur} onReessayer={recharger} />
      ) : (
        <DataTable
          colonnes={colonnes}
          lignes={lignes}
          chargement={chargement}
          onLigne={(u) => setEdition({ ouvert: true, utilisateur: u })}
          messageVide="Aucun compte."
        />
      )}

      <FormulaireUtilisateur
        ouvert={edition.ouvert}
        utilisateur={edition.utilisateur}
        onFermer={() => setEdition({ ouvert: false, utilisateur: null })}
        onEnregistre={() => {
          setEdition({ ouvert: false, utilisateur: null });
          recharger();
        }}
      />
      <ConfirmDialog
        ouvert={Boolean(suppression)}
        onFermer={() => setSuppression(null)}
        danger
        titre="Supprimer le compte"
        message={suppression && `Le compte « ${suppression.username} » sera supprimé. Pour suspendre temporairement un accès, préférez la désactivation.`}
        libelleConfirmer="Supprimer"
        onConfirmer={supprimer}
      />
    </>
  );
}
