"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { geoMercator } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import {
  ChoroplethChart,
  ChoroplethFeatureComponent,
  ChoroplethTooltip,
  useChoropleth,
} from "@/components/charts/choropleth";
import { fa } from "./sample";
import boundaries from "./iran-provinces.json";

// Natural Earth 1:10m admin-1 boundaries, public domain.
const provinces = boundaries as FeatureCollection<Geometry, { name: string }>;
function ProvinceSelection({ hover }: { hover: (name: string) => void }) {
  const { hoveredFeatureIndex, features } = useChoropleth();
  const name =
    hoveredFeatureIndex === null
      ? ""
      : (features[hoveredFeatureIndex]?.properties.name ?? "");
  const previous = useRef("");
  useEffect(() => {
    if (previous.current !== name) {
      previous.current = name;
      hover(name);
    }
  }, [name, hover]);
  return <span hidden data-province={name} />;
}
export default function ProvinceChart({
  count,
  selected,
  choose,
  hover,
  metric,
}: {
  count: (name: string) => number;
  selected: string;
  choose: (name: string) => void;
  hover: (name: string) => void;
  metric: string;
}) {
  const element = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    const node = element.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const projection = geoMercator().fitExtent(
    [
      [6, 6],
      [Math.max(7, width - 6), Math.max(7, width * 0.92 - 6)],
    ],
    provinces,
  );
  const maximum = Math.max(
    1,
    ...provinces.features.map((feature) =>
      count(String(feature.properties?.name)),
    ),
  );
  return (
    <div
      ref={element}
      dir="ltr"
      role="group"
      aria-label="نقشه استان‌های ایران"
      onClick={(event) => {
        if (
          !(event.target instanceof SVGElement) ||
          !event.target.closest(".choropleth-features")
        )
          return;
        const name =
          element.current?.querySelector<HTMLElement>("[data-province]")
            ?.dataset.province;
        if (name) choose(name);
      }}
    >
      {width > 0 && (
        <ChoroplethChart
          data={provinces}
          aspectRatio="1 / 0.92"
          center={projection.center()}
          scale={projection.scale()}
          translate={projection.translate()}
          margin={{ left: 0, right: 0, top: 0, bottom: 0 }}
          animationDuration={reduced ? 0 : 600}
        >
          <ChoroplethFeatureComponent
            stroke="var(--chart-label)"
            strokeWidth={0.7}
            fadedOpacity={0.6}
            getFeatureColor={(feature) => {
              const name = feature.properties.name ?? "";
              const value = count(name);
              return name === selected
                ? "var(--chart-1)"
                : value
                  ? "var(--chart-scale-0" +
                    Math.max(2, Math.ceil((value / maximum) * 5)) +
                    ")"
                  : "var(--chart-scale-01)";
            }}
          />
          <ChoroplethTooltip
            getFeatureValue={(feature) => count(feature.properties.name ?? "")}
            formatValue={fa}
            valueLabel={metric}
          />
          <ProvinceSelection hover={hover} />
        </ChoroplethChart>
      )}
    </div>
  );
}
