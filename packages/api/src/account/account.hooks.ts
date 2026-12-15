"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { accountClient as api } from "./account.client";
import { keys } from "./account.keys";
export function useSummary(id: string) {
  return useQuery({
    queryKey: keys.summary(id),
    queryFn: ({ signal }) => api.summary(signal),
  });
}
export function useUpdate(id: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: api.profile,
    onSuccess: () => cache.invalidateQueries({ queryKey: keys.summary(id) }),
  });
}
export function useTicket(id: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: api.submit,
    onSuccess: () => cache.invalidateQueries({ queryKey: keys.summary(id) }),
  });
}
export function usePhone() {
  return useMutation({ mutationFn: api.phone });
}
export function useConfirm() {
  return useMutation({ mutationFn: api.confirm });
}
export function useLogoutAll() {
  return useMutation({ mutationFn: api.logout });
}
export function useQueue() {
  return useQuery({
    queryKey: keys.queue,
    queryFn: ({ signal }) => api.queue(signal),
  });
}
export function useResolve() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: api.resolve,
    onSuccess: () => cache.invalidateQueries({ queryKey: keys.queue }),
  });
}
