import React, { useEffect, useState, useCallback } from 'react';
import { Award, Save, Loader2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import {
  fetchStudentMarks,
  fetchFaculty,
  fetchSubjects,
  fetchSubjectMarks,
  saveSubjectMarks,
} from '../../api/client';

export default function MarksPage({ user, showToast }) {
  if (user.role === 'STUDENT') {
    return <StudentMarksView showToast={showToast} />;
  }
  return <FacultyMarksView user={user} showToast={showToast} />;
}

function StudentMarksView({ showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentMarks()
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Average Marks</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{data.averageMarks} / 100</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Overall Percentage</div>
          <div className="mt-1 text-2xl font-bold text-emerald-700">{data.overallPercentage}%</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Failed Subjects</div>
          <div className={`mt-1 text-2xl font-bold ${data.failedSubjects > 0 ? 'text-red-600' : 'text-slate-900'}`}>
            {data.failedSubjects}
          </div>
        </div>
      </div>

      {/* Marks Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-700" />
          <h3 className="text-base font-semibold text-slate-900">Internal Assessment &amp; Subject Marks</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-3 text-center">IA-1 (30)</th>
                <th className="py-3 px-3 text-center">IA-2 (30)</th>
                <th className="py-3 px-3 text-center">IA-3 (30)</th>
                <th className="py-3 px-3 text-center">Internal (50)</th>
                <th className="py-3 px-3 text-center">Assign (25)</th>
                <th className="py-3 px-3 text-center">Lab (25)</th>
                <th className="py-3 px-3 text-center">Total (100)</th>
                <th className="py-3 px-4 text-right">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.subjects.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 px-4">
                    <div className="font-mono text-xs font-semibold text-emerald-800">{m.subjectCode}</div>
                    <div className="font-medium text-slate-900">{m.subjectName}</div>
                  </td>
                  <td className="py-3 px-3 text-center">{m.ia1}</td>
                  <td className="py-3 px-3 text-center">{m.ia2}</td>
                  <td className="py-3 px-3 text-center">{m.ia3}</td>
                  <td className="py-3 px-3 text-center font-medium">{m.internalMarks}</td>
                  <td className="py-3 px-3 text-center">{m.assignmentMarks}</td>
                  <td className="py-3 px-3 text-center">{m.practicalMarks}</td>
                  <td className="py-3 px-3 text-center font-bold text-slate-900">{m.totalMarks}</td>
                  <td className="py-3 px-4 text-right">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${m.grade === 'F' ? 'bg-red-100 text-red-700' : 'bg-emerald-50 text-emerald-800'}`}>
                      {m.grade}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-base font-semibold text-slate-900 mb-4">Performance Comparison</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.subjects} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="subjectCode" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="totalMarks" name="Total Marks" fill="#047857" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function FacultyMarksView({ user, showToast }) {
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState('');
  const [semester, setSemester] = useState(3);
  const [section, setSection] = useState('A');
  const [rows, setRows] = useState([]);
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
          const all = await fetchSubjects();
          setSubjects(all);
          if (all.length > 0) {
            setSubjectId(String(all[0].id));
            setSemester(all[0].semester);
          }
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
    init();
  }, [user, showToast]);

  const loadMarks = useCallback(async () => {
    if (!subjectId) return;
    setLoading(true);
    try {
      const list = await fetchSubjectMarks(subjectId, semester, section);
      setRows(list);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [subjectId, semester, section, showToast]);

  useEffect(() => {
    loadMarks();
  }, [loadMarks]);

  function updateField(studentId, field, value) {
    setRows((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, [field]: Number(value) } : r))
    );
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await saveSubjectMarks({
        subjectId: Number(subjectId),
        entries: rows.map((r) => ({
          studentId: r.studentId,
          ia1: r.ia1,
          ia2: r.ia2,
          ia3: r.ia3,
          assignmentMarks: r.assignmentMarks,
          practicalMarks: r.practicalMarks,
        })),
      });
      showToast(`Saved marks for ${res.saved} students (${res.subjectCode})`);
      loadMarks();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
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
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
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
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Marks &amp; Internal Assessment Entry</h3>
            <p className="text-xs text-slate-500">IA-1/2/3 max 30 each &bull; Assignment max 25 &bull; Practical max 25</p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving || rows.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Marks'}
          </button>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-700" /></div>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">No students enrolled for Semester {semester} Section {section}.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-2 text-center">IA-1 (30)</th>
                  <th className="py-3 px-2 text-center">IA-2 (30)</th>
                  <th className="py-3 px-2 text-center">IA-3 (30)</th>
                  <th className="py-3 px-2 text-center">Assign (25)</th>
                  <th className="py-3 px-2 text-center">Lab (25)</th>
                  <th className="py-3 px-3 text-center">Total</th>
                  <th className="py-3 px-4 text-right">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.studentId}>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{r.fullName}</div>
                      <div className="text-xs font-mono text-slate-500">{r.usn}</div>
                    </td>
                    {['ia1', 'ia2', 'ia3'].map((f) => (
                      <td key={f} className="py-2 px-2 text-center">
                        <input
                          type="number"
                          min={0}
                          max={30}
                          step={0.5}
                          value={r[f]}
                          onChange={(e) => updateField(r.studentId, f, e.target.value)}
                          className="w-16 px-2 py-1 text-center text-sm border border-slate-300 rounded"
                        />
                      </td>
                    ))}
                    <td className="py-2 px-2 text-center">
                      <input type="number" min={0} max={25} step={0.5} value={r.assignmentMarks} onChange={(e) => updateField(r.studentId, 'assignmentMarks', e.target.value)} className="w-16 px-2 py-1 text-center text-sm border border-slate-300 rounded" />
                    </td>
                    <td className="py-2 px-2 text-center">
                      <input type="number" min={0} max={25} step={0.5} value={r.practicalMarks} onChange={(e) => updateField(r.studentId, 'practicalMarks', e.target.value)} className="w-16 px-2 py-1 text-center text-sm border border-slate-300 rounded" />
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-900">{r.totalMarks}</td>
                    <td className="py-3 px-4 text-right font-semibold text-emerald-800">{r.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
