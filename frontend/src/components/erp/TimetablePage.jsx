import React, { useEffect, useState, useCallback } from 'react';
import { Clock, Plus, Trash2, Loader2 } from 'lucide-react';
import {
  fetchTimetable,
  createTimetableEntry,
  deleteTimetableEntry,
  fetchSubjects,
  fetchFaculty,
} from '../../api/client';
import ConfirmDialog from '../ConfirmDialog';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

export default function TimetablePage({ user, showToast }) {
  const [entries, setEntries] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    subjectId: '',
    facultyId: '',
    semester: 3,
    section: 'A',
    dayOfWeek: 'MONDAY',
    startTime: '09:00',
    endTime: '10:00',
    classroom: 'LH-301',
  });

  const isAdmin = user.role === 'ADMIN';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchTimetable();
      setEntries(list);
      if (isAdmin) {
        const [s, f] = await Promise.all([fetchSubjects(), fetchFaculty()]);
        setSubjects(s);
        setFaculty(f);
        if (s.length > 0 && !form.subjectId) {
          setForm((prev) => ({
            ...prev,
            subjectId: s[0].id,
            facultyId: s[0].facultyId || f[0]?.id || '',
          }));
        }
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await createTimetableEntry({
        ...form,
        subjectId: Number(form.subjectId),
        facultyId: Number(form.facultyId),
        semester: Number(form.semester),
      });
      showToast('Timetable entry added');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteTimetableEntry(deleteTarget.id);
      showToast('Timetable entry removed');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
  const todaysClasses = entries.filter((e) => e.dayOfWeek === todayName);

  if (loading) {
    return <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 animate-spin text-emerald-700" /></div>;
  }

  return (
    <div className="space-y-6">
      {!isAdmin && (
        <div className="bg-forest-900 text-white rounded-xl p-5">
          <div className="text-xs font-medium text-emerald-300 uppercase">Today ({todayName})</div>
          {todaysClasses.length === 0 ? (
            <p className="mt-1 text-sm text-emerald-100/80">No scheduled classes for today.</p>
          ) : (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {todaysClasses.map((c) => (
                <div key={c.id} className="p-3 rounded-lg bg-forest-800 border border-forest-700">
                  <div className="text-xs font-mono text-emerald-300">{c.startTime} - {c.endTime} &bull; {c.classroom}</div>
                  <div className="mt-1 font-semibold text-sm">{c.subjectCode} - {c.subjectName}</div>
                  <div className="text-xs text-emerald-100/80 mt-0.5">{c.facultyName}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {isAdmin && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-base font-semibold text-slate-900 mb-3">Schedule New Class (Conflict-Checked)</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
            </select>
            <select value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
              {faculty.map((f) => <option key={f.id} value={f.id}>{f.fullName}</option>)}
            </select>
            <select value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
              {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <input required placeholder="Room (e.g. LH-301)" value={form.classroom} onChange={(e) => setForm({ ...form, classroom: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <input type="number" min={1} max={8} value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} placeholder="Sem" className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <input required value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value.toUpperCase() })} placeholder="Section" className="px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            <div className="flex items-center gap-2">
              <input type="time" required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="w-full px-2 py-2 text-sm border border-slate-300 rounded-lg" />
              <input type="time" required value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="w-full px-2 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-lg">
              <Plus className="w-4 h-4" /> Add Slot
            </button>
          </form>
        </div>
      )}

      {/* Weekly Timetable */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {DAYS.map((day) => {
          const dayEntries = entries.filter((e) => e.dayOfWeek === day);
          return (
            <div key={day} className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100">
                <span className="text-xs font-bold tracking-wider text-emerald-800">{day}</span>
                <Clock className="w-3.5 h-3.5 text-slate-400" />
              </div>
              {dayEntries.length === 0 ? (
                <p className="text-xs text-slate-400 py-3">No classes scheduled</p>
              ) : (
                <div className="space-y-2.5">
                  {dayEntries.map((item) => (
                    <div key={item.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-mono font-semibold text-emerald-700">
                          {item.startTime} - {item.endTime} &bull; {item.classroom}
                        </div>
                        <div className="text-sm font-semibold text-slate-900 mt-0.5">
                          {item.subjectCode} &mdash; {item.subjectName}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {item.facultyName} &bull; Sem {item.semester} Sec {item.section}
                        </div>
                      </div>
                      {isAdmin && (
                        <button onClick={() => setDeleteTarget(item)} className="p-1 text-slate-400 hover:text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Timetable Entry"
        message={`Remove ${deleteTarget?.subjectCode} on ${deleteTarget?.dayOfWeek} (${deleteTarget?.startTime} - ${deleteTarget?.endTime})?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
