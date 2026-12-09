import { useState } from 'react';

import {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,

  useGetMenuQuery,
  useCreateFoodMutation,
  useUpdateFoodMutation,
  useDeleteFoodMutation,

  useGetTablesQuery,
  useCreateTableMutation,
  useUpdateTableMutation,
  useDeleteTableMutation,
} from '../../services/baseApi';

import {
  Button,
  FormField,
  Loading,
  ErrorMessage,
  PageTitle,
  StatusBadge,
} from '../../components/common/UI';

import { money } from '../../utils/format';

function useFormError() {
  const [error, setError] = useState(null);

  function showError(err) {
    setError(err?.data || { detail: 'The operation could not be completed.' });
  }

  return { error, setError, showError };
}

export function CategoriesPage() {
  const { data = [], isLoading, isError, error: queryError } = useGetCategoriesQuery();
  const [create] = useCreateCategoryMutation();
  const [update] = useUpdateCategoryMutation();
  const [remove] = useDeleteCategoryMutation();

  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const { error, setError, showError } = useFormError();

  async function submit(e) {
    e.preventDefault();
    setError(null);

    try {
      const body = { name, description };

      if (editing) {
        await update({ id: editing.id, ...body }).unwrap();
      } else {
        await create(body).unwrap();
      }

      setEditing(null);
      setName('');
      setDescription('');
    } catch (err) {
      showError(err);
    }
  }

  function edit(item) {
    setEditing(item);
    setName(item.name);
    setDescription(item.description || '');
  }

  async function deleteCategory(id) {
    if (!window.confirm('Delete this category?')) return;

    try {
      await remove(id).unwrap();
    } catch (err) {
      showError(err);
    }
  }

  if (isLoading) return <Loading />;
  if (isError) return <ErrorMessage error={queryError} />;

  return (
    <>
      <PageTitle
        eyebrow="Catalog"
        title="Categories"
        description="Create and manage food categories."
      />

      {error && <ErrorMessage error={error} />}

      <form onSubmit={submit} className="mb-8 grid gap-4 rounded-2xl bg-white p-6 md:grid-cols-2">
        <FormField
          label="Category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <FormField
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="flex gap-3 md:col-span-2">
          <Button>{editing ? 'Update category' : 'Create category'}</Button>
          {editing && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setEditing(null);
                setName('');
                setDescription('');
              }}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>

      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-ivory">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Description</th>
              <th className="p-4">Active</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id} className="border-t border-sage/10">
                <td className="p-4 font-semibold">{item.name}</td>
                <td className="p-4">{item.description || '—'}</td>
                <td className="p-4">{item.is_active ? 'Yes' : 'No'}</td>
                <td className="p-4">
                  <div className="flex gap-3">
                    <button onClick={() => edit(item)} className="font-semibold text-terracotta">Edit</button>
                    <button onClick={() => deleteCategory(item.id)} className="font-semibold text-red-600">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function MenuManagementPage() {
  const { data: foods = [], isLoading, isError, error: queryError } = useGetMenuQuery();
  const { data: categories = [] } = useGetCategoriesQuery();

  const [create] = useCreateFoodMutation();
  const [update] = useUpdateFoodMutation();
  const [remove] = useDeleteFoodMutation();

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    category: '',
    name: '',
    description: '',
    price: '',
    preparation_time: 15,
    is_available: true,
  });
  const [image, setImage] = useState(null);
  const { error, setError, showError } = useFormError();

  function change(e) {
    const { name, value, type, checked } = e.target;

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function edit(food) {
    setEditing(food);
    setForm({
      category: String(food.category),
      name: food.name,
      description: food.description || '',
      price: food.price,
      preparation_time: food.preparation_time,
      is_available: food.is_available,
    });
    setImage(null);
  }

  function reset() {
    setEditing(null);
    setForm({
      category: '',
      name: '',
      description: '',
      price: '',
      preparation_time: 15,
      is_available: true,
    });
    setImage(null);
  }

  async function submit(e) {
    e.preventDefault();
    setError(null);

    const body = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      body.append(key, value);
    });

    if (image) body.append('image', image);

    try {
      if (editing) {
        await update({ id: editing.id, formData: body }).unwrap();
      } else {
        await create(body).unwrap();
      }

      reset();
    } catch (err) {
      showError(err);
    }
  }

  async function deleteFood(id) {
    if (!window.confirm('Delete this menu item?')) return;

    try {
      await remove(id).unwrap();
    } catch (err) {
      showError(err);
    }
  }

  if (isLoading) return <Loading />;
  if (isError) return <ErrorMessage error={queryError} />;

  return (
    <>
      <PageTitle
        eyebrow="Catalog"
        title="Menu management"
        description="Add dishes, update prices and control availability."
      />

      {error && <ErrorMessage error={error} />}

      <form onSubmit={submit} className="mb-8 grid gap-4 rounded-2xl bg-white p-6 md:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Category</span>
          <select
            name="category"
            value={form.category}
            onChange={change}
            required
            className="w-full rounded-xl border border-sage/20 px-4 py-3"
          >
            <option value="">Select category</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>

        <FormField label="Food name" name="name" value={form.name} onChange={change} required />
        <FormField label="Price" name="price" type="number" min="0.01" step="0.01" value={form.price} onChange={change} required />
        <FormField label="Preparation time (minutes)" name="preparation_time" type="number" min="1" value={form.preparation_time} onChange={change} />

        <div className="md:col-span-2">
          <FormField label="Description" as="textarea" name="description" rows={3} value={form.description} onChange={change} />
        </div>

        <label className="block text-sm font-semibold">
          Food image
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
            className="mt-2 block w-full rounded-xl border border-sage/20 p-3"
          />
        </label>

        <label className="flex items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            name="is_available"
            checked={form.is_available}
            onChange={change}
          />
          Available for ordering
        </label>

        <div className="flex gap-3 md:col-span-2">
          <Button>{editing ? 'Update food item' : 'Create food item'}</Button>
          {editing && (
            <Button type="button" variant="outline" onClick={reset}>
              Cancel
            </Button>
          )}
        </div>
      </form>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {foods.map((food) => (
          <article key={food.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
            {food.image ? (
              <img src={food.image} alt={food.name} className="h-44 w-full object-cover" />
            ) : (
              <div className="flex h-44 items-center justify-center bg-ivory text-4xl">🍽️</div>
            )}
            <div className="p-5">
              <div className="flex justify-between gap-3">
                <h3 className="font-bold text-forest">{food.name}</h3>
                <span className="font-bold text-terracotta">{money(food.price)}</span>
              </div>
              <p className="mt-2 text-xs text-charcoal/50">{food.category_name}</p>
              <p className="mt-3 text-sm text-charcoal/60">{food.description}</p>
              <div className="mt-4 flex gap-4">
                <button onClick={() => edit(food)} className="text-sm font-bold text-terracotta">Edit</button>
                <button onClick={() => deleteFood(food.id)} className="text-sm font-bold text-red-600">Delete</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export function TablesPage() {
  const { data: tables = [], isLoading, isError, error: queryError } = useGetTablesQuery();
  const [create] = useCreateTableMutation();
  const [update] = useUpdateTableMutation();
  const [remove] = useDeleteTableMutation();

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    table_number: '',
    capacity: 4,
    status: 'AVAILABLE',
    description: '',
  });
  const { error, setError, showError } = useFormError();

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function edit(item) {
    setEditing(item);
    setForm({
      table_number: item.table_number,
      capacity: item.capacity,
      status: item.status,
      description: item.description || '',
    });
  }

  async function submit(e) {
    e.preventDefault();
    setError(null);

    try {
      const body = {
        ...form,
        table_number: Number(form.table_number),
        capacity: Number(form.capacity),
      };

      if (editing) {
        await update({ id: editing.id, ...body }).unwrap();
      } else {
        await create(body).unwrap();
      }

      setEditing(null);
      setForm({
        table_number: '',
        capacity: 4,
        status: 'AVAILABLE',
        description: '',
      });
    } catch (err) {
      showError(err);
    }
  }

  async function deleteTable(id) {
    if (!window.confirm('Delete this table?')) return;

    try {
      await remove(id).unwrap();
    } catch (err) {
      showError(err);
    }
  }

  if (isLoading) return <Loading />;
  if (isError) return <ErrorMessage error={queryError} />;

  return (
    <>
      <PageTitle
        eyebrow="Restaurant setup"
        title="Tables"
        description="Manage table numbers, capacity and availability."
      />

      {error && <ErrorMessage error={error} />}

      <form onSubmit={submit} className="mb-8 grid gap-4 rounded-2xl bg-white p-6 md:grid-cols-2">
        <FormField label="Table number" name="table_number" type="number" min="1" value={form.table_number} onChange={change} required />
        <FormField label="Capacity" name="capacity" type="number" min="1" value={form.capacity} onChange={change} required />

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Status</span>
          <select name="status" value={form.status} onChange={change} className="w-full rounded-xl border border-sage/20 px-4 py-3">
            <option value="AVAILABLE">Available</option>
            <option value="RESERVED">Reserved</option>
            <option value="OCCUPIED">Occupied</option>
          </select>
        </label>

        <FormField label="Description" name="description" value={form.description} onChange={change} />

        <div className="flex gap-3 md:col-span-2">
          <Button>{editing ? 'Update table' : 'Create table'}</Button>
          {editing && (
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
          )}
        </div>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tables.map((table) => (
          <article key={table.id} className="rounded-2xl bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-forest">
                Table {table.table_number}
              </h3>
              <StatusBadge status={table.status} />
            </div>
            <p className="mt-3 text-sm text-charcoal/60">
              Capacity: {table.capacity}
            </p>
            <p className="mt-1 text-sm text-charcoal/60">
              {table.description}
            </p>
            <div className="mt-5 flex gap-4">
              <button onClick={() => edit(table)} className="text-sm font-bold text-terracotta">Edit</button>
              <button onClick={() => deleteTable(table.id)} className="text-sm font-bold text-red-600">Delete</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}