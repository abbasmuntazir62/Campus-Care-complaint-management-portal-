import React from 'react';
import { CheckCircle2, Clock, Wrench, XCircle } from 'lucide-react';
import { COMPLAINT_STATUSES } from '@/config/institution';
import { formatDate } from '@/utils/formatters';

export default function ComplaintProgressTracker({ status }) {
  const isRejected = status === COMPLAINT_STATUSES.REJECTED;
  const stepOrder = [
    COMPLAINT_STATUSES.PENDING,
    COMPLAINT_STATUSES.IN_PROGRESS,
    COMPLAINT_STATUSES.RESOLVED,
  ];
  const currentIdx = isRejected ? 1 : stepOrder.indexOf(status);

  const steps = [
    {
      label: 'Submitted',
      sub: 'Pending Review',
      icon: Clock,
      done: currentIdx >= 0,
      active: status === COMPLAINT_STATUSES.PENDING,
      color: 'orange',
    },
    {
      label: isRejected ? 'Reviewed' : 'In Progress',
      sub: isRejected ? 'Escalated & Closed' : 'Team Assigned',
      icon: isRejected ? XCircle : Wrench,
      done: currentIdx >= 1,
      active: status === COMPLAINT_STATUSES.IN_PROGRESS || isRejected,
      color: isRejected ? 'red' : 'blue',
    },
    {
      label: isRejected ? 'Rejected' : 'Resolved',
      sub: isRejected ? 'Reason Provided' : 'Issue Closed',
      icon: isRejected ? XCircle : CheckCircle2,
      done: status === COMPLAINT_STATUSES.RESOLVED || isRejected,
      active: status === COMPLAINT_STATUSES.RESOLVED || isRejected,
      color: isRejected ? 'red' : 'green',
    },
  ];

  const colorClasses = {
    orange: 'bg-orange-500 border-orange-500 text-white',
    blue: 'bg-blue-600 border-blue-600 text-white',
    green: 'bg-emerald-500 border-emerald-500 text-white',
    red: 'bg-red-500 border-red-500 text-white',
    idle: 'bg-white border-slate-200 text-slate-400',
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-2">
      {steps.map((step, index) => {
        const Icon = step.icon;
        const badgeStyle = step.done
          ? colorClasses[step.color]
          : colorClasses.idle;
        const connectorActive = index < steps.length - 1 && (step.done && steps[index + 1].done);

        return (
          <div key={step.label} className="relative flex items-center gap-3 sm:flex-col sm:items-center sm:text-center">
            {index < steps.length - 1 && (
              <div
                aria-hidden="true"
                className={`hidden sm:block absolute left-1/2 top-5 h-0.5 w-full ${
                  connectorActive
                    ? isRejected
                      ? 'bg-red-300'
                      : 'bg-blue-500'
                    : 'bg-slate-200'
                }`}
              />
            )}
            <div
              className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 shadow-sm transition ${badgeStyle} ${
                step.active ? 'ring-4 ring-blue-100/70' : ''
              }`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="sm:mt-2">
              <p
                className={`text-sm font-semibold ${
                  step.done ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                {step.label}
              </p>
              <p className="text-xs text-slate-500">{step.sub}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ComplaintHistoryList({ history = [] }) {
  if (!history.length) {
    return (
      <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-500">
        No status updates recorded yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-5 border-l-2 border-slate-200 pl-6">
      {history.map((entry) => {
        const dotColor =
          entry.newStatus === 'Resolved'
            ? 'bg-emerald-500 ring-emerald-100'
            : entry.newStatus === 'In Progress'
              ? 'bg-blue-600 ring-blue-100'
              : entry.newStatus === 'Rejected'
                ? 'bg-red-500 ring-red-100'
                : 'bg-orange-500 ring-orange-100';

        return (
          <li key={entry.id} className="relative">
            <span
              className={`absolute -left-[31px] top-1 h-3.5 w-3.5 rounded-full ring-4 ${dotColor}`}
            />
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  {entry.previousStatus ? (
                    <>
                      {entry.previousStatus}{' '}
                      <span className="text-slate-400">â†’</span>{' '}
                      {entry.newStatus}
                    </>
                  ) : (
                    `Status set to ${entry.newStatus}`
                  )}
                </p>
                <span className="text-xs text-slate-500">
                  {formatDate(entry.timestamp, true)}
                </span>
              </div>
              {entry.remarks && (
                <p className="mt-1.5 text-sm text-slate-600">{entry.remarks}</p>
              )}
              <p className="mt-1.5 text-xs font-medium text-slate-500">
                Updated by:{' '}
                <span className="text-slate-700">{entry.updatedBy}</span>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
