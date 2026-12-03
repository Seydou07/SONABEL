# Hébergement sur un serveur de la SONABEL

L'application se compose d'un seul processus Node.js qui sert à la fois l'API et l'interface,
et d'une base MySQL ou MariaDB. Trois modes d'installation sont possibles ; le mode 1 est
recommandé.

## Prérequis

- Node.js 20 LTS (ou plus récent) ;
- MySQL 8 ou MariaDB 10.6+ (serveur existant ou installé sur la même machine) ;
- un compte de base de données dédié, avec les droits sur une base vide (ex. `gestion_materiel`) ;
- un port ouvert sur le réseau interne (3000 par défaut, ou 80/443 derrière un proxy).

## Mode 1 : installation directe avec PM2 (Linux ou Windows Server)

```bash
# 1. Copier le dossier de l'application sur le serveur, puis :
cd sonabel-parc-materiel

# 2. Configuration
cp backend/.env.example backend/.env
#    Éditer backend/.env :
#      NODE_ENV=production
#      DB_HOST / DB_NAME / DB_USER / DB_PASSWORD
#      JWT_SECRET  -> node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# 3. Installation, compilation de l'interface et mise à jour de la base
npm run deployer

# 4. Premier administrateur (le mot de passe provisoire est affiché une fois)
npm --prefix backend run admin:create -- --username admin --email dsi@sonabel.bf --nom "DSI"

# 5. Démarrage permanent
npm install -g pm2
pm2 start deploiement/ecosystem.config.js
pm2 save
pm2 startup        # suivre l'instruction affichée (démarrage automatique)
```

L'application est accessible sur `http://<adresse-du-serveur>:3000`.

Sous Windows Server, `pm2 startup` n'est pas disponible : utiliser le paquet
`pm2-installer` ou `nssm` pour déclarer l'application comme service Windows
(commande : `node server.js`, dossier de travail : `backend`).

## Mode 2 : conteneurs Docker

```bash
cp backend/.env.example .env      # renseigner DB_PASSWORD et JWT_SECRET
docker compose up -d --build
docker compose exec application node scripts/create-admin.js --username admin --email dsi@sonabel.bf
```

La base et les documents téléversés sont conservés dans des volumes Docker.

## Mode 3 : derrière un proxy inverse (HTTPS)

Un exemple de configuration Nginx est fourni dans `deploiement/nginx.conf`. Dans ce cas,
renseigner `TRUST_PROXY=1` dans `backend/.env`. Sous IIS, utiliser le module
« URL Rewrite / ARR » vers `http://127.0.0.1:3000`.

## Mise à jour d'une installation existante

```bash
pm2 stop sonabel-parc-materiel
# sauvegarder la base et le dossier backend/uploads (voir ci-dessous)
# remplacer les fichiers de l'application, en conservant backend/.env et backend/uploads
npm run deployer          # la migration ajoute les nouvelles colonnes sans toucher aux données
pm2 restart sonabel-parc-materiel
```

La migration (`npm run migrer`) est idempotente : elle peut être relancée sans risque.

### Reprise de la version précédente

La première migration sur une base de la version 1 :

- ajoute les nouvelles colonnes (statut, n° d'inventaire, modèle, garantie, fournisseur...) ;
- calcule le statut de chaque matériel à partir de ses affectations en cours et de son état ;
- attribue un n° d'inventaire `SNB-AAAA-NNNNN` aux matériels qui n'en ont pas ;
- classe les anciennes entrées de l'historique dans le nouveau journal.

Les anciens comptes utilisateurs restent valides. Les documents déjà présents dans
`backend/uploads/pv` et `backend/uploads/pv_reception` sont repris tels quels.

## Sauvegardes

À planifier chaque jour :

```bash
mysqldump --single-transaction -u <utilisateur> -p gestion_materiel > sauvegarde-$(date +%F).sql
tar czf documents-$(date +%F).tar.gz backend/uploads
```

Conserver les sauvegardes hors du serveur.

## Sécurité

- `JWT_SECRET` est obligatoire en production (l'application refuse de démarrer sans lui).
- Ne jamais versionner `backend/.env` ni `backend/uploads/`.
- Les documents ne sont accessibles qu'aux utilisateurs connectés, au travers de l'API.
- Les tentatives de connexion sont limitées (20 par quart d'heure et par adresse).
- Surveillance : `GET /api/sante` répond `{"statut":"ok"}` lorsque l'application fonctionne.
