import AsyncStorage from '@react-native-async-storage/async-storage';
import * as turf from '@turf/turf';
import type { LatLng } from 'react-native-maps';

const CACHE_KEY = '@curitiba_boundary_v1';
const NOMINATIM_URL =
  'https://nominatim.openstreetmap.org/search?q=Curitiba,Paran%C3%A1,Brasil&format=jsonv2&polygon_geojson=1&limit=1';

const FALLBACK_POLYGON: LatLng[] = [
  { latitude: -25.3450, longitude: -49.2450 },
  { latitude: -25.3520, longitude: -49.2100 },
  { latitude: -25.3700, longitude: -49.1880 },
  { latitude: -25.4100, longitude: -49.1820 },
  { latitude: -25.4600, longitude: -49.1880 },
  { latitude: -25.5100, longitude: -49.2000 },
  { latitude: -25.5650, longitude: -49.2250 },
  { latitude: -25.5950, longitude: -49.2700 },
  { latitude: -25.6050, longitude: -49.3100 },
  { latitude: -25.5800, longitude: -49.3550 },
  { latitude: -25.5300, longitude: -49.3800 },
  { latitude: -25.4750, longitude: -49.3850 },
  { latitude: -25.4200, longitude: -49.3700 },
  { latitude: -25.3800, longitude: -49.3400 },
  { latitude: -25.3550, longitude: -49.3000 },
  { latitude: -25.3450, longitude: -49.2450 },
];

function extrairAnelExterno(geo: any): number[][] {
  if (geo.type === 'Polygon') {
    return geo.coordinates[0];
  }
  if (geo.type === 'MultiPolygon') {
    return geo.coordinates.reduce(
      (maior: number[][], poly: number[][][]) =>
        poly[0].length > maior.length ? poly[0] : maior,
      geo.coordinates[0][0],
    );
  }
  throw new Error('Geometria não suportada: ' + geo.type);
}

function simplificar(coords: number[][]): number[][] {
  const fechado =
    coords[0][0] === coords[coords.length - 1][0] &&
    coords[0][1] === coords[coords.length - 1][1]
      ? coords
      : [...coords, coords[0]];
  const feature = turf.polygon([fechado]);
  const simplificado = turf.simplify(feature, {
    tolerance: 0.0008,
    highQuality: true,
  });
  return simplificado.geometry.coordinates[0];
}

export async function carregarLimitesCuritiba(): Promise<LatLng[]> {
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    if (cached) {
      return JSON.parse(cached) as LatLng[];
    }
  } catch {}

  try {
    const response = await fetch(NOMINATIM_URL, {
      headers: {
        'User-Agent': 'HideSeekGame/1.0 (expo)',
        'Accept-Language': 'pt-BR',
      },
    });
    const data = await response.json();
    if (!Array.isArray(data) || !data.length || !data[0].geojson) {
      throw new Error('Resposta sem geojson');
    }

    const anel = extrairAnelExterno(data[0].geojson);
    const simplificado = simplificar(anel);
    const polygon: LatLng[] = simplificado.map(([lng, lat]) => ({
      latitude: lat,
      longitude: lng,
    }));

    try {
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(polygon));
    } catch {}

    return polygon;
  } catch {
    return FALLBACK_POLYGON;
  }
}

export function pontoDentroDoPoligono(coord: LatLng, polygon: LatLng[]): boolean {
  if (polygon.length < 3) return false;
  const ring = polygon.map((p) => [p.longitude, p.latitude]);
  if (
    ring[0][0] !== ring[ring.length - 1][0] ||
    ring[0][1] !== ring[ring.length - 1][1]
  ) {
    ring.push(ring[0]);
  }
  const poly = turf.polygon([ring]);
  const ponto = turf.point([coord.longitude, coord.latitude]);
  return turf.booleanPointInPolygon(ponto, poly);
}
