/**
 * Configuration PM2 (gestionnaire de processus Node.js).
 *
 *   pm2 start deploiement/ecosystem.config.js
 *   pm2 save && pm2 startup     (redémarrage automatique avec le serveur)
 */
module.exports = {
  apps: [
    {
      name: 'sonabel-parc-materiel',
      cwd: `${__dirname}/../backend`,
      script: 'server.js',
      instances: 1,
      exec_mode: 'fork',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '512M',
      out_file: `${__dirname}/../logs/application.log`,
      error_file: `${__dirname}/../logs/erreurs.log`,
      time: true,
    },
  ],
};
