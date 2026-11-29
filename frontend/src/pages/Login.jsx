import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Shield, ArrowRight, Building2, User, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login, loginAsDemo } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const autostart = searchParams.get('autostart');

  const [role, setRole] = useState('agency'); // 'agency' | 'client'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle ?autostart=1 (agency) or ?autostart=client (client)
  useEffect(() => {
    if (autostart === '1' || autostart === 'agency') {
      handleQuickDemo('agency');
    } else if (autostart === 'client') {
      handleQuickDemo('client');
    }
  }, [autostart]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide your work email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const user = await login(email, password, role);
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate(user.role === 'agency' ? '/dashboard' : '/client');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (targetRole) => {
    setLoading(true);
    setError('');
    try {
      const user = await loginAsDemo(targetRole);
      showToast(`Signed in as ${targetRole === 'agency' ? 'Agency Lead (Aarav Mehta)' : 'Client Lead (Sarah Jenkins)'}`, 'success');
      navigate(targetRole === 'agency' ? '/dashboard' : '/client');
    } catch (err) {
      setError('Demo sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="text-2xl font-bold tracking-tight text-slate-900 inline-block mb-2">
          DEALFORGE
        </Link>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Sign In to Your Workspace
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Enter your credentials to access proposals, deal rooms, and contract audit records.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          {/* Account Role Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Select Account Type
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setRole('agency')}
                className={`py-2 px-3 rounded-md transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                  role === 'agency'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 size={13} />
                <span>Agency Account</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('client')}
                className={`py-2 px-3 rounded-md transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                  role === 'client'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User size={13} />
                <span>Client Account</span>
              </button>
            </div>
          </div>

          {/* Quick 1-Click Demo Buttons */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
            <div className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
              Instant Demo Access (No Credentials Required)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemo('agency')}
                disabled={loading}
                className="py-1.5 px-2 rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-[11px] font-semibold transition-colors"
              >
                Sign in as Agency
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('client')}
                disabled={loading}
                className="py-1.5 px-2 rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-[11px] font-semibold transition-colors"
              >
                Sign in as Client
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Work Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight size={14} />
            </button>
          </form>

          <div className="text-center pt-4 border-t border-slate-100 text-xs text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-teal-700 hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
