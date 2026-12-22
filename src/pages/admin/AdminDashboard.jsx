import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  Wrench,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Mail,
  Building,
  Users,
  BarChart3,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/common/StatCard';
import StatusBadge from '@/components/common/StatusBadge';
import ComplaintCard from '@/components/complaints/ComplaintCard';
import { CardSkeleton, TableSkeleton } from '@/components/common/LoadingSkeleton';
import { useAuth } from '@/context/AuthContext';
import { ADMIN_SIDEBAR_ITEMS } from '@/config/navigation';
import {
  computeComplaintStats,
  subscribeAllComplaints,
} from '@/services/complaintService';
import { formatDate, getFriendlySupabaseError } from '@/utils/formatters';
import { INSTITUTION } from '@/config/institution';

export default function AdminDashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const unsub = subscribeAllComplaints(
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
    return () => unsub();
  }, []);

  const stats = computeComplaintStats(complaints);
  const recent = complaints.slice(0, 6);

  return (
    <DashboardLayout
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
      portalLabel="Admin Portal"
      pageTitle="Admin Dashboard"
      pageSubtitle={`${INSTITUTION.collegeName} Management Console`}
      headerActions={
        <Link
          to="/admin/analytics"
          className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-navy-800 sm:text-sm"
        >
          <BarChart3 className="h-4 w-4 text-blue-300" />
          <span className="hidden sm:inline">Analytics</span>
        </Link>
      }
    >
      <div className="animate-fade-in space-y-6">
        {/* Management Greeting Hero */}
        <section className="overflow-hidden rounded-3xl bg-navy-950 p-6 text-white shadow-card sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <span className="inline-flex rounded-full border border-blue-400/25 bg-blue-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-200">
                College Management Team
              </span>
              <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
                Welcome Back, {profile?.fullName || 'Administrator'}!
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-slate-300">
                Review incoming campus complaints, assign responsible teams, and
                keep students updated through verified resolution records.
              </p>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs lg:min-w-[320px]">
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-blue-300" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Official Email
                  </p>
                  <p className="truncate font-mono text-white">
                    {profile?.email || 'â€”'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Building className="h-4 w-4 shrink-0 text-blue-300" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Department
                  </p>
                  <p className="truncate font-medium text-white">
                    {profile?.department || 'â€”'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4 shrink-0 text-blue-300" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Assigned Team
                  </p>
                  <p className="truncate font-semibold text-blue-200">
                    {profile?.assignedTeam || 'Campus Administration Team'}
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

        {/* 5 Admin KPI Cards */}
        {loading ? (
          <CardSkeleton count={5} />
        ) : (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <StatCard
              label="Total Complaints"
              value={stats.total}
              icon={ClipboardList}
              tone="navy"
              onClick={() => navigate('/admin/complaints')}
            />
            <StatCard
              label="Pending"
              value={stats.pending}
              icon={Clock}
              tone="orange"
              onClick={() => navigate('/admin/complaints/pending')}
            />
            <StatCard
              label="In Progress"
              value={stats.inProgress}
              icon={Wrench}
              tone="blue"
              onClick={() => navigate('/admin/complaints/in-progress')}
            />
            <StatCard
              label="Resolved"
              value={stats.resolved}
              icon={CheckCircle2}
              tone="green"
              onClick={() => navigate('/admin/complaints/resolved')}
            />
            <StatCard
              label="Rejected"
              value={stats.rejected}
              icon={XCircle}
              tone="red"
              onClick={() => navigate('/admin/complaints/rejected')}
            />
          </section>
        )}

        {/* Recent Complaints Table */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-navy-900">
                Recent Student Submissions
              </h3>
              <p className="text-xs text-slate-500">
                Click any row to assign a management team or update status.
              </p>
            </div>
            <Link
              to="/admin/complaints"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:text-royal-500"
            >
              Manage All Complaints
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <TableSkeleton rows={5} />
          ) : recent.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <p className="font-display text-base font-bold text-navy-900">
                No complaints in Supabase yet
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Student submissions will appear here automatically in real time.
              </p>
            </div>
          ) : (
            <>
              <div className="shadow-card hidden overflow-x-auto rounded-2xl border border-slate-200/80 bg-white lg:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">ID</th>
                      <th className="px-5 py-3.5">Student</th>
                      <th className="px-5 py-3.5">Issue Title</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Team</th>
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recent.map((item) => (
                      <tr
                        key={item.complaintId}
                        className="transition hover:bg-blue-50/30"
                      >
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-royal-600">
                          {item.complaintId}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-xs font-semibold text-slate-900">
                            {item.studentName}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500">
                            {item.rollNumber}
                          </p>
                        </td>
                        <td className="max-w-[220px] truncate px-5 py-3.5 text-xs font-semibold text-slate-800">
                          {item.title}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {item.category}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {item.assignedTeam || (
                            <span className="italic text-slate-400">Unassigned</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={item.status} size="sm" />
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-right">
                          <Link
                            to={`/admin/complaints/detail/${item.complaintId}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-royal-600"
                          >
                            Review
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:hidden">
                {recent.map((item) => (
                  <ComplaintCard
                    key={item.complaintId}
                    complaint={item}
                    detailPath={`/admin/complaints/detail/${item.complaintId}`}
                    showStudent
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
