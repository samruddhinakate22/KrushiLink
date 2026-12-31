import React, { useState, useEffect } from 'react';
import {
  Package, Truck, Clock, ShieldCheck, MapPin, CheckCircle2,
  AlertCircle, ArrowRight, Star, RefreshCw
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { LiveTrackingMapModal } from './LiveTrackingMapModal';

export const MyOrdersView = ({ onTrackOrder, onGoToLogin, onGoToCatalog }) => {
  const { user, t, tStatus, tLocation, formatDate, formatNumber } = useAuth();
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
          {t('fc_signInToViewOrders')}
        </h3>
        <p style={{ fontSize: '14px', marginTop: '6px', marginBottom: '20px' }}>
          {t('fc_signInToViewOrdersDesc')}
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
            <Package size={24} /> {t('myOrders')}
          </h2>
          <p style={{ fontSize: '13px', color: '#64748b' }}>
            {t('fc_ordersEscrowSubtitle')}
          </p>
        </div>

        <button onClick={loadOrders} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <RefreshCw size={14} /> {t('fc_refreshRealTime')}
        </button>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
          {t('fc_loadingBookings')}
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
          <Package size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
          <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#334155' }}>
            {t('fc_noActiveBookings')}
          </h4>
          <p style={{ fontSize: '14px', marginTop: '6px' }}>
            {t('fc_noActiveBookingsDesc')}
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
                      {t('fc_orderNumberLabel', { num: ord.order_number || `KL-${ord.id}` })}
                    </span>
                    <span className={`badge ${
                      ord.status === 'New Order' ? 'badge-amber' :
                      ord.status === 'Dispatched' ? 'badge-blue' :
                      ord.status === 'Delivered' ? 'badge-green' : 'badge-purple'
                    }`}>
                      {ord.status === 'New Order' ? t('fc_statusNewOrder') : tStatus(ord.status)}
                    </span>
                    <span className="badge badge-green" style={{ fontSize: '10px' }}>
                      <ShieldCheck size={11} /> {t('fc_escrowProtected')}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#15803d', marginTop: '2px' }}>
                    {ord.crop_name} {ord.variety ? `(${ord.variety})` : ''}
                  </h3>

                  <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>
                    {t('quantityLabel')}: <strong>{formatNumber(ord.quantity)} {t('fc_saplingsUnits')}</strong> • {t('fc_deliveryDistrict')}: <strong>{tLocation(ord.delivery_district || 'Nashik')}</strong>
                  </div>

                  <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '6px' }}>
                    <MapPin size={13} color="#15803d" /> {t('fc_destinationLabel')}: {ord.delivery_address}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a' }}>
                    ₹{formatNumber(ord.total_amount)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#15803d', fontWeight: '600', marginTop: '2px' }}>
                    {t('fc_advanceEscrowPaid')}: ₹{formatNumber(ord.advance_escrow_paid || Math.round(ord.total_amount * 0.2))}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                    {t('fc_bookedOn')}: {formatDate(ord.created_at || Date.now())}
                  </div>

                  {/* Buttons */}
                  <div style={{ display: 'flex', gap: '8px', marginTop: '14px', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => setSelectedOrderForTracking(ord)}
                      className="btn btn-primary btn-sm"
                      style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Truck size={14} /> {t('fc_liveTrackOsm')}
                    </button>
                  </div>
                </div>
              </div>

              {/* Progress Steps */}
              <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid #f1f5f9', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', textAlign: 'center', fontSize: '12px' }}>
                <div style={{ color: '#15803d', fontWeight: '700' }}>
                  ✓ {t('fc_stepOrderBooked')}
                </div>
                <div style={{ color: ['Processing', 'Ready for Pickup', 'Dispatched', 'Delivered'].includes(ord.status) ? '#15803d' : '#94a3b8', fontWeight: '700' }}>
                  {['Processing', 'Ready for Pickup', 'Dispatched', 'Delivered'].includes(ord.status) ? `✓ ${t('fc_stepRootInspected')}` : t('fc_stepRootInspection')}
                </div>
                <div style={{ color: ['Dispatched', 'Delivered'].includes(ord.status) ? '#0284c7' : '#94a3b8', fontWeight: '700' }}>
                  {['Dispatched', 'Delivered'].includes(ord.status) ? `🚚 ${t('fc_stepInTransit')}` : t('fc_stepTransit')}
                </div>
                <div style={{ color: ord.status === 'Delivered' ? '#16a34a' : '#94a3b8', fontWeight: '700' }}>
                  {ord.status === 'Delivered' ? `★ ${t('fc_stepFarmDelivered')}` : t('fc_stepFarmDelivery')}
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
