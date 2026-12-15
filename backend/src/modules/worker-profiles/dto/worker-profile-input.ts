export interface WorkerProfileInput {
  profileImageUrl?: string;
  headline?: string;
  professionalSummary?: string;
  profession?: string;
  secondaryProfessions?: string[];
  experienceYears?: number;
  employmentStatus?: string;
  preferredEmploymentType?: string;
  expectedSalaryMin?: number;
  expectedSalaryMax?: number;
  salaryPeriod?: string;
  availability?: string;
  availableFrom?: string;
  highestEducation?: string;
  institutionName?: string;
  area?: string;
  preferredLocation?: string;
  preferredLocations?: string[];
  willingToRelocate?: boolean;
  profileVisibility?: string;
}
