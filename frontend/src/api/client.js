const TOKEN_KEY = 'campusone_token';
const USER_KEY = 'campusone_user';
const API_BASE_KEY = 'campusone_api_base';

export function getApiBaseUrl() {
  const saved = localStorage.getItem(API_BASE_KEY);
  if (saved && saved.trim()) return saved.trim().replace(/\/+$/, '');
  const envUrl = import.meta.env.VITE_API_BASE_URL || '';
  return envUrl.trim().replace(/\/+$/, '');
}

export function setApiBaseUrl(url) {
  const cleaned = (url || '').trim().replace(/\/+$/, '');
  if (!cleaned) {
    localStorage.removeItem(API_BASE_KEY);
  } else {
    localStorage.setItem(API_BASE_KEY, cleaned);
  }
}

function buildApiUrl(path) {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const base = getApiBaseUrl();
  return base ? `${base}${path}` : path;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setAuthSession(data) {
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(
    USER_KEY,
    JSON.stringify({
      username: data.username,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    })
  );
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function apiFetch(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(buildApiUrl(path), { ...options, headers });
  } catch {
    throw new Error('Cannot reach CampusOne backend. Verify your network or backend server URL.');
  }
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!response.ok) {
    if (response.status === 401) {
      clearAuthSession();
    }
    throw new Error(data?.error || data?.message || `Request failed (${response.status})`);
  }

  return data;
}

export async function loginApi(username, password) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function logoutApi() {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } finally {
    clearAuthSession();
  }
}

export async function fetchRoleDashboard(role) {
  const endpointMap = {
    STUDENT: '/api/dashboard/student',
    FACULTY: '/api/dashboard/faculty',
    ADMIN: '/api/dashboard/admin',
  };
  const endpoint = endpointMap[role];
  if (!endpoint) throw new Error(`Unsupported role: ${role}`);
  return apiFetch(endpoint);
}

// Academic & Admin APIs
export const fetchDepartments = () => apiFetch('/api/departments');
export const createDepartment = (payload) =>
  apiFetch('/api/departments', { method: 'POST', body: JSON.stringify(payload) });

export const fetchSubjects = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();
  return apiFetch(`/api/subjects${qs ? `?${qs}` : ''}`);
};
export const createSubject = (payload) =>
  apiFetch('/api/subjects', { method: 'POST', body: JSON.stringify(payload) });
export const updateSubject = (id, payload) =>
  apiFetch(`/api/subjects/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteSubject = (id) =>
  apiFetch(`/api/subjects/${id}`, { method: 'DELETE' });

// Student APIs
export const fetchStudents = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();
  return apiFetch(`/api/students${qs ? `?${qs}` : ''}`);
};
export const fetchMyStudentProfile = () => apiFetch('/api/students/me');
export const createStudent = (payload) =>
  apiFetch('/api/students', { method: 'POST', body: JSON.stringify(payload) });
export const updateStudent = (id, payload) =>
  apiFetch(`/api/students/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteStudent = (id) =>
  apiFetch(`/api/students/${id}`, { method: 'DELETE' });

// Faculty APIs
export const fetchFaculty = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();
  return apiFetch(`/api/faculty${qs ? `?${qs}` : ''}`);
};
export const createFaculty = (payload) =>
  apiFetch('/api/faculty', { method: 'POST', body: JSON.stringify(payload) });
export const updateFaculty = (id, payload) =>
  apiFetch(`/api/faculty/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteFaculty = (id) =>
  apiFetch(`/api/faculty/${id}`, { method: 'DELETE' });

// Attendance APIs
export const fetchStudentAttendance = () => apiFetch('/api/attendance/student');
export const fetchAttendanceSession = (subjectId, semester, section, date) =>
  apiFetch(`/api/attendance/session?subjectId=${subjectId}&semester=${semester}&section=${encodeURIComponent(section)}&date=${date}`);
export const saveAttendanceSession = (payload) =>
  apiFetch('/api/attendance/session', { method: 'POST', body: JSON.stringify(payload) });
export const fetchAttendanceHistory = (subjectId) =>
  apiFetch(`/api/attendance/history?subjectId=${subjectId}`);

// Marks APIs
export const fetchStudentMarks = () => apiFetch('/api/marks/student');
export const fetchSubjectMarks = (subjectId, semester, section) =>
  apiFetch(`/api/marks/subject?subjectId=${subjectId}&semester=${semester}&section=${encodeURIComponent(section)}`);
export const saveSubjectMarks = (payload) =>
  apiFetch('/api/marks', { method: 'POST', body: JSON.stringify(payload) });

// Timetable APIs
export const fetchTimetable = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();
  return apiFetch(`/api/timetable${qs ? `?${qs}` : ''}`);
};
export const createTimetableEntry = (payload) =>
  apiFetch('/api/timetable', { method: 'POST', body: JSON.stringify(payload) });
export const updateTimetableEntry = (id, payload) =>
  apiFetch(`/api/timetable/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteTimetableEntry = (id) =>
  apiFetch(`/api/timetable/${id}`, { method: 'DELETE' });

// Assignment APIs
export const fetchAssignments = () => apiFetch('/api/assignments');
export const createAssignment = (payload) =>
  apiFetch('/api/assignments', { method: 'POST', body: JSON.stringify(payload) });
export const updateAssignment = (id, payload) =>
  apiFetch(`/api/assignments/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteAssignment = (id) =>
  apiFetch(`/api/assignments/${id}`, { method: 'DELETE' });
export const submitAssignment = (id, submissionText, file) => {
  if (file) {
    const fd = new FormData();
    if (submissionText) fd.append('submissionText', submissionText);
    fd.append('file', file);
    return apiFetch(`/api/assignments/${id}/submit`, { method: 'POST', body: fd });
  }
  return apiFetch(`/api/assignments/${id}/submit`, {
    method: 'POST',
    body: JSON.stringify({ submissionText }),
  });
};
export const fetchAssignmentSubmissions = (id) => apiFetch(`/api/assignments/${id}/submissions`);
export const evaluateSubmission = (submissionId, payload) =>
  apiFetch(`/api/assignments/submissions/${submissionId}/evaluate`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
export const downloadSubmissionFile = async (submissionId, fileName) => {
  const token = getStoredToken();
  const res = await fetch(buildApiUrl(`/api/assignments/submissions/${submissionId}/file`), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName || 'submission-file';
  a.click();
  URL.revokeObjectURL(url);
};

// Announcement APIs
export const fetchAnnouncements = (category = 'ALL') =>
  apiFetch(`/api/announcements${category && category !== 'ALL' ? `?category=${encodeURIComponent(category)}` : ''}`);
export const createAnnouncement = (payload) =>
  apiFetch('/api/announcements', { method: 'POST', body: JSON.stringify(payload) });
export const updateAnnouncement = (id, payload) =>
  apiFetch(`/api/announcements/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteAnnouncement = (id) =>
  apiFetch(`/api/announcements/${id}`, { method: 'DELETE' });

// Java Lab Hub APIs (Phase 3)
export const fetchJavaLabExperiments = () => apiFetch('/api/javalab/experiments');
export const toggleJavaLabExperiment = (number) =>
  apiFetch(`/api/javalab/experiments/${number}/toggle`, { method: 'POST' });
export const fetchJavaLabAggregateProgress = () => apiFetch('/api/javalab/progress/aggregate');
export const runStreamsErpDemo = () => apiFetch('/api/javalab/streams-erp-demo');
