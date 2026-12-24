"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { applications } from "./business-applications.client";
export function useApplication() {
  return useMutation({ mutationFn: applications.submit });
}
export function useApplications(user: string, page: number) {
  const cache = useQueryClient();
  const key = ["business-applications", user];
  const list = useQuery({
    queryKey: [...key, page],
    enabled: !!user,
    queryFn: ({ signal }) => applications.list(page, signal),
    refetchInterval: 30000,
  });
  const review = useMutation({
    mutationFn: applications.review,
    onSuccess: () => cache.invalidateQueries({ queryKey: key }),
  });
  return { list, review };
}
