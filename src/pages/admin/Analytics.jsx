import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { CheckCircle2, ClipboardList, Percent, Users } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/common/StatCard';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { ADMIN_SIDEBAR_ITEMS } from '@/config/navigation';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  MANAGEMENT_TEAMS,
} from '@/config/institution';
import {
  computeComplaintStats,
  subscribeAllComplaints,
} from '@/services/complaintService';
import { getFriendlySupabaseError } from '@/utils/formatters';

const STATUS_COLORS = {
  Pending: '#F97316',
  'In Progress': '#2563EB',
  Resolved: '#10B981',
  Rejected: '#EF4444',
};

export default function Analytics() {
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
  const resolutionRate =
    stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;
  const assignedCount = complaints.filter((c) => Boolean(c.assignedTeam)).length;

  const statusChartData = useMemo(
    () =>
      [
        { name: 'Pending', value: stats.pending },
        { name: 'In Progress', value: stats.inProgress },
        { name: 'Resolved', value: stats.resolved },
        { name: 'Rejected', value: stats.rejected },
      ].filter((d) => d.value > 0),
    [stats]
  );

  const categoryChartData = useMemo(() => {
    const map = {};
    COMPLAINT_CATEGORIES.forEach((cat) => {
      map[cat.name] = { name: cat.shortLabel, count: 0 };
    });
    complaints.forEach((item) => {
      if (!map[item.category]) {
        map[item.category] = { name: item.category, count: 0 };
      }
      map[item.category].count += 1;
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [complaints]);

  const teamChartData = useMemo(() => {
    return MANAGEMENT_TEAMS.map((team) => {
      const list = complaints.filter((c) => c.assignedTeam === team.name);
      return {
        name: team.name.replace(' Team', '').replace(' Maintenance', ''),
        Active: list.filter(
          (c) =>
            c.status === COMPLAINT_STATUSES.PENDING ||
            c.status === COMPLAINT_STATUSES.IN_PROGRESS
        ).length,
        Resolved: list.filter((c) => c.status === COMPLAINT_STATUSES.RESOLVED)
          .length,
        Rejected: list.filter((c) => c.status === COMPLAINT_STATUSES.REJECTED)
          .length,
      };
    });
  }, [complaints]);

  return (
    <DashboardLayout
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
      portalLabel="Admin Portal"
      pageTitle="Reports & Analytics"
      pageSubtitle="Live institutional metrics computed directly from Supabase"
    >
      <div className="animate-fade-in space-y-6">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Volume"
            value={stats.total}
            subtext="All registered complaints"
            icon={ClipboardList}
            tone="navy"
          />
          <StatCard
            label="Resolution Rate"
            value={`${resolutionRate}%`}
            subtext={`${stats.resolved} complaints resolved`}
            icon={Percent}
            tone="green"
          />
          <StatCard
            label="Assigned to Teams"
            value={assignedCount}
            subtext={`${stats.total - assignedCount} awaiting assignment`}
            icon={Users}
            tone="blue"
          />
          <StatCard
            label="Resolved Count"
            value={stats.resolved}
            subtext="Verified & closed cases"
            icon={CheckCircle2}
            tone="green"
          />
        </section>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Status Donut */}
              <div className="shadow-card rounded-3xl border border-slate-200/80 bg-white p-6 lg:col-span-5">
                <h3 className="font-display text-base font-bold text-navy-900">
                  Complaints by Status
                </h3>
                <p className="text-xs text-slate-500">
                  Distribution across Pending, In Progress, Resolved, and Rejected
                </p>

                {statusChartData.length === 0 ? (
                  <div className="flex h-64 items-center justify-center text-sm text-slate-400">
                    No complaint data available yet.
                  </div>
                ) : (
                  <div className="mt-4 h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusChartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={62}
                          outerRadius={95}
                          paddingAngle={3}
                        >
                          {statusChartData.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={STATUS_COLORS[entry.name] || '#64748B'}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Team Workload Stacked Bar */}
              <div className="shadow-card rounded-3xl border border-slate-200/80 bg-white p-6 lg:col-span-7">
                <h3 className="font-display text-base font-bold text-navy-900">
                  Management Team Workload
                </h3>
                <p className="text-xs text-slate-500">
                  Active vs. resolved vs. rejected complaints per team
                </p>

                <div className="mt-4 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={teamChartData}
                      margin={{ top: 10, right: 16, left: -12, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="Active" stackId="a" fill="#2563EB" radius={[0, 0, 0, 0]} />
                      <Bar dataKey="Resolved" stackId="a" fill="#10B981" radius={[0, 0, 0, 0]} />
                      <Bar dataKey="Rejected" stackId="a" fill="#EF4444" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="shadow-card rounded-3xl border border-slate-200/80 bg-white p-6">
              <h3 className="font-display text-base font-bold text-navy-900">
                Complaints by Category
              </h3>
              <p className="text-xs text-slate-500">
                Identify recurring campus facility hotspots across all 12 categories
              </p>

              <div className="mt-4 h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryChartData}
                    margin={{ top: 10, right: 16, left: -12, bottom: 38 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis
                      dataKey="name"
                      angle={-25}
                      textAnchor="end"
                      interval={0}
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Complaints" fill="#1D4ED8" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
