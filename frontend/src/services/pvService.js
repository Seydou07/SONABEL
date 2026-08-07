// services/pvService.js
import api from './api';

const API_BASE = (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.trim() !== '') 
  ? `${process.env.REACT_APP_API_URL.replace(/\/$/, '')}/api` 
  : (window.location.hostname === 'localhost' ? 'http://localhost:3000/api' : '/api');

const pvService = {
  // Récupérer tous les PV
  getAll: async (params = {}) => {
    let url = '/pv?';
    if (params.projet_id && params.projet_id !== 'ALL') url += `projet_id=${params.projet_id}&`;
    if (params.unite_id && params.unite_id !== 'ALL') url += `unite_id=${params.unite_id}&`;
    const response = await api.get(url.endsWith('&') || url.endsWith('?') ? url.slice(0, -1) : url);
    return response.data;
  },

  // Récupérer un PV par ID
  getById: async (id) => {
    const response = await api.get(`/pv/${id}`);
    return response.data;
  },

  // Créer un PV avec fichier
  create: async (data) => {
    const formData = new FormData();

    // Ajouter les champs texte
    if (data.numero_marche) formData.append('numero_marche', data.numero_marche);
    if (data.objet) formData.append('objet', data.objet);
    if (data.date_reception) formData.append('date_reception', data.date_reception);
    if (data.lieu) formData.append('lieu', data.lieu);
    if (data.observations) formData.append('observations', data.observations);
    if (data.agent_id) formData.append('agent_id', data.agent_id);
    if (data.projet_id) formData.append('projet_id', data.projet_id);

    // Ajouter le fichier s'il existe
    if (data.fichier instanceof File) {
      formData.append('fichier', data.fichier);
    }

    const response = await api.post('/pv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Modifier un PV avec fichier
  update: async (id, data) => {
    const formData = new FormData();

    if (data.numero_marche) formData.append('numero_marche', data.numero_marche);
    if (data.objet) formData.append('objet', data.objet);
    if (data.date_reception) formData.append('date_reception', data.date_reception);
    if (data.lieu !== undefined) formData.append('lieu', data.lieu || '');
    if (data.observations !== undefined) formData.append('observations', data.observations || '');
    if (data.agent_id !== undefined) formData.append('agent_id', data.agent_id || '');
    if (data.projet_id !== undefined) formData.append('projet_id', data.projet_id || '');

    // Ajouter le nouveau fichier s'il existe
    if (data.fichier instanceof File) {
      formData.append('fichier', data.fichier);
    }

    const response = await api.put(`/pv/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Supprimer un PV
  delete: async (id) => {
    const response = await api.delete(`/pv/${id}`);
    return response.data;
  },

  // Télécharger le fichier d'un PV
  downloadFile: async (id) => {
    const response = await api.get(`/pv/${id}/download`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // URL pour consulter le fichier en ligne
  getViewFileUrl: (id) => {
    return `${API_BASE}/pv/${id}/view`;
  },

  // Récupérer les agents pour la sélection
  getAgents: async () => {
    const response = await api.get('/agents');
    return response.data;
  },

  // Récupérer les projets
  getProjets: async () => {
    const response = await api.get('/projets');
    return response.data;
  }
};

export default pvService;
