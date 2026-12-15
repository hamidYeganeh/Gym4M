"use client";
import { useState, useEffect, useRef } from "react";
import type { PublicClub } from "@repo/api/discovery/discovery.dto";
import { href } from "./utils";
import { Press } from "@/components/press";
import "maplibre-gl/dist/maplibre-gl.css";
export function ExploreMap({ clubs }: { clubs: PublicClub[] }) {
  const [open, toggle] = useState(false),
    [failed, fail] = useState(false);
  const target = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    let disposed = false,
      clear = () => {};
    import("maplibre-gl")
      .then((lib) => {
        if (disposed || !target.current) return;
        const map = new lib.Map({
          container: target.current,
          center: [51.4, 35.7],
          zoom: 10,
          style: {
            version: 8,
            sources: {
              osm: {
                type: "raster",
                tiles: [
                  process.env.NEXT_PUBLIC_MAP_TILES ||
                    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
                ],
                tileSize: 256,
                attribution:
                  '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
              },
            },
            layers: [{ id: "tiles", type: "raster", source: "osm" }],
          },
        });
        clear = () => map.remove();
        map.on("error", () => {
          if (!disposed) fail(true);
        });
        const bounds = new lib.LngLatBounds();
        for (const c of clubs) {
          const { lat, lng, name } = c.profile;
          if (lat == null || lng == null) continue;
          bounds.extend([lng, lat]);
          const link = document.createElement("a");
          link.href = href(c);
          link.textContent = name;
          link.style.color = "#143f30";
          new lib.Marker({ color: "#12a854" })
            .setLngLat([lng, lat])
            .setPopup(new lib.Popup().setDOMContent(link))
            .addTo(map);
        }
        if (!bounds.isEmpty())
          map.fitBounds(bounds, { padding: 50, maxZoom: 14, duration: 0 });
      })
      .catch(() => {
        if (!disposed) fail(true);
      });
    return () => {
      disposed = true;
      clear();
    };
  }, [clubs, open]);
  if (!clubs.some((c) => c.profile.lat != null && c.profile.lng != null))
    return null;
  return (
    <>
      <Press
        aria-pressed={open}
        onClick={() => {
          fail(false);
          toggle(!open);
        }}
      >
        {open ? "بستن نقشه" : "نقشه نتایج این صفحه"}
      </Press>
      {open && (
        <div className="map-wrap">
          {failed && (
            <span>نقشه کامل بارگذاری نشد. فهرست باشگاه‌ها در ادامه است.</span>
          )}
          <div dir="ltr" ref={target} style={{ height: 320 }} />
        </div>
      )}
    </>
  );
}
