import { discoveryEndpoints } from "@repo/api/discovery/discovery.endpoints";
import type { PublicClub } from "@repo/api/discovery/discovery.dto";
export const list = "/discovery/clubs";
export const href = (club: PublicClub) => list + "/" + club.id;
export const locationText = ({ profile: p }: PublicClub) =>
  [p.city, p.district, p.neighborhood].filter(Boolean).join("، ");
export const number = (n: number) => n.toLocaleString("fa-IR");
export const price = (n?: number | null) =>
  n == null ? "بدون سانس آزاد" : n === 0 ? "رایگان" : number(n) + " تومان";
const tehran = { timeZone: "Asia/Tehran" };
export const day = (s: string) =>
  new Date(s).toLocaleDateString("fa-IR", {
    ...tehran,
    weekday: "short",
    day: "numeric",
    month: "short",
  });
export const time = (s: string) =>
  new Date(s).toLocaleTimeString("fa-IR", {
    ...tehran,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
export const photos = [
  "/1534438327276-14e5300c3a48.jpg",
  "/1571902943202-507ec2618e8f.jpg",
  "/1540497077202-7c8a3999166f.jpg",
];
export function image(c: PublicClub, i = 0) {
  const id = c.profile.cover || c.profile.gallery[0];
  return id ? discoveryEndpoints.image(c.id, id) : photos[i % photos.length];
}
