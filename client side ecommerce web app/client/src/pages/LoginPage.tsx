import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Zap, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { loginSchema, LoginFormData } from '../utils/validation';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, loginWithDemo } = useAuth();
  const { addToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = loginSchema.safeParse({ email, password, rememberMe });
    if (!result.success) {
      const errMap: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) errMap[err.path[0].toString()] = err.message;
      });
      setErrors(errMap);
      return;
    }

    setIsLoading(true);
    try {
      await login({ email, password, rememberMe });
      addToast('success', 'Signed In', `Welcome back to Kinetic Lab.`);
      navigate('/account');
    } catch {
      setErrors({ general: 'Wrong email or password. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setIsLoading(true);
    try {
      await loginWithDemo();
      addToast('success', 'Signed In with Demo Account', 'You are signed in as Marcus Vance.');
      navigate('/account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-surface-card rounded-lg border border-surface-border p-8 space-y-6 shadow-xl">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 bg-onyx mx-auto flex items-center justify-center rounded">
            <Zap className="w-5 h-5 text-lime-primary" />
          </div>
          <h1 className="font-sans font-black text-2xl uppercase tracking-tight text-onyx">
            Sign In
          </h1>
          <p className="font-mono text-xs text-surface-textMuted">
            Sign in to see your account, active refills, and saved items.
          </p>
        </div>

        {/* Demo Fast Fill Button */}
        <div className="bg-lime-light/60 p-3.5 rounded border border-lime-primary/40 text-center space-y-2">
          <span className="font-mono text-xs font-bold text-lime-dim block">
            Just trying the site?
          </span>
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={isLoading}
            className="w-full bg-onyx text-lime-primary hover:bg-onyx-card py-2.5 rounded font-mono text-xs uppercase font-bold transition-colors"
          >
            Sign In with Demo Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
          {errors.general && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-xs font-mono">
              {errors.general}
            </div>
          )}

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
            {errors.email && <p className="text-red-600 text-[11px] mt-0.5">{errors.email}</p>}
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block uppercase font-bold text-onyx">Password:</label>
              <Link to="/forgot-password" className="text-surface-textMuted hover:text-onyx underline">
                Forgot?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-surface-textMuted" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-surface-textMuted hover:text-onyx"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-red-600 text-[11px] mt-0.5">{errors.password}</p>}
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-onyx">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-surface-border text-onyx focus:ring-lime-primary h-4 w-4"
              />
              <span>Remember me</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-lime-primary text-onyx hover:bg-lime-hover disabled:opacity-50 py-3.5 rounded font-mono text-xs uppercase font-black tracking-wider flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <span>{isLoading ? 'SIGNING IN...' : 'SIGN IN'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-surface-border text-xs font-mono text-surface-textMuted">
          <span>New to Kinetic Lab? </span>
          <Link to="/register" className="font-bold text-onyx underline hover:text-lime-dim">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
};

