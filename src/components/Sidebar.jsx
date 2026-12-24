import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  BookOpen,
  GitBranch,
  Database,
  ShieldCheck,
  Sliders,
  SearchCheck,
  BarChart3,
  BrainCircuit,
  Gauge,
  LayoutDashboard,
  Radar,
  Lightbulb,
  Scale,
  FileText,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { NAV_ITEMS, PROJECT_INFO } from '../lib/constants.js';
import BrandMark from './BrandMark.jsx';

const ICON_MAP = {
  Home,
  BookOpen,
  GitBranch,
  Database,
  ShieldCheck,
  Sliders,
  SearchCheck,
  BarChart3,
  BrainCircuit,
  Gauge,
  LayoutDashboard,
  Radar,
  Lightbulb,
  Scale,
  FileText,
};

function SidebarContent({ activePage, onNavigate, onClose, collapsed, onToggleCollapse, user }) {
  const sections = ['Core', 'Workflow', 'Intelligence', 'Conclusion'];

  return (
    <div className="srr-sidebar flex h-full flex-col border-r border-white/[0.06] bg-[#071022] text-slate-200">
      {/* Brand header */}
      <div className={`flex items-center border-b border-white/[0.08] py-4 ${collapsed ? 'justify-center px-2' : 'justify-between px-4'}`}>
        <button
          onClick={() => {
            onNavigate('overview');
            onClose?.();
          }}
          className="flex items-center gap-3 text-left"
          title={PROJECT_INFO.title}
        >
          <BrandMark size={40} className="srr-sidebar-brand-mark" />
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate font-display text-[15px] font-extrabold tracking-tight text-white">
                Risk Radar
              </div>
              <div className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-royal-700 dark:text-blue-300/80">
                Early Warning AI
              </div>
            </div>
          )}
        </button>

        {!collapsed && onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="hidden rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-navy-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white lg:flex"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}

        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-navy-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && onToggleCollapse && (
        <div className="hidden justify-center border-b border-white/[0.06] py-2 lg:flex">
          <button
            onClick={onToggleCollapse}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-navy-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="dark-scroll flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {sections.map((section) => {
          const items = NAV_ITEMS.filter((n) => n.section === section);
          return (
            <div key={section}>
              {!collapsed && (
                <p className="mb-1.5 px-2.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-slate-400/70">
                  {section}
                </p>
              )}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = ICON_MAP[item.icon] || Home;
                  const isActive = activePage === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => {
                          onNavigate(item.id);
                          onClose?.();
                        }}
                        title={collapsed ? item.label : undefined}
                        className={`group relative flex w-full items-center ${
                          collapsed ? 'justify-center px-2 py-2.5' : 'gap-2.5 px-2.5 py-2'
                        } rounded-xl text-left text-[12.5px] font-medium transition-all duration-150 ${
                          isActive
                            ? 'srr-sidebar-active bg-gradient-to-r from-royal-600/90 to-indigo-600/80 text-white shadow-md shadow-royal-900/40'
                            : item.highlight
                            ? 'bg-slate-50 text-blue-700 hover:bg-slate-100 dark:bg-white/[0.04] dark:text-blue-100 dark:hover:bg-white/10 dark:hover:text-white'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-navy-900 dark:text-slate-300/85 dark:hover:bg-white/[0.07] dark:hover:text-white'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="activeNavIndicator"
                            className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-white"
                            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          />
                        )}
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                            isActive
                              ? 'text-white'
                              : 'text-blue-600 group-hover:scale-110 group-hover:text-blue-800 dark:text-blue-300/75 dark:group-hover:text-white'
                          }`}
                        />
                        {!collapsed && (
                          <>
                            <span className="flex-1 truncate">{item.label}</span>
                            {item.stepBadge && (
                              <span
                                className={`shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-bold tracking-wide ${
                                  isActive
                                    ? 'bg-white/20 text-white'
                                    : item.id === 'dashboard'
                                    ? 'bg-blue-100 text-blue-800 dark:bg-royal-500/25 dark:text-blue-200'
                                    : item.id === 'predict'
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                                    : item.id === 'ethics'
                                    ? 'bg-violet-100 text-violet-800 dark:bg-violet-500/25 dark:text-violet-200'
                                    : 'bg-slate-100 text-slate-700 dark:bg-white/[0.07] dark:text-slate-300'
                                }`}
                              >
                                {item.stepBadge}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="border-t border-white/[0.08] p-3">
        <div
          className={`flex items-center rounded-xl bg-slate-100 ring-1 ring-inset ring-slate-200 dark:bg-white/[0.04] dark:ring-white/[0.08] ${
            collapsed ? 'justify-center p-2' : 'gap-2.5 p-2.5'
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-royal-500 text-xs font-extrabold text-white">
            {(user?.name || 'DV')
              .split(' ')
              .map((w) => w[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold text-navy-900 dark:text-white">
                {user?.name || PROJECT_INFO.studentName}
              </p>
              <p className="truncate font-mono text-[9.5px] text-slate-600 dark:text-blue-200/75">
                {user?.regNumber || PROJECT_INFO.regNumber}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
  user,
}) {
  return (
    <>
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col transition-all duration-200 shadow-2xl ${
          collapsed ? 'lg:w-[74px]' : 'lg:w-[272px]'
        }`}
      >
        <SidebarContent
          activePage={activePage}
          onNavigate={onNavigate}
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          user={user}
        />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 z-40 bg-navy-950/65 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -290 }}
              animate={{ x: 0 }}
              exit={{ x: -290 }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 w-[272px] shadow-2xl lg:hidden"
            >
              <SidebarContent
                activePage={activePage}
                onNavigate={onNavigate}
                onClose={onCloseMobile}
                collapsed={false}
                user={user}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
