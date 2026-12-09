"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJsonFeature } from "@/lib/types";
import { tierColorHex } from "./RiskBadge";

interface RiskMapCanvasProps {
  features?: GeoJsonFeature[];
  heightClass?: string;
  initialCenter?: [number, number];
  initialZoom?: number;
  selectedCoordinates?: { lat: number; lon: number } | null;
  onSelectCoordinates?: (lat: number, lon: number) => void;
  onPropertyClick?: (propertyId: string) => void;
}

const OSM_RASTER_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>',
    },
  },
  layers: [
    {
      id: "osm-tiles",
      type: "raster",
      source: "osm",
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

export function RiskMapCanvas({
  features = [],
  heightClass = "h-[460px]",
  initialCenter = [90.4125, 23.8103],
  initialZoom = 2.2,
  selectedCoordinates = null,
  onSelectCoordinates,
  onPropertyClick,
}: RiskMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const pickMarkerRef = useRef<maplibregl.Marker | null>(null);
  const onSelectRef = useRef(onSelectCoordinates);
  const onPropClickRef = useRef(onPropertyClick);
  const initialCenterRef = useRef(initialCenter);
  const initialZoomRef = useRef(initialZoom);

  onSelectRef.current = onSelectCoordinates;
  onPropClickRef.current = onPropertyClick;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: process.env.NEXT_PUBLIC_MAP_STYLE_URL || OSM_RASTER_STYLE,
      center: initialCenterRef.current,
      zoom: initialZoomRef.current,
    });
    map.addControl(new maplibregl.NavigationControl(), "top-right");

    map.on("click", (event) => {
      if (onSelectRef.current) {
        onSelectRef.current(
          Number(event.lngLat.lat.toFixed(5)),
          Number(event.lngLat.lng.toFixed(5))
        );
      }
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  const centerLon = initialCenter[0];
  const centerLat = initialCenter[1];
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({ center: [centerLon, centerLat], zoom: initialZoom, essential: true });
  }, [centerLon, centerLat, initialZoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (features.length > 0) {
      const bounds = new maplibregl.LngLatBounds();

      features.forEach((feature) => {
        const [lon, lat] = feature.geometry.coordinates;
        const props = feature.properties;
        const color = tierColorHex(props.overall_tier);

        const el = document.createElement("button");
        el.type = "button";
        el.ariaLabel = props.name;
        el.style.width = "18px";
        el.style.height = "18px";
        el.style.borderRadius = "9999px";
        el.style.backgroundColor = color;
        el.style.border = "2.5px solid #ffffff";
        el.style.boxShadow = "0 2px 8px rgba(15, 23, 42, 0.35)";
        el.style.cursor = "pointer";

        const popupNode = document.createElement("div");
        popupNode.className = "p-1 text-xs text-[#16231E] space-y-1";

        const titleEl = document.createElement("div");
        titleEl.className = "font-semibold text-[#0B302A]";
        titleEl.textContent = props.name;
        popupNode.appendChild(titleEl);

        const metaEl = document.createElement("div");
        metaEl.className = "text-[#64736B]";
        metaEl.textContent = `${props.city || "Site"} · Risk: ${props.overall_tier.toUpperCase()}${
          props.overall_score !== null ? ` (${props.overall_score}/100)` : ""
        }`;
        popupNode.appendChild(metaEl);

        if (onPropClickRef.current) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className =
            "mt-1 inline-block rounded bg-[#0B302A] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#245D4D]";
          btn.textContent = "Inspect Property";
          btn.onclick = () => onPropClickRef.current?.(props.property_id);
          popupNode.appendChild(btn);
        }

        const popup = new maplibregl.Popup({ offset: 14 }).setDOMContent(popupNode);
        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([lon, lat])
          .setPopup(popup)
          .addTo(map);
        markersRef.current.push(marker);
        bounds.extend([lon, lat]);
      });

      if (features.length === 1) {
        map.flyTo({ center: features[0].geometry.coordinates, zoom: 11, essential: true });
      } else {
        map.fitBounds(bounds, { padding: 60, maxZoom: 11 });
      }
    }
  }, [features]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (pickMarkerRef.current) {
      pickMarkerRef.current.remove();
      pickMarkerRef.current = null;
    }

    if (selectedCoordinates) {
      const marker = new maplibregl.Marker({ color: "#245D4D" })
        .setLngLat([selectedCoordinates.lon, selectedCoordinates.lat])
        .addTo(map);
      pickMarkerRef.current = marker;
      map.flyTo({ center: [selectedCoordinates.lon, selectedCoordinates.lat], zoom: 11, essential: true });
    }
  }, [selectedCoordinates]);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-[#DFE7E0] bg-[#F2F6F1] ${heightClass}`}
    >
      <div ref={containerRef} className="h-full w-full" />
      {!process.env.NEXT_PUBLIC_MAP_STYLE_URL ? (
        <>
          <div className="absolute bottom-2 left-2 z-10 rounded bg-white/95 px-2 py-1 text-[10px] text-[#16231E] shadow-sm ring-1 ring-black/10">
            <Link
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              © OpenStreetMap contributors
            </Link>
          </div>
          <Link
            href="https://www.openstreetmap.org/fixthemap"
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-2 left-[155px] z-10 hidden rounded bg-white/95 px-2 py-1 text-[10px] text-[#64736B] shadow-sm ring-1 ring-black/10 sm:block"
          >
            Report a map issue
          </Link>
        </>
      ) : null}
      {onSelectCoordinates ? (
        <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-[#0B302A]/85 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
          Click anywhere on the map to set property coordinates
        </div>
      ) : null}
    </div>
  );
}
