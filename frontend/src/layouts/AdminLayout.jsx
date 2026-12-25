import {
  CalendarCheck,
  LayoutDashboard,
  ShieldCheck,
  Star,
  User,
  Users,
  Wrench,
} from 'lucide-react';
import PortalLayout from './PortalLayout';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/approvals', label: 'Approval Requests', icon: ShieldCheck },
  { to: '/admin/mechanics', label: 'Manage Mechanics', icon: Wrench },
  { to: '/admin/customers', label: 'Manage Customers', icon: Users },
  { to: '/admin/bookings', label: 'Manage Bookings', icon: CalendarCheck },
  { to: '/admin/reviews', label: 'Manage Reviews', icon: Star },
  { to: '/admin/profile', label: 'Admin Profile', icon: User },
];

export default function AdminLayout() {
  return (
    <PortalLayout
      roleLabel="Admin Console"
      navItems={ADMIN_NAV}
      darkSidebar
      brandTo="/admin/dashboard"
    />
  );
}
