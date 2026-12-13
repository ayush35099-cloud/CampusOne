import React, { useEffect, useState } from 'react';
import { Code2, Loader2 } from 'lucide-react';
import { fetchJavaLabAggregateProgress } from '../../api/client';

export default function LabProgressPage({ showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJavaLabAggregateProgress()
      .then(setData)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-700" />
      </div>
    );
  }
  if (!data) return null;

  return (
    <div className="space-y-5">
      <div className="bg-forest-900 text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-emerald-300 uppercase">1BAIL306 &bull; Java Lab Hub</div>
          <h2 className="mt-1 text-xl font-bold">Student Lab Completion Overview</h2>
        </div>
        <div className="px-4 py-2 rounded-lg bg-forest-800 border border-forest-700 text-sm">
          Cohort Average: <span className="font-bold text-emerald-300">{data.averageCompletionPercentage}%</span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">USN</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4 text-center">Completed</th>
                <th className="py-3 px-4 text-right">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.students.map((st) => (
                <tr key={st.usn}>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-emerald-800">{st.usn}</td>
                  <td className="py-3 px-4 font-medium text-slate-900">{st.fullName}</td>
                  <td className="py-3 px-4 text-center text-slate-700">{st.completed} / {st.total}</td>
                  <td className="py-3 px-4 text-right">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-800 text-xs font-semibold">
                      <Code2 className="w-3.5 h-3.5" /> {st.percentage}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
