import { request, ApiError } from "../http";
import type { Portal } from "../resources/resources.dto";
import type { Media, MediaAction } from "./media.dto";
import { mediaUrl } from "./media.endpoints";
export const mediaClient = {
  list: (p: Portal, trash: boolean, signal: AbortSignal) =>
    request<Media[]>(mediaUrl(p) + "?trash=" + trash, { signal }),
  async upload(p: Portal, files: File[]) {
    const body = new FormData();
    files.forEach((file) => body.append("file", file));
    const r = await fetch(mediaUrl(p, "upload-multiple"), {
      method: "POST",
      headers: { "X-Gym4Me-Auth": "1" },
      body,
      redirect: "error",
    });
    if (!r.ok) throw new ApiError(r.status);
    return (await r.json()) as Media[];
  },
  change: (p: Portal, { id, action, description }: MediaAction) =>
    request(
      mediaUrl(p, id, ["edit", "delete"].includes(action) ? "" : action),
      {
        method:
          action === "edit"
            ? "PATCH"
            : action === "restore"
              ? "POST"
              : "DELETE",
        body: action === "edit" ? { description } : undefined,
      },
    ),
};
