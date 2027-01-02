const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';

/**
 * Search readable place names, villages, areas, or landmarks via OpenStreetMap Nominatim.
 * Free, no API key required.
 */
export async function searchLocations(query) {
  const trimmed = (query || '').trim();
  if (trimmed.length < 3) return [];

  const params = new URLSearchParams({
    q: trimmed,
    format: 'json',
    addressdetails: '1',
    limit: '5',
    countrycodes: 'in',
  });

  const response = await fetch(`${NOMINATIM_BASE}/search?${params.toString()}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error('Location search is temporarily unavailable. Please try again.');
  }
  const results = await response.json();
  return results.map((item) => ({
    id: item.place_id,
    displayName: item.display_name,
    lat: Number(item.lat),
    lng: Number(item.lon),
    city: extractCity(item.address),
  }));
}

/**
 * Convert latitude/longitude coordinates into a human-readable street/area/city address.
 */
export async function reverseGeocode(lat, lng) {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lng),
    format: 'json',
    addressdetails: '1',
  });

  const response = await fetch(`${NOMINATIM_BASE}/reverse?${params.toString()}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error('Could not look up the address for these coordinates.');
  }
  const data = await response.json();
  return {
    displayName: data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
    city: extractCity(data.address),
    lat: Number(lat),
    lng: Number(lng),
  };
}

/**
 * Request the user's current device GPS coordinates via the browser Geolocation API.
 */
export function getCurrentCoordinates() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Location access is not supported by this browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error('Location permission was denied. Please allow location access or search your area instead.'));
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          reject(new Error('Your current location could not be determined. Please search your area instead.'));
        } else {
          reject(new Error('Location request timed out. Please try again or search your area.'));
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  });
}

function extractCity(address) {
  if (!address) return '';
  return (
    address.city ||
    address.town ||
    address.village ||
    address.municipality ||
    address.suburb ||
    address.county ||
    address.state_district ||
    ''
  );
}
