import React, { useState, useEffect } from 'react';
import { translateText, getAppLanguage, subscribeLanguage } from '../services/translator';

/**
 * Ionicons Leaf filled SVG icon path matching React Native @expo/vector-icons
 */
export const IoniconsLeaf = ({ size = 20, color = 'currentColor', className = '' }) => (
  <svg
    viewBox="0 0 512 512"
    width={size}
    height={size}
    fill={color}
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle' }}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M161.35 242a16 16 0 0122.62-.68c73.63 69.36 147.51 111.56 234.45 133.07 11.73-32 12.77-67.22 2.64-101.58-13.44-45.59-44.74-85.31-90.49-114.86-40.84-26.38-81.66-33.25-121.15-39.89-49.82-8.38-96.88-16.3-141.79-63.85-5-5.26-11.81-7.37-18.32-5.66-7.44 2-12.43 7.88-14.82 17.6-5.6 22.75-2 86.51 13.75 153.82 25.29 108.14 65.65 162.86 95.06 189.73 38 34.69 87.62 53.9 136.93 53.9a186 186 0 0027.77-2.04c41.71-6.32 76.43-27.27 96-57.75-89.49-23.28-165.94-67.55-242-139.16a16 16 0 01-.65-22.65zM467.43 384.19c-16.83-2.59-33.13-5.84-49-9.77a157.71 157.71 0 01-12.13 25.68c-.73 1.25-1.5 2.49-2.29 3.71a584.21 584.21 0 0058.56 12 16 16 0 104.87-31.62z" />
  </svg>
);

/**
 * Ionicons Leaf outline SVG icon path
 */
export const IoniconsLeafOutline = ({ size = 14, color = 'currentColor', className = '' }) => (
  <svg
    viewBox="0 0 512 512"
    width={size}
    height={size}
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle' }}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M321.89 171.42C233 114 141 155.22 56 65.22c-19.8-21-8.3 235.5 98.1 332.7 77.79 71 197.9 63.08 238.4-5.92s18.28-163.17-70.61-220.58zM173 253c86 81 175 129 292 147"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="36"
    />
  </svg>
);

/**
 * Ionicons Checkmark Circle SVG icon path matching mobile app verified check
 */
export const IoniconsCheckmarkCircle = ({ size = 18, color = '#059669', className = '' }) => (
  <svg
    viewBox="0 0 512 512"
    width={size}
    height={size}
    fill={color}
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle' }}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M256 48C141.31 48 48 141.31 48 256s93.31 208 208 208 208-93.31 208-208S370.69 48 256 48zm108.25 138.29l-134.4 160a16 16 0 01-12 5.71h-.27a16 16 0 01-11.89-5.3l-57.6-64a16 16 0 1123.78-21.4l45.29 50.32 122.59-145.91a16 16 0 0124.5 20.58z" />
  </svg>
);

/**
 * KrushiLink Official Brand Logo
 * Faithfully matches the exact mobile app design from Kisan-Nursery-Mobile:
 * - Rounded emerald square emblem (#059669 / #15803d)
 * - White Ionicons leaf inside
 * - Secondary mini badge with border
 * - "KrushiLink" title in 900-weight dark green (#064e3b)
 * - Verified checkmark badge (#059669)
 * - Subtitle: "Connecting Farmers • Empowering Agriculture" / "कृषी लिंक"
 */
export const KrushiLinkLogo = ({
  variant = 'navbar', // 'navbar' | 'splash' | 'showcase' | 'footer' | 'icon-only'
  showSubtitle = true,
  subtitleText,
  marathiTag = true,
  showVerified = true,
  onClick,
  className = '',
  style = {},
}) => {
  const [lang, setLang] = useState(() => getAppLanguage());
  useEffect(() => subscribeLanguage((next) => setLang(next)), []);
  // 1. Icon-only variant
  if (variant === 'icon-only') {
    return (
      <div
        className={`krushilink-emblem-badge ${className}`}
        onClick={onClick}
        style={{
          width: '42px',
          height: '42px',
          borderRadius: '13px',
          background: 'linear-gradient(135deg, #15803d 0%, #059669 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(5, 150, 105, 0.28)',
          position: 'relative',
          cursor: onClick ? 'pointer' : 'default',
          flexShrink: 0,
          ...style,
        }}
      >
        <IoniconsLeaf size={22} color="#ffffff" />
        <div
          style={{
            position: 'absolute',
            bottom: '-2px',
            right: '-2px',
            width: '15px',
            height: '15px',
            borderRadius: '50%',
            backgroundColor: '#166534',
            border: '2px solid #ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IoniconsLeafOutline size={8} color="#ffffff" />
        </div>
      </div>
    );
  }

  // 2. Splash / Hero Showcase variant (exact match of SplashScreenView.tsx in mobile)
  if (variant === 'splash' || variant === 'showcase') {
    return (
      <div
        className={`krushilink-showcase-logo ${className}`}
        onClick={onClick}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          cursor: onClick ? 'pointer' : 'default',
          ...style,
        }}
      >
        {/* Outer Ring */}
        <div
          style={{
            width: '110px',
            height: '110px',
            borderRadius: '55px',
            backgroundColor: '#dcfce7',
            border: '2px solid #bbf7d0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '14px',
            boxShadow: '0 8px 24px rgba(5, 150, 105, 0.16)',
            transition: 'transform 0.25s ease',
          }}
        >
          {/* Inner Circle */}
          <div
            style={{
              width: '90px',
              height: '90px',
              borderRadius: '45px',
              backgroundColor: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              boxShadow: '0 4px 12px rgba(5, 150, 105, 0.18)',
            }}
          >
            {/* Emerald Square */}
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '18px',
                background: 'linear-gradient(135deg, #15803d 0%, #059669 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IoniconsLeaf size={38} color="#ffffff" />
            </div>

            {/* Mini Leaf Badge at corner */}
            <div
              style={{
                position: 'absolute',
                bottom: '-2px',
                right: '0px',
                width: '26px',
                height: '26px',
                borderRadius: '13px',
                backgroundColor: '#166534',
                border: '2.5px solid #ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
              }}
            >
              <IoniconsLeafOutline size={12} color="#ffffff" />
            </div>
          </div>
        </div>

        {/* Brand Title Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          <span
            style={{
              fontSize: '28px',
              fontWeight: '900',
              color: '#064e3b',
              letterSpacing: '-0.5px',
              lineHeight: '1.2',
            }}
          >
            KrushiLink
          </span>
          {showVerified && <IoniconsCheckmarkCircle size={22} color="#059669" />}
        </div>

        {/* Marathi Brand Name */}
        {marathiTag && (
          <div
            style={{
              fontSize: '17px',
              fontWeight: '800',
              color: '#059669',
              marginTop: '2px',
            }}
          >
            कृषी लिंक
          </div>
        )}

        {/* Tagline / Subtitle */}
        {showSubtitle && (
          <div
            style={{
              fontSize: '12px',
              fontWeight: '600',
              color: '#64748b',
              marginTop: '6px',
              letterSpacing: '0.2px',
            }}
          >
            {subtitleText || translateText('brandTagline', lang)}
          </div>
        )}
      </div>
    );
  }

  // 3. Footer variant (refined medium branding)
  if (variant === 'footer') {
    return (
      <div
        className={`krushilink-brand-footer ${className}`}
        onClick={onClick}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '12px',
          cursor: onClick ? 'pointer' : 'default',
          ...style,
        }}
      >
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #15803d 0%, #059669 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(5, 150, 105, 0.25)',
            position: 'relative',
            flexShrink: 0,
          }}
        >
          <IoniconsLeaf size={22} color="#ffffff" />
          <div
            style={{
              position: 'absolute',
              bottom: '-2px',
              right: '-2px',
              width: '15px',
              height: '15px',
              borderRadius: '50%',
              backgroundColor: '#166534',
              border: '2px solid #ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IoniconsLeafOutline size={8} color="#ffffff" />
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span
              style={{
                fontSize: '20px',
                fontWeight: '900',
                color: '#064e3b',
                letterSpacing: '-0.4px',
                lineHeight: '1.2',
              }}
            >
              KrushiLink
            </span>
            {showVerified && <IoniconsCheckmarkCircle size={17} color="#059669" />}
          </div>
          {showSubtitle && (
            <div
              style={{
                fontSize: '11px',
                fontWeight: '600',
                color: '#059669',
                marginTop: '1px',
              }}
            >
              {subtitleText || (lang === 'mr' ? 'कृषी लिंक • महाकृषी प्रमाणित' : lang === 'hi' ? 'कृषि लिंक • महाकृषि प्रमाणित' : 'KrushiLink • MahaAgri Verified')}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 4. Default: Navbar Brand (exact match of HeaderBrand.tsx & WelcomeScreen.tsx topHeader)
  return (
    <div
      className={`krushilink-brand-navbar ${className}`}
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '11px',
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
        ...style,
      }}
    >
      {/* Emblem Square with white leaf & mini badge */}
      <div
        className="krushilink-emblem-box"
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #15803d 0%, #059669 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 10px rgba(5, 150, 105, 0.25)',
          position: 'relative',
          flexShrink: 0,
          transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <IoniconsLeaf size={21} color="#ffffff" />
        <div
          style={{
            position: 'absolute',
            bottom: '-2px',
            right: '-2px',
            width: '15px',
            height: '15px',
            borderRadius: '50%',
            backgroundColor: '#166534',
            border: '2px solid #ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IoniconsLeafOutline size={8} color="#ffffff" />
        </div>
      </div>

      {/* Brand Name & Tagline */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span
            className="krushilink-brand-title"
            style={{
              fontSize: '20px',
              fontWeight: '900',
              color: '#064e3b',
              letterSpacing: '-0.5px',
              lineHeight: '1.15',
            }}
          >
            KrushiLink
          </span>
          {showVerified && (
            <IoniconsCheckmarkCircle size={16} color="#059669" className="krushilink-verified-icon" />
          )}
        </div>
        {showSubtitle && (
          <span
            className="krushilink-brand-sub"
            style={{
              fontSize: '11px',
              fontWeight: '600',
              color: '#059669',
              marginTop: '1px',
              letterSpacing: '0.1px',
            }}
          >
            {subtitleText || translateText('brandTagline', lang)}
          </span>
        )}
      </div>
    </div>
  );
};

export default KrushiLinkLogo;
