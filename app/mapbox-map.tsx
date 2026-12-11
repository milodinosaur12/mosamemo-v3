"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as MapboxMapInstance, Marker as MapboxMarker } from "mapbox-gl";
import type { Coordinate, Tree } from "./tree-data";

type RouteGeometry = {
  type: "LineString";
  coordinates: Coordinate[];
};

type DirectionsResponse = {
  routes?: Array<{ geometry?: unknown }>;
};

type MapboxMapProps = {
  location: Coordinate | null;
  trees: Tree[];
  selectedTreeId: string;
  visitedTreeIds: readonly string[];
  queryKey: string;
  onTreeSelect: (treeId: string) => void;
  onInventoryChange: (features: readonly unknown[]) => void;
};

const styleUrl = "mapbox://styles/hudinh/cmuxvgm50000t01rebrfa5m08";
const treeSources = [
  {
    id: "all-trees",
    url: "mapbox://hudinh.fg2zmjud1ls6",
    layers: ["2f9faca31ed0f0274494", "c27509e74ddb6b78287e"],
  },
  {
    id: "hanoi-trees",
    url: "mapbox://hudinh.l14w8544yny3",
    layers: ["e114824c541be72835e1"],
  },
  {
    id: "philly-trees",
    url: "mapbox://hudinh.2spbcgvtzj20",
    layers: ["wivnoydtgrmf6d44iz7t"],
  },
] as const;

function addTreeLayer(
  map: MapboxMapInstance,
  sourceId: string,
  sourceLayer: string,
) {
  const layerId = `tree-points-${sourceId}-${sourceLayer}`;
  if (map.getLayer(layerId)) return;

  map.addLayer(
    {
      id: layerId,
      type: "circle",
      source: sourceId,
      "source-layer": sourceLayer,
      minzoom: 12,
      paint: {
        "circle-color": "#1b25f2",
        "circle-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          12,
          0.05,
          14,
          0.1,
          16,
          0.4,
        ],
        "circle-radius": [
          "interpolate",
          ["linear"],
          ["zoom"],
          12,
          1,
          14,
          4,
          16,
          7,
        ],
      },
    },
    map.getLayer("road-label") ? "road-label" : undefined,
  );
}

function isRouteGeometry(value: unknown): value is RouteGeometry {
  if (typeof value !== "object" || value === null || !("type" in value) || !("coordinates" in value)) {
    return false;
  }

  const geometry = value as { type: unknown; coordinates: unknown };
  return (
    geometry.type === "LineString" &&
    Array.isArray(geometry.coordinates) &&
    geometry.coordinates.length >= 2 &&
    geometry.coordinates.every(
      (coordinate) =>
        Array.isArray(coordinate) &&
        coordinate.length >= 2 &&
        typeof coordinate[0] === "number" &&
        typeof coordinate[1] === "number",
    )
  );
}

export default function MapboxMap({
  location,
  trees,
  selectedTreeId,
  visitedTreeIds,
  queryKey,
  onTreeSelect,
  onInventoryChange,
}: MapboxMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapboxMapInstance | null>(null);
  const mapboxRef = useRef<typeof import("mapbox-gl") | null>(null);
  const markersRef = useRef<MapboxMarker[]>([]);
  const mapErrorReportedRef = useRef(false);
  const onTreeSelectRef = useRef(onTreeSelect);
  const onInventoryChangeRef = useRef(onInventoryChange);
  const initialLocationRef = useRef<Coordinate>(location ?? [0, 0]);
  const locationRef = useRef<Coordinate | null>(location);
  const inventorySignatureRef = useRef<string | null>(null);
  const needsInventoryRefreshRef = useRef(true);
  const refreshInventoryRef = useRef<(() => void) | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState("");
  const [routeError, setRouteError] = useState("");

  useEffect(() => {
    onTreeSelectRef.current = onTreeSelect;
  }, [onTreeSelect]);

  useEffect(() => {
    onInventoryChangeRef.current = onInventoryChange;
  }, [onInventoryChange]);

  useEffect(() => {
    locationRef.current = location;
    inventorySignatureRef.current = null;
    needsInventoryRefreshRef.current = true;
  }, [location]);

  useEffect(() => {
    inventorySignatureRef.current = null;
    needsInventoryRefreshRef.current = true;
    const map = mapRef.current;
    const refreshInventory = refreshInventoryRef.current;
    if (!map || !refreshInventory) return;

    if (map.isMoving() || map.isZooming()) {
      map.once("idle", refreshInventory);
    } else {
      refreshInventory();
    }
  }, [queryKey]);

  useEffect(() => {
    let cancelled = false;

    async function initializeMap() {
      const accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
      if (!accessToken) {
        setMapError(
          "Mapbox is not configured. Set NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN and reload.",
        );
        return;
      }

      try {
        const mapbox = await import("mapbox-gl");
        if (cancelled || !containerRef.current) return;

        mapbox.default.accessToken = accessToken;
        mapboxRef.current = mapbox;

        const map = new mapbox.default.Map({
          container: containerRef.current,
          style: styleUrl,
          center: initialLocationRef.current,
          zoom: 13,
          projection: "globe",
        });
        mapRef.current = map;
        map.addControl(new mapbox.default.NavigationControl({ showCompass: false }));

        map.once("load", () => {
          if (cancelled) return;

          try {
            treeSources.forEach(({ id, url, layers }) => {
              map.addSource(id, { type: "vector", url });
              layers.forEach((sourceLayer) =>
                addTreeLayer(map, id, sourceLayer),
              );
            });
            map.addSource("walk-route", {
              type: "geojson",
              data: { type: "FeatureCollection", features: [] },
            });
            map.addLayer({
              id: "walk-route-line",
              type: "line",
              source: "walk-route",
              paint: {
                "line-color": "#f23d3d",
                "line-width": [
                  "interpolate",
                  ["linear"],
                  ["zoom"],
                  12,
                  3,
                  14,
                  7,
                  16,
                  9,
                ],
              },
            });

            const refreshInventory = () => {
              if (
                !needsInventoryRefreshRef.current ||
                !treeSources.every(({ id }) => map.isSourceLoaded(id)) ||
                !locationRef.current
              ) {
                return;
              }

              try {
                const features = treeSources
                  .flatMap(({ id, layers }) =>
                    layers.flatMap((sourceLayer) =>
                      map.querySourceFeatures(id, { sourceLayer }),
                    ),
                  )
                  .map((feature) => feature.toJSON());
                const signature = features
                  .map((feature) => JSON.stringify(feature))
                  .join("|");

                if (signature === inventorySignatureRef.current) {
                  needsInventoryRefreshRef.current = false;
                  return;
                }

                inventorySignatureRef.current = signature;
                needsInventoryRefreshRef.current = false;
                onInventoryChangeRef.current(features);
              } catch (error) {
                console.error("Could not query the Mapbox tree inventory.", error);
                inventorySignatureRef.current = null;
                needsInventoryRefreshRef.current = false;
                setMapError(
                  `Could not load the tree inventory: ${error instanceof Error ? error.message : "unknown error"}`,
                );
              }
            };

            refreshInventoryRef.current = refreshInventory;
            map.on("idle", refreshInventory);
            setMapReady(true);
          } catch (error) {
            console.error("Could not add tree or route layers to the Mapbox map.", error);
            setMapError(
              `Could not load the tree map layers: ${error instanceof Error ? error.message : "unknown error"}`,
            );
          }
        });

        map.on("error", (event) => {
          const detail =
            event.error?.message?.trim() ||
            "Mapbox could not load map data. Check the token's allowed URLs and API permissions.";
          setMapError((current) => current || detail);
          if (!mapErrorReportedRef.current) {
            console.error("Mapbox map error.", event.error);
            mapErrorReportedRef.current = true;
          }
        });
      } catch (error) {
        if (cancelled) return;
        console.error("Could not initialize Mapbox GL JS.", error);
        setMapError(
          `Could not initialize the Mapbox map: ${error instanceof Error ? error.message : "unknown error"}`,
        );
      }
    }

    void initializeMap();

    return () => {
      cancelled = true;
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
      mapboxRef.current = null;
      refreshInventoryRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const mapbox = mapboxRef.current;
    if (!map || !mapbox || !mapReady) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    if (location) {
      const locationElement = document.createElement("span");
      locationElement.className = "mapbox-user-dot";
      locationElement.setAttribute("role", "img");
      locationElement.setAttribute("aria-label", "Your location");
      markersRef.current.push(
        new mapbox.default.Marker({ element: locationElement })
          .setLngLat(location)
          .addTo(map),
      );
    }

    trees.forEach((tree) => {
      const element = document.createElement("button");
      element.className = `mapbox-tree-pin ${
        visitedTreeIds.includes(tree.id)
          ? "visited"
          : selectedTreeId === tree.id
            ? "selected"
            : ""
      }`;
      element.type = "button";
      const icon = document.createElement("img");
      icon.src = encodeURI(`/images/tree-icons/${tree.scientificName}.svg`);
      icon.alt = "";
      element.appendChild(icon);
      element.setAttribute("aria-label", `${tree.commonName} at ${tree.coordinate.join(", ")}`);
      element.addEventListener("click", () => onTreeSelectRef.current(tree.id));

      markersRef.current.push(
        new mapbox.default.Marker({ element }).setLngLat(tree.coordinate).addTo(map),
      );
    });
  }, [location, mapReady, selectedTreeId, trees, visitedTreeIds]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !location) return;

    const changedLocation =
      map.getCenter().lng !== location[0] || map.getCenter().lat !== location[1];
    if (changedLocation) {
      map.flyTo({ center: location });
    } else {
      refreshInventoryRef.current?.();
    }
  }, [location, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    const mapbox = mapboxRef.current;
    if (!map || !mapbox || !mapReady || !location || trees.length === 0) return;

    const bounds = new mapbox.default.LngLatBounds(location, location);
    trees.forEach((tree) => bounds.extend(tree.coordinate));
    map.fitBounds(bounds, { padding: 80, maxZoom: 16 });
  }, [location, mapReady, trees]);

  useEffect(() => {
    const map = mapRef.current;
    const accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!map || !mapReady || !location) return;

    const selectedTree = trees.find((tree) => tree.id === selectedTreeId);
    const source = map.getSource("walk-route");
    if (!selectedTree || !accessToken) {
      if (source?.type === "geojson") {
        source.setData({ type: "FeatureCollection", features: [] });
      }
      return;
    }

    const controller = new AbortController();
    const routeMap = map;
    const coordinates = [location, selectedTree.coordinate]
      .map(([longitude, latitude]) => `${longitude},${latitude}`)
      .join(";");
    const url = `https://api.mapbox.com/directions/v5/mapbox/walking/${coordinates}?geometries=geojson&overview=full&access_token=${encodeURIComponent(accessToken)}`;

    async function loadWalkingRoute() {
      setRouteError("");

      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Directions request failed (${response.status}).`);
        }

        const data = (await response.json()) as DirectionsResponse;
        const geometry = data.routes?.[0]?.geometry;
        if (!isRouteGeometry(geometry)) {
          throw new Error("Mapbox did not return a valid walking route.");
        }

        const routeSource = routeMap.getSource("walk-route");
        if (routeSource && "setData" in routeSource) {
          routeSource.setData({
            type: "Feature",
            properties: {},
            geometry,
          });
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Could not load the Mapbox walking route.", error);
        setRouteError(
          `Could not load walking directions: ${error instanceof Error ? error.message : "unknown error"}`,
        );
      }
    }

    void loadWalkingRoute();
    return () => controller.abort();
  }, [location, mapReady, selectedTreeId, trees]);

  return (
    <div className="map-canvas">
      <div className="mapbox-canvas" ref={containerRef} />
      <div className="map-legend" aria-label="Map legend">
        <span className="legend-item">
          <span className="legend-dot you" /> You
        </span>
        <span className="legend-item">
          <span className="legend-dot" /> Tree
        </span>
        {selectedTreeId && (
          <span className="legend-item">
            <span className="legend-line" /> Walking route
          </span>
        )}
      </div>
      {(mapError || routeError) && (
        <p className="map-error" role="alert">
          {mapError || routeError}
        </p>
      )}
    </div>
  );
}
