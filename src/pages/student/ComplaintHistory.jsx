import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, ArrowRight } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatusBadge from '@/components/common/StatusBadge';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { useAuth } from '@/context/AuthContext';
import { STUDENT_SIDEBAR_ITEMS } from '@/config/navigation';
import { subscribeStudentAllHistory } from '@/services/complaintService';
import { formatDate, getFriendlySupabaseError } from '@/utils/formatters';

export default function ComplaintHistory() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.uid) return undefined;
    const unsub = subscribeStudentAllHistory(
      user.uid,
      (items) => {
        setEntries(items);
        setLoading(false);
        setError('');
      },
      (err) => {
        setError(getFriendlySupabaseError(err));
        setLoading(false);
      }
    );
    return () => unsub();
  }, [user?.uid]);

  return (
    <DashboardLayout
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
      portalLabel="Student Portal"
      pageTitle="Complaint History"
      pageSubtitle="Complete chronological audit log of every status update on your complaints"
    >
      <div className="animate-fade-in space-y-5">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <TableSkeleton rows={6} />
        ) : entries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-royal-600">
              <History className="h-6 w-6" />
            </div>
            <p className="mt-4 font-display text-base font-bold text-navy-900">
              No history entries yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Status changes, team assignments, and resolution remarks will be
              logged here with timestamps.
            </p>
          </div>
        ) : (
          <div className="shadow-card rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <ol className="space-y-4">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 transition hover:border-blue-200 hover:bg-white sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-royal-600">
                        {entry.complaintId}
                      </span>
                      <StatusBadge status={entry.newStatus} size="sm" />
                      {entry.previousStatus && (
                        <span className="text-xs text-slate-400">
                          from {entry.previousStatus}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-700">{entry.remarks}</p>
                    <p className="text-xs text-slate-500">
                      Updated by{' '}
                      <strong className="font-semibold text-slate-700">
                        {entry.updatedBy}
                      </strong>{' '}
                      â€¢ {formatDate(entry.timestamp, true)}
                    </p>
                  </div>
                  <Link
                    to={`/student/complaints/${entry.complaintId}`}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-royal-600 hover:text-royal-500"
                  >
                    View
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
