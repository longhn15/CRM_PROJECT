import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { z } from 'zod';
import { useAuthStore } from '../stores/authStore';
import authApi from '../services/authApi';

const loginSchema = z.object({
  username: z.string().min(1, 'Vui lòng nhập tên đăng nhập'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự')
});

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState<{ username?: string; password?: string }>({});

  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setValidationErrors({});

    const result = loginSchema.safeParse({ username, password });
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setValidationErrors({
        username: fieldErrors.username?.[0],
        password: fieldErrors.password?.[0],
      });
      setIsLoading(false);
      return;
    }

    try {
      const response = await authApi.login(username, password);
      const authState = useAuthStore.getState();
      authState.setAccessToken(response.accessToken);
      authState.setRefreshToken(response.refreshToken);

      const user = await authApi.getMe();
      login(user, response.accessToken, response.refreshToken);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-surface font-inter text-on-surface antialiased relative z-0">
      {/* Background Decorative Element */}
      <div className="fixed top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[5%] w-[40%] h-[40%] bg-primary-container/5 rounded-full blur-[120px]"></div>
        <div className="absolute -bottom-[10%] -right-[5%] w-[40%] h-[40%] bg-tertiary-container/5 rounded-full blur-[120px]"></div>
      </div>

      {/* Logo Section */}
      <div className="mb-10 text-center">
        <div className="inline-flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary-container flex items-center justify-center shadow-lg shadow-primary-container/20">
            <span className="material-symbols-outlined text-white text-3xl">architecture</span>
          </div>
          <h1 className="font-be-vietnam font-bold text-2xl tracking-tight text-on-surface">Architect CRM</h1>
        </div>
      </div>

      {/* Auth Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[420px] bg-white p-8 rounded-xl shadow-[0_32px_64px_-12px_rgba(11,28,48,0.06)] border border-outline-variant/10"
      >
        <header className="mb-8">
          <h2 className="font-be-vietnam font-bold text-2xl text-on-surface tracking-tight">Chào mừng trở lại</h2>
          <p className="text-on-surface/70 mt-1 text-sm">Nhập thông tin của bạn để truy cập hệ thống</p>
        </header>

        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Username Field */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-on-surface/80 font-inter" htmlFor="username">Tên đăng nhập</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline">
                <span className="material-symbols-outlined text-[20px]">person</span>
              </div>
              <input
                id="username"
                name="username"
                type="text"
                placeholder="nguyen.van.a"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (validationErrors.username) setValidationErrors(prev => ({ ...prev, username: undefined }));
                }}
                className={`block w-full pl-10 pr-4 py-3 bg-surface-container-low border-none focus:ring-2 focus:bg-white transition-all rounded-lg text-on-surface placeholder:text-outline/60 text-sm outline-none ring-1 ${validationErrors.username ? 'ring-error-brand focus:ring-error-brand/20' : 'ring-outline-variant/30 focus:ring-primary-brand/20'}`}
              />
            </div>
            {validationErrors.username && (
              <p className="text-error-brand text-xs font-medium">{validationErrors.username}</p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-semibold text-on-surface/80 font-inter" htmlFor="password">Mật khẩu</label>
              <Link to="/forgot-password" className="text-xs font-medium text-primary-brand hover:underline transition-all">Quên mật khẩu?</Link>
            </div>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline">
                <span className="material-symbols-outlined text-[20px]">lock</span>
              </div>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (validationErrors.password) setValidationErrors(prev => ({ ...prev, password: undefined }));
                }}
                className={`block w-full pl-10 pr-10 py-3 bg-surface-container-low border-none focus:ring-2 focus:bg-white transition-all rounded-lg text-on-surface placeholder:text-outline/60 text-sm outline-none ring-1 ${validationErrors.password ? 'ring-error-brand focus:ring-error-brand/20' : 'ring-outline-variant/30 focus:ring-primary-brand/20'}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-outline hover:text-on-surface/80 transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
            {validationErrors.password && (
              <p className="text-error-brand text-xs font-medium">{validationErrors.password}</p>
            )}
          </div>

          {error && (
            <div className="text-error-brand text-sm text-center">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 bg-primary-container text-white font-semibold rounded-lg shadow-md hover:bg-primary-brand transition-all active:scale-[0.98] flex items-center justify-center gap-2 group border-t border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="font-inter">{isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}</span>
            {!isLoading && <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">arrow_forward</span>}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-outline-variant/20 flex items-center justify-center">
          <p className="text-xs text-on-surface/80">Chưa có tài khoản? <a href="#" className="text-primary-brand font-semibold hover:underline">Liên hệ quản trị viên</a></p>
        </div>
      </motion.div>

      {/* Footer */}
      <footer className="mt-12 flex flex-col md:flex-row items-center gap-6 text-xs text-outline font-medium tracking-wide">
        <div className="flex items-center gap-4">
          <a href="#" className="whitespace-nowrap hover:text-primary-brand transition-colors flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">help_outline</span>
            Trợ giúp
          </a>
          <span className="w-1 h-1 rounded-full bg-outline-variant shrink-0"></span>
          <a href="#" className="whitespace-nowrap hover:text-primary-brand transition-colors">Điều khoản</a>
          <span className="w-1 h-1 rounded-full bg-outline-variant shrink-0"></span>
          <a href="#" className="whitespace-nowrap hover:text-primary-brand transition-colors">Bảo mật</a>
        </div>
        <div className="whitespace-nowrap flex items-center gap-2 bg-surface-container-high/50 px-3 py-1.5 rounded-full border border-outline-variant/20">
          <span className="material-symbols-outlined text-[14px]">language</span>
          <span>Ngôn ngữ: <strong>Tiếng Việt</strong></span>
          <span className="material-symbols-outlined text-[14px]">expand_more</span>
        </div>
      </footer>
    </main>
  );
}
