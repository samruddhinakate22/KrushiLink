import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Truck, CheckCircle2, Phone, X, Thermometer, ShieldCheck, Clock, Navigation } from 'lucide-react';

const nurseryIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const farmIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const truckIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export const LiveTrackingMapModal = ({ isOpen, onClose, order }) => {
  if (!isOpen || !order) return null;

  // Mock route from Niphad Nursery to Farmer delivery coordinates
  const nurseryCoords = [20.0886, 74.1082]; // Patil Krushi Seva Kendra / Niphad
  const farmCoords = [20.0100, 73.9900]; // Farmer Farm location near Nashik

  // Simulation of truck moving along route
  const [progress, setProgress] = useState(0.65); // 65% completed transit

  const currentTruckLat = nurseryCoords[0] + (farmCoords[0] - nurseryCoords[0]) * progress;
  const currentTruckLng = nurseryCoords[1] + (farmCoords[1] - nurseryCoords[1]) * progress;
  const currentTruckPos = [currentTruckLat, currentTruckLng];

  const routePolyline = [
    nurseryCoords,
    [20.0650, 74.0700],
    [20.0400, 74.0300],
    currentTruckPos,
    farmCoords,
  ];

  const completedPolyline = [
    nurseryCoords,
    [20.0650, 74.0700],
    [20.0400, 74.0300],
    currentTruckPos,
  ];

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-content-lg" style={{ height: '85vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="badge badge-green" style={{ fontSize: '12px' }}>
                LIVE GPS TRACKING / थेट ट्रॅकिंग
              </span>
              <span style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>
                Order #{order.order_number || 'KL-90214'}
              </span>
            </div>
            <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
              Carrier: <strong>KrushiLink Cold-Chain Agri Express</strong> | Sapling Vigor Protected
            </p>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Live Status Header */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '16px' }}>
          <div style={{ background: '#f0fdf4', padding: '12px', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#15803d' }}>STATUS</div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: '#14532d', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Truck size={16} /> {order.status || 'Dispatched'}
            </div>
          </div>
          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b' }}>ESTIMATED ARRIVAL</div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={16} color="#0284c7" /> 45 Minutes (आज दुपारी)
            </div>
          </div>
          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b' }}>CHAMBER TEMP</div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Thermometer size={16} color="#16a34a" /> 24.2°C (Optimal)
            </div>
          </div>
          <div style={{ background: '#fef3c7', padding: '12px', borderRadius: '10px', border: '1px solid #fde68a' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#b45309' }}>ESCROW STATUS</div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#92400e', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={16} /> 100% Protected
            </div>
          </div>
        </div>

        {/* Leaflet Map */}
        <div style={{ flex: 1, minHeight: '360px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
          <MapContainer
            center={currentTruckPos}
            zoom={11}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Remaining route */}
            <Polyline positions={routePolyline} color="#94a3b8" weight={4} dashArray="5, 10" />
            {/* Completed route */}
            <Polyline positions={completedPolyline} color="#15803d" weight={5} />

            {/* Nursery Hub */}
            <Marker position={nurseryCoords} icon={nurseryIcon}>
              <Popup>
                <strong>Nursery Dispatch Hub</strong><br />
                Patil Krushi Seva Kendra, Niphad<br />
                Saplings root-hardened & inspected
              </Popup>
            </Marker>

            {/* Live Vehicle */}
            <Marker position={currentTruckPos} icon={truckIcon}>
              <Popup>
                <strong>Vehicle: MH-15-AG-4412</strong><br />
                Speed: 42 km/h • On Highway<br />
                Temp: 24.2°C
              </Popup>
            </Marker>

            {/* Farm Delivery Point */}
            <Marker position={farmCoords} icon={farmIcon}>
              <Popup>
                <strong>Farmer Delivery Address</strong><br />
                {order.delivery_address || 'Gat No. 142, Kasarwadi, Nashik'}<br />
                Kisan Escrow Delivery OTP Verified
              </Popup>
            </Marker>
          </MapContainer>
        </div>

        {/* Footer Actions */}
        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', padding: '12px 18px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#15803d' }}>
              <Navigation size={20} />
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>Driver: Kailas Bhor</div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>Direct Farm Courier • Certified Vehicle</div>
            </div>
          </div>

          <a href="tel:9822012345" className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Phone size={16} color="#15803d" /> Call Driver / चालकाशी संपर्क
          </a>
        </div>
      </div>
    </div>
  );
};
