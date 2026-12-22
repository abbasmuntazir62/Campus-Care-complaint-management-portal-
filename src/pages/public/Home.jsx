import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Wrench,
  Activity,
  Lock,
  Users,
  BarChart3,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CategoryIcon from '@/components/common/CategoryIcon';
import SupabaseConfigBanner from '@/components/common/SupabaseConfigBanner';
import {
  COMPLAINT_CATEGORIES,
  INSTITUTION,
  MANAGEMENT_TEAMS,
} from '@/config/institution';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Register your account',
    description:
      'Sign up using your official NVIT college email. CampusCare verifies your email and assigns a permanent unique roll number once.',
    icon: UserPlus,
  },
  {
    step: '02',
    title: 'Submit your complaint',
    description:
      'Select a category, specify the campus building and room number, describe the problem, and attach an optional photo.',
    icon: FileCheck2,
  },
  {
    step: '03',
    title: 'Track its progress',
    description:
      'Follow your unique complaint ID through a live visual timeline from Pending review to Assigned team action.',
    icon: Activity,
  },
  {
    step: '04',
    title: 'Get the issue resolved',
    description:
      'Receive transparent admin remarks and verified resolution details directly inside your student dashboard.',
    icon: CheckCircle2,
  },
];

const PLATFORM_PILLARS = [
  {
    title: 'Role-Based Security',
    description:
      'Separate Student and Admin portals backed by strict Supabase Authentication and Postgres Row Level Security (RLS).',
    icon: Lock,
  },
  {
    title: 'Dedicated Team Routing',
    description:
      'Issues are assigned to specialized IT, Electrical, Infrastructure, Canteen, Sanitation, and Campus Admin teams.',
    icon: Users,
  },
  {
    title: 'Actionable Analytics',
    description:
      'Management tracks turnaround trends, category bottlenecks, and team workload in real time.',
    icon: BarChart3,
  },
];

export default function Home() {
  return (
    <div id="home" className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 text-white">
          {/* Subtle decorative grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #93c5fd 1px, transparent 1px), linear-gradient(to bottom, #93c5fd 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-royal-500/20 blur-3xl"
          />

          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              {/* Left Copy */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold text-blue-200">
                  <Sparkles className="h-3.5 w-3.5 text-blue-300" />
                  Official Portal â€¢ {INSTITUTION.collegeName}
                </div>

                <h1 className="mt-6 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-[52px]">
                  Your Campus. Your Voice.{' '}
                  <span className="text-blue-400">Our Responsibility.</span>
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  CampusCare connects students with college management through a
                  smart and transparent complaint management platform. Report
                  problems, track progress and help build a better campus.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    to="/student/signup"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-royal-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:-translate-y-0.5 hover:bg-royal-400"
                  >
                    Register a Complaint
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="#how-it-works"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
                  >
                    Explore How It Works
                  </a>
                </div>

                <div className="mt-9 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
                  <div>
                    <p className="font-display text-2xl font-bold text-white">12</p>
                    <p className="text-xs text-slate-300">Issue Categories</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-white">
                      {MANAGEMENT_TEAMS.length}
                    </p>
                    <p className="text-xs text-slate-300">Management Teams</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-white">24/7</p>
                    <p className="text-xs text-slate-300">Live Tracking</p>
                  </div>
                </div>
              </div>

              {/* Right Interactive SaaS Dashboard Preview */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl border border-white/15 bg-white p-4 text-slate-900 shadow-2xl sm:p-6">
                  {/* Window chrome */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      <span className="ml-2 text-xs font-semibold text-slate-500">
                        CampusCare Live Preview â€¢ {INSTITUTION.shortName}
                      </span>
                    </div>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-royal-600">
                      Preview Layout
                    </span>
                  </div>

                  {/* Mini KPI Row */}
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                      <p className="text-[11px] font-medium text-slate-500">Pending</p>
                      <p className="mt-1 font-display text-xl font-bold text-orange-600">
                        04
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                      <p className="text-[11px] font-medium text-slate-500">In Progress</p>
                      <p className="mt-1 font-display text-xl font-bold text-royal-600">
                        07
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                      <p className="text-[11px] font-medium text-slate-500">Resolved</p>
                      <p className="mt-1 font-display text-xl font-bold text-emerald-600">
                        29
                      </p>
                    </div>
                  </div>

                  {/* Sample Ticket Cards (clearly labeled illustrative preview) */}
                  <div className="mt-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-royal-600">
                          <Wrench className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] font-semibold text-royal-600">
                            CC-{INSTITUTION.shortName}-{INSTITUTION.academicYear}-1001
                          </p>
                          <p className="truncate text-sm font-semibold text-slate-900">
                            Lab 204 Projector Signal Fault
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Assigned: IT Support Team
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                        In Progress
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] font-semibold text-emerald-700">
                            CC-{INSTITUTION.shortName}-{INSTITUTION.academicYear}-0994
                          </p>
                          <p className="truncate text-sm font-semibold text-slate-900">
                            Block C Drinking Water Cooler
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Filter replaced &amp; verified
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        Resolved
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                          <Clock className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] font-semibold text-orange-700">
                            CC-{INSTITUTION.shortName}-{INSTITUTION.academicYear}-1004
                          </p>
                          <p className="truncate text-sm font-semibold text-slate-900">
                            Library Reading Hall Wi-Fi Drop
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Awaiting team assignment
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700">
                        Pending
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-center text-[11px] text-slate-400">
                    Illustrative preview UI. Live dashboards load directly from Supabase.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Honest Config Banner (only shown if .env isn't set yet) */}
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <SupabaseConfigBanner compact />
        </div>

        {/* About Section */}
        <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-royal-600">
                About CampusCare
              </span>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
                Built for transparent, accountable campus resolution.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Paper registers and scattered emails delay urgent maintenance on
                campus. CampusCare replaces fragmented reporting with one unified
                digital workspace built specifically for{' '}
                <strong className="font-semibold text-slate-800">
                  {INSTITUTION.collegeName}
                </strong>
                .
              </p>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Students gain a single place to report issues with evidence and
                track every status change, while management teams review, assign,
                resolve, and analyze campus complaints with complete auditability.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:col-span-7">
              {PLATFORM_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="shadow-card rounded-2xl border border-slate-200/80 bg-white p-6 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card-hover"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-blue-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-navy-900">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-slate-200/80 bg-white py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-royal-600">
                Simple Workflow
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
                How CampusCare Works
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Four structured steps turn every student concern into a tracked,
                verified resolution.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="group relative rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-card-hover"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal-600 text-white shadow-sm transition group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-display text-3xl font-extrabold text-slate-200 transition group-hover:text-blue-100">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-navy-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Complaint Categories */}
        <section id="categories" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-royal-600">
              Campus Coverage
            </span>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              Complaint Categories
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Report issues across academics, technology, utilities, hostels, and
              daily campus services.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {COMPLAINT_CATEGORIES.map((category) => (
              <div
                key={category.id}
                className="shadow-card group rounded-2xl border border-slate-200/80 bg-white p-5 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card-hover"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-royal-600 transition group-hover:bg-royal-600 group-hover:text-white">
                  <CategoryIcon iconName={category.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-navy-900">
                  {category.shortLabel}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {category.description}
                </p>
                <p className="mt-3 text-[11px] font-semibold text-slate-400">
                  Routed to: <span className="text-slate-600">{category.defaultTeam}</span>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Portal CTA Split */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-blue-200/70 bg-gradient-to-br from-royal-600 to-navy-800 p-8 text-white shadow-xl">
              <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
                For Students
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold">
                Have a campus issue to report?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-blue-100">
                Create your verified {INSTITUTION.shortName} student account,
                submit complaints with photos, and track resolution milestones.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/student/signup"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:bg-blue-50"
                >
                  Student Signup
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/student/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Student Login
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-navy-900/8 px-3 py-1 text-xs font-semibold text-navy-900">
                <ShieldCheck className="h-3.5 w-3.5 text-royal-600" />
                For College Management
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-navy-900">
                Authorized Admin Portal
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Review incoming student complaints, assign specialized management
                teams, add remarks, and record verified resolutions. Public admin
                signup is disabled for security.
              </p>
              <div className="mt-6">
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                >
                  Open Admin Login
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section
          id="contact"
          className="border-t border-slate-200/80 bg-white py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-royal-600">
                  Contact &amp; Support
                </span>
                <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy-900">
                  Need Assistance?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  For account verification inquiries, urgent campus safety
                  concerns, or onboarding management staff at{' '}
                  {INSTITUTION.collegeName}, reach out to the Student Welfare
                  Office.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-5">
                  <MapPin className="h-5 w-5 text-royal-600" />
                  <h4 className="mt-3 text-sm font-bold text-navy-900">Campus Office</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {INSTITUTION.contact.office}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-5">
                  <Mail className="h-5 w-5 text-royal-600" />
                  <h4 className="mt-3 text-sm font-bold text-navy-900">Email Desk</h4>
                  <p className="mt-1 break-all font-mono text-xs text-slate-600">
                    {INSTITUTION.contact.email}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Illustrative demo address
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-5">
                  <Phone className="h-5 w-5 text-royal-600" />
                  <h4 className="mt-3 text-sm font-bold text-navy-900">Helpdesk Line</h4>
                  <p className="mt-1 text-xs text-slate-600">
                    {INSTITUTION.contact.phone}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {INSTITUTION.contact.hours}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
