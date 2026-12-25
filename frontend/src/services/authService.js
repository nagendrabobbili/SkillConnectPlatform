import api from './api';

export const authService = {
  async registerCustomer(payload) {
    const { data } = await api.post('/auth/customer/register', payload);
    return data;
  },

  async registerMechanic(payload) {
    const { data } = await api.post('/auth/mechanic/register', payload);
    return data;
  },

  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },

  async getCurrentUser() {
    const { data } = await api.get('/auth/me');
    return data;
  },
};
