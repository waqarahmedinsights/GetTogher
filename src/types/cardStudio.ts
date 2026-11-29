export interface CardEventItem {
  id: string;
  title: string;
  time: string;
  note: string;
}

export interface VenueMapLocation {
  name: string;
  city: string;
  lat: number;
  lng: number;
}

export const VENUE_LOCATION_PRESETS: VenueMapLocation[] = [
  { name: 'Clifton Grand Marquee', city: 'Karachi', lat: 24.8138, lng: 67.0299 },
  { name: 'Royal Haveli Courtyard', city: 'Lahore', lat: 31.5826, lng: 74.3168 },
  { name: 'Margalla Heritage Pavilion', city: 'Islamabad', lat: 33.7182, lng: 73.0605 },
  { name: 'Darbar Courtyard Estate', city: 'Amritsar', lat: 31.62, lng: 74.8765 },
  { name: 'Colaba Heritage Conservatory', city: 'Mumbai', lat: 18.922, lng: 72.8347 },
  { name: 'Mehrauli Garden Palace', city: 'New Delhi', lat: 28.5244, lng: 77.1855 },
  { name: 'Downtown Creek Terrace', city: 'Dubai', lat: 25.1972, lng: 55.2744 },
  { name: 'Mayfair Botanical Hall', city: 'London', lat: 51.5095, lng: -0.1476 },
  { name: 'Parkside Estate', city: 'Toronto', lat: 43.6532, lng: -79.3832 },
];

export type PinterestDesignStyle =
  | 'arch-foil'
  | 'monogram-crest'
  | 'moody-luxe'
  | 'kids-storybook'
  | 'passport-itinerary'
  | 'classic';

export interface CardCustomDetails {
  couple: string;
  date: string;
  venue: string;
  wording: string;
  dressCode: string;
  customBgUrl?: string;
  customPortraitUrl?: string;
  mapLocation: VenueMapLocation;
  events: CardEventItem[];
}

export function getCoupleMonogram(coupleText: string): string {
  const parts = coupleText
    .replace(/turning.*$/i, '')
    .replace(/family/i, '')
    .split(/[&·+]/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]?.toUpperCase() ?? 'G'} & ${parts[1][0]?.toUpperCase() ?? 'T'}`;
  }
  const single = (parts[0] || coupleText).trim();
  const words = single.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]?.toUpperCase() ?? 'G'} · ${words[1][0]?.toUpperCase() ?? 'T'}`;
  }
  return single.slice(0, 2).toUpperCase() || 'GT';
}

export function buildOsmEmbedUrl(lat: number, lng: number): string {
  const delta = 0.015;
  const bbox = `${(lng - delta).toFixed(4)},${(lat - delta).toFixed(4)},${(lng + delta).toFixed(4)},${(lat + delta).toFixed(4)}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(4)},${lng.toFixed(4)}`;
}

export function buildDirectionsUrl(venue: string, lat?: number, lng?: number): string {
  if (typeof lat === 'number' && typeof lng === 'number') {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`;
}

