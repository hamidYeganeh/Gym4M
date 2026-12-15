"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mediaClient as api } from "./media.client";
import { mediaKeys } from "./media.keys";
import type { Portal } from "../resources/resources.dto";
import type { MediaAction } from "./media.dto";
export function useMedia(p: Portal, user: string, trash = false) {
  const cache = useQueryClient();
  const onSuccess = () => cache.invalidateQueries({ queryKey: ["media", p] });
  const list = useQuery({
    queryKey: mediaKeys.list(p, user, trash),
    enabled: !!user,
    queryFn: ({ signal }) => api.list(p, trash, signal),
  });
  const upload = useMutation({
    mutationFn: (files: File[]) => api.upload(p, files),
    onSuccess,
  });
  const change = useMutation({
    mutationFn: (v: MediaAction) => api.change(p, v),
    onSuccess,
  });
  return { list, upload, change };
}
