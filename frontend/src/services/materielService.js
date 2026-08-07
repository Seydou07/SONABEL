// services/materielService.js
import api from './api';

const materielService = {
  getAll: async (params = {}) => {
    const { projet_id, localisation_id, unite_id } = params;
    let url = '/materiels?';
    if (projet_id && projet_id !== 'ALL') url += `projet_id=${projet_id}&`;
    if (localisation_id && localisation_id !== 'ALL') url += `localisation_id=${localisation_id}&`;
    if (unite_id && unite_id !== 'ALL') url += `unite_id=${unite_id}&`;
    
    // Nettoyer l'URL (enlever le dernier & ou ?)
    const finalUrl = url.endsWith('&') || url.endsWith('?') ? url.slice(0, -1) : url;
    const response = await api.get(finalUrl);
    return response.data;
  },

  // Récupérer un matériel par ID
  getById: async (id) => {
    const response = await api.get(`/materiels/${id}`);
    return response.data;
  },

  // Créer un matériel
  create: async (materielData) => {
    const response = await api.post('/materiels', materielData);
    return response.data;
  },

  // Modifier un matériel
  update: async (id, materielData) => {
    const response = await api.put(`/materiels/${id}`, materielData);
    return response.data;
  },

  // Supprimer un matériel
  delete: async (id) => {
    const response = await api.delete(`/materiels/${id}`);
    return response.data;
  },

  // Récupérer les types de matériel
  getTypes: async () => {
    const response = await api.get('/config/types-materiel');
    return response.data;
  },

  // Récupérer les états
  getEtats: async () => {
    const response = await api.get('/config/etats-materiel');
    return response.data;
  },

  // Récupérer les localisations
  getLocalisations: async () => {
    const response = await api.get('/config/localisations');
    return response.data;
  },

  // Récupérer les marques
  getMarques: async () => {
    const response = await api.get('/config/marques');
    return response.data;
  },

  // Récupérer les projets
  getProjets: async () => {
    const response = await api.get('/projets');
    return response.data;
  }
};

export default materielService;
