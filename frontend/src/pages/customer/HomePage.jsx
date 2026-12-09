import { Link } from 'react-router-dom';
import { ArrowRight, Clock3, ChefHat } from 'lucide-react';

import { useGetCategoriesQuery, useGetMenuQuery } from '../../services/baseApi';
import { money } from '../../utils/format';
import { Loading, ErrorMessage } from '../../components/common/UI';

export default function HomePage() {
  const categories = useGetCategoriesQuery();
  const menu = useGetMenuQuery({ ordering: 'name' });

  if (menu.isLoading || categories.isLoading) return <Loading />;
  if (menu.isError) return <ErrorMessage error={menu.error} />;

  const featured = (menu.data || []).slice(0, 4);

  return (
    <>
      <section className="relative overflow-hidden bg-forest px-6 py-24 text-white md:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
          <div>
            <p className="mb-5 text-xs font-bold uppercase tracking-[.3em] text-terracotta">
              Good food. Good moments.
            </p>
            <h1 className="max-w-2xl text-5xl font-black leading-tight md:text-7xl">
              A little more joy in every bite.
            </h1>
            <p className="mt-6 max-w-lg leading-8 text-white/65">
              Discover thoughtfully prepared dishes made with fresh ingredients
              and served with care.
            </p>
            <Link
              to="/menu"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-terracotta px-7 py-4 font-bold text-white hover:opacity-90"
            >
              Explore our menu <ArrowRight size={18} />
            </Link>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
            <img
              src="/hero.png"
              alt="Restaurant food"
              className="h-72 w-full rounded-3xl object-cover md:h-96"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/10 p-4">
                <ChefHat className="mb-2 text-terracotta" />
                <p className="font-bold">Made with care</p>
                <p className="mt-1 text-xs text-white/60">Freshly prepared</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <Clock3 className="mb-2 text-terracotta" />
                <p className="font-bold">Easy ordering</p>
                <p className="mt-1 text-xs text-white/60">Order in minutes</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
              Explore
            </p>
            <h2 className="mt-2 text-3xl font-black text-forest">
              Browse categories
            </h2>
          </div>
          <Link to="/menu" className="text-sm font-bold text-terracotta">
            View all
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {(categories.data || []).slice(0, 8).map((category) => (
            <Link
              key={category.id}
              to={`/menu?category=${category.id}`}
              className="rounded-2xl border border-sage/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <p className="text-lg font-bold text-forest">{category.name}</p>
              <p className="mt-2 line-clamp-2 text-sm text-charcoal/55">
                {category.description || 'Discover dishes in this category.'}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
            Our selection
          </p>
          <h2 className="mt-2 text-3xl font-black text-forest">
            Popular dishes
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((food) => (
            <Link
              to="/menu"
              key={food.id}
              className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              {food.image ? (
                <img
                  src={food.image}
                  alt={food.name}
                  className="h-48 w-full object-cover"
                />
              ) : (
                <div className="flex h-48 items-center justify-center bg-sage/10 text-4xl">
                  🍽️
                </div>
              )}
              <div className="p-5">
                <p className="font-bold text-forest">{food.name}</p>
                <p className="mt-2 text-sm text-charcoal/55">
                  {food.category_name}
                </p>
                <p className="mt-4 font-black text-terracotta">
                  {money(food.price)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}