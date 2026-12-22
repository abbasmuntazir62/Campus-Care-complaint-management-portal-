import { requireSupabase, STORAGE_BUCKET } from '../lib/supabase';
import { COMPLAINT_STATUSES } from '../config/institution';
import { validateImageFile } from '../utils/validators';

const COMPLAINT_SELECT = `
  id,
  complaint_number,
  student_id,
  title,
  category,
  description,
  location,
  room_number,
  image_url,
  status,
  assigned_team,
  admin_remarks,
  rejection_reason,
  resolution_details,
  resolved_at,
  created_at,
  updated_at,
  student:profiles!complaints_student_id_fkey (
    full_name,
    email,
    roll_number,
    department
  )
`;

const HISTORY_SELECT = `
  id,
  complaint_id,
  updated_by,
  updated_by_name,
  updated_by_role,
  previous_status,
  new_status,
  assigned_team,
  remarks,
  created_at,
  complaint:complaints!complaint_history_complaint_id_fkey (
    complaint_number,
    student_id
  )
`;

const SIGNED_URL_EXPIRY_SECONDS = 3600; // 1 hour

/**
 * Resolves a stored private Storage object path into a short-lived signed URL.
 * Already-signed or full http(s) URLs are returned directly.
 */
async function resolveImageUrl(storedPath) {
  if (!storedPath) return '';
  if (/^https?:\/\//i.test(storedPath)) return storedPath;

  try {
    const supabase = requireSupabase();
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(storedPath, SIGNED_URL_EXPIRY_SECONDS);
    if (error) return '';
    return data?.signedUrl || '';
  } catch {
    return '';
  }
}

export function mapComplaintRow(row, signedImageUrl = '') {
  if (!row) return null;
  const studentInfo = Array.isArray(row.student) ? row.student[0] : row.student;
  return {
    id: row.id, // UUID primary key
    complaintId: row.complaint_number, // Human-readable ID e.g. CC-NVIT-2026-1001
    studentId: row.student_id,
    studentName: studentInfo?.full_name || 'Student',
    studentEmail: studentInfo?.email || '',
    rollNumber: studentInfo?.roll_number || '',
    department: studentInfo?.department || '',
    title: row.title,
    category: row.category,
    description: row.description,
    location: row.location,
    roomNumber: row.room_number || '',
    imagePath: row.image_url || '',
    imageURL:
      signedImageUrl ||
      (row.image_url && /^https?:\/\//i.test(row.image_url)
        ? row.image_url
        : ''),
    status: row.status,
    assignedTeam: row.assigned_team || null,
    adminRemarks: row.admin_remarks || '',
    rejectionReason: row.rejection_reason || '',
    resolutionDetails: row.resolution_details || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    resolvedAt: row.resolved_at,
  };
}

export function mapHistoryRow(row) {
  if (!row) return null;
  const complaintInfo = Array.isArray(row.complaint)
    ? row.complaint[0]
    : row.complaint;
  return {
    id: row.id,
    complaintUuid: row.complaint_id,
    complaintId: complaintInfo?.complaint_number || row.complaint_id,
    studentId: complaintInfo?.student_id || '',
    previousStatus: row.previous_status,
    newStatus: row.new_status,
    assignedTeam: row.assigned_team || null,
    updatedBy: row.updated_by_name,
    updatedByRole: row.updated_by_role,
    remarks: row.remarks || '',
    timestamp: row.created_at,
  };
}

/**
 * Uploads an optional complaint image to the private Supabase Storage bucket
 * under `{studentUid}/{timestamp}_{safeName}`. Returns the object path.
 */
export async function uploadComplaintImage(studentUid, file) {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.message);
  }

  const supabase = requireSupabase();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `${studentUid}/${Date.now()}_${safeName}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;
  return filePath;
}

/**
 * Registers a new complaint in Postgres.
 * Triggers automatically generate `complaint_number`, lock initial status to
 * `Pending`, and insert the opening `complaint_history` audit entry.
 */
export async function createComplaint({
  student,
  title,
  category,
  description,
  location,
  roomNumber = '',
  imageFile = null,
}) {
  const supabase = requireSupabase();

  let imagePath = null;
  if (imageFile) {
    imagePath = await uploadComplaintImage(student.uid || student.id, imageFile);
  }

  const { data, error } = await supabase
    .from('complaints')
    .insert({
      student_id: student.uid || student.id,
      complaint_number: 'PENDING', // Overwritten by DB before-insert trigger
      title: title.trim(),
      category,
      description: description.trim(),
      location,
      room_number: roomNumber.trim(),
      image_url: imagePath,
    })
    .select('id, complaint_number')
    .single();

  if (error) throw error;
  return data.complaint_number;
}

async function fetchComplaints({ studentId = null } = {}) {
  const supabase = requireSupabase();
  let query = supabase
    .from('complaints')
    .select(COMPLAINT_SELECT)
    .order('created_at', { ascending: false });

  if (studentId) {
    query = query.eq('student_id', studentId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map((row) => mapComplaintRow(row));
}

/**
 * Real-time subscription scoped strictly to a student's own complaints.
 */
export function subscribeStudentComplaints(studentId, onData, onError) {
  const supabase = requireSupabase();
  let active = true;

  const load = async () => {
    try {
      const items = await fetchComplaints({ studentId });
      if (active) onData(items);
    } catch (err) {
      if (active && onError) onError(err);
    }
  };

  load();

  const channel = supabase
    .channel(`student-complaints-${studentId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'complaints',
        filter: `student_id=eq.${studentId}`,
      },
      () => {
        load();
      }
    )
    .subscribe();

  return () => {
    active = false;
    supabase.removeChannel(channel);
  };
}

/**
 * Real-time subscription to all complaints (RLS enforces admin-only access).
 */
export function subscribeAllComplaints(onData, onError) {
  const supabase = requireSupabase();
  let active = true;

  const load = async () => {
    try {
      const items = await fetchComplaints();
      if (active) onData(items);
    } catch (err) {
      if (active && onError) onError(err);
    }
  };

  load();

  const channel = supabase
    .channel('admin-all-complaints')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'complaints',
      },
      () => {
        load();
      }
    )
    .subscribe();

  return () => {
    active = false;
    supabase.removeChannel(channel);
  };
}

/**
 * Loads a single complaint by its `complaint_number` (e.g. CC-NVIT-2026-1001)
 * or UUID primary key, and generates a signed URL if a private image exists.
 */
export async function getComplaintById(complaintIdOrNumber) {
  const supabase = requireSupabase();
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      complaintIdOrNumber
    );

  const { data, error } = await supabase
    .from('complaints')
    .select(COMPLAINT_SELECT)
    .eq(isUuid ? 'id' : 'complaint_number', complaintIdOrNumber)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const signedUrl = await resolveImageUrl(data.image_url);
  return mapComplaintRow(data, signedUrl);
}

/**
 * Real-time audit timeline for a single complaint.
 * Accepts either complaint_number or UUID.
 */
export function subscribeComplaintHistory(
  complaintNumberOrUuid,
  _studentId,
  _isAdmin,
  onData,
  onError
) {
  const supabase = requireSupabase();
  let active = true;
  let channel = null;

  const init = async () => {
    try {
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          complaintNumberOrUuid
        );

      let complaintUuid = isUuid ? complaintNumberOrUuid : null;
      if (!complaintUuid) {
        const { data: comp, error: compErr } = await supabase
          .from('complaints')
          .select('id')
          .eq('complaint_number', complaintNumberOrUuid)
          .maybeSingle();
        if (compErr) throw compErr;
        if (!comp) {
          if (active) onData([]);
          return;
        }
        complaintUuid = comp.id;
      }

      const loadHistory = async () => {
        const { data, error } = await supabase
          .from('complaint_history')
          .select(HISTORY_SELECT)
          .eq('complaint_id', complaintUuid)
          .order('created_at', { ascending: true });
        if (error) throw error;
        if (active) onData((data || []).map(mapHistoryRow));
      };

      await loadHistory();

      if (!active) return;
      channel = supabase
        .channel(`complaint-history-${complaintUuid}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'complaint_history',
            filter: `complaint_id=eq.${complaintUuid}`,
          },
          () => {
            loadHistory().catch((err) => onError && onError(err));
          }
        )
        .subscribe();
    } catch (err) {
      if (active && onError) onError(err);
    }
  };

  init();

  return () => {
    active = false;
    if (channel) supabase.removeChannel(channel);
  };
}

/**
 * Real-time chronological history log across all complaints belonging to a student.
 * RLS restricts the query automatically to the owning student's complaints.
 */
export function subscribeStudentAllHistory(studentId, onData, onError) {
  const supabase = requireSupabase();
  let active = true;

  const load = async () => {
    try {
      const { data, error } = await supabase
        .from('complaint_history')
        .select(HISTORY_SELECT)
        .order('created_at', { ascending: false });
      if (error) throw error;
      const mapped = (data || [])
        .map(mapHistoryRow)
        .filter((item) => !studentId || item.studentId === studentId);
      if (active) onData(mapped);
    } catch (err) {
      if (active && onError) onError(err);
    }
  };

  load();

  const channel = supabase
    .channel(`student-all-history-${studentId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'complaint_history',
      },
      () => {
        load();
      }
    )
    .subscribe();

  return () => {
    active = false;
    supabase.removeChannel(channel);
  };
}

/**
 * Updates a complaint's workflow fields (admin-only under RLS) and appends
 * an immutable audit record in `complaint_history`.
 */
export async function updateComplaintByAdmin({
  complaint,
  nextStatus,
  assignedTeam,
  adminRemarks = '',
  rejectionReason = '',
  resolutionDetails = '',
  adminProfile,
}) {
  const supabase = requireSupabase();

  const cleanedRemarks = adminRemarks.trim();
  const cleanedRejection = rejectionReason.trim();
  const cleanedResolution = resolutionDetails.trim();

  if (nextStatus === COMPLAINT_STATUSES.REJECTED && !cleanedRejection) {
    throw new Error('Please provide a reason when rejecting a complaint.');
  }
  if (nextStatus === COMPLAINT_STATUSES.RESOLVED && !cleanedResolution) {
    throw new Error('Please add resolution details before marking as Resolved.');
  }

  const updatePayload = {
    status: nextStatus,
    assigned_team: assignedTeam || null,
    admin_remarks: cleanedRemarks,
    rejection_reason:
      nextStatus === COMPLAINT_STATUSES.REJECTED ? cleanedRejection : '',
    resolution_details:
      nextStatus === COMPLAINT_STATUSES.RESOLVED
        ? cleanedResolution
        : complaint.resolutionDetails || '',
  };

  const { error: updateErr } = await supabase
    .from('complaints')
    .update(updatePayload)
    .eq('id', complaint.id);

  if (updateErr) throw updateErr;

  const historySummaryParts = [];
  if (assignedTeam && assignedTeam !== complaint.assignedTeam) {
    historySummaryParts.push(`Assigned to ${assignedTeam}.`);
  }
  if (nextStatus === COMPLAINT_STATUSES.REJECTED && cleanedRejection) {
    historySummaryParts.push(`Rejection reason: ${cleanedRejection}`);
  } else if (nextStatus === COMPLAINT_STATUSES.RESOLVED && cleanedResolution) {
    historySummaryParts.push(`Resolution: ${cleanedResolution}`);
  }
  if (cleanedRemarks) {
    historySummaryParts.push(cleanedRemarks);
  }
  if (historySummaryParts.length === 0) {
    historySummaryParts.push(
      `Status updated from ${complaint.status} to ${nextStatus}.`
    );
  }

  const { error: histErr } = await supabase.from('complaint_history').insert({
    complaint_id: complaint.id,
    updated_by: adminProfile.uid || adminProfile.id,
    updated_by_name: `${adminProfile.fullName}${
      adminProfile.assignedTeam ? ` (${adminProfile.assignedTeam})` : ''
    }`,
    updated_by_role: 'admin',
    previous_status: complaint.status,
    new_status: nextStatus,
    assigned_team: assignedTeam || null,
    remarks: historySummaryParts.join(' '),
  });

  if (histErr) throw histErr;
}

export function computeComplaintStats(complaints = []) {
  return complaints.reduce(
    (acc, item) => {
      acc.total += 1;
      switch (item.status) {
        case COMPLAINT_STATUSES.PENDING:
          acc.pending += 1;
          break;
        case COMPLAINT_STATUSES.IN_PROGRESS:
          acc.inProgress += 1;
          break;
        case COMPLAINT_STATUSES.RESOLVED:
          acc.resolved += 1;
          break;
        case COMPLAINT_STATUSES.REJECTED:
          acc.rejected += 1;
          break;
        default:
          break;
      }
      return acc;
    },
    { total: 0, pending: 0, inProgress: 0, resolved: 0, rejected: 0 }
  );
}
