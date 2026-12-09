import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  Utensils,
  Tags,
  Table2,
  ClipboardList,
  Receipt,
  LogOut,
  Store,
  Menu,
} from 'lucide-react';

import { clearCredentials } from '../../features/auth/authSlice';
import { useLogoutMutation } from '../../services/baseApi';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/menu', label: 'Menu items', icon: Utensils },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/tables', label: 'Restaurant tables', icon: Table2 },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/billing', label: 'Billing', icon: Receipt },
];

export default function AdminLayout() {
  const { user, refresh } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logout] = useLogoutMutation();

  async function handleLogout() {
    try {
      if (refresh) await logout(refresh).unwrap();
    } catch {
      // Continue clearing the local session.
    }

    dispatch(clearCredentials());
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-[#F4F5F1] lg:flex">
      <aside className="flex w-full flex-col bg-forest text-white lg:fixed lg:inset-y-0 lg:w-64">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
          <Store className="text-terracotta" size={26} />
          <div>
            <p className="font-black tracking-wide">SAVORA</p>
            <p className="text-xs text-white/50">Management portal</p>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-white text-forest'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden border-t border-white/10 p-4 lg:block">
          <p className="truncate text-sm font-semibold">{user?.email}</p>
          <p className="mb-3 text-xs text-white/50">{user?.role}</p>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/70 hover:bg-white/10"
          >
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1 lg:ml-64">
        <header className="flex items-center justify-between border-b border-sage/10 bg-white px-5 py-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-terracotta">
              Restaurant management
            </p>
            <h2 className="font-bold text-forest">Administration</h2>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-forest">
              {user?.first_name || 'Team member'}
            </p>
            <p className="text-xs text-charcoal/50">{user?.role}</p>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}