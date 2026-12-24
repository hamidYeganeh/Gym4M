"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
export function useHistory(p: Portal, user: string, k: string, id: string) {
  return useQuery({
    queryKey: ["resources", p, user, k, "history", id],
    enabled: !!id && !!user,
    queryFn: () => api.history(p, k, id),
  });
}
export function useSeed(p: Portal, k: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (all?: boolean) => api.seed(p, all ? "" : k),
    onSuccess: () => cache.invalidateQueries({ queryKey: ["resources", p] }),
  });
}
import { resourcesClient as api } from "./resources.client";
import { resourceKeys } from "./resources.keys";
import type { Mutation, Portal, Filters } from "./resources.dto";
export function useResources(p: Portal, user: string, k: string, f: Filters) {
  return useQuery({
    queryKey: resourceKeys.list(p, user, k, f),
    enabled: !!user && !!k,
    queryFn: ({ signal }) => api.list(p, k, f, signal),
  });
}
export function useParentOptions(p: Portal, user: string, k: string) {
  return useQuery({
    queryKey: ["resources", p, user, k, "options"],
    enabled: !!user && !!k,
    queryFn: async ({ signal }) => {
      const data = [];
      for (let page = 1; ; page++) {
        const result = await api.list(
          p,
          k,
          { page, pageSize: 200, trash: false, search: "", isActive: true },
          signal,
        );
        data.push(...result.data);
        if (!result.data.length || data.length >= result.meta.total)
          return data;
      }
    },
  });
}
export function useWrite(p: Portal, k: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (v: Mutation & { ids?: string[] }) =>
      v.ids ? api.bulk(p, k, v.ids, v.action) : api.write(p, k, v),
    onSuccess: () => cache.invalidateQueries({ queryKey: ["resources", p] }),
  });
}

export function useResourceDetails(
  p: Portal,
  user: string,
  k: string,
  id: string,
) {
  return useQuery({
    queryKey: ["resources", p, user, k, "detail", id],
    enabled: !!user,
    queryFn: () => api.detail(p, k, id),
  });
}
