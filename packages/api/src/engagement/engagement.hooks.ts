"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { engagement } from "./engagement.client";
import { panelKey, featuredKey } from "./engagement.keys";
import type { Panel, Command, Items } from "./engagement.dto";
export function useEngagement<K extends keyof Items>(
  panel: Panel,
  kind: K,
  club?: string,
) {
  const cache = useQueryClient();
  const view = useQuery({
    queryKey: panelKey(panel, kind, club),
    queryFn: () => engagement.read(panel, kind, club),
  });
  const save = useMutation({
    mutationFn: (v: Command) => engagement.save(panel, v),
    onSuccess: () => cache.invalidateQueries({ queryKey: ["engagement"] }),
  });
  return { view, save };
}
export function useFeatured() {
  const view = useQuery({
    queryKey: featuredKey,
    queryFn: engagement.featured,
    refetchInterval: 60000,
    retry: false,
  });
  const { mutate } = useMutation({
    mutationFn: ({ id, clicked }: { id: string; clicked: boolean }) =>
      engagement.track(id, clicked),
  });
  return { ad: view.data, track: mutate };
}

export function useLeads(id: string) {
  const queryKey = ["admin-leads", id];
  const cache = useQueryClient();
  const view = useQuery({ queryKey, queryFn: engagement.leads, enabled: !!id });
  const save = useMutation({
    mutationFn: engagement.writeLead,
    onSuccess: () => cache.invalidateQueries({ queryKey }),
  });
  return { view, save };
}
