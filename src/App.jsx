import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  fetchCurrentUser,
  logoutUser,
  clearStoredToken,
  fetchDatasetSummary,
  fetchDashboard,
  fetchEda,
  fetchModels,
  fetchInsights,
} from './lib/api.js';
import { DEFAULT_FILTERS, PROJECT_INFO } from './lib/constants.js';
import { useToast } from './components/Toast.jsx';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import StudentProfileModal from './components/StudentProfileModal.jsx';

import LoginPage from './pages/LoginPage.jsx';
import OverviewPage from './pages/OverviewPage.jsx';
import IntroductionPage from './pages/IntroductionPage.jsx';
import WorkflowPage from './pages/WorkflowPage.jsx';
import DatasetExplorerPage from './pages/DatasetExplorerPage.jsx';
import DataCleaningPage from './pages/DataCleaningPage.jsx';
import TransformationPage from './pages/TransformationPage.jsx';
import EdaPage from './pages/EdaPage.jsx';
import VisualizationsPage from './pages/VisualizationsPage.jsx';
import ModelsPage from './pages/ModelsPage.jsx';
import ModelEvaluationPage from './pages/ModelEvaluationPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LivePredictPage from './pages/LivePredictPage.jsx';
import InsightsPage from './pages/InsightsPage.jsx';
import EthicsPage from './pages/EthicsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import AccountPage from './pages/AccountPage.jsx';

export default function App() {
  const { addToast } = useToast();

  // Auth gate state
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Theme state (Light / Dark)
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('srr_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  // Layout & navigation
  const [activePage, setActivePage] = useState('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  // Analytics state
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [eda, setEda] = useState(null);
  const [edaLoading, setEdaLoading] = useState(false);
  const [models, setModels] = useState(null);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [insightsData, setInsightsData] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(false);

  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS });
  const [dashboard, setDashboard] = useState(null);
  const [fullDashboard, setFullDashboard] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState('');

  // Apply dark mode class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    root.classList.toggle('light', theme !== 'dark');
    try {
      localStorage.setItem('srr_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Verify existing session on startup
  useEffect(() => {
    fetchCurrentUser()
      .then((res) => setUser(res.user))
      .catch(() => {
        clearStoredToken();
        setUser(null);
      })
      .finally(() => setAuthChecking(false));
  }, []);

  // Load all real data once authenticated
  const loadWorkspaceData = useCallback(() => {
    setSummaryLoading(true);
    setEdaLoading(true);
    setModelsLoading(true);
    setInsightsLoading(true);
    setDashboardLoading(true);
    setDashboardError('');

    fetchDatasetSummary()
      .then(setSummary)
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setSummaryLoading(false));

    fetchEda()
      .then(setEda)
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setEdaLoading(false));

    fetchModels()
      .then(setModels)
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setModelsLoading(false));

    fetchInsights()
      .then(setInsightsData)
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setInsightsLoading(false));

    fetchDashboard(DEFAULT_FILTERS)
      .then((res) => {
        setFullDashboard(res);
        setDashboard(res);
      })
      .catch((err) => setDashboardError(err.message))
      .finally(() => setDashboardLoading(false));
  }, [addToast]);

  useEffect(() => {
    if (user) loadWorkspaceData();
  }, [user, loadWorkspaceData]);

  const loadFilteredDashboard = useCallback(async (activeFilters) => {
    setDashboardLoading(true);
    setDashboardError('');
    try {
      const res = await fetchDashboard(activeFilters);
      setDashboard(res);
    } catch (err) {
      setDashboardError(err.message);
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const handleChangeFilters = (nextFilters) => {
    setFilters(nextFilters);
    loadFilteredDashboard(nextFilters);
  };

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    setActivePage('overview');
    addToast(`Welcome back, ${authenticatedUser.name}!`, 'success');
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // continue logout
    }
    clearStoredToken();
    setUser(null);
    setDashboard(null);
    setFullDashboard(null);
    setSummary(null);
    setEda(null);
    setModels(null);
    setInsightsData(null);
    addToast('Signed out safely.', 'info');
  };

  const handleNavigate = (pageId) => {
    setActivePage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060d1f] text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-royal-500 border-t-transparent" />
          <p className="text-xs font-semibold text-blue-200">Verifying secure session…</p>
        </div>
      </div>
    );
  }

  // First screen MUST be the Premium Login Page when unauthenticated
  if (!user) {
    return (
      <LoginPage
        onAuthSuccess={handleAuthSuccess}
        theme={theme}
        onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
      />
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return (
          <OverviewPage
            dashboard={fullDashboard}
            models={models}
            onNavigate={handleNavigate}
          />
        );
      case 'introduction':
        return <IntroductionPage summary={summary} loading={summaryLoading} />;
      case 'workflow':
        return <WorkflowPage onNavigate={handleNavigate} />;
      case 'explorer':
        return (
          <DatasetExplorerPage
            summary={summary}
            loading={summaryLoading}
            onSelectStudent={setSelectedStudentId}
          />
        );
      case 'cleaning':
        return (
          <DataCleaningPage
            summary={summary}
            loading={summaryLoading}
            onSelectStudent={setSelectedStudentId}
          />
        );
      case 'transformation':
        return <TransformationPage summary={summary} loading={summaryLoading} />;
      case 'eda':
        return <EdaPage eda={eda} loading={edaLoading} />;
      case 'visualizations':
        return (
          <VisualizationsPage
            dashboard={fullDashboard}
            loading={dashboardLoading && !fullDashboard}
            onSelectStudent={setSelectedStudentId}
            onNavigate={handleNavigate}
          />
        );
      case 'models':
        return <ModelsPage models={models} loading={modelsLoading} />;
      case 'evaluation':
        return <ModelEvaluationPage models={models} loading={modelsLoading} />;
      case 'dashboard':
        return (
          <DashboardPage
            dashboard={dashboard}
            models={models}
            insightsData={insightsData}
            loading={dashboardLoading}
            error={dashboardError}
            filters={filters}
            onChangeFilters={handleChangeFilters}
            onRetry={() => loadFilteredDashboard(filters)}
            onSelectStudent={setSelectedStudentId}
            onNavigate={handleNavigate}
          />
        );
      case 'predict':
        return <LivePredictPage />;
      case 'insights':
        return <InsightsPage insightsData={insightsData} loading={insightsLoading} />;
      case 'ethics':
        return (
          <EthicsPage
            models={models}
            loading={modelsLoading}
            onNavigate={handleNavigate}
          />
        );
      case 'about':
        return <AboutPage />;
      case 'account':
        return (
          <AccountPage
            user={user}
            onUserUpdated={setUser}
            onLogout={handleLogout}
          />
        );
      default:
        return (
          <OverviewPage
            dashboard={fullDashboard}
            models={models}
            onNavigate={handleNavigate}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-transparent transition-colors">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        user={user}
        theme={theme}
      />

      <div
        className={`flex min-h-screen flex-col ${
          sidebarCollapsed ? 'lg:pl-[74px]' : 'lg:pl-[272px]'
        }`}
      >
        <Topbar
          activePage={activePage}
          onNavigate={handleNavigate}
          onOpenMobile={() => setMobileOpen(true)}
          user={user}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onLogout={handleLogout}
          onSelectStudent={setSelectedStudentId}
        />

        <main className="mx-auto w-full max-w-[1460px] flex-1 px-4 py-6 md:px-6 lg:px-8">
          <motion.div
            key={activePage}
            initial={{ y: 10 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {renderPage()}
          </motion.div>
        </main>

        <footer className="border-t border-slate-200/70 bg-white/60 px-6 py-4 text-center text-[11px] text-slate-500 dark:border-white/[0.07] dark:bg-[#071022]/60 dark:text-slate-400">
          <strong className="text-navy-900 dark:text-white">{PROJECT_INFO.title}</strong> · {PROJECT_INFO.subject} Project by{' '}
          <strong className="text-navy-900 dark:text-white">{PROJECT_INFO.studentName}</strong> ({PROJECT_INFO.regNumber} · {PROJECT_INFO.className}) · Real UCI/Kaggle Data (395 × 24)
        </footer>
      </div>

      <StudentProfileModal
        studentId={selectedStudentId}
        onClose={() => setSelectedStudentId(null)}
      />
    </div>
  );
}
