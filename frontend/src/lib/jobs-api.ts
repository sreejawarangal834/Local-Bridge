'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api-client';
import type {
  Job,
  JobsPage,
  EmployerJobStats,
  CreateJobInput,
} from './types';

// ─── Query keys ──────────────────────────────────────────────────────────────

export const jobKeys = {
  employerAll: ['employer', 'jobs'] as const,
  employerStats: ['employer', 'jobs', 'stats'] as const,
  employerOne: (id: string) => ['employer', 'jobs', id] as const,
  public: (params: Record<string, unknown>) => ['jobs', 'public', params] as const,
  publicOne: (id: string) => ['jobs', 'public', id] as const,
};

// ─── Employer hooks ───────────────────────────────────────────────────────────

export function useEmployerJobs() {
  return useQuery({
    queryKey: jobKeys.employerAll,
    queryFn: () => api.get<Job[]>('/api/employer/jobs'),
    retry: false,
  });
}

export function useEmployerJobStats() {
  return useQuery({
    queryKey: jobKeys.employerStats,
    queryFn: () => api.get<EmployerJobStats>('/api/employer/jobs/stats'),
    retry: false,
  });
}

export function useEmployerJob(id: string | null) {
  return useQuery({
    queryKey: jobKeys.employerOne(id ?? ''),
    queryFn: () => api.get<Job>(`/api/employer/jobs/${id}`),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useCreateJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateJobInput) => api.post<Job>('/api/employer/jobs', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobKeys.employerAll });
      void queryClient.invalidateQueries({ queryKey: jobKeys.employerStats });
    },
  });
}

export function useUpdateJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateJobInput> }) =>
      api.patch<Job>(`/api/employer/jobs/${id}`, data),
    onSuccess: (_, { id }) => {
      void queryClient.invalidateQueries({ queryKey: jobKeys.employerAll });
      void queryClient.invalidateQueries({ queryKey: jobKeys.employerOne(id) });
      void queryClient.invalidateQueries({ queryKey: jobKeys.employerStats });
    },
  });
}

export function useDeleteJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/employer/jobs/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobKeys.employerAll });
      void queryClient.invalidateQueries({ queryKey: jobKeys.employerStats });
    },
  });
}

export function usePublishJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post<Job>(`/api/employer/jobs/${id}/publish`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobKeys.employerAll });
      void queryClient.invalidateQueries({ queryKey: jobKeys.employerStats });
    },
  });
}

export function useCloseJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post<Job>(`/api/employer/jobs/${id}/close`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobKeys.employerAll });
      void queryClient.invalidateQueries({ queryKey: jobKeys.employerStats });
    },
  });
}

// ─── Public hooks ─────────────────────────────────────────────────────────────

export function usePublicJobs(params: Record<string, unknown>) {
  return useQuery({
    queryKey: jobKeys.public(params),
    queryFn: () => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
      });
      const query = qs.toString();
      return api.get<JobsPage>(`/api/jobs${query ? `?${query}` : ''}`);
    },
    staleTime: 30_000,
  });
}

export function usePublicJob(id: string | null) {
  return useQuery({
    queryKey: jobKeys.publicOne(id ?? ''),
    queryFn: () => api.get<Job>(`/api/jobs/${id}`),
    enabled: Boolean(id),
    retry: false,
  });
}
