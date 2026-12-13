import React from 'react';
import {
  CalendarCheck,
  BookOpen,
  Award,
  ClipboardList,
  Clock,
  Megaphone,
  AlertTriangle,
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

function StatCard({ title, value, subtitle, icon: Icon, alert }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</p>
          <p className={`mt-2 text-2xl font-bold ${alert ? 'text-red-600' : 'text-slate-900'}`}>
            {value}
          </p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        <div
          className={`p-2.5 rounded-lg ${
            alert ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export default function StudentDashboard({ data, onOpenJavaLab }) {
  const { profile, stats, performanceChart, upcomingClasses, upcomingAssignments, announcements } = data;
  const lowAttendance = stats.attendancePercentage < 75;

  return (
    <div className="space-y-6">
      {/* Student Banner */}
      <div className="bg-forest-900 text-white rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-emerald-300 uppercase tracking-wider">
            {profile.department} &bull; Semester {profile.semester} &bull; Section {profile.section}
          </div>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold">{profile.fullName}</h2>
          <p className="mt-1 text-sm text-emerald-100/80">
            USN: <span className="font-mono font-semibold text-white">{profile.usn}</span> &bull; Academic Year {profile.academicYear}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {lowAttendance && (
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-red-500/20 border border-red-400/40 text-red-100 text-xs font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Attendance below 75% threshold
            </div>
          )}
          {onOpenJavaLab && (
            <button
              onClick={onOpenJavaLab}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
            >
              Open Java Lab Hub (1BAIL306) &rarr;
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Attendance"
          value={`${stats.attendancePercentage}%`}
          subtitle={lowAttendance ? 'Below 75% requirement' : 'Above 75% requirement'}
          icon={CalendarCheck}
          alert={lowAttendance}
        />
        <StatCard
          title="Enrolled Subjects"
          value={stats.totalSubjects}
          subtitle="Current Semester"
          icon={BookOpen}
        />
        <StatCard
          title="Average Marks"
          value={`${stats.averageMarks} / 100`}
          subtitle="Internal + Lab + Assignment"
          icon={Award}
        />
        <StatCard
          title="Pending Assignments"
          value={stats.pendingAssignments}
          subtitle="Active submissions due"
          icon={ClipboardList}
        />
      </div>

      {/* Chart + Upcoming Classes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Academic Performance</h3>
              <p className="text-xs text-slate-500">Subject-wise total marks out of 100</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceChart} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="subjectCode" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="totalMarks" name="Total Marks" fill="#047857" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-emerald-700" />
            <h3 className="text-base font-semibold text-slate-900">Upcoming Classes</h3>
          </div>
          <div className="space-y-3">
            {upcomingClasses.map((cls, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
                  <span>{cls.subjectCode}</span>
                  <span>{cls.dayOfWeek}</span>
                </div>
                <div className="mt-1 text-sm font-medium text-slate-900">{cls.subjectName}</div>
                <div className="mt-1 text-xs text-slate-500 flex items-center justify-between">
                  <span>{cls.time}</span>
                  <span>{cls.classroom}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Assignments + Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList className="w-4 h-4 text-emerald-700" />
            <h3 className="text-base font-semibold text-slate-900">Upcoming Assignments</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {upcomingAssignments.map((a) => (
              <div key={a.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-slate-900">{a.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{a.subjectCode}</div>
                </div>
                <span className="shrink-0 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                  Due {a.dueDate}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone className="w-4 h-4 text-emerald-700" />
            <h3 className="text-base font-semibold text-slate-900">Recent Announcements</h3>
          </div>
          <div className="space-y-3">
            {announcements.map((an) => (
              <div key={an.id} className="p-3 rounded-lg border border-slate-200 bg-slate-50/60">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-800">{an.category}</span>
                  {an.important && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-red-100 text-red-700">
                      IMPORTANT
                    </span>
                  )}
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900">{an.title}</div>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">{an.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
