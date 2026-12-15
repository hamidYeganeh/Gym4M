"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "../auth/auth.hooks";
import { usePermissions } from "../users/users.hooks";
import { api } from "./businesses.client";
import { keys } from "./businesses.keys";
import type { Portal, Change } from "./businesses.dto";
export function useClubs(p: Portal, id = "", options = false) {
  const user = useSession(p).data?.user.id ?? "";
  const cache = useQueryClient();
  const list = useQuery({
    queryKey: keys.list(p, user),
    queryFn: () => api.list(p),
    refetchInterval: 30000,
    enabled: !!user && !id && !options,
  });
  const detail = useQuery({
    queryKey: keys.detail(p, user, id),
    queryFn: () => api.detail(p, id),
    refetchInterval: 15000,
    enabled: !!user && !!id,
  });
  const resources = useQuery({
    queryKey: keys.options(p, user),
    queryFn: () => api.options(p),
    enabled: !!user && options,
  });
  const change = useMutation({
    mutationFn: (v: Change) => api.change(p, v),
    onSuccess: () =>
      Promise.all(
        [["clubs"], ["payments"], ["discovery"], ["admin", "users"]].map(
          (queryKey) => cache.invalidateQueries({ queryKey }),
        ),
      ),
  });
  const can = usePermissions(p);
  return {
    list,
    detail,
    resources,
    change,
    writable:
      p === "business" ? detail.data?.canManage !== false : can("businesses"),
  };
}
export function useReport(p: Portal) {
  const id = useSession(p).data?.user.id ?? "";
  return useQuery({
    queryKey: keys.report(p, id),
    queryFn: () => api.report(p),
    enabled: !!id,
  });
}

export function useDocuments(p: Portal) {
  return useMutation({
    mutationFn: (files: File[]) => api.documents(p, files),
  });
}

export function usePlan(p: Portal, id: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (body: import("./businesses.dto").Plan) =>
      api.plan(p, id, body),
    onSuccess: async (result) => {
      if (result.published)
        await Promise.all(
          [["clubs"], ["discovery"]].map((queryKey) =>
            cache.invalidateQueries({ queryKey }),
          ),
        );
    },
  });
}
