import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Zap } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 bg-surface-dim rounded-full mx-auto flex items-center justify-center text-onyx border border-surface-border">
          <AlertTriangle className="w-8 h-8 text-lime-dim" />
        </div>

        <div className="space-y-2">
          <span className="font-mono text-xs uppercase font-bold text-lime-dim bg-lime-light px-2.5 py-1 rounded border border-lime-primary/40 inline-block">
            PAGE NOT FOUND (404)
          </span>
          <h1 className="font-sans font-black text-4xl uppercase tracking-tight text-onyx">
            We Can't Find That Page
          </h1>
          <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
            The page you are looking for does not exist or may have moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="bg-onyx text-lime-primary hover:bg-onyx-card px-6 py-3 rounded font-mono text-xs uppercase font-bold transition-colors"
          >
            Go to Home
          </Link>
          <Link
            to="/shop"
            className="bg-surface-card border border-surface-border text-onyx hover:bg-surface-dim px-6 py-3 rounded font-mono text-xs uppercase font-bold transition-colors"
          >
            Shop All Products
          </Link>
        </div>
      </div>
    </div>
  );
};

