import React, { useState } from 'react';
import { X, Lock, Mail, Phone, User, ShieldCheck, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

import { KrushiLinkLogo } from './KrushiLinkLogo';
import { LoginScreenView } from './LoginScreenView';

export const AuthModals = ({ isOpen, onClose, initialMode = 'login', onSuccess }) => {
  const { loginPassword, register, t } = useAuth();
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
      setError(err.message || 'Registration failed.');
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
              alert('Please contact KrushiLink Kisan Helpline 1800-233-0244 for instantaneous password reset PIN verification.');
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
                  Create Account / नवीन नोंदणी
                </h3>
                <p style={{ fontSize: '12px', color: '#64748b' }}>
                  KrushiLink Agrarian Registration • Verified & Encrypted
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
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>🌾 Farmer / शेतकरी</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>Buy saplings & inputs</div>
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
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>🏪 Nursery / Vendor</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>Sell plants & seeds</div>
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Full Name / पूर्ण नाव:</label>
              <input
                type="text"
                required
                className="form-control"
                placeholder=""
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mobile Number / मोबाईल नंबर:</label>
              <input
                type="text"
                required
                className="form-control"
                placeholder=""
                autoComplete="tel"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address / ईमेल:</label>
              <input
                type="email"
                required
                className="form-control"
                placeholder=""
                autoComplete="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password / पासवर्ड:</label>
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
                  <label className="form-label">Business / Shop Name:</label>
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
                  <label className="form-label">License Number / परवाना क्र.:</label>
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
              {loading ? <Loader2 size={16} className="spin" /> : 'Register & Start'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: '#64748b' }}>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                style={{ color: '#15803d', fontWeight: '700' }}
              >
                Sign In
              </button>
            </div>
          </form>
        </div>
      )}
      </div>
    </div>
  );
};
