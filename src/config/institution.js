/**
 * Institutional Branding & Domain Configuration
 * --------------------------------------------------------------------
 * Edit this file (or set VITE_* environment variables in .env) to adapt
 * CampusCare for any real college or university without touching code.
 */

const parseDomains = (value, fallback) => {
  if (!value || typeof value !== 'string') return fallback;
  const trimmed = value.trim().toLowerCase();
  if (trimmed === '*' || trimmed === 'any' || trimmed === 'all') return [];
  const items = trimmed
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : fallback;
};

const allowedStudentDomains = parseDomains(
  import.meta.env.VITE_ALLOWED_STUDENT_DOMAINS,
  []
);

export const INSTITUTION = {
  platformName: 'CampusCare',
  collegeName:
    import.meta.env.VITE_COLLEGE_NAME?.trim() || 'CampusCare Portal',
  shortName: import.meta.env.VITE_COLLEGE_SHORT_NAME?.trim() || 'CC',
  tagline: 'Your Campus. Your Voice. Our Responsibility.',
  academicYear: Number(import.meta.env.VITE_APP_YEAR) || 2026,
  emailDomain: allowedStudentDomains[0] || 'example.com',
  allowedStudentDomains,
  demoEmails: {
    student:
      allowedStudentDomains[0]
        ? `student@${allowedStudentDomains[0]}`
        : 'you@example.com',
    admin:
      allowedStudentDomains[0]
        ? `admin@${allowedStudentDomains[0]}`
        : 'admin@example.com',
  },
  contact: {
    office: 'Student Welfare & Facility Operations Office',
    address: 'Campus Administration Building',
    email: 'support@example.com',
    phone: 'Available on campus desk',
    hours: 'Monday – Saturday, 9:00 AM – 6:00 PM',
  },
  /**
   * Optional allowlist for production deployments where domain matching
   * alone does not establish student eligibility. Leave empty to rely on
   * allowedStudentDomains + email verification + administrative review.
   */
  approvedStudentEmails: [],
};

export const BRANDING_TITLE = `${INSTITUTION.platformName} | ${INSTITUTION.collegeName}`;

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'Business Administration',
  'Applied Sciences & Humanities',
];

export const COURSES = [
  'B.Tech',
  'M.Tech',
  'BCA',
  'MCA',
  'B.Sc',
  'M.Sc',
  'BBA',
  'MBA',
  'Diploma',
];

export const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export const SEMESTERS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
];

export const CAMPUS_BUILDINGS = [
  'Block A – Main Academic Building',
  'Block B – Computer Science & IT Labs',
  'Block C – Engineering Workshops',
  'Block D – Lecture Hall Complex',
  'Central Library',
  'Innovation & Seminar Center',
  'Main Canteen & Food Court',
  'Boys Hostel (North Wing)',
  'Girls Hostel (South Wing)',
  'Sports Complex & Gymnasium',
  'Auditorium',
  'Campus Courtyard / Common Area',
];

export const COMPLAINT_STATUSES = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
};

export const STATUS_LIST = [
  COMPLAINT_STATUSES.PENDING,
  COMPLAINT_STATUSES.IN_PROGRESS,
  COMPLAINT_STATUSES.RESOLVED,
  COMPLAINT_STATUSES.REJECTED,
];

export const COMPLAINT_CATEGORIES = [
  {
    id: 'computer-lab',
    name: 'Computer Lab Issues',
    shortLabel: 'Computer Lab',
    description: 'Lab systems, software crashes, peripherals, and network racks.',
    defaultTeam: 'IT Support Team',
    icon: 'Monitor',
  },
  {
    id: 'broken-desktop',
    name: 'Broken Desktop / Computer',
    shortLabel: 'Desktop Problems',
    description: 'Non-booting PCs, faulty monitors, keyboards, mice, or UPS units.',
    defaultTeam: 'IT Support Team',
    icon: 'Cpu',
  },
  {
    id: 'projector',
    name: 'Projector Problems',
    shortLabel: 'Projector Issues',
    description: 'Blurry display, HDMI cable faults, remote issues, or power failures.',
    defaultTeam: 'IT Support Team',
    icon: 'Projector',
  },
  {
    id: 'wifi',
    name: 'Wi-Fi / Internet Issues',
    shortLabel: 'Wi-Fi',
    description: 'Weak campus signal, dead zones, login failures, or slow speeds.',
    defaultTeam: 'IT Support Team',
    icon: 'Wifi',
  },
  {
    id: 'electricity',
    name: 'Electricity Problems',
    shortLabel: 'Electricity',
    description: 'Power cuts, flickering lights, broken fans, sockets, or wiring.',
    defaultTeam: 'Electrical Maintenance Team',
    icon: 'Zap',
  },
  {
    id: 'infrastructure',
    name: 'Classroom Infrastructure',
    shortLabel: 'Infrastructure',
    description: 'Broken desks, chairs, doors, windows, whiteboards, or AC units.',
    defaultTeam: 'Infrastructure Team',
    icon: 'Building2',
  },
  {
    id: 'canteen',
    name: 'Canteen / Food Related Issues',
    shortLabel: 'Canteen',
    description: 'Food hygiene, quality, pricing transparency, or seating upkeep.',
    defaultTeam: 'Canteen Management Team',
    icon: 'Utensils',
  },
  {
    id: 'sanitation',
    name: 'Washroom / Sanitation',
    shortLabel: 'Sanitation',
    description: 'Washroom cleanliness, water supply, soap dispensers, or waste.',
    defaultTeam: 'Sanitation Team',
    icon: 'Sparkles',
  },
  {
    id: 'library',
    name: 'Library Issues',
    shortLabel: 'Library',
    description: 'Book availability, reading room lighting, quiet zone, or terminals.',
    defaultTeam: 'Campus Administration Team',
    icon: 'BookOpen',
  },
  {
    id: 'drinking-water',
    name: 'Drinking Water Problems',
    shortLabel: 'Drinking Water',
    description: 'Water cooler cooling issues, purifier filters, leaks, or refill needs.',
    defaultTeam: 'Infrastructure Team',
    icon: 'Droplets',
  },
  {
    id: 'hostel',
    name: 'Hostel Related Issues',
    shortLabel: 'Hostel',
    description: 'Room maintenance, mess quality, security, laundry, or hot water.',
    defaultTeam: 'Campus Administration Team',
    icon: 'Home',
  },
  {
    id: 'other',
    name: 'Other Issues',
    shortLabel: 'Other Issues',
    description: 'Any general campus facility, parking, or administrative concern.',
    defaultTeam: 'Campus Administration Team',
    icon: 'MoreHorizontal',
  },
];

export const MANAGEMENT_TEAMS = [
  {
    id: 'it-support',
    name: 'IT Support Team',
    leadName: 'Rahul Sharma',
    leadEmail: 'rahul.sharma@nvit-demo.example',
    department: 'Information Technology Services',
    focus: 'Desktop computers, computer labs, projectors, and campus Wi-Fi.',
    categories: ['Computer Lab Issues', 'Broken Desktop / Computer', 'Projector Problems', 'Wi-Fi / Internet Issues'],
    color: 'blue',
  },
  {
    id: 'electrical',
    name: 'Electrical Maintenance Team',
    leadName: 'Aman Gupta',
    leadEmail: 'aman.gupta@nvit-demo.example',
    department: 'Electrical Engineering & Power',
    focus: 'Power supply, lights, fans, power sockets, and electrical safety.',
    categories: ['Electricity Problems'],
    color: 'amber',
  },
  {
    id: 'infrastructure',
    name: 'Infrastructure Team',
    leadName: 'Priya Verma',
    leadEmail: 'priya.verma@nvit-demo.example',
    department: 'Estate & Facilities Management',
    focus: 'Classrooms, furniture, buildings, and drinking water stations.',
    categories: ['Classroom Infrastructure', 'Drinking Water Problems'],
    color: 'indigo',
  },
  {
    id: 'canteen',
    name: 'Canteen Management Team',
    leadName: 'Arjun Mehta',
    leadEmail: 'arjun.mehta@nvit-demo.example',
    department: 'Hospitality & Dining Services',
    focus: 'Food quality, hygiene standards, kitchen safety, and canteen upkeep.',
    categories: ['Canteen / Food Related Issues'],
    color: 'emerald',
  },
  {
    id: 'sanitation',
    name: 'Sanitation Team',
    leadName: 'Campus Sanitation Supervisor',
    leadEmail: 'sanitation@nvit-demo.example',
    department: 'Housekeeping & Environmental Care',
    focus: 'Washrooms, campus cleanliness, sanitization, and waste management.',
    categories: ['Washroom / Sanitation'],
    color: 'teal',
  },
  {
    id: 'campus-admin',
    name: 'Campus Administration Team',
    leadName: 'Neha Singh',
    leadEmail: 'neha.singh@nvit-demo.example',
    department: 'Central Campus Administration',
    focus: 'Library services, hostel welfare, and general campus governance.',
    categories: ['Library Issues', 'Hostel Related Issues', 'Other Issues'],
    color: 'slate',
  },
];

/**
 * Sample demonstration management identities for seeding/testing.
 * Note: Never randomly generated at login. Actual logins read directly
 * from the authenticated admin's document in Firestore `admins/{uid}`.
 */
export const SAMPLE_ADMIN_PROFILES = [
  {
    fullName: 'Rahul Sharma',
    email: 'rahul.sharma@nvit-demo.example',
    role: 'admin',
    department: 'Information Technology Services',
    assignedTeam: 'IT Support Team',
  },
  {
    fullName: 'Priya Verma',
    email: 'priya.verma@nvit-demo.example',
    role: 'admin',
    department: 'Estate & Facilities Management',
    assignedTeam: 'Infrastructure Team',
  },
  {
    fullName: 'Aman Gupta',
    email: 'aman.gupta@nvit-demo.example',
    role: 'admin',
    department: 'Electrical Engineering & Power',
    assignedTeam: 'Electrical Maintenance Team',
  },
  {
    fullName: 'Neha Singh',
    email: 'neha.singh@nvit-demo.example',
    role: 'admin',
    department: 'Central Campus Administration',
    assignedTeam: 'Campus Administration Team',
  },
  {
    fullName: 'Arjun Mehta',
    email: 'arjun.mehta@nvit-demo.example',
    role: 'admin',
    department: 'Hospitality & Dining Services',
    assignedTeam: 'Canteen Management Team',
  },
];
