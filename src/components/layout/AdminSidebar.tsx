import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@frontend-team/ui-kit';
import {
  LayoutDashboard,
  Users,
  Settings,
  LogOut,
  User,
  ArrowLeftRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { logout } from '@/services/auth-service';

const adminNavigation = [
  { name: 'Dashboard Analytics', href: '/admin', icon: LayoutDashboard },
  { name: 'Quản lý ứng viên', href: '/admin/candidates', icon: Users },
  { name: 'Cấu hình điểm', href: '/admin/points-config', icon: Settings },
];

export function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { clearSession, user } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    clearSession();
    navigate('/login', { replace: true });
  };

  return (
    <div className="hidden md:flex h-full w-64 flex-col border-r bg_canvas_primary px-3 py-4">
      {/* Brand */}
      <div className="mb-8 flex items-center px-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-xl">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div className="ml-3">
          <span className="text-xl font-bold tracking-tight text_primary">iRefer</span>
          <span className="ml-1 text-xs font-semibold text-indigo-500 bg-indigo-50 dark:bg-indigo-950 dark:text-indigo-300 px-1.5 py-0.5 rounded-full">
            Admin
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {adminNavigation.map((item) => {
          const isActive =
            item.href === '/admin'
              ? location.pathname === '/admin'
              : location.pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                'group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text_secondary hover:state_secondary_soft hover:state_fg_primary_soft'
              )}
            >
              <item.icon
                className={cn(
                  'mr-3 h-5 w-5 flex-shrink-0',
                  isActive ? 'text-white' : 'text_tertiary'
                )}
                aria-hidden="true"
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="pt-2 border-t border_secondary mt-4 space-y-1">
        {/* Switch to iKamer view */}
        <Link
          to="/"
          className="group flex items-center rounded-md px-3 py-2 text-sm font-medium text_secondary hover:state_secondary_soft hover:state_fg_primary_soft transition-colors"
        >
          <ArrowLeftRight className="mr-3 h-5 w-5 text_tertiary" />
          Chuyển về iKamer
        </Link>

        {/* Profile */}
        <Link
          to="/profile"
          className="group flex items-center rounded-md px-3 py-2 text-sm font-medium text_secondary hover:state_secondary_soft hover:state_fg_primary_soft transition-colors"
        >
          <User className="mr-3 h-5 w-5 text_tertiary" />
          {user?.name ?? 'Hồ sơ'}
        </Link>

        {/* Logout */}
        <button
          id="btn-admin-sidebar-logout"
          onClick={handleLogout}
          className="group flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text_secondary hover:state_secondary_soft hover:state_fg_primary_soft transition-colors"
        >
          <LogOut className="mr-3 h-5 w-5 text_tertiary" />
          Đăng xuất
        </button>
      </div>
    </div>
  );
}
