'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api-client';
import type { Review, ReviewsPage, ReputationStats, WorkAssignment } from './types';

export const reviewKeys = {
  received: (page: number) => ['reviews', 'received', page] as const,
  given: (page: number) => ['reviews', 'given', page] as const,
  eligible: ['reviews', 'eligible'] as const,
  stats: ['reviews', 'stats'] as const,
  userStats: (userId: string) => ['reviews', 'user', userId, 'stats'] as const,
  userReceived: (userId: string, page: number) => ['reviews', 'user', userId, 'received', page] as const,
};

export function useMyReceivedReviews(role: 'worker' | 'employer', page = 1) {
  return useQuery({
    queryKey: reviewKeys.received(page),
    queryFn: () => api.get<ReviewsPage>(`/api/${role}/reviews/received?page=${page}&limit=20`),
    retry: false,
  });
}

export function useMyGivenReviews(role: 'worker' | 'employer', page = 1) {
  return useQuery({
    queryKey: reviewKeys.given(page),
    queryFn: () => api.get<ReviewsPage>(`/api/${role}/reviews/given?page=${page}&limit=20`),
    retry: false,
  });
}

export function useEligibleAssignments(role: 'worker' | 'employer') {
  return useQuery({
    queryKey: reviewKeys.eligible,
    queryFn: () => api.get<WorkAssignment[]>(`/api/${role}/reviews/eligible`),
    retry: false,
  });
}

export function useMyReputationStats(role: 'worker' | 'employer') {
  return useQuery({
    queryKey: reviewKeys.stats,
    queryFn: () => api.get<ReputationStats>(`/api/${role}/reviews/stats`),
    retry: false,
    staleTime: 60_000,
  });
}

export function useUserReputationStats(userId: string | null) {
  return useQuery({
    queryKey: reviewKeys.userStats(userId ?? ''),
    queryFn: () => api.get<ReputationStats>(`/api/reviews/user/${userId}/stats`),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
}

export function useUserReceivedReviews(userId: string | null, page = 1) {
  return useQuery({
    queryKey: reviewKeys.userReceived(userId ?? '', page),
    queryFn: () => api.get<ReviewsPage>(`/api/reviews/user/${userId}/received?page=${page}&limit=10`),
    enabled: Boolean(userId),
  });
}

export function useSubmitReview(role: 'worker' | 'employer') {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { assignmentId: string; rating: number; reviewText?: string }) =>
      api.post<Review>(`/api/${role}/reviews`, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.eligible });
      void queryClient.invalidateQueries({ queryKey: ['reviews', 'received'] });
      void queryClient.invalidateQueries({ queryKey: ['reviews', 'given'] });
      void queryClient.invalidateQueries({ queryKey: reviewKeys.stats });
    },
  });
}

export function useRespondToReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reviewId, response }: { reviewId: string; response: string }) =>
      api.post(`/api/reviews/${reviewId}/response`, { response }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['reviews', 'received'] });
    },
  });
}

export function useReportReview() {
  return useMutation({
    mutationFn: ({ reviewId, reason, description }: { reviewId: string; reason: string; description?: string }) =>
      api.post(`/api/reviews/${reviewId}/report`, { reason, description }),
  });
}
