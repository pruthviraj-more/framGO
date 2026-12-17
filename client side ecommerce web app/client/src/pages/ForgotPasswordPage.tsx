import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle2, Zap } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const ForgotPasswordPage: React.FC = () => {
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [dispatched, setDispatched] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setDispatched(true);
    addToast('success', 'Reset Link Sent', 'We sent a password reset link to your email.');
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-surface-card rounded-lg border border-surface-border p-8 space-y-6 shadow-xl">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 bg-onyx mx-auto flex items-center justify-center rounded">
            <Zap className="w-5 h-5 text-lime-primary" />
          </div>
          <h1 className="font-sans font-black text-2xl uppercase tracking-tight text-onyx">
            Reset Password
          </h1>
          <p className="font-mono text-xs text-surface-textMuted">
            Enter your email and we will send you a link to reset your password.
          </p>
        </div>

        {dispatched ? (
          <div className="p-4 bg-emerald-50 border border-emerald-300 rounded text-center space-y-3 font-mono text-xs">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <h4 className="font-bold text-emerald-950 uppercase">Reset Link Sent</h4>
            <p className="text-surface-textMuted font-sans">
              We sent a reset link to <span className="font-bold text-onyx">{email}</span>. Click the link in that email to set a new password.
            </p>
            <Link
              to="/login"
              className="inline-block bg-onyx text-white px-5 py-2 rounded uppercase font-bold"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            <div>
              <label className="block uppercase font-bold text-onyx mb-1">Email:</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-surface-textMuted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="athlete@domain.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-lime-primary text-onyx hover:bg-lime-hover py-3.5 rounded font-mono text-xs uppercase font-black tracking-wider flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>SEND RESET LINK</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        <div className="text-center pt-2 border-t border-surface-border text-xs font-mono text-surface-textMuted">
          <Link to="/login" className="font-bold text-onyx underline hover:text-lime-dim">
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

