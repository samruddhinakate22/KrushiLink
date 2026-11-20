import React from 'react';
import {
  ShieldCheck, ArrowRight, LogIn, Store, ShoppingBag, Sprout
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
  onNavigateToDashboard,
  onNavigateToCatalog,
  onSelectNursery,
  onSelectProduct,
}) => {
  const { language, setLanguage, t, user } = useAuth();
  const role = user?.role ? String(user.role).toLowerCase() : '';
  const isNursery = role === 'nursery_owner' || role === 'nursery';
  const isSeller = role === 'seller' || role === 'retailer' || role === 'agri_retailer';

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
        
        {/* Section 1: Home – Hero Section */}
        <section
          id="home"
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

            {/* Action Buttons Block: Role-Aware for Authenticated & Visitors */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px', maxWidth: '440px' }}>
              {user ? (
                <>
                  {/* Authenticated Primary CTA */}
                  <button
                    onClick={() => {
                      if (onNavigateToDashboard) onNavigateToDashboard();
                      else if (onNavigateToInventory) onNavigateToInventory();
                      else if (onNavigateMarketplace) onNavigateMarketplace();
                    }}
                    className="krushilink-primary-cta"
                    style={{
                      width: '100%',
                      backgroundColor: isNursery ? '#059669' : isSeller ? '#0284c7' : '#065f46',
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
                      transition: 'transform 0.15s ease, background-color 0.2s ease',
                    }}
                  >
                    {isNursery ? <Sprout size={20} /> : isSeller ? <Store size={20} /> : <ArrowRight size={20} />}
                    <span>
                      {isNursery
                        ? (language === 'mr' ? 'माझी रोपवाटिका डॅशबोर्ड' : language === 'hi' ? 'मेरा नर्सरी डैशबोर्ड' : 'My Nursery Dashboard')
                        : isSeller
                        ? (language === 'mr' ? 'विक्रेता डॅशबोर्ड' : language === 'hi' ? 'विक्रेता डैशबोर्ड' : 'My Seller Dashboard')
                        : (language === 'mr' ? 'शेतकरी डॅशबोर्ड' : language === 'hi' ? 'किसान डैशबोर्ड' : 'Farmer Dashboard')}
                    </span>
                    <ArrowRight size={18} />
                  </button>

                  <div style={{ fontSize: '12px', fontWeight: '700', color: '#059669', textAlign: 'center' }}>
                    ✓ {user.business_name || user.name || 'Member'} • {isNursery ? 'Govt. Certified Nursery' : isSeller ? 'Registered Input Dealer' : 'Verified Farmer'}
                  </div>

                  {/* Authenticated Secondary CTA */}
                  <button
                    onClick={() => onNavigateToCatalog ? onNavigateToCatalog() : onNavigateMarketplace()}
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
                      transition: 'background-color 0.2s ease',
                    }}
                  >
                    <ShoppingBag size={18} color="#065f46" />
                    <span>{language === 'mr' ? 'उत्पादने व बियाणे कॅटलॉग पहा' : language === 'hi' ? 'उत्पाद और बीज कैटलॉग देखें' : 'Browse Products Catalog'}</span>
                  </button>
                </>
              ) : (
                <>
                  {/* Visitor Primary CTA: Get Started */}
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
                </>
              )}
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


        {/* Explore KrushiLink – Marketplace */}
        <MarketplaceSection
          onNavigateToNurseries={onNavigateToNurseries}
          onNavigateToShops={onNavigateToShops}
          onNavigateToCatalog={onNavigateToCatalog || onNavigateMarketplace}
          onSelectNursery={onSelectNursery}
          onSelectProduct={onSelectProduct}
        />

        {/* Section 5: About KrushiLink */}
        <section
          id="about"
          className="about-krushilink-section"
          style={{
            backgroundColor: '#f8fafc',
            borderRadius: '24px',
            border: '1.5px solid #e2e8f0',
            padding: '36px 32px',
            marginTop: '20px',
            marginBottom: '40px',
          }}
        >
          <div style={{ maxWidth: '860px', margin: '0 auto', textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: '20px',
                padding: '5px 14px',
                fontSize: '12px',
                fontWeight: '800',
                color: '#065f46',
                marginBottom: '14px',
              }}
            >
              <ShieldCheck size={16} color="#059669" />
              <span>{language === 'mr' ? 'कृषी लिंक बद्दल' : language === 'hi' ? 'कृषि लिंक के बारे में' : 'About KrushiLink'}</span>
            </div>
            <h3
              style={{
                fontSize: 'clamp(22px, 2.5vw, 28px)',
                fontWeight: '900',
                color: '#0f172a',
                marginBottom: '12px',
                letterSpacing: '-0.4px',
              }}
            >
              {language === 'mr'
                ? 'विश्वासार्ह कृषी निविष्ठा आणि थेट शेतकरी बाजारपेठ'
                : language === 'hi'
                ? 'विश्वसनीय कृषि इनपुट्स और प्रत्यक्ष किसान मंच'
                : 'Direct Agrarian Commerce & Verified Input Marketplace'}
            </h3>
            <p
              style={{
                fontSize: '14.5px',
                color: '#475569',
                lineHeight: '1.7',
                margin: '0 auto 20px auto',
              }}
            >
              {t('footerAbout')}
            </p>
            <div
              style={{
                fontSize: '12.5px',
                fontWeight: '600',
                color: '#94a3b8',
                letterSpacing: '0.2px',
                borderTop: '1px solid #e2e8f0',
                paddingTop: '16px',
              }}
            >
              {t('landingTrustPlatform')}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LandingPageView;
