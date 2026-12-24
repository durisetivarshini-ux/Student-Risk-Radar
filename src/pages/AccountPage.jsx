import React, { useState } from 'react';
import { CalendarDays, CheckCircle2, KeyRound, LogOut, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { changeAccountPassword, updateAccountProfile } from '../lib/api.js';

function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'U';
}

function formatDate(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Not available'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(date);
}

export default function AccountPage({ user, onUserUpdated, onLogout }) {
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const saveProfile = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const result = await updateAccountProfile({ name, email });
      onUserUpdated(result.user);
      setName(result.user.name);
      setEmail(result.user.email);
      setEditing(false);
      setMessage(result.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const result = await changeAccountPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setChangingPassword(false);
      setMessage(result.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-royal-600 dark:text-blue-300">Profile</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-navy-900 dark:text-white">My Account</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Manage your profile and account security.</p>
      </header>

      {(error || message) && (
        <div
          role={error ? 'alert' : 'status'}
          className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
            error
              ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-200'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200'
          }`}
        >
          {error ? <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
          {error || message}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-white/10 dark:bg-[#101b2d] sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-royal-600 to-radar-purple font-display text-2xl font-extrabold text-white shadow-lg shadow-royal-900/20">
            {initials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-xl font-bold text-navy-900 dark:text-white">{user?.name}</h2>
            <p className="mt-1 flex items-center gap-2 break-all text-sm text-slate-600 dark:text-slate-300">
              <Mail className="h-4 w-4 shrink-0" />
              {user?.email}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {user?.status || 'Active'}
              </span>
              {user?.isDemo && (
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800 dark:bg-blue-500/15 dark:text-blue-200">
                  Demo account
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing((value) => !value);
                setChangingPassword(false);
                setError('');
                setMessage('');
              }}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.06]"
            >
              <UserRound className="mr-1.5 inline h-3.5 w-3.5" />
              {editing ? 'Cancel edit' : 'Edit profile'}
            </button>
            <button
              type="button"
              onClick={() => {
                setChangingPassword((value) => !value);
                setEditing(false);
                setError('');
                setMessage('');
              }}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.06]"
            >
              <KeyRound className="mr-1.5 inline h-3.5 w-3.5" />
              {changingPassword ? 'Cancel password change' : 'Change password'}
            </button>
          </div>
        </div>

        <div className="mt-7 grid gap-4 border-t border-slate-100 pt-6 dark:border-white/10 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.04]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Account status</p>
            <p className="mt-1 text-sm font-semibold text-navy-900 dark:text-slate-100">{user?.status || 'Active'}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.04]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Registration date</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-navy-900 dark:text-slate-100">
              <CalendarDays className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              {formatDate(user?.createdAt)}
            </p>
          </div>
        </div>

        {editing && (
          <form onSubmit={saveProfile} className="mt-6 space-y-4 border-t border-slate-100 pt-6 dark:border-white/10">
            <h3 className="font-display text-sm font-bold text-navy-900 dark:text-white">Edit profile details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Full name
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-royal-500 focus:ring-2 focus:ring-royal-500/20 dark:border-white/15 dark:bg-[#0b1526] dark:text-white"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Email address
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoComplete="email"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-royal-500 focus:ring-2 focus:ring-royal-500/20 dark:border-white/15 dark:bg-[#0b1526] dark:text-white"
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-royal-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-royal-700 disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Save profile'}
            </button>
          </form>
        )}

        {changingPassword && (
          <form onSubmit={savePassword} className="mt-6 space-y-4 border-t border-slate-100 pt-6 dark:border-white/10">
            <h3 className="font-display text-sm font-bold text-navy-900 dark:text-white">Change password</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">Use at least 8 characters, including uppercase, lowercase, and a number.</p>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ['Current password', currentPassword, setCurrentPassword, 'current-password'],
                ['New password', newPassword, setNewPassword, 'new-password'],
                ['Confirm new password', confirmPassword, setConfirmPassword, 'new-password'],
              ].map(([label, value, setter, autoComplete]) => (
                <label key={label} className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {label}
                  <input
                    type="password"
                    value={value}
                    onChange={(event) => setter(event.target.value)}
                    required
                    autoComplete={autoComplete}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-royal-500 focus:ring-2 focus:ring-royal-500/20 dark:border-white/15 dark:bg-[#0b1526] dark:text-white"
                  />
                </label>
              ))}
            </div>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-royal-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-royal-700 disabled:opacity-60"
            >
              {busy ? 'Updating…' : 'Update password'}
            </button>
          </form>
        )}
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50 dark:border-rose-400/30 dark:bg-[#101b2d] dark:text-rose-300 dark:hover:bg-rose-500/10"
      >
        <LogOut className="h-4 w-4" />
        Sign out
      </button>
    </section>
  );
}
