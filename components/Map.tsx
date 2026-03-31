"use client";

import { useEffect, useMemo, useRef } from "react";
import L, { DivIcon } from "leaflet";
import { Report, ReportUrgency } from "@/src/types";

type MapProps = {
  reports: Report[];
  selectedReportId: string | null;
  visibleUrgencies: ReportUrgency[];
  onMarkerClick: (report: Report) => void;
};

const DEFAULT_CENTER: [number, number] = [-7.7, 109.02];

const TILE_SOURCES = [
  {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
  {
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  {
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution:
      'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
  },
] as const;

const extractLatLng = (location: string, index: number): [number, number] => {
  const coordinateMatch = location.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
  if (coordinateMatch) {
    const lat = Number(coordinateMatch[1]);
    const lng = Number(coordinateMatch[2]);
    if (!Number.isNaN(lat) && !Number.isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return [lat, lng];
    }
  }

  const spread = (index % 7) * 0.015;
  return [DEFAULT_CENTER[0] + spread, DEFAULT_CENTER[1] + spread * 0.7];
};

const iconForReport = (report: Report, selected: boolean): DivIcon => {
  const colorClass =
    report.urgency === "Kritis"
      ? "map-marker-critical"
      : report.urgency === "Sedang"
        ? "map-marker-medium"
        : report.urgency === "Rendah"
          ? "map-marker-low"
          : "map-marker-analyzing";
  const sizeClass = selected ? "h-7 w-7" : "h-5 w-5";

  return L.divIcon({
    className: "map-marker-wrapper",
    html: `<span class="${colorClass} ${sizeClass}"></span>`,
    iconSize: selected ? [28, 28] : [20, 20],
    iconAnchor: selected ? [14, 14] : [10, 10],
  });
};

export default function Map({ reports, selectedReportId, visibleUrgencies, onMarkerClick }: MapProps) {
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const tileSourceIndexRef = useRef(0);

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) {
      return;
    }

    const map = L.map(mapElementRef.current, {
      zoomControl: true,
    }).setView(DEFAULT_CENTER, 11);

    const mountTileLayer = (sourceIndex: number) => {
      const source = TILE_SOURCES[sourceIndex];
      const layer = L.tileLayer(source.url, {
        attribution: source.attribution,
        maxZoom: 20,
      });

      layer.on("tileerror", () => {
        if (tileSourceIndexRef.current >= TILE_SOURCES.length - 1) {
          return;
        }

        tileSourceIndexRef.current += 1;
        if (tileLayerRef.current) {
          map.removeLayer(tileLayerRef.current);
        }

        tileLayerRef.current = mountTileLayer(tileSourceIndexRef.current);
        tileLayerRef.current.addTo(map);
      });

      return layer;
    };

    tileLayerRef.current = mountTileLayer(tileSourceIndexRef.current);
    tileLayerRef.current.addTo(map);

    mapRef.current = map;
    markersLayerRef.current = L.layerGroup().addTo(map);

    // Ensure tiles render correctly when container size changes after mount.
    const invalidateMap = () => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    };

    requestAnimationFrame(invalidateMap);
    setTimeout(invalidateMap, 120);

    if (typeof ResizeObserver !== "undefined" && mapElementRef.current) {
      resizeObserverRef.current = new ResizeObserver(() => {
        invalidateMap();
      });
      resizeObserverRef.current.observe(mapElementRef.current);
    }

    return () => {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
        resizeObserverRef.current = null;
      }

      if (markersLayerRef.current) {
        markersLayerRef.current.clearLayers();
        markersLayerRef.current.remove();
        markersLayerRef.current = null;
      }

      if (tileLayerRef.current && mapRef.current) {
        mapRef.current.removeLayer(tileLayerRef.current);
        tileLayerRef.current = null;
      }

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const reportsWithCoords = useMemo(
    () => reports.map((report, index) => ({ report, latLng: extractLatLng(report.location, index) })),
    [reports],
  );

  const visibilitySet = useMemo(() => new Set(visibleUrgencies), [visibleUrgencies]);

  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) {
      return;
    }

    markersLayer.clearLayers();

    for (const { report, latLng } of reportsWithCoords) {
      if (!visibilitySet.has(report.urgency)) {
        continue;
      }

      const isSelected = selectedReportId === report.id;
      const marker = L.marker(latLng, {
        icon: iconForReport(report, isSelected),
      });

      marker.bindPopup(
        `<div class="space-y-1"><p class="text-xs font-bold">${report.id}</p><p class="text-xs">${report.location}</p><p class="text-sm">${report.text}</p></div>`,
      );
      marker.on("click", () => onMarkerClick(report));

      marker.addTo(markersLayer);
    }

    map.invalidateSize();
  }, [reportsWithCoords, selectedReportId, visibilitySet, onMarkerClick]);

  return (
    <div className="h-full w-full rounded-xl overflow-hidden">
      <div ref={mapElementRef} className="h-full w-full" />
    </div>
  );
}