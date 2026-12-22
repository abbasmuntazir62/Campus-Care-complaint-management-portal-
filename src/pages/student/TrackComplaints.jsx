import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, Users, MessageSquare, CheckCircle2, AlertTriangle } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatusBadge from '@/components/common/StatusBadge';
import ComplaintProgressTracker, {
  ComplaintHistoryList,
} from '@/components/complaints/ComplaintTimeline';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { useAuth } from '@/context/AuthContext';
import { STUDENT_SIDEBAR_ITEMS } from '@/config/navigation';
import {
  subscribeComplaintHistory,
  subscribeStudentComplaints,
} from '@/services/complaintService';
import { formatDate, getFriendlySupabaseError } from '@/utils/formatters';
import { INSTITUTION } from '@/config/institution';

export default function TrackComplaints() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [lookupInput, setLookupInput] = useState('');
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.uid) return undefined;
    const unsub = subscribeStudentComplaints(
      user.uid,
      (items) => {
        setComplaints(items);
        setLoading(false);
        if (items.length > 0) {
          setSelectedId((prev) => prev || items[0].complaintId);
        }
      },
      (err) => {
        setError(getFriendlySupabaseError(err));
        setLoading(false);
      }
    );
    return () => unsub();
  }, [user?.uid]);

  const selectedComplaint = complaints.find((c) => c.complaintId === selectedId);

  useEffect(() => {
    if (!selectedComplaint?.complaintId || !user?.uid) {
      setHistory([]);
      return undefined;
    }
    const unsub = subscribeComplaintHistory(
      selectedComplaint.complaintId,
      user.uid,
      false,
      (entries) => setHistory(entries),
      () => setHistory([])
    );
    return () => unsub();
  }, [selectedComplaint?.complaintId, user?.uid]);

  const handleLookup = (e) => {
    e.preventDefault();
    const target = lookupInput.trim().toUpperCase();
    const match = complaints.find(
      (c) => c.complaintId.toUpperCase() === target
    );
    if (match) {
      setSelectedId(match.complaintId);
      setError('');
    } else {
      setError(
        `No complaint with ID "${lookupInput.trim()}" was found in your account.`
      );
    }
  };

  return (
    <DashboardLayout
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
      portalLabel="Student Portal"
      pageTitle="Track Complaints"
      pageSubtitle="Inspect live complaint progress, assigned management teams, and remarks"
    >
      <div className="animate-fade-in space-y-6">
        {/* Search bar */}
        <form
          onSubmit={handleLookup}
          className="shadow-card flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder={`Enter Complaint ID (e.g., CC-${INSTITUTION.shortName}-${INSTITUTION.academicYear}-1001)`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 font-mono text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
          >
            Track ID
          </button>
        </form>

        {error && (
          <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800">
            {error}
          </div>
        )}

        {loading ? (
          <TableSkeleton rows={5} />
        ) : complaints.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <p className="font-display text-base font-bold text-navy-900">
              No complaints to track yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Submit your first campus complaint to monitor its visual timeline here.
            </p>
            <Link
              to="/student/register-complaint"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-royal-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Register Complaint
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Complaint Selector List */}
            <div className="space-y-2.5 lg:col-span-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Your Complaints ({complaints.length})
              </p>
              <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
                {complaints.map((item) => {
                  const isActive = item.complaintId === selectedId;
                  return (
                    <button
                      key={item.complaintId}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.complaintId);
                        setError('');
                      }}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        isActive
                          ? 'border-royal-500 bg-blue-50/70 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-blue-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-royal-600">
                          {item.complaintId}
                        </span>
                        <StatusBadge status={item.status} size="sm" />
                      </div>
                      <p className="mt-1.5 truncate text-sm font-bold text-slate-900">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatDate(item.createdAt)} â€¢ {item.category}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Tracking Card */}
            {selectedComplaint && (
              <div className="space-y-5 lg:col-span-8">
                <div className="shadow-card rounded-3xl border border-slate-200/80 bg-white p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <p className="font-mono text-xs font-bold text-royal-600">
                        {selectedComplaint.complaintId}
                      </p>
                      <h2 className="mt-1 font-display text-xl font-extrabold text-navy-900">
                        {selectedComplaint.title}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        {selectedComplaint.category} â€¢ Submitted{' '}
                        {formatDate(selectedComplaint.createdAt, true)}
                      </p>
                    </div>
                    <StatusBadge status={selectedComplaint.status} />
                  </div>

                  {/* Visual Progress Stepper */}
                  <div className="py-6">
                    <ComplaintProgressTracker status={selectedComplaint.status} />
                  </div>

                  {/* Status Info Blocks */}
                  <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                        <Users className="h-3.5 w-3.5 text-royal-600" />
                        Assigned Management Team
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-navy-900">
                        {selectedComplaint.assignedTeam || 'Pending Assignment'}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                        <MessageSquare className="h-3.5 w-3.5 text-royal-600" />
                        Admin Remarks
                      </div>
                      <p className="mt-1.5 text-sm text-slate-700">
                        {selectedComplaint.adminRemarks ||
                          'No remarks added by management yet.'}
                      </p>
                    </div>
                  </div>

                  {selectedComplaint.resolutionDetails && (
                    <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Resolution Details
                      </div>
                      <p className="mt-1.5 text-sm text-emerald-900">
                        {selectedComplaint.resolutionDetails}
                      </p>
                    </div>
                  )}

                  {selectedComplaint.rejectionReason && (
                    <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-700">
                        <AlertTriangle className="h-4 w-4" />
                        Rejection Reason
                      </div>
                      <p className="mt-1.5 text-sm text-red-900">
                        {selectedComplaint.rejectionReason}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 flex justify-end">
                    <Link
                      to={`/student/complaints/${selectedComplaint.complaintId}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:text-royal-500"
                    >
                      Open Full Complaint Details
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                {/* History Timeline */}
                <div className="shadow-card rounded-3xl border border-slate-200/80 bg-white p-6">
                  <h3 className="mb-4 font-display text-base font-bold text-navy-900">
                    Activity Timeline
                  </h3>
                  <ComplaintHistoryList history={history} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
