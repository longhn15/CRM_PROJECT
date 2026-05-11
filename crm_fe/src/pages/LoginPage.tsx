import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import { motion } from 'motion/react';
import { useAuthStore } from '../stores/authStore';
import authApi from '../services/authApi';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await authApi.login(username, password);
      const authState = useAuthStore.getState();
      authState.setAccessToken(response.accessToken);
      authState.setRefreshToken(response.refreshToken);

      const user = await authApi.getMe();
      login(user, response.accessToken, response.refreshToken);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[480px] glass-card rounded-[32px] p-8 md:p-10"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Welcome back</h1>
          <p className="text-slate-500">Enter your details to access your account</p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600 ml-1" htmlFor="username">Username</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
              <input 
                id="username"
                type="text" 
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-14 pl-12 pr-4 bg-slate-100/50 border-transparent rounded-xl focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600 ml-1" htmlFor="password">Password</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
              <input 
                id="password"
                type={showPassword ? "text" : "password"} 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-14 pl-12 pr-12 bg-slate-100/50 border-transparent rounded-xl focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input type="checkbox" className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary/20 cursor-pointer" />
              <span className="text-sm text-slate-500 group-hover:text-slate-700 transition-colors">Remember me</span>
            </label>
            <Link to="/reset-password" name="forgot-password" className="text-sm font-semibold text-secondary hover:underline">Forgot password?</Link>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full h-14 pink-gradient text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="flex items-center gap-4 my-8">
          <div className="flex-grow h-px bg-slate-200" />
          <span className="text-sm text-slate-400">Or login with</span>
          <div className="flex-grow h-px bg-slate-200" />
        </div>

        <button className="w-full h-14 flex items-center justify-center gap-3 border border-slate-200 bg-white/50 hover:bg-white rounded-xl transition-all duration-300">
          <img src="https://lh3.googleusercontent.com/COHKRBRvYt9zS62pCHX83jIsXIsif6_O-c4GZisL-0z_FSTlqit8TETz.jpeg" alt="Google" className="w-5 h-5" />
          <span className="font-bold text-slate-700">Continue with Google</span>
        </button>

        <div className="text-center mt-8">
          <p className="text-slate-500">
            Don't have an account? <Link to="/signup" className="text-primary font-bold hover:underline ml-1">Sign up</Link>
          </p>
        </div>
      </motion.div>
    </AuthLayout>
  );
}
