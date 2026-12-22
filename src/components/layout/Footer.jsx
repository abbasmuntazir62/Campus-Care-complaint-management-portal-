import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import CampusCareLogo from '@/components/common/CampusCareLogo';
import { INSTITUTION } from '@/config/institution';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4 lg:col-span-1">
            <CampusCareLogo variant="light" />
            <p className="text-sm leading-relaxed text-slate-400">
              Official digital complaint management portal for{' '}
              <span className="font-medium text-slate-200">
                {INSTITUTION.collegeName}
              </span>
              . Empowering students and management teams to maintain a safe,
              responsive, and modern campus.
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="/#home" className="transition hover:text-blue-400">
                  Home
                </a>
              </li>
              <li>
                <a href="/#about" className="transition hover:text-blue-400">
                  About CampusCare
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="transition hover:text-blue-400">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#categories" className="transition hover:text-blue-400">
                  Complaint Categories
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Portals
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/student/login" className="transition hover:text-blue-400">
                  Student Login
                </Link>
              </li>
              <li>
                <Link to="/student/signup" className="transition hover:text-blue-400">
                  Student Signup
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="transition hover:text-blue-400">
                  Admin / Management Login
                </Link>
              </li>
            </ul>
            <div className="mt-4 rounded-xl border border-slate-800 bg-navy-900/70 p-3 text-xs text-slate-400">
              <p className="font-semibold text-slate-200">Demo email examples:</p>
              <p className="mt-1 font-mono text-[11px] text-blue-300">
                {INSTITUTION.demoEmails.student}
              </p>
              <p className="font-mono text-[11px] text-blue-300">
                {INSTITUTION.demoEmails.admin}
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Campus Helpdesk
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <span>{INSTITUTION.contact.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-blue-400" />
                <span>{INSTITUTION.contact.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-blue-400" />
                <span>{INSTITUTION.contact.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-blue-400" />
                <span>{INSTITUTION.contact.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            Â© {INSTITUTION.academicYear} CampusCare | {INSTITUTION.collegeName}. All rights reserved.
          </p>
          <p>
            Fictional demo institution identity ({INSTITUTION.shortName}) â€” configurable for live deployment.
          </p>
        </div>
      </div>
    </footer>
  );
}
