import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/Loader';

const LOGIN_ROUTE_BY_ROLE = {
  CUSTOMER: '/login/customer',
  MECHANIC: '/login/mechanic',
  ADMIN: '/login/admin',
};

export default function RoleRoute({ allowedRole }) {
  const { isAuthenticated, user, loading, dashboardPath } = useAuth();

  if (loading) {
    return <Loader text="Checking your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to={LOGIN_ROUTE_BY_ROLE[allowedRole] || '/'} replace />;
  }

  if (user.role !== allowedRole) {
    return <Navigate to={dashboardPath} replace />;
  }

  return <Outlet />;
}
