'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from './api-client';
import type { SessionUser, BusinessProfile, WorkerProfile, ProfileCompletion, PublicWorkerProfile } from './types';

export const sessionKeys = {
  me: ['auth', 'me'] as const,
};

export function useSession() {
  return useQuery({
    queryKey: sessionKeys.me,
    queryFn: () => api.getOptional<SessionUser>('/api/auth/me'),
    retry: false,
    staleTime: 60_000,
  });
}

export function useSendOtp() {
  return useMutation({
    mutationFn: (phoneNumber: string) =>
      api.post<{ expiresInMinutes: number; devCode?: string }>('/api/auth/send-otp', { phoneNumber }),
  });
}

export function useVerifyOtp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { phoneNumber: string; code: string }) =>
      api.post<{ user: SessionUser }>('/api/auth/verify-otp', input),
    onSuccess: (data) => {
      queryClient.setQueryData(sessionKeys.me, data.user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<{ message: string }>('/api/auth/logout'),
    onSuccess: () => {
      queryClient.setQueryData(sessionKeys.me, null);
      queryClient.clear();
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (input: RegisterPayload) =>
      api.post<SessionUser>('/api/users/register', input),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<RegisterPayload> & { initialWorkerProfile?: unknown; initialBusinessProfile?: unknown }) =>
      api.patch<SessionUser>('/api/users/me', input),
    onSuccess: (user) => {
      queryClient.setQueryData(sessionKeys.me, user);
    },
  });
}

export function useWorkerProfile() {
  return useQuery({
    queryKey: ['workers', 'me'],
    queryFn: () => api.get<WorkerProfile | null>('/api/workers/profile/me'),
    retry: false,
  });
}

export function useSaveWorkerProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<WorkerProfile>) =>
      api.patch<WorkerProfile>('/api/workers/profile/me', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
      void queryClient.invalidateQueries({ queryKey: sessionKeys.me });
    },
  });
}

export function useBusinessProfile() {
  return useQuery({
    queryKey: ['businesses', 'me'],
    queryFn: () => api.get<BusinessProfile | null>('/api/businesses/profile/me'),
    retry: false,
  });
}

export function useSaveBusinessProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<BusinessProfile>) =>
      api.patch<BusinessProfile>('/api/businesses/profile/me', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['businesses', 'me'] });
      void queryClient.invalidateQueries({ queryKey: sessionKeys.me });
    },
  });
}

export interface RegisterPayload {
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

export function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

// ---- Module 2: worker profile hooks ----
export function useWorkerCompletion() {
  return useQuery({
    queryKey: ['workers', 'me', 'completion'],
    queryFn: () => api.get<ProfileCompletion>('/api/workers/profile/me/completion'),
    retry: false,
  });
}

export function usePublicWorkerProfile(id: string | null) {
  return useQuery({
    queryKey: ['workers', 'public', id],
    queryFn: () => api.get<PublicWorkerProfile>(`/api/workers/profile/${id}`),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useSavePublicProfileField() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Record<string, unknown>) =>
      api.patch<WorkerProfile>('/api/workers/profile/me', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me', 'completion'] });
    },
  });
}

export function useAddSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { skillName: string; proficiencyLevel: string }) =>
      api.post('/api/workers/profile/me/skills', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me', 'completion'] });
    },
  });
}

export function useUpdateSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; skillName?: string; proficiencyLevel?: string }) =>
      api.patch(`/api/workers/profile/me/skills/${input.id}`, {
        skillName: input.skillName,
        proficiencyLevel: input.proficiencyLevel,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
    },
  });
}

export function useDeleteSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/workers/profile/me/skills/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me', 'completion'] });
    },
  });
}

export function useAddExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Record<string, unknown>) =>
      api.post('/api/workers/profile/me/experience', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me', 'completion'] });
    },
  });
}

export function useUpdateExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; data: Record<string, unknown> }) =>
      api.patch(`/api/workers/profile/me/experience/${input.id}`, input.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
    },
  });
}

export function useDeleteExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/workers/profile/me/experience/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me', 'completion'] });
    },
  });
}

export function useAddEducation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Record<string, unknown>) =>
      api.post('/api/workers/profile/me/education', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
    },
  });
}

export function useDeleteEducation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/workers/profile/me/education/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
    },
  });
}

export function useAddCertification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Record<string, unknown>) =>
      api.post('/api/workers/profile/me/certifications', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
    },
  });
}

export function useDeleteCertification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/workers/profile/me/certifications/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
    },
  });
}

export function useAddPortfolioItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Record<string, unknown>) =>
      api.post('/api/workers/profile/me/portfolio', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me', 'completion'] });
    },
  });
}

export function useDeletePortfolioItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/workers/profile/me/portfolio/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me'] });
      void queryClient.invalidateQueries({ queryKey: ['workers', 'me', 'completion'] });
    },
  });
}

export function useUploadImage() {
  return useMutation({
    mutationFn: async (file: File) => {
      const body = new FormData();
      body.append('file', file);
      const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';
      const response = await fetch(`${base}/api/workers/profile/me/image`, {
        method: 'POST',
        credentials: 'include',
        body,
      });
      const payload = (await response.json()) as {
        success: boolean;
        data?: { url: string; storage: string; note: string };
        error?: { message: string };
      };
      if (!response.ok || !payload.success || !payload.data) {
        throw new ApiError('UPLOAD_FAILED', payload.error?.message ?? 'Image upload failed.', response.status);
      }
      return payload.data;
    },
  });
}
