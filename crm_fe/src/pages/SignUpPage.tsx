import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import { motion } from 'motion/react';

export default function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <AuthLayout>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[480px] glass-card rounded-[32px] p-8 md:p-10"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Create an account</h1>
          <p className="text-slate-500">Join CTicket today and start your journey</p>
        </div>

        <form className="space-y-6">
          <div className="space-y-1">
            <input 
              type="email" 
              placeholder="Email address"
              className="w-full h-14 px-4 bg-slate-100/50 border-transparent rounded-xl focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
            />
          </div>

          <div className="space-y-1 relative">
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Create password"
              className="w-full h-14 px-4 pr-12 bg-slate-100/50 border-transparent rounded-xl focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          <div className="space-y-1 relative">
            <input 
              type={showConfirmPassword ? "text" : "password"} 
              placeholder="Confirm password"
              className="w-full h-14 px-4 pr-12 bg-slate-100/50 border-transparent rounded-xl focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
            />
            <button 
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          <div className="flex items-start gap-3 px-1">
            <input type="checkbox" className="mt-1 w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary/20" />
            <label className="text-sm text-slate-500">
              I agree to the <a href="#" className="text-secondary hover:underline">Terms & Conditions</a> and <a href="#" className="text-secondary hover:underline">Privacy Policy</a>
            </label>
          </div>

          <button className="w-full h-14 pink-gradient text-white rounded-full font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all duration-300">
            Continue
          </button>
        </form>

        <div className="flex items-center gap-4 my-8">
          <div className="flex-grow h-px bg-slate-200" />
          <span className="text-sm text-slate-400">Or sign up with</span>
          <div className="flex-grow h-px bg-slate-200" />
        </div>

        <button className="w-full h-14 flex items-center justify-center gap-3 border border-slate-200 bg-white/50 hover:bg-white rounded-xl transition-all duration-300">
          <img src="https://lh3.googleusercontent.com/COHKRBRvYt9zS62pCHX83jIsXIsif6_O-c4GZisL-0z_FSTlqit8TETz.jpeg" alt="Google" className="w-5 h-5" />
          <span className="font-bold text-slate-700">Continue with Google</span>
        </button>

        <div className="text-center mt-8">
          <p className="text-slate-500">
            Already have an account? <Link to="/login" className="text-primary font-bold hover:underline ml-1">Login</Link>
          </p>
        </div>
      </motion.div>
    </AuthLayout>
  );
}
