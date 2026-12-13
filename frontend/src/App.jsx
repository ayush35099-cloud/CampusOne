import React, { useEffect, useState, useCallback } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import LoginPage from './components/LoginPage';
import Layout from './components/Layout';
import Toast from './components/Toast';
import PwaStatusBar from './components/PwaStatusBar';
import StudentDashboard from './components/StudentDashboard';
import FacultyDashboard from './components/FacultyDashboard';
import AdminDashboard from './components/AdminDashboard';
import StudentProfilePage from './components/erp/StudentProfilePage';
import StudentManagementPage from './components/erp/StudentManagementPage';
import FacultyManagementPage from './components/erp/FacultyManagementPage';
import AcademicsPage from './components/erp/AcademicsPage';
import AttendancePage from './components/erp/AttendancePage';
import MarksPage from './components/erp/MarksPage';
import TimetablePage from './components/erp/TimetablePage';
import AssignmentsPage from './components/erp/AssignmentsPage';
import AnnouncementsPage from './components/erp/AnnouncementsPage';
import JavaLabHubPage from './components/lab/JavaLabHubPage';
import LabProgressPage from './components/lab/LabProgressPage';
import {
  getStoredUser,
  getStoredToken,
  fetchRoleDashboard,
  logoutApi,
} from './api/client';

export default function App() {
  const [user, setUser] = useState(() => (getStoredToken() ? getStoredUser() : null));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

  const loadDashboard = useCallback(async (activeUser) => {
    if (!activeUser) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchRoleDashboard(activeUser.role);
      setDashboardData(data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
      if (!getStoredToken()) {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user && activeTab === 'dashboard') {
      loadDashboard(user);
    }
  }, [user, activeTab, loadDashboard]);

  function handleLoginSuccess(data) {
    setUser({
      username: data.username,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    });
    setActiveTab('dashboard');
  }

  async function handleLogout() {
    await logoutApi();
    setUser(null);
    setDashboardData(null);
    setActiveTab('dashboard');
  }

  if (!user) {
    return (
      <>
        <PwaStatusBar />
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      </>
    );
  }

  function renderContent() {
    if (activeTab === 'profile' && user.role === 'STUDENT') {
      return <StudentProfilePage showToast={showToast} />;
    }
    if (activeTab === 'students' && user.role === 'ADMIN') {
      return <StudentManagementPage showToast={showToast} />;
    }
    if (activeTab === 'faculty' && user.role === 'ADMIN') {
      return <FacultyManagementPage showToast={showToast} />;
    }
    if (activeTab === 'academics' && user.role === 'ADMIN') {
      return <AcademicsPage showToast={showToast} />;
    }
    if (activeTab === 'attendance') {
      return <AttendancePage user={user} showToast={showToast} />;
    }
    if (activeTab === 'marks') {
      return <MarksPage user={user} showToast={showToast} />;
    }
    if (activeTab === 'timetable') {
      return <TimetablePage user={user} showToast={showToast} />;
    }
    if (activeTab === 'assignments') {
      return <AssignmentsPage user={user} showToast={showToast} />;
    }
    if (activeTab === 'announcements') {
      return <AnnouncementsPage user={user} showToast={showToast} />;
    }
    if (activeTab === 'javalab') {
      return <JavaLabHubPage user={user} showToast={showToast} />;
    }
    if (activeTab === 'lab-progress' && (user.role === 'FACULTY' || user.role === 'ADMIN')) {
      return <LabProgressPage showToast={showToast} />;
    }

    if (loading && !dashboardData) {
      return (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-700" />
          <p className="mt-3 text-sm font-medium">Loading {user.role.toLowerCase()} portal...</p>
        </div>
      );
    }

    if (error && !dashboardData) {
      return (
        <div className="bg-white rounded-xl border border-red-200 p-6 max-w-lg mx-auto mt-10 text-center">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <h3 className="mt-2 text-base font-semibold text-slate-900">Unable to Load Portal</h3>
          <p className="mt-1 text-sm text-slate-600">{error}</p>
          <button
            onClick={() => loadDashboard(user)}
            className="mt-4 px-4 py-2 bg-forest-900 text-white text-sm font-medium rounded-lg hover:bg-forest-800"
          >
            Retry
          </button>
        </div>
      );
    }

    if (!dashboardData) return null;

    if (user.role === 'STUDENT') return <StudentDashboard data={dashboardData} onOpenJavaLab={() => setActiveTab('javalab')} />;
    if (user.role === 'FACULTY') return <FacultyDashboard data={dashboardData} />;
    if (user.role === 'ADMIN') return <AdminDashboard data={dashboardData} />;
    return null;
  }

  return (
    <>
      <PwaStatusBar />
      <Layout
        user={user}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={handleLogout}
        onRefresh={activeTab === 'dashboard' ? () => loadDashboard(user) : undefined}
        refreshing={loading}
      >
        {renderContent()}
        <Toast toast={toast} onClose={() => setToast(null)} />
      </Layout>
    </>
  );
}
