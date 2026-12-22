import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LogOut,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import CampusCareLogo, { NvitEmblem } from '@/components/common/CampusCareLogo';
import { INSTITUTION } from '@/config/institution';

export default function Sidebar({
  items = [],
  portalLabel = 'Student Portal',
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  onLogout,
}) {
  const navigate = useNavigate();

  const handleLogoutClick = async () => {
    if (onLogout) {
      await onLogout();
    }
    navigate('/');
  };

  const renderContent = (isMobile = false) => {
    const isNarrow = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col bg-navy-900 text-slate-200">
        {/* Top Brand */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-white/10 ${
            isNarrow ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          {isNarrow ? (
            <NvitEmblem className="h-9 w-9" />
          ) : (
            <CampusCareLogo variant="light" compact />
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !isNarrow && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Portal Label */}
        {!isNarrow ? (
          <div className="px-4 pt-4 pb-2">
            <span className="inline-flex items-center rounded-lg border border-blue-400/20 bg-blue-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-blue-300">
              {portalLabel}
            </span>
          </div>
        ) : (
          <div className="flex justify-center pt-3 pb-1">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation items */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={isMobile ? onCloseMobile : undefined}
                title={isNarrow ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                    isNarrow ? 'justify-center px-2' : ''
                  } ${
                    isActive
                      ? 'bg-royal-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-white/8 hover:text-white'
                  }`
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!isNarrow && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom institution info & logout */}
        <div className="border-t border-white/10 p-3">
          {!isNarrow && (
            <p className="mb-2 truncate px-3 text-[11px] font-medium text-slate-400">
              {INSTITUTION.shortName} â€¢ Academic Year {INSTITUTION.academicYear}
            </p>
          )}
          <button
            type="button"
            onClick={handleLogoutClick}
            title={isNarrow ? 'Logout' : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-red-500/15 hover:text-red-300 ${
              isNarrow ? 'justify-center px-2' : ''
            }`}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            {!isNarrow && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 transition-all duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-navy-950/60 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
