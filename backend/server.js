// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { sequelize } = require('./models');

// Import des routes
const authRoutes = require('./routes/authRoutes');
const projetRoutes = require('./routes/projetRoutes');
const agentRoutes = require('./routes/agentRoutes');
const materielRoutes = require('./routes/materielRoutes');
const affectationRoutes = require('./routes/affectationRoutes');
const configRoutes = require('./routes/configRoutes');
const pvRoutes = require('./routes/pvRoutes');
const historiqueRoutes = require('./routes/historiqueRoutes');
const statsRoutes = require('./routes/statsRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug middleware pour voir TOUTES les requêtes
app.use((req, res, next) => {
  if (req.method !== 'GET') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    console.log('Body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

// Dossier static pour les uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/projets', projetRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/materiels', materielRoutes);
app.use('/api/affectations', affectationRoutes);
app.use('/api/config', configRoutes);
app.use('/api/pv', pvRoutes);
app.use('/api/historique', historiqueRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/users', userRoutes);

// Sert les fichiers statiques du dossier build du frontend
app.use(express.static(path.join(__dirname, '../frontend/build')));

// Redirige toutes les autres requêtes vers l'index.html du frontend (pour le routing React)
app.get('*', (req, res) => {
  if (!req.url.startsWith('/api') && !req.url.startsWith('/uploads')) {
    res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
  } else {
    res.status(404).json({
      message: 'Route API non trouvée',
      path: req.originalUrl
    });
  }
});

// Synchronisation avec la base de données
sequelize.authenticate()
  .then(() => {
    console.log('✅ Connexion à la base de données réussie');
    return sequelize.sync();
  })
  .then(() => {
    console.log('✅ Modèles synchronisés');

    // Démarrer le serveur
    app.listen(PORT, () => {
      console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Erreur de connexion à la DB:', err);
  });