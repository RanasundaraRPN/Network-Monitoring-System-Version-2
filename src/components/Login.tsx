import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { Shield, Activity, RefreshCw, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export const Login: React.FC = () => {
  const { loginAsGuest } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleStart = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await loginAsGuest();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to initialize system session. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans select-none">
      {/* Background glowing gradients for aesthetic depth */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-md bg-[#0d0d0f]/80 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl relative z-10"
      >
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl flex items-center justify-center mb-4 relative">
            <Activity className="w-8 h-8 text-indigo-400 animate-pulse" />
            <div className="absolute -inset-0.5 bg-indigo-500/20 rounded-2xl blur-sm opacity-50 animate-pulse pointer-events-none" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white mb-1">
            NOC<span className="text-indigo-500">//</span>MONITOR
          </h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-indigo-400 font-bold mb-3">
            Operations Center Gateway
          </p>
          <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
            Real-time infrastructure performance logging, uptime tracking, and diagnostic monitoring.
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 flex items-start gap-2"
          >
            <span className="font-bold">ERROR:</span>
            <span>{error}</span>
          </motion.div>
        )}

        <div className="space-y-4">
          <button
            onClick={handleStart}
            disabled={submitting}
            className="w-full h-12 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white font-bold rounded-xl flex items-center justify-center gap-2.5 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none shadow-lg shadow-indigo-500/20 cursor-pointer"
          >
            {submitting ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>Get Started</span>
                <ArrowRight className="w-5 h-5 text-indigo-200" />
              </>
            )}
          </button>
        </div>

        <div className="mt-8 pt-5 border-t border-white/5 flex items-center justify-center gap-2 text-[9px] uppercase tracking-[0.15em] text-slate-500 font-semibold">
          <Shield className="w-3.5 h-3.5 text-indigo-500/70" />
          <span>Active Monitor Security Protocol</span>
        </div>
      </motion.div>
    </div>
  );
};
