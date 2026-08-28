import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Network, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Email atau password salah.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-slate-50 to-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-[440px] flex flex-col items-center">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-18 h-18 bg-indigo-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200"
               style={{ width: 72, height: 72 }}>
            <Network size={36} strokeWidth={2.5} color="white" />
          </div>
          <h1 className="text-3xl font-bold text-indigo-700 mb-1">Inna Connect</h1>
          <p className="text-slate-500 font-light">
            The best solution for your <strong className="text-indigo-700 font-semibold">growing</strong> business.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl p-10 w-full shadow-xl shadow-slate-100 border border-slate-100">
          <h2 className="text-3xl font-bold text-gray-900 mb-1">Welcome back</h2>
          <p className="text-slate-500 text-sm mb-6">Enter your credentials to access the dashboard.</p>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3 text-sm mb-5">
              <AlertCircle size={16} className="shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-slate-500 tracking-widest uppercase mb-2" htmlFor="email">
                Email Address
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  className="w-full pl-11 pr-4 py-3.5 border-[1.5px] border-slate-200 rounded-2xl bg-slate-50 text-gray-900 placeholder-slate-300 outline-none transition-all focus:border-indigo-400 focus:bg-white focus:ring-3 focus:ring-indigo-100"
                  placeholder="name@hotel.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-slate-500 tracking-widest uppercase" htmlFor="password">
                  Password
                </label>
                <a href="#" className="text-xs font-semibold text-indigo-600 hover:underline">Forgot password?</a>
              </div>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  className="w-full pl-11 pr-12 py-3.5 border-[1.5px] border-slate-200 rounded-2xl bg-slate-50 text-gray-900 placeholder-slate-300 outline-none transition-all focus:border-indigo-400 focus:bg-white focus:ring-3 focus:ring-indigo-100"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
                  onClick={() => setShowPass(!showPass)}
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember */}
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="w-5 h-5 rounded-full accent-lime-400 cursor-pointer"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <span className="text-sm text-slate-500">Remember this device</span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-lime-300 hover:bg-lime-400 text-lime-900 font-bold py-3.5 rounded-2xl transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-lime-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-lime-800/30 border-t-lime-800 rounded-full animate-spin" />
              ) : (
                <>Login to Dashboard <ArrowRight size={20} strokeWidth={2.5} /></>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs font-bold text-indigo-400 tracking-widest uppercase mb-1">PRESENTED BY:</p>
          <p className="text-sm font-semibold text-slate-600">Marketing Team — Inna Sindhu Beach Hotel</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
