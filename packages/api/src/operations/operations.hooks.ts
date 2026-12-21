"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { keys } from "./operations.keys";
import { ops } from "./operations.client";
export function useOperations(search: string, enablePanel = true) {
  const cache = useQueryClient();
  const onSuccess = () => cache.invalidateQueries();
  const overview = useQuery({ queryKey: keys.overview, queryFn: ops.overview });
  const panel = useQuery({
    queryKey: keys.panel(search),
    enabled: enablePanel,
    queryFn: () => ops.panel(search),
  });
  const change = useMutation({ mutationFn: ops.change, onSuccess });
  const save = useMutation({ mutationFn: ops.save, onSuccess });
  return { overview, panel, change, save };
}

export function useGeography(days: number) {
  return useQuery({
    queryKey: ["geography", days],
    queryFn: () => ops.geography(days),
  });
}
export function useLogs(q: string, page: number) {
  return useQuery({
    queryKey: ["operations", "logs", q, page],
    queryFn: () => ops.logs(q, page),
  });
}
