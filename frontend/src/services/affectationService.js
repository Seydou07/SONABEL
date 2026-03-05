// services/affectationService.js
import api from './api';

// Fonction utilitaire pour nettoyer les objets Sequelize
const cleanSequelizeData = (data) => {
  if (!data) return data;
  
  // Si c'est un tableau, nettoyer chaque élément
  if (Array.isArray(data)) {
    return data.map(item => {
      // Si l'élément a dataValues, l'extraire
      if (item && typeof item === 'object' && item.dataValues) {
        return item.dataValues;
      }
      return item;
    });
  }
  
  // Si c'est un objet unique avec dataValues, l'extraire
  if (typeof data === 'object' && data.dataValues) {
    return data.dataValues;
  }
  
  return data;
};

const affectationService = {
  // Récupérer toutes les affectations
  getAll: async () => {
    const response = await api.get('/affectations');
    return cleanSequelizeData(response.data);
  },

  // Récupérer une affectation par ID
  getById: async (id) => {
    const response = await api.get(`/affectations/${id}`);
    return cleanSequelizeData(response.data);
  },

  // Créer une affectation
  create: async (affectationData) => {
    // Si un fichier PDF est présent, utiliser FormData
    if (affectationData.pv_reception && affectationData.pv_reception instanceof File) {
      const formData = new FormData();
      formData.append('materiel_id', affectationData.materiel_id);
      formData.append('agent_id', affectationData.agent_id);
      formData.append('date_affectation', affectationData.date_affectation);
      formData.append('date_retour', affectationData.date_retour || '');
      formData.append('commentaire', affectationData.commentaire || '');
      formData.append('pv_reception', affectationData.pv_reception);
      
      const response = await api.post('/affectations', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return cleanSequelizeData(response.data.affectation || response.data);
    } else {
      // Pas de fichier, envoi JSON normal
      const response = await api.post('/affectations', affectationData);
      return cleanSequelizeData(response.data.affectation || response.data);
    }
  },

  // Modifier une affectation
  update: async (id, affectationData) => {
    const response = await api.put(`/affectations/${id}`, affectationData);
    // Le backend retourne { affectation: ... } donc on extrait affectation
    return cleanSequelizeData(response.data.affectation || response.data);
  },

  // Supprimer une affectation
  delete: async (id) => {
    const response = await api.delete(`/affectations/${id}`);
    return cleanSequelizeData(response.data);
  },

  // Récupérer les agents pour le select
  getAgents: async () => {
    const response = await api.get('/agents');
    return cleanSequelizeData(response.data);
  },

  // Récupérer les matériels pour le select
  getMateriels: async () => {
    const response = await api.get('/materiels');
    return cleanSequelizeData(response.data);
  },

  // Récupérer les projets pour le select
  getProjets: async () => {
    const response = await api.get('/projets');
    return cleanSequelizeData(response.data);
  }
};

export default affectationService;