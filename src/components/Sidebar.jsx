import React, { useEffect, useState } from 'react';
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
  TableProperties,
  ChevronDown,
  ChevronRight,
  UserRound,
  Settings,
  LogOut,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { PROJECT_INFO } from '../lib/constants.js';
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
  TableProperties,
  UserRound,
};

function SidebarSection({ label, collapsed, children }) {
  if (collapsed) return <div className="mb-1">{children}</div>;
  return (
    <section className="mb-2">
      <p className="mb-1 px-2.5 text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#A9B9A5]">{label}</p>
      {children}
    </section>
  );
}

function SidebarItem({ item, activePage, collapsed, onNavigate, compact = false }) {
  const Icon = ICON_MAP[item.icon] || Home;
  const isActive = activePage === item.id
    || (item.id === 'models' && activePage === 'evaluation');
  return (
    <button
      type="button"
      onClick={() => onNavigate(item.id)}
      title={collapsed ? item.label : undefined}
      className={`group relative flex w-full items-center rounded-lg text-left transition ${
        collapsed ? 'justify-center px-2 py-2.5' : compact ? 'gap-2 px-2 py-1.5' : 'gap-2.5 px-2.5 py-2'
      } ${isActive
        ? 'bg-[#F5F3EC] text-[#173F35] shadow-sm'
        : 'text-[#C9D4CB] hover:bg-white/[0.07] hover:text-white'}`}
    >
      {isActive && !collapsed && <span className="absolute bottom-1.5 left-0 top-1.5 w-0.5 bg-[#C66A4A]" />}
      <Icon className={`shrink-0 ${compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} ${isActive ? 'text-[#173F35]' : 'text-[#A9B9A5] group-hover:text-white'}`} />
      {!collapsed && <span className={`min-w-0 flex-1 truncate ${compact ? 'text-[10.5px]' : 'text-[12px]'} ${isActive ? 'font-extrabold' : 'font-semibold'}`}>{item.label}</span>}
    </button>
  );
}

function SidebarContent({ activePage, onNavigate, onClose, collapsed, onToggleCollapse, user, onLogout }) {
  const workflowIds = ['cleaning', 'transformation', 'eda', 'visualizations', 'final-dataset'];
  const insightsIds = ['insights', 'ethics', 'about'];
  const [workflowOpen, setWorkflowOpen] = useState(() => workflowIds.includes(activePage));
  const [insightsOpen, setInsightsOpen] = useState(() => insightsIds.includes(activePage));
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (workflowIds.includes(activePage)) setWorkflowOpen(true);
    if (insightsIds.includes(activePage)) setInsightsOpen(true);
  }, [activePage]);

  const navigate = (pageId) => {
    onNavigate(pageId);
    onClose?.();
  };

  return (
    <div className="srr-sidebar flex h-full flex-col border-r border-white/[0.08] bg-[#173F35] text-[#F5F3EC]">
      <div className={`flex items-center border-b border-white/[0.10] ${collapsed ? 'justify-center px-2 py-4' : 'justify-between px-4 py-4'}`}>
        <button
          onClick={() => navigate('overview')}
          className="flex items-center gap-3 text-left"
          title={PROJECT_INFO.title}
        >
          <BrandMark size={collapsed ? 38 : 42} className="srr-sidebar-brand-mark" />
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <div className="font-display text-[13.5px] font-extrabold tracking-[-0.02em] text-white">
                Student Risk Radar
              </div>
              <div className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#C9D4CB]">
                Academic Intelligence Platform
              </div>
            </div>
          )}
        </button>

        {!collapsed && onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="hidden rounded-lg border border-white/10 p-2 text-[#C9D4CB] transition hover:bg-white/10 hover:text-white lg:flex"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
        {collapsed && onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="absolute left-[58px] top-[68px] hidden rounded-lg border border-white/10 bg-[#173F35] p-1.5 text-[#C9D4CB] shadow-lg hover:text-white lg:flex"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="h-3.5 w-3.5" />
          </button>
        )}

        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#C9D4CB] transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="dark-scroll flex-1 overflow-y-auto px-3 py-3">
        <SidebarSection label="01 · Overview" collapsed={collapsed}>
          <SidebarItem
            item={{ id: 'overview', label: 'Overview', icon: 'Home' }}
            activePage={activePage}
            collapsed={collapsed}
            onNavigate={navigate}
          />
        </SidebarSection>

        <SidebarSection label="02 · Project" collapsed={collapsed}>
          <SidebarItem item={{ id: 'introduction', label: 'Project Introduction', icon: 'BookOpen' }} activePage={activePage} collapsed={collapsed} onNavigate={navigate} />
          <SidebarItem item={{ id: 'explorer', label: 'Dataset Explorer', icon: 'Database' }} activePage={activePage} collapsed={collapsed} onNavigate={navigate} />
        </SidebarSection>

        <SidebarSection label="03 · Data Workflow" collapsed={collapsed}>
          {collapsed ? (
            <SidebarItem item={{ id: 'cleaning', label: 'Data Workflow', icon: 'GitBranch' }} activePage={activePage} collapsed={collapsed} onNavigate={() => navigate('cleaning')} />
          ) : (
            <>
              <button
                type="button"
                onClick={() => setWorkflowOpen((open) => !open)}
                aria-expanded={workflowOpen}
                className={`group relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] font-bold transition ${workflowIds.includes(activePage) ? 'text-white' : 'text-[#C9D4CB] hover:bg-white/[0.06] hover:text-white'}`}
              >
                {workflowIds.includes(activePage) && <span className="absolute bottom-1.5 left-0 top-1.5 w-0.5 bg-[#DCE7DD]" />}
                <GitBranch className="h-4 w-4 shrink-0" />
                <span className="flex-1">Data Workflow</span>
                {workflowOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              </button>
              {workflowOpen && (
                <div className="mb-1 ml-3 border-l border-white/[0.10] pl-2">
                  {[
                    ['cleaning', 'Data Cleaning', 'ShieldCheck'],
                    ['transformation', 'Data Transformation', 'Sliders'],
                    ['eda', 'Exploratory Data Analysis', 'SearchCheck'],
                    ['visualizations', 'Data Visualizations', 'BarChart3'],
                    ['final-dataset', 'Final Dataset', 'TableProperties'],
                  ].map(([id, label, icon]) => (
                    <SidebarItem
                      key={id}
                      item={{ id, label, icon }}
                      activePage={activePage}
                      collapsed={false}
                      onNavigate={navigate}
                      compact
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </SidebarSection>

        <SidebarSection label="04 · Intelligence" collapsed={collapsed}>
          <SidebarItem item={{ id: 'dashboard', label: 'Student Risk Dashboard', icon: 'LayoutDashboard' }} activePage={activePage} collapsed={collapsed} onNavigate={navigate} />
          <SidebarItem item={{ id: 'predict', label: 'Live Risk Prediction', icon: 'Radar' }} activePage={activePage} collapsed={collapsed} onNavigate={navigate} />
          <SidebarItem item={{ id: 'models', label: 'Model & Evaluation', icon: 'BrainCircuit' }} activePage={activePage} collapsed={collapsed} onNavigate={navigate} />
        </SidebarSection>

        <SidebarSection label="05 · Insights" collapsed={collapsed}>
          {collapsed ? (
            <SidebarItem item={{ id: 'insights', label: 'Insights & Reports', icon: 'Lightbulb' }} activePage={activePage} collapsed={collapsed} onNavigate={() => navigate('insights')} />
          ) : (
            <>
              <button
                type="button"
                onClick={() => setInsightsOpen((open) => !open)}
                aria-expanded={insightsOpen}
                className={`group relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] font-bold transition ${insightsIds.includes(activePage) ? 'text-white' : 'text-[#C9D4CB] hover:bg-white/[0.06] hover:text-white'}`}
              >
                {insightsIds.includes(activePage) && <span className="absolute bottom-1.5 left-0 top-1.5 w-0.5 bg-[#DCE7DD]" />}
                <Lightbulb className="h-4 w-4 shrink-0" />
                <span className="flex-1">Insights & Reports</span>
                {insightsOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              </button>
              {insightsOpen && (
                <div className="mb-1 ml-3 border-l border-white/[0.10] pl-2">
                  {[
                    ['insights', 'Insights & Findings', 'Lightbulb'],
                    ['ethics', 'Responsible AI', 'Scale'],
                    ['about', 'Report & Conclusion', 'FileText'],
                  ].map(([id, label, icon]) => (
                    <SidebarItem key={id} item={{ id, label, icon }} activePage={activePage} collapsed={false} onNavigate={navigate} compact />
                  ))}
                </div>
              )}
            </>
          )}
        </SidebarSection>
      </nav>
      <div className="relative border-t border-white/[0.10] p-3">
        <button
          type="button"
          onClick={() => setProfileOpen((open) => !open)}
          aria-expanded={profileOpen}
          className={`flex w-full items-center rounded-lg border border-white/[0.10] bg-white/[0.055] transition hover:bg-white/[0.09] ${collapsed ? 'justify-center p-2' : 'gap-2.5 p-2.5'}`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5F3EC] text-[11px] font-extrabold text-[#173F35]">
            {(user?.name || 'User').split(' ').map((word) => word[0]).slice(0, 2).join('').toUpperCase()}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1 text-left">
              <p className="truncate text-[11px] font-extrabold text-white">{user?.name || 'User'}</p>
              <p className="mt-0.5 truncate text-[9.5px] text-[#C9D4CB]">{user?.regNumber || 'No registration number'}</p>
            </div>
          )}
          {!collapsed && (profileOpen ? <ChevronDown className="h-3.5 w-3.5 text-[#C9D4CB]" /> : <ChevronRight className="h-3.5 w-3.5 text-[#C9D4CB]" />)}
        </button>

        {profileOpen && (
          <div className={`absolute bottom-[72px] z-20 border border-white/[0.12] bg-[#10231D] p-1.5 shadow-2xl ${collapsed ? 'left-[66px] w-52' : 'left-3 right-3'}`}>
            <button type="button" onClick={() => { setProfileOpen(false); navigate('account'); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-[11px] font-semibold text-[#E9EEE9] hover:bg-white/[0.08]">
              <UserRound className="h-3.5 w-3.5" /> My Account
            </button>
            <button type="button" onClick={() => { setProfileOpen(false); navigate('account'); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-[11px] font-semibold text-[#E9EEE9] hover:bg-white/[0.08]">
              <Settings className="h-3.5 w-3.5" /> Profile Settings
            </button>
            <button type="button" onClick={() => { setProfileOpen(false); onLogout?.(); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-[11px] font-bold text-[#F1C8BA] hover:bg-[#C66A4A]/15">
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        )}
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
  onLogout,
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
          onLogout={onLogout}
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
                onLogout={onLogout}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
