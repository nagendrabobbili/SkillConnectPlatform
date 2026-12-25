import { Briefcase, ClipboardList, LayoutDashboard, Star, User } from 'lucide-react';
import PortalLayout from './PortalLayout';

const MECHANIC_NAV = [
  { to: '/mechanic/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/mechanic/requests', label: 'Service Requests', icon: ClipboardList },
  { to: '/mechanic/jobs', label: 'My Jobs', icon: Briefcase },
  { to: '/mechanic/reviews', label: 'My Reviews', icon: Star },
  { to: '/mechanic/profile', label: 'My Profile', icon: User },
];

export default function MechanicLayout() {
  return (
    <PortalLayout
      roleLabel="Mechanic Portal"
      navItems={MECHANIC_NAV}
      brandTo="/mechanic/dashboard"
    />
  );
}
