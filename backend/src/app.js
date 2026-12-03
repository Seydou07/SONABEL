/**
 * Configuration de l'application Express.
 *
 * En production, la même application sert l'API (/api) et l'interface
 * compilée (frontend/dist) : un seul processus à déployer et un seul port
 * à ouvrir sur le serveur.
 */
const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const env = require('./config/env');
const routes = require('./routes');
const { errorHandler, routeIntrouvable } = require('./middleware/errorHandler');

const app = express();

if (env.trustProxy) app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        styleSrc: ["'self'", "'unsafe-inline'"],
        frameSrc: ["'self'", 'blob:'],
        objectSrc: ["'self'", 'blob:'],
        // Pas de mise à niveau forcée vers HTTPS : le serveur peut être exposé en HTTP sur le réseau interne.
        upgradeInsecureRequests: null,
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

// CORS uniquement si l'interface est hébergée sur une autre origine.
if (env.corsOrigins.length > 0) {
  app.use(cors({ origin: env.corsOrigins, credentials: false }));
}

app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// --- API -------------------------------------------------------------------
app.use('/api', routes);
app.use('/api', routeIntrouvable);

// --- Interface compilée ----------------------------------------------------
if (fs.existsSync(env.frontendDist)) {
  app.use(
    express.static(env.frontendDist, {
      index: false,
      maxAge: env.isProduction ? '7d' : 0,
      setHeaders: (res, fichier) => {
        // index.html ne doit jamais être mis en cache, pour diffuser immédiatement les mises à jour.
        if (fichier.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
      },
    })
  );
  app.get('*', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(env.frontendDist, 'index.html'));
  });
}

app.use(errorHandler);

module.exports = app;
