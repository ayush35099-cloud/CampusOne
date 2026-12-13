import React, { useEffect, useState } from 'react';
import { UserCircle, Mail, Phone, Building2, GraduationCap, Calendar, Loader2 } from 'lucide-react';
import { fetchMyStudentProfile } from '../../api/client';

export default function StudentProfilePage({ showToast }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyStudentProfile()
      .then(setProfile)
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

  if (!profile) return null;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-forest-900 text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-emerald-600/30 border border-emerald-400/40 flex items-center justify-center shrink-0">
          <UserCircle className="w-10 h-10 text-emerald-100" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">{profile.fullName}</h2>
          <p className="text-sm text-emerald-200 font-mono mt-0.5">{profile.usn}</p>
          <p className="text-xs text-emerald-100/80 mt-1">
            {profile.departmentName} ({profile.departmentCode})
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-4">Personal &amp; Academic Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Mail className="w-4 h-4 text-emerald-700 mt-0.5" />
            <div>
              <div className="text-xs text-slate-500">Institutional Email</div>
              <div className="text-sm font-medium text-slate-900">{profile.email}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Phone className="w-4 h-4 text-emerald-700 mt-0.5" />
            <div>
              <div className="text-xs text-slate-500">Phone Number</div>
              <div className="text-sm font-medium text-slate-900">{profile.phone || 'Not provided'}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Building2 className="w-4 h-4 text-emerald-700 mt-0.5" />
            <div>
              <div className="text-xs text-slate-500">Department</div>
              <div className="text-sm font-medium text-slate-900">{profile.departmentName}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
            <GraduationCap className="w-4 h-4 text-emerald-700 mt-0.5" />
            <div>
              <div className="text-xs text-slate-500">Semester &amp; Section</div>
              <div className="text-sm font-medium text-slate-900">
                Semester {profile.semester} &bull; Section {profile.section}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Calendar className="w-4 h-4 text-emerald-700 mt-0.5" />
            <div>
              <div className="text-xs text-slate-500">Academic Year</div>
              <div className="text-sm font-medium text-slate-900">{profile.academicYear}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
