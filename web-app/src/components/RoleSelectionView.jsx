import React from 'react';
import {
  ArrowLeft, ShieldCheck, TrendingUp, Truck, Store,
  Package, Smartphone, Users, AlertTriangle, Lock, ArrowRight,
  Sprout, Award, Calendar, CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { IoniconsLeaf } from './KrushiLinkLogo';

/**
 * RoleSelectionView
 * Displays exactly three roles for registration:
 * 1. Farmer / शेतकरी
 * 2. Agri Shop Seller / कृषी सेवा केंद्र
 * 3. Nursery Owner / प्रमाणित रोपवाटिका मालक
 * Each role navigates to its designated registration route without bypassing authentication.
 */
export const RoleSelectionView = ({
  onBack,
  onSelectFarmer,
  onSelectSeller,
  onSelectNursery,
  onProceedWithRoles,
  onGoToLogin,
}) => {
  const { language, setLanguage, t } = useAuth();
  const [selectedRoles, setSelectedRoles] = React.useState([]);
  const [primaryRole, setPrimaryRole] = React.useState(null);

  const toggleRole = (roleKey) => {
    setSelectedRoles((prev) => {
      let updated;
      if (prev.includes(roleKey)) {
        updated = prev.filter((r) => r !== roleKey);
        if (primaryRole === roleKey) {
          setPrimaryRole(updated[0] || null);
        }
      } else {
        updated = [...prev, roleKey];
        if (!primaryRole) {
          setPrimaryRole(roleKey);
        }
      }
      return updated;
    });
  };

  const handleStartRegistration = (roleKey) => {
    const roles = selectedRoles.includes(roleKey)
      ? selectedRoles
      : [...selectedRoles, roleKey];
    const prime = roleKey;
    if (onProceedWithRoles) {
      onProceedWithRoles(prime, roles);
    } else {
      if (prime === 'farmer') onSelectFarmer && onSelectFarmer();
      else if (prime === 'seller') onSelectSeller && onSelectSeller();
      else if (prime === 'nursery') onSelectNursery && onSelectNursery();
    }
  };

  const handleProceedSticky = () => {
    const prime = primaryRole || selectedRoles[0] || 'farmer';
    handleStartRegistration(prime);
  };

  return (
    <div
      className="krushilink-role-selection-page"
      style={{
        backgroundColor: '#f8fafc',
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Top App Bar */}
      <header
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            padding: '14px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          {/* Back Button */}
          <button
            onClick={onBack}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              backgroundColor: '#f1f5f9',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#0f172a',
              transition: 'background 0.2s',
            }}
            title="Back to Landing Page"
          >
            <ArrowLeft size={20} />
          </button>

          {/* Center Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(5, 150, 105, 0.25)',
              }}
            >
              <IoniconsLeaf size={18} color="#ffffff" />
            </div>
            <div>
              <div style={{ fontSize: '18px', fontWeight: '900', color: '#064e3b', letterSpacing: '-0.3px', lineHeight: '1.2' }}>
                KrushiLink
              </div>
              <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#059669' }}>
                {language === 'mr' ? 'शेतकरी व कृषी सेवा केंद्र' : language === 'hi' ? 'किसान व कृषि सेवा केंद्र' : 'Farmers & Agri Centers'}
              </div>
            </div>
          </div>

          {/* Language Selector Pill */}
          <div
            style={{
              display: 'flex',
              backgroundColor: '#eef8f2',
              borderRadius: '20px',
              padding: '3px',
              border: '1px solid #ccebd7',
              gap: '2px',
            }}
          >
            <button
              onClick={() => setLanguage('en')}
              style={{
                padding: '5px 12px',
                borderRadius: '16px',
                border: 'none',
                fontSize: '11.5px',
                fontWeight: '700',
                cursor: 'pointer',
                backgroundColor: language === 'en' ? '#059669' : 'transparent',
                color: language === 'en' ? '#ffffff' : '#065f46',
                transition: 'all 0.2s',
              }}
            >
              English
            </button>
            <button
              onClick={() => setLanguage('mr')}
              style={{
                padding: '5px 12px',
                borderRadius: '16px',
                border: 'none',
                fontSize: '11.5px',
                fontWeight: '700',
                cursor: 'pointer',
                backgroundColor: language === 'mr' ? '#059669' : 'transparent',
                color: language === 'mr' ? '#ffffff' : '#065f46',
                transition: 'all 0.2s',
              }}
            >
              मराठी
            </button>
            <button
              onClick={() => setLanguage('hi')}
              style={{
                padding: '5px 12px',
                borderRadius: '16px',
                border: 'none',
                fontSize: '11.5px',
                fontWeight: '700',
                cursor: 'pointer',
                backgroundColor: language === 'hi' ? '#059669' : 'transparent',
                color: language === 'hi' ? '#ffffff' : '#065f46',
                transition: 'all 0.2s',
              }}
            >
              हिंदी
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        style={{
          maxWidth: '1240px',
          margin: '0 auto',
          padding: '36px 20px 60px 20px',
          width: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Step Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            borderRadius: '20px',
            padding: '5px 14px',
            marginBottom: '12px',
          }}
        >
          <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#065f46' }}>
            {t('roleStepBadge')}
          </span>
        </div>

        {/* Headline */}
        <h1
          style={{
            fontSize: 'clamp(24px, 3.2vw, 34px)',
            fontWeight: '900',
            color: '#0f172a',
            textAlign: 'center',
            letterSpacing: '-0.5px',
            margin: '0 0 8px 0',
            wordBreak: 'break-word',
          }}
        >
          {t('roleHeading')}
        </h1>
        <p
          style={{
            fontSize: '14px',
            color: '#475569',
            textAlign: 'center',
            maxWidth: '680px',
            margin: '0 0 28px 0',
            lineHeight: '1.5',
            wordBreak: 'break-word',
          }}
        >
          {language === 'mr'
            ? 'तुम्ही एकापेक्षा जास्त रोल्स (उदा. रोपवाटिका + कृषी केंद्र) निवडू शकता. पहिल्या रोलची नोंदणी झाल्यावर थेट डॅशबोर्डवरून दुसऱ्या रोलची नोंदणी पूर्ण करता येईल.'
            : 'You can select multiple roles (e.g. Nursery + Agri Shop). Complete your primary role registration first, then switch & setup remaining roles right from your dashboard.'}
        </p>

        {/* Multi-role selection summary if multiple selected */}
        {selectedRoles.length > 1 && (
          <div
            style={{
              width: '100%',
              maxWidth: '900px',
              backgroundColor: '#022C22',
              color: '#ffffff',
              borderRadius: '18px',
              padding: '16px 22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              boxShadow: '0 8px 24px rgba(2, 44, 34, 0.25)',
              marginBottom: '26px',
              flexWrap: 'wrap'
            }}
          >
            <div>
              <div style={{ fontSize: '14.5px', fontWeight: '800', color: '#6ee7b7' }}>
                {selectedRoles.length} {language === 'mr' ? 'रोल्स निवडले' : 'Roles Selected'}: {selectedRoles.map((r) => r === 'nursery' ? (language === 'mr' ? 'रोपवाटिका' : 'Nursery Owner') : r === 'seller' ? (language === 'mr' ? 'कृषी केंद्र' : 'Agri Shop') : (language === 'mr' ? 'शेतकरी' : 'Farmer')).join(' + ')}
              </div>
              <div style={{ fontSize: '12px', color: '#a7f3d0', marginTop: '2px' }}>
                {language === 'mr' ? 'पहिली नोंदणी' : 'Primary Registration'}: <strong>{primaryRole === 'nursery' ? (language === 'mr' ? 'रोपवाटिका' : 'Nursery Owner') : primaryRole === 'seller' ? (language === 'mr' ? 'कृषी केंद्र' : 'Agri Shop') : (language === 'mr' ? 'शेतकरी' : 'Farmer')}</strong>.
              </div>
            </div>
            <button
              onClick={handleProceedSticky}
              style={{
                backgroundColor: '#10B981',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '11px 20px',
                fontSize: '13.5px',
                fontWeight: '800',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)'
              }}
            >
              <span>{language === 'mr' ? 'नोंदणी सुरू करा' : 'Proceed to Registration'}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* 3-Column Responsive Card Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '24px',
            width: '100%',
            marginBottom: '32px',
          }}
        >
          {/* ================= CARD 1: FARMER ================= */}
          <div
            onClick={() => toggleRole('farmer')}
            style={{
              backgroundColor: selectedRoles.includes('farmer') ? '#f0fdf4' : '#ffffff',
              borderRadius: '24px',
              padding: '24px',
              border: selectedRoles.includes('farmer') ? '2.5px solid #059669' : '1.5px solid #d1fae5',
              boxShadow: selectedRoles.includes('farmer') ? '0 8px 24px rgba(5, 150, 105, 0.22)' : '0 6px 20px rgba(5, 150, 105, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
              position: 'relative'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 12px 28px rgba(5, 150, 105, 0.16)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = selectedRoles.includes('farmer') ? '0 8px 24px rgba(5, 150, 105, 0.22)' : '0 6px 20px rgba(5, 150, 105, 0.08)';
            }}
          >
            {/* Top Badge */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span
                style={{
                  backgroundColor: '#ecfdf5',
                  color: '#065f46',
                  fontSize: '11px',
                  fontWeight: '800',
                  padding: '4px 10px',
                  borderRadius: '12px',
                }}
              >
                {t('roleFarmerTag')}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {selectedRoles.includes('farmer') ? (
                  <span
                    style={{
                      backgroundColor: '#059669',
                      color: '#ffffff',
                      fontSize: '11px',
                      fontWeight: '800',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <CheckCircle2 size={12} />
                    {primaryRole === 'farmer' ? (language === 'mr' ? 'पहिली नोंदणी' : 'Primary') : (language === 'mr' ? 'निवडले' : 'Selected')}
                  </span>
                ) : (
                  <span
                    style={{
                      backgroundColor: '#f1f5f9',
                      color: '#64748b',
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '4px 8px',
                      borderRadius: '12px',
                    }}
                  >
                    + {language === 'mr' ? 'निवडा' : 'Select'}
                  </span>
                )}
              </div>
            </div>

            {/* Illustration Icon */}
            <div
              style={{
                width: '100%',
                height: '110px',
                borderRadius: '16px',
                backgroundColor: '#ecfdf5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '18px',
                border: '1px solid #a7f3d0',
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: '#059669',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)',
                }}
              >
                <Sprout size={28} color="#ffffff" />
              </div>
            </div>

            {/* Role Title */}
            <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0' }}>
              {t('roleFarmerTitle')}
            </h2>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 18px 0', lineHeight: '1.45' }}>
              {t('roleFarmerSubtitle')}
            </p>

            {/* Feature Checklist */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <ShieldCheck size={16} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ fontSize: '12.5px', color: '#334155', lineHeight: '1.4' }}>
                  {t('roleFarmerFeature1')}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <TrendingUp size={16} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ fontSize: '12.5px', color: '#334155', lineHeight: '1.4' }}>
                  {t('roleFarmerFeature2')}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <Truck size={16} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ fontSize: '12.5px', color: '#334155', lineHeight: '1.4' }}>
                  {t('roleFarmerFeature3')}
                </span>
              </div>
            </div>

            {/* Continue Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleStartRegistration('farmer');
              }}
              style={{
                width: '100%',
                backgroundColor: '#059669',
                color: '#ffffff',
                border: 'none',
                borderRadius: '14px',
                padding: '14px 20px',
                fontSize: '14.5px',
                fontWeight: '800',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(5, 150, 105, 0.28)',
                transition: 'background 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#047857')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#059669')}
            >
              <span>
                {selectedRoles.length > 1
                  ? (primaryRole === 'farmer' ? (language === 'mr' ? 'शेतकरी नोंदणी करा (पहिली) →' : 'Register First as Farmer →') : (language === 'mr' ? 'शेतकरी प्राथमिक निवडून नोंदणी करा →' : 'Set as Primary & Register →'))
                  : t('roleContinueFarmer')}
              </span>
              <ArrowRight size={18} />
            </button>
          </div>

          {/* ================= CARD 2: AGRI SHOP SELLER ================= */}
          <div
            onClick={() => toggleRole('seller')}
            style={{
              backgroundColor: selectedRoles.includes('seller') ? '#f0f9ff' : '#ffffff',
              borderRadius: '24px',
              padding: '24px',
              border: selectedRoles.includes('seller') ? '2.5px solid #0284c7' : '1.5px solid #bae6fd',
              boxShadow: selectedRoles.includes('seller') ? '0 8px 24px rgba(2, 132, 199, 0.22)' : '0 6px 20px rgba(2, 132, 199, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
              position: 'relative'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 12px 28px rgba(2, 132, 199, 0.16)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = selectedRoles.includes('seller') ? '0 8px 24px rgba(2, 132, 199, 0.22)' : '0 6px 20px rgba(2, 132, 199, 0.08)';
            }}
          >
            {/* Top Badge */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span
                style={{
                  backgroundColor: '#e0f2fe',
                  color: '#0369a1',
                  fontSize: '11px',
                  fontWeight: '800',
                  padding: '4px 10px',
                  borderRadius: '12px',
                }}
              >
                {t('roleAgriShopTag')}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {selectedRoles.includes('seller') ? (
                  <span
                    style={{
                      backgroundColor: '#0284c7',
                      color: '#ffffff',
                      fontSize: '11px',
                      fontWeight: '800',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <CheckCircle2 size={12} />
                    {primaryRole === 'seller' ? (language === 'mr' ? 'पहिली नोंदणी' : 'Primary') : (language === 'mr' ? 'निवडले' : 'Selected')}
                  </span>
                ) : (
                  <span
                    style={{
                      backgroundColor: '#f1f5f9',
                      color: '#64748b',
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '4px 8px',
                      borderRadius: '12px',
                    }}
                  >
                    + {language === 'mr' ? 'निवडा' : 'Select'}
                  </span>
                )}
              </div>
            </div>

            {/* Illustration Icon */}
            <div
              style={{
                width: '100%',
                height: '110px',
                borderRadius: '16px',
                backgroundColor: '#f0f9ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '18px',
                border: '1px solid #bae6fd',
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: '#0284c7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)',
                }}
              >
                <Store size={28} color="#ffffff" />
              </div>
            </div>

            {/* Role Title */}
            <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0' }}>
              {t('roleAgriShopTitle')}
            </h2>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 18px 0', lineHeight: '1.45' }}>
              {t('roleAgriShopSubtitle')}
            </p>

            {/* Feature Checklist */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <Package size={16} color="#0284c7" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ fontSize: '12.5px', color: '#334155', lineHeight: '1.4' }}>
                  {t('roleAgriShopFeature1')}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <Smartphone size={16} color="#0284c7" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ fontSize: '12.5px', color: '#334155', lineHeight: '1.4' }}>
                  {t('roleAgriShopFeature2')}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <Users size={16} color="#0284c7" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ fontSize: '12.5px', color: '#334155', lineHeight: '1.4' }}>
                  {t('roleAgriShopFeature3')}
                </span>
              </div>
            </div>

            {/* License Requirement Alert */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                backgroundColor: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: '12px',
                padding: '10px 12px',
                marginBottom: '16px',
                gap: '8px',
              }}
            >
              <AlertTriangle size={16} color="#b45309" style={{ flexShrink: 0, marginTop: '1px' }} />
              <div style={{ fontSize: '11px', color: '#92400e', lineHeight: '14px' }}>
                {t('roleVerificationRequired')}
              </div>
            </div>

            {/* Continue Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleStartRegistration('seller');
              }}
              style={{
                width: '100%',
                backgroundColor: '#0284c7',
                color: '#ffffff',
                border: 'none',
                borderRadius: '14px',
                padding: '14px 20px',
                fontSize: '14.5px',
                fontWeight: '800',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.28)',
                transition: 'background 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#0369a1')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#0284c7')}
            >
              <span>
                {selectedRoles.length > 1
                  ? (primaryRole === 'seller' ? (language === 'mr' ? 'कृषी केंद्र नोंदणी करा (पहिली) →' : 'Register First as Agri Shop →') : (language === 'mr' ? 'कृषी केंद्र प्राथमिक निवडून नोंदणी करा →' : 'Set as Primary & Register →'))
                  : t('roleContinueAgriShop')}
              </span>
              <ArrowRight size={18} />
            </button>
          </div>

          {/* ================= CARD 3: NURSERY OWNER ================= */}
          <div
            onClick={() => toggleRole('nursery')}
            style={{
              backgroundColor: selectedRoles.includes('nursery') ? '#fffbeb' : '#ffffff',
              borderRadius: '24px',
              padding: '24px',
              border: selectedRoles.includes('nursery') ? '2.5px solid #d97706' : '1.5px solid #fed7aa',
              boxShadow: selectedRoles.includes('nursery') ? '0 8px 24px rgba(217, 119, 6, 0.22)' : '0 6px 20px rgba(217, 119, 6, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
              position: 'relative'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 12px 28px rgba(217, 119, 6, 0.16)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = selectedRoles.includes('nursery') ? '0 8px 24px rgba(217, 119, 6, 0.22)' : '0 6px 20px rgba(217, 119, 6, 0.08)';
            }}
          >
            {/* Top Badge */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span
                style={{
                  backgroundColor: '#fef3c7',
                  color: '#b45309',
                  fontSize: '11px',
                  fontWeight: '800',
                  padding: '4px 10px',
                  borderRadius: '12px',
                }}
              >
                {t('roleNurseryTag')}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {selectedRoles.includes('nursery') ? (
                  <span
                    style={{
                      backgroundColor: '#d97706',
                      color: '#ffffff',
                      fontSize: '11px',
                      fontWeight: '800',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <CheckCircle2 size={12} />
                    {primaryRole === 'nursery' ? (language === 'mr' ? 'पहिली नोंदणी' : 'Primary') : (language === 'mr' ? 'निवडले' : 'Selected')}
                  </span>
                ) : (
                  <span
                    style={{
                      backgroundColor: '#f1f5f9',
                      color: '#64748b',
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '4px 8px',
                      borderRadius: '12px',
                    }}
                  >
                    + {language === 'mr' ? 'निवडा' : 'Select'}
                  </span>
                )}
              </div>
            </div>

            {/* Illustration Icon */}
            <div
              style={{
                width: '100%',
                height: '110px',
                borderRadius: '16px',
                backgroundColor: '#fffbeb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '18px',
                border: '1px solid #fde68a',
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: '#d97706',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(217, 119, 6, 0.3)',
                }}
              >
                <Award size={28} color="#ffffff" />
              </div>
            </div>

            {/* Role Title */}
            <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0' }}>
              {t('roleNurseryTitle')}
            </h2>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 18px 0', lineHeight: '1.45' }}>
              {t('roleNurserySubtitle')}
            </p>

            {/* Feature Checklist */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <CheckCircle2 size={16} color="#d97706" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ fontSize: '12.5px', color: '#334155', lineHeight: '1.4' }}>
                  {t('roleNurseryFeature1')}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <Calendar size={16} color="#d97706" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ fontSize: '12.5px', color: '#334155', lineHeight: '1.4' }}>
                  {t('roleNurseryFeature2')}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <ShieldCheck size={16} color="#d97706" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ fontSize: '12.5px', color: '#334155', lineHeight: '1.4' }}>
                  {t('roleNurseryFeature3')}
                </span>
              </div>
            </div>

            {/* Verification Alert */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                backgroundColor: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: '12px',
                padding: '10px 12px',
                marginBottom: '16px',
                gap: '8px',
              }}
            >
              <AlertTriangle size={16} color="#b45309" style={{ flexShrink: 0, marginTop: '1px' }} />
              <div style={{ fontSize: '11px', color: '#92400e', lineHeight: '14px' }}>
                {t('roleVerificationRequired')}
              </div>
            </div>

            {/* Continue Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleStartRegistration('nursery');
              }}
              style={{
                width: '100%',
                backgroundColor: '#d97706',
                color: '#ffffff',
                border: 'none',
                borderRadius: '14px',
                padding: '14px 20px',
                fontSize: '14.5px',
                fontWeight: '800',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(217, 119, 6, 0.28)',
                transition: 'background 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#b45309')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#d97706')}
            >
              <span>
                {selectedRoles.length > 1
                  ? (primaryRole === 'nursery' ? (language === 'mr' ? 'रोपवाटिका नोंदणी करा (पहिली) →' : 'Register First as Nursery →') : (language === 'mr' ? 'रोपवाटिका प्राथमिक निवडून नोंदणी करा →' : 'Set as Primary & Register →'))
                  : t('roleContinueNursery')}
              </span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* Admin Access Notice */}
        <div
          style={{
            maxWidth: '640px',
            width: '100%',
            backgroundColor: '#f1f5f9',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            marginBottom: '14px',
          }}
        >
          <Lock size={16} color="#475569" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '12px', color: '#475569', lineHeight: '16px' }}>
            {t('roleAdminNotice')}
          </div>
        </div>

        {/* Safety Protocol */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            borderRadius: '20px',
            padding: '6px 14px',
            marginBottom: '16px',
          }}
        >
          <ShieldCheck size={15} color="#059669" />
          <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#065f46' }}>
            {t('roleTrustProtocol')}
          </span>
        </div>

        {/* Footer Login Link */}
        <div style={{ fontSize: '13px', color: '#64748b' }}>
          {t('alreadyHaveAccountQuestion')}{' '}
          <button
            onClick={onGoToLogin}
            style={{
              background: 'none',
              border: 'none',
              color: '#059669',
              fontWeight: '800',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontSize: '13px',
            }}
          >
            {t('loginAction')}
          </button>
        </div>
      </main>
    </div>
  );
};

export default RoleSelectionView;
