import React, { useState } from 'react';
import { Mail, ShieldCheck, Lock, Eye, EyeOff, ArrowLeft, Loader } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from '../components/Toast';
import authApi from '../services/authApi';

interface FormErrors {
  email?: string;
  otp?: string;
  password?: string;
  confirmPassword?: string;
}

export default function ResetPasswordPage() {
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
    <AuthLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[480px] glass-card rounded-[32px] p-8 md:p-10"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Reset Password</h1>
          <p className="text-slate-500">
            {step === 1
              ? 'Click Send Code, then please check your inbox and follow the instructions.'
              : 'Please choose a strong password to secure your account.'}
          </p>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="flex items-center gap-2">
            {step === 1 ? (
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                1
              </div>
            ) : (
              <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
            )}
            <span
              className={`text-sm font-bold ${step === 1 ? 'text-primary' : 'text-slate-500'}`}
            >
              Verify Account
            </span>
          </div>
          <div className="h-px w-8 bg-slate-200" />
          <div className={`flex items-center gap-2 ${step === 1 ? 'opacity-50' : ''}`}>
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                step === 2 ? 'bg-primary text-white' : 'bg-slate-200 text-slate-500'
              }`}
            >
              2
            </div>
            <span className={`text-sm font-bold ${step === 2 ? 'text-primary' : 'text-slate-500'}`}>
              Reset Password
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
              className="space-y-6"
            >
              {/* Email Input */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors({ ...errors, email: undefined });
                    }}
                    disabled={flowId !== null}
                    className={`w-full h-14 pl-12 pr-24 bg-slate-100/50 border-transparent rounded-xl focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
                      errors.email ? 'ring-4 ring-red-300' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleSendCode}
                    disabled={loading || flowId !== null}
                    className="absolute right-2 top-2 h-10 px-4 rounded-lg bg-primary/10 text-primary font-bold hover:bg-primary/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {loading ? <Loader className="w-4 h-4 animate-spin" /> : null}
                    {flowId ? 'Sent' : 'Send Code'}
                  </button>
                </div>
                {errors.email && <p className="text-xs text-red-600 ml-1">{errors.email}</p>}
              </div>

              {/* OTP Input */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 ml-1">Verification Code</label>
                <input
                  type="text"
                  placeholder="6-digit code"
                  value={otp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setOtp(value);
                    setErrors({ ...errors, otp: undefined });
                  }}
                  disabled={!flowId}
                  maxLength={6}
                  className={`w-full h-14 px-4 bg-slate-100/50 border-transparent rounded-xl focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all text-center tracking-widest outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
                    errors.otp ? 'ring-4 ring-red-300' : ''
                  }`}
                />
                {errors.otp && <p className="text-xs text-red-600 ml-1">{errors.otp}</p>}
              </div>

              <button
                onClick={handleContinueToOtp}
                disabled={loading || !flowId || otp.length !== 6}
                className="w-full h-14 pink-gradient text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading && <Loader className="w-4 h-4 animate-spin" />}
                Continue
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {/* Password Input */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 ml-1">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrors({ ...errors, password: undefined });
                    }}
                    className={`w-full h-14 pl-12 pr-12 bg-slate-100/50 border-transparent rounded-xl focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none ${
                      errors.password ? 'ring-4 ring-red-300' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-600 ml-1">{errors.password}</p>}

                {/* Strength Meter */}
                {password && (
                  <div className="px-1 space-y-1">
                    <div className="flex gap-1 h-1 w-full">
                      {[0, 1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className={`flex-1 rounded-full transition-colors ${
                            i < passwordStrength ? 'bg-green-500' : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-green-600 font-medium">
                      {passwordStrength === 0 && 'Yếu'}
                      {passwordStrength === 1 && 'Trung bình'}
                      {passwordStrength === 2 && 'Tốt'}
                      {passwordStrength === 3 && 'Mạnh'}
                      {passwordStrength === 4 && 'Rất mạnh'}
                    </span>
                  </div>
                )}
              </div>

              {/* Confirm Password Input */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 ml-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setErrors({ ...errors, confirmPassword: undefined });
                    }}
                    className={`w-full h-14 pl-12 pr-12 bg-slate-100/50 border-transparent rounded-xl focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none ${
                      errors.confirmPassword ? 'ring-4 ring-red-300' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-red-600 ml-1">{errors.confirmPassword}</p>
                )}
              </div>

              <button
                onClick={handleResetPassword}
                disabled={loading || !password || !confirmPassword}
                className="w-full h-14 pink-gradient text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading && <Loader className="w-4 h-4 animate-spin" />}
                Reset Password
                <Lock className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 text-center">
          <Link
            to="/login"
            className="flex items-center justify-center gap-2 text-sm font-bold text-slate-500 hover:text-primary transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Login
          </Link>
        </div>
      </motion.div>
    </AuthLayout>
  );
}
