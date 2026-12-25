import api from './api';

export const adminService = {
  async getDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },

  async getCustomers(search) {
    const params = search ? { search } : {};
    const { data } = await api.get('/admin/customers', { params });
    return data;
  },

  async updateCustomerStatus(id, active) {
    const { data } = await api.patch(`/admin/customers/${id}/status`, { active });
    return data;
  },

  async getMechanics(status) {
    const params = status ? { status } : {};
    const { data } = await api.get('/admin/mechanics', { params });
    return data;
  },

  async getPendingMechanics() {
    const { data } = await api.get('/admin/mechanics/pending');
    return data;
  },

  async updateMechanicApproval(id, approvalStatus, remarks) {
    const { data } = await api.patch(`/admin/mechanics/${id}/approval`, {
      approvalStatus,
      remarks,
    });
    return data;
  },

  async getBookings(status) {
    const params = status ? { status } : {};
    const { data } = await api.get('/admin/bookings', { params });
    return data;
  },

  async getReviews() {
    const { data } = await api.get('/admin/reviews');
    return data;
  },

  async deleteReview(id) {
    const { data } = await api.delete(`/admin/reviews/${id}`);
    return data;
  },

  async getProfile() {
    const { data } = await api.get('/admin/profile');
    return data;
  },

  async updateProfile(payload) {
    const { data } = await api.put('/admin/profile', payload);
    return data;
  },
};
