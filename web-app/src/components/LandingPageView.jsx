import React from 'react';
import {
  ShieldCheck, ArrowRight, LogIn, Store, ArrowLeftRight,
  ShoppingBag, Sparkles, CheckCircle2, UserCheck, Shield,
  Sprout, ScanLine, PackageCheck, Users, Trees
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { KrushiLinkLogo } from './KrushiLinkLogo';
import { MarketplaceSection } from './MarketplaceSection';

/**
 * LandingPageView
 * Multilingual Responsive Web adaptation of mobile WelcomeScreen.tsx:
 * - Dynamic language support for English ('en'), Marathi ('mr'), Hindi ('hi')
 * - Immediately updates all text across the page when language changes
 * - Same logo, emblem & branding
 * - Main hero image: /assets/images/farmer_hero.png with verified network badge
 * - 3 core value cards (Discover shops, Compare products, Buy essentials)
 * - Explore KrushiLink Features section with 5 interactive feature cards
 * - Explore KrushiLink Marketplace section (Search, Browse Categories, Featured Nurseries, Popular Shops, Product Preview)
 * - 'How It Works' 3-step section for verified agro-commerce
 * - Primary CTA: navigates to Choose Your Role page
 * - Secondary CTA: opens Sign In modal
 */
export const LandingPageView = ({
  onGetStarted,
  onAlreadyHaveAccount,
  onNavigateMarketplace,
  onNavigateToNurseries,
  onNavigateToShops,
  onNavigateToDiseaseDetection,
  onNavigateToRecommendations,
  onNavigateToInventory,
  onNavigateToCatalog,
  onSelectNursery,
  onSelectProduct,
}) => {
  const { language, setLanguage, t } = useAuth();

  return (
    <div
      className="krushilink-landing-page"
      style={{
        backgroundColor: '#ffffff',
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Main Container */}
      <main style={{ flex: 1, maxWidth: '1280px', margin: '0 auto', padding: '36px 24px 60px 24px', width: '100%', boxSizing: 'border-box' }}>
        
        {/* Hero Section: Responsive Split */}
        <section
          className="hero-split-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            alignItems: 'center',
            gap: '40px',
            marginBottom: '48px',
          }}
        >
          {/* Left Text / Actions Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Mission Badge */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: '20px',
                padding: '6px 14px',
                alignSelf: 'flex-start',
              }}
            >
              <ShieldCheck size={16} color="#059669" />
              <span style={{ fontSize: '12px', fontWeight: '800', color: '#065f46' }}>
                {t('landingHeroBadge')}
              </span>
            </div>

            {/* Main Headline */}
            <h1
              style={{
                fontSize: 'clamp(28px, 4vw, 44px)',
                fontWeight: '900',
                color: '#0f172a',
                lineHeight: '1.2',
                letterSpacing: '-0.8px',
                margin: 0,
                wordBreak: 'break-word',
              }}
            >
              {t('landingHeroTitle')}
            </h1>

            {/* Sub Headline */}
            <p
              style={{
                fontSize: 'clamp(14px, 1.8vw, 17px)',
                color: '#475569',
                lineHeight: '1.6',
                margin: 0,
                maxWidth: '540px',
                wordBreak: 'break-word',
              }}
            >
              {t('landingHeroSubtitle')}
            </p>

            {/* Action Buttons Block */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px', maxWidth: '440px' }}>
              
              {/* Primary CTA: Get Started */}
              <button
                onClick={onGetStarted}
                className="krushilink-primary-cta"
                style={{
                  width: '100%',
                  backgroundColor: '#065f46',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '14px',
                  padding: '16px 24px',
                  fontSize: '16.5px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(6, 95, 70, 0.28)',
                  transition: 'transform 0.15s ease, background-color 0.2s ease, box-shadow 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#044e39';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 18px rgba(6, 95, 70, 0.35)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#065f46';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 14px rgba(6, 95, 70, 0.28)';
                }}
              >
                <span>{t('landingPrimaryCta')}</span>
                <ArrowRight size={20} />
              </button>

              {/* Micro-copy helper */}
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#64748b',
                  textAlign: 'center',
                  lineHeight: '1.4',
                }}
              >
                {t('landingMicroCopy')}
              </div>

              {/* Secondary Button: Already Have an Account */}
              <button
                onClick={onAlreadyHaveAccount}
                style={{
                  width: '100%',
                  backgroundColor: '#ffffff',
                  color: '#065f46',
                  border: '1.8px solid #065f46',
                  borderRadius: '14px',
                  padding: '14px 24px',
                  fontSize: '15px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s ease, transform 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#ecfdf5';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#ffffff';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <LogIn size={18} color="#065f46" />
                <span>{t('landingSecondaryCta')}</span>
              </button>
            </div>
          </div>

          {/* Right Image Column: Hero Farmer Banner with Floating Badge */}
          <div
            style={{
              position: 'relative',
              borderRadius: '24px',
              overflow: 'hidden',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.12)',
              backgroundColor: '#e2e8f0',
              maxHeight: '440px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src="/assets/images/farmer_hero.png"
              alt="Farmer in lush agricultural fields with wheat crop"
              style={{
                width: '100%',
                height: '100%',
                maxHeight: '440px',
                objectFit: 'cover',
                display: 'block',
              }}
            />

            {/* Verified Floating Badge (Matching Mobile WelcomeScreen) */}
            <div
              style={{
                position: 'absolute',
                bottom: '10px',
                left: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#ffffff',
                padding: '9px 18px',
                borderRadius: '22px',
                boxShadow: '0 4px 14px rgba(0, 0, 0, 0.18)',
                zIndex: 2,
              }}
            >
              <ShieldCheck size={18} color="#059669" />
              <span style={{ fontSize: '13px', fontWeight: '800', color: '#065f46' }}>
                {t('landingVerifiedNetwork')}
              </span>
            </div>
          </div>
        </section>

        {/* 3 Core Value Cards (Supported Product Features) */}
        <section style={{ marginTop: '16px', marginBottom: '48px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px',
            }}
          >
            {/* Card 1: Discover shops */}
            <div
              className="value-card"
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                backgroundColor: '#ffffff',
                borderRadius: '18px',
                padding: '22px 20px',
                border: '1px solid #edf2f7',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                gap: '16px',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(5, 150, 105, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
              }}
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  backgroundColor: '#e6f8ee',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: '#059669',
                }}
              >
                <Store size={24} color="#059669" />
              </div>
              <div style={{ flex: 1 }}>
                <h3
                  style={{
                    fontSize: '15.5px',
                    fontWeight: '800',
                    color: '#1e293b',
                    margin: '0 0 6px 0',
                    lineHeight: '1.35',
                  }}
                >
                  {t('landingCard1Title')}
                </h3>
                <p
                  style={{
                    fontSize: '13px',
                    color: '#64748b',
                    margin: 0,
                    lineHeight: '1.5',
                  }}
                >
                  {t('landingCard1Desc')}
                </p>
              </div>
            </div>

            {/* Card 2: Compare products & prices */}
            <div
              className="value-card"
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                backgroundColor: '#ffffff',
                borderRadius: '18px',
                padding: '22px 20px',
                border: '1px solid #edf2f7',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                gap: '16px',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(5, 150, 105, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
              }}
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  backgroundColor: '#e6f8ee',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: '#059669',
                }}
              >
                <ArrowLeftRight size={24} color="#059669" />
              </div>
              <div style={{ flex: 1 }}>
                <h3
                  style={{
                    fontSize: '15.5px',
                    fontWeight: '800',
                    color: '#1e293b',
                    margin: '0 0 6px 0',
                    lineHeight: '1.35',
                  }}
                >
                  {t('landingCard2Title')}
                </h3>
                <p
                  style={{
                    fontSize: '13px',
                    color: '#64748b',
                    margin: 0,
                    lineHeight: '1.5',
                  }}
                >
                  {t('landingCard2Desc')}
                </p>
              </div>
            </div>

            {/* Card 3: Buy essentials */}
            <div
              className="value-card"
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                backgroundColor: '#ffffff',
                borderRadius: '18px',
                padding: '22px 20px',
                border: '1px solid #edf2f7',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                gap: '16px',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(5, 150, 105, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
              }}
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  backgroundColor: '#e6f8ee',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: '#059669',
                }}
              >
                <ShoppingBag size={24} color="#059669" />
              </div>
              <div style={{ flex: 1 }}>
                <h3
                  style={{
                    fontSize: '15.5px',
                    fontWeight: '800',
                    color: '#1e293b',
                    margin: '0 0 6px 0',
                    lineHeight: '1.35',
                  }}
                >
                  {t('landingCard3Title')}
                </h3>
                <p
                  style={{
                    fontSize: '13px',
                    color: '#64748b',
                    margin: 0,
                    lineHeight: '1.5',
                  }}
                >
                  {t('landingCard3Desc')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* Explore KrushiLink Features Section (5 Feature Cards)    */}
        {/* ======================================================== */}
        <section
          className="explore-features-section"
          style={{
            marginBottom: '52px',
          }}
        >
          {/* Section Header */}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#ecfdf5',
                color: '#065f46',
                padding: '5px 14px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '800',
                marginBottom: '10px',
                border: '1px solid #a7f3d0',
              }}
            >
              <Sparkles size={14} color="#059669" />
              <span>{t('exploreFeaturesSectionBadge')}</span>
            </div>
            <h2
              style={{
                fontSize: 'clamp(24px, 3.2vw, 34px)',
                fontWeight: '900',
                color: '#0f172a',
                margin: '0 0 10px 0',
                letterSpacing: '-0.5px',
              }}
            >
              {t('exploreFeaturesSectionTitle')}
            </h2>
            <p
              style={{
                fontSize: '14.5px',
                color: '#64748b',
                margin: '0 auto',
                maxWidth: '680px',
                lineHeight: '1.6',
              }}
            >
              {t('exploreFeaturesSectionSubtitle')}
            </p>
          </div>

          {/* 5 Feature Cards Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '22px',
            }}
          >
            {/* Feature 1: Find Trusted Nurseries */}
            <div
              className="feature-card"
              tabIndex={0}
              role="button"
              onClick={onNavigateToNurseries}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (onNavigateToNurseries) onNavigateToNurseries();
                }
              }}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '24px',
                border: '1.5px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
                transition: 'all 0.22s ease',
                outline: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 28px rgba(6, 95, 70, 0.12)';
                e.currentTarget.style.borderColor = '#10b981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#059669';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(5, 150, 105, 0.2)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '16px',
                      backgroundColor: '#ecfdf5',
                      border: '1px solid #a7f3d0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#059669',
                    }}
                  >
                    <Sprout size={26} color="#059669" />
                  </div>
                  <span
                    style={{
                      backgroundColor: '#ecfdf5',
                      color: '#065f46',
                      border: '1px solid #a7f3d0',
                      borderRadius: '12px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: '700',
                    }}
                  >
                    {t('feature1Badge')}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: '18px',
                    fontWeight: '800',
                    color: '#0f172a',
                    margin: '0 0 8px 0',
                    lineHeight: '1.3',
                  }}
                >
                  {t('feature1Title')}
                </h3>
                <p
                  style={{
                    fontSize: '13.5px',
                    color: '#475569',
                    lineHeight: '1.55',
                    margin: 0,
                  }}
                >
                  {t('feature1Desc')}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#065f46',
                  fontSize: '13.5px',
                  fontWeight: '800',
                  paddingTop: '12px',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <span>{t('feature1Action')}</span>
                <ArrowRight size={16} />
              </div>
            </div>

            {/* Feature 2: Find Agricultural Shops */}
            <div
              className="feature-card"
              tabIndex={0}
              role="button"
              onClick={onNavigateToShops}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (onNavigateToShops) onNavigateToShops();
                }
              }}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '24px',
                border: '1.5px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
                transition: 'all 0.22s ease',
                outline: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 28px rgba(2, 132, 199, 0.12)';
                e.currentTarget.style.borderColor = '#0284c7';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#0284c7';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(2, 132, 199, 0.2)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '16px',
                      backgroundColor: '#e0f2fe',
                      border: '1px solid #bae6fd',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#0284c7',
                    }}
                  >
                    <Store size={26} color="#0284c7" />
                  </div>
                  <span
                    style={{
                      backgroundColor: '#e0f2fe',
                      color: '#0369a1',
                      border: '1px solid #bae6fd',
                      borderRadius: '12px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: '700',
                    }}
                  >
                    {t('feature2Badge')}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: '18px',
                    fontWeight: '800',
                    color: '#0f172a',
                    margin: '0 0 8px 0',
                    lineHeight: '1.3',
                  }}
                >
                  {t('feature2Title')}
                </h3>
                <p
                  style={{
                    fontSize: '13.5px',
                    color: '#475569',
                    lineHeight: '1.55',
                    margin: 0,
                  }}
                >
                  {t('feature2Desc')}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#0284c7',
                  fontSize: '13.5px',
                  fontWeight: '800',
                  paddingTop: '12px',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <span>{t('feature2Action')}</span>
                <ArrowRight size={16} />
              </div>
            </div>

            {/* Feature 3: Crop Disease Detection */}
            <div
              className="feature-card"
              tabIndex={0}
              role="button"
              onClick={onNavigateToDiseaseDetection}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (onNavigateToDiseaseDetection) onNavigateToDiseaseDetection();
                }
              }}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '24px',
                border: '1.5px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
                transition: 'all 0.22s ease',
                outline: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 28px rgba(217, 119, 6, 0.12)';
                e.currentTarget.style.borderColor = '#d97706';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#d97706';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(217, 119, 6, 0.2)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '16px',
                      backgroundColor: '#fef3c7',
                      border: '1px solid #fde68a',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#d97706',
                    }}
                  >
                    <ScanLine size={26} color="#d97706" />
                  </div>
                  <span
                    style={{
                      backgroundColor: '#fef3c7',
                      color: '#92400e',
                      border: '1px solid #fde68a',
                      borderRadius: '12px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: '700',
                    }}
                  >
                    {t('feature3Badge')}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: '18px',
                    fontWeight: '800',
                    color: '#0f172a',
                    margin: '0 0 8px 0',
                    lineHeight: '1.3',
                  }}
                >
                  {t('feature3Title')}
                </h3>
                <p
                  style={{
                    fontSize: '13.5px',
                    color: '#475569',
                    lineHeight: '1.55',
                    margin: 0,
                  }}
                >
                  {t('feature3Desc')}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#d97706',
                  fontSize: '13.5px',
                  fontWeight: '800',
                  paddingTop: '12px',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <span>{t('feature3Action')}</span>
                <ArrowRight size={16} />
              </div>
            </div>

            {/* Feature 4: Smart Nursery Recommendations */}
            <div
              className="feature-card"
              tabIndex={0}
              role="button"
              onClick={onNavigateToRecommendations}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (onNavigateToRecommendations) onNavigateToRecommendations();
                }
              }}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '24px',
                border: '1.5px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
                transition: 'all 0.22s ease',
                outline: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 28px rgba(124, 58, 237, 0.12)';
                e.currentTarget.style.borderColor = '#7c3aed';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#7c3aed';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(124, 58, 237, 0.2)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '16px',
                      backgroundColor: '#f3e8ff',
                      border: '1px solid #e9d5ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#7c3aed',
                    }}
                  >
                    <Sparkles size={26} color="#7c3aed" />
                  </div>
                  <span
                    style={{
                      backgroundColor: '#f3e8ff',
                      color: '#6b21a8',
                      border: '1px solid #e9d5ff',
                      borderRadius: '12px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: '700',
                    }}
                  >
                    {t('feature4Badge')}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: '18px',
                    fontWeight: '800',
                    color: '#0f172a',
                    margin: '0 0 8px 0',
                    lineHeight: '1.3',
                  }}
                >
                  {t('feature4Title')}
                </h3>
                <p
                  style={{
                    fontSize: '13.5px',
                    color: '#475569',
                    lineHeight: '1.55',
                    margin: 0,
                  }}
                >
                  {t('feature4Desc')}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#7c3aed',
                  fontSize: '13.5px',
                  fontWeight: '800',
                  paddingTop: '12px',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <span>{t('feature4Action')}</span>
                <ArrowRight size={16} />
              </div>
            </div>

            {/* Feature 5: Inventory Management */}
            <div
              className="feature-card"
              tabIndex={0}
              role="button"
              onClick={onNavigateToInventory}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (onNavigateToInventory) onNavigateToInventory();
                }
              }}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '24px',
                border: '1.5px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
                transition: 'all 0.22s ease',
                outline: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 28px rgba(6, 95, 70, 0.12)';
                e.currentTarget.style.borderColor = '#059669';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#059669';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(5, 150, 105, 0.2)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '16px',
                      backgroundColor: '#ecfdf5',
                      border: '1px solid #a7f3d0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#065f46',
                    }}
                  >
                    <PackageCheck size={26} color="#065f46" />
                  </div>
                  <span
                    style={{
                      backgroundColor: '#ecfdf5',
                      color: '#065f46',
                      border: '1px solid #a7f3d0',
                      borderRadius: '12px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: '700',
                    }}
                  >
                    {t('feature5Badge')}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: '18px',
                    fontWeight: '800',
                    color: '#0f172a',
                    margin: '0 0 8px 0',
                    lineHeight: '1.3',
                  }}
                >
                  {t('feature5Title')}
                </h3>
                <p
                  style={{
                    fontSize: '13.5px',
                    color: '#475569',
                    lineHeight: '1.55',
                    margin: 0,
                  }}
                >
                  {t('feature5Desc')}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#065f46',
                  fontSize: '13.5px',
                  fontWeight: '800',
                  paddingTop: '12px',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <span>{t('feature5Action')}</span>
                <ArrowRight size={16} />
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* Explore KrushiLink Marketplace Section                  */}
        {/* ======================================================== */}
        <MarketplaceSection
          onNavigateToNurseries={onNavigateToNurseries}
          onNavigateToShops={onNavigateToShops}
          onNavigateToCatalog={onNavigateToCatalog || onNavigateMarketplace}
          onSelectNursery={onSelectNursery}
          onSelectProduct={onSelectProduct}
        />

        {/* How It Works Section */}
        <section
          style={{
            backgroundColor: '#f8fafc',
            borderRadius: '24px',
            border: '1px solid #e2e8f0',
            padding: '36px 28px',
            marginBottom: '44px',
          }}
        >
          {/* Section Header */}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#dcfce7',
                color: '#15803d',
                padding: '4px 14px',
                borderRadius: '16px',
                fontSize: '12px',
                fontWeight: '800',
                marginBottom: '10px',
              }}
            >
              <Sparkles size={14} color="#15803d" />
              <span>{t('howItWorksTitle')}</span>
            </div>
            <h2
              style={{
                fontSize: 'clamp(22px, 2.8vw, 30px)',
                fontWeight: '900',
                color: '#0f172a',
                margin: '0 0 8px 0',
                letterSpacing: '-0.4px',
              }}
            >
              {t('howItWorksTitle')}
            </h2>
            <p
              style={{
                fontSize: '14px',
                color: '#64748b',
                margin: '0 auto',
                maxWidth: '640px',
                lineHeight: '1.5',
              }}
            >
              {t('howItWorksSubtitle')}
            </p>
          </div>

          {/* 4 Steps Responsive Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '20px',
            }}
          >
            {/* Step 1: Choose Your Role */}
            <div
              className="how-step-card"
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '24px 20px',
                border: '1.5px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                transition: 'all 0.22s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 10px 24px rgba(6, 95, 70, 0.08)';
                e.currentTarget.style.borderColor = '#10b981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.03)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    backgroundColor: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    color: '#059669',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Users size={22} color="#059669" />
                </div>
                <span
                  style={{
                    backgroundColor: '#f8fafc',
                    color: '#065f46',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '3px 9px',
                    fontSize: '12px',
                    fontWeight: '800',
                  }}
                >
                  01
                </span>
              </div>
              <h3 style={{ fontSize: '16.5px', fontWeight: '800', color: '#0f172a', margin: 0, lineHeight: '1.35' }}>
                {t('howStep1Title')}
              </h3>
              <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.55', margin: 0, flex: 1 }}>
                {t('howStep1Desc')}
              </p>
            </div>

            {/* Step 2: For Farmers */}
            <div
              className="how-step-card"
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '24px 20px',
                border: '1.5px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                transition: 'all 0.22s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 10px 24px rgba(6, 95, 70, 0.08)';
                e.currentTarget.style.borderColor = '#10b981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.03)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    backgroundColor: '#dcfce7',
                    border: '1px solid #86efac',
                    color: '#15803d',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Sprout size={22} color="#15803d" />
                </div>
                <span
                  style={{
                    backgroundColor: '#f8fafc',
                    color: '#065f46',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '3px 9px',
                    fontSize: '12px',
                    fontWeight: '800',
                  }}
                >
                  02
                </span>
              </div>
              <h3 style={{ fontSize: '16.5px', fontWeight: '800', color: '#0f172a', margin: 0, lineHeight: '1.35' }}>
                {t('howStep2Title')}
              </h3>
              <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.55', margin: 0, flex: 1 }}>
                {t('howStep2Desc')}
              </p>
            </div>

            {/* Step 3: For Nursery Owners */}
            <div
              className="how-step-card"
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '24px 20px',
                border: '1.5px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                transition: 'all 0.22s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 10px 24px rgba(6, 95, 70, 0.08)';
                e.currentTarget.style.borderColor = '#10b981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.03)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    backgroundColor: '#ccfbf1',
                    border: '1px solid #99f6e4',
                    color: '#0d9488',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Trees size={22} color="#0d9488" />
                </div>
                <span
                  style={{
                    backgroundColor: '#f8fafc',
                    color: '#065f46',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '3px 9px',
                    fontSize: '12px',
                    fontWeight: '800',
                  }}
                >
                  03
                </span>
              </div>
              <h3 style={{ fontSize: '16.5px', fontWeight: '800', color: '#0f172a', margin: 0, lineHeight: '1.35' }}>
                {t('howStep3Title')}
              </h3>
              <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.55', margin: 0, flex: 1 }}>
                {t('howStep3Desc')}
              </p>
            </div>

            {/* Step 4: For Agri Shop Sellers */}
            <div
              className="how-step-card"
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '24px 20px',
                border: '1.5px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                transition: 'all 0.22s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 10px 24px rgba(6, 95, 70, 0.08)';
                e.currentTarget.style.borderColor = '#10b981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.03)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    backgroundColor: '#e0f2fe',
                    border: '1px solid #bae6fd',
                    color: '#0284c7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Store size={22} color="#0284c7" />
                </div>
                <span
                  style={{
                    backgroundColor: '#f8fafc',
                    color: '#065f46',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '3px 9px',
                    fontSize: '12px',
                    fontWeight: '800',
                  }}
                >
                  04
                </span>
              </div>
              <h3 style={{ fontSize: '16.5px', fontWeight: '800', color: '#0f172a', margin: 0, lineHeight: '1.35' }}>
                {t('howStep4Title')}
              </h3>
              <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.55', margin: 0, flex: 1 }}>
                {t('howStep4Desc')}
              </p>
            </div>
          </div>
        </section>

        {/* Trust Footer Bar */}
        <div
          style={{
            marginTop: '36px',
            paddingTop: '24px',
            borderTop: '1px solid #f1f5f9',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: '12.5px',
              fontWeight: '600',
              color: '#94a3b8',
              letterSpacing: '0.2px',
            }}
          >
            {t('landingTrustPlatform')}
          </div>
        </div>
      </main>
    </div>
  );
};

export default LandingPageView;
