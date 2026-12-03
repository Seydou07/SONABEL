# Architecture et décisions techniques

## Principes

- **Une seule source de vérité pour la position d'un matériel** : l'affectation en cours.
  Un matériel non affecté se trouve dans sa localisation de stockage.
- **Traçabilité complète** : toute opération est inscrite au journal (`historique_mouvements`).
  Un matériel, un agent ou un projet ayant un historique n'est jamais supprimé : il est
  réformé, désactivé ou clôturé.
- **Sécurité appliquée par l'API** : l'interface masque les actions non autorisées, mais
  seule l'API fait foi (rôles et périmètre vérifiés à chaque requête).
- **Faible bande passante** : listes paginées côté serveur, recherche à la demande dans les
  sélecteurs, écrans chargés à la demande, réponses compressées.

## Cycle de vie d'un matériel

```
            sortie                      retour
 en_stock ----------> affecte -----------------------> en_stock
    ^  |                 |  \___ transfert (reste affecté)
    |  |                 |
    |  |                 +---- retour avec mise en réparation --> en_reparation
    |  +-- mise en réparation ------------------------------------> en_reparation
    |  +-- réforme ------------------------------------------------> reforme
    +---- remise en stock (depuis en_reparation ou reforme) <-------+
```

Règles appliquées par `src/services/mouvements.js` :

- seul un matériel **en stock** peut sortir ;
- un matériel a **au plus une affectation en cours** (verrou de ligne en transaction) ;
- un agent **inactif** ne peut pas recevoir de matériel ; un agent détenant du matériel ne
  peut pas être désactivé ;
- la clôture d'un projet ne retourne pas le matériel automatiquement (le matériel reste
  physiquement chez les agents) : il est signalé au tableau de bord jusqu'à régularisation.

## Rôles et droits

| Action | Opérateur (`user`) | Gestionnaire (`manager`) | Administrateur (`admin`) |
|---|:-:|:-:|:-:|
| Consulter | oui | oui | oui |
| Créer une fiche, enregistrer une sortie, un retour, un transfert | oui | oui | oui |
| Modifier une fiche, changer un statut, annuler une affectation | | oui | oui |
| Supprimer, gérer les référentiels, l'organigramme et les comptes | | | oui |

## Périmètre de données

- Administrateur : tout le parc.
- Utilisateur rattaché à une unité : cette unité et ses sous-unités (calculées depuis
  l'organigramme). Un matériel est dans le périmètre si son unité propriétaire **ou** le
  service qui le détient en fait partie.
- Utilisateur rattaché uniquement à un projet : ce projet.
- Utilisateur sans rattachement : tout le parc (services centraux).

Les filtres demandés par l'interface sont toujours restreints au périmètre (`src/services/perimetre.js`).

## Modèle de données

| Table | Rôle |
|---|---|
| `materiels` | Inventaire (statut, n° d'inventaire unique, n° de série unique) |
| `affectations` | Mouvements : bénéficiaire (agent, unité, projet, lieu), dates, états sortie/retour |
| `pv_reception_affectations` | PV de remise joints aux affectations |
| `pv_reception` | PV de réception des marchés |
| `agents`, `affectation_agents` | Agents et appartenance aux projets |
| `projets` | Projets (unité porteuse, responsable) |
| `unites` | Organigramme (hiérarchie par `parent_id`) |
| `types_materiel`, `marques`, `etat_materiel`, `fonction`, `localisations` | Référentiels |
| `historique_mouvements` | Journal des opérations (`entite`, `action`, détail JSON des changements) |
| `users` | Comptes, rôle, rattachement |

Les noms de tables et de colonnes de la version 1 sont conservés pour permettre la reprise
des données existantes ; certains attributs sont renommés uniquement côté code
(`materiels.id_projet` -> `projet_id`, `historique_mouvements.nouvel_projet_id` -> `nouveau_projet_id`).

## API

Toutes les routes sont préfixées par `/api` et décrites dans `backend/src/routes/index.js`.
Les listes acceptent `page`, `limit`, `sort`, `order`, `q` et des filtres propres, et
renvoient `{ data, total, page, limit, pages }`. Les erreurs renvoient `{ message, details? }`
avec un code HTTP explicite (400, 401, 403, 404, 409).

## Évolutions envisagées

- Étiquettes imprimables avec code QR (n° d'inventaire) et lecture par téléphone.
- Campagnes d'inventaire physique (rapprochement théorique / constaté).
- Plan de maintenance préventive et suivi des interventions.
- Calcul d'amortissement de la valeur comptable.
- Tests automatisés de l'API sur une base de test.
