import api from './api';

export const mechanicService = {
  async getDashboard() {
    const { data } = await api.get('/mechanic/dashboard');
    return data;
  },

  async getProfile() {
    const { data } = await api.get('/mechanic/profile');
    return data;
  },

  async updateProfile(payload) {
    const { data } = await api.put('/mechanic/profile', payload);
    return data;
  },

  async updateAvailability(available) {
    const { data } = await api.patch('/mechanic/availability', { available });
    return data;
  },

  async getServiceRequests() {
    const { data } = await api.get('/mechanic/requests');
    return data;
  },

  async getJobs(status) {
    const params = status ? { status } : {};
    const { data } = await api.get('/mechanic/jobs', { params });
    return data;
  },

  async getBookingById(id) {
    const { data } = await api.get(`/mechanic/bookings/${id}`);
    return data;
  },

  async updateBookingStatus(id, status, note) {
    const { data } = await api.patch(`/mechanic/bookings/${id}/status`, { status, note });
    return data;
  },

  async getReviews() {
    const { data } = await api.get('/mechanic/reviews');
    return data;
  },
};
