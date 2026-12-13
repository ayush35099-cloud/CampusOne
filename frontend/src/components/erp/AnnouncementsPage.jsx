import React, { useEffect, useState, useCallback } from 'react';
import { Megaphone, Plus, Trash2, Pencil, X, Loader2 } from 'lucide-react';
import {
  fetchAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../../api/client';
import ConfirmDialog from '../ConfirmDialog';

const CATEGORIES = ['ALL', 'ACADEMIC', 'EXAMINATION', 'EVENTS', 'GENERAL'];

export default function AnnouncementsPage({ user, showToast }) {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', category: 'ACADEMIC', important: false });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const canPublish = user.role === 'ADMIN' || user.role === 'FACULTY';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAnnouncements(category);
      setItems(list);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [category, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openCreate() {
    setEditingId(null);
    setForm({ title: '', content: '', category: 'ACADEMIC', important: false });
    setModalOpen(true);
  }

  function openEdit(an) {
    setEditingId(an.id);
    setForm({ title: an.title, content: an.content, category: an.category, important: an.important });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await updateAnnouncement(editingId, form);
        showToast('Announcement updated');
      } else {
        await createAnnouncement(form);
        showToast('Announcement published');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteAnnouncement(deleteTarget.id);
      showToast('Announcement deleted');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function canModify(an) {
    if (user.role === 'ADMIN') return true;
    if (user.role === 'FACULTY') {
      return an.authorUsername === user.username || an.authorName === user.fullName;
    }
    return false;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Announcements &amp; Notices</h2>
          <p className="text-xs text-slate-500">Official college circulars and department updates</p>
        </div>
        {canPublish && (
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-lg"
          >
            <Plus className="w-4 h-4" />
            Publish Notice
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              category === c
                ? 'bg-forest-900 text-white border-forest-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-700" /></div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No announcements in this category.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((an) => (
            <div key={an.id} className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                    {an.category}
                  </span>
                  {an.important && (
                    <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 text-[11px] font-bold">
                      IMPORTANT
                    </span>
                  )}
                  <span className="text-xs text-slate-400">
                    By {an.authorName} ({an.authorRole}) &bull; {an.createdAt.slice(0, 10)}
                  </span>
                </div>
                {canModify(an) && (
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(an)} className="p-1.5 rounded text-slate-400 hover:text-emerald-700 hover:bg-emerald-50">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeleteTarget(an)} className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-900">{an.title}</h3>
              <p className="mt-1 text-sm text-slate-600 whitespace-pre-line">{an.content}</p>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-emerald-700" />
                <h3 className="text-base font-semibold text-slate-900">
                  {editingId ? 'Edit Notice' : 'Publish Announcement'}
                </h3>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                  {CATEGORIES.filter((c) => c !== 'ALL').map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Content</label>
                <textarea required rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input type="checkbox" checked={form.important} onChange={(e) => setForm({ ...form, important: e.target.checked })} className="rounded border-slate-300 text-emerald-700" />
                Mark as Important Notice
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm rounded-lg border border-slate-300">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm rounded-lg bg-forest-900 text-white font-medium hover:bg-forest-800">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Announcement"
        message={`Delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
