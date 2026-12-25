import { CalendarCheck, Car, LayoutDashboard, Search, User } from 'lucide-react';
import PortalLayout from './PortalLayout';

const CUSTOMER_NAV = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/customer/vehicles/select', label: 'Find a Mechanic', icon: Search },
  { to: '/customer/bookings', label: 'My Bookings', icon: CalendarCheck },
  { to: '/customer/vehicles', label: 'My Vehicles', icon: Car, end: true },
  { to: '/customer/profile', label: 'My Profile', icon: User },
];

export default function CustomerLayout() {
  return (
    <PortalLayout
      roleLabel="Customer Portal"
      navItems={CUSTOMER_NAV}
      brandTo="/customer/dashboard"
    />
  );
}
