import api from './api';

export const customerService = {
  async getDashboard() {
    const { data } = await api.get('/customer/dashboard');
    return data;
  },

  async getProfile() {
    const { data } = await api.get('/customer/profile');
    return data;
  },

  async updateProfile(payload) {
    const { data } = await api.put('/customer/profile', payload);
    return data;
  },

  async getVehicles() {
    const { data } = await api.get('/customer/vehicles');
    return data;
  },

  async addVehicle(payload) {
    const { data } = await api.post('/customer/vehicles', payload);
    return data;
  },

  async updateVehicle(id, payload) {
    const { data } = await api.put(`/customer/vehicles/${id}`, payload);
    return data;
  },

  async deleteVehicle(id) {
    const { data } = await api.delete(`/customer/vehicles/${id}`);
    return data;
  },

  async findMechanics(params) {
    const cleanParams = Object.fromEntries(
      Object.entries(params || {}).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const { data } = await api.get('/mechanics', { params: cleanParams });
    return data;
  },

  async getMechanicDetails(id) {
    const { data } = await api.get(`/mechanics/${id}`);
    return data;
  },

  async getMechanicReviews(id) {
    const { data } = await api.get(`/mechanics/${id}/reviews`);
    return data;
  },

  async getProviderSpareParts(id) {
    const { data } = await api.get(`/mechanics/${id}/spare-parts`);
    return data;
  },

  async getAiRecommendations(payload) {
    const { data } = await api.post('/recommendations', payload);
    return data;
  },

  async createBooking(payload) {
    const { data } = await api.post('/customer/bookings', payload);
    return data;
  },

  async getBookings(status) {
    const params = status ? { status } : {};
    const { data } = await api.get('/customer/bookings', { params });
    return data;
  },

  async getBookingById(id) {
    const { data } = await api.get(`/customer/bookings/${id}`);
    return data;
  },

  async cancelBooking(id, reason) {
    const { data } = await api.patch(`/customer/bookings/${id}/cancel`, { reason });
    return data;
  },

  async submitReview(bookingId, payload) {
    const { data } = await api.post(`/customer/bookings/${bookingId}/review`, payload);
    return data;
  },
};
