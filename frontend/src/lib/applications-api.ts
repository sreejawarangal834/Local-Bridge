'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api-client';
import type {
  Application,
  ApplicationsPage,
  EmployerApplicationStats,
  AppNotification,
} from './types';

// ─── Query keys ──────────────────────────────────────────────────────────────

export const appKeys = {
  myAll: (params: Record<string, unknown>) => ['applications', 'my', params] as const,
  myOne: (id: string) => ['applications', 'my', id] as const,
  employerAll: (params: Record<string, unknown>) => ['employer', 'applications', params] as const,
  employerStats: ['employer', 'applications', 'stats'] as const,
  employerOne: (id: string) => ['employer', 'applications', id] as const,
  jobApplicants: (jobId: string, params: Record<string, unknown>) =>
    ['employer', 'jobs', jobId, 'applicants', params] as const,
  notifications: ['notifications'] as const,
  unreadCount: ['notifications', 'unread-count'] as const,
};

// ─── Worker hooks ─────────────────────────────────────────────────────────────

export function useMyApplications(params: Record<string, unknown> = {}) {
  return useQuery({
    queryKey: appKeys.myAll(params),
    queryFn: () => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
      });
      const q = qs.toString();
      return api.get<ApplicationsPage>(`/api/applications/my${q ? `?${q}` : ''}`);
    },
    retry: false,
  });
}

export function useMyApplication(id: string | null) {
  return useQuery({
    queryKey: appKeys.myOne(id ?? ''),
    queryFn: () => api.get<Application>(`/api/applications/${id}`),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useSubmitApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      jobId: string;
      coverLetter?: string;
      additionalInfo?: string;
      resumeUrl?: string;
    }) => api.post<Application>('/api/applications', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['applications', 'my'] });
    },
  });
}

export function useWithdrawApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api.patch<Application>(`/api/applications/${id}/withdraw`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['applications', 'my'] });
    },
  });
}

export function useUploadResume() {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';
      const response = await fetch(`${base}/api/applications/resume-upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const payload = (await response.json()) as {
        success: boolean;
        data?: { url: string; storage: string; note: string };
        error?: { message: string };
      };
      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.error?.message ?? 'Upload failed.');
      }
      return payload.data;
    },
  });
}

// ─── Employer hooks ───────────────────────────────────────────────────────────

export function useEmployerApplications(params: Record<string, unknown> = {}) {
  return useQuery({
    queryKey: appKeys.employerAll(params),
    queryFn: () => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
      });
      const q = qs.toString();
      return api.get<ApplicationsPage>(`/api/employer/applications${q ? `?${q}` : ''}`);
    },
    retry: false,
  });
}

export function useEmployerApplicationStats() {
  return useQuery({
    queryKey: appKeys.employerStats,
    queryFn: () => api.get<EmployerApplicationStats>('/api/employer/applications/stats'),
    retry: false,
  });
}

export function useJobApplicants(jobId: string | null, params: Record<string, unknown> = {}) {
  return useQuery({
    queryKey: appKeys.jobApplicants(jobId ?? '', params),
    queryFn: () => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
      });
      const q = qs.toString();
      return api.get<{ job: { title: string }; applications: Application[]; pagination: { total: number; page: number; limit: number; totalPages: number } }>(
        `/api/employer/jobs/${jobId}/applicants${q ? `?${q}` : ''}`,
      );
    },
    enabled: Boolean(jobId),
    retry: false,
  });
}

export function useEmployerApplication(id: string | null) {
  return useQuery({
    queryKey: appKeys.employerOne(id ?? ''),
    queryFn: () => api.get<Application>(`/api/employer/applications/${id}`),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: string; note?: string }) =>
      api.patch<Application>(`/api/employer/applications/${id}/status`, { status, note }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['employer', 'applications'] });
      void queryClient.invalidateQueries({ queryKey: ['employer', 'jobs'] });
    },
  });
}

// ─── Notification hooks ───────────────────────────────────────────────────────

export function useNotifications() {
  return useQuery({
    queryKey: appKeys.notifications,
    queryFn: () => api.get<AppNotification[]>('/api/notifications'),
    staleTime: 30_000,
    retry: false,
  });
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: appKeys.unreadCount,
    queryFn: () => api.get<{ count: number }>('/api/notifications/unread-count'),
    staleTime: 15_000,
    retry: false,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.patch(`/api/notifications/${id}/read`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: appKeys.notifications });
      void queryClient.invalidateQueries({ queryKey: appKeys.unreadCount });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.patch('/api/notifications/read-all'),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: appKeys.notifications });
      void queryClient.invalidateQueries({ queryKey: appKeys.unreadCount });
    },
  });
}
