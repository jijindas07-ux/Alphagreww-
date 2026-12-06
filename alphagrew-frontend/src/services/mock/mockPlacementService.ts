import type {
  CompanyProfile,
  PlacementDriveItem,
  PlacementStudentRecord,
  CandidateApplication,
  PlacementAnnouncement,
  PlacementOfficerProfile,
  PlacementAnalyticsReport,
  PlacementDepartmentStat,
  PlacementMonthlyTrend,
  PlacementPackageBucket,
  ApplicationStatus,
  DriveStatus,
  StudentPlacementStatus,
} from '@/types/placement.types';

const delay = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

let companies: CompanyProfile[] = [
  {
    id: 'comp-1',
    name: 'Google India',
    industry: 'Cloud & Consumer Tech',
    tier: 'Tier 1',
    website: 'https://careers.google.com',
    headquarters: 'Bangalore, Karnataka',
    hrName: 'Elena Rostova',
    hrEmail: 'elena.rostova@google.com',
    hrPhone: '+91 80 6721 8000',
    partnershipStatus: 'Active',
    description:
      'Strategic campus recruitment partner for Software Engineering, SRE, and Cloud Resident cohorts.',
    totalHires: 24,
    lastVisitedDate: '2026-11-24',
    averagePackageLpa: 32.5,
  },
  {
    id: 'comp-2',
    name: 'Microsoft IDC',
    industry: 'Enterprise Software & Cloud',
    tier: 'Tier 1',
    website: 'https://careers.microsoft.com',
    headquarters: 'Hyderabad, Telangana',
    hrName: 'Karthik Subramanian',
    hrEmail: 'karthik.s@microsoft.com',
    hrPhone: '+91 40 6693 5000',
    partnershipStatus: 'Active',
    description:
      'Recruits B.Tech CSE, IT, and ECE graduates across SDE-1 and Cloud Support Engineering tracks.',
    totalHires: 31,
    lastVisitedDate: '2026-11-28',
    averagePackageLpa: 28.0,
  },
  {
    id: 'comp-3',
    name: 'Amazon Web Services',
    industry: 'Cloud Infrastructure',
    tier: 'Tier 1',
    website: 'https://amazon.jobs',
    headquarters: 'Chennai, Tamil Nadu',
    hrName: 'Priya Menon',
    hrEmail: 'priya.menon@amazon.com',
    hrPhone: '+91 44 6123 4400',
    partnershipStatus: 'Active',
    description:
      'Hires full-time SDEs and Cloud Associates with structured 6-month internship conversion options.',
    totalHires: 19,
    lastVisitedDate: '2026-10-18',
    averagePackageLpa: 24.0,
  },
  {
    id: 'comp-4',
    name: 'Deloitte USI',
    industry: 'Technology Consulting',
    tier: 'Tier 2',
    website: 'https://www2.deloitte.com',
    headquarters: 'Gurgaon, Haryana',
    hrName: 'Siddharth Rao',
    hrEmail: 'siddharth.rao@deloitte.com',
    hrPhone: '+91 124 679 2000',
    partnershipStatus: 'Active',
    description:
      'Multi-department recruiter hiring Technology Analysts and Advisory Associates across CSE, IT, ECE, and MECH.',
    totalHires: 54,
    lastVisitedDate: '2026-11-05',
    averagePackageLpa: 10.5,
  },
  {
    id: 'comp-5',
    name: 'Bosch Global Software',
    industry: 'Automotive & Embedded Systems',
    tier: 'Core',
    website: 'https://www.bosch-softwaretechnologies.com',
    headquarters: 'Bangalore, Karnataka',
    hrName: 'Anjali Kulkarni',
    hrEmail: 'anjali.kulkarni@in.bosch.com',
    hrPhone: '+91 80 6191 1100',
    partnershipStatus: 'Active',
    description:
      'Core engineering partner for ECE, MECH, and CSE embedded firmware & automotive control systems.',
    totalHires: 38,
    lastVisitedDate: '2026-10-29',
    averagePackageLpa: 9.2,
  },
  {
    id: 'comp-6',
    name: 'FinStack Technologies',
    industry: 'Fintech & Payments',
    tier: 'Startup',
    website: 'https://finstack.io',
    headquarters: 'Mumbai, Maharashtra',
    hrName: 'Rhea Kapoor',
    hrEmail: 'rhea@finstack.io',
    hrPhone: '+91 22 4890 3210',
    partnershipStatus: 'Onboarding',
    description:
      'High-growth Series B fintech hiring Full-Stack Product Engineers and Backend Platform Associates.',
    totalHires: 8,
    lastVisitedDate: '2026-09-14',
    averagePackageLpa: 16.5,
  },
];

let drives: PlacementDriveItem[] = [
  {
    id: 'drv-101',
    companyId: 'comp-1',
    companyName: 'Google India',
    roleTitle: 'Software Engineering Resident',
    jobType: 'Full-Time',
    packageOffered: '32.5 LPA',
    packageNumeric: 32.5,
    location: 'Bangalore / Hybrid',
    eligibleDepartments: ['CSE', 'IT', 'ECE'],
    eligibleBatches: ['2022-2026'],
    minimumCgpa: 8.0,
    maxBacklogs: 0,
    deadline: '2026-12-18',
    driveDate: '2026-12-22',
    status: 'ongoing',
    description:
      'Full-time engineering residency focusing on distributed systems, scalable backend services, and web infrastructure.',
    rounds: ['Online Coding Assessment', 'Technical Interview 1', 'Technical Interview 2', 'HR & Culture Fit'],
    applicantsCount: 142,
    shortlistedCount: 28,
    selectedCount: 6,
  },
  {
    id: 'drv-102',
    companyId: 'comp-2',
    companyName: 'Microsoft IDC',
    roleTitle: 'SDE-1 & Cloud Support Engineer',
    jobType: 'Full-Time',
    packageOffered: '28.0 LPA',
    packageNumeric: 28.0,
    location: 'Hyderabad',
    eligibleDepartments: ['CSE', 'IT'],
    eligibleBatches: ['2022-2026'],
    minimumCgpa: 7.5,
    maxBacklogs: 0,
    deadline: '2026-12-20',
    driveDate: '2026-12-27',
    status: 'shortlisting',
    description:
      'Build resilient Azure platform tooling, telemetry pipelines, and developer-facing cloud services.',
    rounds: ['Codility Screening', 'System Design Round', 'Engineering Loop', 'As-Appropriate Round'],
    applicantsCount: 184,
    shortlistedCount: 42,
    selectedCount: 0,
  },
  {
    id: 'drv-103',
    companyId: 'comp-3',
    companyName: 'Amazon Web Services',
    roleTitle: 'Cloud Solutions Associate',
    jobType: 'Internship + PPO',
    packageOffered: '24.0 LPA',
    packageNumeric: 24.0,
    location: 'Chennai',
    eligibleDepartments: ['CSE', 'IT', 'ECE'],
    eligibleBatches: ['2022-2026', '2023-2027'],
    minimumCgpa: 7.5,
    maxBacklogs: 0,
    deadline: '2026-12-24',
    driveDate: '2027-01-05',
    status: 'upcoming',
    description:
      '6-month industrial internship leading to full-time Cloud Solutions Associate conversion based on performance review.',
    rounds: ['Online Aptitude & Coding', 'Technical Deep Dive', 'Bar Raiser Round'],
    applicantsCount: 165,
    shortlistedCount: 0,
    selectedCount: 0,
  },
  {
    id: 'drv-104',
    companyId: 'comp-4',
    companyName: 'Deloitte USI',
    roleTitle: 'Technology Analyst',
    jobType: 'Full-Time',
    packageOffered: '10.5 LPA',
    packageNumeric: 10.5,
    location: 'Gurgaon / Pune',
    eligibleDepartments: ['CSE', 'IT', 'ECE', 'MECH'],
    eligibleBatches: ['2022-2026'],
    minimumCgpa: 6.5,
    maxBacklogs: 1,
    deadline: '2026-12-28',
    driveDate: '2027-01-09',
    status: 'upcoming',
    description:
      'Work on enterprise cloud transformation, ERP modernization, and analytics engineering engagements.',
    rounds: ['Aptitude & Verbal Test', 'JAM / Group Discussion', 'Technical + HR Interview'],
    applicantsCount: 310,
    shortlistedCount: 0,
    selectedCount: 0,
  },
  {
    id: 'drv-105',
    companyId: 'comp-5',
    companyName: 'Bosch Global Software',
    roleTitle: 'Embedded Systems Engineer',
    jobType: 'Full-Time',
    packageOffered: '9.2 LPA',
    packageNumeric: 9.2,
    location: 'Bangalore',
    eligibleDepartments: ['ECE', 'MECH', 'CSE'],
    eligibleBatches: ['2022-2026'],
    minimumCgpa: 7.0,
    maxBacklogs: 0,
    deadline: '2026-11-30',
    driveDate: '2026-12-03',
    status: 'completed',
    description:
      'Design and validate embedded C/C++ firmware for next-generation automotive ECUs and powertrain controllers.',
    rounds: ['Core Domain Test', 'Embedded Technical Interview', 'HR Discussion'],
    applicantsCount: 196,
    shortlistedCount: 34,
    selectedCount: 14,
  },
  {
    id: 'drv-106',
    companyId: 'comp-6',
    companyName: 'FinStack Technologies',
    roleTitle: 'Product Engineer (Full-Stack)',
    jobType: 'Full-Time',
    packageOffered: '16.5 LPA',
    packageNumeric: 16.5,
    location: 'Mumbai',
    eligibleDepartments: ['CSE', 'IT'],
    eligibleBatches: ['2022-2026'],
    minimumCgpa: 7.8,
    maxBacklogs: 0,
    deadline: '2026-12-19',
    driveDate: '2026-12-29',
    status: 'upcoming',
    description:
      'Build real-time ledger APIs, payment orchestration workflows, and merchant analytics dashboards.',
    rounds: ['Take-Home Assignment', 'Architecture Pairing', 'Founder Round'],
    applicantsCount: 92,
    shortlistedCount: 14,
    selectedCount: 0,
  },
];

let students: PlacementStudentRecord[] = [
  {
    id: 'stu-1',
    name: 'Devon Patel',
    registrationNumber: 'CS22B001',
    email: 'devon.patel@student.apex.edu',
    phone: '+91 98765 11001',
    departmentCode: 'CSE',
    batch: '2022-2026',
    semester: 7,
    cgpa: 8.84,
    activeBacklogs: 0,
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
    placementStatus: 'eligible',
    offersCount: 0,
  },
  {
    id: 'stu-2',
    name: 'Aditi Sharma',
    registrationNumber: 'CS22B014',
    email: 'aditi.sharma@student.apex.edu',
    phone: '+91 98765 11002',
    departmentCode: 'CSE',
    batch: '2022-2026',
    semester: 7,
    cgpa: 9.32,
    activeBacklogs: 0,
    skills: ['Go', 'Kubernetes', 'Distributed Systems', 'Python'],
    placementStatus: 'placed',
    placedCompany: 'Google India',
    placedRole: 'Software Engineering Resident',
    packageOffered: '32.5 LPA',
    offersCount: 1,
  },
  {
    id: 'stu-3',
    name: 'Rohan Varma',
    registrationNumber: 'IT22B088',
    email: 'rohan.varma@student.apex.edu',
    phone: '+91 98765 11003',
    departmentCode: 'IT',
    batch: '2022-2026',
    semester: 7,
    cgpa: 8.15,
    activeBacklogs: 0,
    skills: ['Java', 'Spring Boot', 'AWS', 'MySQL'],
    placementStatus: 'eligible',
    offersCount: 0,
  },
  {
    id: 'stu-4',
    name: 'Sneha Iyer',
    registrationNumber: 'EC22B027',
    email: 'sneha.iyer@student.apex.edu',
    phone: '+91 98765 11004',
    departmentCode: 'ECE',
    batch: '2022-2026',
    semester: 7,
    cgpa: 8.62,
    activeBacklogs: 0,
    skills: ['Embedded C', 'RTOS', 'Verilog', 'Python'],
    placementStatus: 'placed',
    placedCompany: 'Bosch Global Software',
    placedRole: 'Embedded Systems Engineer',
    packageOffered: '9.2 LPA',
    offersCount: 1,
  },
  {
    id: 'stu-5',
    name: 'Karan Malhotra',
    registrationNumber: 'ME22B041',
    email: 'karan.malhotra@student.apex.edu',
    phone: '+91 98765 11005',
    departmentCode: 'MECH',
    batch: '2022-2026',
    semester: 7,
    cgpa: 7.45,
    activeBacklogs: 0,
    skills: ['SolidWorks', 'MATLAB', 'AutoCAD', 'Data Analysis'],
    placementStatus: 'eligible',
    offersCount: 0,
  },
  {
    id: 'stu-6',
    name: 'Niharika Reddy',
    registrationNumber: 'IT22B035',
    email: 'niharika.r@student.apex.edu',
    phone: '+91 98765 11006',
    departmentCode: 'IT',
    batch: '2022-2026',
    semester: 7,
    cgpa: 8.95,
    activeBacklogs: 0,
    skills: ['TypeScript', 'Next.js', 'GraphQL', 'Azure'],
    placementStatus: 'eligible',
    offersCount: 0,
  },
  {
    id: 'stu-7',
    name: 'Vikash Verma',
    registrationNumber: 'CS22B079',
    email: 'vikash.v@student.apex.edu',
    phone: '+91 98765 11007',
    departmentCode: 'CSE',
    batch: '2022-2026',
    semester: 7,
    cgpa: 6.12,
    activeBacklogs: 2,
    skills: ['HTML', 'CSS', 'JavaScript'],
    placementStatus: 'ineligible',
    offersCount: 0,
  },
  {
    id: 'stu-8',
    name: 'Meera Krishnan',
    registrationNumber: 'EC22B052',
    email: 'meera.k@student.apex.edu',
    phone: '+91 98765 11008',
    departmentCode: 'ECE',
    batch: '2022-2026',
    semester: 7,
    cgpa: 8.41,
    activeBacklogs: 0,
    skills: ['C++', 'Linux', 'Networking', 'VLSI'],
    placementStatus: 'opted_out',
    offersCount: 0,
  },
  {
    id: 'stu-9',
    name: 'Aarav Nair',
    registrationNumber: 'CS23B042',
    email: 'aarav.nair@student.apex.edu',
    phone: '+91 98765 11009',
    departmentCode: 'CSE',
    batch: '2023-2027',
    semester: 5,
    cgpa: 8.55,
    activeBacklogs: 0,
    skills: ['Python', 'FastAPI', 'React', 'SQL'],
    placementStatus: 'eligible',
    offersCount: 0,
  },
  {
    id: 'stu-10',
    name: 'Tanvi Kulkarni',
    registrationNumber: 'IT23B019',
    email: 'tanvi.k@student.apex.edu',
    phone: '+91 98765 11010',
    departmentCode: 'IT',
    batch: '2023-2027',
    semester: 5,
    cgpa: 7.92,
    activeBacklogs: 0,
    skills: ['Java', 'React', 'AWS', 'Git'],
    placementStatus: 'eligible',
    offersCount: 0,
  },
];

let applications: CandidateApplication[] = [
  {
    id: 'app-1',
    driveId: 'drv-101',
    companyName: 'Google India',
    roleTitle: 'Software Engineering Resident',
    studentId: 'stu-2',
    studentName: 'Aditi Sharma',
    registrationNumber: 'CS22B014',
    departmentCode: 'CSE',
    batch: '2022-2026',
    cgpa: 9.32,
    appliedAt: '2026-11-12',
    currentRound: 'HR & Culture Fit',
    roundIndex: 3,
    status: 'selected',
    packageOffered: '32.5 LPA',
    notes: 'Strong system design and algorithmic problem-solving scores.',
  },
  {
    id: 'app-2',
    driveId: 'drv-101',
    companyName: 'Google India',
    roleTitle: 'Software Engineering Resident',
    studentId: 'stu-1',
    studentName: 'Devon Patel',
    registrationNumber: 'CS22B001',
    departmentCode: 'CSE',
    batch: '2022-2026',
    cgpa: 8.84,
    appliedAt: '2026-11-13',
    currentRound: 'Technical Interview 2',
    roundIndex: 2,
    status: 'in_progress',
    notes: 'Cleared Technical Interview 1 with strong frontend & API design feedback.',
  },
  {
    id: 'app-3',
    driveId: 'drv-102',
    companyName: 'Microsoft IDC',
    roleTitle: 'SDE-1 & Cloud Support Engineer',
    studentId: 'stu-6',
    studentName: 'Niharika Reddy',
    registrationNumber: 'IT22B035',
    departmentCode: 'IT',
    batch: '2022-2026',
    cgpa: 8.95,
    appliedAt: '2026-11-15',
    currentRound: 'System Design Round',
    roundIndex: 1,
    status: 'shortlisted',
    notes: 'Top 5% score in Codility screening test.',
  },
  {
    id: 'app-4',
    driveId: 'drv-102',
    companyName: 'Microsoft IDC',
    roleTitle: 'SDE-1 & Cloud Support Engineer',
    studentId: 'stu-3',
    studentName: 'Rohan Varma',
    registrationNumber: 'IT22B088',
    departmentCode: 'IT',
    batch: '2022-2026',
    cgpa: 8.15,
    appliedAt: '2026-11-16',
    currentRound: 'Codility Screening',
    roundIndex: 0,
    status: 'applied',
  },
  {
    id: 'app-5',
    driveId: 'drv-105',
    companyName: 'Bosch Global Software',
    roleTitle: 'Embedded Systems Engineer',
    studentId: 'stu-4',
    studentName: 'Sneha Iyer',
    registrationNumber: 'EC22B027',
    departmentCode: 'ECE',
    batch: '2022-2026',
    cgpa: 8.62,
    appliedAt: '2026-11-01',
    currentRound: 'HR Discussion',
    roundIndex: 2,
    status: 'selected',
    packageOffered: '9.2 LPA',
    notes: 'Offer letter accepted.',
  },
  {
    id: 'app-6',
    driveId: 'drv-104',
    companyName: 'Deloitte USI',
    roleTitle: 'Technology Analyst',
    studentId: 'stu-5',
    studentName: 'Karan Malhotra',
    registrationNumber: 'ME22B041',
    departmentCode: 'MECH',
    batch: '2022-2026',
    cgpa: 7.45,
    appliedAt: '2026-11-28',
    currentRound: 'Aptitude & Verbal Test',
    roundIndex: 0,
    status: 'applied',
  },
  {
    id: 'app-7',
    driveId: 'drv-106',
    companyName: 'FinStack Technologies',
    roleTitle: 'Product Engineer (Full-Stack)',
    studentId: 'stu-1',
    studentName: 'Devon Patel',
    registrationNumber: 'CS22B001',
    departmentCode: 'CSE',
    batch: '2022-2026',
    cgpa: 8.84,
    appliedAt: '2026-12-01',
    currentRound: 'Architecture Pairing',
    roundIndex: 1,
    status: 'shortlisted',
  },
  {
    id: 'app-8',
    driveId: 'drv-105',
    companyName: 'Bosch Global Software',
    roleTitle: 'Embedded Systems Engineer',
    studentId: 'stu-5',
    studentName: 'Karan Malhotra',
    registrationNumber: 'ME22B041',
    departmentCode: 'MECH',
    batch: '2022-2026',
    cgpa: 7.45,
    appliedAt: '2026-11-02',
    currentRound: 'Embedded Technical Interview',
    roundIndex: 1,
    status: 'rejected',
    notes: 'Did not meet RTOS firmware assessment cutoff.',
  },
];

let announcements: PlacementAnnouncement[] = [
  {
    id: 'pa-1',
    title: 'Google India Technical Interview Schedule — Round 2',
    content:
      'All shortlisted CSE/IT/ECE candidates for the Software Engineering Resident drive are requested to report to Placement Seminar Hall B by 09:15 AM on Dec 22 with two copies of their updated resume and college ID card.',
    category: 'Shortlist Update',
    targetAudience: 'Shortlisted Candidates',
    priority: 'urgent',
    publishedAt: '2026-12-05',
    authorName: 'Vikram Mehta',
    isPinned: true,
  },
  {
    id: 'pa-2',
    title: 'Microsoft IDC — Registration Deadline Extended to Dec 20',
    content:
      'Eligible final-year B.Tech CSE and IT students (CGPA >= 7.5, 0 backlogs) who have not yet submitted their Codility registration may complete their application on the Student Placement Portal before 11:59 PM on December 20.',
    category: 'Drive Alert',
    targetAudience: 'CSE & IT',
    priority: 'high',
    publishedAt: '2026-12-03',
    authorName: 'Vikram Mehta',
    isPinned: true,
  },
  {
    id: 'pa-3',
    title: 'Amazon Web Services Pre-Placement Talk (PPT)',
    content:
      'AWS Solutions Architecture leadership will host an interactive Pre-Placement Talk covering the 6-month Cloud Solutions Associate internship program on Dec 21 at 03:00 PM in Main Auditorium.',
    category: 'Pre-Placement Talk',
    targetAudience: 'All Eligible Students',
    priority: 'normal',
    publishedAt: '2026-12-01',
    authorName: 'Vikram Mehta',
    isPinned: false,
  },
  {
    id: 'pa-4',
    title: 'Dream & Super Dream Offer Policy Guidelines (2026 Cycle)',
    content:
      'Students holding an accepted Tier-2 offer (< 12 LPA) remain eligible to appear for Tier-1 / Super Dream drives offering >= 20 LPA in accordance with the Apex Institute Placement Charter.',
    category: 'Policy Notice',
    targetAudience: 'Final Year Batch',
    priority: 'normal',
    publishedAt: '2026-11-22',
    authorName: 'Vikram Mehta',
    isPinned: false,
  },
];

let officerProfile: PlacementOfficerProfile = {
  id: 'tpo-1',
  employeeId: 'EMP-TPO-004',
  name: 'Vikram Mehta',
  email: 'vikram.mehta@apex.edu',
  phone: '+91 98201 44500',
  designation: 'Head of Training & Placements (TPO)',
  department: 'Career & Corporate Relations Cell',
  officeLocation: 'Placement Block, Ground Floor — Suite P-102',
  officeHours: 'Mon–Fri, 09:30 AM – 05:30 PM',
  joiningDate: '2019-07-01',
  experienceYears: 11,
  bio: 'Leads corporate partnerships, campus recruitment cycles, internship conversions, and employer relations at Apex Institute of Technology across engineering disciplines.',
  specializations: [
    'Corporate Campus Relations',
    'Technical Recruitment Coordination',
    'Internship-to-PPO Programs',
    'Accreditation & Placement Audits',
  ],
  notificationPreferences: {
    emailOnNewApplication: true,
    emailOnCompanyConfirm: true,
    dailyDriveDigest: true,
    deadlineReminders: true,
  },
};

const departmentStatsBase: PlacementDepartmentStat[] = [
  {
    departmentCode: 'CSE',
    departmentName: 'Computer Science & Engineering',
    totalEligible: 580,
    placedCount: 536,
    placementRate: 92.4,
    averagePackage: 11.8,
    highestPackage: 44.0,
  },
  {
    departmentCode: 'IT',
    departmentName: 'Information Technology',
    totalEligible: 390,
    placedCount: 344,
    placementRate: 88.2,
    averagePackage: 10.4,
    highestPackage: 32.5,
  },
  {
    departmentCode: 'ECE',
    departmentName: 'Electronics & Communication',
    totalEligible: 440,
    placedCount: 356,
    placementRate: 81.0,
    averagePackage: 8.6,
    highestPackage: 24.0,
  },
  {
    departmentCode: 'MECH',
    departmentName: 'Mechanical Engineering',
    totalEligible: 432,
    placedCount: 324,
    placementRate: 75.0,
    averagePackage: 7.2,
    highestPackage: 14.5,
  },
];

const monthlyTrendsBase: PlacementMonthlyTrend[] = [
  { month: 'Aug', drives: 4, offers: 118 },
  { month: 'Sep', drives: 6, offers: 245 },
  { month: 'Oct', drives: 9, offers: 382 },
  { month: 'Nov', drives: 11, offers: 468 },
  { month: 'Dec', drives: 8, offers: 347 },
];

export const mockPlacementService = {
  async getDashboardData() {
    await delay();
    const totalEligible = departmentStatsBase.reduce((acc, d) => acc + d.totalEligible, 0);
    const totalPlaced = departmentStatsBase.reduce((acc, d) => acc + d.placedCount, 0);
    const placementRate = Number(((totalPlaced / totalEligible) * 100).toFixed(1));
    const activeDrives = drives.filter(
      (d) => d.status === 'upcoming' || d.status === 'ongoing' || d.status === 'shortlisting'
    );
    const averagePackage = Number(
      (
        departmentStatsBase.reduce((acc, d) => acc + d.averagePackage, 0) /
        departmentStatsBase.length
      ).toFixed(2)
    );
    const highestPackage = Math.max(...departmentStatsBase.map((d) => d.highestPackage));

    const upcomingDeadlines = [...activeDrives]
      .sort((a, b) => a.deadline.localeCompare(b.deadline))
      .slice(0, 5);

    const recentApplications = [...applications].slice(0, 6);

    return {
      stats: {
        registeredStudents: totalEligible,
        placedStudents: totalPlaced,
        placementRate,
        activeDrivesCount: activeDrives.length,
        totalDrivesCount: drives.length,
        averagePackageLpa: averagePackage,
        highestPackageLpa: highestPackage,
        activeCompaniesCount: companies.filter((c) => c.partnershipStatus === 'Active').length,
      },
      monthlyTrends: monthlyTrendsBase,
      departmentStats: departmentStatsBase,
      upcomingDeadlines,
      recentApplications,
    };
  },

  // --- Company Management ---
  async getCompanies(): Promise<CompanyProfile[]> {
    await delay(140);
    return [...companies];
  },

  async createCompany(
    payload: Omit<CompanyProfile, 'id' | 'totalHires' | 'lastVisitedDate'>
  ): Promise<CompanyProfile> {
    await delay(160);
    const created: CompanyProfile = {
      ...payload,
      id: `comp-${Date.now()}`,
      totalHires: 0,
      lastVisitedDate: new Date().toISOString().split('T')[0],
    };
    companies = [created, ...companies];
    return created;
  },

  async updateCompany(id: string, updates: Partial<CompanyProfile>): Promise<CompanyProfile> {
    await delay(150);
    let updatedItem: CompanyProfile | undefined;
    companies = companies.map((c) => {
      if (c.id === id) {
        updatedItem = { ...c, ...updates };
        return updatedItem;
      }
      return c;
    });
    if (!updatedItem) throw new Error('Company not found');
    return updatedItem;
  },

  // --- Placement Drives ---
  async getDrives(): Promise<PlacementDriveItem[]> {
    await delay(150);
    return [...drives];
  },

  async createDrive(
    payload: Omit<
      PlacementDriveItem,
      'id' | 'applicantsCount' | 'shortlistedCount' | 'selectedCount'
    >
  ): Promise<PlacementDriveItem> {
    await delay(170);
    const created: PlacementDriveItem = {
      ...payload,
      id: `drv-${Date.now()}`,
      applicantsCount: 0,
      shortlistedCount: 0,
      selectedCount: 0,
    };
    drives = [created, ...drives];
    return created;
  },

  async updateDrive(id: string, updates: Partial<PlacementDriveItem>): Promise<PlacementDriveItem> {
    await delay(150);
    let updatedItem: PlacementDriveItem | undefined;
    drives = drives.map((d) => {
      if (d.id === id) {
        updatedItem = { ...d, ...updates };
        return updatedItem;
      }
      return d;
    });
    if (!updatedItem) throw new Error('Drive not found');
    return updatedItem;
  },

  async updateDriveStatus(id: string, status: DriveStatus): Promise<PlacementDriveItem> {
    return this.updateDrive(id, { status });
  },

  // --- Student Management ---
  async getStudents(): Promise<PlacementStudentRecord[]> {
    await delay(140);
    return [...students];
  },

  async updateStudentPlacementStatus(
    id: string,
    placementStatus: StudentPlacementStatus,
    offerDetails?: { placedCompany?: string; placedRole?: string; packageOffered?: string }
  ): Promise<PlacementStudentRecord> {
    await delay(140);
    let updatedItem: PlacementStudentRecord | undefined;
    students = students.map((s) => {
      if (s.id === id) {
        updatedItem = {
          ...s,
          placementStatus,
          ...(offerDetails || {}),
          offersCount:
            placementStatus === 'placed' ? Math.max(1, s.offersCount) : s.offersCount,
        };
        return updatedItem;
      }
      return s;
    });
    if (!updatedItem) throw new Error('Student not found');
    return updatedItem;
  },

  // --- Applications & Recruitment ---
  async getApplications(driveId?: string): Promise<CandidateApplication[]> {
    await delay(140);
    if (driveId && driveId !== 'ALL') {
      return applications.filter((a) => a.driveId === driveId);
    }
    return [...applications];
  },

  async updateApplicationStatus(
    id: string,
    status: ApplicationStatus,
    currentRound?: string,
    roundIndex?: number,
    notes?: string
  ): Promise<CandidateApplication> {
    await delay(150);
    let updatedApp: CandidateApplication | undefined;
    let previousStatus: ApplicationStatus | undefined;

    applications = applications.map((app) => {
      if (app.id === id) {
        previousStatus = app.status;
        const relatedDrive = drives.find((d) => d.id === app.driveId);
        updatedApp = {
          ...app,
          status,
          currentRound: currentRound ?? app.currentRound,
          roundIndex: roundIndex ?? app.roundIndex,
          notes: notes !== undefined ? notes : app.notes,
          packageOffered:
            status === 'selected'
              ? relatedDrive?.packageOffered ?? app.packageOffered
              : app.packageOffered,
        };
        return updatedApp;
      }
      return app;
    });

    if (!updatedApp) throw new Error('Application not found');

    // Sync drive counters and student placement status reactively
    const targetApp = updatedApp;
    drives = drives.map((drv) => {
      if (drv.id !== targetApp.driveId) return drv;
      let shortlisted = drv.shortlistedCount;
      let selected = drv.selectedCount;

      if (previousStatus !== 'shortlisted' && status === 'shortlisted') shortlisted += 1;
      if (previousStatus !== 'selected' && status === 'selected') {
        selected += 1;
        if (previousStatus === 'applied') shortlisted += 1;
      }
      if (previousStatus === 'selected' && status !== 'selected') {
        selected = Math.max(0, selected - 1);
      }

      return { ...drv, shortlistedCount: shortlisted, selectedCount: selected };
    });

    if (status === 'selected') {
      const relatedDrive = drives.find((d) => d.id === targetApp.driveId);
      students = students.map((stu) =>
        stu.id === targetApp.studentId
          ? {
              ...stu,
              placementStatus: 'placed',
              placedCompany: targetApp.companyName,
              placedRole: targetApp.roleTitle,
              packageOffered: relatedDrive?.packageOffered ?? targetApp.packageOffered,
              offersCount: Math.max(1, stu.offersCount + (previousStatus !== 'selected' ? 1 : 0)),
            }
          : stu
      );
    }

    return targetApp;
  },

  // --- Analytics & Reports ---
  async getAnalytics(): Promise<PlacementAnalyticsReport> {
    await delay(170);
    const totalEligible = departmentStatsBase.reduce((acc, d) => acc + d.totalEligible, 0);
    const totalPlaced = departmentStatsBase.reduce((acc, d) => acc + d.placedCount, 0);
    const placementRate = Number(((totalPlaced / totalEligible) * 100).toFixed(1));
    const averagePackageLpa = Number(
      (
        departmentStatsBase.reduce((acc, d) => acc + d.averagePackage, 0) /
        departmentStatsBase.length
      ).toFixed(2)
    );
    const highestPackageLpa = Math.max(...departmentStatsBase.map((d) => d.highestPackage));

    const companyStats = companies.map((company) => {
      const companyDrives = drives.filter((d) => d.companyId === company.id);
      const applicants = companyDrives.reduce((a, d) => a + d.applicantsCount, 0);
      const shortlisted = companyDrives.reduce((a, d) => a + d.shortlistedCount, 0);
      const offersMade = Math.max(
        company.totalHires,
        companyDrives.reduce((a, d) => a + d.selectedCount, 0)
      );
      const highestForCompany =
        companyDrives.length > 0
          ? Math.max(...companyDrives.map((d) => d.packageNumeric))
          : company.averagePackageLpa;

      return {
        companyId: company.id,
        companyName: company.name,
        tier: company.tier,
        drivesCount: companyDrives.length,
        applicants,
        shortlisted,
        offersMade,
        highestPackageLpa: highestForCompany,
        averagePackageLpa: company.averagePackageLpa,
      };
    });

    const packageDistribution: PlacementPackageBucket[] = [
      { range: '4 – 8 LPA', count: 540, percentage: 35 },
      { range: '8 – 15 LPA', count: 624, percentage: 40 },
      { range: '15 – 25 LPA', count: 280, percentage: 18 },
      { range: '25+ LPA', count: 116, percentage: 7 },
    ];

    return {
      totalEligible,
      totalPlaced,
      placementRate,
      averagePackageLpa,
      medianPackageLpa: 9.4,
      highestPackageLpa,
      totalOffers: totalPlaced,
      activeCompaniesCount: companies.filter((c) => c.partnershipStatus === 'Active').length,
      departmentStats: departmentStatsBase,
      companyStats,
      packageDistribution,
      monthlyTrends: monthlyTrendsBase,
    };
  },

  // --- Announcements ---
  async getAnnouncements(): Promise<PlacementAnnouncement[]> {
    await delay(140);
    return [...announcements].sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  },

  async createAnnouncement(
    payload: Omit<PlacementAnnouncement, 'id' | 'publishedAt'>
  ): Promise<PlacementAnnouncement> {
    await delay(150);
    const created: PlacementAnnouncement = {
      ...payload,
      id: `pa-${Date.now()}`,
      publishedAt: new Date().toISOString().split('T')[0],
    };
    announcements = [created, ...announcements];
    return created;
  },

  async updateAnnouncement(
    id: string,
    updates: Partial<PlacementAnnouncement>
  ): Promise<PlacementAnnouncement> {
    await delay(140);
    let updated: PlacementAnnouncement | undefined;
    announcements = announcements.map((a) => {
      if (a.id === id) {
        updated = { ...a, ...updates };
        return updated;
      }
      return a;
    });
    if (!updated) throw new Error('Announcement not found');
    return updated;
  },

  async deleteAnnouncement(id: string): Promise<boolean> {
    await delay(120);
    announcements = announcements.filter((a) => a.id !== id);
    return true;
  },

  // --- Profile ---
  async getProfile(): Promise<PlacementOfficerProfile> {
    await delay(130);
    return { ...officerProfile };
  },

  async updateProfile(
    updates: Partial<PlacementOfficerProfile>
  ): Promise<PlacementOfficerProfile> {
    await delay(150);
    officerProfile = {
      ...officerProfile,
      ...updates,
      notificationPreferences: {
        ...officerProfile.notificationPreferences,
        ...(updates.notificationPreferences || {}),
      },
    };
    return { ...officerProfile };
  },
};
