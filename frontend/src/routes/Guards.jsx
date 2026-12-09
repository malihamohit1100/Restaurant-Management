import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

export function ProtectedRoute() {
  const { access, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!access || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}

export function AdminRoute() {
  const { access, user } = useSelector((state) => state.auth);

  if (!access || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!['ADMIN', 'STAFF'].includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export function CustomerRoute() {
  const { access, user } = useSelector((state) => state.auth);

  if (!access || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'CUSTOMER') {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
}