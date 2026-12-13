import React, { useState } from 'react';
import { GraduationCap, Lock, User, AlertCircle, Loader2, ShieldCheck, Server } from 'lucide-react';
import { loginApi, setAuthSession, getApiBaseUrl, setApiBaseUrl } from '../api/client';

const DEMO_ACCOUNTS = [
  { label: 'Student', username: 'student1', password: 'student123', desc: 'Aarav Sharma (1BG25CS001)' },
  { label: 'Faculty', username: 'faculty1', password: 'faculty123', desc: 'Prof. Ananya Deshmukh' },
  { label: 'Admin', username: 'admin', password: 'admin123', desc: 'Dr. Rajesh Kulkarni' },
];

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [apiBaseInput, setApiBaseInput] = useState(() => getApiBaseUrl());
  const [serverSaved, setServerSaved] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginApi(username, password);
      setAuthSession(data);
      onLoginSuccess(data);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(account) {
    setUsername(account.username);
    setPassword(account.password);
    setError('');
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* Left Institutional Panel */}
      <div className="bg-forest-900 text-white lg:w-5/12 p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">CampusOne</h1>
              <p className="text-xs text-emerald-200">Smart College ERP &amp; Java Lab System</p>
            </div>
          </div>

          <div className="mt-12 lg:mt-20">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-forest-800 text-emerald-200 text-xs font-medium border border-forest-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              Academic Portal &bull; 1BAIL306 (2025 Scheme)
            </span>
            <h2 className="mt-4 text-3xl lg:text-4xl font-bold leading-tight">
              Unified Academic Operations &amp; Java Lab Learning
            </h2>
            <p className="mt-4 text-sm text-emerald-100/80 leading-relaxed max-w-md">
              Manage attendance, internal assessments, timetables, assignments, and explore all 12 Java Programming Lab experiments integrated directly with live institutional data.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-forest-800 text-xs text-emerald-200/70 flex flex-wrap gap-x-6 gap-y-2">
          <span>Spring Boot 3.4 &bull; Java 21</span>
          <span>H2 Persistent Storage</span>
          <span>Role-Based JWT Auth</span>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <h3 className="text-xl font-semibold text-slate-900">Sign in to CampusOne</h3>
          <p className="mt-1 text-sm text-slate-500">Enter your institutional credentials to access your portal.</p>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-1.5">
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. student1, faculty1, admin"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Quick-fill Demo Credentials for Testing */}
          <div className="mt-6 pt-5 border-t border-slate-200">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2.5">
              Demo Role Accounts
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  title={acc.desc}
                  className="px-3 py-2 text-left rounded-lg border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/50 transition-colors"
                >
                  <div className="text-xs font-semibold text-slate-800">{acc.label}</div>
                  <div className="text-[11px] text-slate-500 truncate">{acc.username}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Configurable Backend Server URL (for Android LAN / Capacitor) */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowServerConfig(!showServerConfig)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-forest-900"
            >
              <Server className="w-3.5 h-3.5" />
              {showServerConfig ? 'Hide Backend Server URL' : 'Configure Backend Server URL (Android / LAN)'}
            </button>
            {showServerConfig && (
              <div className="mt-2.5 flex gap-2">
                <input
                  type="url"
                  value={apiBaseInput}
                  onChange={(e) => {
                    setApiBaseInput(e.target.value);
                    setServerSaved(false);
                  }}
                  placeholder="Default: same-origin proxy (or http://192.168.x.x:8080)"
                  className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => {
                    setApiBaseUrl(apiBaseInput);
                    setServerSaved(true);
                  }}
                  className="px-3 py-1.5 bg-forest-900 text-white text-xs font-medium rounded-lg hover:bg-forest-800"
                >
                  {serverSaved ? 'Saved' : 'Save'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
