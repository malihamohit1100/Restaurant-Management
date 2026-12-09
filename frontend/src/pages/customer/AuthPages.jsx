import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';

import {
  useLoginMutation,
  useRegisterMutation,
  useMeQuery,
} from '../../services/baseApi';

import { setCredentials } from '../../features/auth/authSlice';
import { Button, FormField, ErrorMessage } from '../../components/common/UI';

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-[75vh] items-center justify-center px-5 py-12">
      <div className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-xl md:p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
          Savora account
        </p>
        <h1 className="mt-3 text-3xl font-black text-forest">{title}</h1>
        <p className="mt-2 text-sm text-charcoal/60">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [login, loginState] = useLoginMutation();
  const [error, setError] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(e) {
    e.preventDefault();
    setError(null);

    try {
      const tokens = await login({ email, password }).unwrap();

      const profile = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}auth/me/`,
        {
          headers: {
            Authorization: `Bearer ${tokens.access}`,
          },
        }
      );

      if (!profile.ok) throw new Error('Could not load user profile.');

      const user = await profile.json();

      dispatch(setCredentials({
        access: tokens.access,
        refresh: tokens.refresh,
        user,
      }));

      const destination =
        location.state?.from?.pathname ||
        (user.role === 'ADMIN' || user.role === 'STAFF' ? '/admin' : '/');

      navigate(destination, { replace: true });
    } catch (err) {
      setError(err?.data || { detail: err.message || 'Invalid email or password.' });
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue.">
      {error && <ErrorMessage error={error} />}

      <form onSubmit={submit} className="space-y-5">
        <FormField
          label="Email address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
        <FormField
          label="Password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Your password"
        />
        <Button className="w-full" disabled={loginState.isLoading}>
          {loginState.isLoading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-charcoal/60">
        Don't have an account?{' '}
        <Link to="/register" className="font-bold text-terracotta">
          Create one
        </Link>
      </p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const [register, registerState] = useRegisterMutation();
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    address: '',
    password: '',
    password_confirm: '',
  });

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setError(null);

    try {
      await register(form).unwrap();
      alert('Registration successful. Please sign in.');
      navigate('/login');
    } catch (err) {
      setError(err.data || { detail: 'Registration failed.' });
    }
  }

  return (
    <AuthShell title="Create account" subtitle="Join us and order your favourites.">
      {error && <ErrorMessage error={error} />}

      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <FormField label="First name" name="first_name" value={form.first_name} onChange={update} required />
        <FormField label="Last name" name="last_name" value={form.last_name} onChange={update} required />
        <div className="sm:col-span-2">
          <FormField label="Email" name="email" type="email" value={form.email} onChange={update} required />
        </div>
        <FormField label="Phone number" name="phone_number" value={form.phone_number} onChange={update} />
        <div className="sm:col-span-2">
          <FormField label="Address" name="address" value={form.address} onChange={update} />
        </div>
        <FormField label="Password" name="password" type="password" value={form.password} onChange={update} required />
        <FormField label="Confirm password" name="password_confirm" type="password" value={form.password_confirm} onChange={update} required />

        <div className="sm:col-span-2">
          <Button className="w-full" disabled={registerState.isLoading}>
            {registerState.isLoading ? 'Creating account...' : 'Create account'}
          </Button>
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-charcoal/60">
        Already registered? <Link to="/login" className="font-bold text-terracotta">Sign in</Link>
      </p>
    </AuthShell>
  );
}