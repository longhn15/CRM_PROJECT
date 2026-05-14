import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from '../components/Toast';
import authApi from '../services/authApi';

interface FormErrors {
  email?: string;
  otp?: string;
  password?: string;
  confirmPassword?: string;
}

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  // State
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [flowId, setFlowId] = useState<string | null>(null);

  // Form data
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Email validation
  const validateEmail = (emailToCheck: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailToCheck);
  };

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

  // Step 1: Send OTP
  const handleSendCode = async () => {
    // Validate
    const newErrors: FormErrors = {};
    if (!email.trim()) {
      newErrors.email = 'Email không được để trống';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Email không đúng định dạng';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const response = await authApi.forgotPassword(email);
      setFlowId(response.flow);
      addToast('success', 'Thành công', 'Mã OTP đã được gửi tới email của bạn');
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || 'Không thể gửi mã OTP. Vui lòng kiểm tra email.';
      addToast('error', 'Lỗi', errorMessage);
      setErrors({ email: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Continue to verify OTP
  const handleContinueToOtp = async () => {
    const newErrors: FormErrors = {};
    if (!otp.trim()) {
      newErrors.otp = 'Mã OTP không được để trống';
    } else if (otp.length !== 6 || !/^\d+$/.test(otp)) {
      newErrors.otp = 'Mã OTP phải có 6 chữ số';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (!flowId) {
      addToast('error', 'Lỗi', 'Vui lòng gửi mã OTP trước');
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await authApi.verifyOtp(flowId, otp);
      addToast('success', 'Thành công', 'Xác thực mã OTP thành công');
      setStep(2);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Mã OTP không hợp lệ';
      addToast('error', 'Lỗi', errorMessage);
      setErrors({ otp: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Reset password
  const handleResetPassword = async () => {
    const newErrors: FormErrors = {};

    if (!password.trim()) {
      newErrors.password = 'Mật khẩu không được để trống';
    } else if (password.length < 6) {
      newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
    }

    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = 'Xác nhận mật khẩu không được để trống';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (!flowId) {
      addToast('error', 'Lỗi', 'Vui lòng thực hiện từ đầu');
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await authApi.resetPassword(flowId, password, confirmPassword);
      addToast(
        'success',
        'Thành công',
        'Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.'
      );
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Không thể đặt lại mật khẩu';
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
          <h2 className="font-be-vietnam font-bold text-2xl text-on-surface tracking-tight mb-2">Quên mật khẩu</h2>
          <p className="text-on-surface/70 text-sm">
            {step === 1
              ? 'Nhập email để nhận mã xác nhận và tiếp tục.'
              : 'Vui lòng chọn một mật khẩu mạnh để bảo vệ tài khoản.'}
          </p>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="flex items-center gap-2">
            {step === 1 ? (
              <div className="w-7 h-7 rounded-full bg-primary-container text-white flex items-center justify-center font-bold text-sm">
                1
              </div>
            ) : (
              <div className="w-7 h-7 rounded-full bg-green-500 text-white flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]">check</span>
              </div>
            )}
            <span className={`text-xs font-semibold ${step === 1 ? 'text-primary-brand' : 'text-outline'}`}>
              Xác thực
            </span>
          </div>
          <div className="h-px w-6 bg-outline-variant/50" />
          <div className={`flex items-center gap-2 ${step === 1 ? 'opacity-50' : ''}`}>
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-sm ${
                step === 2 ? 'bg-primary-container text-white' : 'bg-surface-container-high text-outline'
              }`}
            >
              2
            </div>
            <span className={`text-xs font-semibold ${step === 2 ? 'text-primary-brand' : 'text-outline'}`}>
              Đặt lại
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-5"
            >
              {/* Email Input */}
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-on-surface/80 font-inter">Địa chỉ Email</label>
                <div className="relative group flex items-center gap-2">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline">
                      <span className="material-symbols-outlined text-[20px]">mail</span>
                    </div>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrors({ ...errors, email: undefined });
                      }}
                      disabled={flowId !== null}
                      className={`block w-full pl-10 pr-4 py-3 bg-surface-container-low border-none focus:ring-2 focus:bg-white transition-all rounded-lg text-on-surface placeholder:text-outline/60 text-sm outline-none ring-1 disabled:opacity-50 disabled:cursor-not-allowed ${
                        errors.email ? 'ring-error-brand focus:ring-error-brand/20' : 'ring-outline-variant/30 focus:ring-primary-brand/20'
                      }`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSendCode}
                    disabled={loading || flowId !== null}
                    className="shrink-0 h-[46px] px-4 rounded-lg bg-primary-container/10 text-primary-brand font-semibold hover:bg-primary-container/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 border border-primary-container/10 text-sm"
                  >
                    {loading && <span className="material-symbols-outlined text-[16px] animate-spin">refresh</span>}
                    {flowId ? 'Đã gửi' : 'Gửi mã'}
                  </button>
                </div>
                {errors.email && <p className="text-error-brand text-xs font-medium mt-1">{errors.email}</p>}
              </div>

              {/* OTP Input */}
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-on-surface/80 font-inter">Mã xác nhận</label>
                <input
                  type="text"
                  placeholder="Nhập 6 số"
                  value={otp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setOtp(value);
                    setErrors({ ...errors, otp: undefined });
                  }}
                  disabled={!flowId}
                  maxLength={6}
                  className={`block w-full py-3 bg-surface-container-low border-none focus:ring-2 focus:bg-white transition-all rounded-lg text-on-surface placeholder:text-outline/60 text-sm outline-none ring-1 text-center tracking-[0.5em] font-medium disabled:opacity-50 disabled:cursor-not-allowed ${
                    errors.otp ? 'ring-error-brand focus:ring-error-brand/20' : 'ring-outline-variant/30 focus:ring-primary-brand/20'
                  }`}
                />
                {errors.otp && <p className="text-error-brand text-xs font-medium text-center mt-1">{errors.otp}</p>}
              </div>

              <button
                onClick={handleContinueToOtp}
                disabled={loading || !flowId || otp.length !== 6}
                className="w-full mt-2 py-3.5 px-4 bg-primary-container text-white font-semibold rounded-lg shadow-md hover:bg-primary-brand transition-all active:scale-[0.98] flex items-center justify-center gap-2 group border-t border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading && <span className="material-symbols-outlined text-[16px] animate-spin">refresh</span>}
                <span className="font-inter">Tiếp tục</span>
                {!loading && <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">arrow_forward</span>}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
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
                    className={`block w-full pl-10 pr-10 py-3 bg-surface-container-low border-none focus:ring-2 focus:bg-white transition-all rounded-lg text-on-surface placeholder:text-outline/60 text-sm outline-none ring-1 ${
                      errors.password ? 'ring-error-brand focus:ring-error-brand/20' : 'ring-outline-variant/30 focus:ring-primary-brand/20'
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
                          className={`flex-1 rounded-full transition-colors ${
                            i < passwordStrength ? (
                              passwordStrength < 2 ? 'bg-error-brand' : passwordStrength < 4 ? 'bg-amber-400' : 'bg-green-500'
                            ) : 'bg-surface-container-highest'
                          }`}
                        />
                      ))}
                    </div>
                    <span className={`text-[11px] font-medium ${
                      passwordStrength < 2 ? 'text-error-brand' : passwordStrength < 4 ? 'text-amber-600' : 'text-green-600'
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
                    className={`block w-full pl-10 pr-10 py-3 bg-surface-container-low border-none focus:ring-2 focus:bg-white transition-all rounded-lg text-on-surface placeholder:text-outline/60 text-sm outline-none ring-1 ${
                      errors.confirmPassword ? 'ring-error-brand focus:ring-error-brand/20' : 'ring-outline-variant/30 focus:ring-primary-brand/20'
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
                onClick={handleResetPassword}
                disabled={loading || !password || !confirmPassword}
                className="w-full mt-2 py-3.5 px-4 bg-primary-container text-white font-semibold rounded-lg shadow-md hover:bg-primary-brand transition-all active:scale-[0.98] flex items-center justify-center gap-2 group border-t border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading && <span className="material-symbols-outlined text-[16px] animate-spin">refresh</span>}
                <span className="font-inter">Đặt lại mật khẩu</span>
                <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">lock_reset</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 pt-6 border-t border-outline-variant/20 flex items-center justify-center">
          <Link
            to="/login"
            className="flex items-center gap-1.5 text-sm font-semibold text-on-surface/70 hover:text-primary-brand transition-colors group"
          >
            <span className="material-symbols-outlined text-[18px] group-hover:-translate-x-1 transition-transform">arrow_back</span>
            Quay lại Đăng nhập
          </Link>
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
