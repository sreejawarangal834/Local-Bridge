export interface SessionUserDto {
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
