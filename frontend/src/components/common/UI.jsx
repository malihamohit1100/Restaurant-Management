import { Link } from 'react-router-dom';
import { LoaderCircle, AlertCircle } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}) {
  const variants = {
    primary: 'bg-forest text-white hover:bg-sage',
    secondary: 'bg-terracotta text-white hover:opacity-90',
    outline: 'border border-forest text-forest hover:bg-forest hover:text-white',
    light: 'bg-white text-forest hover:bg-ivory',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function PageTitle({ eyebrow, title, description, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-terracotta">
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-bold text-forest">{title}</h1>
        {description && (
          <p className="mt-2 text-sm text-charcoal/60">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function Loading({ text = 'Loading...' }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-forest">
      <LoaderCircle className="animate-spin" size={30} />
      <p className="text-sm text-charcoal/60">{text}</p>
    </div>
  );
}

export function ErrorMessage({ error }) {
  const message =
    error?.data?.detail ||
    error?.data?.message ||
    'Something went wrong. Please try again.';

  return (
    <div className="my-4 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
      <AlertCircle size={18} />
      {message}
    </div>
  );
}

export function EmptyState({ title, description, link, linkText }) {
  return (
    <div className="rounded-2xl border border-dashed border-sage/30 bg-white p-10 text-center">
      <h3 className="font-semibold text-forest">{title}</h3>
      <p className="mt-2 text-sm text-charcoal/60">{description}</p>
      {link && (
        <Link
          to={link}
          className="mt-4 inline-block font-semibold text-terracotta"
        >
          {linkText || 'Continue'}
        </Link>
      )}
    </div>
  );
}

export function StatusBadge({ status }) {
  const colors = {
    PENDING: 'bg-amber-100 text-amber-800',
    CONFIRMED: 'bg-blue-100 text-blue-800',
    PREPARING: 'bg-purple-100 text-purple-800',
    READY: 'bg-emerald-100 text-emerald-800',
    COMPLETED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
    PAID: 'bg-green-100 text-green-800',
    AVAILABLE: 'bg-green-100 text-green-800',
    RESERVED: 'bg-amber-100 text-amber-800',
    OCCUPIED: 'bg-red-100 text-red-800',
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
      {status?.replaceAll('_', ' ')}
    </span>
  );
}

export function FormField({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-charcoal">
        {label}
      </span>
      {props.as === 'textarea' ? (
        <textarea
          {...props}
          as={undefined}
          className="w-full rounded-xl border border-sage/20 bg-white px-4 py-3 outline-none focus:border-terracotta"
        />
      ) : (
        <input
          {...props}
          className="w-full rounded-xl border border-sage/20 bg-white px-4 py-3 outline-none focus:border-terracotta"
        />
      )}
    </label>
  );
}