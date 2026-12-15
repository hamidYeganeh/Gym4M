"use client";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { communityKeys as keys } from "./community.keys";
import type { Action, Portal } from "./community.dto";
import { communityClient as api } from "./community.client";
export function useArticle(id: string) {
  return useQuery({
    queryKey: keys.article(id),
    queryFn: () => api.article(id),
    retry: false,
  });
}
export function useCommunity(p: Portal, user: string, club?: string) {
  const cache = useQueryClient();
  const view = useQuery({
    queryKey: keys.view(p, user, club),
    queryFn: () => api.view(p, club),
    enabled: p === "discovery" || !!user,
    retry: false,
  });
  const submit = useMutation({
    mutationFn: (body: Action) => api.submit(p, body),
    onSuccess: () =>
      Promise.all(
        [
          keys.all,
          ["discovery"],
          ["clubs"],
          ["notifications"],
          ["payments"],
        ].map((queryKey) => cache.invalidateQueries({ queryKey })),
      ),
  });
  return { view, submit };
}
