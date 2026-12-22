import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Send,
  Upload,
  X,
  Image as ImageIcon,
  Info,
  CheckCircle2,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { STUDENT_SIDEBAR_ITEMS } from '@/config/navigation';
import {
  CAMPUS_BUILDINGS,
  COMPLAINT_CATEGORIES,
  INSTITUTION,
} from '@/config/institution';
import { createComplaint } from '@/services/complaintService';
import { validateImageFile } from '@/utils/validators';
import { getFriendlySupabaseError } from '@/utils/formatters';

export default function RegisterComplaint() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: COMPLAINT_CATEGORIES[0].name,
    description: '',
    location: CAMPUS_BUILDINGS[0],
    roomNumber: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedCategoryObj = COMPLAINT_CATEGORIES.find(
    (c) => c.name === form.category
  );

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
    setSubmitError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const check = validateImageFile(file);
    if (!check.valid) {
      setErrors((prev) => ({ ...prev, image: check.message }));
      e.target.value = '';
      return;
    }

    setErrors((prev) => ({ ...prev, image: '' }));
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
  };

  const validate = () => {
    const next = {};
    if (form.title.trim().length < 5) {
      next.title = 'Please enter a concise title (at least 5 characters).';
    }
    if (!form.category) next.category = 'Please choose a complaint category.';
    if (form.description.trim().length < 15) {
      next.description =
        'Please describe the issue in at least 15 characters so management can act quickly.';
    }
    if (!form.location) next.location = 'Please select a campus building/location.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const complaintId = await createComplaint({
        student: profile,
        title: form.title,
        category: form.category,
        description: form.description,
        location: form.location,
        roomNumber: form.roomNumber,
        imageFile,
      });

      toast.success(
        `Complaint ${complaintId} submitted successfully! Status set to Pending.`,
        'Complaint Registered'
      );
      navigate(`/student/complaints/${complaintId}`, { replace: true });
    } catch (err) {
      setSubmitError(getFriendlySupabaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
      portalLabel="Student Portal"
      pageTitle="Register a Complaint"
      pageSubtitle={`Submit a campus issue to ${INSTITUTION.collegeName} management`}
    >
      <div className="animate-fade-in grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="shadow-card space-y-5 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 lg:col-span-8"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900">
              Issue Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Provide clear location and problem details to speed up assignment
              and resolution.
            </p>
          </div>

          {submitError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {submitError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Complaint Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g., Projector HDMI port not working in Seminar Hall B"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-600">{errors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Complaint Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-3 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              >
                {COMPLAINT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-xs text-red-600">{errors.category}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Campus Building / Location *
              </label>
              <select
                value={form.location}
                onChange={(e) => updateField('location', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-3 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              >
                {CAMPUS_BUILDINGS.map((building) => (
                  <option key={building} value={building}>
                    {building}
                  </option>
                ))}
              </select>
              {errors.location && (
                <p className="mt-1 text-xs text-red-600">{errors.location}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Room Number / Lab Number (Optional)
            </label>
            <input
              type="text"
              value={form.roomNumber}
              onChange={(e) => updateField('roomNumber', e.target.value)}
              placeholder="e.g., Room 204, Lab 3, Floor 2 West Wing"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Problem Description *
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Describe what happened, how long the issue has existed, and any asset/desk numbers involved..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description}</p>
            )}
          </div>

          {/* Optional Image Upload */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Upload Supporting Image (Optional)
            </label>
            {imagePreview ? (
              <div className="relative mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <img
                  src={imagePreview}
                  alt="Complaint attachment preview"
                  className="max-h-64 w-full object-contain"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-navy-900/85 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-600"
                >
                  <X className="h-3.5 w-3.5" />
                  Remove
                </button>
                <div className="flex items-center gap-2 border-t border-slate-200 bg-white px-4 py-2 text-xs text-slate-600">
                  <ImageIcon className="h-4 w-4 text-royal-600" />
                  <span className="truncate font-medium">{imageFile?.name}</span>
                  <span className="ml-auto shrink-0 text-slate-400">
                    {((imageFile?.size || 0) / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
              </div>
            ) : (
              <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-6 py-8 text-center transition hover:border-royal-400 hover:bg-blue-50/30">
                <Upload className="h-7 w-7 text-royal-600" />
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  Click to upload a photo
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  JPG, PNG, WebP, or GIF â€¢ Max 5 MB â€¢ Stored securely in Supabase Storage
                </p>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
            {errors.image && (
              <p className="mt-1 text-xs text-red-600">{errors.image}</p>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => navigate('/student/dashboard')}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-royal-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting Complaint...' : 'Submit Complaint'}
            </button>
          </div>
        </form>

        {/* Right Helpful Info Panel */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="shadow-card rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
              <Info className="h-4 w-4 text-royal-600" />
              Submission Summary
            </div>
            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Submitting As</dt>
                <dd className="font-semibold text-slate-900">{profile?.fullName}</dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Roll Number</dt>
                <dd className="font-mono font-semibold text-navy-900">
                  {profile?.rollNumber}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Initial Status</dt>
                <dd className="font-semibold text-orange-600">Pending</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Suggested Team</dt>
                <dd className="text-right font-semibold text-royal-600">
                  {selectedCategoryObj?.defaultTeam || 'Campus Administration Team'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5 text-xs text-slate-700">
            <h3 className="flex items-center gap-1.5 font-bold text-navy-900">
              <CheckCircle2 className="h-4 w-4 text-royal-600" />
              What happens next?
            </h3>
            <ul className="mt-3 space-y-2 leading-relaxed">
              <li>
                â€¢ A unique ID (e.g.,{' '}
                <code className="font-mono text-royal-700">
                  CC-{INSTITUTION.shortName}-{INSTITUTION.academicYear}-1001
                </code>
                ) is generated automatically.
              </li>
              <li>â€¢ College management reviews and assigns the appropriate team.</li>
              <li>â€¢ Track live status updates, remarks, and resolution notes anytime.</li>
            </ul>
          </div>
        </aside>
      </div>
    </DashboardLayout>
  );
}
