import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, Upload, CheckCircle2, FileText, X, Loader2, Download } from 'lucide-react';
import {
  fetchAssignments,
  createAssignment,
  deleteAssignment,
  submitAssignment,
  fetchAssignmentSubmissions,
  evaluateSubmission,
  downloadSubmissionFile,
  fetchFaculty,
  fetchSubjects,
} from '../../api/client';
import ConfirmDialog from '../ConfirmDialog';

export default function AssignmentsPage({ user, showToast }) {
  const [assignments, setAssignments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Faculty create form
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    subjectId: '',
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    semester: 3,
    section: 'A',
    maxMarks: 25,
  });

  // Student submit modal
  const [submitTarget, setSubmitTarget] = useState(null);
  const [subText, setSubText] = useState('');
  const [subFile, setSubFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Faculty submissions modal
  const [evalTarget, setEvalTarget] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [evalInputs, setEvalInputs] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);

  const isFacultyOrAdmin = user.role === 'FACULTY' || user.role === 'ADMIN';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAssignments();
      setAssignments(list);
      if (isFacultyOrAdmin) {
        if (user.role === 'FACULTY') {
          const fList = await fetchFaculty();
          const me = fList.find((f) => f.username === user.username);
          const mySubjs = me?.assignedSubjects || [];
          setSubjects(mySubjs);
          if (mySubjs.length > 0 && !form.subjectId) {
            setForm((p) => ({ ...p, subjectId: mySubjs[0].id, semester: mySubjs[0].semester }));
          }
        } else {
          const allSubjs = await fetchSubjects();
          setSubjects(allSubjs);
          if (allSubjs.length > 0 && !form.subjectId) {
            setForm((p) => ({ ...p, subjectId: allSubjs[0].id, semester: allSubjs[0].semester }));
          }
        }
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [isFacultyOrAdmin, user, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await createAssignment({
        ...form,
        subjectId: Number(form.subjectId),
        semester: Number(form.semester),
        maxMarks: Number(form.maxMarks),
      });
      showToast('Assignment published');
      setShowCreate(false);
      setForm((p) => ({ ...p, title: '', description: '' }));
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleStudentSubmit(e) {
    e.preventDefault();
    if (!submitTarget) return;
    setSubmitting(true);
    try {
      await submitAssignment(submitTarget.id, subText, subFile);
      showToast('Assignment submitted successfully');
      setSubmitTarget(null);
      setSubText('');
      setSubFile(null);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function openSubmissions(a) {
    setEvalTarget(a);
    try {
      const list = await fetchAssignmentSubmissions(a.id);
      setSubmissions(list);
      const init = {};
      list.forEach((s) => {
        init[s.id] = {
          marksObtained: s.marksObtained !== '' ? s.marksObtained : a.maxMarks,
          feedback: s.feedback || '',
        };
      });
      setEvalInputs(init);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleEvaluate(subId) {
    const inp = evalInputs[subId];
    try {
      await evaluateSubmission(subId, {
        marksObtained: Number(inp.marksObtained),
        feedback: inp.feedback,
      });
      showToast('Submission evaluated');
      openSubmissions(evalTarget);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteAssignment(deleteTarget.id);
      showToast('Assignment deleted');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (loading) {
    return <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 animate-spin text-emerald-700" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Assignments</h2>
          <p className="text-xs text-slate-500">
            {isFacultyOrAdmin ? 'Publish assignments and evaluate student submissions' : 'View deadlines and submit your work'}
          </p>
        </div>
        {isFacultyOrAdmin && (
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-lg"
          >
            <Plus className="w-4 h-4" />
            New Assignment
          </button>
        )}
      </div>

      {showCreate && isFacultyOrAdmin && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3.5">
          <h3 className="text-sm font-semibold text-slate-900">Create Assignment</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input required placeholder="Assignment Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
            </select>
          </div>
          <textarea rows={2} placeholder="Instructions & details..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Due Date</label>
              <input type="date" required value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Semester</label>
              <input type="number" min={1} max={8} value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Section</label>
              <input required value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value.toUpperCase() })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Max Marks</label>
              <input type="number" min={1} max={100} value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm rounded-lg border border-slate-300">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm rounded-lg bg-forest-900 text-white font-medium hover:bg-forest-800">Publish</button>
          </div>
        </form>
      )}

      {assignments.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No assignments available.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignments.map((a) => (
            <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-mono font-semibold">
                    {a.subjectCode} &bull; Sem {a.semester}{a.section}
                  </span>
                  <span className="text-xs text-slate-500">Due {a.dueDate} &bull; Max {a.maxMarks} marks</span>
                </div>
                <h3 className="mt-2.5 text-base font-semibold text-slate-900">{a.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{a.description}</p>
              </div>

              {user.role === 'STUDENT' ? (
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                      a.submissionStatus === 'EVALUATED'
                        ? 'bg-emerald-100 text-emerald-900'
                        : a.submissionStatus === 'SUBMITTED'
                        ? 'bg-blue-50 text-blue-800'
                        : 'bg-amber-50 text-amber-800'
                    }`}>
                      {a.submissionStatus === 'EVALUATED' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {a.submissionStatus}
                      {a.marksObtained != null && ` (${a.marksObtained}/${a.maxMarks})`}
                    </span>
                    {a.feedback && <p className="text-xs text-slate-500 mt-1">Feedback: {a.feedback}</p>}
                  </div>
                  <button
                    onClick={() => {
                      setSubmitTarget(a);
                      setSubText(a.submissionText || '');
                      setSubFile(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-forest-900 hover:bg-forest-800 text-white text-xs font-medium rounded-lg"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {a.submissionStatus === 'PENDING' ? 'Submit' : 'Resubmit'}
                  </button>
                </div>
              ) : (
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => openSubmissions(a)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold rounded-lg border border-emerald-200"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    View Submissions ({a.submissionCount ?? 0})
                  </button>
                  <button onClick={() => setDeleteTarget(a)} className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Student Submit Modal */}
      {submitTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-slate-900">Submit: {submitTarget.title}</h3>
              <button onClick={() => setSubmitTarget(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleStudentSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Submission Notes / Answer</label>
                <textarea rows={4} value={subText} onChange={(e) => setSubText(e.target.value)} placeholder="Write your solution or summary..." className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Attach File (optional, max 2 MB: pdf, txt, java, md, zip, doc/docx)</label>
                <input type="file" onChange={(e) => setSubFile(e.target.files?.[0] || null)} className="w-full text-xs text-slate-600" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setSubmitTarget(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-300">Cancel</button>
                <button type="submit" disabled={submitting} className="px-4 py-2 text-sm rounded-lg bg-forest-900 text-white font-medium hover:bg-forest-800 disabled:opacity-60">
                  {submitting ? 'Submitting...' : 'Submit Work'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Faculty Evaluate Submissions Modal */}
      {evalTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Submissions: {evalTarget.title}</h3>
                <p className="text-xs text-slate-500">Max Marks: {evalTarget.maxMarks}</p>
              </div>
              <button onClick={() => setEvalTarget(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            {submissions.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No student submissions yet.</p>
            ) : (
              <div className="space-y-4">
                {submissions.map((s) => (
                  <div key={s.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-sm text-slate-900">{s.studentName}</span>
                        <span className="ml-2 font-mono text-xs text-slate-500">{s.usn}</span>
                      </div>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-white border border-slate-200">{s.status}</span>
                    </div>
                    {s.submissionText && <p className="text-sm text-slate-700 bg-white p-2.5 rounded border border-slate-200">{s.submissionText}</p>}
                    {s.fileName && (
                      <div className="flex items-center justify-between gap-2 text-xs text-emerald-800 font-medium">
                        <span>Attached: {s.fileName}</span>
                        {s.hasFile && (
                          <button
                            type="button"
                            onClick={() => downloadSubmissionFile(s.id, s.fileName).catch((err) => showToast(err.message, 'error'))}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                          >
                            <Download className="w-3 h-3" /> Download
                          </button>
                        )}
                      </div>
                    )}
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <input
                        type="number"
                        min={0}
                        max={evalTarget.maxMarks}
                        value={evalInputs[s.id]?.marksObtained ?? ''}
                        onChange={(e) => setEvalInputs((p) => ({ ...p, [s.id]: { ...p[s.id], marksObtained: e.target.value } }))}
                        placeholder="Marks"
                        className="w-24 px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
                      />
                      <input
                        type="text"
                        value={evalInputs[s.id]?.feedback ?? ''}
                        onChange={(e) => setEvalInputs((p) => ({ ...p, [s.id]: { ...p[s.id], feedback: e.target.value } }))}
                        placeholder="Feedback for student..."
                        className="flex-1 px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
                      />
                      <button
                        onClick={() => handleEvaluate(s.id)}
                        className="px-3.5 py-1.5 bg-forest-900 hover:bg-forest-800 text-white text-xs font-medium rounded-lg"
                      >
                        Save Grade
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Assignment"
        message={`Delete "${deleteTarget?.title}" and all its submissions?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
