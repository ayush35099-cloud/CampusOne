import React from 'react';
import {
  Users,
  BookOpen,
  CalendarCheck,
  AlertTriangle,
  Clock,
  Megaphone,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export default function FacultyDashboard({ data }) {
  const { profile, stats, schedule, lowAttendanceStudents, subjectAnalytics, announcements } = data;

  return (
    <div className="space-y-6">
      {/* Faculty Header */}
      <div className="bg-forest-900 text-white rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-emerald-300 uppercase tracking-wider">
            {profile.department} &bull; {profile.designation}
          </div>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold">{profile.fullName}</h2>
          <p className="mt-1 text-sm text-emerald-100/80">
            Faculty ID: <span className="font-mono font-semibold text-white">{profile.facultyCode}</span>
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Assigned Students</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{stats.totalAssignedStudents}</p>
            <p className="mt-1 text-xs text-slate-500">Department cohort</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-700">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Assigned Subjects</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{stats.assignedSubjectsCount}</p>
            <p className="mt-1 text-xs text-slate-500">Active courses</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-700">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Attendance Completion</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{stats.attendanceCompletion}%</p>
            <p className="mt-1 text-xs text-slate-500">Sessions logged</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-700">
            <CalendarCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Low Attendance Alert</p>
            <p className="mt-2 text-2xl font-bold text-red-600">{stats.lowAttendanceCount}</p>
            <p className="mt-1 text-xs text-slate-500">Students below 75%</p>
          </div>
          <div className="p-2.5 rounded-lg bg-red-50 text-red-600">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Analytics + Low Attendance Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-base font-semibold text-slate-900">Subject-Wise Average Marks</h3>
          <p className="text-xs text-slate-500 mb-4">Class performance across your assigned courses</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectAnalytics} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="subjectCode" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="averageMarks" name="Avg Marks" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <h3 className="text-base font-semibold text-slate-900">Students Below 75% Attendance</h3>
          </div>
          {lowAttendanceStudents.length === 0 ? (
            <p className="text-sm text-slate-500">All students meet the 75% attendance requirement.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-2 pr-3">USN</th>
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Sem/Sec</th>
                    <th className="py-2 text-right">Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lowAttendanceStudents.map((st) => (
                    <tr key={st.usn}>
                      <td className="py-2.5 pr-3 font-mono text-xs text-slate-700">{st.usn}</td>
                      <td className="py-2.5 pr-3 font-medium text-slate-900">{st.name}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{st.semester}{st.section}</td>
                      <td className="py-2.5 text-right font-semibold text-red-600">{st.attendancePercentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Schedule + Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-emerald-700" />
            <h3 className="text-base font-semibold text-slate-900">Teaching Schedule</h3>
          </div>
          <div className="space-y-2.5">
            {schedule.map((item, i) => (
              <div key={i} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-slate-900">
                    {item.subjectCode} &mdash; {item.subjectName}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Sem {item.semester} Sec {item.section} &bull; {item.classroom}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-semibold text-emerald-800">{item.dayOfWeek}</div>
                  <div className="text-xs text-slate-500">{item.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone className="w-4 h-4 text-emerald-700" />
            <h3 className="text-base font-semibold text-slate-900">Institutional Notices</h3>
          </div>
          <div className="space-y-2.5">
            {announcements.map((an) => (
              <div key={an.id} className="p-3 rounded-lg border border-slate-200 bg-slate-50/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-800">{an.category}</span>
                  <span className="text-xs text-slate-500">{an.authorName}</span>
                </div>
                <div className="mt-1 text-sm font-medium text-slate-900">{an.title}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
