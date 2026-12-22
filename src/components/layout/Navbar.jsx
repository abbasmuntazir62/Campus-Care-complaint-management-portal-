import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShieldCheck, LogIn, UserPlus } from 'lucide-react';
import CampusCareLogo from '@/components/common/CampusCareLogo';
import { useAuth } from '@/context/AuthContext';

const NAV_LINKS = [
  { label: 'Home', href: '/#home' },
  { label: 'About', href: '/#about' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Categories', href: '/#categories' },
  { label: 'Contact', href: '/#contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  const dashboardHref =
    role === 'admin' ? '/admin/dashboard' : '/student/dashboard';

  const handleAnchorClick = (href) => {
    setMobileOpen(false);
    if (location.pathname === '/' && href.startsWith('/#')) {
      const id = href.slice(2);
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className="shadow-nav sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="shrink-0 focus:outline-none"
          onClick={() => handleAnchorClick('/#home')}
        >
          <CampusCareLogo compact />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={(e) => {
                if (location.pathname === '/') {
                  e.preventDefault();
                  handleAnchorClick(item.href);
                }
              }}
              className="text-sm font-medium text-slate-600 transition hover:text-royal-600"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {isAuthenticated ? (
            <Link
              to={dashboardHref}
              className="inline-flex items-center gap-2 rounded-xl bg-royal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-royal-500"
            >
              Go to {role === 'admin' ? 'Admin' : 'Student'} Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-royal-600" />
                Admin Login
              </Link>
              <Link
                to="/student/login"
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-navy-900"
              >
                <LogIn className="h-4 w-4" />
                Student Login
              </Link>
              <Link
                to="/student/signup"
                className="inline-flex items-center gap-1.5 rounded-xl bg-royal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-royal-500"
              >
                <UserPlus className="h-4 w-4" />
                Student Signup
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  if (location.pathname === '/') {
                    e.preventDefault();
                    handleAnchorClick(item.href);
                  } else {
                    setMobileOpen(false);
                  }
                }}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-royal-600"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            {isAuthenticated ? (
              <Link
                to={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center rounded-xl bg-royal-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                Open {role === 'admin' ? 'Admin' : 'Student'} Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/student/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-royal-600 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <UserPlus className="h-4 w-4" />
                  Student Signup
                </Link>
                <Link
                  to="/student/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800"
                >
                  <LogIn className="h-4 w-4" />
                  Student Login
                </Link>
                <Link
                  to="/admin/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <ShieldCheck className="h-4 w-4 text-blue-300" />
                  Admin Login
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
