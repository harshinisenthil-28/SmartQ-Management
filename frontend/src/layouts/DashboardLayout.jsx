import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Building2,
  Calendar,
  CalendarPlus,
  ClipboardList,
  Clock,
  FileBarChart2,
  History,
  LayoutDashboard,
  ListOrdered,
  Settings,
  Stethoscope,
  Ticket,
  User,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { ROLE_LABELS, ROLES } from '../utils/constants';

function getNavConfig(role, unreadCount) {
  switch (role) {
    case ROLES.PATIENT:
      return {
        notificationsPath: '/patient/notifications',
        items: [
          { path: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { path: '/patient/book-appointment', label: 'Book Appointment', icon: CalendarPlus },
          { path: '/patient/generate-token', label: 'Generate Token', icon: Ticket },
          { path: '/patient/queue', label: 'My Queue', icon: ListOrdered },
          { path: '/patient/appointments', label: 'My Appointments', icon: Calendar },
          {
            path: '/patient/notifications',
            label: 'Notifications',
            icon: Bell,
            badge: unreadCount,
          },
          { path: '/patient/profile', label: 'My Profile', icon: User },
        ],
      };
    case ROLES.RECEPTIONIST:
      return {
        notificationsPath: '/receptionist/notifications',
        items: [
          { path: '/receptionist/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { path: '/receptionist/register-patient', label: 'Register Patient', icon: UserPlus },
          { path: '/receptionist/generate-token', label: 'Generate Token', icon: Ticket },
          { path: '/receptionist/queues', label: 'Manage Queues', icon: ListOrdered },
          { path: '/receptionist/appointments', label: 'Appointments', icon: Calendar },
          { path: '/receptionist/patients', label: 'Patient Records', icon: Users },
          {
            path: '/receptionist/notifications',
            label: 'Notifications',
            icon: Bell,
            badge: unreadCount,
          },
          { path: '/receptionist/profile', label: 'Profile', icon: User },
        ],
      };
    case ROLES.DOCTOR:
      return {
        notificationsPath: '/doctor/notifications',
        items: [
          { path: '/doctor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { path: '/doctor/queue', label: 'My Queue', icon: ListOrdered },
          { path: '/doctor/current-patient', label: 'Current Patient', icon: UserCheck },
          { path: '/doctor/history', label: 'Consultation History', icon: History },
          { path: '/doctor/schedule', label: 'My Schedule', icon: Clock },
          {
            path: '/doctor/notifications',
            label: 'Notifications',
            icon: Bell,
            badge: unreadCount,
          },
          { path: '/doctor/profile', label: 'Profile', icon: User },
        ],
      };
    case ROLES.ADMIN:
      return {
        notificationsPath: '/admin/dashboard',
        items: [
          { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { path: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
          { path: '/admin/departments', label: 'Departments', icon: Building2 },
          { path: '/admin/receptionists', label: 'Receptionists', icon: ClipboardList },
          { path: '/admin/patients', label: 'Patients', icon: Users },
          { path: '/admin/appointments', label: 'Appointments', icon: Calendar },
          { path: '/admin/queues', label: 'Queue Monitoring', icon: Activity },
          { path: '/admin/reports', label: 'Reports & Analytics', icon: FileBarChart2 },
          { path: '/admin/settings', label: 'Settings', icon: Settings },
        ],
      };
    default:
      return { notificationsPath: null, items: [] };
  }
}

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const {
    notificationsForRole,
    unreadCountForRole,
    markAsRead,
    markAllAsRead,
  } = useNotification();
  const location = useLocation();
  const navigate = useNavigate();

  const roleNotifications = notificationsForRole(user?.role, user?.id);
  const unreadCount = unreadCountForRole(user?.role, user?.id);
  const { items, notificationsPath } = getNavConfig(user?.role, unreadCount);

  const activeItem = items.find((item) => location.pathname.startsWith(item.path));
  const pageTitle = activeItem ? activeItem.label : ROLE_LABELS[user?.role] || 'Dashboard';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-shell">
      <Sidebar
        navItems={items}
        roleLabel={ROLE_LABELS[user?.role] || 'Portal'}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />

      <div className={`dashboard-main ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <Navbar
          pageTitle={pageTitle}
          user={user}
          notifications={roleNotifications}
          unreadCount={unreadCount}
          onMarkRead={markAsRead}
          onMarkAllRead={() => markAllAsRead(user?.role, user?.id)}
          notificationsPath={notificationsPath}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
