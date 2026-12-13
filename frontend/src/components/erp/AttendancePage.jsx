import React, { useEffect, useState, useCallback } from 'react';
import { CalendarCheck, AlertTriangle, Check, X, Save, Loader2, History } from 'lucide-react';
import {
  fetchStudentAttendance,
  fetchSubjects,
  fetchFaculty,
  fetchAttendanceSession,
  saveAttendanceSession,
  fetchAttendanceHistory,
} from '../../api/client';

export default function AttendancePage({ user, showToast }) {
  if (user.role === 'STUDENT') {
    return <StudentAttendanceView showToast={showToast} />;
  }
  return <FacultyAttendanceView user={user} showToast={showToast} />;
}

function StudentAttendanceView({ showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentAttendance()
      .then(setData)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) {
    return <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 animate-spin text-emerald-700" /></div>;
  }
  if (!data) return null;

  return (
    <div className="space-y-6">
      {data.belowThreshold && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-800">
          <AlertTriangle className="w-5 h-5 shrink-0 text-red-600" />
          <div className="text-sm font-medium">
            Your overall attendance is {data.overallPercentage}%, which is below the 75% mandatory threshold.
          </div>
        </div>
      )}

      {/* Overall Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Overall %</div>
          <div className={`mt-1 text-2xl font-bold ${data.belowThreshold ? 'text-red-600' : 'text-emerald-700'}`}>
            {data.overallPercentage}%
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Total Classes</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{data.totalClasses}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Present</div>
          <div className="mt-1 text-2xl font-bold text-emerald-700">{data.presentClasses}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Absent</div>
          <div className="mt-1 text-2xl font-bold text-slate-700">{data.absentClasses}</div>
        </div>
      </div>

      {/* Subject-wise Breakdown */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">Subject-Wise Attendance</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4 text-center">Present</th>
                <th className="py-3 px-4 text-center">Absent</th>
                <th className="py-3 px-4 text-center">Total</th>
                <th className="py-3 px-4 text-right">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.subjectSummary.map((s) => (
                <tr key={s.subjectId} className={s.belowThreshold ? 'bg-red-50/40' : ''}>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-emerald-800">{s.subjectCode}</td>
                  <td className="py-3 px-4 font-medium text-slate-900">{s.subjectName}</td>
                  <td className="py-3 px-4 text-center text-emerald-700 font-medium">{s.presentClasses}</td>
                  <td className="py-3 px-4 text-center text-slate-600">{s.absentClasses}</td>
                  <td className="py-3 px-4 text-center text-slate-600">{s.totalClasses}</td>
                  <td className={`py-3 px-4 text-right font-bold ${s.belowThreshold ? 'text-red-600' : 'text-emerald-700'}`}>
                    {s.percentage}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attendance History */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center gap-2">
          <History className="w-4 h-4 text-emerald-700" />
          <h3 className="text-base font-semibold text-slate-900">Attendance History</h3>
        </div>
        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
          {data.history.map((h) => (
            <div key={h.id} className="px-4 py-2.5 flex items-center justify-between text-sm">
              <div>
                <span className="font-mono text-xs font-semibold text-slate-600 mr-2">{h.date}</span>
                <span className="font-medium text-slate-900">{h.subjectCode}</span>
                <span className="text-slate-500 ml-1.5 hidden sm:inline">&mdash; {h.subjectName}</span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                  h.status === 'PRESENT'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {h.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FacultyAttendanceView({ user, showToast }) {
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState('');
  const [semester, setSemester] = useState(3);
  const [section, setSection] = useState('A');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const [sessionRows, setSessionRows] = useState([]);
  const [historyRows, setHistoryRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        if (user.role === 'FACULTY') {
          const fList = await fetchFaculty();
          const me = fList.find((f) => f.username === user.username);
          const mySubjs = me?.assignedSubjects || [];
          setSubjects(mySubjs);
          if (mySubjs.length > 0) {
            setSubjectId(String(mySubjs[0].id));
            setSemester(mySubjs[0].semester);
          }
        } else {
          const allSubjs = await fetchSubjects();
          setSubjects(allSubjs);
          if (allSubjs.length > 0) {
            setSubjectId(String(allSubjs[0].id));
            setSemester(allSubjs[0].semester);
          }
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
    init();
  }, [user, showToast]);

  const loadSession = useCallback(async () => {
    if (!subjectId) return;
    setLoading(true);
    try {
      const [rows, hist] = await Promise.all([
        fetchAttendanceSession(subjectId, semester, section, date),
        fetchAttendanceHistory(subjectId),
      ]);
      setSessionRows(rows);
      setHistoryRows(hist.slice(0, 20));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [subjectId, semester, section, date, showToast]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  function toggleStatus(studentId, status) {
    setSessionRows((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, status } : r))
    );
  }

  async function handleSave() {
    if (sessionRows.length === 0) return;
    setSaving(true);
    try {
      const res = await saveAttendanceSession({
        subjectId: Number(subjectId),
        date,
        entries: sessionRows.map((r) => ({ studentId: r.studentId, status: r.status })),
      });
      showToast(`Attendance saved for ${res.saved} students (${res.date})`);
      loadSession();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Subject</label>
          <select
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              const found = subjects.find((s) => String(s.id) === e.target.value);
              if (found) setSemester(found.semester);
            }}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Semester</label>
          <input type="number" min={1} max={8} value={semester} onChange={(e) => setSemester(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Section</label>
          <input value={section} onChange={(e) => setSection(e.target.value.toUpperCase())} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
        </div>
      </div>

      {/* Attendance Sheet */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-emerald-700" />
            <h3 className="text-base font-semibold text-slate-900">
              Attendance Register ({date})
            </h3>
          </div>
          <button
            onClick={handleSave}
            disabled={saving || sessionRows.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Attendance'}
          </button>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-700" /></div>
        ) : sessionRows.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">No students enrolled for Semester {semester} Section {section}.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {sessionRows.map((row) => (
              <div key={row.studentId} className="px-4 py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-slate-900 text-sm">{row.fullName}</div>
                  <div className="text-xs font-mono text-slate-500">
                    {row.usn} {row.alreadySaved ? '• Saved' : '• Unsaved'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStatus(row.studentId, 'PRESENT')}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      row.status === 'PRESENT'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" /> Present
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleStatus(row.studentId, 'ABSENT')}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      row.status === 'ABSENT'
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" /> Absent
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Subject History */}
      {historyRows.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h4 className="text-sm font-semibold text-slate-900 mb-3">Recent Saved Records</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-500 uppercase border-b border-slate-200">
                <tr>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">USN</th>
                  <th className="py-2 pr-3">Student</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {historyRows.map((h) => (
                  <tr key={h.id}>
                    <td className="py-2 pr-3 font-mono text-slate-600">{h.date}</td>
                    <td className="py-2 pr-3 font-mono">{h.usn}</td>
                    <td className="py-2 pr-3 text-slate-800">{h.studentName}</td>
                    <td className={`py-2 text-right font-semibold ${h.status === 'PRESENT' ? 'text-emerald-700' : 'text-red-600'}`}>
                      {h.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
