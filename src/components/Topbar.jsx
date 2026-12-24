import React, { useEffect, useRef, useState } from 'react';
import {
  Menu,
  Bell,
  Sun,
  Moon,
  LogOut,
  Search,
  ChevronDown,
  AlertTriangle,
  UserCheck,
  Info,
  CheckCircle2,
  Radar,
  UserRound,
} from 'lucide-react';
import { NAV_ITEMS, PROJECT_INFO } from '../lib/constants.js';
import { fetchNotifications } from '../lib/api.js';
import BrandMark from './BrandMark.jsx';

export default function Topbar({
  activePage,
  onNavigate,
  onOpenMobile,
  user,
  theme,
  onToggleTheme,
  onLogout,
  onSelectStudent,
}) {
  const currentNav = activePage === 'account'
    ? { label: 'My Account', section: 'Profile' }
    : activePage === 'evaluation'
      ? { label: 'Model & Evaluation', section: 'Intelligence' }
      : activePage === 'final-dataset'
        ? { label: 'Final Dataset', section: 'Data Workflow' }
        : NAV_ITEMS.find((n) => n.id === activePage) || NAV_ITEMS[0];

  const [searchTerm, setSearchTerm] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    fetchNotifications()
      .then((res) => setNotifications(res.notifications || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const closeMenus = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', closeMenus);
    return () => document.removeEventListener('mousedown', closeMenus);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    // Jump directly to numeric student ID if entered
    if (/^#?\d+$/.test(q)) {
      const id = Number(q.replace('#', ''));
      if (id >= 1 && id <= 395) {
        onSelectStudent(id);
        setSearchTerm('');
        return;
      }
    }
    // Otherwise match a page title
    const found = NAV_ITEMS.find((n) =>
      n.label.toLowerCase().includes(q.toLowerCase())
    );
    if (found) {
      onNavigate(found.id);
      setSearchTerm('');
    } else {
      onNavigate('explorer');
      setSearchTerm('');
    }
  };

  const notifIcon = (type) => {
    if (type === 'alert') return <AlertTriangle className="h-4 w-4 text-rose-500" />;
    if (type === 'student') return <UserCheck className="h-4 w-4 text-amber-500" />;
    if (type === 'success') return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
    return <Info className="h-4 w-4 text-royal-500" />;
  };

  return (
    <header className="glass-panel sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b px-4 md:px-6 lg:px-7">
      {/* Left: Mobile menu + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <BrandMark size={30} className="lg:hidden" />

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
            <span className="hidden sm:inline">{PROJECT_INFO.title}</span>
            <span className="hidden sm:inline">/</span>
            <span className="hidden text-royal-600 dark:text-blue-400 sm:inline">{currentNav.section}</span>
          </div>
          <h2 className="truncate font-display text-sm font-extrabold text-navy-900 dark:text-white sm:text-[15px]">
            {currentNav.label}
          </h2>
        </div>
      </div>

      {/* Center: Quick search */}
      <form onSubmit={handleSearch} className="hidden max-w-xs flex-1 md:flex lg:max-w-sm">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Jump to Student ID (e.g. 19) or page…"
            className="w-full rounded-xl border border-slate-200 bg-slate-100/70 py-1.5 pl-9 pr-3 text-xs text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-royal-500 focus:bg-white focus:ring-2 focus:ring-royal-100 dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:focus:bg-[#0d182f] dark:focus:ring-royal-500/25"
          />
        </div>
      </form>

      {/* Right controls */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          onClick={() => onNavigate('predict')}
          className="hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-royal-600 to-radar-purple px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110 sm:inline-flex"
        >
          <Radar className="h-3.5 w-3.5" />
          Live Radar
        </button>

        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-royal-300 hover:text-royal-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-amber-300 dark:hover:bg-white/10"
          aria-label="Toggle light/dark theme"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-royal-300 hover:text-royal-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {notifications.length > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#091326]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0d182f]">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-white/10">
                <p className="font-display text-xs font-bold text-navy-900 dark:text-white">
                  System & Risk Alerts
                </p>
                <span className="rounded-full bg-royal-50 px-2 py-0.5 text-[10px] font-bold text-royal-700 dark:bg-royal-500/20 dark:text-blue-200">
                  {notifications.length} live
                </span>
              </div>
              <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.07]">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      setNotifOpen(false);
                      if (n.studentId) onSelectStudent(n.studentId);
                      else if (n.page) onNavigate(n.page);
                    }}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                  >
                    <div className="mt-0.5 shrink-0">{notifIcon(n.type)}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-navy-900 dark:text-white">
                          {n.title}
                        </p>
                        <span className="shrink-0 text-[9.5px] font-semibold text-slate-400">
                          {n.time}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                        {n.detail}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1 transition hover:border-royal-300 dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/10"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-royal-600 to-radar-purple text-[11px] font-extrabold text-white">
              {(user?.name || 'DV')
                .split(' ')
                .map((w) => w[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </div>
            <div className="hidden text-left sm:block">
              <p className="max-w-[110px] truncate text-[11px] font-bold text-navy-900 dark:text-white">
                {user?.name || 'User'}
              </p>
              <p className="text-[9.5px] text-slate-500 dark:text-slate-400">
                {user?.isDemo ? 'Demo Session' : 'Verified'}
              </p>
            </div>
            <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0d182f]">
              <div className="border-b border-slate-100 p-4 dark:border-white/10">
                <p className="text-xs font-bold text-navy-900 dark:text-white">{user?.name}</p>
                <p className="truncate font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                  {user?.email}
                </p>
                <span className="mt-1.5 inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-royal-700 dark:bg-royal-500/20 dark:text-blue-200">
                  {user?.role}
                </span>
              </div>
              <div className="p-1.5">
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('account');
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                >
                  <UserRound className="h-3.5 w-3.5" />
                  My Account
                </button>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('about');
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06]"
                >
                  Report & Project Info
                </button>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
