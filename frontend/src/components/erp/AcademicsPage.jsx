import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, Building2, BookOpen, Loader2 } from 'lucide-react';
import {
  fetchDepartments,
  createDepartment,
  fetchSubjects,
  createSubject,
  deleteSubject,
  fetchFaculty,
} from '../../api/client';
import ConfirmDialog from '../ConfirmDialog';

export default function AcademicsPage({ showToast }) {
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);

  const [deptForm, setDeptForm] = useState({ code: '', name: '' });
  const [subjForm, setSubjForm] = useState({ code: '', name: '', semester: 3, credits: 4, departmentId: '', facultyId: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [d, s, f] = await Promise.all([fetchDepartments(), fetchSubjects(), fetchFaculty()]);
      setDepartments(d);
      setSubjects(s);
      setFaculty(f);
      if (d.length > 0 && !subjForm.departmentId) {
        setSubjForm((prev) => ({ ...prev, departmentId: d[0].id }));
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleAddDept(e) {
    e.preventDefault();
    try {
      await createDepartment(deptForm);
      setDeptForm({ code: '', name: '' });
      showToast('Department added');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleAddSubject(e) {
    e.preventDefault();
    try {
      await createSubject({
        ...subjForm,
        semester: Number(subjForm.semester),
        credits: Number(subjForm.credits),
        departmentId: Number(subjForm.departmentId),
        facultyId: subjForm.facultyId ? Number(subjForm.facultyId) : null,
      });
      setSubjForm({ code: '', name: '', semester: 3, credits: 4, departmentId: departments[0]?.id || '', facultyId: '' });
      showToast('Subject created');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteSubject() {
    if (!deleteTarget) return;
    try {
      await deleteSubject(deleteTarget.id);
      showToast('Subject deleted');
      setDeleteTarget(null);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-700" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Departments */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-700" />
            <h3 className="text-base font-semibold text-slate-900">Departments</h3>
          </div>
          <form onSubmit={handleAddDept} className="space-y-2.5">
            <input required placeholder="Code (e.g. AIML)" value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <input required placeholder="Department Name" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <button type="submit" className="w-full py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-lg inline-flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" /> Add Department
            </button>
          </form>
          <div className="divide-y divide-slate-100 pt-2">
            {departments.map((d) => (
              <div key={d.id} className="py-2.5 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800">{d.name}</span>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800">{d.code}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Subjects */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-700" />
            <h3 className="text-base font-semibold text-slate-900">Subjects &amp; Faculty Mapping</h3>
          </div>

          <form onSubmit={handleAddSubject} className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <input required placeholder="Code" value={subjForm.code} onChange={(e) => setSubjForm({ ...subjForm, code: e.target.value })} className="sm:col-span-1 px-2.5 py-2 text-sm border border-slate-300 rounded-lg" />
            <input required placeholder="Subject Name" value={subjForm.name} onChange={(e) => setSubjForm({ ...subjForm, name: e.target.value })} className="sm:col-span-2 px-2.5 py-2 text-sm border border-slate-300 rounded-lg" />
            <select value={subjForm.departmentId} onChange={(e) => setSubjForm({ ...subjForm, departmentId: e.target.value })} className="sm:col-span-1 px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white">
              {departments.map((d) => <option key={d.id} value={d.id}>{d.code}</option>)}
            </select>
            <select value={subjForm.facultyId} onChange={(e) => setSubjForm({ ...subjForm, facultyId: e.target.value })} className="sm:col-span-1 px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white">
              <option value="">Unassigned</option>
              {faculty.map((f) => <option key={f.id} value={f.id}>{f.fullName}</option>)}
            </select>
            <button type="submit" className="sm:col-span-1 py-2 px-3 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-lg">Add</button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase border-b border-slate-200">
                <tr>
                  <th className="py-2.5 pr-3">Code</th>
                  <th className="py-2.5 pr-3">Subject</th>
                  <th className="py-2.5 pr-3">Dept / Sem</th>
                  <th className="py-2.5 pr-3">Faculty</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subjects.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-3 font-mono text-xs font-semibold text-emerald-800">{s.code}</td>
                    <td className="py-2.5 pr-3 font-medium text-slate-900">{s.name}</td>
                    <td className="py-2.5 pr-3 text-slate-600">{s.departmentCode} &bull; Sem {s.semester}</td>
                    <td className="py-2.5 pr-3 text-slate-600">{s.facultyName}</td>
                    <td className="py-2.5 text-right">
                      <button onClick={() => setDeleteTarget(s)} className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Subject"
        message={`Delete ${deleteTarget?.code} (${deleteTarget?.name})?`}
        onConfirm={handleDeleteSubject}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
