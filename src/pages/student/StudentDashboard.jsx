import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  Wrench,
  CheckCircle2,
  PlusCircle,
  ArrowRight,
  Hash,
  Mail,
  GraduationCap,
  Building,
  SearchCheck,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/common/StatCard';
import ComplaintCard from '@/components/complaints/ComplaintCard';
import { CardSkeleton, TableSkeleton } from '@/components/common/LoadingSkeleton';
import { useAuth } from '@/context/AuthContext';
import { STUDENT_SIDEBAR_ITEMS } from '@/config/navigation';
import {
  computeComplaintStats,
  subscribeStudentComplaints,
} from '@/services/complaintService';
import { getFriendlySupabaseError } from '@/utils/formatters';
import { INSTITUTION } from '@/config/institution';

export default function StudentDashboard() {
  const { user, profile } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.uid) return undefined;
    const unsubscribe = subscribeStudentComplaints(
      user.uid,
      (items) => {
        setComplaints(items);
        setLoading(false);
        setError('');
      },
      (err) => {
        setError(getFriendlySupabaseError(err));
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [user?.uid]);

  const stats = computeComplaintStats(complaints);
  const recent = complaints.slice(0, 4);

  return (
    <DashboardLayout
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
      portalLabel="Student Portal"
      pageTitle="Student Dashboard"
      pageSubtitle={`${INSTITUTION.platformName} | ${INSTITUTION.collegeName}`}
      headerActions={
        <Link
          to="/student/register-complaint"
          className="inline-flex items-center gap-1.5 rounded-xl bg-royal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-royal-500 sm:text-sm"
        >
          <PlusCircle className="h-4 w-4" />
          <span className="hidden sm:inline">Register Complaint</span>
          <span className="sm:hidden">New</span>
        </Link>
      }
    >
      <div className="animate-fade-in space-y-6">
        {/* Personalized Greeting & Profile Summary */}
        <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-royal-600 p-6 text-white shadow-card sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <span className="inline-flex rounded-full border border-blue-300/30 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-100">
                {INSTITUTION.shortName} Student Account
              </span>
              <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
                Welcome Back, {profile?.fullName || 'Student'}!
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-blue-100">
                Submit campus facility issues, attach evidence, and monitor
                every update from {INSTITUTION.collegeName} management teams.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-4 text-xs backdrop-blur-sm sm:grid-cols-2 lg:min-w-[360px]">
              <div className="flex items-center gap-2">
                <Hash className="h-4 w-4 shrink-0 text-blue-200" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-blue-200">
                    Roll Number
                  </p>
                  <p className="truncate font-mono font-bold text-white">
                    {profile?.rollNumber || 'â€”'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-blue-200" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-blue-200">
                    College Email
                  </p>
                  <p className="truncate font-medium text-white">
                    {profile?.email || 'â€”'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Building className="h-4 w-4 shrink-0 text-blue-200" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-blue-200">
                    Department
                  </p>
                  <p className="truncate font-medium text-white">
                    {profile?.department || 'â€”'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 shrink-0 text-blue-200" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-blue-200">
                    Course &amp; Semester
                  </p>
                  <p className="truncate font-medium text-white">
                    {profile?.course || 'â€”'} â€¢ {profile?.semester || 'â€”'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* KPI Statistics */}
        {loading ? (
          <CardSkeleton count={4} />
        ) : (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Complaints"
              value={stats.total}
              subtext="All issues submitted by you"
              icon={ClipboardList}
              tone="navy"
            />
            <StatCard
              label="Pending Complaints"
              value={stats.pending}
              subtext="Awaiting management review"
              icon={Clock}
              tone="orange"
            />
            <StatCard
              label="In Progress"
              value={stats.inProgress}
              subtext="Assigned to campus team"
              icon={Wrench}
              tone="blue"
            />
            <StatCard
              label="Resolved"
              value={stats.resolved}
              subtext="Completed & verified"
              icon={CheckCircle2}
              tone="green"
            />
          </section>
        )}

        {/* Quick Actions & Recent Complaints */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-navy-900">
                Recent Complaints
              </h3>
              <p className="text-xs text-slate-500">
                Only complaints registered under your student account appear here.
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                to="/student/track"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <SearchCheck className="h-3.5 w-3.5 text-royal-600" />
                Track by ID
              </Link>
              <Link
                to="/student/complaints"
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-royal-600 transition hover:bg-blue-50"
              >
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {loading ? (
            <TableSkeleton rows={4} />
          ) : recent.length === 0 ? (
            <div className="shadow-card rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-royal-600">
                <ClipboardList className="h-6 w-6" />
              </div>
              <h4 className="mt-4 font-display text-lg font-bold text-navy-900">
                No complaints registered yet
              </h4>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                Spot a broken computer, faulty projector, Wi-Fi drop, or campus
                facility problem? Report it now for transparent tracking.
              </p>
              <Link
                to="/student/register-complaint"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-royal-500"
              >
                <PlusCircle className="h-4 w-4" />
                Register Your First Complaint
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {recent.map((complaint) => (
                <ComplaintCard
                  key={complaint.complaintId}
                  complaint={complaint}
                  detailPath={`/student/complaints/${complaint.complaintId}`}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
