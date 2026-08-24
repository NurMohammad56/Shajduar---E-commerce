import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(phone, password);
      navigate('/account');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="px-6 py-16 max-w-[400px] mx-auto">
      <h1 className="font-display font-semibold text-[28px] mb-6 text-center">Log in</h1>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Mobile number"
          className="border border-line px-4 py-3 text-[14px] outline-none focus:border-ink"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="border border-line px-4 py-3 text-[14px] outline-none focus:border-ink"
        />
        {error && <div className="text-terracotta text-[13px]">{error}</div>}
        <button
          type="submit"
          disabled={loading}
          className="bg-ink text-white py-3 text-[13px] tracking-[0.14em] uppercase hover:bg-terracotta transition-shajduar disabled:opacity-60"
        >
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="text-center text-[13px] text-muted mt-6">
        New here?{' '}
        <Link to="/register" className="text-terracotta">
          Create an account
        </Link>
      </p>
    </div>
  );
}
