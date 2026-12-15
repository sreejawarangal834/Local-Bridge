export interface RegisterUserInput {
  fullName: string;
  phoneNumber: string;
  email?: string;
  preferredLanguage?: string;
  city: string;
  state?: string;
  initialWorkerProfile?: {
    profession?: string;
    skills?: string[];
    experienceYears?: number;
    preferredEmploymentType?: string;
    preferredLocation?: string;
  };
  initialBusinessProfile?: {
    businessName?: string;
    businessCategory?: string;
    city?: string;
    state?: string;
    address?: string;
    employerDesignation?: string;
  };
}

export interface UpdateUserInput {
  fullName?: string;
  email?: string;
  preferredLanguage?: string;
  city?: string;
  state?: string;
}
