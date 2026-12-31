import React, { useState, useEffect, useRef } from 'react';
import {
  Sprout, Search, ShoppingBag, MapPin, Sparkles, GitCompare,
  Package, User, Globe, ShieldCheck, Phone, ChevronDown, Award,
  Store, Building2, ArrowRight, ArrowLeft, ScanLine, LogOut
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { translateText, getAppLanguage } from './services/translator';

// Components
import { FarmerHomeDashboard } from './components/FarmerHomeDashboard';
import { FarmerCatalogView } from './components/FarmerCatalogView';
import { NearbyNurseriesMap } from './components/NearbyNurseriesMap';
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
import { NurseryOwnerDashboardView } from './components/NurseryOwnerDashboardView';
import { ForcePasswordChangeModal } from './components/ForcePasswordChangeModal';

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
  'compare_varieties',
  'my_orders',
  'profile',
  'seller_dashboard',
  'nursery_dashboard',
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
      if (cleanPath === 'nursery_dashboard' || cleanPath === 'nursery') return 'nursery_dashboard';
      if (cleanPath === 'seller_dashboard' || cleanPath === 'seller') return 'seller_dashboard';
      if (VALID_VIEWS.includes(cleanPath)) return cleanPath;
    }
  } catch {
    // window.location unavailable
  }

  try {
    const saved = sessionStorage.getItem('krushilink_current_view');
    const hasAuthToken = localStorage.getItem('krushilink_token') || localStorage.getItem('krushilink_user');
    if (saved && VALID_VIEWS.includes(saved)) {
      if (!hasAuthToken && (saved === 'home' || saved === 'profile' || saved === 'seller_dashboard' || saved === 'nursery_dashboard' || saved === 'admin_dashboard' || saved === 'my_orders')) {
        return 'landing';
      }
      return saved;
    }
  } catch {
    // sessionStorage unavailable or restricted
  }
  return 'landing';
}

function AppContent() {
  const { user, logout, switchRole, syncUserData, language, setLanguage, selectedDistrict, setSelectedDistrict, t } = useAuth();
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

  const [sellerInitialTab, setSellerInitialTab] = useState('dashboard');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedNurseryId, setSelectedNurseryId] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const pendingScrollSection = useRef(null);
  const [activeSection, setActiveSection] = useState('home');
  const [selectedRolesForRegistration, setSelectedRolesForRegistration] = useState([]);

  const handleWorkspaceSwitch = async (targetRole) => {
    setIsProfileMenuOpen(false);

    // If target role is pending registration setup (e.g. marked with [नोंदणी करा]), directly open its registration form
    const roleMeta = user?.roles?.find(
      (r) => (typeof r === 'object' ? r.role : r) === targetRole
    );
    const isPendingSetup = roleMeta && typeof roleMeta === 'object' && roleMeta.is_profile_completed === false;

    if (isPendingSetup) {
      if (targetRole === 'seller') navigateTo('seller_register');
      else if (targetRole === 'nursery_owner') navigateTo('nursery_register');
      else navigateTo('farmer_register');
      return;
    }

    // Determine the business name and nursery_id for targetRole from user.roles
    let targetBizName = user?.business_name;
    let targetNid = user?.nursery_id;
    if (user?.roles) {
      const matchRole = user.roles.find(
        (r) => (typeof r === 'object' ? r.role : r) === targetRole
      );
      if (matchRole && typeof matchRole === 'object') {
        if (matchRole.business_name) targetBizName = matchRole.business_name;
        if (matchRole.nursery_id) targetNid = matchRole.nursery_id;
      }
    }

    // 1. Immediately update active role locally in user state for instant responsive UI switch
    if (user) {
      const updatedLocal = {
        ...user,
        role: targetRole,
        active_role: targetRole,
        business_name: targetBizName,
        nursery_id: targetNid,
      };
      syncUserData(updatedLocal);
    }

    // 2. Navigate immediately to the target dashboard view
    if (targetRole === 'nursery_owner') {
      navigateTo('nursery_dashboard');
    } else if (targetRole === 'seller') {
      setSellerInitialTab('dashboard');
      navigateTo('seller_dashboard');
    } else if (targetRole === 'admin') {
      navigateTo('admin_dashboard');
    } else {
      navigateTo('home');
    }

    // 3. Persist workspace switch with the backend in real-time
    try {
      const res = await switchRole(targetRole);
      if (res && res.status === 'incomplete_profile') {
        if (targetRole === 'seller') navigateTo('seller_register');
        else if (targetRole === 'nursery_owner') navigateTo('nursery_register');
        else navigateTo('farmer_register');
      } else if (res && res.user) {
        syncUserData(res.user, res.token);
      }
    } catch (err) {
      console.warn('Workspace switch API notice:', err);
    }
  };

  // Handle public smooth scrolling navigation for the 4 landing sections
  const handlePublicNavClick = (sectionId) => {
    if (currentView === 'landing') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
      setActiveSection(sectionId);
    } else {
      pendingScrollSection.current = sectionId;
      navigateTo('landing');
    }
  };

  // When returning to landing from another view, wait until target element is rendered then scroll
  useEffect(() => {
    if (currentView !== 'landing' || !pendingScrollSection.current) return;

    const targetId = pendingScrollSection.current;
    let frameId;
    let attempts = 0;

    const checkAndScroll = () => {
      const el = document.getElementById(targetId);
      if (el) {
        pendingScrollSection.current = null;
        el.scrollIntoView({ behavior: 'smooth' });
        setActiveSection(targetId);
        return true;
      }
      return false;
    };

    if (!checkAndScroll()) {
      const poll = () => {
        attempts++;
        if (checkAndScroll() || attempts > 60) {
          return;
        }
        frameId = requestAnimationFrame(poll);
      };
      frameId = requestAnimationFrame(poll);
    }

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [currentView]);

  // IntersectionObserver to spy on the four navbar-linked sections
  useEffect(() => {
    if (currentView !== 'landing') return;

    const sectionIds = ['home', 'catalog-products', 'agro-centers', 'agri-shops'];
    const elements = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries.filter((entry) => entry.isIntersecting);
        if (intersecting.length > 0) {
          intersecting.sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          setActiveSection(intersecting[0].target.id);
        }
      },
      {
        root: null,
        rootMargin: '-110px 0px -40% 0px',
        threshold: [0.1, 0.3, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));

    const handleScroll = () => {
      if (window.scrollY < 120) {
        setActiveSection('home');
      } else if ((window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 60)) {
        setActiveSection('agri-shops');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [currentView]);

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

  const getUserRole = () => {
    if (!user) return 'guest';
    // If on a specific portal view, reflect that portal role if user has access to it
    if (currentView === 'nursery_dashboard') return 'nursery_owner';
    if (currentView === 'seller_dashboard') return 'seller';
    if (currentView === 'admin_dashboard') return 'admin';
    const role = (user.active_role || user.role || '').toLowerCase();
    if (role === 'nursery_owner' || role === 'nursery') return 'nursery_owner';
    if (role === 'seller' || role === 'retailer' || role === 'agri_retailer') return 'seller';
    if (role === 'admin') return 'admin';
    return 'farmer';
  };

  const isPortalView = ['seller_dashboard', 'nursery_dashboard', 'admin_dashboard'].includes(currentView);

  // Route guard: Redirect unauthenticated users and enforce multi-role separation
  useEffect(() => {
    if (!user) {
      if (currentView === 'home' || currentView === 'profile' || currentView === 'seller_dashboard' || currentView === 'nursery_dashboard' || currentView === 'admin_dashboard') {
        setCurrentView('landing');
        try {
          sessionStorage.setItem('krushilink_current_view', 'landing');
        } catch {}
      } else if (currentView === 'my_orders') {
        setCurrentView('signin');
        try {
          sessionStorage.setItem('krushilink_current_view', 'signin');
        } catch {}
      }
      return;
    }

    // Role-based route guard respecting multi-role users
    const userRoleList = (user?.roles || []).map((r) => (typeof r === 'object' ? r.role : r).toLowerCase());
    const hasNursery = userRoleList.includes('nursery_owner') || userRoleList.includes('nursery') || user?.role === 'nursery_owner' || user?.active_role === 'nursery_owner';
    const hasSeller = userRoleList.includes('seller') || userRoleList.includes('retailer') || user?.role === 'seller' || user?.active_role === 'seller';
    const hasAdmin = userRoleList.includes('admin') || user?.role === 'admin' || user?.active_role === 'admin';
    const hasFarmer = userRoleList.includes('farmer') || user?.role === 'farmer' || (!hasNursery && !hasSeller && !hasAdmin);

    if (currentView === 'nursery_dashboard') {
      if (!hasNursery) {
        setCurrentView(hasSeller ? 'seller_dashboard' : hasAdmin ? 'admin_dashboard' : 'home');
      }
    } else if (currentView === 'seller_dashboard') {
      if (!hasSeller) {
        setCurrentView(hasNursery ? 'nursery_dashboard' : hasAdmin ? 'admin_dashboard' : 'home');
      }
    } else if (currentView === 'admin_dashboard') {
      if (!hasAdmin) {
        setCurrentView(hasNursery ? 'nursery_dashboard' : hasSeller ? 'seller_dashboard' : 'home');
      }
    } else if (currentView === 'home') {
      if (!hasFarmer) {
        setCurrentView(hasNursery ? 'nursery_dashboard' : hasSeller ? 'seller_dashboard' : 'landing');
      }
    }
  }, [currentView, user]);

  const handleLogout = () => {
    setIsProfileMenuOpen(false);
    logout();
    setViewHistory([]);
    try {
      sessionStorage.removeItem('krushilink_nav_history');
      sessionStorage.setItem('krushilink_current_view', 'landing');
    } catch {}
    setCurrentView('landing');
  };

  // Canonical Dashboard per Role
  const getRoleDashboard = () => {
    if (!user) return 'landing';
    const role = getUserRole();
    if (role === 'nursery_owner') return 'nursery_dashboard';
    if (role === 'seller') return 'seller_dashboard';
    if (role === 'admin') return 'admin_dashboard';
    return 'home';
  };

  // Canonical Home: Public Home for marketplace browsing; Farmer Home for active farmers
  const getCanonicalHome = () => {
    if (!user) return 'landing';
    const role = getUserRole();
    if (role === 'farmer') return 'home';
    return 'landing';
  };

  // Loop-free bounded navigation with role authorization check
  const navigateTo = (nextView) => {
    if (!VALID_VIEWS.includes(nextView) || nextView === currentView) return;

    if (user) {
      const userRoleList = (user?.roles || []).map((r) => (typeof r === 'object' ? r.role : r).toLowerCase());
      const hasNursery = userRoleList.includes('nursery_owner') || userRoleList.includes('nursery') || user?.role === 'nursery_owner' || user?.active_role === 'nursery_owner';
      const hasSeller = userRoleList.includes('seller') || userRoleList.includes('retailer') || user?.role === 'seller' || user?.active_role === 'seller';
      const hasAdmin = userRoleList.includes('admin') || user?.role === 'admin' || user?.active_role === 'admin';

      if (!hasSeller && nextView === 'seller_dashboard') return;
      if (!hasNursery && nextView === 'nursery_dashboard') return;
      if (!hasAdmin && nextView === 'admin_dashboard') return;
    }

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
      {/* Top Bar & Main Navbar (Persistent across public & app pages, hidden on focused auth flows and role portals) */}
      {!AUTH_FOCUS_VIEWS.includes(currentView) && !isPortalView && (
        <div className="header-wrapper">
          <div className="top-bar">
            <div className="top-bar-left">
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#15803d', fontWeight: '700' }}>
                <ShieldCheck size={16} /> {t('escrowGuarantee')} • {t('escrowMotherStockBadge')}
              </span>
            </div>

            <div className="top-bar-right">
              {/* Multilingual Switcher */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Globe size={14} color="#64748b" />
                <button
                  onClick={() => setLanguage('en')}
                  aria-pressed={language === 'en'}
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
                <span>•</span>
                <button
                  onClick={() => setLanguage('mr')}
                  aria-pressed={language === 'mr'}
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
                  aria-pressed={language === 'hi'}
                  style={{
                    fontSize: '12px',
                    fontWeight: language === 'hi' ? '800' : '500',
                    color: language === 'hi' ? '#15803d' : '#64748b',
                    background: language === 'hi' ? '#dcfce7' : 'transparent',
                    padding: '2px 6px',
                    borderRadius: '4px',
                  }}
                >
                  हिन्दी
                </button>
              </div>
            </div>
          </div>

          {/* Main Navbar */}
          <div className="main-navbar">
            {/* Brand Logo - Role-aware: Farmers to Home; Sellers to Seller Dashboard; all others to Public Home */}
            <KrushiLinkLogo onClick={() => {
              if (user && getUserRole() === 'farmer') {
                navigateTo(currentView === 'landing' ? 'landing' : 'home');
              } else if (user && getUserRole() === 'seller') {
                setSellerInitialTab('dashboard');
                navigateTo('seller_dashboard');
              } else {
                handlePublicNavClick('home');
              }
            }} />

            {/* Role-Specific Nav Items */}
            <div className="nav-links-area">
              {getUserRole() === 'nursery_owner' && (
                <>
                  <button
                    onClick={() => navigateTo('landing')}
                    className={`nav-item-btn ${currentView === 'landing' ? 'active' : ''}`}
                  >
                    {t('home')}
                  </button>
                  <button
                    onClick={() => navigateTo('catalog')}
                    className={`nav-item-btn ${currentView === 'catalog' ? 'active' : ''}`}
                  >
                    <Package size={15} color="#059669" /> {t('marketplace')}
                  </button>
                  <button
                    onClick={() => navigateTo('nearby_nurseries')}
                    className={`nav-item-btn ${currentView === 'nearby_nurseries' ? 'active' : ''}`}
                  >
                    <Building2 size={15} color="#059669" /> {t('nearbyNurseries')}
                  </button>
                  <button
                    onClick={() => navigateTo('agri_shops')}
                    className={`nav-item-btn ${currentView === 'agri_shops' ? 'active' : ''}`}
                  >
                    <Store size={15} color="#059669" /> {t('agriShopsNav')}
                  </button>
                  <button
                    onClick={() => navigateTo('compare_varieties')}
                    className={`nav-item-btn ${currentView === 'compare_varieties' ? 'active' : ''}`}
                  >
                    <GitCompare size={15} color="#059669" /> {t('compareVarieties')}
                  </button>
                </>
              )}

              {getUserRole() === 'seller' && (
                <>
                  <button
                    onClick={() => {
                      setSellerInitialTab('dashboard');
                      navigateTo('seller_dashboard');
                    }}
                    className={`nav-item-btn ${currentView === 'seller_dashboard' ? 'active' : ''}`}
                  >
                    <Store size={15} color="#0284c7" /> {t('myDashboard')}
                  </button>
                  <button
                    onClick={() => {
                      setSellerInitialTab('dashboard');
                      navigateTo('profile');
                    }}
                    className={`nav-item-btn ${currentView === 'profile' ? 'active' : ''}`}
                  >
                    <User size={15} color="#0284c7" /> {t('profile')}
                  </button>
                  <button
                    onClick={handleLogout}
                    className="nav-item-btn"
                    style={{ color: '#dc2626', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <LogOut size={15} color="#dc2626" /> {t('logout')}
                  </button>
                </>
              )}

              {getUserRole() === 'farmer' && (
                <>
                  <button
                    onClick={() => navigateTo('landing')}
                    className={`nav-item-btn ${currentView === 'landing' ? 'active' : ''}`}
                  >
                    {t('home')}
                  </button>
                  <button
                    onClick={() => navigateTo('home')}
                    className={`nav-item-btn ${currentView === 'home' ? 'active' : ''}`}
                  >
                    <Sprout size={15} color="#15803d" /> {t('farmerDashboard')}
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
                </>
              )}

              {(!user || getUserRole() === 'guest') && (
                <>
                  <button
                    onClick={() => handlePublicNavClick('home')}
                    className={`nav-item-btn ${currentView === 'landing' && activeSection === 'home' ? 'active' : ''}`}
                  >
                    {t('home')}
                  </button>
                  <button
                    onClick={() => handlePublicNavClick('catalog-products')}
                    className={`nav-item-btn ${(currentView === 'landing' && activeSection === 'catalog-products') || currentView === 'catalog' ? 'active' : ''}`}
                  >
                    {t('catalog')}
                  </button>
                  <button
                    onClick={() => handlePublicNavClick('agro-centers')}
                    className={`nav-item-btn ${(currentView === 'landing' && activeSection === 'agro-centers') || currentView === 'nearby_nurseries' ? 'active' : ''}`}
                  >
                    <MapPin size={15} color="#15803d" /> {t('nearbyNurseries')}
                  </button>
                  <button
                    onClick={() => handlePublicNavClick('agri-shops')}
                    className={`nav-item-btn ${(currentView === 'landing' && activeSection === 'agri-shops') || currentView === 'agri_shops' ? 'active' : ''}`}
                  >
                    <Store size={15} color="#059669" /> {t('agriShopsNav')}
                  </button>
                </>
              )}
            </div>

            {/* Right Area: Cart & Role-aware Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {/* Direct My Dashboard Action for Nursery Owner */}
              {user && getUserRole() === 'nursery_owner' && (
                <button
                  onClick={() => navigateTo('nursery_dashboard')}
                  className="btn btn-primary btn-sm"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#059669',
                    borderColor: '#059669',
                    fontWeight: '700',
                  }}
                >
                  <Sprout size={16} />
                  <span>{t('myDashboard')}</span>
                </button>
              )}

              {/* Direct My Dashboard Action for Seller is streamlined into main seller navbar */}

              {/* Cart Button: ONLY visible for Farmers and Guests */}
              {(!user || getUserRole() === 'farmer') && (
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
              )}

              {/* User Profile Dropdown or Guest Sign In */}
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
                        background: getUserRole() === 'nursery_owner'
                          ? 'linear-gradient(135deg, #059669 0%, #047857 100%)'
                          : getUserRole() === 'seller'
                          ? 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)'
                          : 'linear-gradient(135deg, #15803d 0%, #059669 100%)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                        fontWeight: '800',
                      }}
                    >
                      {user.name ? (String(user.name)).trim()[0]?.toUpperCase() : 'U'}
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: '700' }}>
                      {user.name ? String(user.name).split(' ')[0] : t('userFallback')}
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
                          {user.business_name || user.name || t('userFallback')}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          {user.phone || user.email || ''}
                        </div>
                        <div style={{ marginTop: '6px' }}>
                          <span
                            className={`badge ${getUserRole() === 'nursery_owner' ? 'badge-green' : getUserRole() === 'seller' ? 'badge-blue' : 'badge-green'}`}
                            style={{ fontSize: '10px', textTransform: 'capitalize' }}
                          >
                            {t(getUserRole() === 'nursery_owner' ? 'roleNurseryOwner' : getUserRole() === 'seller' ? 'roleSeller' : 'roleFarmer')}
                          </span>
                        </div>
                      </div>

                      {/* Multi-role Workspace Switcher - Only shown when user has more than 1 role */}
                      {user.roles && user.roles.length > 1 && (
                        <div style={{ padding: '6px 12px', borderBottom: '1px solid #f1f5f9', marginBottom: '6px' }}>
                          <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                            {t('workspaces')}
                          </div>
                          {user.roles.map((r) => {
                            const isActive = getUserRole() === r.role || (user.role === r.role);
                            const roleTitle = t(r.role === 'nursery_owner' ? 'roleNurseryOwner' : r.role === 'seller' ? 'roleSeller' : r.role === 'admin' ? 'roleAdmin' : 'roleFarmer');
                            return (
                              <button
                                key={r.role}
                                onClick={() => handleWorkspaceSwitch(r.role)}
                                style={{
                                  width: '100%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  padding: '6px 8px',
                                  borderRadius: '6px',
                                  border: 'none',
                                  background: isActive ? '#ecfdf5' : '#f8fafc',
                                  cursor: 'pointer',
                                  marginBottom: '4px',
                                  textAlign: 'left'
                                }}
                              >
                                <span style={{ fontSize: '12px', fontWeight: isActive ? '800' : '600', color: isActive ? '#059669' : '#334155' }}>
                                  {isActive ? '✓ ' : ''}{roleTitle}
                                </span>
                                {!r.is_profile_completed ? (
                                  <span style={{ fontSize: '9.5px', background: '#fef3c7', color: '#b45309', padding: '2px 6px', borderRadius: '4px', fontWeight: '800' }}>{t('completeSetup')}</span>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Dropdown items for Nursery Owner */}
                      {getUserRole() === 'nursery_owner' && (
                        <>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              navigateTo('nursery_dashboard');
                            }}
                            className="profile-menu-item"
                            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '8px', border: 'none', background: currentView === 'nursery_dashboard' ? '#ecfdf5' : 'transparent', color: '#059669', fontSize: '13px', fontWeight: '700', cursor: 'pointer', textAlign: 'left' }}
                          >
                            <Sprout size={16} color="#059669" />
                            <span>{t('nurseryDashboard')}</span>
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              navigateTo('landing');
                            }}
                            className="profile-menu-item"
                            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '8px', border: 'none', background: currentView === 'landing' ? '#f0fdf4' : 'transparent', color: '#334155', fontSize: '13px', fontWeight: '600', cursor: 'pointer', textAlign: 'left' }}
                          >
                            <Store size={16} color="#64748b" />
                            <span>{t('publicMarketplace')}</span>
                          </button>
                        </>
                      )}

                      {/* Dropdown items for Seller */}
                      {getUserRole() === 'seller' && (
                        <>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              setSellerInitialTab('dashboard');
                              navigateTo('seller_dashboard');
                            }}
                            className="profile-menu-item"
                            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '8px', border: 'none', background: currentView === 'seller_dashboard' ? '#f0f9ff' : 'transparent', color: '#0284c7', fontSize: '13px', fontWeight: '700', cursor: 'pointer', textAlign: 'left' }}
                          >
                            <Store size={16} color="#0284c7" />
                            <span>{t('myDashboard')}</span>
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              setSellerInitialTab('dashboard');
                              navigateTo('profile');
                            }}
                            className="profile-menu-item"
                            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '8px', border: 'none', background: currentView === 'profile' ? '#f0f9ff' : 'transparent', color: '#0284c7', fontSize: '13px', fontWeight: '700', cursor: 'pointer', textAlign: 'left' }}
                          >
                            <User size={16} color="#0284c7" />
                            <span>{t('profile')}</span>
                          </button>
                        </>
                      )}

                      {/* Dropdown items for Farmer */}
                      {getUserRole() === 'farmer' && (
                        <>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              navigateTo('home');
                            }}
                            className="profile-menu-item"
                            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '8px', border: 'none', background: currentView === 'home' ? '#f0fdf4' : 'transparent', color: '#15803d', fontSize: '13px', fontWeight: '700', cursor: 'pointer', textAlign: 'left' }}
                          >
                            <Sprout size={16} color="#15803d" />
                            <span>{t('farmerDashboard')}</span>
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              navigateTo('profile');
                            }}
                            className="profile-menu-item"
                            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '8px', border: 'none', background: currentView === 'profile' ? '#f0fdf4' : 'transparent', color: currentView === 'profile' ? '#15803d' : '#334155', fontSize: '13px', fontWeight: '600', cursor: 'pointer', textAlign: 'left' }}
                          >
                            <User size={16} color={currentView === 'profile' ? '#15803d' : '#64748b'} />
                            <span>{t('profile')}</span>
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              navigateTo('my_orders');
                            }}
                            className="profile-menu-item"
                            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '8px', border: 'none', background: currentView === 'my_orders' ? '#f0fdf4' : 'transparent', color: currentView === 'my_orders' ? '#15803d' : '#334155', fontSize: '13px', fontWeight: '600', cursor: 'pointer', textAlign: 'left' }}
                          >
                            <Package size={16} color={currentView === 'my_orders' ? '#15803d' : '#64748b'} />
                            <span>{t('myOrders')}</span>
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              navigateTo('landing');
                            }}
                            className="profile-menu-item"
                            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '8px', border: 'none', background: currentView === 'landing' ? '#f0fdf4' : 'transparent', color: '#334155', fontSize: '13px', fontWeight: '600', cursor: 'pointer', textAlign: 'left' }}
                          >
                            <Store size={16} color="#64748b" />
                            <span>{t('publicMarketplace')}</span>
                          </button>
                        </>
                      )}

                      <div style={{ height: '1px', background: '#f1f5f9', margin: '6px 0' }} />

                      {/* Logout */}
                      <button
                        onClick={handleLogout}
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
                        <span>{t('logout')}</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    onClick={() => navigateTo('signin')}
                    className="btn btn-secondary btn-sm"
                    style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <User size={15} />
                    <span>{t('login')}</span>
                  </button>
                  <button
                    onClick={() => navigateTo('role_selection')}
                    className="btn btn-primary btn-sm"
                    style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <span>{t('getStarted')}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className={isPortalView ? 'portal-main-wrapper' : 'main-content'}>
        {currentView === 'landing' && (
          <LandingPageView
            onGetStarted={() => navigateTo('role_selection')}
            onAlreadyHaveAccount={() => navigateTo('signin')}
            onNavigateMarketplace={() => navigateTo('catalog')}
            onNavigateToNurseries={() => navigateTo('nearby_nurseries')}
            onNavigateToShops={() => navigateTo('agri_shops')}
            onNavigateToDiseaseDetection={() => {
              if (user && (getUserRole() === 'nursery_owner' || getUserRole() === 'seller')) return;
              navigateTo('disease_detection');
            }}
            onNavigateToRecommendations={() => {
              if (user && (getUserRole() === 'nursery_owner' || getUserRole() === 'seller')) return;
              navigateTo('smart_recommendations');
            }}
            onNavigateToInventory={() => navigateTo(getRoleDashboard())}
            onNavigateToDashboard={() => navigateTo(getRoleDashboard())}
            onNavigateToCatalog={(cat) => navigateTo('catalog')}
            onSelectNursery={(id) => setSelectedNurseryId(id)}
            onSelectProduct={(p) => setSelectedProduct(p)}
          />
        )}

        {currentView === 'role_selection' && (
          <RoleSelectionView
            onBack={goBack}
            onSelectFarmer={() => {
              setSelectedRolesForRegistration(['farmer']);
              navigateTo('farmer_register');
            }}
            onSelectSeller={() => {
              setSelectedRolesForRegistration(['seller']);
              navigateTo('seller_register');
            }}
            onSelectNursery={() => {
              setSelectedRolesForRegistration(['nursery_owner']);
              navigateTo('nursery_register');
            }}
            onProceedWithRoles={(prime, roles) => {
              const normRoles = roles.map((r) => r === 'nursery' ? 'nursery_owner' : r);
              const normPrime = prime === 'nursery' ? 'nursery_owner' : prime;
              setSelectedRolesForRegistration(normRoles);
              if (normPrime === 'nursery_owner') navigateTo('nursery_register');
              else if (normPrime === 'seller') navigateTo('seller_register');
              else navigateTo('farmer_register');
            }}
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
          getUserRole() === 'seller' ? (
            <SellerDashboardView
              initialTab="dashboard"
              onBack={() => navigateTo('landing')}
              onLogout={handleLogout}
              onPreviewPublic={() => navigateTo('landing')}
              onSwitchWorkspace={handleWorkspaceSwitch}
            />
          ) : getUserRole() === 'nursery_owner' ? (
            <NurseryOwnerDashboardView
              onLogout={handleLogout}
              onPreviewPublic={() => navigateTo('landing')}
              onSwitchWorkspace={handleWorkspaceSwitch}
            />
          ) : (
            <FarmerProfileView onLogout={handleLogout} />
          )
        )}

        {currentView === 'seller_dashboard' && (
          <SellerDashboardView
            initialTab={sellerInitialTab}
            onBack={() => navigateTo('landing')}
            onLogout={handleLogout}
            onPreviewPublic={() => navigateTo('landing')}
            onSwitchWorkspace={handleWorkspaceSwitch}
          />
        )}

        {currentView === 'nursery_dashboard' && (
          <NurseryOwnerDashboardView
            onLogout={handleLogout}
            onPreviewPublic={() => navigateTo('landing')}
            onSwitchWorkspace={handleWorkspaceSwitch}
          />
        )}

        {currentView === 'admin_dashboard' && (
          <AdminDashboardView />
        )}

        {currentView === 'farmer_register' && (
          <FarmerRegistrationView
            onBack={() => navigateTo(user ? (user.role === 'nursery_owner' ? 'nursery_dashboard' : 'seller_dashboard') : 'role_selection')}
            onGoToLogin={() => navigateTo('signin')}
            onSuccessRegister={() => navigateTo('home')}
            selectedRoles={selectedRolesForRegistration}
            isExtension={Boolean(user && user.id)}
            existingUser={user}
          />
        )}

        {currentView === 'seller_register' && (
          <SellerRegistrationView
            onBack={() => navigateTo(user ? (user.role === 'nursery_owner' ? 'nursery_dashboard' : 'home') : 'role_selection')}
            onGoToLogin={() => navigateTo('signin')}
            onSuccessRegister={() => {
              setSellerInitialTab('dashboard');
              navigateTo('seller_dashboard');
            }}
            selectedRoles={selectedRolesForRegistration}
            isExtension={Boolean(user && user.id)}
            existingUser={user}
          />
        )}

        {currentView === 'nursery_register' && (
          <NurseryRegistrationView
            onBack={() => navigateTo(user ? (user.role === 'seller' ? 'seller_dashboard' : 'home') : 'role_selection')}
            onGoToLogin={() => navigateTo('signin')}
            onSuccessRegister={() => navigateTo('nursery_dashboard')}
            selectedRoles={selectedRolesForRegistration}
            isExtension={Boolean(user && user.id)}
            existingUser={user}
          />
        )}

        {currentView === 'signin' && (
          <LoginScreenView
            onBack={goBack}
            onGoToSignUp={() => navigateTo('role_selection')}
            onGoToForgotPassword={() => navigateTo('reset_password')}
            onSuccessLogin={(userRole) => {
              const cleanRole = (userRole || '').toLowerCase();
              if (cleanRole === 'seller' || cleanRole === 'retailer' || cleanRole === 'agri_retailer') {
                setSellerInitialTab('dashboard');
                navigateTo('seller_dashboard');
                return;
              }
              const returnToCart = sessionStorage.getItem('krushilink_return_to_cart') === 'true';
              if (returnToCart) {
                sessionStorage.removeItem('krushilink_return_to_cart');
                setIsCartOpen(true);
                navigateTo(getCanonicalHome());
                return;
              }
              if (cleanRole === 'nursery_owner' || cleanRole === 'nursery') {
                navigateTo('nursery_dashboard');
              } else if (cleanRole === 'admin') {
                navigateTo('admin_dashboard');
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
      {!AUTH_FOCUS_VIEWS.includes(currentView) && !isPortalView && (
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
                <span>{t('emailLabel')}: <strong>support@krushilink.gov.in</strong></span>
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

      <ForcePasswordChangeModal
        isOpen={Boolean(user && user.must_change_password)}
        onSuccess={() => {
          navigateTo(getRoleDashboard());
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
              {translateText('appRecoveryTitle', getAppLanguage())}
            </h2>
            <p style={{ fontSize: '14px', color: '#64748b', lineHeight: '1.5', marginBottom: '16px' }}>
              {translateText('appRecoveryDesc', getAppLanguage())}
            </p>
            {this.state.error && (
              <div style={{ textAlign: 'left', background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: '8px', fontSize: '12px', marginBottom: '16px', overflowX: 'auto', fontFamily: 'monospace' }}>
                {this.state.error.message || String(this.state.error)}
              </div>
            )}
            <button
              onClick={this.handleReset}
              style={{ background: '#15803d', color: '#ffffff', border: 'none', borderRadius: '8px', padding: '10px 20px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}
            >
              {translateText('restoreReloadHome', getAppLanguage())}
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
