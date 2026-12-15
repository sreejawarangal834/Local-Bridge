'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api-client';
import type {
  Conversation,
  ConversationMessage,
  WorkOffer,
  WorkAssignment,
} from './types';

// ─── Query keys ──────────────────────────────────────────────────────────────

export const msgKeys = {
  conversations: ['conversations'] as const,
  unreadCount: ['conversations', 'unread'] as const,
  conversation: (id: string) => ['conversations', id] as const,
  messages: (id: string, page: number) => ['conversations', id, 'messages', page] as const,
  workerOffers: ['worker', 'offers'] as const,
  workerOffer: (id: string) => ['worker', 'offers', id] as const,
  employerOffers: ['employer', 'offers'] as const,
  employerOffer: (id: string) => ['employer', 'offers', id] as const,
  workerAssignments: ['worker', 'assignments'] as const,
  workerAssignment: (id: string) => ['worker', 'assignments', id] as const,
  employerAssignments: ['employer', 'assignments'] as const,
  employerAssignment: (id: string) => ['employer', 'assignments', id] as const,
};

// ─── Conversations ────────────────────────────────────────────────────────────

export function useConversations() {
  return useQuery({
    queryKey: msgKeys.conversations,
    queryFn: () => api.get<Conversation[]>('/api/conversations'),
    staleTime: 15_000,
    retry: false,
  });
}

export function useConversationUnreadCount() {
  return useQuery({
    queryKey: msgKeys.unreadCount,
    queryFn: () => api.get<{ count: number }>('/api/conversations/unread-count'),
    staleTime: 10_000,
    retry: false,
  });
}

export function useConversation(id: string | null) {
  return useQuery({
    queryKey: msgKeys.conversation(id ?? ''),
    queryFn: () => api.get<Conversation>(`/api/conversations/${id}`),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useMessages(conversationId: string | null, page = 1) {
  return useQuery({
    queryKey: msgKeys.messages(conversationId ?? '', page),
    queryFn: () =>
      api.get<{ messages: ConversationMessage[]; pagination: { total: number; page: number; limit: number; totalPages: number } }>(
        `/api/conversations/${conversationId}/messages?page=${page}&limit=30`,
      ),
    enabled: Boolean(conversationId),
    staleTime: 5_000,
    retry: false,
  });
}

export function useGetOrCreateConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (applicationId: string) =>
      api.post<Conversation>(`/api/conversations/application/${applicationId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: msgKeys.conversations });
    },
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ conversationId, content }: { conversationId: string; content: string }) =>
      api.post<ConversationMessage>(`/api/conversations/${conversationId}/messages`, { content }),
    onSuccess: (_, { conversationId }) => {
      void queryClient.invalidateQueries({ queryKey: msgKeys.conversation(conversationId) });
      void queryClient.invalidateQueries({ queryKey: ['conversations', conversationId, 'messages'] });
      void queryClient.invalidateQueries({ queryKey: msgKeys.unreadCount });
    },
  });
}

export function useMarkConversationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (conversationId: string) =>
      api.patch<{ marked: boolean }>(`/api/conversations/${conversationId}/read`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: msgKeys.conversations });
      void queryClient.invalidateQueries({ queryKey: msgKeys.unreadCount });
    },
  });
}

// ─── Work Offers ──────────────────────────────────────────────────────────────

export function useWorkerOffers() {
  return useQuery({
    queryKey: msgKeys.workerOffers,
    queryFn: () => api.get<WorkOffer[]>('/api/worker/work-offers'),
    retry: false,
  });
}

export function useWorkerOffer(id: string | null) {
  return useQuery({
    queryKey: msgKeys.workerOffer(id ?? ''),
    queryFn: () => api.get<WorkOffer>(`/api/worker/work-offers/${id}`),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useRespondToOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, response, note }: { id: string; response: 'accepted' | 'declined'; note?: string }) =>
      api.patch<{ offer: WorkOffer; assignment: WorkAssignment | null }>(
        `/api/worker/work-offers/${id}/respond`,
        { response, note },
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: msgKeys.workerOffers });
      void queryClient.invalidateQueries({ queryKey: msgKeys.workerAssignments });
    },
  });
}

export function useEmployerOffers() {
  return useQuery({
    queryKey: msgKeys.employerOffers,
    queryFn: () => api.get<WorkOffer[]>('/api/employer/work-offers'),
    retry: false,
  });
}

export function useCreateOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Record<string, unknown>) =>
      api.post<WorkOffer>('/api/employer/work-offers', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: msgKeys.employerOffers });
    },
  });
}

export function useCancelOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.patch<WorkOffer>(`/api/employer/work-offers/${id}/cancel`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: msgKeys.employerOffers });
    },
  });
}

// ─── Work Assignments ─────────────────────────────────────────────────────────

export function useWorkerAssignments() {
  return useQuery({
    queryKey: msgKeys.workerAssignments,
    queryFn: () => api.get<WorkAssignment[]>('/api/worker/assignments'),
    retry: false,
  });
}

export function useStartAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.patch<WorkAssignment>(`/api/worker/assignments/${id}/start`),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: msgKeys.workerAssignments }),
  });
}

export function useWorkerCompleteAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.patch<WorkAssignment>(`/api/worker/assignments/${id}/complete`),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: msgKeys.workerAssignments }),
  });
}

export function useEmployerAssignments() {
  return useQuery({
    queryKey: msgKeys.employerAssignments,
    queryFn: () => api.get<WorkAssignment[]>('/api/employer/assignments'),
    retry: false,
  });
}

export function useEmployerCompleteAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      api.patch<WorkAssignment>(`/api/employer/assignments/${id}/complete`, { notes }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: msgKeys.employerAssignments }),
  });
}

export function useEmployerCancelAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      api.patch<WorkAssignment>(`/api/employer/assignments/${id}/cancel`, { notes }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: msgKeys.employerAssignments }),
  });
}
