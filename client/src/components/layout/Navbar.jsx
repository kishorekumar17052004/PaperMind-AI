import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Library, MessageSquare, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/library', label: 'Library', icon: Library },
    { to: '/history', label: 'Conversations', icon: MessageSquare },
  ];

  // Derive initial for avatar circle
  const displayName = user?.name || user?.email || 'User';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-borderColor bg-surface/95 backdrop-blur-md">
      <div className="w-full px-4 sm:px-8 lg:px-10 h-16 flex items-center justify-between">
        {/* Brand Lockup */}
        <Link
          to={isAuthenticated ? '/dashboard' : '/'}
          className="flex items-center gap-3.5 group focus:outline-none"
        >
          <img
            src="/favicon.svg"
            alt="PaperMind AI Logo"
            className="h-9 w-9 rounded-md shadow-xs transition-transform group-hover:scale-105 shrink-0"
          />
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-lg tracking-tight text-textColor">
              PaperMind
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-xs bg-brand-50 text-brand-700 border border-brand-200 uppercase tracking-wider">
              AI
            </span>
          </div>
        </Link>

        {/* Navigation & User Controls */}
        {isAuthenticated ? (
          <div className="flex items-center gap-3 sm:gap-6">
            {/* Primary Nav Links */}
            <nav className="flex items-center gap-1 sm:gap-2">
              {navLinks.map(({ to, label, icon: Icon }) => {
                const active = location.pathname.startsWith(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-sm text-xs font-semibold tracking-wide transition-all ${
                      active
                        ? 'bg-brand-50 text-brand-700 border border-brand-200/80 shadow-2xs'
                        : 'text-mutedText hover:text-textColor hover:bg-black/5'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="h-5 w-[1px] bg-borderColor/80" />

            {/* User Profile & Logout */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="h-8 w-8 rounded-full bg-brand-700 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0"
                  title={displayName}
                >
                  {initial}
                </div>
                <span className="hidden lg:inline text-xs font-semibold text-textColor max-w-[140px] truncate">
                  {displayName}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-xs font-semibold text-mutedText hover:text-statusDanger px-2.5 py-1.5 rounded-sm hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors"
                title="Sign out of PaperMind AI"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-xs font-semibold text-mutedText hover:text-textColor px-3.5 py-2 rounded-sm hover:bg-black/5 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-xs font-semibold bg-brand-700 text-white hover:bg-brand-500 px-4 py-2 rounded-sm shadow-xs transition-colors"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
