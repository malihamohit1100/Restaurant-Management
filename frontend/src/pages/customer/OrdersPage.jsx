import { Link } from 'react-router-dom';
import { useGetOrdersQuery } from '../../services/baseApi';

import {
  Loading,
  ErrorMessage,
  EmptyState,
  PageTitle,
  StatusBadge,
} from '../../components/common/UI';

import { dateTime, money } from '../../utils/format';

export default function OrdersPage() {
  const { data, isLoading, isError, error } = useGetOrdersQuery();

  if (isLoading) return <Loading />;
  if (isError) return <ErrorMessage error={error} />;

  const orders = data || [];

  return (
    <section className="mx-auto max-w-7xl px-5 py-12">
      <PageTitle
        eyebrow="Your activity"
        title="My orders"
        description="Review your recent orders and their current status."
      />

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="Your orders will appear here after checkout."
          link="/menu"
          linkText="Explore menu"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-charcoal/50">Order number</p>
                  <h3 className="mt-1 text-lg font-bold text-forest">
                    {order.order_number}
                  </h3>
                  <p className="mt-1 text-sm text-charcoal/50">
                    {dateTime(order.created_at)}
                  </p>
                </div>

                <StatusBadge status={order.status} />
              </div>

              <div className="mt-5 border-t border-sage/10 pt-4">
                <p className="text-sm text-charcoal/60">
                  {order.order_type.replaceAll('_', ' ')}
                  {order.table ? ` · Table ID ${order.table}` : ''}
                </p>

                <div className="mt-3 space-y-2">
                  {(order.items || []).map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>{item.food_name} × {item.quantity}</span>
                      <span>{money(item.line_total)}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex justify-between border-t border-sage/10 pt-4">
                  <span className="font-semibold">Total</span>
                  <span className="font-black text-forest">
                    {money(order.total)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}