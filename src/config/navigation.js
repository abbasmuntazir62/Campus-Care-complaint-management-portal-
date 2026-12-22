import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  SearchCheck,
  History,
  UserCircle,
  Clock,
  Wrench,
  CheckCircle2,
  XCircle,
  Users,
  BarChart3,
  ClipboardList,
} from 'lucide-react';

export const STUDENT_SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Register Complaint', to: '/student/register-complaint', icon: PlusCircle },
  { label: 'My Complaints', to: '/student/complaints', icon: FileText },
  { label: 'Track Complaints', to: '/student/track', icon: SearchCheck },
  { label: 'Complaint History', to: '/student/history', icon: History },
  { label: 'My Profile', to: '/student/profile', icon: UserCircle },
];

export const ADMIN_SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard, end: true },
  { label: 'All Complaints', to: '/admin/complaints', icon: ClipboardList, end: true },
  { label: 'Pending Complaints', to: '/admin/complaints/pending', icon: Clock },
  { label: 'In Progress', to: '/admin/complaints/in-progress', icon: Wrench },
  { label: 'Resolved', to: '/admin/complaints/resolved', icon: CheckCircle2 },
  { label: 'Rejected', to: '/admin/complaints/rejected', icon: XCircle },
  { label: 'Management Teams', to: '/admin/teams', icon: Users },
  { label: 'Reports & Analytics', to: '/admin/analytics', icon: BarChart3 },
  { label: 'My Profile', to: '/admin/profile', icon: UserCircle },
];
