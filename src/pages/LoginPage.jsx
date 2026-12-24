import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  BrainCircuit,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  User,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import {
  loginUser,
  registerAccount,
  forgotPasswordRequest,
  setStoredToken,
} from '../lib/api.js';
import { PROJECT_INFO } from '../lib/constants.js';
import BrandMark from '../components/BrandMark.jsx';

export default function LoginPage({ onAuthSuccess, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login'); // login | register | forgot
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setLoading(true);
      try {
        const res = await forgotPasswordRequest(email);
        setSuccess(res.message);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'register' && (password.length < 8 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password))) {
      setError('Use at least 8 characters with uppercase, lowercase, and a number.');
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setError('Password and confirmation do not match.');
      return;
    }

    setLoading(true);
    try {
      const res =
        mode === 'register'
          ? await registerAccount({ name, email, password, confirmPassword })
          : await loginUser({ email, password, remember });
      setStoredToken(res.token, mode === 'login' && remember);
      setSuccess(res.message);
      setTimeout(() => onAuthSuccess(res.user), 350);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
    setSuccess('Demo credentials filled — click Sign In to continue.');
  };

  return (
    <div className="login-shell relative flex min-h-screen w-full overflow-hidden bg-slate-50 text-slate-900 transition-colors dark:bg-[#060d1f] dark:text-white">
      {/* Ambient full-page glows */}
      <div className="pointer-events-none fixed -left-32 -top-32 h-[520px] w-[520px] rounded-full bg-royal-600/10 blur-[120px] animate-pulse-glow dark:bg-royal-600/25" />
      <div className="pointer-events-none fixed -bottom-40 right-1/4 h-[520px] w-[520px] rounded-full bg-radar-purple/10 blur-[130px] animate-pulse-glow dark:bg-radar-purple/20" />

      {/* LEFT SECTION — Dark Analytics Showcase */}
      <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#071128] via-[#0c1d42] to-[#1a1347] p-12 lg:flex xl:w-[55%] xl:p-16">
        {/* Subtle dot grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(147,197,253,0.75) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-white/15 to-transparent" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3.5">
          <BrandMark size={48} />
          <div>
            <p className="font-display text-xl font-extrabold tracking-tight text-white">
              {PROJECT_INFO.title}
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-300/80">
              Early Warning AI Platform
            </p>
          </div>
        </div>

        {/* Main headline + floating analytics cards */}
        <div className="relative z-10 my-auto py-8">
          <motion.div
            initial={{ y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/25 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-200 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Foundation of Data Science · Commercial Analytics Edition
            </span>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white xl:text-5xl">
              Predict Early.
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-violet-300 bg-clip-text text-transparent">
                Support Better.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300">
              An intelligent early warning system for student academic performance. Detect risk right after the first test using real data and explainable machine learning.
            </p>
          </motion.div>

          {/* Early-warning product preview */}
          <div className="relative mt-10 grid max-w-xl grid-cols-12 gap-4">
            <motion.div
              initial={{ y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="animate-float-slow col-span-7 rounded-2xl border border-white/15 bg-white/[0.07] p-5 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-blue-100">A clearer path to support</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">Risk tiers guide attention, not decisions</p>
                </div>
                <BrainCircuit className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-5 grid gap-2">
                {[
                  { label: 'LOW', detail: 'Continue monitoring', color: 'bg-emerald-400', labelColor: 'text-emerald-300' },
                  { label: 'MEDIUM', detail: 'Review contributing signals', color: 'bg-amber-400', labelColor: 'text-amber-300' },
                  { label: 'HIGH', detail: 'Prioritise timely support', color: 'bg-rose-400', labelColor: 'text-rose-300' },
                ].map((tier) => (
                  <div key={tier.label} className="flex items-center gap-3 rounded-lg border border-white/[0.08] bg-white/[0.035] px-3 py-2">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${tier.color}`} />
                    <span className={`w-14 font-mono text-[9px] font-bold ${tier.labelColor}`}>{tier.label}</span>
                    <span className="text-[10px] text-slate-300">{tier.detail}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="animate-float-delayed col-span-5 flex flex-col justify-between rounded-2xl border border-white/15 bg-gradient-to-br from-royal-600/25 to-violet-600/25 p-5 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-200">Built for educators</span>
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              </div>
              <div className="my-4">
                <p className="font-display text-xl font-extrabold leading-tight text-white">Explainable signals.</p>
                <p className="mt-1 text-xs leading-relaxed text-blue-100/80">Early academic indicators help teams focus attention where it may matter most.</p>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Human-centred early intervention
              </div>
            </motion.div>

            {/* Floating mini pill */}
            <motion.div
              initial={{ y: 8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="col-span-12 flex flex-wrap items-center gap-3 text-xs text-slate-300"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Real academic dataset
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                Early-term indicators
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                Explainable contributing factors
              </span>
            </motion.div>
          </div>
        </div>

        {/* Footer attribution */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
          <span>
            Built by <strong className="text-white">{PROJECT_INFO.studentName}</strong> ({PROJECT_INFO.regNumber})
          </span>
          <span>{PROJECT_INFO.className} · FDS</span>
        </div>
      </section>

      {/* RIGHT SECTION — Premium Login Card */}
      <section className="relative z-10 flex w-full flex-col items-center justify-center p-6 pt-16 sm:p-10 sm:pt-16 lg:w-1/2 xl:w-[45%]">
        <button
          type="button"
          onClick={onToggleTheme}
          className="absolute right-5 top-5 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-royal-300 dark:border-white/10 dark:bg-white/[0.07] dark:text-slate-100 dark:hover:bg-white/10"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
        {/* Mobile brand */}
        <div className="mb-8 flex items-center gap-3 lg:hidden">
          <BrandMark size={42} />
          <div>
            <p className={`font-display text-lg font-extrabold ${theme === 'dark' ? 'text-white' : 'text-navy-900'}`}>{PROJECT_INFO.title}</p>
            <p className={`text-[10px] uppercase tracking-widest ${theme === 'dark' ? 'text-blue-300' : 'text-royal-700'}`}>Early Warning AI</p>
          </div>
        </div>

        <motion.div
          initial={false}
          animate={{ y: 0 }}
          className="login-card w-full max-w-md rounded-3xl border border-slate-200 bg-white/95 p-7 shadow-2xl backdrop-blur-2xl transition-colors dark:border-white/15 dark:bg-[#0d182f]/95 sm:p-9"
        >
          {/* Logo & heading */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-navy-900 dark:text-white">
                {mode === 'login'
                  ? 'Welcome Back'
                  : mode === 'register'
                  ? 'Create Account'
                  : 'Reset Password'}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {mode === 'login'
                  ? 'Sign in to access Student Risk Radar analytics.'
                  : mode === 'register'
                  ? 'Register a local analyst account (scrypt hashed).'
                  : 'Enter your account email to request a reset link.'}
              </p>
            </div>
            <BrandMark size={44} className="rounded-2xl" />
          </div>

          {/* Mode Tabs */}
          {mode !== 'forgot' && (
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 ring-1 ring-slate-200 dark:bg-navy-950/60 dark:ring-white/10">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-royal-600 to-indigo-600 text-white shadow'
                    : 'text-slate-600 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(''); setSuccess(''); }}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  mode === 'register'
                    ? 'bg-gradient-to-r from-royal-600 to-indigo-600 text-white shadow'
                    : 'text-slate-600 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Register
              </button>
            </div>
          )}

          {/* Error / Success Messages */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </motion.div>
            )}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{success}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">Full Name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Kumar"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-royal-500 focus:ring-2 focus:ring-royal-500/20 dark:border-white/15 dark:bg-navy-950/60 dark:text-white dark:placeholder-slate-500 dark:focus:border-royal-400 dark:focus:ring-royal-500/30"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="varshini@riskradar.edu"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-royal-500 focus:ring-2 focus:ring-royal-500/20 dark:border-white/15 dark:bg-navy-950/60 dark:text-white dark:placeholder-slate-500 dark:focus:border-royal-400 dark:focus:ring-royal-500/30"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-royal-500 focus:ring-2 focus:ring-royal-500/20 dark:border-white/15 dark:bg-navy-950/60 dark:text-white dark:placeholder-slate-500 dark:focus:border-royal-400 dark:focus:ring-royal-500/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-2.5 rounded p-0.5 text-slate-500 transition hover:text-navy-900 dark:text-slate-400 dark:hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">Confirm Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-royal-500 focus:ring-2 focus:ring-royal-500/20 dark:border-white/15 dark:bg-navy-950/60 dark:text-white dark:placeholder-slate-500 dark:focus:border-royal-400 dark:focus:ring-royal-500/30"
                  />
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="flex items-center justify-between text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 bg-white text-royal-600 focus:ring-royal-500 dark:border-white/20 dark:bg-navy-950"
                  />
                  Remember me (7 days)
                </label>
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(''); setSuccess(''); }}
                  className="font-semibold text-royal-700 transition hover:text-royal-600 hover:underline dark:text-blue-300 dark:hover:text-blue-200"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-royal-600 via-indigo-600 to-radar-purple px-5 py-3 text-sm font-bold text-white shadow-lg shadow-royal-900/50 transition duration-200 hover:scale-[1.01] hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Authenticating…
                </>
              ) : (
                <>
                  {mode === 'login'
                    ? 'Sign In to Dashboard'
                    : mode === 'register'
                    ? 'Create Account'
                    : 'Check Recovery Options'}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>

            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
                className="w-full py-1 text-center text-xs font-semibold text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white"
              >
                ← Back to Sign In
              </button>
            )}
          </form>

          {/* Documented Demo Credentials (strictly separate from production auth) */}
          {mode === 'login' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-navy-950/55">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-royal-700 dark:text-blue-300">
                  Demo Login Credentials
                </span>
                <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[9px] text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                  Server verified
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('varshini@riskradar.edu', 'RadarDemo2026!')}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left transition hover:border-royal-400/50 hover:bg-royal-50 dark:border-white/10 dark:bg-white/[0.05] dark:hover:bg-royal-500/15"
                >
                  <p className="text-[11px] font-bold text-navy-900 dark:text-white">Student Analyst</p>
                  <p className="break-all font-mono text-[10px] leading-relaxed text-blue-700 dark:text-blue-200">
                    <span>Email: </span><span>varshini@riskradar.edu</span>
                  </p>
                  <p className="break-all font-mono text-[10px] leading-relaxed text-slate-700 dark:text-slate-300">
                    <span>Password: </span><span>RadarDemo2026!</span>
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('faculty@riskradar.edu', 'FacultyFDS2026!')}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left transition hover:border-violet-400/50 hover:bg-violet-50 dark:border-white/10 dark:bg-white/[0.05] dark:hover:bg-violet-500/15"
                >
                  <p className="text-[11px] font-bold text-navy-900 dark:text-white">Faculty Reviewer</p>
                  <p className="break-all font-mono text-[10px] leading-relaxed text-violet-700 dark:text-violet-200">
                    <span>Email: </span><span>faculty@riskradar.edu</span>
                  </p>
                  <p className="break-all font-mono text-[10px] leading-relaxed text-slate-700 dark:text-slate-300">
                    <span>Password: </span><span>FacultyFDS2026!</span>
                  </p>
                </button>
              </div>
              <p className="mt-2 text-[10px] text-slate-600 dark:text-slate-400">
                Select a demo to fill the form. Credentials are checked by the server; passwords are stored as salted scrypt hashes.
              </p>
            </div>
          )}
        </motion.div>
      </section>
    </div>
  );
}
