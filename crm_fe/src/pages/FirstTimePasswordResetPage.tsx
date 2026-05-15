import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { z } from 'zod';
import { useToast } from '../components/Toast';
import authApi from '../services/authApi';

interface FormErrors {
  password?: string;
  confirmPassword?: string;
}

const resetPasswordSchema = z.object({
  password: z.string()
    .min(1, 'Mật khẩu không được để trống')
    .min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
  confirmPassword: z.string()
    .min(1, 'Xác nhận mật khẩu không được để trống')
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Mật khẩu xác nhận không khớp',
  path: ['confirmPassword']
});

export default function FirstTimePasswordResetPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addToast } = useToast();

  const token = searchParams.get('token');

  // State
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  // Form data
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password strength meter
  const getPasswordStrength = (pwd: string): number => {
    if (!pwd) return 0;
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (pwd.length >= 12) strength++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
    if (/\d/.test(pwd)) strength++;
    if (/[!@#$%^&*]/.test(pwd)) strength++;
    return Math.min(strength, 4);
  };

  const passwordStrength = getPasswordStrength(password);

  const handleSubmit = async () => {
    const result = resetPasswordSchema.safeParse({ password, confirmPassword });
    
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors({
        password: fieldErrors.password?.[0],
        confirmPassword: fieldErrors.confirmPassword?.[0]
      });
      return;
    }

    if (!token) {
      addToast('error', 'Lỗi', 'Không tìm thấy mã xác thực (token) trong URL.');
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await authApi.setupPassword(token, password, confirmPassword);

      addToast(
        'success',
        'Thành công',
        'Đổi mật khẩu thành công. Vui lòng đăng nhập lại với mật khẩu mới.'
      );
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Không thể đổi mật khẩu';
      addToast('error', 'Lỗi', errorMessage);
    } finally {
      setLoading(false);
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

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[420px] bg-white p-8 rounded-xl shadow-[0_32px_64px_-12px_rgba(11,28,48,0.06)] border border-outline-variant/10"
      >
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-[28px]">shield_person</span>
          </div>
          <h2 className="font-be-vietnam font-bold text-2xl text-on-surface tracking-tight mb-2">Đổi mật khẩu lần đầu</h2>
          <p className="text-on-surface/70 text-sm">
            Đây là lần đầu tiên bạn đăng nhập. Vui lòng đổi mật khẩu để bảo vệ tài khoản của bạn.
          </p>
        </div>

        <div className="space-y-5">
          {/* Password Input */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-on-surface/80 font-inter">Mật khẩu mới</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline">
                <span className="material-symbols-outlined text-[20px]">lock</span>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors({ ...errors, password: undefined });
                }}
                className={`block w-full pl-10 pr-10 py-3 bg-surface-container-low border-none focus:ring-2 focus:bg-white transition-all rounded-lg text-on-surface placeholder:text-outline/60 text-sm outline-none ring-1 ${errors.password ? 'ring-error-brand focus:ring-error-brand/20' : 'ring-outline-variant/30 focus:ring-primary-brand/20'
                  }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-outline hover:text-on-surface/80 transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
            {errors.password && <p className="text-error-brand text-xs font-medium">{errors.password}</p>}

            {/* Strength Meter */}
            {password && (
              <div className="pt-1.5 space-y-1">
                <div className="flex gap-1 h-1 w-full">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`flex-1 rounded-full transition-colors ${i < passwordStrength ? (
                          passwordStrength < 2 ? 'bg-error-brand' : passwordStrength < 4 ? 'bg-amber-400' : 'bg-green-500'
                        ) : 'bg-surface-container-highest'
                        }`}
                    />
                  ))}
                </div>
                <span className={`text-[11px] font-medium ${passwordStrength < 2 ? 'text-error-brand' : passwordStrength < 4 ? 'text-amber-600' : 'text-green-600'
                  }`}>
                  {passwordStrength === 0 && 'Yếu'}
                  {passwordStrength === 1 && 'Trung bình'}
                  {passwordStrength === 2 && 'Khá tốt'}
                  {passwordStrength === 3 && 'Mạnh'}
                  {passwordStrength === 4 && 'Rất mạnh'}
                </span>
              </div>
            )}
          </div>

          {/* Confirm Password Input */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-on-surface/80 font-inter">Xác nhận mật khẩu mới</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline">
                <span className="material-symbols-outlined text-[20px]">lock_clock</span>
              </div>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrors({ ...errors, confirmPassword: undefined });
                }}
                className={`block w-full pl-10 pr-10 py-3 bg-surface-container-low border-none focus:ring-2 focus:bg-white transition-all rounded-lg text-on-surface placeholder:text-outline/60 text-sm outline-none ring-1 ${errors.confirmPassword ? 'ring-error-brand focus:ring-error-brand/20' : 'ring-outline-variant/30 focus:ring-primary-brand/20'
                  }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-outline hover:text-on-surface/80 transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">{showConfirmPassword ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-error-brand text-xs font-medium">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading || !password || !confirmPassword}
            className="w-full mt-4 py-3.5 px-4 bg-primary-container text-white font-semibold rounded-lg shadow-md hover:bg-primary-brand transition-all active:scale-[0.98] flex items-center justify-center gap-2 group border-t border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading && <span className="material-symbols-outlined text-[16px] animate-spin">refresh</span>}
            <span className="font-inter">Lưu mật khẩu & Đăng nhập</span>
            {!loading && <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">arrow_forward</span>}
          </button>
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
