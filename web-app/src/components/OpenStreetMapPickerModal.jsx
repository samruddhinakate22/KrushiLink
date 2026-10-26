import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Check, X, Compass, Loader2 } from 'lucide-react';

// Custom Leaflet Pin Icon
const pinIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

function LocationMarker({ position, setPosition, onLocationFound }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
      onLocationFound(e.latlng.lat, e.latlng.lng);
    },
  });

  return position === null ? null : (
    <Marker position={position} icon={pinIcon} />
  );
}

export const OpenStreetMapPickerModal = ({ isOpen, onClose, onSelectLocation, initialCoords }) => {
  const defaultPos = initialCoords || { lat: 20.0886, lng: 74.1082 }; // Niphad / Nashik default
  const [position, setPosition] = useState(defaultPos);
  const [addressDetails, setAddressDetails] = useState('');
  const [loading, setLoading] = useState(false);

  const reverseGeocode = async (lat, lng) => {
    setLoading(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, {
        headers: { 'Accept-Language': 'en' }
      });
      const data = await res.json();
      if (data?.display_name) {
        setAddressDetails(data.display_name);
      } else {
        setAddressDetails(`Lat: ${lat.toFixed(4)}, Lon: ${lng.toFixed(4)}`);
      }
    } catch {
      setAddressDetails(`Gat/Plot Location (Lat: ${lat.toFixed(4)}, Lon: ${lng.toFixed(4)})`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      reverseGeocode(defaultPos.lat, defaultPos.lng);
    }
  }, [isOpen]);

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const latlng = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setPosition(latlng);
          reverseGeocode(latlng.lat, latlng.lng);
        },
        () => {
          setLoading(false);
          alert('Could not get GPS position. Please click directly on the map.');
        }
      );
    }
  };

  const handleConfirm = () => {
    onSelectLocation({
      latitude: position.lat,
      longitude: position.lng,
      address: addressDetails || `Farm Location (${position.lat.toFixed(4)}, ${position.lng.toFixed(4)})`,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-content-lg" style={{ height: '80vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={20} color="#15803d" />
              Pick Farm Delivery Location / शेताचे स्थान निवडा
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b' }}>
              Click anywhere on the OpenStreetMap to set precise delivery coordinates
            </p>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div style={{ flex: 1, minHeight: '340px', position: 'relative', borderRadius: '12px', overflow: 'hidden' }}>
          <MapContainer
            center={[position.lat, position.lng]}
            zoom={13}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <LocationMarker
              position={position}
              setPosition={setPosition}
              onLocationFound={reverseGeocode}
            />
          </MapContainer>

          <button
            onClick={handleUseCurrentLocation}
            className="btn btn-secondary btn-sm"
            style={{
              position: 'absolute',
              top: '14px',
              right: '14px',
              zIndex: 1000,
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              background: '#ffffff',
            }}
          >
            <Compass size={16} color="#15803d" />
            Use My GPS Location
          </button>
        </div>

        <div style={{ marginTop: '16px', background: '#f8fafc', padding: '14px 18px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '12px', fontWeight: '700', color: '#15803d', textTransform: 'uppercase' }}>
                Selected Farm Address / निवडलेला पत्ता
              </div>
              <div style={{ fontSize: '14px', color: '#0f172a', fontWeight: '500', marginTop: '2px' }}>
                {loading ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#64748b' }}>
                    <Loader2 size={14} className="spin" /> Fetching location details...
                  </span>
                ) : (
                  addressDetails || 'Lat: ' + position.lat.toFixed(5) + ', Lng: ' + position.lng.toFixed(5)
                )}
              </div>
            </div>

            <button onClick={handleConfirm} className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
              <Check size={18} />
              Confirm Farm Location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
