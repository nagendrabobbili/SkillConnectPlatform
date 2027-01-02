import { useState } from 'react';
import { LocateFixed, MapPin, Search } from 'lucide-react';
import { getCurrentCoordinates, reverseGeocode, searchLocations } from '../services/locationService';
import MapView from './MapView';

/**
 * User-friendly location picker with:
 *  1) Use Current Location (device GPS + reverse geocoding)
 *  2) Search for Location (village / town / area / landmark via OpenStreetMap)
 *  3) Optional map tap fine-tuning (no need for users to know latitude or longitude)
 */
export default function LocationPicker({
  label = 'Location',
  latitude,
  longitude,
  addressHint = '',
  height = 230,
  onSelectLocation,
  markerTitle = 'Selected Location',
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  async function handleUseCurrentLocation() {
    setLocationError('');
    setStatusMessage('');
    setResults([]);
    setLocating(true);
    try {
      const coords = await getCurrentCoordinates();
      let displayName = `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;
      let city = '';
      try {
        const place = await reverseGeocode(coords.lat, coords.lng);
        displayName = place.displayName;
        city = place.city;
      } catch {
        // Coordinates still work even if reverse geocoding is slow
      }
      onSelectLocation({ lat: coords.lat, lng: coords.lng, address: displayName, city });
      setStatusMessage(city ? `Current location pinned (${city}).` : 'Current location pinned on the map.');
    } catch (err) {
      setLocationError(err.message || 'Unable to fetch current location.');
    } finally {
      setLocating(false);
    }
  }

  async function handleSearch() {
    const query = searchQuery.trim();
    if (query.length < 3) {
      setLocationError('Type at least 3 letters (area, village, town, or landmark) to search.');
      return;
    }
    setLocationError('');
    setStatusMessage('');
    setSearching(true);
    try {
      const matches = await searchLocations(query);
      setResults(matches);
      if (matches.length === 0) {
        setLocationError('No matching places found. Try a nearby town, landmark, or click Use Current Location.');
      }
    } catch (err) {
      setLocationError(err.message || 'Could not search location.');
    } finally {
      setSearching(false);
    }
  }

  function handleChooseResult(place) {
    setResults([]);
    setSearchQuery('');
    setLocationError('');
    onSelectLocation({
      lat: Number(place.lat.toFixed(6)),
      lng: Number(place.lng.toFixed(6)),
      address: place.displayName,
      city: place.city,
    });
    setStatusMessage(place.city ? `Location set to ${place.city}.` : 'Location pinned on the map.');
  }

  async function handleMapClick(lat, lng) {
    const roundedLat = Number(lat.toFixed(6));
    const roundedLng = Number(lng.toFixed(6));
    setLocationError('');
    onSelectLocation({ lat: roundedLat, lng: roundedLng, address: addressHint || '', city: '' });
    try {
      const place = await reverseGeocode(roundedLat, roundedLng);
      onSelectLocation({
        lat: roundedLat,
        lng: roundedLng,
        address: place.displayName,
        city: place.city,
      });
      setStatusMessage(place.city ? `Pinned on map (${place.city}).` : 'Pinned on map.');
    } catch {
      setStatusMessage('Pinned on map.');
    }
  }

  const parsedLat = latitude !== '' && latitude != null ? Number(latitude) : null;
  const parsedLng = longitude !== '' && longitude != null ? Number(longitude) : null;
  const hasPin = parsedLat != null && !Number.isNaN(parsedLat) && parsedLng != null && !Number.isNaN(parsedLng);

  return (
    <div className="location-picker">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
        <span className="form-label" style={{ marginBottom: 0 }}>{label}</span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleUseCurrentLocation}
          disabled={locating}
        >
          <LocateFixed size={15} />
          <span>{locating ? 'Finding Location...' : 'Use Current Location'}</span>
        </button>
      </div>

      <div className="location-search-row">
        <input
          type="text"
          className="form-input"
          placeholder="Search village, street, area, or landmark (e.g. Ameerpet, Hyderabad)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSearch();
            }
          }}
        />
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={handleSearch}
          disabled={searching}
        >
          <Search size={15} />
          <span>{searching ? 'Searching...' : 'Search'}</span>
        </button>
      </div>

      {results.length > 0 && (
        <ul className="location-results" role="listbox" aria-label="Location suggestions">
          {results.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="location-result-item"
                onClick={() => handleChooseResult(item)}
              >
                <MapPin size={15} color="#e87524" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{item.displayName}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {statusMessage && (
        <p className="location-status-ok">
          <MapPin size={14} />
          <span>{statusMessage}</span>
        </p>
      )}
      {locationError && <span className="form-error">{locationError}</span>}

      <div className="mt-2">
        <MapView
          height={height}
          zoom={hasPin ? 14 : 11}
          markers={
            hasPin
              ? [{ id: 'picked', lat: parsedLat, lng: parsedLng, title: markerTitle, subtitle: addressHint }]
              : []
          }
          onPickLocation={handleMapClick}
        />
      </div>

      <span className="form-hint mt-2" style={{ display: 'block' }}>
        {hasPin
          ? `Pinned accurately on map (tap anywhere on the map to adjust).`
          : 'Use current location, search your area, or tap directly on the map — no need to know latitude or longitude.'}
      </span>
    </div>
  );
}
