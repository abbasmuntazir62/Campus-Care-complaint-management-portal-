import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  User,
  Hash,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Save,
  Maximize2,
  X,
  Mail,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatusBadge from '@/components/common/StatusBadge';
import CategoryIcon from '@/components/common/CategoryIcon';
import ComplaintProgressTracker, {
  ComplaintHistoryList,
} from '@/components/complaints/ComplaintTimeline';
import { PageLoader } from '@/components/common/LoadingSkeleton';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  ADMIN_SIDEBAR_ITEMS,
  STUDENT_SIDEBAR_ITEMS,
} from '@/config/navigation';
import {
  COMPLAINT_STATUSES,
  MANAGEMENT_TEAMS,
  STATUS_LIST,
} from '@/config/institution';
import {
  getComplaintById,
  subscribeComplaintHistory,
  updateComplaintByAdmin,
} from '@/services/complaintService';
import { formatDate, getFriendlySupabaseError } from '@/utils/formatters';

export default function ComplaintDetails() {
  const { complaintId } = useParams();
  const { user, profile, isAdmin } = useAuth();
  const { toast } = useToast();

  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Admin action form state
  const [nextStatus, setNextStatus] = useState(COMPLAINT_STATUSES.PENDING);
  const [assignedTeam, setAssignedTeam] = useState('');
  const [adminRemarks, setAdminRemarks] = useState('');
  const [resolutionDetails, setResolutionDetails] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [saving, setSaving] = useState(false);

  const sidebarItems = isAdmin ? ADMIN_SIDEBAR_ITEMS : STUDENT_SIDEBAR_ITEMS;
  const backPath = isAdmin ? '/admin/complaints' : '/student/complaints';

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    getComplaintById(complaintId)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setError('Complaint record not found or you do not have access.');
          setComplaint(null);
        } else if (!isAdmin && data.studentId !== user?.uid) {
          setError('Access denied. Students can only view their own complaints.');
          setComplaint(null);
        } else {
          setComplaint(data);
          setNextStatus(data.status || COMPLAINT_STATUSES.PENDING);
          setAssignedTeam(data.assignedTeam || '');
          setAdminRemarks(data.adminRemarks || '');
          setResolutionDetails(data.resolutionDetails || '');
          setRejectionReason(data.rejectionReason || '');
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(getFriendlySupabaseError(err));
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [complaintId, isAdmin, user?.uid]);

  useEffect(() => {
    if (!complaint?.complaintId || !user?.uid) return undefined;
    const unsub = subscribeComplaintHistory(
      complaint.complaintId,
      complaint.studentId,
      isAdmin,
      (entries) => setHistory(entries),
      () => {}
    );
    return () => unsub();
  }, [complaint?.complaintId, complaint?.studentId, isAdmin, user?.uid]);

  const handleAdminSave = async (e) => {
    e.preventDefault();
    if (!isAdmin || !complaint) return;

    setSaving(true);
    try {
      await updateComplaintByAdmin({
        complaint,
        nextStatus,
        assignedTeam,
        adminRemarks,
        rejectionReason,
        resolutionDetails,
        adminProfile: profile,
      });

      const refreshed = await getComplaintById(complaint.complaintId);
      setComplaint(refreshed);
      toast.success(
        `Complaint ${complaint.complaintId} updated to ${nextStatus}.`,
        'Update Saved'
      );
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
      pageTitle={`Complaint ${complaintId}`}
      pageSubtitle="Full issue details, visual status tracker, and audit timeline"
    >
      <div className="animate-fade-in space-y-6">
        <Link
          to={backPath}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {isAdmin ? 'All Complaints' : 'My Complaints'}
        </Link>

        {loading ? (
          <PageLoader label="Loading complaint details..." />
        ) : error || !complaint ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            {error || 'Complaint not found.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Main Column */}
            <div className="space-y-6 lg:col-span-8">
              {/* Header & Description Card */}
              <section className="shadow-card rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-royal-600">
                      <CategoryIcon
                        categoryName={complaint.category}
                        className="h-6 w-6"
                      />
                    </div>
                    <div>
                      <p className="font-mono text-xs font-bold text-royal-600">
                        {complaint.complaintId}
                      </p>
                      <h2 className="mt-1 font-display text-xl font-extrabold text-navy-900 sm:text-2xl">
                        {complaint.title}
                      </h2>
                      <p className="mt-1 text-xs font-medium text-slate-500">
                        {complaint.category}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={complaint.status} />
                </div>

                {/* Progress Stepper */}
                <div className="border-b border-slate-100 py-6">
                  <ComplaintProgressTracker status={complaint.status} />
                </div>

                {/* Description */}
                <div className="pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Problem Description
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {complaint.description}
                  </p>
                </div>

                {/* Metadata Grid */}
                <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-royal-600" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Campus Location
                      </p>
                      <p className="text-sm font-medium text-slate-800">
                        {complaint.location}
                        {complaint.roomNumber
                          ? ` â€¢ Room ${complaint.roomNumber}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-royal-600" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Submitted On
                      </p>
                      <p className="text-sm font-medium text-slate-800">
                        {formatDate(complaint.createdAt, true)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5">
                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-royal-600" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Assigned Team
                      </p>
                      <p className="text-sm font-semibold text-navy-900">
                        {complaint.assignedTeam || 'Pending Assignment'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5">
                    <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-royal-600" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Admin Remarks
                      </p>
                      <p className="text-sm text-slate-700">
                        {complaint.adminRemarks || 'None added yet.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Resolution / Rejection Banners */}
                {complaint.resolutionDetails && (
                  <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Resolution Details
                    </div>
                    <p className="mt-1.5 text-sm text-emerald-900">
                      {complaint.resolutionDetails}
                    </p>
                    {complaint.resolvedAt && (
                      <p className="mt-1 text-xs text-emerald-700">
                        Resolved on {formatDate(complaint.resolvedAt, true)}
                      </p>
                    )}
                  </div>
                )}

                {complaint.rejectionReason && (
                  <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-700">
                      <AlertTriangle className="h-4 w-4" />
                      Rejection Reason
                    </div>
                    <p className="mt-1.5 text-sm text-red-900">
                      {complaint.rejectionReason}
                    </p>
                  </div>
                )}

                {/* Uploaded Evidence */}
                {complaint.imageURL && (
                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Uploaded Image Attachment
                    </h3>
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="group relative block overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
                    >
                      <img
                        src={complaint.imageURL}
                        alt={`Attachment for ${complaint.complaintId}`}
                        className="max-h-72 w-full object-contain transition group-hover:scale-[1.01]"
                      />
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-navy-900/80 px-3 py-1.5 text-xs font-semibold text-white">
                        <Maximize2 className="h-3.5 w-3.5" />
                        Expand
                      </span>
                    </button>
                  </div>
                )}
              </section>

              {/* Audit Timeline */}
              <section className="shadow-card rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8">
                <h3 className="mb-4 font-display text-lg font-bold text-navy-900">
                  Complaint Audit Timeline
                </h3>
                <ComplaintHistoryList history={history} />
              </section>
            </div>

            {/* Right Sidebar */}
            <aside className="space-y-5 lg:col-span-4">
              {/* Student Reporter Card */}
              <div className="shadow-card rounded-2xl border border-slate-200/80 bg-white p-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Reported By
                </h3>
                <div className="mt-3 space-y-2.5 text-sm">
                  <div className="flex items-center gap-2.5">
                    <User className="h-4 w-4 text-royal-600" />
                    <span className="font-semibold text-navy-900">
                      {complaint.studentName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Hash className="h-4 w-4 text-royal-600" />
                    <span className="font-mono text-xs font-semibold text-slate-700">
                      {complaint.rollNumber}
                    </span>
                  </div>
                  {complaint.studentEmail && (
                    <div className="flex items-center gap-2.5">
                      <Mail className="h-4 w-4 text-royal-600" />
                      <span className="truncate text-xs text-slate-600">
                        {complaint.studentEmail}
                      </span>
                    </div>
                  )}
                  {complaint.department && (
                    <p className="text-xs text-slate-500">
                      Dept: <strong className="text-slate-700">{complaint.department}</strong>
                    </p>
                  )}
                </div>
              </div>

              {/* Admin Action Panel */}
              {isAdmin && (
                <form
                  onSubmit={handleAdminSave}
                  className="shadow-card space-y-4 rounded-2xl border border-blue-200/80 bg-white p-5"
                >
                  <div>
                    <h3 className="font-display text-base font-bold text-navy-900">
                      Manage Complaint
                    </h3>
                    <p className="text-xs text-slate-500">
                      Assign a team, update status, and notify the student.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Assigned Management Team
                    </label>
                    <select
                      value={assignedTeam}
                      onChange={(e) => setAssignedTeam(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white"
                    >
                      <option value="">Unassigned</option>
                      {MANAGEMENT_TEAMS.map((team) => (
                        <option key={team.id} value={team.name}>
                          {team.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Status
                    </label>
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white"
                    >
                      {STATUS_LIST.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Admin Remarks
                    </label>
                    <textarea
                      rows={2}
                      value={adminRemarks}
                      onChange={(e) => setAdminRemarks(e.target.value)}
                      placeholder="Add progress notes or instructions..."
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm outline-none transition focus:border-royal-500 focus:bg-white"
                    />
                  </div>

                  {nextStatus === COMPLAINT_STATUSES.RESOLVED && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-700">
                        Resolution Details *
                      </label>
                      <textarea
                        rows={3}
                        value={resolutionDetails}
                        onChange={(e) => setResolutionDetails(e.target.value)}
                        placeholder="Explain how the issue was fixed and verified..."
                        className="mt-1.5 w-full rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:bg-white"
                        required
                      />
                    </div>
                  )}

                  {nextStatus === COMPLAINT_STATUSES.REJECTED && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-red-700">
                        Rejection Reason *
                      </label>
                      <textarea
                        rows={3}
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Provide a clear reason for rejecting this complaint..."
                        className="mt-1.5 w-full rounded-xl border border-red-200 bg-red-50/40 px-3 py-2 text-sm outline-none transition focus:border-red-500 focus:bg-white"
                        required
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    {saving ? 'Saving Update...' : 'Save Management Update'}
                  </button>
                </form>
              )}
            </aside>
          </div>
        )}
      </div>

      {/* Image Lightbox Modal */}
      {lightboxOpen && complaint?.imageURL && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-white p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute right-4 top-4 rounded-full bg-navy-900/90 p-2 text-white hover:bg-red-600"
              aria-label="Close image preview"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={complaint.imageURL}
              alt="Full complaint evidence"
              className="max-h-[85vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
