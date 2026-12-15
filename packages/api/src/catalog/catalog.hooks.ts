"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { catalogClient as client } from "./catalog.client";
import { catalogKeys as keys } from "./catalog.keys";
export function useCatalog() {
  return useQuery({
    queryKey: keys.all,
    queryFn: ({ signal }) => client.list(signal),
  });
}
export function useHistory(id: string) {
  return useQuery({
    queryKey: keys.history(id),
    enabled: !!id,
    queryFn: ({ signal }) => client.history(id, signal),
  });
}
export function useSaveEntry() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: client.save,
    onSuccess: () => cache.invalidateQueries({ queryKey: keys.all }),
  });
}
