import React, { useState, useEffect } from 'react';
import {
  Package, Truck, Clock, ShieldCheck, MapPin, CheckCircle2,
  AlertCircle, ArrowRight, Star, RefreshCw
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { LiveTrackingMapModal } from './LiveTrackingMapModal';

export const MyOrdersView = ({ onTrackOrder, onGoToLogin, onGoToCatalog }) => {
  const { user, language, t } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderForTracking, setSelectedOrderForTracking] = useState(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      if (onGoToLogin) {
        onGoToLogin();
      }
      return;
    }
    loadOrders();
  }, [user]);

  const loadOrders = async () => {
    if (!user?.id) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await apiService.getUserOrders(user.id);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn('Orders load error:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="card" style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
        <Package size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
        <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#1e293b' }}>
          {language === 'mr' ? 'ऑर्डर्स पाहण्यासाठी साइन इन करा' : language === 'hi' ? 'ऑर्डर्स देखने के लिए साइन इन करें' : 'Sign In to View Your Orders'}
        </h3>
        <p style={{ fontSize: '14px', marginTop: '6px', marginBottom: '20px' }}>
          {language === 'mr' ? 'कृपया आपल्या ऑर्डर्स पाहण्यासाठी खात्यात लॉग इन करा.' : language === 'hi' ? 'कृपया अपने ऑर्डर देखने के लिए खाते में लॉगिन करें।' : 'Please sign in to your account to view your bookings and tracking.'}
        </p>
        {onGoToLogin && (
          <button
            onClick={onGoToLogin}
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            {t('login')}
          </button>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package size={24} /> {t('myOrders')} (माझे ऑर्डर्स)
          </h2>
          <p style={{ fontSize: '13px', color: '#64748b' }}>
            All bookings backed by 100% Kisan Escrow Deposit Guarantee with Live Delivery Tracking
          </p>
        </div>

        <button onClick={loadOrders} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <RefreshCw size={14} /> Refresh Real-Time
        </button>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
          Loading your verified bookings...
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
          <Package size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
          <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#334155' }}>
            {language === 'mr' ? 'कोणतीही सक्रिय नोंदणी आढळली नाही' : language === 'hi' ? 'कोई सक्रिय बुकिंग नहीं मिली' : 'No active bookings found'}
          </h4>
          <p style={{ fontSize: '14px', marginTop: '6px' }}>
            {language === 'mr' ? 'कॅटलॉगमधून प्रमाणित रोपे एक्सप्लोर करा किंवा आमच्या एआय पीक सल्लागाराचा वापर करा.' : language === 'hi' ? 'कैटलॉग से प्रमाणित पौधे देखें या हमारे एआई फसल सलाहकार का उपयोग करें।' : 'Explore certified saplings in the catalog or try our AI Crop Recommendation.'}
          </p>
          {onGoToCatalog && (
            <button
              onClick={onGoToCatalog}
              className="btn btn-secondary btn-sm"
              style={{ marginTop: '16px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <ArrowRight size={14} /> {t('catalog')}
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {orders.map((ord) => (
            <div
              key={ord.id}
              className="card"
              style={{
                padding: '20px',
                borderLeft: ord.status === 'Dispatched' ? '4px solid #0284c7' : ord.status === 'Delivered' ? '4px solid #16a34a' : '4px solid #f59e0b',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a' }}>
                      Order #{ord.order_number || `KL-${ord.id}`}
                    </span>
                    <span className={`badge ${
                      ord.status === 'New Order' ? 'badge-amber' :
                      ord.status === 'Dispatched' ? 'badge-blue' :
                      ord.status === 'Delivered' ? 'badge-green' : 'badge-purple'
                    }`}>
                      {ord.status}
                    </span>
                    <span className="badge badge-green" style={{ fontSize: '10px' }}>
                      <ShieldCheck size={11} /> Escrow Protected
                    </span>
                  </div>

                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#15803d', marginTop: '2px' }}>
                    {ord.crop_name} {ord.variety ? `(${ord.variety})` : ''}
                  </h3>

                  <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>
                    Quantity: <strong>{ord.quantity} saplings/units</strong> • Delivery District: <strong>{ord.delivery_district || 'Nashik'}</strong>
                  </div>

                  <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '6px' }}>
                    <MapPin size={13} color="#15803d" /> Destination: {ord.delivery_address}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a' }}>
                    ₹{ord.total_amount}
                  </div>
                  <div style={{ fontSize: '12px', color: '#15803d', fontWeight: '600', marginTop: '2px' }}>
                    Advance Escrow Paid: ₹{ord.advance_escrow_paid || Math.round(ord.total_amount * 0.2)}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                    Booked on: {new Date(ord.created_at || Date.now()).toLocaleDateString()}
                  </div>

                  {/* Buttons */}
                  <div style={{ display: 'flex', gap: '8px', marginTop: '14px', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => setSelectedOrderForTracking(ord)}
                      className="btn btn-primary btn-sm"
                      style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Truck size={14} /> Live Track on OpenStreetMap
                    </button>
                  </div>
                </div>
              </div>

              {/* Progress Steps */}
              <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid #f1f5f9', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', textAlign: 'center', fontSize: '12px' }}>
                <div style={{ color: '#15803d', fontWeight: '700' }}>
                  ✓ Order Booked
                </div>
                <div style={{ color: ['Processing', 'Ready for Pickup', 'Dispatched', 'Delivered'].includes(ord.status) ? '#15803d' : '#94a3b8', fontWeight: '700' }}>
                  {['Processing', 'Ready for Pickup', 'Dispatched', 'Delivered'].includes(ord.status) ? '✓ Root Inspected' : 'Root Inspection'}
                </div>
                <div style={{ color: ['Dispatched', 'Delivered'].includes(ord.status) ? '#0284c7' : '#94a3b8', fontWeight: '700' }}>
                  {['Dispatched', 'Delivered'].includes(ord.status) ? '🚚 In Cold-Chain Transit' : 'Transit'}
                </div>
                <div style={{ color: ord.status === 'Delivered' ? '#16a34a' : '#94a3b8', fontWeight: '700' }}>
                  {ord.status === 'Delivered' ? '★ Farm Delivered' : 'Farm Delivery'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Live Map Modal */}
      <LiveTrackingMapModal
        isOpen={Boolean(selectedOrderForTracking)}
        onClose={() => setSelectedOrderForTracking(null)}
        order={selectedOrderForTracking}
      />
    </div>
  );
};
