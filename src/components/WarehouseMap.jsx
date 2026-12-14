/**
 * Simple map embed via OpenStreetMap (no API key).
 * Uses location text search through Nominatim-style query in OSM embed.
 */
export default function WarehouseMap({ location, name }) {
  if (!location) return null

  // OpenStreetMap search embed — works without keys for display
  const q = encodeURIComponent(location + (name ? ', ' + name : '') + ', Uzbekistan')
  const src = `https://maps.google.com/maps?q=${q}&z=12&output=embed`

  return (
    <div className="map-wrap">
      <div className="map-label">📍 {location}</div>
      <iframe
        title="map"
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        style={{
          width: '100%',
          height: 280,
          border: 0,
          borderRadius: 14,
          display: 'block'
        }}
        allowFullScreen
      />
    </div>
  )
}
