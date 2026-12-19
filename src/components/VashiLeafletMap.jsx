import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AGNEL_ORIGIN,
  NEAREST_HELP_POINTS,
  VASHI_BOUNDS,
  VASHI_CENTER,
  buildVashiRoutes,
} from '../data/mockData';

function createPinIcon(label, bgColor, ringColor) {
  return L.divIcon({
    className: '',
    html: `<div style="display:flex;align-items:center;gap:4px;transform:translate(-10px,-10px);">
      <div style="width:16px;height:16px;border-radius:9999px;background:${bgColor};border:3px solid ${ringColor};box-shadow:0 2px 6px rgba(0,0,0,0.45);"></div>
      <span style="background:rgba(24,35,27,0.92);color:#ffffff;padding:2px 6px;border-radius:6px;font-size:10px;font-weight:700;white-space:nowrap;">${label}</span>
    </div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

export default function VashiLeafletMap({
  homeLocation,
  onChangeHomeLocation,
  selectedRouteId = 'route-safe',
  onSelectRouteId,
  showHeatmap = true,
  reports = [],
  focusPoint = null,
  heightClass = 'h-72',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const overlayGroupRef = useRef(null);

  const routes = buildVashiRoutes(homeLocation);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: VASHI_CENTER,
      zoom: 15,
      minZoom: 14,
      maxZoom: 18,
      maxBounds: VASHI_BOUNDS,
      maxBoundsViscosity: 1.0,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const overlayGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    overlayGroupRef.current = overlayGroup;

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      const inBounds =
        lat >= VASHI_BOUNDS[0][0] &&
        lat <= VASHI_BOUNDS[1][0] &&
        lng >= VASHI_BOUNDS[0][1] &&
        lng <= VASHI_BOUNDS[1][1];
      if (!inBounds) return;
      onChangeHomeLocation?.({
        id: 'custom-vashi',
        label: `Home — Vashi (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        lat,
        lng,
      });
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      overlayGroupRef.current = null;
    };
  }, [onChangeHomeLocation]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !focusPoint) return;
    map.setView([focusPoint.lat, focusPoint.lng], 16, { animate: true });
  }, [focusPoint]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = overlayGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (showHeatmap) {
      reports
        .filter((r) => r.lat && r.lng && r.status !== 'Cleared')
        .forEach((r) => {
          const color = r.severity === 'High' ? '#c63636' : '#d97706';
          L.circle([r.lat, r.lng], {
            radius: 165,
            color,
            weight: 1,
            fillColor: color,
            fillOpacity: 0.2,
          })
            .bindPopup(`<strong>${r.area}</strong><br/>${r.category} (${r.verification})`)
            .addTo(group);
        });

      L.circle([19.0725, 72.9978], {
        radius: 185,
        color: '#2e4734',
        weight: 1,
        fillColor: '#4f6d54',
        fillOpacity: 0.14,
      }).addTo(group);
    }

    routes.forEach((route) => {
      const isSelected = route.id === selectedRouteId;
      const color =
        route.tone === 'emerald'
          ? '#2e4734'
          : route.tone === 'amber'
            ? '#d97706'
            : '#64748b';
      const poly = L.polyline(route.latLngs, {
        color,
        weight: isSelected ? 5 : 2.5,
        opacity: isSelected ? 0.95 : 0.45,
        dashArray: route.tone === 'slate' ? '6 6' : undefined,
      }).addTo(group);

      poly.on('click', () => onSelectRouteId?.(route.id));
    });

    L.marker([AGNEL_ORIGIN.lat, AGNEL_ORIGIN.lng], {
      icon: createPinIcon('Agnel Polytechnic', '#2e4734', '#d8e6d9'),
    })
      .bindPopup('<strong>Start: Fr. Agnel Polytechnic</strong><br/>Sector 9A, Vashi')
      .addTo(group);

    L.marker([homeLocation.lat, homeLocation.lng], {
      icon: createPinIcon('Home (Vashi)', '#15803d', '#dcfce7'),
    })
      .bindPopup(`<strong>Destination: ${homeLocation.label}</strong>`)
      .addTo(group);

    NEAREST_HELP_POINTS.forEach((hp) => {
      L.circleMarker([hp.lat, hp.lng], {
        radius: 6,
        color: '#ffffff',
        weight: 2,
        fillColor: hp.type === 'Police' ? '#c63636' : hp.type === 'Medical' ? '#0284c7' : '#2e4734',
        fillOpacity: 1,
      })
        .bindPopup(`<strong>${hp.name}</strong><br/>${hp.type} • Helpline ${hp.phone}`)
        .addTo(group);
    });
  }, [routes, selectedRouteId, showHeatmap, homeLocation, reports, onSelectRouteId]);

  return <div ref={mapContainerRef} className={`${heightClass} w-full z-0`} />;
}
