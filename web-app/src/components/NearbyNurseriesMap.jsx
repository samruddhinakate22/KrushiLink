import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  Star,
  Phone,
  ShieldCheck,
  MapPin,
  Store,
  Navigation,
  ArrowRight,
  ArrowLeft,
  Truck,
  Check,
  Sprout,
  Info
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { isNurseryCenter } from '../constants/categoryClassifier';

// Standard Green Pin Icon for Nurseries
const nurseryPinIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [26, 41],
  iconAnchor: [13, 41],
  popupAnchor: [1, -34],
});

// Active / Highlighted Marker Icon
const activeNurseryPinIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [32, 50],
  iconAnchor: [16, 50],
  popupAnchor: [1, -42],
});

// Known District Geographic Centroids for Maharashtra
const DISTRICT_CENTERS = {
  All: [19.7515, 75.7139],
  Kolhapur: [16.7050, 74.2433],
  Pune: [18.5204, 73.8567],
  Sangli: [16.8524, 74.5815],
  Satara: [17.6805, 74.0183],
  Solapur: [17.6599, 75.9064],
  Nashik: [19.9975, 73.7898],
  Ahmednagar: [19.0952, 74.7496],
  Ratnagiri: [16.9902, 73.3120],
  Sindhudurg: [16.1158, 73.7006],
  'Chhatrapati Sambhajinagar': [19.8762, 75.3433],
  Jalna: [19.8347, 75.8816],
  Beed: [18.9891, 75.7601],
  Latur: [18.4088, 76.5604],
  Dharashiv: [18.1856, 76.0421],
  Nanded: [19.1383, 77.3210],
  Parbhani: [19.2644, 76.7767],
  Hingoli: [19.7196, 77.1472],
  Jalgaon: [21.0077, 75.5626],
  Dhule: [20.9042, 74.7749],
  Nandurbar: [21.3707, 74.2403],
  Nagpur: [21.1458, 79.0882],
  Amravati: [20.9374, 77.7796],
  Akola: [20.7002, 77.0082],
  Buldhana: [20.5293, 76.1843],
  Washim: [20.1110, 77.1340],
  Yavatmal: [20.3888, 78.1204],
  Wardha: [20.7453, 78.6022],
  Bhandara: [21.1714, 79.6543],
  Gondia: [21.4598, 80.1961],
  Chandrapur: [19.9615, 79.2961],
  Gadchiroli: [20.1809, 80.0034],
  Thane: [19.2183, 72.9781],
  Palghar: [19.6967, 72.7699],
  Raigad: [18.5158, 73.1822],
};

const MAHARASHTRA_DISTRICT_OPTIONS = [
  { value: 'All', label: 'All Districts (सर्व जिल्हे)' },
  { value: 'Kolhapur', label: 'Kolhapur (कोल्हापूर)' },
  { value: 'Pune', label: 'Pune (पुणे)' },
  { value: 'Sangli', label: 'Sangli (सांगली)' },
  { value: 'Satara', label: 'Satara (सातारा)' },
  { value: 'Solapur', label: 'Solapur (सोलापूर)' },
  { value: 'Nashik', label: 'Nashik (नाशिक)' },
  { value: 'Ahmednagar', label: 'Ahmednagar (अहमदनगर)' },
  { value: 'Ratnagiri', label: 'Ratnagiri (रत्नागिरी)' },
  { value: 'Sindhudurg', label: 'Sindhudurg (सिंधुदुर्ग)' },
  { value: 'Chhatrapati Sambhajinagar', label: 'Chh. Sambhajinagar (छत्रपती संभाजीनगर)' },
  { value: 'Jalgaon', label: 'Jalgaon (जळगाव)' },
  { value: 'Dhule', label: 'Dhule (धुळे)' },
  { value: 'Nanded', label: 'Nanded (नांदेड)' },
  { value: 'Latur', label: 'Latur (लातूर)' },
  { value: 'Nagpur', label: 'Nagpur (नागपूर)' },
  { value: 'Amravati', label: 'Amravati (अमरावती)' },
  { value: 'Raigad', label: 'Raigad (रायगड)' },
];

/**
 * Controller component that dynamically adjusts map viewport when:
 * 1. A nursery is selected (flies to it with zoom 14)
 * 2. District filter changes (auto fits bounds to all filtered markers)
 * 3. District has zero nurseries (pans to district center)
 */
function MapViewController({ nurseries, districtFilter, selectedNurseryId }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    // 1. If a specific nursery was selected, pan & zoom to it
    if (selectedNurseryId) {
      const selected = nurseries.find((n) => String(n.id) === String(selectedNurseryId));
      if (selected && typeof selected.latitude === 'number' && typeof selected.longitude === 'number') {
        map.flyTo([selected.latitude, selected.longitude], 14, { duration: 1.0 });
        return;
      }
    }

    // 2. Filter nurseries with valid geographic coordinates
    const validCoords = nurseries
      .filter(
        (n) =>
          typeof n.latitude === 'number' &&
          !isNaN(n.latitude) &&
          typeof n.longitude === 'number' &&
          !isNaN(n.longitude)
      )
      .map((n) => [n.latitude, n.longitude]);

    if (validCoords.length > 1) {
      const bounds = L.latLngBounds(validCoords);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13, animate: true });
    } else if (validCoords.length === 1) {
      map.flyTo(validCoords[0], 13, { duration: 1.0 });
    } else {
      // 3. Zero nurseries in current district: Center on district geographic centroid
      const fallbackCenter = DISTRICT_CENTERS[districtFilter] || DISTRICT_CENTERS.All;
      const fallbackZoom = districtFilter && districtFilter !== 'All' ? 10 : 7;
      map.setView(fallbackCenter, fallbackZoom, { animate: true });
    }
  }, [nurseries, districtFilter, selectedNurseryId, map]);

  return null;
}

export const NearbyNurseriesMap = ({ onSelectNursery, onBack }) => {
  const { selectedDistrict, t } = useAuth();
  const [nurseries, setNurseries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [districtFilter, setDistrictFilter] = useState(selectedDistrict || 'All');
  const [selectedNurseryId, setSelectedNurseryId] = useState(null);

  // References for map markers and card elements
  const markerRefs = useRef({});
  const cardRefs = useRef({});

  useEffect(() => {
    loadNurseries();
  }, [districtFilter]);

  const loadNurseries = async () => {
    setLoading(true);
    setSelectedNurseryId(null);
    try {
      const queryDistrict = districtFilter === 'All' ? '' : districtFilter;
      const data = await apiService.getNurseries(queryDistrict);
      const nurseryList = Array.isArray(data) ? data.filter(isNurseryCenter) : [];
      setNurseries(nurseryList);
    } catch (err) {
      console.error('Failed to load nurseries for map:', err);
      setNurseries([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter only nurseries that have valid numerical coordinates
  const validMapNurseries = nurseries.filter(
    (n) =>
      typeof n.latitude === 'number' &&
      !isNaN(n.latitude) &&
      typeof n.longitude === 'number' &&
      !isNaN(n.longitude)
  );

  const initialCenter = DISTRICT_CENTERS[districtFilter] || DISTRICT_CENTERS.All;
  const initialZoom = districtFilter === 'All' ? 7 : 9;

  // Handle clicking a nursery card
  const handleCardClick = (nursery) => {
    setSelectedNurseryId(nursery.id);
    const marker = markerRefs.current[nursery.id];
    if (marker) {
      marker.openPopup();
    }
  };

  // Handle clicking a marker on the map
  const handleMarkerClick = (nursery) => {
    setSelectedNurseryId(nursery.id);
    const cardEl = cardRefs.current[nursery.id];
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {onBack && (
        <div>
          <button
            onClick={onBack}
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <ArrowLeft size={16} /> {t('backToWelcome') || 'Back to Welcome Page'}
          </button>
        </div>
      )}

      {/* Filter and Stats Banner */}
      <div
        className="card"
        style={{
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: '800',
              color: '#15803d',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              margin: 0,
            }}
          >
            <MapPin size={22} /> {t('nearbyNurseries') || 'Nearby Plant Nurseries & Agro Centers'}
          </h2>
          <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0 0' }}>
            Interactive OpenStreetMap of ICAR & Govt. Certified Plant Nurseries & Grafting Centers
            across Maharashtra
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#15803d', background: '#dcfce7', padding: '5px 12px', borderRadius: '8px' }}>
            {loading ? 'Fetching...' : `${nurseries.length} ${nurseries.length === 1 ? 'Nursery' : 'Nurseries'} Found`}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '13px', fontWeight: '600', color: '#475569' }}>
              Filter District:
            </label>
            <select
              className="form-control"
              style={{ width: 'auto', padding: '6px 14px', fontSize: '13px', fontWeight: '600', borderRadius: '8px' }}
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
            >
              {MAHARASHTRA_DISTRICT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid: Map & List Side by Side */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '20px', minHeight: '540px' }}>
        {/* Leaflet OSM Map */}
        <div
          className="card"
          style={{
            padding: '4px',
            overflow: 'hidden',
            height: '100%',
            minHeight: '520px',
            position: 'relative',
          }}
        >
          {loading && (
            <div
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                zIndex: 1000,
                background: '#ffffff',
                padding: '6px 14px',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                fontSize: '12px',
                fontWeight: '700',
                color: '#15803d',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Navigation size={14} className="spin" /> Updating Map Locations...
            </div>
          )}

          {nurseries.length === 0 && !loading && (
            <div
              style={{
                position: 'absolute',
                top: '16px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 1000,
                background: '#fef3c7',
                border: '1px solid #f59e0b',
                color: '#92400e',
                padding: '8px 16px',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                fontSize: '12px',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Info size={15} color="#b45309" /> No nurseries in {districtFilter} district. Showing district center.
            </div>
          )}

          <MapContainer
            center={initialCenter}
            zoom={initialZoom}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%', minHeight: '520px', borderRadius: '12px' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Dynamic viewport controller */}
            <MapViewController
              nurseries={validMapNurseries}
              districtFilter={districtFilter}
              selectedNurseryId={selectedNurseryId}
            />

            {validMapNurseries.map((n) => {
              const isSelected = String(n.id) === String(selectedNurseryId);
              return (
                <Marker
                  key={n.id}
                  position={[n.latitude, n.longitude]}
                  icon={isSelected ? activeNurseryPinIcon : nurseryPinIcon}
                  ref={(ref) => {
                    if (ref) markerRefs.current[n.id] = ref;
                  }}
                  eventHandlers={{
                    click: () => handleMarkerClick(n),
                  }}
                >
                  <Popup>
                    <div style={{ padding: '6px', maxWidth: '260px' }}>
                      <span
                        className="badge badge-green"
                        style={{ fontSize: '10px', marginBottom: '6px', display: 'inline-block' }}
                      >
                        {n.audit_badge || 'Govt. Certified Nursery'}
                      </span>
                      <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a', margin: '2px 0 4px 0' }}>
                        {n.name_mr ? `${n.name_mr} (${n.name})` : n.name}
                      </h4>
                      <div style={{ fontSize: '11px', color: '#475569', marginBottom: '4px' }}>
                        <strong>Proprietor:</strong> {n.owner_name}
                      </div>
                      <div
                        style={{
                          fontSize: '11px',
                          color: '#64748b',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          marginBottom: '6px',
                        }}
                      >
                        <MapPin size={12} color="#15803d" /> {n.address || `${n.district}, Maharashtra`}
                      </div>

                      {/* Available Crops Preview */}
                      {Array.isArray(n.available_crops_preview) && n.available_crops_preview.length > 0 && (
                        <div style={{ marginTop: '6px', marginBottom: '8px' }}>
                          <div style={{ fontSize: '11px', fontWeight: '700', color: '#166534', display: 'flex', alignItems: 'center', gap: '3px' }}>
                            <Sprout size={12} /> Available Crops:
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '3px' }}>
                            {n.available_crops_preview.map((cropTitle, idx) => (
                              <span
                                key={idx}
                                style={{
                                  fontSize: '10px',
                                  background: '#dcfce7',
                                  color: '#15803d',
                                  padding: '1px 6px',
                                  borderRadius: '4px',
                                  fontWeight: '600',
                                }}
                              >
                                {cropTitle}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          borderTop: '1px solid #f1f5f9',
                          paddingTop: '8px',
                          marginTop: '4px',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '12px',
                            fontWeight: '700',
                            color: '#b45309',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '2px',
                          }}
                        >
                          <Star size={13} fill="#f59e0b" color="#f59e0b" /> {n.rating || 4.8}
                        </span>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <a
                            href={`tel:${n.phone}`}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                              background: '#f1f5f9',
                              color: '#334155',
                              padding: '5px 8px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: '600',
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px',
                            }}
                          >
                            <Phone size={11} color="#15803d" /> Call
                          </a>
                          <button
                            onClick={() => onSelectNursery(n.id)}
                            style={{
                              background: '#15803d',
                              color: '#ffffff',
                              border: 'none',
                              padding: '5px 10px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: '700',
                              cursor: 'pointer',
                            }}
                          >
                            View Products
                          </button>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>

        {/* Nursery Cards List */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            maxHeight: '560px',
            overflowY: 'auto',
            paddingRight: '4px',
          }}
        >
          {loading ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
              <Navigation size={24} className="spin" style={{ margin: '0 auto 10px auto', color: '#15803d' }} />
              Loading verified nurseries for {districtFilter === 'All' ? 'Maharashtra' : districtFilter}...
            </div>
          ) : nurseries.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
              <MapPin size={32} color="#94a3b8" style={{ margin: '0 auto 10px auto' }} />
              <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#334155' }}>
                No verified nurseries found for {districtFilter}
              </h4>
              <p style={{ fontSize: '13px', marginTop: '6px', color: '#64748b' }}>
                Try selecting <strong>Kolhapur</strong>, <strong>Pune</strong>, <strong>Sangli</strong>, or <strong>All Districts</strong> to discover accredited nurseries.
              </p>
              <button
                onClick={() => setDistrictFilter('All')}
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '12px', fontSize: '12px' }}
              >
                View All Districts
              </button>
            </div>
          ) : (
            nurseries.map((n) => {
              const isSelected = String(n.id) === String(selectedNurseryId);
              return (
                <div
                  key={n.id}
                  ref={(ref) => {
                    if (ref) cardRefs.current[n.id] = ref;
                  }}
                  className="card"
                  style={{
                    padding: '16px',
                    cursor: 'pointer',
                    borderLeft: isSelected ? '5px solid #16a34a' : '4px solid #15803d',
                    backgroundColor: isSelected ? '#f0fdf4' : '#ffffff',
                    boxShadow: isSelected ? '0 4px 14px rgba(22, 163, 74, 0.2)' : '0 1px 3px rgba(0,0,0,0.06)',
                    transition: 'all 0.2s ease',
                  }}
                  onClick={() => handleCardClick(n)}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                    <div>
                      <span className="badge badge-green" style={{ fontSize: '10px', marginBottom: '4px' }}>
                        <ShieldCheck size={11} /> {n.audit_badge || 'MahaAgri Certified'}
                      </span>
                      <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '2px 0' }}>
                        {n.name_mr ? `${n.name_mr} (${n.name})` : n.name}
                      </h3>
                      <div
                        style={{
                          fontSize: '12px',
                          color: '#64748b',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          marginTop: '4px',
                        }}
                      >
                        <MapPin size={13} color="#15803d" /> {n.address || `${n.district}, Maharashtra`}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          background: '#fef3c7',
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          fontSize: '12px',
                          fontWeight: '700',
                          color: '#b45309',
                        }}
                      >
                        <Star size={13} fill="#f59e0b" color="#f59e0b" /> {n.rating || 4.8}
                      </div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                        ({n.review_count || 120} reviews)
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: '10px',
                      fontSize: '12px',
                      color: '#334155',
                      background: isSelected ? '#dcfce7' : '#f8fafc',
                      padding: '8px 12px',
                      borderRadius: '6px',
                    }}
                  >
                    <strong>Speciality:</strong> {n.speciality}
                  </div>

                  {/* Available Crops Preview Badges */}
                  {Array.isArray(n.available_crops_preview) && n.available_crops_preview.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px' }}>
                      {n.available_crops_preview.map((cropName, cIdx) => (
                        <span
                          key={cIdx}
                          style={{
                            fontSize: '10px',
                            background: '#e0f2fe',
                            color: '#0369a1',
                            padding: '1px 7px',
                            borderRadius: '4px',
                            fontWeight: '600',
                          }}
                        >
                          🌱 {cropName}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Authentic Fulfilment Badges */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '10px' }}>
                    {n.fulfilment_option === 'store_pickup_only' && (
                      <span className="badge badge-amber" style={{ fontSize: '10px', padding: '2px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Store size={11} /> Store Pickup Only
                      </span>
                    )}
                    {n.fulfilment_option === 'home_delivery_only' && (
                      <span className="badge badge-blue" style={{ fontSize: '10px', padding: '2px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Truck size={11} /> Home Delivery Only
                      </span>
                    )}
                    {n.fulfilment_option === 'both' && (
                      <span className="badge badge-green" style={{ fontSize: '10px', padding: '2px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Check size={11} /> Pickup & Delivery
                      </span>
                    )}
                    {Number(n.delivery_charges) === 0 && n.fulfilment_option !== 'store_pickup_only' && (
                      <span className="badge badge-purple" style={{ fontSize: '10px', padding: '2px 8px' }}>
                        Free Delivery
                      </span>
                    )}
                    {n.enable_cash_payment && (
                      <span className="badge" style={{ fontSize: '10px', padding: '2px 8px', background: '#fef3c7', color: '#92400e' }}>
                        Cash Accepted
                      </span>
                    )}
                  </div>

                  <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <a
                      href={`tel:${n.phone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="btn btn-secondary btn-sm"
                      style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Phone size={13} color="#15803d" /> Call: {n.phone}
                    </a>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectNursery(n.id);
                      }}
                      className="btn btn-primary btn-sm"
                      style={{ fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '5px 12px' }}
                    >
                      <span>View Products</span> <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
