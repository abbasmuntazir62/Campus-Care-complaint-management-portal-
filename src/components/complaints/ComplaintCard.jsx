import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';
import StatusBadge from '@/components/common/StatusBadge';
import CategoryIcon from '@/components/common/CategoryIcon';
import { formatDate } from '@/utils/formatters';

export default function ComplaintCard({
  complaint,
  detailPath,
  showStudent = false,
}) {
  return (
    <div className="shadow-card group rounded-2xl border border-slate-200/80 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card-hover">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-royal-600">
            <CategoryIcon categoryName={complaint.category} className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-mono text-xs font-semibold text-royal-600">
              {complaint.complaintId}
            </p>
            <h3 className="truncate text-sm font-bold text-slate-900 sm:text-base">
              {complaint.title}
            </h3>
          </div>
        </div>
        <StatusBadge status={complaint.status} size="sm" />
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-600">
        {complaint.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          {formatDate(complaint.createdAt)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          {complaint.location}
          {complaint.roomNumber ? ` â€¢ ${complaint.roomNumber}` : ''}
        </span>
        {complaint.assignedTeam && (
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <Users className="h-3.5 w-3.5 text-royal-600" />
            {complaint.assignedTeam}
          </span>
        )}
      </div>

      {showStudent && (
        <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
          <span>
            <strong className="font-semibold text-slate-700">
              {complaint.studentName}
            </strong>{' '}
            â€¢ <span className="font-mono">{complaint.rollNumber}</span>
          </span>
        </div>
      )}

      {detailPath && (
        <div className="mt-4 flex justify-end">
          <Link
            to={detailPath}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-royal-600 transition group-hover:gap-2 hover:text-royal-500"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
