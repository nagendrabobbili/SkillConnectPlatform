import { BrowserRouter, Route, Routes } from 'react-router-dom';
import RouteProgressBar from '../components/RouteProgressBar';
import PublicLayout from '../layouts/PublicLayout';
import CustomerLayout from '../layouts/CustomerLayout';
import MechanicLayout from '../layouts/MechanicLayout';
import AdminLayout from '../layouts/AdminLayout';
import RoleRoute from './RoleRoute';

import HomePage from '../pages/public/HomePage';
import NotFoundPage from '../pages/public/NotFoundPage';
import LoginPage from '../pages/auth/LoginPage';
import CustomerRegisterPage from '../pages/auth/CustomerRegisterPage';
import MechanicRegisterPage from '../pages/auth/MechanicRegisterPage';

import CustomerDashboardPage from '../pages/customer/CustomerDashboardPage';
import AiServiceAssistantPage from '../pages/customer/AiServiceAssistantPage';
import VehicleSelectionPage from '../pages/customer/VehicleSelectionPage';
import FindMechanicsPage from '../pages/customer/FindMechanicsPage';
import MechanicDetailsPage from '../pages/customer/MechanicDetailsPage';
import BookServicePage from '../pages/customer/BookServicePage';
import MyBookingsPage from '../pages/customer/MyBookingsPage';
import BookingDetailsPage from '../pages/customer/BookingDetailsPage';
import MyVehiclesPage from '../pages/customer/MyVehiclesPage';
import CustomerProfilePage from '../pages/customer/CustomerProfilePage';

import MechanicDashboardPage from '../pages/mechanic/MechanicDashboardPage';
import ServiceRequestsPage from '../pages/mechanic/ServiceRequestsPage';
import MyJobsPage from '../pages/mechanic/MyJobsPage';
import JobDetailsPage from '../pages/mechanic/JobDetailsPage';
import MechanicReviewsPage from '../pages/mechanic/MechanicReviewsPage';
import MechanicProfilePage from '../pages/mechanic/MechanicProfilePage';

import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import MechanicApprovalsPage from '../pages/admin/MechanicApprovalsPage';
import ManageMechanicsPage from '../pages/admin/ManageMechanicsPage';
import ManageCustomersPage from '../pages/admin/ManageCustomersPage';
import ManageBookingsPage from '../pages/admin/ManageBookingsPage';
import ManageReviewsPage from '../pages/admin/ManageReviewsPage';
import AdminProfilePage from '../pages/admin/AdminProfilePage';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <RouteProgressBar />
      <Routes>
        {/* Public & Auth Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login/customer" element={<LoginPage role="CUSTOMER" />} />
          <Route path="/register/customer" element={<CustomerRegisterPage />} />
          <Route path="/login/mechanic" element={<LoginPage role="MECHANIC" />} />
          <Route path="/register/mechanic" element={<MechanicRegisterPage />} />
          <Route path="/login/admin" element={<LoginPage role="ADMIN" />} />
        </Route>

        {/* Customer Protected Routes */}
        <Route element={<RoleRoute allowedRole="CUSTOMER" />}>
          <Route element={<CustomerLayout />}>
            <Route path="/customer/dashboard" element={<CustomerDashboardPage />} />
            <Route path="/customer/assistant" element={<AiServiceAssistantPage />} />
            <Route path="/customer/vehicles/select" element={<VehicleSelectionPage />} />
            <Route path="/customer/mechanics" element={<FindMechanicsPage />} />
            <Route path="/customer/mechanics/:id" element={<MechanicDetailsPage />} />
            <Route path="/customer/mechanics/:id/book" element={<BookServicePage />} />
            <Route path="/customer/bookings" element={<MyBookingsPage />} />
            <Route path="/customer/bookings/:id" element={<BookingDetailsPage />} />
            <Route path="/customer/vehicles" element={<MyVehiclesPage />} />
            <Route path="/customer/profile" element={<CustomerProfilePage />} />
          </Route>
        </Route>

        {/* Mechanic Protected Routes */}
        <Route element={<RoleRoute allowedRole="MECHANIC" />}>
          <Route element={<MechanicLayout />}>
            <Route path="/mechanic/dashboard" element={<MechanicDashboardPage />} />
            <Route path="/mechanic/requests" element={<ServiceRequestsPage />} />
            <Route path="/mechanic/jobs" element={<MyJobsPage />} />
            <Route path="/mechanic/jobs/:id" element={<JobDetailsPage />} />
            <Route path="/mechanic/reviews" element={<MechanicReviewsPage />} />
            <Route path="/mechanic/profile" element={<MechanicProfilePage />} />
          </Route>
        </Route>

        {/* Admin Protected Routes */}
        <Route element={<RoleRoute allowedRole="ADMIN" />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/approvals" element={<MechanicApprovalsPage />} />
            <Route path="/admin/mechanics" element={<ManageMechanicsPage />} />
            <Route path="/admin/customers" element={<ManageCustomersPage />} />
            <Route path="/admin/bookings" element={<ManageBookingsPage />} />
            <Route path="/admin/reviews" element={<ManageReviewsPage />} />
            <Route path="/admin/profile" element={<AdminProfilePage />} />
          </Route>
        </Route>

        {/* Catch-All */}
        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
