import api from './api';

const uniteService = {
  getAll: async () => {
    const response = await api.get('/config/unites');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/config/unites/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/config/unites', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/config/unites/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/config/unites/${id}`);
    return response.data;
  }
};

export default uniteService;
