// services/affectationService.js
import api from './api';

const cleanSequelizeData = (data) => {
  if (!data) return data;
  if (Array.isArray(data)) {
    return data.map(item => (item?.dataValues ? item.dataValues : item));
  }
  return data?.dataValues ? data.dataValues : data;
};

const affectationService = {
  getAll: async (service = null) => {
    const url = service ? `/affectations?service=${service}` : '/affectations';
    const response = await api.get(url);
    return cleanSequelizeData(response.data);
  },

  getById: async (id) => {
    const response = await api.get(`/affectations/${id}`);
    return cleanSequelizeData(response.data);
  },

  create: async (affectationData) => {
    if (affectationData.pv_reception instanceof File) {
      const formData = new FormData();
      Object.entries(affectationData).forEach(([key, val]) => {
        if (val !== undefined && val !== null) formData.append(key, val);
      });
      const response = await api.post('/affectations', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return cleanSequelizeData(response.data.affectation || response.data);
    }
    const response = await api.post('/affectations', affectationData);
    return cleanSequelizeData(response.data.affectation || response.data);
  },

  update: async (id, data) => {
    const response = await api.put(`/affectations/${id}`, data);
    return cleanSequelizeData(response.data.affectation || response.data);
  },

  delete: async (id) => {
    const response = await api.delete(`/affectations/${id}`);
    return cleanSequelizeData(response.data);
  },

  // CHECK-IN (retour matériel)
  checkin: async (id, data) => {
    const response = await api.post(`/affectations/${id}/checkin`, data);
    return response.data;
  },

  // Retours en attente
  getPendingReturns: async () => {
    const response = await api.get('/affectations/pending-returns');
    return cleanSequelizeData(response.data);
  },

  getAgents: async () => {
    const response = await api.get('/agents');
    return cleanSequelizeData(response.data);
  },

  getMateriels: async () => {
    const response = await api.get('/materiels');
    return cleanSequelizeData(response.data);
  },

  getProjets: async () => {
    const response = await api.get('/projets');
    return cleanSequelizeData(response.data);
  },

  getEtats: async () => {
    const response = await api.get('/config/etats-materiel');
    return cleanSequelizeData(response.data);
  }
};

export default affectationService;
