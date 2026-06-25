import { Navigate, NavLink } from 'react-router-dom';
import { LayoutDashboard, Wrench, Users, ClipboardList } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../../components/ui/Loading';

const adminNav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/services', label: 'Services', icon: Wrench },
  { to: '/admin/leads', label: 'Leads', icon: Users },
  { to: '/admin/audit', label: 'Audit Log', icon: ClipboardList },
];

export default function AdminLayout({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Admin sub-nav */}
      <div className="flex items-center gap-1 mb-8 overflow-x-auto pb-1">
        {adminNav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin'}
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
        <div className="ml-auto text-xs text-gray-400 whitespace-nowrap">
          Signed in as <span className="font-medium text-gray-600">{user.name}</span>
          {' · '}
          <span className="capitalize">{user.role}</span>
        </div>
      </div>
      {children}
    </div>
  );
}
