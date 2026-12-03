# SONABEL - Gestion du parc matériel et des projets

Application web de gestion du parc matériel de la SONABEL. Elle répond à une question centrale :
**où se trouve chaque matériel, entre les mains de qui, dans quel service et pour quel projet.**

## Fonctionnalités

| Domaine | Contenu |
|---|---|
| Inventaire | Fiche de chaque matériel (n° d'inventaire attribué automatiquement, n° de série, type, marque, modèle, état, valeur, garantie, fournisseur). Statut : en stock, affecté, en réparation, réformé. Export Excel. |
| Mouvements | Sortie (simple ou groupée) vers un agent, un service et/ou un projet. Retour au magasin ou mise en réparation. Transfert direct d'un détenteur à un autre. Annulation d'une saisie erronée. PV de remise signé joint. |
| PV de réception | Enregistrement des marchés réceptionnés, archivage du PV signé, rattachement du matériel reçu. |
| Organisation | Agents (fiche de détention imprimable), projets (équipe, responsable, matériel affecté), organigramme (directions, départements, services, cellules). |
| Contrôle | Journal de toutes les opérations (qui, quoi, quand, valeurs avant et après), export CSV. Tableau de bord avec points d'attention (retours en retard, projets à échéance, projets clôturés détenant encore du matériel). |
| Administration | Référentiels (types, marques, états, fonctions, localisations), comptes utilisateurs, rôles et périmètres. |

## Architecture

```
backend/    API Node.js (Express, Sequelize, MySQL/MariaDB)
  server.js           point d'entrée
  src/config/         configuration (.env), connexion, constantes métier
  src/models/         modèles de données et associations
  src/controllers/    traitement des requêtes, par domaine
  src/services/       règles métier partagées (mouvements, périmètre, journal)
  src/middleware/     authentification, téléversement, gestion des erreurs
  src/routes/         déclaration des routes et matrice des droits
  scripts/            migration du schéma, création d'administrateur, données de démonstration
frontend/   Interface React (Vite, Tailwind CSS)
  src/components/     composants d'interface et gabarit
  src/features/       écrans, par domaine métier
  src/lib/, hooks/, context/   accès à l'API, mise en forme, état partagé
deploiement/   PM2, Nginx
docs/          architecture, hébergement, guide utilisateur
```

En production, l'API sert aussi l'interface compilée : **un seul processus, un seul port**.

## Démarrage en local

Prérequis : Node.js 20 ou plus récent, MySQL 8 ou MariaDB 10.6+.

```bash
npm run installer                     # dépendances backend et frontend
cp backend/.env.example backend/.env  # puis renseigner l'accès à la base
npm run migrer                        # création / mise à jour des tables
npm --prefix backend run db:seed      # facultatif : données de démonstration
npm run dev:api                       # API sur http://localhost:3000
npm run dev:web                       # interface sur http://localhost:5173
```

Sans données de démonstration, créer le premier administrateur :

```bash
npm --prefix backend run admin:create -- --username admin --email dsi@exemple.bf
```

## Documentation

- [Hébergement sur un serveur](docs/DEPLOIEMENT.md)
- [Architecture et décisions techniques](docs/ARCHITECTURE.md)
- [Guide utilisateur](docs/GUIDE_UTILISATEUR.md)
