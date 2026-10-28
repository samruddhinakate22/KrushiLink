import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Star, Phone, ShieldCheck, MapPin, Store, Navigation, ArrowRight, ArrowLeft } from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { isNurseryCenter } from '../constants/categoryClassifier';

const nurseryPinIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export const NearbyNurseriesMap = ({ onSelectNursery, onBack }) => {
  const { selectedDistrict, t } = useAuth();
  const [nurseries, setNurseries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [districtFilter, setDistrictFilter] = useState(selectedDistrict || 'All');

  useEffect(() => {
    loadNurseries();
  }, [districtFilter]);

  const loadNurseries = async () => {
    setLoading(true);
    try {
      const data = await apiService.getNurseries(districtFilter === 'All' ? '' : districtFilter);
      const classified = Array.isArray(data) ? data.filter(isNurseryCenter) : [];
      setNurseries(classified.length > 0 ? classified : (Array.isArray(data) ? data : []));
    } finally {
      setLoading(false);
    }
  };

  // Center coordinate around Maharashtra
  const defaultCenter = [19.9975, 74.0000];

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

      {/* Filter and stats banner */}
      <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={22} /> {t('nearbyNurseries')}
          </h2>
          <p style={{ fontSize: '13px', color: '#64748b' }}>
            Interactive OpenStreetMap of ICAR & Govt. Certified Plant Nurseries & Grafting Centers across Maharashtra
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: '#475569' }}>Filter District:</label>
          <select
            className="form-control"
            style={{ width: 'auto', padding: '6px 12px', fontSize: '13px' }}
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
          >
            <option value="All">All Districts (सर्व जिल्हे)</option>
            <option value="Nashik">Nashik (नाशिक)</option>
            <option value="Pune">Pune (पुणे)</option>
            <option value="Solapur">Solapur (सोलापूर)</option>
            <option value="Ratnagiri">Ratnagiri (रत्नागिरी)</option>
            <option value="Kolhapur">Kolhapur (कोल्हापूर)</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Map & List Side by Side */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '20px', minHeight: '520px' }}>
        {/* Leaflet OSM Map */}
        <div className="card" style={{ padding: '4px', overflow: 'hidden', height: '100%', minHeight: '480px' }}>
          <MapContainer
            center={defaultCenter}
            zoom={8}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%', minHeight: '480px', borderRadius: '12px' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {nurseries.map((n) => {
              const lat = n.latitude || (20.0 + (Math.sin(Number(n.id) || 1) * 0.5));
              const lng = n.longitude || (73.9 + (Math.cos(Number(n.id) || 1) * 0.5));

              return (
                <Marker key={n.id} position={[lat, lng]} icon={nurseryPinIcon}>
                  <Popup>
                    <div style={{ padding: '4px', maxWidth: '240px' }}>
                      <span className="badge badge-green" style={{ fontSize: '10px', marginBottom: '4px' }}>
                        {n.audit_badge || 'Govt. Certified'}
                      </span>
                      <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', margin: '4px 0' }}>
                        {n.name_mr || n.name}
                      </h4>
                      <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                        {n.speciality}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', borderTop: '1px solid #f1f5f9', paddingTop: '6px' }}>
                        <span style={{ fontSize: '12px', fontWeight: '700', color: '#b45309', display: 'flex', alignItems: 'center', gap: '2px' }}>
                          <Star size={13} fill="#f59e0b" color="#f59e0b" /> {n.rating || 4.9}
                        </span>
                        <button
                          onClick={() => onSelectNursery(n.id)}
                          style={{
                            background: '#15803d',
                            color: '#ffffff',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: '600'
                          }}
                        >
                          View Center
                        </button>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>

        {/* Nursery Cards List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '550px', overflowY: 'auto', paddingRight: '4px' }}>
          {nurseries.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
              No nurseries found for selected district.
            </div>
          ) : (
            nurseries.map((n) => (
              <div
                key={n.id}
                className="card"
                style={{
                  padding: '16px',
                  cursor: 'pointer',
                  borderLeft: '4px solid #15803d',
                  transition: 'all 0.2s ease',
                }}
                onClick={() => onSelectNursery(n.id)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                  <div>
                    <span className="badge badge-green" style={{ fontSize: '10px', marginBottom: '4px' }}>
                      <ShieldCheck size={11} /> {n.audit_badge || 'MahaAgri Certified'}
                    </span>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>
                      {n.name_mr ? `${n.name_mr} (${n.name})` : n.name}
                    </h3>
                    <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                      <MapPin size={13} color="#15803d" /> {n.address || `${n.district}, Maharashtra`}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#fef3c7', padding: '2px 8px', borderRadius: '9999px', fontSize: '12px', fontWeight: '700', color: '#b45309' }}>
                      <Star size={13} fill="#f59e0b" color="#f59e0b" /> {n.rating || 4.8}
                    </div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                      ({n.review_count || 120} reviews)
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '12px', fontSize: '13px', color: '#334155', background: '#f8fafc', padding: '8px 12px', borderRadius: '6px' }}>
                  <strong>Speciality:</strong> {n.speciality}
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

                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#15803d', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    View Products <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
