import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, Search, User, Menu, X, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  onOpenSearch: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSearch }) => {
  const navigate = useNavigate();
  const { totalQuantity, openDrawer } = useCart();
  const { totalWishlistCount } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>

      {/* Main Sticky Navigation */}
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          isScrolled
            ? 'bg-surface-card/95 backdrop-blur-md shadow-sm border-b border-surface-border'
            : 'bg-surface-card border-b border-surface-border'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
          {/* Mobile menu button */}
          <div className="flex items-center xl:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 text-onyx hover:text-lime-dim rounded-md"
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>

          {/* Brand Logo */}
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 bg-onyx flex items-center justify-center rounded group-hover:bg-lime-primary transition-colors">
                <Zap className="w-5 h-5 text-lime-primary group-hover:text-onyx transition-colors" />
              </div>
              <div className="flex flex-col">
                <span className="font-sans font-black text-lg sm:text-xl tracking-tighter uppercase text-onyx leading-none whitespace-nowrap">
                  KINETIC<span className="text-lime-primary drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">LAB</span>
                </span>
                <span className="hidden sm:block font-mono text-[9px] tracking-widest text-surface-textMuted uppercase font-bold whitespace-nowrap">
                  TRAINING GEAR &amp; SUPPLEMENTS
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex flex-1 min-w-0 items-center justify-center gap-2 2xl:gap-3">
            <Link
              to="/shop"
              className="whitespace-nowrap text-xs font-bold tracking-tight uppercase text-onyx hover:text-lime-dim hover:underline underline-offset-8 transition-colors"
            >
              Shop All
            </Link>
            <Link
              to="/category/supplements"
              className="whitespace-nowrap text-xs font-bold tracking-tight uppercase text-onyx hover:text-lime-dim hover:underline underline-offset-8 transition-colors"
            >
              Supplements
            </Link>
            <Link
              to="/category/apparel"
              className="whitespace-nowrap text-xs font-bold tracking-tight uppercase text-onyx hover:text-lime-dim hover:underline underline-offset-8 transition-colors"
            >
              Gym Wear
            </Link>
            <Link
              to="/category/hardware"
              className="whitespace-nowrap text-xs font-bold tracking-tight uppercase text-onyx hover:text-lime-dim hover:underline underline-offset-8 transition-colors"
            >
              Hardware
            </Link>
            <Link
              to="/category/accessories"
              className="whitespace-nowrap text-xs font-bold tracking-tight uppercase text-onyx hover:text-lime-dim hover:underline underline-offset-8 transition-colors"
            >
              Accessories
            </Link>
            <Link
              to="/shop?filter=new"
              className="whitespace-nowrap text-xs font-bold tracking-tight uppercase text-lime-dim bg-lime-light/60 px-2 py-1 rounded border border-lime-primary/40 hover:bg-lime-light transition-colors flex items-center gap-1"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-onyx" />
              New products
            </Link>
            <Link
              to="/about"
              className="whitespace-nowrap text-xs font-bold tracking-tight uppercase text-surface-textMuted hover:text-onyx transition-colors"
            >
              Our standards
            </Link>
          </nav>

          {/* Utility Action Icons */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Search shortcut button */}
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex items-center gap-2 px-2 sm:px-3 py-2 text-xs font-mono uppercase bg-surface-dim hover:bg-surface-borderLight rounded border border-surface-border transition-colors text-onyx"
              aria-label="Search catalog"
            >
              <Search className="w-4 h-4 text-surface-textMuted" />
              <span className="hidden md:inline font-semibold">Search</span>
              <kbd className="hidden 2xl:inline-block px-1.5 py-0.5 text-[10px] bg-surface-card border border-surface-border rounded font-mono text-surface-textMuted">
                ⌘K
              </kbd>
            </button>

            {/* Wishlist / Hardware Locker */}
            <Link
              to="/account?tab=locker"
              className="hidden sm:block relative p-2.5 text-onyx hover:bg-surface-dim rounded transition-colors"
              aria-label="View saved items"
              title="Saved items (wishlist)"
            >
              <Heart className="w-5 h-5" />
              {totalWishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-onyx text-lime-primary text-[10px] font-mono font-bold rounded-full flex items-center justify-center">
                  {totalWishlistCount}
                </span>
              )}
            </Link>

            {/* Athlete Account / Login */}
            <button
              type="button"
              onClick={() => navigate(isAuthenticated ? '/account' : '/login')}
              className="hidden sm:flex items-center gap-2 p-2 sm:px-3 sm:py-2 text-onyx hover:bg-surface-dim rounded border border-transparent hover:border-surface-border transition-colors"
              aria-label="My account"
            >
              <div className="w-6 h-6 rounded-full bg-onyx text-surface-dim flex items-center justify-center font-mono text-xs font-bold">
                {isAuthenticated && user ? user.firstName.charAt(0) : <User className="w-3.5 h-3.5" />}
              </div>
              <span className="hidden 2xl:inline text-xs font-mono uppercase font-semibold">
                {isAuthenticated && user ? user.firstName : 'Account'}
              </span>
            </button>

            {/* Cart Button (Opens Slide-over Drawer) */}
            <button
              type="button"
              onClick={openDrawer}
              className="relative flex items-center gap-2 bg-onyx text-white hover:bg-onyx-card px-3.5 py-2 rounded transition-colors"
              aria-label="Shopping bag"
            >
              <ShoppingBag className="w-5 h-5 text-lime-primary" />
              <span className="hidden sm:inline font-mono text-xs font-bold uppercase tracking-wider">
                Bag
              </span>
              <span className="w-5 h-5 bg-lime-primary text-onyx text-xs font-mono font-black rounded flex items-center justify-center">
                {totalQuantity}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div
            className="fixed inset-0 bg-onyx/70 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-surface-card p-6 shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-surface-border">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2"
                >
                  <div className="w-7 h-7 bg-onyx flex items-center justify-center rounded">
                    <Zap className="w-4 h-4 text-lime-primary" />
                  </div>
                  <span className="font-black text-lg tracking-tight uppercase text-onyx">
                    KINETIC<span className="text-lime-primary">LAB</span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded text-onyx hover:bg-surface-dim"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col space-y-4">
                <Link
                  to="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-base font-bold uppercase text-onyx hover:text-lime-dim py-2 border-b border-surface-borderLight flex items-center justify-between"
                >
                  <span>Shop All Products</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/category/supplements"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-base font-bold uppercase text-onyx hover:text-lime-dim py-2 border-b border-surface-borderLight flex items-center justify-between"
                >
                  <span>Supplements</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/category/apparel"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-base font-bold uppercase text-onyx hover:text-lime-dim py-2 border-b border-surface-borderLight flex items-center justify-between"
                >
                  <span>Gym & Compression Wear</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/category/hardware"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-base font-bold uppercase text-onyx hover:text-lime-dim py-2 border-b border-surface-borderLight flex items-center justify-between"
                >
                  <span>Gym Equipment</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/category/accessories"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-base font-bold uppercase text-onyx hover:text-lime-dim py-2 border-b border-surface-borderLight flex items-center justify-between"
                >
                  <span>Accessories</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/shop?filter=new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-base font-bold uppercase text-lime-dim py-2 border-b border-surface-borderLight flex items-center justify-between"
                >
                  <span>New products (lab checked)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-base font-bold uppercase text-surface-textMuted py-2 border-b border-surface-borderLight flex items-center justify-between"
                >
                  <span>Our standards and testing</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </nav>
            </div>

            <div className="pt-6 border-t border-surface-border space-y-3">
              {isAuthenticated ? (
                <Link
                  to="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full bg-onyx text-white py-3 rounded font-mono text-xs uppercase font-bold flex items-center justify-center gap-2"
                >
                  <User className="w-4 h-4 text-lime-primary" />
                  My account
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full bg-onyx text-white py-2.5 rounded font-mono text-xs uppercase font-bold text-center"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full bg-lime-primary text-onyx py-2.5 rounded font-mono text-xs uppercase font-bold text-center"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

