import { useMemo, useState } from 'react';
import { Search, ShoppingBag } from 'lucide-react';
import { useSearchParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

import {
  useGetMenuQuery,
  useGetCategoriesQuery,
  useAddCartItemMutation,
} from '../../services/baseApi';

import { Button, Loading, ErrorMessage } from '../../components/common/UI';
import { money } from '../../utils/format';

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const { access, user } = useSelector((state) => state.auth);

  const params = {};
  if (category) params.category = category;
  if (search.trim()) params.search = search.trim();

  const menu = useGetMenuQuery(params);
  const categories = useGetCategoriesQuery();
  const [addItem, addState] = useAddCartItemMutation();

  const items = useMemo(() => menu.data || [], [menu.data]);

  async function addToCart(id) {
    if (!access || user?.role !== 'CUSTOMER') {
      window.location.href = '/login';
      return;
    }

    try {
      await addItem({ food_item: id, quantity: 1 }).unwrap();
      alert('Item added to cart.');
    } catch (error) {
      alert(error?.data?.detail || 'Could not add this item.');
    }
  }

  function changeCategory(value) {
    setCategory(value);
    if (value) setSearchParams({ category: value });
    else setSearchParams({});
  }

  if (menu.isLoading || categories.isLoading) return <Loading />;
  if (menu.isError) return <ErrorMessage error={menu.error} />;

  return (
    <section className="mx-auto max-w-7xl px-5 py-12">
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
          Discover
        </p>
        <h1 className="mt-2 text-4xl font-black text-forest">Our menu</h1>
        <p className="mt-3 text-charcoal/60">
          Find something delicious for your next meal.
        </p>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-[1fr_240px]">
        <label className="flex items-center gap-3 rounded-xl border border-sage/15 bg-white px-4">
          <Search size={20} className="text-charcoal/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search food..."
            className="w-full bg-transparent py-4 outline-none"
          />
        </label>

        <select
          value={category}
          onChange={(e) => changeCategory(e.target.value)}
          className="rounded-xl border border-sage/15 bg-white px-4 py-3 outline-none"
        >
          <option value="">All categories</option>
          {(categories.data || []).map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl bg-white p-10 text-center text-charcoal/60">
          No menu items found.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((food) => (
            <article key={food.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
              {food.image ? (
                <img src={food.image} alt={food.name} className="h-56 w-full object-cover" />
              ) : (
                <div className="flex h-56 items-center justify-center bg-sage/10 text-5xl">
                  🍽️
                </div>
              )}

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-terracotta">
                      {food.category_name}
                    </p>
                    <h2 className="mt-2 text-xl font-bold text-forest">
                      {food.name}
                    </h2>
                  </div>
                  <p className="whitespace-nowrap font-black text-terracotta">
                    {money(food.price)}
                  </p>
                </div>

                <p className="mt-3 min-h-10 text-sm leading-6 text-charcoal/60">
                  {food.description}
                </p>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs text-charcoal/50">
                    {food.preparation_time} min
                  </span>
                  <Button
                    onClick={() => addToCart(food.id)}
                    disabled={addState.isLoading}
                  >
                    <ShoppingBag size={16} /> Add to cart
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="mt-10 text-center">
        <Link to="/cart" className="font-bold text-terracotta">
          View shopping cart →
        </Link>
      </div>
    </section>
  );
}