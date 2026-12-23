"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

const CENTRO_ASSIS: [number, number] = [-24.4183, -53.521];

interface MapaSeletorCoordenadasProps {
  latitude: number | null;
  longitude: number | null;
  aoSelecionar: (lat: number, lng: number) => void;
}

export function MapaSeletorCoordenadas({
  latitude,
  longitude,
  aoSelecionar,
}: MapaSeletorCoordenadasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapaRef = useRef<L.Map | null>(null);
  const marcadorRef = useRef<L.Marker | null>(null);
  const callbackRef = useRef(aoSelecionar);

  useEffect(() => {
    callbackRef.current = aoSelecionar;
  }, [aoSelecionar]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapaRef.current) return;

    const centroInicial: [number, number] =
      latitude !== null && longitude !== null
        ? [latitude, longitude]
        : CENTRO_ASSIS;

    const mapa = L.map(container, { zoomControl: true }).setView(
      centroInicial,
      15,
    );

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap",
    }).addTo(mapa);

    const iconePino = L.divIcon({
      className: "mapa-pin-wrap",
      html: '<div class="mapa-pin selecionado" style="background:#2563eb;width:28px;height:28px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const colocarMarcador = (lat: number, lng: number) => {
      if (!marcadorRef.current) {
        const m = L.marker([lat, lng], {
          icon: iconePino,
          draggable: true,
        }).addTo(mapa);
        m.on("dragend", () => {
          const pos = m.getLatLng();
          callbackRef.current(
            Number(pos.lat.toFixed(6)),
            Number(pos.lng.toFixed(6)),
          );
        });
        marcadorRef.current = m;
      } else {
        marcadorRef.current.setLatLng([lat, lng]);
      }
    };

    if (latitude !== null && longitude !== null) {
      colocarMarcador(latitude, longitude);
    }

    mapa.on("click", (e: L.LeafletMouseEvent) => {
      const lat = Number(e.latlng.lat.toFixed(6));
      const lng = Number(e.latlng.lng.toFixed(6));
      colocarMarcador(lat, lng);
      callbackRef.current(lat, lng);
    });

    mapaRef.current = mapa;
    const timer = window.setTimeout(
      () => mapa.invalidateSize({ animate: false }),
      150,
    );

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            mapa.invalidateSize({ animate: false });
          })
        : null;
    observer?.observe(container);

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
      mapa.remove();
      mapaRef.current = null;
      marcadorRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sincroniza quando o admin digita ou cola coordenadas manualmente
  useEffect(() => {
    const mapa = mapaRef.current;
    if (!mapa || latitude === null || longitude === null) return;
    if (
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return;
    }

    if (marcadorRef.current) {
      marcadorRef.current.setLatLng([latitude, longitude]);
    } else {
      const iconePino = L.divIcon({
        className: "mapa-pin-wrap",
        html: '<div class="mapa-pin selecionado" style="background:#2563eb;width:28px;height:28px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      const m = L.marker([latitude, longitude], {
        icon: iconePino,
        draggable: true,
      }).addTo(mapa);
      m.on("dragend", () => {
        const pos = m.getLatLng();
        callbackRef.current(
          Number(pos.lat.toFixed(6)),
          Number(pos.lng.toFixed(6)),
        );
      });
      marcadorRef.current = m;
    }
    mapa.panTo([latitude, longitude], { animate: true });
  }, [latitude, longitude]);

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-xl border border-line bg-subtle sm:h-80 lg:h-[380px]">
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
