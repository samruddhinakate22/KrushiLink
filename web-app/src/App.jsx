import React, { useState, useEffect, useRef } from 'react';
import {
  Sprout, Search, ShoppingBag, MapPin, Sparkles, GitCompare,
  Package, User, Globe, ShieldCheck, Phone, ChevronDown, Award,
  Store, Building2, ArrowRight, ArrowLeft, ScanLine, LogOut
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';

// Components
import { FarmerHomeDashboard } from './components/FarmerHomeDashboard';
import { FarmerCatalogView } from './components/FarmerCatalogView';
import { NearbyNurseriesMap } from './components/NearbyNurseriesMap';
import { AICropAdvisoryView } from './components/AICropAdvisoryView';
import { CompareVarietiesView } from './components/CompareVarietiesView';
import { MyOrdersView } from './components/MyOrdersView';
import { FarmerProfileView } from './components/FarmerProfileView';
import { SellerDashboardView } from './components/SellerDashboardView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CartDrawer } from './components/CartDrawer';
import { AuthModals } from './components/AuthModals';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { NurseryDetailsModal } from './components/NurseryDetailsModal';
import { KrushiLinkLogo } from './components/KrushiLinkLogo';
import { LoginScreenView } from './components/LoginScreenView';
import { ResetPasswordView } from './components/ResetPasswordView';
import { LandingPageView } from './components/LandingPageView';
import { RoleSelectionView } from './components/RoleSelectionView';
import { FarmerRegistrationView } from './components/FarmerRegistrationView';
import { SellerRegistrationView } from './components/SellerRegistrationView';
import { NurseryRegistrationView } from './components/NurseryRegistrationView';
import { AgriShopsView } from './components/AgriShopsView';
import { CropDiseaseDetectionView } from './components/CropDiseaseDetectionView';
import { SmartNurseryRecommendationsView } from './components/SmartNurseryRecommendationsView';
import { InventoryGateView } from './components/InventoryGateView';

const VALID_VIEWS = [
  'landing',
  'role_selection',
  'home',
  'catalog',
  'nearby_nurseries',
  'agri_shops',
  'disease_detection',
  'smart_recommendations',
  'inventory_gate',
  'ai_recommendations',
  'compare_varieties',
  'my_orders',
  'profile',
  'seller_dashboard',
  'admin_dashboard',
  'signin',
  'reset_password',
  'farmer_register',
  'seller_register',
  'nursery_register',
];

const AUTH_FOCUS_VIEWS = [
  'role_selection',
  'signin',
  'reset_password',
  'farmer_register',
  'seller_register',
  'nursery_register',
];

function getSafeInitialView() {
  try {
    if (typeof window !== 'undefined' && window.location && window.location.pathname) {
      const cleanPath = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
      if (cleanPath === 'admin/dashboard' || cleanPath === 'admin') return 'admin_dashboard';
      if (cleanPath === 'admin/login' || cleanPath === 'signin' || cleanPath === 'login') return 'signin';
      if (cleanPath === 'reset_password' || cleanPath === 'reset-password') return 'reset_password';
      if (cleanPath === 'role_selection' || cleanPath === 'roles') return 'role_selection';
      if (cleanPath === 'farmer_register') return 'farmer_register';
      if (cleanPath === 'seller_register') return 'seller_register';
      if (cleanPath === 'nursery_register') return 'nursery_register';
      if (cleanPath === 'my_orders' || cleanPath === 'orders') return 'my_orders';
      if (cleanPath === 'catalog') return 'catalog';
      if (cleanPath === 'agri_shops' || cleanPath === 'shops') return 'agri_shops';
      if (cleanPath === 'nearby_nurseries' || cleanPath === 'nurseries') return 'nearby_nurseries';
      if (VALID_VIEWS.includes(cleanPath)) return cleanPath;
    }
  } catch {
    // window.location unavailable
  }

  try {
    const saved = sessionStorage.getItem('krushilink_current_view');
    if (saved && VALID_VIEWS.includes(saved)) {
      return saved;
    }
  } catch {
    // sessionStorage unavailable or restricted
  }
  return 'landing';
}

function AppContent() {
  const { user, logout, language, setLanguage, selectedDistrict, setSelectedDistrict, t } = useAuth();
  const { totalCount, setIsCartOpen } = useCart();

  const [currentView, setCurrentView] = useState(getSafeInitialView);
  const [viewHistory, setViewHistory] = useState(() => {
    try {
      const saved = sessionStorage.getItem('krushilink_nav_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((v) => typeof v === 'string' && VALID_VIEWS.includes(v)).slice(-8);
        }
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [sellerInitialTab, setSellerInitialTab] = useState('orders');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedNurseryId, setSelectedNurseryId] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  // Close profile dropdown menu on click outside or escape
  useEffect(() => {
    function handleClickOutside(e) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setIsProfileMenuOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setIsProfileMenuOpen(false);
      }
    }
    if (isProfileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileMenuOpen]);

  // Route guard: Redirect unauthenticated users attempting to view my_orders to signin
  useEffect(() => {
    if (currentView === 'my_orders' && !user) {
      navigateTo('signin');
    }
  }, [currentView, user]);

  // Canonical Home: Logged-in users reach their main hub; visitors see landing
  const getCanonicalHome = () => (user ? 'home' : 'landing');

  // Loop-free bounded navigation
  const navigateTo = (nextView) => {
    if (!VALID_VIEWS.includes(nextView) || nextView === currentView) return;

    setViewHistory((prev) => {
      const existingIdx = prev.lastIndexOf(nextView);
      const updated = existingIdx !== -1 ? prev.slice(0, existingIdx) : [...prev, currentView];
      const bounded = updated.slice(-8);
      try {
        sessionStorage.setItem('krushilink_nav_history', JSON.stringify(bounded));
      } catch {}
      return bounded;
    });

    setCurrentView(nextView);
    try {
      sessionStorage.setItem('krushilink_current_view', nextView);
    } catch {}
  };

  // Context-aware Back navigation
  const goBack = () => {
    setViewHistory((prev) => {
      if (prev.length === 0) {
        const fallback = getCanonicalHome();
        setCurrentView(fallback);
        try {
          sessionStorage.setItem('krushilink_current_view', fallback);
        } catch {}
        return [];
      }
      const previous = prev[prev.length - 1];
      const updated = prev.slice(0, -1);
      try {
        sessionStorage.setItem('krushilink_nav_history', JSON.stringify(updated));
        sessionStorage.setItem('krushilink_current_view', previous);
      } catch {}
      setCurrentView(previous);
      return updated;
    });
  };

  return (
    <div className="app-container">
      {/* Top Bar & Main Navbar (Persistent across public & app pages, hidden on focused auth flows) */}
      {!AUTH_FOCUS_VIEWS.includes(currentView) && (
        <div className="header-wrapper">
          <div className="top-bar">
            <div className="top-bar-left">
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#15803d', fontWeight: '700' }}>
                <ShieldCheck size={16} /> {t('escrowGuarantee')} • ICAR Mother Stock
              </span>
            </div>

            <div className="top-bar-right">
              {/* Multilingual Switcher */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Globe size={14} color="#64748b" />
                <button
                  onClick={() => setLanguage('mr')}
                  style={{
                    fontSize: '12px',
                    fontWeight: language === 'mr' ? '800' : '500',
                    color: language === 'mr' ? '#15803d' : '#64748b',
                    background: language === 'mr' ? '#dcfce7' : 'transparent',
                    padding: '2px 6px',
                    borderRadius: '4px',
                  }}
                >
                  मराठी
                </button>
                <span>•</span>
                <button
                  onClick={() => setLanguage('hi')}
                  style={{
                    fontSize: '12px',
                    fontWeight: language === 'hi' ? '800' : '500',
                    color: language === 'hi' ? '#15803d' : '#64748b',
                    background: language === 'hi' ? '#dcfce7' : 'transparent',
                    padding: '2px 6px',
                    borderRadius: '4px',
                  }}
                >
                  हिंदी
                </button>
                <span>•</span>
                <button
                  onClick={() => setLanguage('en')}
                  style={{
                    fontSize: '12px',
                    fontWeight: language === 'en' ? '800' : '500',
                    color: language === 'en' ? '#15803d' : '#64748b',
                    background: language === 'en' ? '#dcfce7' : 'transparent',
                    padding: '2px 6px',
                    borderRadius: '4px',
                  }}
                >
                  English
                </button>
              </div>
            </div>
          </div>

          {/* Main Navbar */}
          <div className="main-navbar">
            {/* Brand Logo - Navigates to canonical Home */}
            <KrushiLinkLogo onClick={() => navigateTo(getCanonicalHome())} />

            {/* Nav Items */}
            <div className="nav-links-area">
              <button
                onClick={() => navigateTo(getCanonicalHome())}
                className={`nav-item-btn ${(currentView === 'home' || currentView === 'landing') ? 'active' : ''}`}
              >
                {t('home')}
              </button>

              <button
                onClick={() => navigateTo('catalog')}
                className={`nav-item-btn ${currentView === 'catalog' ? 'active' : ''}`}
              >
                {t('catalog')}
              </button>

              <button
                onClick={() => navigateTo('nearby_nurseries')}
                className={`nav-item-btn ${currentView === 'nearby_nurseries' ? 'active' : ''}`}
              >
                <MapPin size={15} color="#15803d" /> {t('nearbyNurseries')}
              </button>

              <button
                onClick={() => navigateTo('agri_shops')}
                className={`nav-item-btn ${currentView === 'agri_shops' ? 'active' : ''}`}
              >
                <Store size={15} color="#059669" /> {t('agriShopsNav')}
              </button>

              <button
                onClick={() => navigateTo('ai_recommendations')}
                className={`nav-item-btn ${currentView === 'ai_recommendations' ? 'active' : ''}`}
              >
                <Sparkles size={15} color="#eab308" /> {t('aiRecommendation')}
              </button>

              <button
                onClick={() => navigateTo('disease_detection')}
                className={`nav-item-btn ${currentView === 'disease_detection' ? 'active' : ''}`}
              >
                <ScanLine size={15} color="#d97706" /> {t('cropDiseaseNav')}
              </button>

              <button
                onClick={() => navigateTo('compare_varieties')}
                className={`nav-item-btn ${currentView === 'compare_varieties' ? 'active' : ''}`}
              >
                <GitCompare size={15} /> {t('compareVarieties')}
              </button>
            </div>

            {/* Right Area: Cart & Auth */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {/* Cart Trigger Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="btn btn-secondary btn-sm"
                style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <ShoppingBag size={18} color="#15803d" />
                <span>{t('cart')}</span>
                {totalCount > 0 && (
                  <span
                    style={{
                      background: '#15803d',
                      color: '#ffffff',
                      borderRadius: '9999px',
                      padding: '2px 7px',
                      fontSize: '11px',
                      fontWeight: '800',
                    }}
                  >
                    {totalCount}
                  </span>
                )}
              </button>

              {/* User Profile Dropdown or Sign In */}
              {user ? (
                <div style={{ position: 'relative' }} ref={profileMenuRef}>
                  <button
                    onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                    className="btn btn-secondary btn-sm"
                    aria-expanded={isProfileMenuOpen}
                    aria-haspopup="true"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: isProfileMenuOpen ? '#f1f5f9' : '#ffffff',
                      borderColor: isProfileMenuOpen ? '#15803d' : '#e2e8f0',
                    }}
                  >
                    <div
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #15803d 0%, #059669 100%)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                        fontWeight: '800',
                      }}
                    >
                      {user.name ? user.name[0].toUpperCase() : 'U'}
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: '700' }}>
                      {user.name ? user.name.split(' ')[0] : 'User'}
                    </span>
                    <ChevronDown
                      size={14}
                      color="#64748b"
                      style={{
                        transform: isProfileMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                      }}
                    />
                  </button>

                  {isProfileMenuOpen && (
                    <div
                      className="profile-dropdown-menu"
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: 'calc(100% + 8px)',
                        width: '240px',
                        background: '#ffffff',
                        borderRadius: '14px',
                        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.12), 0 1px 4px rgba(0, 0, 0, 0.06)',
                        border: '1px solid #e2e8f0',
                        padding: '8px',
                        zIndex: 1100,
                      }}
                    >
                      {/* User Info Header */}
                      <div style={{ padding: '10px 12px', borderBottom: '1px solid #f1f5f9', marginBottom: '6px' }}>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {user.name || 'User'}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          {user.phone || user.email || ''}
                        </div>
                        <div style={{ marginTop: '6px' }}>
                          <span className="badge badge-green" style={{ fontSize: '10px', textTransform: 'capitalize' }}>
                            {user.role ? user.role.replace('_', ' ') : 'Farmer'}
                          </span>
                        </div>
                      </div>

                      {/* My Profile */}
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          navigateTo('profile');
                        }}
                        className="profile-menu-item"
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '9px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: currentView === 'profile' ? '#f0fdf4' : 'transparent',
                          color: currentView === 'profile' ? '#15803d' : '#334155',
                          fontSize: '13px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <User size={16} color={currentView === 'profile' ? '#15803d' : '#64748b'} />
                        <span>{t('profile') || 'My Profile'}</span>
                      </button>

                      {/* My Orders */}
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          navigateTo('my_orders');
                        }}
                        className="profile-menu-item"
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '9px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: currentView === 'my_orders' ? '#f0fdf4' : 'transparent',
                          color: currentView === 'my_orders' ? '#15803d' : '#334155',
                          fontSize: '13px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <Package size={16} color={currentView === 'my_orders' ? '#15803d' : '#64748b'} />
                        <span>{t('myOrders') || 'My Orders'}</span>
                      </button>

                      {/* Seller Dashboard link if authorized */}
                      {(user.role === 'seller' || user.role === 'nursery_owner' || user.role === 'retailer') && (
                        <button
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            navigateTo('seller_dashboard');
                          }}
                          className="profile-menu-item"
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '9px 12px',
                            borderRadius: '8px',
                            border: 'none',
                            background: 'transparent',
                            color: '#334155',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <Store size={16} color="#64748b" />
                          <span>{t('sellerDashboard')}</span>
                        </button>
                      )}

                      <div style={{ height: '1px', background: '#f1f5f9', margin: '6px 0' }} />

                      {/* Logout */}
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          logout();
                          navigateTo(getCanonicalHome());
                        }}
                        className="profile-menu-item-danger"
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '9px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: 'transparent',
                          color: '#dc2626',
                          fontSize: '13px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <LogOut size={16} color="#dc2626" />
                        <span>{t('logout') || 'Logout'}</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => navigateTo('signin')}
                  className="btn btn-primary btn-sm"
                >
                  <User size={15} /> {t('login')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="main-content">
        {currentView === 'landing' && (
          <LandingPageView
            onGetStarted={() => navigateTo('role_selection')}
            onAlreadyHaveAccount={() => navigateTo('signin')}
            onNavigateMarketplace={() => navigateTo(getCanonicalHome())}
            onNavigateToNurseries={() => navigateTo('nearby_nurseries')}
            onNavigateToShops={() => navigateTo('agri_shops')}
            onNavigateToDiseaseDetection={() => navigateTo('disease_detection')}
            onNavigateToRecommendations={() => navigateTo('smart_recommendations')}
            onNavigateToInventory={() => {
              const isAuthorizedSeller =
                user &&
                (user.role === 'seller' ||
                  user.role === 'nursery_owner' ||
                  user.role === 'retailer' ||
                  user.role === 'admin' ||
                  Boolean(user.business_name) ||
                  Boolean(user.license_no));
              if (isAuthorizedSeller) {
                setSellerInitialTab('inventory');
                navigateTo('seller_dashboard');
              } else {
                navigateTo('inventory_gate');
              }
            }}
            onNavigateToCatalog={(cat) => navigateTo('catalog')}
            onSelectNursery={(id) => setSelectedNurseryId(id)}
            onSelectProduct={(p) => setSelectedProduct(p)}
          />
        )}

        {currentView === 'role_selection' && (
          <RoleSelectionView
            onBack={goBack}
            onSelectFarmer={() => navigateTo('farmer_register')}
            onSelectSeller={() => navigateTo('seller_register')}
            onSelectNursery={() => navigateTo('nursery_register')}
            onGoToLogin={() => navigateTo('signin')}
          />
        )}

        {currentView === 'home' && (
          <FarmerHomeDashboard
            onNavigate={(view) => navigateTo(view)}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onSelectNursery={(id) => setSelectedNurseryId(id)}
          />
        )}

        {currentView === 'catalog' && (
          <FarmerCatalogView
            onSelectProduct={(p) => setSelectedProduct(p)}
          />
        )}

        {currentView === 'nearby_nurseries' && (
          <NearbyNurseriesMap
            onSelectNursery={(id) => setSelectedNurseryId(id)}
            onBack={goBack}
          />
        )}

        {currentView === 'agri_shops' && (
          <AgriShopsView
            onBack={goBack}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onSelectShop={(id) => setSelectedNurseryId(id)}
          />
        )}

        {currentView === 'disease_detection' && (
          <CropDiseaseDetectionView
            onBack={goBack}
          />
        )}

        {currentView === 'smart_recommendations' && (
          <SmartNurseryRecommendationsView
            onBack={goBack}
            onTriggerLogin={() => navigateTo('signin')}
            onTriggerRegister={() => navigateTo('role_selection')}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onSelectNursery={(id) => setSelectedNurseryId(id)}
          />
        )}

        {currentView === 'inventory_gate' && (
          <InventoryGateView
            onBack={goBack}
            onTriggerLogin={() => navigateTo('signin')}
            onTriggerRegister={() => navigateTo('role_selection')}
            onNavigateFarmerHome={() => navigateTo(getCanonicalHome())}
          />
        )}

        {currentView === 'ai_recommendations' && (
          <AICropAdvisoryView
            onSelectCropForBooking={(cropName, variety) => {
              navigateTo('catalog');
            }}
          />
        )}

        {currentView === 'compare_varieties' && (
          <CompareVarietiesView
            onBack={goBack}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onSelectForBooking={(crop) => {
              if (crop && typeof crop === 'object') {
                setSelectedProduct(crop);
              } else {
                navigateTo('catalog');
              }
            }}
          />
        )}

        {currentView === 'my_orders' && (
          <MyOrdersView
            onGoToLogin={() => navigateTo('signin')}
            onGoToCatalog={() => navigateTo('catalog')}
          />
        )}

        {currentView === 'profile' && (
          <FarmerProfileView />
        )}

        {currentView === 'seller_dashboard' && (
          <SellerDashboardView
            initialTab={sellerInitialTab}
            onBack={goBack}
          />
        )}

        {currentView === 'admin_dashboard' && (
          <AdminDashboardView />
        )}

        {currentView === 'farmer_register' && (
          <FarmerRegistrationView
            onBack={() => navigateTo('role_selection')}
            onGoToLogin={() => navigateTo('signin')}
            onSuccessRegister={() => navigateTo('signin')}
          />
        )}

        {currentView === 'seller_register' && (
          <SellerRegistrationView
            onBack={() => navigateTo('role_selection')}
            onGoToLogin={() => navigateTo('signin')}
            onSuccessRegister={() => navigateTo('signin')}
          />
        )}

        {currentView === 'nursery_register' && (
          <NurseryRegistrationView
            onBack={() => navigateTo('role_selection')}
            onGoToLogin={() => navigateTo('signin')}
            onSuccessRegister={() => navigateTo('signin')}
          />
        )}

        {currentView === 'signin' && (
          <LoginScreenView
            onBack={goBack}
            onGoToSignUp={() => navigateTo('role_selection')}
            onGoToForgotPassword={() => navigateTo('reset_password')}
            onSuccessLogin={(userRole) => {
              const returnToCart = sessionStorage.getItem('krushilink_return_to_cart') === 'true';
              if (returnToCart) {
                sessionStorage.removeItem('krushilink_return_to_cart');
                setIsCartOpen(true);
                navigateTo(getCanonicalHome());
                return;
              }
              if (userRole === 'seller' || userRole === 'nursery_owner' || userRole === 'retailer') {
                navigateTo('seller_dashboard');
              } else {
                navigateTo('home');
              }
            }}
          />
        )}

        {currentView === 'reset_password' && (
          <ResetPasswordView
            onBack={goBack}
            onGoToLogin={() => navigateTo('signin')}
          />
        )}
      </main>

      {/* Footer */}
      {!AUTH_FOCUS_VIEWS.includes(currentView) && (
        <footer style={{ background: '#ffffff', borderTop: '1px solid #e2e8f0', padding: '40px 20px', marginTop: 'auto' }}>
          <div style={{ maxWidth: '1320px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '30px' }}>
            <div>
              <div style={{ marginBottom: '14px' }}>
                <KrushiLinkLogo variant="footer" onClick={() => navigateTo(getCanonicalHome())} />
              </div>
              <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.5' }}>
                {t('footerAbout')}
              </p>
            </div>

            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a', marginBottom: '14px' }}>
                {t('footerServices')}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#64748b' }}>
                <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('catalog'); }}>{t('fruitSaplings')}</a>
                <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('catalog'); }}>{t('vegSeedlings')}</a>
                <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('ai_recommendations'); }}>{t('aiSoilRec')}</a>
                <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('nearby_nurseries'); }}>{t('osmNurseryLocator')}</a>
                <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('compare_varieties'); }}>{t('cultivarCompare')}</a>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a', marginBottom: '14px' }}>
                {t('footerAgroCenters')}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#64748b' }}>
                <span>{language === 'mr' ? 'सह्याद्री ॲग्रो सेंटर (नाशिक)' : language === 'hi' ? 'सह्याद्री एग्रो सेंटर (नासिक)' : 'Sahyadri Agro Center (Nashik)'}</span>
                <span>{language === 'mr' ? 'गोदावरी कृषीविकास (पुणे)' : language === 'hi' ? 'गोदावरी कृषिविकास (पुणे)' : 'Godavari Krishivikas (Pune)'}</span>
                <span>{language === 'mr' ? 'श्री गणेश हाय-टेक (सोलापूर)' : language === 'hi' ? 'श्री गणेश हाई-टेक (सोलापुर)' : 'Shree Ganesh Hi-Tech (Solapur)'}</span>
                <span>{language === 'mr' ? 'कोकण कृषी हापूस केंद्र (रत्नागिरी)' : language === 'hi' ? 'कोंकण कृषि आम केंद्र (रत्नागिरी)' : 'Konkan Krishi Mango Center (Ratnagiri)'}</span>
                <span>{language === 'mr' ? 'पाटील कृषी सेवा केंद्र (निफाड)' : language === 'hi' ? 'पाटिल कृषि सेवा केंद्र (निफाड)' : 'Patil Krushi Seva Kendra (Niphad)'}</span>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a', marginBottom: '14px' }}>
                {t('footerSupportTrust')}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#64748b' }}>
                <span>{t('kisanHelpline')}</span>
                <span>Email: <strong>support@krushilink.gov.in</strong></span>
                <span>{t('escrowBankProtected')}</span>
                <span className="badge badge-green" style={{ width: 'fit-content', marginTop: '6px' }}>
                  {t('icarNscRecognized')}
                </span>
              </div>
            </div>
          </div>

          <div style={{ maxWidth: '1320px', margin: '30px auto 0', paddingTop: '20px', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: '#94a3b8' }}>
            <div>
              {t('footerCopyright')}
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <span>{t('privacyPolicy')}</span>
              <span>{t('termsEscrow')}</span>
              <span>{t('plantQuarantine')}</span>
            </div>
          </div>
        </footer>
      )}

      {/* Global Drawers & Modals */}
      <CartDrawer
        onNavigateToSignIn={() => navigateTo('signin')}
        onOrderPlaced={() => navigateTo('my_orders')}
      />

      <AuthModals
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />

      <ProductDetailsModal
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
      />

      <NurseryDetailsModal
        isOpen={Boolean(selectedNurseryId)}
        onClose={() => setSelectedNurseryId(null)}
        nurseryId={selectedNurseryId}
        onSelectProduct={(p) => {
          setSelectedNurseryId(null);
          setSelectedProduct(p);
        }}
      />
    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('KrushiLink App Error Boundary caught:', error, errorInfo);
  }
  handleReset = () => {
    try {
      sessionStorage.removeItem('krushilink_current_view');
      sessionStorage.removeItem('krushilink_nav_history');
    } catch {}
    window.location.href = '/';
  };
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', background: '#f8fafc', fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>
          <div style={{ maxWidth: '520px', background: '#ffffff', borderRadius: '16px', padding: '32px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '24px' }}>
              ⚠️
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' }}>
              Application Recovery
            </h2>
            <p style={{ fontSize: '14px', color: '#64748b', lineHeight: '1.5', marginBottom: '20px' }}>
              We encountered an unexpected interface issue. Click below to safely restore your session and return to KrushiLink Home.
            </p>
            <button
              onClick={this.handleReset}
              style={{ background: '#15803d', color: '#ffffff', border: 'none', borderRadius: '8px', padding: '10px 20px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}
            >
              Restore & Reload Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
