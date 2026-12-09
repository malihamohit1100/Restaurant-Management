import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Users,
  Utensils,
  Tags,
  TrendingUp,
  ClipboardList,
} from 'lucide-react';

import { useGetDashboardQuery } from '../../services/baseApi';
import {
  Loading,
  ErrorMessage,
  PageTitle,
  StatusBadge,
} from '../../components/common/UI';

import { money, dateTime } from '../../utils/format';

export default function DashboardPage() {
  const { data, isLoading, isError, error } = useGetDashboardQuery();

  if (isLoading) return <Loading />;
  if (isError) return <ErrorMessage error={error} />;

  const stats = [
    {
      label: 'Food items',
      value: data.total_food_items,
      icon: Utensils,
    },
    {
      label: 'Categories',
      value: data.total_categories,
      icon: Tags,
    },
    {
      label: 'Customers',
      value: data.total_customers,
      icon: Users,
    },
    {
      label: 'Total orders',
      value: data.total_orders,
      icon: ShoppingBag,
    },
    {
      label: "Today's orders",
      value: data.today_orders,
      icon: ClipboardList,
    },
    {
      label: "Today's sales",
      value: money(data.today_sales),
      icon: TrendingUp,
    },
  ];

  return (
    <>
      <PageTitle
        eyebrow="Overview"
        title="Dashboard"
        description="Monitor restaurant performance and recent activity."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-charcoal/55">{label}</p>
              <span className="rounded-xl bg-ivory p-3 text-terracotta">
                <Icon size={21} />
              </span>
            </div>
            <p className="mt-5 text-3xl font-black text-forest">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-forest p-7 text-white">
          <p className="text-sm text-white/60">Overall paid sales</p>
          <p className="mt-3 text-4xl font-black">
            {money(data.overall_sales)}
          </p>
          <p className="mt-3 text-sm text-white/60">
            Total value of bills recorded as paid.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-7">
          <h2 className="text-lg font-bold text-forest">Quick actions</h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link className="rounded-xl bg-ivory p-4 text-sm font-bold text-forest" to="/admin/menu">
              Manage menu
            </Link>
            <Link className="rounded-xl bg-ivory p-4 text-sm font-bold text-forest" to="/admin/categories">
              Categories
            </Link>
            <Link className="rounded-xl bg-ivory p-4 text-sm font-bold text-forest" to="/admin/orders">
              Manage orders
            </Link>
            <Link className="rounded-xl bg-ivory p-4 text-sm font-bold text-forest" to="/admin/billing">
              Payments
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl bg-white">
        <div className="flex items-center justify-between border-b border-sage/10 p-6">
          <h2 className="font-bold text-forest">Recent orders</h2>
          <Link to="/admin/orders" className="text-sm font-bold text-terracotta">
            View all
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory text-charcoal/60">
              <tr>
                <th className="p-4">Order</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {(data.recent_orders || []).map((order) => (
                <tr key={order.id} className="border-t border-sage/10">
                  <td className="p-4 font-semibold">{order.order_number}</td>
                  <td className="p-4">{order.customer_email}</td>
                  <td className="p-4">{money(order.total)}</td>
                  <td className="p-4"><StatusBadge status={order.status} /></td>
                  <td className="p-4">{dateTime(order.created_at)}</td>
                </tr>
              ))}
              {data.recent_orders?.length === 0 && (
                <tr><td colSpan="5" className="p-8 text-center text-charcoal/50">No orders yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}