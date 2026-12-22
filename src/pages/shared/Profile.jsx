import React, { useState } from 'react';
import {
  CheckCircle2,
  Mail,
  Hash,
  ShieldCheck,
  GraduationCap,
  Users,
  Building,
  Save,
  AlertCircle,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import CampusCareLogo from '@/components/common/CampusCareLogo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  ADMIN_SIDEBAR_ITEMS,
  STUDENT_SIDEBAR_ITEMS,
} from '@/config/navigation';
import {
  COURSES,
  DEPARTMENTS,
  INSTITUTION,
  SEMESTERS,
  YEARS,
} from '@/config/institution';
import { formatDate, getFriendlySupabaseError, getInitials } from '@/utils/formatters';

export default function Profile() {
  const { profile, isAdmin, emailVerified, updateProfileData } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    fullName: profile?.fullName || '',
    department: profile?.department || DEPARTMENTS[0],
    course: profile?.course || COURSES[0],
    year: profile?.year || YEARS[0],
    semester: profile?.semester || SEMESTERS[0],
  });
  const [saving, setSaving] = useState(false);

  const sidebarItems = isAdmin ? ADMIN_SIDEBAR_ITEMS : STUDENT_SIDEBAR_ITEMS;

  const handleSave = async (e) => {
    e.preventDefault();
    if (isAdmin) return;
    if (form.fullName.trim().length < 2) {
      toast.error('Full name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      await updateProfileData(form);
      toast.success('Your academic profile has been updated.');
    } catch (err) {
      toast.error(getFriendlySupabaseError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      sidebarItems={sidebarItems}
      portalLabel={isAdmin ? 'Admin Portal' : 'Student Portal'}
      pageTitle="My Profile"
      pageSubtitle={`${INSTITUTION.platformName} | ${INSTITUTION.collegeName}`}
    >
      <div className="animate-fade-in grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Identity Card */}
        <section className="shadow-card overflow-hidden rounded-3xl border border-slate-200/80 bg-white lg:col-span-5">
          <div className="bg-gradient-to-br from-navy-900 to-royal-600 p-6 text-white">
            <CampusCareLogo variant="light" compact />
            <div className="mt-6 flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 font-display text-xl font-extrabold text-white ring-2 ring-white/25">
                {getInitials(profile?.fullName)}
              </div>
              <div className="min-w-0">
                <h2 className="truncate font-display text-xl font-extrabold">
                  {profile?.fullName}
                </h2>
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-blue-100">
                  {isAdmin ? (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5" />
                      College Management
                    </>
                  ) : (
                    <>
                      <GraduationCap className="h-3.5 w-3.5" />
                      Verified Student Role
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4 p-6 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-royal-600" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {isAdmin ? 'Official Email' : 'College Email'}
                </p>
                <p className="break-all font-medium text-slate-900">
                  {profile?.email}
                </p>
                {!isAdmin && (
                  <span
                    className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold ${
                      emailVerified ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    {emailVerified ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Email Verified
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3.5 w-3.5" /> Verification Pending
                      </>
                    )}
                  </span>
                )}
              </div>
            </div>

            {!isAdmin ? (
              <div className="flex items-start gap-3">
                <Hash className="mt-0.5 h-4 w-4 text-royal-600" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Permanent Roll Number
                  </p>
                  <p className="font-mono text-base font-bold text-navy-900">
                    {profile?.rollNumber}
                  </p>
                  <p className="text-xs text-slate-400">
                    Assigned once at signup â€” cannot be changed.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-4 w-4 text-royal-600" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Assigned Management Team
                  </p>
                  <p className="font-semibold text-navy-900">
                    {profile?.assignedTeam || 'Campus Administration Team'}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <Building className="mt-0.5 h-4 w-4 text-royal-600" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Department
                </p>
                <p className="font-medium text-slate-900">
                  {profile?.department || 'â€”'}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 text-xs text-slate-500">
              Account created: {formatDate(profile?.createdAt, true)}
            </div>
          </div>
        </section>

        {/* Right Details / Edit Panel */}
        <section className="shadow-card rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 lg:col-span-7">
          {isAdmin ? (
            <div className="space-y-4">
              <h3 className="font-display text-xl font-bold text-navy-900">
                Administrator Access Details
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Management profiles are governed centrally in the Supabase{' '}
                <code>profiles</code> table and cannot be edited directly
                from the browser. Contact your institution&apos;s Supabase
                project administrator to update team assignments or credentials.
              </p>
              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Institution
                  </p>
                  <p className="mt-1 text-sm font-bold text-navy-900">
                    {INSTITUTION.collegeName}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Security Role
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-royal-600">
                    admin
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <h3 className="font-display text-xl font-bold text-navy-900">
                  Update Academic Profile
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Protected fields (role, email, and roll number) are locked by
                  database security triggers and RLS.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Department
                  </label>
                  <select
                    value={form.department}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, department: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Course
                  </label>
                  <select
                    value={form.course}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, course: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white"
                  >
                    {COURSES.map((course) => (
                      <option key={course} value={course}>
                        {course}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Year
                  </label>
                  <select
                    value={form.year}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, year: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white"
                  >
                    {YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Semester
                  </label>
                  <select
                    value={form.semester}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, semester: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white"
                  >
                    {SEMESTERS.map((sem) => (
                      <option key={sem} value={sem}>
                        {sem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-royal-500 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
