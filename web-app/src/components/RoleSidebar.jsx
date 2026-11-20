import React from 'react';
import {
  LayoutDashboard, Store, Building2, Package, PackagePlus,
  Sprout, Award, ShoppingCart, TrendingUp, Settings, LogOut,
  X, ShieldCheck, ChevronRight, User, ExternalLink, Star, BarChart3
} from 'lucide-react';
import { IoniconsLeaf } from './KrushiLinkLogo';

export const RoleSidebar = ({
  role = 'nursery_owner', // 'nursery_owner' | 'seller'
  activeTab = 'dashboard',
  onSelectTab,
  onLogout,
  user = {},
  isMobileOpen = false,
  onCloseMobile,
  pendingOrdersCount = 0,
  lowStockCount = 0,
  onPreviewPublic,
  onSwitchWorkspace,
}) => {
  const isNursery = role === 'nursery_owner';

  // Navigation Items per role - Exactly 5 items for Nursery Owner, Exactly 4 items for Seller
  const navItems = isNursery
    ? [
        { key: 'dashboard', label: 'Dashboard', labelMr: 'डॅशबोर्ड', icon: LayoutDashboard },
        { key: 'nursery', label: 'My Nursery', labelMr: 'माझी रोपवाटिका', icon: Building2 },
        { key: 'inventory', label: 'Seedling Inventory', labelMr: 'रोपे साठा', icon: Sprout, badge: lowStockCount > 0 ? `${lowStockCount} low` : null, badgeColor: '#ef4444' },
        { key: 'orders', label: 'Orders', labelMr: 'ऑर्डर्स', icon: ShoppingCart, badge: pendingOrdersCount > 0 ? String(pendingOrdersCount) : null, badgeColor: '#10B981' },
        { key: 'settings', label: 'Settings', labelMr: 'सेटिंग्ज', icon: Settings },
      ]
    : [
        { key: 'dashboard', label: 'Dashboard', labelMr: 'डॅशबोर्ड', icon: LayoutDashboard },
        { key: 'orders', label: 'Customer Orders', labelMr: 'ग्राहक ऑर्डर्स', icon: ShoppingCart, badge: pendingOrdersCount > 0 ? String(pendingOrdersCount) : null, badgeColor: '#10B981' },
        { key: 'inventory', label: 'Inventory', labelMr: 'साठा व्यवस्थापन', icon: Package, badge: lowStockCount > 0 ? `${lowStockCount} low` : null, badgeColor: '#ef4444' },
        { key: 'settings', label: 'Settings', labelMr: 'सेटिंग्ज', icon: Settings },
      ];

  const brandTitle = isNursery ? 'KrushiLink Nursery' : 'KrushiLink Agri Shop';
  const roleBadge = isNursery ? 'Govt. Certified Nursery' : 'MahaAgri Input Dealer';
  const themeColor = '#047857';

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            zIndex: 998,
            backdropFilter: 'blur(3px)',
            transition: 'opacity 0.2s ease',
          }}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container - Bottle Green Palette for both Nursery Owner and Seller */}
      <aside
        className={`krushilink-role-sidebar ${isMobileOpen ? 'mobile-open' : ''}`}
        style={{
          width: '270px',
          minWidth: '270px',
          backgroundColor: '#022C22',
          color: '#f8fafc',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderRight: '1px solid rgba(16, 185, 129, 0.18)',
          zIndex: 999,
          height: '100vh',
          position: 'sticky',
          top: 0,
          userSelect: 'none',
          transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Top Header & Navigation */}
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' }}>
          {/* Brand Header */}
          <div
            style={{
              padding: '20px 18px 16px 18px',
              borderBottom: '1px solid rgba(16, 185, 129, 0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  backgroundColor: '#064E3B',
                  border: '1px solid #10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 10px rgba(16, 185, 129, 0.25)',
                }}
              >
                <IoniconsLeaf size={20} color="#34d399" />
              </div>
              <div>
                <div style={{ fontSize: '16px', fontWeight: '800', color: '#ffffff', letterSpacing: '-0.3px', lineHeight: 1.2 }}>
                  {brandTitle}
                </div>
                <div style={{ fontSize: '11px', color: '#a7f3d0', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                  <ShieldCheck size={11} color="#10b981" />
                  <span>{roleBadge}</span>
                </div>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              onClick={onCloseMobile}
              className="role-sidebar-close-btn"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                color: '#cbd5e1',
                display: 'none', // Controlled via CSS media query
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
              title="Close navigation"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Links */}
          <nav style={{ padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
            <div style={{ padding: '4px 10px 8px 10px', fontSize: '10px', fontWeight: '800', color: '#6ee7b7', textTransform: 'uppercase', letterSpacing: '0.8px', opacity: 0.85 }}>
              Management Portal
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.key ||
                (item.key === 'inventory' && activeTab === 'products') ||
                (item.key === 'nursery' && activeTab === 'profile') ||
                (item.key === 'dashboard' && activeTab === 'sales');
              return (
                <button
                  key={item.key}
                  onClick={() => {
                    onSelectTab(item.key);
                    if (onCloseMobile) onCloseMobile();
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '9px',
                    border: 'none',
                    backgroundColor: isActive ? 'rgba(16, 185, 129, 0.16)' : 'transparent',
                    color: isActive ? '#34d399' : '#cbd5e1',
                    fontSize: '13.5px',
                    fontWeight: isActive ? '700' : '500',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    borderLeft: isActive ? '3.5px solid #10B981' : '3.5px solid transparent',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.08)';
                      e.currentTarget.style.color = '#ffffff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = '#cbd5e1';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
                    <Icon size={18} color={isActive ? '#10b981' : '#94a3b8'} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      style={{
                        backgroundColor: item.badgeColor || '#10B981',
                        color: '#ffffff',
                        fontSize: '10.5px',
                        fontWeight: '700',
                        padding: '2px 7px',
                        borderRadius: '999px',
                        lineHeight: 1.2,
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* User Profile Card & Logout */}
          <div
            style={{
              padding: '16px 14px',
              borderTop: '1px solid rgba(16, 185, 129, 0.14)',
              backgroundColor: '#011f18',
            }}
          >
            {/* User Details */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '9px',
                  backgroundColor: '#064E3B',
                  border: '1px solid #10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#34d399',
                  fontWeight: '800',
                  fontSize: '14px',
                  flexShrink: 0,
                }}
              >
                {(String(user?.name || user?.business_name || 'U')).trim()[0]?.toUpperCase() || 'U'}
              </div>

              <div style={{ overflow: 'hidden' }}>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: '700',
                    color: '#ffffff',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                  title={user?.business_name || user?.name}
                >
                  {user?.business_name || user?.name || (isNursery ? 'Certified Nursery' : 'Agri Dealer')}
                </div>
                <div style={{ fontSize: '11px', color: '#6ee7b7', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>{user?.district || 'Maharashtra'}</span>
                  {user?.license_no && (
                    <>
                      <span>•</span>
                      <span style={{ fontSize: '10px', color: '#a7f3d0' }}>{String(user.license_no).slice(0, 12)}...</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Workspace Switcher in Sidebar if user has multiple roles */}
            {user?.roles && user.roles.length > 1 && (
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '10px', color: '#6ee7b7', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px', fontWeight: '800' }}>
                  Switch Workspace
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {user.roles.map((r) => {
                    const activeWorkspaceRole = role || user?.active_role || user?.role;
                    const isCurrent = activeWorkspaceRole === r.role;
                    const label = r.role === 'nursery_owner' ? 'Nursery Owner' : r.role === 'seller' ? 'Agri Retailer' : 'Farmer';
                    const bizName = r.business_name || (r.role === 'seller' ? 'Sadguru Sheti Seva Kendra' : r.role === 'nursery_owner' ? 'Krushi vidyan ropvatika' : user?.name);
                    const isPendingSetup = r.is_profile_completed === false;
                    return (
                      <button
                        key={r.role}
                        onClick={() => onSwitchWorkspace && onSwitchWorkspace(r.role)}
                        disabled={isCurrent}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7px 10px',
                          borderRadius: '6px',
                          border: isCurrent
                            ? '1px solid #10b981'
                            : isPendingSetup
                              ? '1px dashed #f59e0b'
                              : '1px solid rgba(16, 185, 129, 0.2)',
                          backgroundColor: isCurrent
                            ? 'rgba(16, 185, 129, 0.2)'
                            : isPendingSetup
                              ? 'rgba(245, 158, 11, 0.12)'
                              : 'rgba(2, 44, 34, 0.6)',
                          color: isCurrent
                            ? '#a7f3d0'
                            : isPendingSetup
                              ? '#fde68a'
                              : '#d1fae5',
                          fontSize: '11px',
                          fontWeight: isCurrent ? '800' : '600',
                          cursor: isCurrent ? 'default' : 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', overflow: 'hidden', textAlign: 'left' }}>
                          <span style={{ fontSize: '11.5px', fontWeight: '800', color: isCurrent ? '#a7f3d0' : '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '170px' }}>
                            {bizName}
                          </span>
                          <span style={{ fontSize: '9.5px', color: isCurrent ? '#6ee7b7' : '#94a3b8' }}>
                            {label}
                          </span>
                        </div>
                        {isCurrent ? (
                          <span style={{ fontSize: '10px', color: '#34d399', backgroundColor: 'rgba(52, 211, 153, 0.2)', padding: '2px 6px', borderRadius: '4px', fontWeight: '800' }}>Active</span>
                        ) : isPendingSetup ? (
                          <span style={{ fontSize: '9.5px', color: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.25)', padding: '2px 6px', borderRadius: '4px', fontWeight: '800' }}>
                            नोंदणी करा
                          </span>
                        ) : (
                          <ChevronRight size={13} color="#94a3b8" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Logout Action */}
            <button
              onClick={onLogout}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                backgroundColor: 'rgba(239, 68, 68, 0.08)',
                color: '#f87171',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'background 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.18)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.08)';
              }}
            >
              <LogOut size={14} color="#f87171" />
              <span>Logout / बाहेर पडा</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Embedded CSS for responsive mobile drawer */}
      <style>{`
        @media (max-width: 991px) {
          .krushilink-role-sidebar {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            bottom: 0 !important;
            height: 100vh !important;
            transform: translateX(-100%);
          }
          .krushilink-role-sidebar.mobile-open {
            transform: translateX(0);
          }
          .role-sidebar-close-btn {
            display: flex !important;
          }
        }
      `}</style>
    </>
  );
};

