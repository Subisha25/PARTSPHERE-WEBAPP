import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Loader2, MapPin, Search, X } from 'lucide-react';
import { Button } from '../ui/Button';

export interface SelectedLocation {
  latitude: number;
  longitude: number;
  selectedAddress: string;
}

interface LocationPickerProps {
  value: SelectedLocation | null;
  onChange: (loc: SelectedLocation | null) => void;
  addressContext?: string;
  stateContext?: string;
  required?: boolean;
  error?: string;
}

const pinIcon = L.divIcon({
  className: 'partsphere-map-pin',
  html: `<div style="width:24px;height:24px;border-radius:999px 999px 999px 0;background:#147D72;border:3px solid #FFFFFF;box-shadow:0 3px 10px rgba(16,42,53,0.35);transform:rotate(-45deg);margin:-24px 0 0 -12px;"></div>`,
  iconSize: [24, 24],
  iconAnchor: [0, 0],
});

const INDIA_CENTER: [number, number] = [20.5937, 78.9629];

export function LocationPicker({
  value,
  onChange,
  addressContext = '',
  stateContext = '',
  required = false,
  error,
}: LocationPickerProps) {
  const mapElRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const placeMarker = (lat: number, lng: number, zoom?: number) => {
    const map = mapRef.current;
    if (!map) return;
    if (!markerRef.current) {
      const m = L.marker([lat, lng], { draggable: true, icon: pinIcon }).addTo(map);
      m.on('dragend', () => {
        const ll = m.getLatLng();
        void reverseGeocode(ll.lat, ll.lng);
      });
      markerRef.current = m;
    } else {
      markerRef.current.setLatLng([lat, lng]);
    }
    if (zoom) map.setView([lat, lng], zoom);
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`,
        { headers: { Accept: 'application/json' } },
      );
      if (!res.ok) throw new Error('Reverse failed');
      const data = (await res.json()) as { display_name?: string };
      onChange({
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lng.toFixed(6)),
        selectedAddress: data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      });
    } catch {
      onChange({
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lng.toFixed(6)),
        selectedAddress: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      });
    }
  };

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current).setView(
      value ? [value.latitude, value.longitude] : INDIA_CENTER,
      value ? 15 : 5,
    );
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    if (value) {
      placeMarker(value.latitude, value.longitude);
    }

    map.on('click', (ev: L.LeafletMouseEvent) => {
      placeMarker(ev.latlng.lat, ev.latlng.lng);
      void reverseGeocode(ev.latlng.lat, ev.latlng.lng);
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async (rawQuery?: string) => {
    const combined = (rawQuery ?? query.trim()) || [addressContext.trim(), stateContext.trim()].filter(Boolean).join(', ');
    if (!combined) {
      setSearchError('Enter an address, city, area, or PIN code to search.');
      return;
    }
    setSearching(true);
    setSearchError(null);
    try {
      const searchStr = stateContext && !combined.toLowerCase().includes(stateContext.toLowerCase())
        ? `${combined}, ${stateContext}, India`
        : combined;
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=${encodeURIComponent(searchStr)}`,
        { headers: { Accept: 'application/json' } },
      );
      if (!res.ok) throw new Error('Search unavailable');
      const items = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
      if (!items.length) {
        setSearchError('Location not found. Try a broader city or PIN code, or click directly on the map. (Optional)');
        return;
      }
      const lat = Number(items[0].lat);
      const lng = Number(items[0].lon);
      placeMarker(lat, lng, 15);
      onChange({
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lng.toFixed(6)),
        selectedAddress: items[0].display_name,
      });
    } catch {
      setSearchError('Map search is temporarily unavailable. You can skip this step or click the map directly.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-medium text-[#243447]">
          Shop Location on Map {required ? <span className="text-[#B42318]">*</span> : <span className="text-[#8292A1] font-normal">(Optional)</span>}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => {
              if (markerRef.current && mapRef.current) {
                mapRef.current.removeLayer(markerRef.current);
                markerRef.current = null;
              }
              onChange(null);
            }}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B42318] hover:underline cursor-pointer"
          >
            <X className="h-3 w-3" /> Clear location
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-3.5 w-3.5 text-[#8292A1] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handleSearch();
              }
            }}
            placeholder={
              stateContext || addressContext
                ? `Search near ${[addressContext, stateContext].filter(Boolean).join(', ')}...`
                : 'Search by area, city, or PIN code...'
            }
            className="w-full h-9.5 pl-9 pr-3 rounded-lg border border-[#CBD8D2] bg-white text-sm text-[#243447] focus:outline-none focus:ring-2 focus:ring-[#35B7A1]/25 focus:border-[#147D72]"
          />
        </div>
        <Button type="button" variant="outline" onClick={() => void handleSearch()} disabled={searching}>
          {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
        </Button>
        {(addressContext || stateContext) && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void handleSearch([addressContext, stateContext].filter(Boolean).join(', '))}
            disabled={searching}
          >
            Use Entered Address
          </Button>
        )}
      </div>

      {searchError && <p className="text-xs text-[#8A611C]">{searchError}</p>}

      <div
        ref={mapElRef}
        className={`w-full h-56 rounded-xl border overflow-hidden z-0 ${error ? 'border-[#D92D20]' : 'border-[#CBD8D2]'}`}
      />

      {value ? (
        <div className="rounded-lg border border-[#147D72]/30 bg-[#E8F4F2]/60 px-3 py-2 flex items-start gap-2 text-xs text-[#102A35]">
          <MapPin className="h-4 w-4 text-[#147D72] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="font-medium break-words">{value.selectedAddress}</p>
            <p className="font-mono text-[11px] text-[#5A6B7C] mt-0.5">
              Lat: {value.latitude}, Lng: {value.longitude}
            </p>
          </div>
        </div>
      ) : (
        <p className="text-[11px] text-[#8292A1]">
          Optional: search your locality or click the map to pin your shop. You can still register without selecting a location.
        </p>
      )}
      {error && <p className="text-xs text-[#B42318]">{error}</p>}
    </div>
  );
}
