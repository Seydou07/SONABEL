// services/projetService.js
import api from './api';

const projetService = {
  // Récupérer tous les projets
  getAll: async (params = {}) => {
    let url = '/projets';
    const uniteId = params?.unite_id;
    if (uniteId && uniteId !== 'ALL') url += `?unite_id=${uniteId}`;
    const response = await api.get(url);
    return response.data;
  },

  // Récupérer un projet par ID
  getById: async (id) => {
    const response = await api.get(`/projets/${id}`);
    return response.data;
  },

  // Créer un projet
  create: async (projetData) => {
    const response = await api.post('/projets', projetData);
    return response.data;
  },

  // Modifier un projet
  update: async (id, projetData) => {
    const response = await api.put(`/projets/${id}`, projetData);
    return response.data;
  },

  // Supprimer un projet
  delete: async (id) => {
    try {
      const response = await api.delete(`/projets/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur suppression projet dans service:', error.response?.data || error.message);
      throw error;
    }
  }
};

export default projetService;
