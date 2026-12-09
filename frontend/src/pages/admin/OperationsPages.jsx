import { useState } from 'react';

import {
  useGetOrdersQuery,
  useUpdateOrderStatusMutation,
  useGetBillsQuery,
  useRecordPaymentMutation,
  useGetSalesReportQuery,
} from '../../services/baseApi';

import {
  Button,
  Loading,
  ErrorMessage,
  PageTitle,
  StatusBadge,
} from '../../components/common/UI';

import { money, dateTime } from '../../utils/format';

const transitions = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY', 'CANCELLED'],
  READY: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
};

export function OrdersManagementPage() {
  const { data: orders = [], isLoading, isError, error } = useGetOrdersQuery();
  const [updateStatus, updateState] = useUpdateOrderStatusMutation();
  const [message, setMessage] = useState('');

  async function changeStatus(id, status) {
    setMessage('');

    try {
      await updateStatus({ id, status }).unwrap();
      setMessage('Order status updated.');
    } catch (err) {
      setMessage(err?.data?.detail || 'Could not update order status.');
    }
  }

  if (isLoading) return <Loading />;
  if (isError) return <ErrorMessage error={error} />;

  return (
    <>
      <PageTitle
        eyebrow="Operations"
        title="Order management"
        description="Review orders and move them through the permitted workflow."
      />

      {message && (
        <p className="mb-5 rounded-xl bg-white p-4 text-sm text-forest">
          {message}
        </p>
      )}

      <div className="space-y-5">
        {orders.map((order) => (
          <article key={order.id} className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-black text-forest">
                  {order.order_number}
                </h3>
                <p className="mt-1 text-sm text-charcoal/55">
                  {order.customer_email}
                </p>
                <p className="mt-1 text-xs text-charcoal/50">
                  {dateTime(order.created_at)}
                </p>
              </div>
              <StatusBadge status={order.status} />
            </div>

            <div className="mt-5 grid gap-2 border-y border-sage/10 py-4 sm:grid-cols-2">
              <p className="text-sm">
                <span className="text-charcoal/50">Order type: </span>
                {order.order_type.replaceAll('_', ' ')}
              </p>
              <p className="text-sm">
                <span className="text-charcoal/50">Table ID: </span>
                {order.table || '—'}
              </p>
              {order.delivery_address && (
                <p className="text-sm sm:col-span-2">
                  <span className="text-charcoal/50">Delivery address: </span>
                  {order.delivery_address}
                </p>
              )}
            </div>

            <div className="mt-4 space-y-2">
              {order.items?.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.food_name} × {item.quantity}</span>
                  <span>{money(item.line_total)}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <p className="font-black text-forest">
                Total: {money(order.total)}
              </p>

              {transitions[order.status]?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {transitions[order.status].map((next) => (
                    <Button
                      key={next}
                      variant={next === 'CANCELLED' ? 'danger' : 'primary'}
                      disabled={updateState.isLoading}
                      onClick={() => changeStatus(order.id, next)}
                    >
                      {next.replaceAll('_', ' ')}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </article>
        ))}

        {orders.length === 0 && (
          <div className="rounded-2xl bg-white p-10 text-center text-charcoal/60">
            No orders found.
          </div>
        )}
      </div>
    </>
  );
}

export function BillingPage() {
  const { data: bills = [], isLoading, isError, error } = useGetBillsQuery();
  const [recordPayment, paymentState] = useRecordPaymentMutation();
  const [message, setMessage] = useState('');

  async function pay(bill, payment_method) {
    if (!window.confirm(`Record ${payment_method} payment for ${bill.order_number}?`)) {
      return;
    }

    setMessage('');

    try {
      await recordPayment({
        id: bill.id,
        payment_method,
      }).unwrap();

      setMessage(`Payment recorded for ${bill.order_number}.`);
    } catch (err) {
      setMessage(err?.data?.detail || 'Payment could not be recorded.');
    }
  }

  if (isLoading) return <Loading />;
  if (isError) return <ErrorMessage error={error} />;

  return (
    <>
      <PageTitle
        eyebrow="Finance"
        title="Billing and payments"
        description="Review bills and record payments received by the restaurant."
      />

      {message && (
        <p className="mb-5 rounded-xl bg-white p-4 text-sm text-forest">
          {message}
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-ivory">
            <tr>
              <th className="p-4">Bill</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Total</th>
              <th className="p-4">Method</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill) => (
              <tr key={bill.id} className="border-t border-sage/10">
                <td className="p-4 font-semibold">{bill.order_number}</td>
                <td className="p-4">{bill.customer_email}</td>
                <td className="p-4 font-bold">{money(bill.total)}</td>
                <td className="p-4">{bill.payment_method || '—'}</td>
                <td className="p-4"><StatusBadge status={bill.payment_status} /></td>
                <td className="p-4">
                  {bill.payment_status === 'PENDING' ? (
                    <select
                      defaultValue=""
                      disabled={paymentState.isLoading}
                      onChange={(e) => {
                        if (e.target.value) pay(bill, e.target.value);
                        e.target.value = '';
                      }}
                      className="rounded-lg border border-sage/20 p-2"
                    >
                      <option value="" disabled>Record payment</option>
                      <option value="CASH">Cash</option>
                      <option value="CARD">Card</option>
                      <option value="MOBILE_BANKING">Mobile banking</option>
                    </select>
                  ) : (
                    <span className="text-xs text-charcoal/50">Paid</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function SalesReportPage() {
  const { data, isLoading, isError, error } = useGetSalesReportQuery();

  if (isLoading) return <Loading />;
  if (isError) return <ErrorMessage error={error} />;

  const dailySales = data?.daily_sales || [];
  const total = dailySales.reduce(
    (sum, row) => sum + Number(row.sales || 0),
    0
  );

  return (
    <>
      <PageTitle
        eyebrow="Finance"
        title="Sales report"
        description={`Reporting period: ${data.start_date} to ${data.end_date}`}
      />

      <div className="mb-6 rounded-2xl bg-forest p-7 text-white">
        <p className="text-sm text-white/60">Total reported sales</p>
        <p className="mt-2 text-4xl font-black">{money(total)}</p>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-ivory">
            <tr>
              <th className="p-4">Date</th>
              <th className="p-4">Number of bills</th>
              <th className="p-4">Sales</th>
            </tr>
          </thead>
          <tbody>
            {dailySales.map((row) => (
              <tr key={row.paid_at__date} className="border-t border-sage/10">
                <td className="p-4">{row.paid_at__date}</td>
                <td className="p-4">{row.number_of_bills}</td>
                <td className="p-4 font-bold">{money(row.sales)}</td>
              </tr>
            ))}
            {dailySales.length === 0 && (
              <tr>
                <td colSpan="3" className="p-8 text-center text-charcoal/50">
                  No paid bills in this reporting period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}