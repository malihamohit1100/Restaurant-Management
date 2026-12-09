import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  useGetCartQuery,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  usePlaceOrderMutation,
  useGetTablesQuery,
} from '../../services/baseApi';

import {
  Button,
  FormField,
  Loading,
  ErrorMessage,
  PageTitle,
} from '../../components/common/UI';

import { money } from '../../utils/format';

export default function CartPage() {
  const cart = useGetCartQuery();
  const tables = useGetTablesQuery();
  const [updateItem] = useUpdateCartItemMutation();
  const [removeItem] = useRemoveCartItemMutation();
  const [placeOrder, placeState] = usePlaceOrderMutation();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState('TAKEAWAY');
  const [table, setTable] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState(null);

  if (cart.isLoading) return <Loading />;
  if (cart.isError) return <ErrorMessage error={cart.error} />;

  const items = cart.data?.items || [];

  async function changeQuantity(id, quantity) {
    if (quantity < 1) return;

    try {
      await updateItem({ id, quantity }).unwrap();
    } catch (err) {
      setError(err.data || { detail: 'Could not update cart.' });
    }
  }

  async function deleteItem(id) {
    try {
      await removeItem(id).unwrap();
    } catch (err) {
      setError(err.data || { detail: 'Could not remove item.' });
    }
  }

  async function checkout(e) {
    e.preventDefault();
    setError(null);

    const payload = {
      order_type: orderType,
      notes,
    };

    if (orderType === 'DINE_IN') payload.table = Number(table);
    if (orderType === 'DELIVERY') payload.delivery_address = address;

    try {
      const order = await placeOrder(payload).unwrap();
      alert(`Order ${order.order_number} placed successfully.`);
      navigate('/orders');
    } catch (err) {
      setError(err.data || { detail: 'Could not place order.' });
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-12">
      <PageTitle
        eyebrow="Your selection"
        title="Shopping cart"
        description="Review your items and complete your order."
      />

      {error && <ErrorMessage error={error} />}

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center">
          <p className="text-xl font-bold text-forest">Your cart is empty.</p>
          <p className="mt-2 text-sm text-charcoal/60">
            Browse the menu and add something delicious.
          </p>
          <Button className="mt-5" onClick={() => navigate('/menu')}>
            Browse menu
          </Button>
        </div>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[1.4fr_.8fr]">
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5"
              >
                <div>
                  <h3 className="font-bold text-forest">
                    {item.food_item_name}
                  </h3>
                  <p className="mt-1 text-sm text-charcoal/55">
                    {money(item.unit_price)} each
                  </p>
                  <p className="mt-2 font-bold text-terracotta">
                    {money(item.line_total)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => changeQuantity(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="h-9 w-9 rounded-full bg-ivory font-bold disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="min-w-5 text-center font-bold">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => changeQuantity(item.id, item.quantity + 1)}
                    className="h-9 w-9 rounded-full bg-ivory font-bold"
                  >
                    +
                  </button>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="ml-2 text-sm font-semibold text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={checkout} className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-forest">Checkout</h2>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold">
                Order type
              </label>
              <select
                value={orderType}
                onChange={(e) => setOrderType(e.target.value)}
                className="w-full rounded-xl border border-sage/20 px-4 py-3"
              >
                <option value="TAKEAWAY">Takeaway</option>
                <option value="DINE_IN">Dine in</option>
                <option value="DELIVERY">Delivery</option>
              </select>
            </div>

            {orderType === 'DINE_IN' && (
              <div className="mt-4">
                <label className="mb-2 block text-sm font-semibold">
                  Available table
                </label>
                <select
                  required
                  value={table}
                  onChange={(e) => setTable(e.target.value)}
                  className="w-full rounded-xl border border-sage/20 px-4 py-3"
                >
                  <option value="">Select a table</option>
                  {(tables.data || []).filter((t) => t.status === 'AVAILABLE').map((t) => (
                    <option key={t.id} value={t.id}>
                      Table {t.table_number} · Capacity {t.capacity}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {orderType === 'DELIVERY' && (
              <div className="mt-4">
                <FormField
                  label="Delivery address"
                  as="textarea"
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your full delivery address"
                />
              </div>
            )}

            <div className="mt-4">
              <FormField
                label="Order notes (optional)"
                as="textarea"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any special instructions?"
              />
            </div>

            <div className="my-6 flex justify-between border-t border-sage/10 pt-5">
              <span className="font-semibold">Subtotal</span>
              <span className="text-xl font-black text-forest">
                {money(cart.data?.subtotal)}
              </span>
            </div>

            <p className="mb-4 text-xs text-charcoal/50">
              Final prices are calculated and validated by the backend.
            </p>

            <Button className="w-full" disabled={placeState.isLoading}>
              {placeState.isLoading ? 'Placing order...' : 'Place order'}
            </Button>
          </form>
        </div>
      )}
    </section>
  );
}