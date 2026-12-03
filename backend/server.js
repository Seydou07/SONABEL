/**
 * Point d'entrée : connexion à la base de données puis démarrage du serveur.
 *
 * Le schéma n'est pas modifié au démarrage : les évolutions de structure
 * sont appliquées explicitement avec `npm run db:migrate`.
 */
const env = require('./src/config/env');
const { sequelize } = require('./src/models');
const app = require('./src/app');

async function demarrer() {
  try {
    await sequelize.authenticate();
    console.log(`[serveur] Base de données connectée (${env.db.host}:${env.db.port}/${env.db.name}).`);
  } catch (error) {
    console.error('[serveur] Connexion à la base de données impossible :', error.message);
    process.exit(1);
  }

  const serveur = app.listen(env.port, () => {
    console.log(`[serveur] Application démarrée sur le port ${env.port} (${env.nodeEnv}).`);
  });

  // Arrêt propre (redémarrage par PM2, service Windows, conteneur...).
  const arreter = (signal) => {
    console.log(`[serveur] Signal ${signal} reçu, arrêt en cours...`);
    serveur.close(async () => {
      await sequelize.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGINT', () => arreter('SIGINT'));
  process.on('SIGTERM', () => arreter('SIGTERM'));
}

demarrer();
