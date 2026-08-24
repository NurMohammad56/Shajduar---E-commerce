import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const u = await login(phone, password);
      if (u.role !== 'admin') {
        setError('This account does not have admin access.');
        return;
      }
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  }

  return (
    <div className="min-h-screen bg-admin-bg flex items-center justify-center px-6">
      <form onSubmit={submit} className="bg-paper p-10 w-full max-w-[380px] flex flex-col gap-4">
        <div className="text-center mb-2">
          <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1">Shajduar Admin</div>
          <h1 className="font-display font-semibold text-[24px]">Operator login</h1>
        </div>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Admin phone"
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
        <button type="submit" className="bg-ink text-white py-3 text-[13px] tracking-[0.14em] uppercase hover:bg-terracotta transition-shajduar">
          Log in
        </button>
      </form>
    </div>
  );
}
