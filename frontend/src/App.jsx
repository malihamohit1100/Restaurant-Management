import { Navigate, Route, Routes } from 'react-router-dom';
import { useSelector } from 'react-redux';

import CustomerLayout from './components/layout/CustomerLayout';
import AdminLayout from './components/layout/AdminLayout';

import {
  ProtectedRoute,
  AdminRoute,
  CustomerRoute,
} from './routes/Guards';

import HomePage from './pages/customer/HomePage';
import MenuPage from './pages/customer/MenuPage';
import CartPage from './pages/customer/CartPage';
import OrdersPage from './pages/customer/OrdersPage';

import {
  LoginPage,
  RegisterPage,
} from './pages/customer/AuthPages';

import DashboardPage from './pages/admin/DashboardPage';

import {
  CategoriesPage,
  MenuManagementPage,
  TablesPage,
} from './pages/admin/ManagementPages';

import {
  OrdersManagementPage,
  BillingPage,
  SalesReportPage,
} from './pages/admin/OperationsPages';

function AdminHome() {
  const { user } = useSelector((state) => state.auth);

  if (user?.role === 'ADMIN') return <DashboardPage />;

  return <Navigate to="/admin/orders" replace />;
}

function App() {
  return (
    <Routes>
      {/* Public customer website */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Customer-only routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<CustomerRoute />}>
            <Route path="/cart" element={<CartPage />} />
            <Route path="/orders" element={<OrdersPage />} />
          </Route>
        </Route>
      </Route>

      {/* Admin and staff portal */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminHome />} />
          <Route path="menu" element={<MenuManagementPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="tables" element={<TablesPage />} />
          <Route path="orders" element={<OrdersManagementPage />} />
          <Route path="billing" element={<BillingPage />} />
          <Route path="reports" element={<SalesReportPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;