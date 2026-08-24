import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/account');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="px-6 py-16 max-w-[400px] mx-auto">
      <h1 className="font-display font-semibold text-[28px] mb-6 text-center">Create account</h1>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <input
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          placeholder="Full name"
          className="border border-line px-4 py-3 text-[14px] outline-none focus:border-ink"
        />
        <input
          value={form.phone}
          onChange={(e) => update('phone', e.target.value)}
          placeholder="Mobile number"
          className="border border-line px-4 py-3 text-[14px] outline-none focus:border-ink"
        />
        <input
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          placeholder="Email (optional)"
          className="border border-line px-4 py-3 text-[14px] outline-none focus:border-ink"
        />
        <input
          type="password"
          value={form.password}
          onChange={(e) => update('password', e.target.value)}
          placeholder="Password"
          className="border border-line px-4 py-3 text-[14px] outline-none focus:border-ink"
        />
        {error && <div className="text-terracotta text-[13px]">{error}</div>}
        <button
          type="submit"
          disabled={loading}
          className="bg-ink text-white py-3 text-[13px] tracking-[0.14em] uppercase hover:bg-terracotta transition-shajduar disabled:opacity-60"
        >
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="text-center text-[13px] text-muted mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-terracotta">
          Log in
        </Link>
      </p>
    </div>
  );
}
