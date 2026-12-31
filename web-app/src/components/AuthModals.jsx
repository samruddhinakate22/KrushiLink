import React, { useState } from 'react';
import { X, Lock, Mail, Phone, User, ShieldCheck, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

import { KrushiLinkLogo } from './KrushiLinkLogo';
import { LoginScreenView } from './LoginScreenView';

export const AuthModals = ({ isOpen, onClose, initialMode = 'login', onSuccess }) => {
  const { loginPassword, register, t, tError } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login', 'register'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Register form
  const [role, setRole] = useState('farmer'); // 'farmer' or 'seller'
  const [name, setName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [district, setDistrict] = useState('Nashik');
  const [businessName, setBusinessName] = useState('');
  const [licenseNo, setLicenseNo] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        name,
        phone: regPhone,
        email: regEmail,
        password: regPassword,
        role,
        district,
        state: 'Maharashtra',
        business_name: role === 'seller' ? businessName : undefined,
        license_no: role === 'seller' ? licenseNo : undefined,
      };
      const res = await register(payload);
      if (res.user) {
        onClose();
        if (onSuccess) onSuccess(res.user);
      }
    } catch (err) {
      setError(tError(err));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{ overflowY: 'auto', padding: '20px 10px' }}>
      <div
        className="modal-content"
        style={{
          maxWidth: '510px',
          padding: mode === 'login' ? '12px 18px 24px 18px' : '24px',
          borderRadius: '24px',
          backgroundColor: mode === 'login' ? '#f6fbf7' : '#ffffff',
          maxHeight: '94vh',
          overflowY: 'auto',
        }}
      >
        {mode === 'login' ? (
          <LoginScreenView
            isModal={true}
            onBack={onClose}
            onGoToSignUp={() => setMode('register')}
            onGoToForgotPassword={() => {
              alert(t('kisanHelpline'));
            }}
            onSuccessLogin={(userRole) => {
              onClose();
              if (onSuccess) onSuccess({ role: userRole });
            }}
          />
        ) : (
          <div>
            <div className="modal-header" style={{ alignItems: 'flex-start' }}>
              <div>
                <div style={{ marginBottom: '8px' }}>
                  <KrushiLinkLogo showSubtitle={false} />
                </div>
                <h3 className="modal-title">
                  {t('signup')}
                </h3>
                <p style={{ fontSize: '12px', color: '#64748b' }}>
                  {t('tagline')}
                </p>
              </div>
              <button className="modal-close-btn" onClick={onClose}>
                <X size={20} />
              </button>
            </div>

            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', padding: '10px 14px', borderRadius: '8px', color: '#b91c1c', fontSize: '13px', marginBottom: '16px' }}>
                {error}
              </div>
            )}
          <form onSubmit={handleRegister}>
            {/* Role Selector */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
              <button
                type="button"
                onClick={() => setRole('farmer')}
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  border: role === 'farmer' ? '2px solid #15803d' : '1px solid #cbd5e1',
                  background: role === 'farmer' ? '#f0fdf4' : '#ffffff',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>🌾 {t('roleFarmer')}</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>{t('fruitSaplings')}</div>
              </button>

              <button
                type="button"
                onClick={() => setRole('seller')}
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  border: role === 'seller' ? '2px solid #15803d' : '1px solid #cbd5e1',
                  background: role === 'seller' ? '#f0fdf4' : '#ffffff',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>🏪 {t('roleSellerFull')}</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>{t('seeds')}</div>
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">{t('fullNameLabel')}:</label>
              <input
                type="text"
                required
                className="form-control"
                placeholder={t('fullNamePlaceholder')}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('mobileNumberLabel')}:</label>
              <input
                type="text"
                required
                className="form-control"
                placeholder={t('mobileNumberPlaceholder')}
                autoComplete="tel"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('emailLabel')}:</label>
              <input
                type="email"
                required
                className="form-control"
                placeholder={t('registeredEmailPlaceholder')}
                autoComplete="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('newPasswordLabel')}:</label>
              <input
                type="password"
                required
                className="form-control"
                placeholder=""
                autoComplete="new-password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
              />
            </div>

            {role === 'seller' && (
              <>
                <div className="form-group">
                  <label className="form-label">{t('roleAgriShopTitle')}:</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder=""
                    autoComplete="organization"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('licenseNo')}:</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder=""
                    autoComplete="off"
                    value={licenseNo}
                    onChange={(e) => setLicenseNo(e.target.value)}
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '12px' }}
            >
              {loading ? <Loader2 size={16} className="spin" /> : t('registerBtn')}
            </button>

            <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: '#64748b' }}>
              {t('alreadyHaveAccountQuestion')}{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                style={{ color: '#15803d', fontWeight: '700' }}
              >
                {t('login')}
              </button>
            </div>
          </form>
        </div>
      )}
      </div>
    </div>
  );
};
