"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Club } from "@repo/api/businesses/businesses.dto";
import "maplibre-gl/dist/maplibre-gl.css";
export default function ClubMap({
  clubs,
  base,
  point,
  pick,
}: {
  clubs?: Club[];
  base?: string;
  point?: [number, number];
  pick?: (lng: number, lat: number) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, fail] = useState(false);
  const data = JSON.stringify(
    clubs
      ?.filter((c) => c.profile.lat !== null && c.profile.lng !== null)
      .map(({ id, coaches, profile: p }) => ({
        type: "Feature",
        properties: { name: [p.name, ...(coaches ?? [])].join(" • "), id },
        geometry: { type: "Point", coordinates: [p.lng, p.lat] },
      })) ?? [],
  );
  const lng = point?.[0],
    lat = point?.[1];
  const onPick = useRef(pick);
  useEffect(() => {
    onPick.current = pick;
  }, [pick]);
  const editable = !!pick;
  useEffect(() => {
    let disposed = false;
    let cleanup: () => void;
    import("maplibre-gl")
      .then((lib) => {
        if (disposed || !container.current) return;
        const map = new lib.Map({
          container: container.current,
          center: [lng ?? 53, lat ?? 32],
          zoom: lng === undefined ? 4.5 : 13,
          style: {
            version: 8,
            sources: {
              tiles: {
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
            layers: [{ id: "base", type: "raster", source: "tiles" }],
          },
        });
        cleanup = () => map.remove();
        map.addControl(new lib.NavigationControl());
        if (editable) {
          const pin = new lib.Marker({ draggable: true, color: "#078347" });
          if (lng !== undefined && lat !== undefined)
            pin.setLngLat([lng, lat]).addTo(map);
          pin.on("dragend", () => {
            const pos = pin.getLngLat();
            onPick.current?.(pos.lng, pos.lat);
          });
          map.on("click", (e) => {
            pin.setLngLat(e.lngLat).addTo(map);
            onPick.current?.(e.lngLat.lng, e.lngLat.lat);
          });
          return;
        }
        map.on("load", () => {
          const features = JSON.parse(data);
          if (features.length) {
            const bounds = new lib.LngLatBounds();
            for (const f of features) bounds.extend(f.geometry.coordinates);
            map.fitBounds(bounds, { padding: 55, maxZoom: 13, duration: 0 });
          }
          map.addSource("clubs", {
            type: "geojson",
            data: { type: "FeatureCollection", features },
            cluster: true,
            clusterRadius: 48,
          });
          map.addLayer({
            id: "pins",
            type: "circle",
            source: "clubs",
            paint: {
              "circle-color": [
                "case",
                ["has", "point_count"],
                "#2463ed",
                "#078347",
              ],
              "circle-radius": ["case", ["has", "point_count"], 18, 10],
              "circle-stroke-color": "white",
              "circle-stroke-width": 3,
            },
          });
          map.on("click", "pins", async (e) => {
            const f = e.features?.[0];
            if (!f || f.geometry.type !== "Point") return;
            const center = f.geometry.coordinates as [number, number];
            if (f.properties.cluster) {
              const zoom = await map
                .getSource<import("maplibre-gl").GeoJSONSource>("clubs")!
                .getClusterExpansionZoom(f.properties.cluster_id);
              map.easeTo({ center, zoom });
              return;
            }
            const link = document.createElement("a");
            link.href = base + "/" + f.properties.id;
            link.textContent = f.properties.name;
            link.style.color = "#1758bc";
            new lib.Popup().setLngLat(center).setDOMContent(link).addTo(map);
          });
        });
      })
      .catch(() => {
        if (!disposed) fail(true);
      });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [data, base, editable, lng, lat]);
  return (
    <>
      {failed && <p role="alert">نمایش نقشه ممکن نیست.</p>}
      {clubs && clubs.length > 1 && (
        <p className="mb-3">
          مربیان بر اساس محل فعالیت باشگاه نمایش داده می‌شوند.
        </p>
      )}
      <div
        className={
          !!clubs?.length && !!base
            ? "venue-map grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]"
            : ""
        }
      >
        <div
          dir="ltr"
          className="h-96 rounded-2xl overflow-hidden"
          ref={container}
        />{" "}
        {!!clubs?.length && !!base && (
          <aside className="max-h-96 overflow-auto space-y-3">
            {clubs.map((c) => (
              <Link
                key={c.id}
                href={base + "/" + c.id}
                className="block rounded-xl border p-3"
              >
                <strong>{c.profile.name}</strong>
                <p>
                  {[c.profile.city, c.profile.district, c.profile.neighborhood]
                    .filter(Boolean)
                    .join("، ")}
                </p>
                <small>{c.coaches?.join("، ")}</small>
              </Link>
            ))}
          </aside>
        )}
      </div>
    </>
  );
}
