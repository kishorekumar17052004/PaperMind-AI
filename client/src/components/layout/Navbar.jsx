import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Library, MessageSquare, LogOut, LayoutDashboard } from 'lucide-react';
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

  return (
    <header className="sticky top-0 z-40 w-full border-b border-borderColor bg-surface/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-sm bg-brand-700 text-white flex items-center justify-center font-bold shadow-sm transition-transform group-hover:scale-105">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <span className="font-semibold text-base tracking-tight text-textColor block leading-none">
              PaperMind <span className="text-brand-500 font-bold">AI</span>
            </span>
            <span className="text-[10px] text-mutedText font-medium tracking-wide">
              Read less. Understand more.
            </span>
          </div>
        </Link>

        {/* Links */}
        {isAuthenticated ? (
          <nav className="flex items-center gap-1 sm:gap-2">
            {navLinks.map(({ to, label, icon: Icon }) => {
              const active = location.pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-sm font-medium transition-colors ${
                    active
                      ? 'bg-brand-50 text-brand-700 font-semibold'
                      : 'text-mutedText hover:text-textColor hover:bg-black/5'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              );
            })}

            <div className="h-4 w-[1px] bg-borderColor mx-2" />

            <div className="flex items-center gap-3">
              <span className="hidden md:inline text-xs text-mutedText font-medium">
                {user?.name || user?.email}
              </span>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="flex items-center gap-1 text-xs text-mutedText hover:text-statusDanger p-1.5 rounded-sm hover:bg-red-50 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline font-medium">Logout</span>
              </button>
            </div>
          </nav>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-medium text-textColor hover:text-brand-700 px-3 py-1.5"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-sm font-medium bg-brand-700 text-white hover:bg-brand-500 px-4 py-2 rounded-sm shadow-sm transition-colors"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
