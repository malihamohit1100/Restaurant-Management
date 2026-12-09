import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ShoppingBag, Utensils, UserCircle, LogOut } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';

import { clearCredentials } from '../../features/auth/authSlice';
import { useLogoutMutation } from '../../services/baseApi';

export default function CustomerLayout() {
  const { user, refresh } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logout] = useLogoutMutation();

  async function handleLogout() {
    try {
      if (refresh) await logout(refresh).unwrap();
    } catch {
      // Clear local session even if the token has expired.
    }

    dispatch(clearCredentials());
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-ivory">
      <header className="sticky top-0 z-40 border-b border-sage/10 bg-ivory/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2 text-xl font-black tracking-tight text-forest">
            <Utensils className="text-terracotta" />
            Savora
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            <NavLink to="/" className="text-sm font-semibold text-charcoal hover:text-terracotta">
              Home
            </NavLink>
            <NavLink to="/menu" className="text-sm font-semibold text-charcoal hover:text-terracotta">
              Menu
            </NavLink>
            {user && (
              <NavLink to="/orders" className="text-sm font-semibold text-charcoal hover:text-terracotta">
                My Orders
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link to="/cart" className="rounded-full p-2 text-forest hover:bg-white">
                  <ShoppingBag size={21} />
                </Link>
                <span className="hidden text-sm font-semibold text-forest sm:inline">
                  {user.first_name || user.email}
                </span>
                <button onClick={handleLogout} title="Logout" className="rounded-full p-2 text-charcoal hover:bg-white">
                  <LogOut size={19} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-semibold text-forest">
                  Sign in
                </Link>
                <Link to="/register" className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="min-h-[75vh]">
        <Outlet />
      </main>

      <footer className="bg-forest px-5 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 md:flex-row">
          <div>
            <p className="text-xl font-black">Savora</p>
            <p className="mt-2 max-w-sm text-sm text-white/60">
              Thoughtful food, carefully prepared and served.
            </p>
          </div>
          <p className="text-sm text-white/50">
            © {new Date().getFullYear()} Savora Restaurant. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}