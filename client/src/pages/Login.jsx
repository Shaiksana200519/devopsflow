import { useState } from 'react';
import { Cloud, ArrowRight } from 'lucide-react';
import api from '../api/axios';

export default function Login({ onAuth }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const { data } = await api.post(endpoint, form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onAuth(data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d14] text-slate-200 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#111722] border border-slate-800 rounded-xl p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-[#0ea5e9] flex items-center justify-center text-white">
            <Cloud className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">DevOpsFlow</h1>
            <p className="text-[11px] uppercase tracking-widest text-slate-400">Cloud Infrastructure</p>
          </div>
        </div>

        <h2 className="text-lg font-semibold text-white mb-1">
          {isRegister ? 'Create your workspace' : 'Sign in to console'}
        </h2>
        <p className="text-sm text-slate-400 mb-6">
          Manage cloud deployments, service health, and live logs.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs text-slate-400 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Shaik Sana"
                className="w-full bg-[#0b0f17] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ea5e9]"
              />
            </div>
          )}
          <div>
            <label className="block text-xs text-slate-400 mb-1">Work Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="engineer@friggacloud.io"
              className="w-full bg-[#0b0f17] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ea5e9]"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full bg-[#0b0f17] border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ea5e9]"
            />
          </div>
          <button
            disabled={loading}
            className="w-full bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-medium py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 transition"
          >
            {loading ? 'Connecting...' : isRegister ? 'Launch Workspace' : 'Open Console'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          {isRegister ? 'Already have an account?' : 'New to DevOpsFlow?'}{' '}
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-[#38bdf8] hover:underline font-medium"
          >
            {isRegister ? 'Sign in' : 'Create account'}
          </button>
        </p>
      </div>
    </div>
  );
}