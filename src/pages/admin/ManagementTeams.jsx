import React, { useEffect, useState } from 'react';
import { Users, Mail, CheckCircle2, Clock, Wrench } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { ADMIN_SIDEBAR_ITEMS } from '@/config/navigation';
import {
  COMPLAINT_STATUSES,
  MANAGEMENT_TEAMS,
} from '@/config/institution';
import { subscribeAllComplaints } from '@/services/complaintService';
import { getFriendlySupabaseError } from '@/utils/formatters';

export default function ManagementTeams() {
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const unsub = subscribeAllComplaints(
      (items) => setComplaints(items),
      (err) => setError(getFriendlySupabaseError(err))
    );
    return () => unsub();
  }, []);

  const getTeamMetrics = (teamName) => {
    const assigned = complaints.filter((c) => c.assignedTeam === teamName);
    return {
      total: assigned.length,
      active: assigned.filter(
        (c) =>
          c.status === COMPLAINT_STATUSES.PENDING ||
          c.status === COMPLAINT_STATUSES.IN_PROGRESS
      ).length,
      resolved: assigned.filter((c) => c.status === COMPLAINT_STATUSES.RESOLVED)
        .length,
    };
  };

  return (
    <DashboardLayout
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
      portalLabel="Admin Portal"
      pageTitle="Management Teams"
      pageSubtitle="Specialized campus units responsible for resolving assigned complaints"
    >
      <div className="animate-fade-in space-y-5">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {MANAGEMENT_TEAMS.map((team) => {
            const metrics = getTeamMetrics(team.name);
            return (
              <div
                key={team.id}
                className="shadow-card flex flex-col rounded-3xl border border-slate-200/80 bg-white p-6 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card-hover"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-blue-300">
                    <Users className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-royal-600">
                    {metrics.total} Assigned
                  </span>
                </div>

                <h3 className="mt-4 font-display text-lg font-bold text-navy-900">
                  {team.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {team.department}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {team.focus}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {team.categories.map((cat) => (
                    <span
                      key={cat}
                      className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600"
                    >
                      {cat}
                    </span>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-slate-100 bg-slate-50 p-3 text-center text-xs">
                  <div>
                    <p className="flex items-center justify-center gap-1 text-slate-500">
                      <Clock className="h-3 w-3" /> Total
                    </p>
                    <p className="mt-0.5 font-display text-lg font-bold text-navy-900">
                      {metrics.total}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center justify-center gap-1 text-blue-600">
                      <Wrench className="h-3 w-3" /> Active
                    </p>
                    <p className="mt-0.5 font-display text-lg font-bold text-royal-600">
                      {metrics.active}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center justify-center gap-1 text-emerald-600">
                      <CheckCircle2 className="h-3 w-3" /> Solved
                    </p>
                    <p className="mt-0.5 font-display text-lg font-bold text-emerald-600">
                      {metrics.resolved}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <Mail className="h-3.5 w-3.5 text-royal-600" />
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800">{team.leadName}</p>
                    <p className="truncate font-mono text-[11px] text-slate-500">
                      {team.leadEmail}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
