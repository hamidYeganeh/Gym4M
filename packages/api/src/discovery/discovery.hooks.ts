"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { discoveryClient as api } from "./discovery.client";
import { keys } from "./discovery.keys";
import type { DiscoveryFilters, WindowFilter } from "./discovery.dto";
export function useDiscovery(filters: DiscoveryFilters = {}) {
  return useQuery({
    queryKey: keys.list(filters),
    queryFn: () => api.list(filters),
  });
}
export function useClub(id: string) {
  return useQuery({
    queryKey: keys.club(id),
    queryFn: () => api.club(id),
    enabled: !!id,
  });
}
export function useSlots(id: string, v: WindowFilter = {}) {
  return useQuery({
    queryKey: keys.slots(id, v),
    queryFn: () => api.slots(id, v),
    enabled: !!id,
  });
}
export function useReservations(user: string) {
  const cache = useQueryClient();
  const onSuccess = () =>
    Promise.all(
      [["community"], ["discovery"], ["clubs"], ["admin", "users"]].map(
        (queryKey) => cache.invalidateQueries({ queryKey }),
      ),
    );
  const bookings = useQuery({
    queryKey: keys.bookings(user),
    queryFn: api.bookings,
    enabled: !!user,
    refetchInterval: (query) =>
      query.state.data?.some((r) => r.payment === "pending" && !r.cancelled)
        ? 15000
        : 60000,
  });
  const reserve = useMutation({ mutationFn: api.reserve, onSuccess });
  const cancel = useMutation({ mutationFn: api.cancel, onSuccess });
  return { bookings, reserve, cancel };
}

export function useTrainer(id: string) {
  return useQuery({
    queryKey: ["discovery", "trainer", id],
    queryFn: () => api.coach(id),
    enabled: !!id,
    retry: false,
  });
}
