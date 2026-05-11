import React from 'react';
import { Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-dynamic-gradient relative overflow-hidden flex flex-col font-sans">
      <div className="absolute inset-0 bg-grid pointer-events-none" />
      
      {/* Header */}
      <header className="relative z-50 px-6 py-6 md:px-10 max-w-7xl mx-auto w-full">
        <Link to="/" className="flex items-center gap-2 hover:scale-105 transition-transform duration-300 w-fit">
          <Ticket className="text-primary w-8 h-8" />
          <span className="font-extrabold text-2xl text-primary tracking-tight">CRM-Retail</span>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center px-4 py-8 relative z-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full py-8 flex flex-col items-center gap-4 mt-auto">
        <div className="flex gap-6 text-sm text-slate-500">
          <a href="#" className="hover:text-secondary transition-colors transition-all duration-200">Privacy Policy</a>
          <a href="#" className="hover:text-secondary transition-colors transition-all duration-200">Terms of Service</a>
          <a href="#" className="hover:text-secondary transition-colors transition-all duration-200">Help Center</a>
        </div>
        <p className="text-xs text-slate-400">© 2024 CTicket. All rights reserved.</p>
      </footer>

      {/* Decorative Blobs */}
      <div className="fixed top-1/4 -left-20 w-80 h-80 bg-primary-light/5 rounded-full blur-[100px] -z-10" />
      <div className="fixed bottom-1/4 -right-20 w-80 h-80 bg-cyan-400/5 rounded-full blur-[100px] -z-10" />
    </div>
  );
}
