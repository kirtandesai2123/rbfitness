import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login } from '../api/auth';
import toast from 'react-hot-toast';
import { FaLock, FaEnvelope, FaArrowLeft, FaShieldAlt } from 'react-icons/fa';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await login({ email, password });
      const { token, user } = res.data;

      if (user.role !== 'admin') {
        toast.error('Access restricted to RB Fitness management.');
        return;
      }

      loginUser(token, user);
      toast.success(`Welcome back, ${user.name}!`);
      navigate('/admin/dashboard');
    } catch (err) {
      const msg = err.response?.data?.error || 'Invalid admin credentials.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-16 bg-gradient-to-b from-glacier-200 via-glacier-100 to-[#E2F3F9] flex flex-col justify-center items-center px-4 relative">
      <div className="relative z-10 w-full max-w-md">
        {/* Back to Website link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-heading font-extrabold text-navy hover:text-glacier-700 transition-colors mb-6"
        >
          <FaArrowLeft size={12} />
          Back to Public Website
        </Link>

        {/* Card */}
        <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-2xl border-2 border-glacier-300">
          <div className="text-center mb-8">
            <div className="inline-block p-1.5 rounded-2xl bg-black border border-white/15 mx-auto mb-3 shadow-md">
              <img src="/assets/logo.png" alt="RB Fitness" className="h-12 w-auto object-contain mx-auto" />
            </div>
            <span className="badge-lemon mb-2">Management Portal</span>
            <h1 className="font-heading font-black text-2xl text-navy mt-1">Admin Sign In</h1>
            <p className="text-xs text-navy/70 mt-1 font-medium">
              Authorized access for RB Fitness owners & coaches
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase font-heading font-bold text-navy mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-glacier-600 pointer-events-none">
                  <FaEnvelope size={14} />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@rbfitness.com"
                  className="w-full bg-glacier-light/30 pl-10 pr-4 py-2.5 text-sm text-navy border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon focus:border-navy outline-none font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase font-heading font-bold text-navy mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-glacier-600 pointer-events-none">
                  <FaLock size={14} />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-glacier-light/30 pl-10 pr-4 py-2.5 text-sm text-navy border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon focus:border-navy outline-none font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-lemon text-xs py-3 mt-3 shadow-md font-heading font-bold"
            >
              {loading ? 'Authenticating...' : 'Sign In to Management Portal'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-glacier-200 text-center text-[11px] text-navy/60 font-medium">
            RB Fitness • Atmiya Complex, Gandevi • Protected by Rate Limiting
          </div>
        </div>
      </div>
    </div>
  );
}
