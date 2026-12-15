export interface SessionUser {
  id: string;
  fullName: string | null;
  phoneNumber: string;
  email: string | null;
  preferredLanguage: string;
  city: string | null;
  state: string;
  phoneVerified: boolean;
  hasWorkerProfile: boolean;
  hasBusinessProfile: boolean;
  profileComplete: boolean;
}

export interface WorkerSkill {
  id: string;
  skillName: string;
  proficiencyLevel: string;
}

export interface WorkExperience {
  id: string;
  jobTitle: string;
  companyName: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  currentlyWorking: boolean;
  description: string | null;
}

export interface Education {
  id: string;
  qualification: string;
  institutionName: string | null;
  completionYear: number | null;
}

export interface Certification {
  id: string;
  certificationName: string;
  issuingOrganization: string | null;
  issueDate: string | null;
  credentialUrl: string | null;
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  category: string | null;
  completedAt: string | null;
}

export interface WorkerProfile {
  id: string;
  userId: string;
  profileImageUrl: string | null;
  headline: string | null;
  professionalSummary: string | null;
  profession: string | null;
  secondaryProfessions: string[];
  experienceYears: number | null;
  employmentStatus: string | null;
  preferredEmploymentType: string | null;
  expectedSalaryMin: number | null;
  expectedSalaryMax: number | null;
  salaryPeriod: string | null;
  availability: string | null;
  availableFrom: string | null;
  highestEducation: string | null;
  institutionName: string | null;
  area: string | null;
  preferredLocation: string | null;
  preferredLocations: string[];
  willingToRelocate: boolean;
  profileVisibility: string;
  workerSkills: WorkerSkill[];
  workExperiences: WorkExperience[];
  educations: Education[];
  certifications: Certification[];
  portfolioItems: PortfolioItem[];
}

export interface ProfileCompletion {
  percentage: number;
  completed: string[];
  missing: string[];
  suggestions: string[];
}

export interface PublicWorkerProfile {
  id: string;
  fullName: string | null;
  city: string | null;
  state: string;
  profileImageUrl: string | null;
  headline: string | null;
  professionalSummary: string | null;
  profession: string | null;
  secondaryProfessions: string[];
  experienceYears: number | null;
  availability: string | null;
  preferredEmploymentType: string | null;
  area: string | null;
  skills: { name: string; level: string }[];
  workExperience: {
    jobTitle: string;
    companyName: string | null;
    location: string | null;
    startDate: string;
    endDate: string | null;
    currentlyWorking: boolean;
    description: string | null;
  }[];
  education: { qualification: string; institutionName: string | null; completionYear: number | null }[];
  certifications: { certificationName: string; issuingOrganization: string | null; issueDate: string | null }[];
  portfolio: {
    title: string;
    description: string | null;
    imageUrl: string | null;
    category: string | null;
    completedAt: string | null;
  }[];
}

export interface BusinessProfile {
  id: string;
  userId: string;
  businessName: string | null;
  businessCategory: string | null;
  city: string | null;
  state: string;
  address: string | null;
  employerDesignation: string | null;
}

export const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'te', label: 'తెలుగు (Telugu)' },
  { value: 'hi', label: 'हिन्दी (Hindi)' },
] as const;

export const STATES = [
  'Telangana',
  'Andhra Pradesh',
  'Karnataka',
  'Maharashtra',
  'Tamil Nadu',
  'Delhi',
] as const;

export const EMPLOYMENT_TYPES = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'temporary', label: 'Temporary' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'daily-wage', label: 'Daily wage' },
] as const;

export const EMPLOYMENT_STATUSES = [
  { value: 'employed', label: 'Currently employed' },
  { value: 'unemployed', label: 'Unemployed' },
  { value: 'fresher', label: 'Fresher / No previous experience' },
  { value: 'self-employed', label: 'Self-employed' },
] as const;

export const AVAILABILITY_STATES = [
  { value: 'immediately', label: 'Available immediately' },
  { value: 'from-date', label: 'Available from a date' },
  { value: 'not-looking', label: 'Currently employed, not looking' },
] as const;

export const SALARY_PERIODS = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'daily', label: 'Daily' },
  { value: 'hourly', label: 'Hourly' },
] as const;

export const PROFICIENCY_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'expert', label: 'Expert' },
] as const;

export const EDUCATION_LEVELS = [
  'No formal education',
  'Primary school',
  '10th standard',
  'Intermediate',
  'ITI / Diploma',
  'Bachelor degree',
  'Master degree',
] as const;

export const PROFESSION_CATEGORIES = [
  { slug: 'electrician', label: 'Electrician', group: 'Skilled trades' },
  { slug: 'plumber', label: 'Plumber', group: 'Skilled trades' },
  { slug: 'carpenter', label: 'Carpenter', group: 'Skilled trades' },
  { slug: 'painter', label: 'Painter', group: 'Skilled trades' },
  { slug: 'mechanic', label: 'Mechanic', group: 'Skilled trades' },
  { slug: 'welder', label: 'Welder', group: 'Skilled trades' },
  { slug: 'technician', label: 'Technician', group: 'Skilled trades' },
  { slug: 'ac-technician', label: 'AC Technician', group: 'Skilled trades' },
  { slug: 'shop-assistant', label: 'Shop Assistant', group: 'Retail and local businesses' },
  { slug: 'cashier', label: 'Cashier', group: 'Retail and local businesses' },
  { slug: 'store-manager', label: 'Store Manager', group: 'Retail and local businesses' },
  { slug: 'sales-executive', label: 'Sales Executive', group: 'Retail and local businesses' },
  { slug: 'delivery-worker', label: 'Delivery Worker', group: 'Retail and local businesses' },
  { slug: 'medical-representative', label: 'Medical Representative', group: 'Other professions' },
  { slug: 'field-executive', label: 'Field Executive', group: 'Other professions' },
  { slug: 'driver', label: 'Driver', group: 'Other professions' },
  { slug: 'security-guard', label: 'Security Guard', group: 'Other professions' },
  { slug: 'office-assistant', label: 'Office Assistant', group: 'Other professions' },
  { slug: 'other-professionals', label: 'Other Professionals', group: 'Other professions' },
] as const;

export type ProfessionSlug = (typeof PROFESSION_CATEGORIES)[number]['slug'];

// ---- Module 3: Jobs ----

export type JobStatus = 'draft' | 'published' | 'closed' | 'expired';
export type WorkplaceType = 'on_site' | 'remote' | 'hybrid';

export interface JobBusinessProfile {
  id: string;
  businessName: string | null;
  businessCategory: string | null;
  city: string | null;
  state: string;
}

export interface Job {
  id: string;
  businessProfileId: string;
  businessProfile: JobBusinessProfile;
  title: string;
  description: string;
  category: string;
  skills: string[];
  vacancies: number;
  employmentType: string;
  workplaceType: WorkplaceType;
  experienceRequired: number | null;
  salaryMin: number | null;
  salaryMax: number | null;
  state: string;
  city: string;
  area: string | null;
  education: string | null;
  deadline: string | null;
  contactInfo: string | null;
  status: JobStatus;
  publishedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export interface JobsPage {
  jobs: Job[];
  pagination: JobPagination;
}

export interface EmployerJobStats {
  total: number;
  draft: number;
  published: number;
  closed: number;
  expired: number;
}

export interface CreateJobInput {
  title: string;
  description: string;
  category: string;
  skills?: string[];
  vacancies?: number;
  employmentType: string;
  workplaceType?: string;
  experienceRequired?: number;
  salaryMin?: number;
  salaryMax?: number;
  state?: string;
  city: string;
  area?: string;
  education?: string;
  deadline?: string;
  contactInfo?: string;
}

export const JOB_EMPLOYMENT_TYPES = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'temporary', label: 'Temporary' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'daily-wage', label: 'Daily wage' },
] as const;

export const JOB_WORKPLACE_TYPES = [
  { value: 'on_site', label: 'On-site' },
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
] as const;

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  draft: 'Draft',
  published: 'Published',
  closed: 'Closed',
  expired: 'Expired',
};

export const JOB_STATUS_TONES: Record<JobStatus, 'neutral' | 'emerald' | 'navy' | 'amber'> = {
  draft: 'neutral',
  published: 'emerald',
  closed: 'navy',
  expired: 'amber',
};

// ---- Module 4: Applications & Notifications ----

export type ApplicationStatus =
  | 'pending'
  | 'under_review'
  | 'shortlisted'
  | 'rejected'
  | 'accepted'
  | 'withdrawn';

export interface ApplicationStatusHistory {
  id: string;
  applicationId: string;
  previousStatus: ApplicationStatus | null;
  newStatus: ApplicationStatus;
  changedBy: string;
  note: string | null;
  createdAt: string;
}

export interface ApplicationJob {
  id: string;
  title: string;
  city: string;
  state: string;
  employmentType: string;
  status: string;
  businessProfile: { id: string; businessName: string | null; city: string | null };
}

export interface ApplicationWorkerProfile {
  id: string;
  userId: string;
  profession: string | null;
  experienceYears: number | null;
  headline: string | null;
  profileImageUrl: string | null;
  workerSkills: { skillName: string; proficiencyLevel: string }[];
  workExperiences: {
    jobTitle: string;
    companyName: string | null;
    startDate: string;
    endDate: string | null;
    currentlyWorking: boolean;
  }[];
  educations: { qualification: string; institutionName: string | null; completionYear: number | null }[];
  user: { fullName: string | null; phoneNumber: string; email: string | null; city: string | null };
}

export interface Application {
  id: string;
  jobId: string;
  workerProfileId: string;
  status: ApplicationStatus;
  resumeUrl: string | null;
  coverLetter: string | null;
  additionalInfo: string | null;
  appliedAt: string;
  updatedAt: string;
  job: ApplicationJob;
  workerProfile: ApplicationWorkerProfile;
  statusHistory: ApplicationStatusHistory[];
}

export interface ApplicationsPage {
  applications: Application[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
}

export interface EmployerApplicationStats {
  total: number;
  pending: number;
  under_review: number;
  shortlisted: number;
  rejected: number;
  accepted: number;
}

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: 'Pending',
  under_review: 'Under Review',
  shortlisted: 'Shortlisted',
  rejected: 'Rejected',
  accepted: 'Accepted',
  withdrawn: 'Withdrawn',
};

export const APPLICATION_STATUS_TONES: Record<ApplicationStatus, 'neutral' | 'emerald' | 'navy' | 'amber'> = {
  pending: 'neutral',
  under_review: 'amber',
  shortlisted: 'navy',
  rejected: 'neutral',
  accepted: 'emerald',
  withdrawn: 'neutral',
};

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: string;
  resourceId: string | null;
  read: boolean;
  createdAt: string;
}

// ---- Module 5: Messaging, Work Offers & Assignments ----

export type WageType = 'DAILY' | 'HOURLY' | 'WEEKLY' | 'MONTHLY' | 'FIXED';
export type WorkOfferStatus = 'pending' | 'accepted' | 'declined' | 'expired' | 'cancelled';
export type WorkAssignmentStatus = 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

export const WAGE_TYPE_LABELS: Record<WageType, string> = {
  DAILY: 'Per day',
  HOURLY: 'Per hour',
  WEEKLY: 'Per week',
  MONTHLY: 'Per month',
  FIXED: 'Fixed amount',
};

export const WORK_OFFER_STATUS_LABELS: Record<WorkOfferStatus, string> = {
  pending: 'Pending response',
  accepted: 'Accepted',
  declined: 'Declined',
  expired: 'Expired',
  cancelled: 'Cancelled',
};

export const WORK_OFFER_STATUS_TONES: Record<WorkOfferStatus, 'neutral' | 'emerald' | 'navy' | 'amber'> = {
  pending: 'amber',
  accepted: 'emerald',
  declined: 'neutral',
  expired: 'neutral',
  cancelled: 'neutral',
};

export const ASSIGNMENT_STATUS_LABELS: Record<WorkAssignmentStatus, string> = {
  confirmed: 'Confirmed',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const ASSIGNMENT_STATUS_TONES: Record<WorkAssignmentStatus, 'neutral' | 'emerald' | 'navy' | 'amber'> = {
  confirmed: 'amber',
  in_progress: 'navy',
  completed: 'emerald',
  cancelled: 'neutral',
};

export interface ConversationMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  messageType: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  applicationId: string;
  workerId: string;
  employerId: string;
  createdAt: string;
  updatedAt: string;
  unreadCount?: number;
  messages?: ConversationMessage[];
  application: {
    id: string;
    status: string;
    job: {
      id: string;
      title: string;
      businessProfile: { businessName: string | null };
    };
    workerProfile: {
      id: string;
      profession: string | null;
      user: { fullName: string | null };
    };
  };
}

export interface WorkOffer {
  id: string;
  applicationId: string;
  employerId: string;
  workerId: string;
  jobId: string;
  title: string;
  description: string;
  proposedWage: string;
  wageType: WageType;
  workLocation: string;
  workDate: string;
  workEndDate: string | null;
  workHours: number | null;
  additionalInstructions: string | null;
  status: WorkOfferStatus;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  application: {
    id: string;
    status: string;
    job: { id: string; title: string; businessProfile: { businessName: string | null } };
    workerProfile: { profession: string | null; user: { fullName: string | null } };
  };
}

export interface WorkAssignment {
  id: string;
  workOfferId: string;
  applicationId: string;
  employerId: string;
  workerId: string;
  jobId: string;
  agreedWage: string;
  wageType: WageType;
  workLocation: string;
  startDate: string;
  endDate: string | null;
  status: WorkAssignmentStatus;
  completionNotes: string | null;
  createdAt: string;
  updatedAt: string;
  workOffer: { title: string; proposedWage: string; wageType: string };
  job: { id: string; title: string; businessProfile: { businessName: string | null } };
  application: { id: string; status: string };
}

// ---- Module 6: Reviews & Ratings ----

export type ReviewerRole = 'worker' | 'employer';
export type ReviewReportStatus = 'PENDING' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';

export const REPORT_REASONS = [
  { value: 'abusive', label: 'Abusive language' },
  { value: 'spam', label: 'Spam' },
  { value: 'fake', label: 'Fake review' },
  { value: 'irrelevant', label: 'Irrelevant content' },
  { value: 'harassment', label: 'Harassment' },
  { value: 'other', label: 'Other' },
] as const;

export interface ReviewResponse {
  id: string;
  reviewId: string;
  userId: string;
  response: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewReport {
  id: string;
  status: ReviewReportStatus;
  reason: string;
}

export interface Review {
  id: string;
  assignmentId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  reviewText: string | null;
  reviewerRole: ReviewerRole;
  createdAt: string;
  updatedAt: string;
  response: ReviewResponse | null;
  report: ReviewReport | null;
  assignment: {
    id: string;
    workerId: string;
    employerId: string;
    status: string;
    workOffer: { title: string };
    job: { title: string; businessProfile: { businessName: string | null } };
  };
}

export interface ReviewsPage {
  reviews: Review[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
}

export interface ReputationStats {
  averageRating: number | null;
  totalReviews: number;
  distribution: Record<number, number>;
}
