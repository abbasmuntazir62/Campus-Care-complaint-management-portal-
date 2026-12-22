import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, ArrowRight, RotateCcw } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatusBadge from '@/components/common/StatusBadge';
import ComplaintCard from '@/components/complaints/ComplaintCard';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { ADMIN_SIDEBAR_ITEMS } from '@/config/navigation';
import {
  COMPLAINT_CATEGORIES,
  MANAGEMENT_TEAMS,
  STATUS_LIST,
} from '@/config/institution';
import { subscribeAllComplaints } from '@/services/complaintService';
import { formatDate, getFriendlySupabaseError } from '@/utils/formatters';

export default function AdminComplaints({ statusPreset = 'ALL', title = 'All Complaints' }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(statusPreset);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [teamFilter, setTeamFilter] = useState('ALL');

  useEffect(() => {
    setStatusFilter(statusPreset);
  }, [statusPreset]);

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

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return complaints.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) return false;
      if (teamFilter === 'UNASSIGNED' && item.assignedTeam) return false;
      if (
        teamFilter !== 'ALL' &&
        teamFilter !== 'UNASSIGNED' &&
        item.assignedTeam !== teamFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.complaintId?.toLowerCase().includes(q) ||
        item.studentName?.toLowerCase().includes(q) ||
        item.rollNumber?.toLowerCase().includes(q) ||
        item.title?.toLowerCase().includes(q) ||
        item.location?.toLowerCase().includes(q)
      );
    });
  }, [complaints, searchTerm, statusFilter, categoryFilter, teamFilter]);

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter(statusPreset);
    setCategoryFilter('ALL');
    setTeamFilter('ALL');
  };

  return (
    <DashboardLayout
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
      portalLabel="Admin Portal"
      pageTitle={title}
      pageSubtitle={`Showing ${filtered.length} of ${complaints.length} total complaints`}
    >
      <div className="animate-fade-in space-y-5">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Search & Filter Controls */}
        <div className="shadow-card grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ID, student name, or roll number..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div className="relative md:col-span-2">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-2 text-sm outline-none transition focus:border-royal-500 focus:bg-white"
            >
              <option value="ALL">All Statuses</option>
              {STATUS_LIST.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white"
            >
              <option value="ALL">All Categories</option>
              {COMPLAINT_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.shortLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 md:col-span-3">
            <select
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white"
            >
              <option value="ALL">All Teams</option>
              <option value="UNASSIGNED">Unassigned</option>
              {MANAGEMENT_TEAMS.map((team) => (
                <option key={team.id} value={team.name}>
                  {team.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={resetFilters}
              title="Reset filters"
              className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 hover:text-navy-900"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <p className="font-display text-base font-bold text-navy-900">
              No complaints match your filters
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search query or switching status filters.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="shadow-card hidden overflow-x-auto rounded-2xl border border-slate-200/80 bg-white lg:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Complaint ID</th>
                    <th className="px-5 py-3.5">Student / Roll No</th>
                    <th className="px-5 py-3.5">Title &amp; Location</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Assigned Team</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => (
                    <tr
                      key={item.complaintId}
                      className="transition hover:bg-blue-50/30"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-royal-600">
                        {item.complaintId}
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-xs font-semibold text-slate-900">
                          {item.studentName}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {item.rollNumber}
                        </p>
                      </td>
                      <td className="max-w-[230px] px-5 py-4">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {item.title}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {item.location}
                          {item.roomNumber ? ` â€¢ ${item.roomNumber}` : ''}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {item.category}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {item.assignedTeam || (
                          <span className="italic text-slate-400">Unassigned</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={item.status} size="sm" />
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <Link
                          to={`/admin/complaints/detail/${item.complaintId}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-royal-600"
                        >
                          Manage
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile & tablet cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:hidden">
              {filtered.map((item) => (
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
      </div>
    </DashboardLayout>
  );
}
