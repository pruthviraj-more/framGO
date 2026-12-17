import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Lock, Mail, User, Phone, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { registerSchema } from '../utils/validation';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { addToast } = useToast();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [discipline, setDiscipline] = useState<'crossfit' | 'powerlifting' | 'running' | 'hyrox' | 'bodybuilding' | 'all'>('crossfit');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = registerSchema.safeParse({
      firstName,
      lastName,
      email,
      phone,
      password,
      discipline,
      termsAccepted,
    });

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
      await register({
        firstName,
        lastName,
        email,
        phone,
        password,
        discipline,
        termsAccepted: true,
      });
      addToast('success', 'Account Created', 'Welcome to Kinetic Lab. You got 100 reward points.');
      navigate('/account');
    } catch {
      setErrors({ general: 'Could not create your account. This email may already be in use.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full bg-surface-card rounded-lg border border-surface-border p-8 space-y-6 shadow-xl">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 bg-onyx mx-auto flex items-center justify-center rounded">
            <Zap className="w-5 h-5 text-lime-primary" />
          </div>
          <h1 className="font-sans font-black text-2xl uppercase tracking-tight text-onyx">
            Create Your Account
          </h1>
          <p className="font-mono text-xs text-surface-textMuted">
            Create an account to track orders, save items, and earn reward points.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
          {errors.general && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-xs font-mono">
              {errors.general}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block uppercase font-bold text-onyx mb-1">First Name:</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Marcus"
                className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx focus:outline-none"
              />
              {errors.firstName && <p className="text-red-600 text-[11px] mt-0.5">{errors.firstName}</p>}
            </div>
            <div>
              <label className="block uppercase font-bold text-onyx mb-1">Last Name:</label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Vance"
                className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx focus:outline-none"
              />
              {errors.lastName && <p className="text-red-600 text-[11px] mt-0.5">{errors.lastName}</p>}
            </div>
          </div>

          <div>
            <label className="block uppercase font-bold text-onyx mb-1">Email:</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="athlete@domain.com"
              className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx focus:outline-none"
            />
            {errors.email && <p className="text-red-600 text-[11px] mt-0.5">{errors.email}</p>}
          </div>

          <div>
            <label className="block uppercase font-bold text-onyx mb-1">Phone Number (For Order Texts):</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (512) 000-0000"
              className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx focus:outline-none"
            />
            {errors.phone && <p className="text-red-600 text-[11px] mt-0.5">{errors.phone}</p>}
          </div>

          <div>
            <label className="block uppercase font-bold text-onyx mb-1">Main Training Focus:</label>
            <select
              value={discipline}
              onChange={(e) => setDiscipline(e.target.value as any)}
              className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx font-mono text-xs focus:border-onyx uppercase"
            >
              <option value="crossfit">CrossFit / Functional Fitness</option>
              <option value="powerlifting">Powerlifting & Strength</option>
              <option value="running">Endurance Running / Track</option>
              <option value="hyrox">HYROX & Multi-Discipline</option>
              <option value="bodybuilding">Hypertrophy & Bodybuilding</option>
              <option value="all">General Conditioning</option>
            </select>
          </div>

          <div>
            <label className="block uppercase font-bold text-onyx mb-1">Password (At least 8 characters):</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx focus:outline-none"
            />
            {errors.password && <p className="text-red-600 text-[11px] mt-0.5">{errors.password}</p>}
          </div>

          <div className="pt-2">
            <label className="flex items-start gap-2 cursor-pointer text-onyx">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 rounded border-surface-border text-onyx focus:ring-lime-primary h-4 w-4"
              />
              <span className="leading-snug">
                I accept the Kinetic Lab <Link to="/policies/terms" className="underline font-bold">Terms of Service</Link> and agree to follow the product and safety guidelines.
              </span>
            </label>
            {errors.termsAccepted && <p className="text-red-600 text-[11px] mt-0.5">{errors.termsAccepted}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-lime-primary text-onyx hover:bg-lime-hover disabled:opacity-50 py-3.5 rounded font-mono text-xs uppercase font-black tracking-wider flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <span>{isLoading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-surface-border text-xs font-mono text-surface-textMuted">
          <span>Already have an account? </span>
          <Link to="/login" className="font-bold text-onyx underline hover:text-lime-dim">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

