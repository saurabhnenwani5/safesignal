import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { PUNE_BOUNDS, PUNE_CENTER } from '../data/mockData';

function createCircleIcon(label, bgColor, borderColor = '#ffffff') {
  return L.divIcon({
    className: '',
    html: `<div style="display:flex;align-items:center;gap:4px;transform:translate(-9px,-9px);">
      <div style="width:16px;height:16px;border-radius:9999px;background:${bgColor};border:3px solid ${borderColor};box-shadow:0 2px 6px rgba(0,0,0,0.45);"></div>
      ${
        label
          ? `<span style="background:rgba(24,35,27,0.9);color:#ffffff;padding:2px 6px;border-radius:6px;font-size:10px;font-weight:700;white-space:nowrap;">${label}</span>`
          : ''
      }
    </div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function createStarIcon() {
  return L.divIcon({
    className: '',
    html: `<div style="width:22px;height:22px;border-radius:9999px;background:#166534;border:2px solid #ffffff;color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,0.4);transform:translate(-11px,-11px);">★</div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

export default function PuneLeafletMap({
  origin,
  destination,
  safeSpots = [],
  reports = [],
  showHeatmap = true,
  pickMode = null, // 'origin' | 'destination' | 'nearest' | 'report' | null
  onMapClick,
  focusPoint = null,
  heightClass = 'h-72',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const onMapClickRef = useRef(onMapClick);

  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  // Initialize Leaflet map once + attach ResizeObserver to prevent blank/gray tile bugs on tab switches
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return undefined;

    const map = L.map(el, {
      center: PUNE_CENTER,
      zoom: 13,
      minZoom: 12,
      maxZoom: 18,
      maxBounds: PUNE_BOUNDS,
      maxBoundsViscosity: 0.9,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    map.on('click', (e) => {
      onMapClickRef.current?.({ lat: e.latlng.lat, lng: e.latlng.lng });
    });

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(el);

    setTimeout(() => map.invalidateSize(), 120);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Pan/zoom cleanly when user clicks Locate / Show on Map / Preset
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusPoint) return;
    map.invalidateSize();
    map.setView([focusPoint.lat, focusPoint.lng], focusPoint.zoom || 15, { animate: true });
  }, [focusPoint]);

  // Redraw route, safe spots, reports, and heatmap cleanly
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // 1. Aggregated privacy-preserving heatmap circles
    if (showHeatmap) {
      reports
        .filter((r) => r.status !== 'Cleared' && r.category !== 'Verified Safe Corridor')
        .forEach((r) => {
          const color = r.severity === 'High' ? '#c63636' : '#d97706';
          L.circle([r.lat, r.lng], {
            radius: 360,
            color,
            weight: 1,
            fillColor: color,
            fillOpacity: 0.18,
          }).addTo(group);
        });

      reports
        .filter((r) => r.category === 'Verified Safe Corridor')
        .forEach((r) => {
          L.circle([r.lat, r.lng], {
            radius: 340,
            color: '#2e4734',
            weight: 1,
            fillColor: '#4f6d54',
            fillOpacity: 0.15,
          }).addTo(group);
        });
    }

    // 2. Route line between Origin & Destination
    if (origin && destination) {
      const line = L.polyline(
        [
          [origin.lat, origin.lng],
          [destination.lat, destination.lng],
        ],
        {
          color: '#2e4734',
          weight: 4,
          opacity: 0.9,
          dashArray: '8 6',
        }
      ).addTo(group);
      if (!focusPoint) {
        map.fitBounds(line.getBounds().pad(0.25), { maxZoom: 14 });
      }
    }

    // 3. Origin & Destination pins
    if (origin) {
      L.marker([origin.lat, origin.lng], {
        icon: createCircleIcon('Start', '#2e4734', '#d8e6d9'),
      })
        .bindPopup(`<strong>Origin:</strong> ${origin.name}`)
        .addTo(group);
    }
    if (destination) {
      L.marker([destination.lat, destination.lng], {
        icon: createCircleIcon('Destination', '#18231b', '#ffffff'),
      })
        .bindPopup(`<strong>Destination:</strong> ${destination.name}`)
        .addTo(group);
    }

    // 4. Green stars for 24h Safe Spots
    safeSpots.forEach((sp) => {
      L.marker([sp.lat, sp.lng], { icon: createStarIcon() })
        .bindPopup(`<strong>${sp.name}</strong><br/>${sp.type} · ${sp.open}`)
        .addTo(group);
    });

    // 5. Community report pins
    reports.forEach((rep) => {
      const color =
        rep.status === 'Cleared'
          ? '#64748b'
          : rep.category === 'Verified Safe Corridor'
            ? '#16a34a'
            : rep.severity === 'High'
              ? '#c63636'
              : '#d97706';
      L.circleMarker([rep.lat, rep.lng], {
        radius: 6,
        color: '#ffffff',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.95,
      })
        .bindPopup(
          `<strong>${rep.title}</strong><br/>${rep.category} · ${rep.verification} (${rep.ageLabel})`
        )
        .addTo(group);
    });
  }, [origin, destination, safeSpots, reports, showHeatmap, focusPoint]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#d5ded5]">
      {pickMode && (
        <div className="absolute left-2.5 top-2.5 z-[400] rounded-full bg-[#2e4734] px-3 py-1 text-[11px] font-bold text-white shadow-md">
          {pickMode === 'origin'
            ? 'Tap Pune map to set Origin'
            : pickMode === 'destination'
              ? 'Tap Pune map to set Destination'
              : pickMode === 'report'
                ? 'Tap Pune map to pin Report / Safe Spot'
                : 'Tap Pune map to find Nearest Help Spot'}
        </div>
      )}
      <div
        ref={containerRef}
        className={`${heightClass} w-full z-0 ${pickMode ? 'cursor-crosshair' : ''}`}
      />
    </div>
  );
}
