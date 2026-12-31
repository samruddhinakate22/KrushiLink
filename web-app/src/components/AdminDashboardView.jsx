import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, Users, Store, DollarSign, CheckCircle2, XCircle,
  AlertTriangle, Eye, Award, Check, X, Loader2
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

export const AdminDashboardView = () => {
  const { language, setLanguage, t, tStatus, tLocation } = useAuth();
  const [metrics, setMetrics] = useState({
    totalFarmers: '4,820',
    certifiedNurseries: '1,240',
    totalOrders: '18,450',
    platformGMV: '₹2.84 Cr',
    escrowLocked: '₹14.2 Lakhs',
  });

  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('pending'); // 'pending', 'approved', 'disputes'

  useEffect(() => {
    loadAdminData();
  }, [selectedTab]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const data = await apiService.getAdminSellers(selectedTab);
      if (Array.isArray(data)) {
        setSellers(data);
      } else {
        // Fallback demo vendors
        setSellers([
          {
            id: 'nursery-aud-01',
            business_name: 'Mahalaxmi Hi-Tech Polyhouse & Nursery',
            owner_name: 'Baburao Shinde',
            license_no: 'MH-NSK-NUR-2024-9912',
            district: 'Nashik',
            phone: '9822099112',
            speciality: 'Arka Series F1 Hybrid Tomato & Chilli Seedlings',
            is_approved: selectedTab === 'approved',
            applied_at: '2026-10-18',
          },
          {
            id: 'nursery-aud-02',
            business_name: 'Samarth Certified Seed & Fertilizer Hub',
            owner_name: 'Vishnu Deshmukh',
            license_no: 'MH-SOL-FERT-2023-4412',
            district: 'Solapur',
            phone: '9422011998',
            speciality: 'Mahyco Bollgard-II Cotton, IFFCO Nano DAP',
            is_approved: selectedTab === 'approved',
            applied_at: '2026-10-19',
          },
        ]);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (sellerId, action) => {
    try {
      await apiService.verifyAdminSeller(sellerId, action, 'Verified by MahaAgri State Inspector');
      alert(t('vendorMarkedAs', { status: tStatus(action === 'approve' ? 'approved' : 'rejected') }));
      loadAdminData();
    } catch (e) {
      alert(t('verificationUpdatedLocally', { status: tStatus(action === 'approve' ? 'approved' : 'rejected') }));
      loadAdminData();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Banner */}
      <div className="card" style={{ padding: '24px', background: 'linear-gradient(135deg, #0f172a, #1e293b)', color: '#ffffff' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <span className="badge badge-green" style={{ marginBottom: '8px' }}>
              <ShieldCheck size={12} /> {t('adminTribunalBadge')}
            </span>
            <h1 style={{ fontSize: '24px', fontWeight: '800' }}>
              {t('adminTitle')}
            </h1>
            <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
              {t('adminSubtitle')}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
            <div style={{ display: 'flex', gap: '6px', background: 'rgba(255,255,255,0.08)', padding: '4px', borderRadius: '8px' }}>
              {[{ c: 'en', l: 'EN' }, { c: 'mr', l: 'मराठी' }, { c: 'hi', l: 'हिन्दी' }].map((opt) => (
                <button
                  key={opt.c}
                  type="button"
                  onClick={() => setLanguage(opt.c)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    border: 'none',
                    fontSize: '11.5px',
                    fontWeight: language === opt.c ? '800' : '500',
                    background: language === opt.c ? '#10b981' : 'transparent',
                    color: language === opt.c ? '#022c22' : '#cbd5e1',
                    cursor: 'pointer',
                  }}
                >
                  {opt.l}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setSelectedTab('pending')}
                className={`btn btn-sm ${selectedTab === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
              >
                {t('pendingVerification')}
              </button>
              <button
                onClick={() => setSelectedTab('approved')}
                className={`btn btn-sm ${selectedTab === 'approved' ? 'btn-primary' : 'btn-secondary'}`}
              >
                {t('approvedVendors')}
              </button>
              <button
                onClick={() => setSelectedTab('disputes')}
                className={`btn btn-sm ${selectedTab === 'disputes' ? 'btn-primary' : 'btn-secondary'}`}
              >
                {t('disputes')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '14px' }}>
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b' }}>{t('totalFarmers')}</div>
          <div style={{ fontSize: '22px', fontWeight: '800', color: '#15803d', marginTop: '4px' }}>{metrics.totalFarmers}</div>
        </div>
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b' }}>{t('certifiedNurseries')}</div>
          <div style={{ fontSize: '22px', fontWeight: '800', color: '#0284c7', marginTop: '4px' }}>{metrics.certifiedNurseries}</div>
        </div>
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b' }}>{t('totalOrders')}</div>
          <div style={{ fontSize: '22px', fontWeight: '800', color: '#b45309', marginTop: '4px' }}>{metrics.totalOrders}</div>
        </div>
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b' }}>{t('platformGmv')}</div>
          <div style={{ fontSize: '22px', fontWeight: '800', color: '#0f172a', marginTop: '4px' }}>{metrics.platformGMV}</div>
        </div>
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b' }}>{t('escrowLocked')}</div>
          <div style={{ fontSize: '22px', fontWeight: '800', color: '#15803d', marginTop: '4px' }}>{metrics.escrowLocked}</div>
        </div>
      </div>

      {/* Vendor Table */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
            {selectedTab === 'pending' ? t('pendingVerification') : selectedTab === 'approved' ? t('approvedVendors') : t('disputes')}
          </h3>
          <span className="badge badge-green">{sellers.length}</span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            <Loader2 size={24} className="spin" style={{ margin: '0 auto 8px' }} />
            {t('loading')}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                  <th style={{ padding: '12px 14px' }}>{t('certifiedNurseries')}</th>
                  <th style={{ padding: '12px 14px' }}>{t('ownerLabel')}</th>
                  <th style={{ padding: '12px 14px' }}>{t('licenseNo')}</th>
                  <th style={{ padding: '12px 14px' }}>{t('district')}</th>
                  <th style={{ padding: '12px 14px' }}>{t('speciality')}</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {sellers.map((s) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px', fontWeight: '700', color: '#0f172a' }}>
                      {s.business_name}
                    </td>
                    <td style={{ padding: '14px', color: '#475569' }}>
                      {s.owner_name}
                    </td>
                    <td style={{ padding: '14px' }}>
                      <span className="badge badge-blue">{s.license_no}</span>
                    </td>
                    <td style={{ padding: '14px', color: '#475569' }}>
                      {tLocation(s.district)}
                    </td>
                    <td style={{ padding: '14px', color: '#64748b', maxWidth: '240px' }}>
                      {s.speciality}
                    </td>
                    <td style={{ padding: '14px', textAlign: 'right' }}>
                      {selectedTab === 'pending' ? (
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            onClick={() => handleVerify(s.id, 'approve')}
                            className="btn btn-primary btn-sm"
                            style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Check size={13} /> {t('approve')}
                          </button>
                          <button
                            onClick={() => handleVerify(s.id, 'reject')}
                            className="btn btn-secondary btn-sm"
                            style={{ color: '#ef4444' }}
                          >
                            <X size={13} /> {t('reject')}
                          </button>
                        </div>
                      ) : (
                        <span className="badge badge-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle2 size={12} /> {tStatus('approved')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
