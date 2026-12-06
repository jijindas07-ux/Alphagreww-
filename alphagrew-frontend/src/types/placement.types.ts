export type DriveStatus = 'upcoming' | 'ongoing' | 'shortlisting' | 'completed' | 'cancelled';

export interface PlacementDrive {
  id: number;
  companyName: string;
  companyLogoUrl?: string;
  roleTitle: string;
  packageOffered: string; // e.g. "12.5 LPA"
  packageNumeric: number; // in LPA for analytics
  driveDate: string;
  location: string;
  eligibleDepartments: string[];
  minimumCgpa: number;
  maxBacklogs: number;
  status: DriveStatus;
  applicantsCount: number;
  shortlistedCount: number;
  selectedCount: number;
}

export interface PendingRegistration {
  id: number;
  name: string;
  email: string;
  registrationNumber: string;
  departmentCode: string;
  year: string;
  submittedAt: string;
  status: 'pending_approval' | 'approved' | 'rejected';
}

export interface ActivityFeedItem {
  id: number;
  actorName: string;
  actorRole: string;
  action: string;
  target: string;
  timestamp: string;
  category: 'academic' | 'placement' | 'onboarding' | 'marks' | 'system';
}

export interface MetricStat {
  label: string;
  value: string | number;
  delta?: {
    value: number;
    trend: 'up' | 'down' | 'neutral';
    label: string;
  };
  secondaryText?: string;
  sparkline?: number[];
}

export interface StudentPlacementOutcome {
  id: number;
  studentId: number;
  studentName: string;
  registrationNumber: string;
  departmentCode: string;
  companyName: string;
  roleTitle: string;
  packageOffered: string;
  packageNumeric: number;
  offerLetterStatus: 'issued' | 'accepted' | 'declined' | 'pending';
  selectionDate: string;
  policyClassification: 'First Offer' | 'Dream Offer' | 'Super Dream Offer';
}

export interface PlacementDepartmentStat {
  departmentCode: string;
  departmentName: string;
  totalEligible: number;
  placedCount: number;
  placementRate: number;
  averagePackage: number;
  highestPackage: number;
}

// --- Placement Officer Portal Types ---

export type CompanyTier = 'Tier 1' | 'Tier 2' | 'Core' | 'Startup';
export type PartnershipStatus = 'Active' | 'Onboarding' | 'Inactive';

export interface CompanyProfile {
  id: string;
  name: string;
  industry: string;
  tier: CompanyTier;
  website: string;
  headquarters: string;
  hrName: string;
  hrEmail: string;
  hrPhone: string;
  partnershipStatus: PartnershipStatus;
  description: string;
  totalHires: number;
  lastVisitedDate: string;
  averagePackageLpa: number;
}

export interface PlacementDriveItem {
  id: string;
  companyId: string;
  companyName: string;
  roleTitle: string;
  jobType: 'Full-Time' | 'Internship + PPO';
  packageOffered: string;
  packageNumeric: number;
  location: string;
  eligibleDepartments: string[];
  eligibleBatches: string[];
  minimumCgpa: number;
  maxBacklogs: number;
  deadline: string;
  driveDate: string;
  status: DriveStatus;
  description: string;
  rounds: string[];
  applicantsCount: number;
  shortlistedCount: number;
  selectedCount: number;
}

export type StudentPlacementStatus = 'eligible' | 'placed' | 'opted_out' | 'ineligible';

export interface PlacementStudentRecord {
  id: string;
  name: string;
  registrationNumber: string;
  email: string;
  phone: string;
  departmentCode: string;
  batch: string;
  semester: number;
  cgpa: number;
  activeBacklogs: number;
  skills: string[];
  placementStatus: StudentPlacementStatus;
  placedCompany?: string;
  placedRole?: string;
  packageOffered?: string;
  offersCount: number;
}

export type ApplicationStatus =
  | 'applied'
  | 'shortlisted'
  | 'in_progress'
  | 'selected'
  | 'rejected';

export interface CandidateApplication {
  id: string;
  driveId: string;
  companyName: string;
  roleTitle: string;
  studentId: string;
  studentName: string;
  registrationNumber: string;
  departmentCode: string;
  batch: string;
  cgpa: number;
  appliedAt: string;
  currentRound: string;
  roundIndex: number;
  status: ApplicationStatus;
  packageOffered?: string;
  notes?: string;
}

export type PlacementAnnouncementCategory =
  | 'Drive Alert'
  | 'Shortlist Update'
  | 'Pre-Placement Talk'
  | 'Policy Notice';

export interface PlacementAnnouncement {
  id: string;
  title: string;
  content: string;
  category: PlacementAnnouncementCategory;
  targetAudience: string;
  priority: 'normal' | 'high' | 'urgent';
  publishedAt: string;
  authorName: string;
  isPinned: boolean;
}

export interface PlacementOfficerProfile {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  officeLocation: string;
  officeHours: string;
  joiningDate: string;
  experienceYears: number;
  bio: string;
  specializations: string[];
  notificationPreferences: {
    emailOnNewApplication: boolean;
    emailOnCompanyConfirm: boolean;
    dailyDriveDigest: boolean;
    deadlineReminders: boolean;
  };
}

export interface PlacementMonthlyTrend {
  month: string;
  drives: number;
  offers: number;
}

export interface PlacementPackageBucket {
  range: string;
  count: number;
  percentage: number;
}

export interface CompanyRecruitmentStat {
  companyId: string;
  companyName: string;
  tier: CompanyTier;
  drivesCount: number;
  applicants: number;
  shortlisted: number;
  offersMade: number;
  highestPackageLpa: number;
  averagePackageLpa: number;
}

export interface PlacementAnalyticsReport {
  totalEligible: number;
  totalPlaced: number;
  placementRate: number;
  averagePackageLpa: number;
  medianPackageLpa: number;
  highestPackageLpa: number;
  totalOffers: number;
  activeCompaniesCount: number;
  departmentStats: PlacementDepartmentStat[];
  companyStats: CompanyRecruitmentStat[];
  packageDistribution: PlacementPackageBucket[];
  monthlyTrends: PlacementMonthlyTrend[];
}



