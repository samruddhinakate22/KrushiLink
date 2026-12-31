import React from 'react';
import {
  Lock, ShieldAlert, Store, Package, UserCheck, ArrowRight,
  ArrowLeft, LogIn, UserPlus, RefreshCw, AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SellerDashboardView } from './SellerDashboardView';
import { NurseryOwnerDashboardView } from './NurseryOwnerDashboardView';

export const InventoryGateView = ({
  onBack,
  onTriggerLogin,
  onTriggerRegister,
  onNavigateFarmerHome,
}) => {
  const { user, t } = useAuth();

  // Check if current authenticated user has an authorized seller role
  const isAuthorizedSeller =
    user &&
    (user.role === 'seller' ||
      user.role === 'nursery_owner' ||
      user.role === 'retailer' ||
      user.role === 'admin' ||
      Boolean(user.business_name) ||
      Boolean(user.license_no));

  // If already authorized, render the appropriate role dashboard
  if (isAuthorizedSeller) {
    if (user?.role === 'nursery_owner' || user?.product_categories?.toLowerCase().includes('nursery')) {
      return <NurseryOwnerDashboardView onPreviewPublic={onBack} />;
    }
    return <SellerDashboardView initialTab="inventory" onBack={onBack} />;
  }

  // If logged in as Farmer, display role restriction guidance
  if (user && user.role === 'farmer') {
    return (
      <div style={{ maxWidth: '800px', margin: '0 auto', width: '100%', padding: '20px', boxSizing: 'border-box' }}>
        {onBack && (
          <button
            onClick={onBack}
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '18px' }}
          >
            <ArrowLeft size={16} /> {t('backToWelcome')}
          </button>
        )}

        <div
          className="card"
          style={{
            padding: '40px 28px',
            borderRadius: '20px',
            border: '2px solid #fed7aa',
            backgroundColor: '#ffffff',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              backgroundColor: '#fff7ed',
              color: '#ea580c',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto',
            }}
          >
            <ShieldAlert size={32} />
          </div>

          <h2 style={{ fontSize: '22px', fontWeight: '900', color: '#0f172a', margin: '0 0 8px 0' }}>
            {t('fc_roleRestrictionTitle')}
          </h2>

          <p style={{ fontSize: '14.5px', color: '#475569', lineHeight: '1.6', maxWidth: '580px', margin: '0 auto 20px auto' }}>
            {t('fc_roleRestrictionDesc', { name: user.name })}
          </p>

          <div
            style={{
              backgroundColor: '#f8fafc',
              borderRadius: '12px',
              padding: '16px',
              maxWidth: '520px',
              margin: '0 auto 28px auto',
              textAlign: 'left',
              fontSize: '13px',
              color: '#334155',
            }}
          >
            <div style={{ fontWeight: '800', marginBottom: '6px', color: '#0f172a' }}>{t('fc_supportedWebRoles')}</div>
            <div>• <strong>{t('roleFarmer')}:</strong> {t('fc_roleDescFarmerShort')}</div>
            <div>• <strong>{t('fc_roleAgriRetailerFull')}:</strong> {t('fc_roleDescSellerShort')}</div>
            <div>• <strong>{t('roleNurseryOwner')}:</strong> {t('fc_roleDescNurseryShort')}</div>
          </div>

          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={onTriggerLogin}
              className="btn btn-primary"
              style={{ padding: '12px 24px', fontWeight: '800', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <RefreshCw size={16} />
              <span>{t('fc_switchToSellerAccount')}</span>
            </button>

            <button
              onClick={onNavigateFarmerHome}
              className="btn btn-secondary"
              style={{ padding: '12px 24px', fontWeight: '800', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <span>{t('fc_returnToFarmerHome')}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If NOT logged in at all, display authentication & role authorization gate
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', width: '100%', padding: '20px', boxSizing: 'border-box' }}>
      {onBack && (
        <button
          onClick={onBack}
          className="btn btn-secondary btn-sm"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '18px' }}
        >
          <ArrowLeft size={16} /> {t('backToWelcome')}
        </button>
      )}

      <div
        className="card"
        style={{
          padding: '40px 28px',
          borderRadius: '20px',
          border: '2px solid #a7f3d0',
          backgroundColor: '#ffffff',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '20px',
            backgroundColor: '#ecfdf5',
            color: '#059669',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
          }}
        >
          <Lock size={32} />
        </div>

        <h2 style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a', margin: '0 0 8px 0' }}>
          {t('fc_protectedInventoryTitle')}
        </h2>

        <p style={{ fontSize: '14.5px', color: '#475569', lineHeight: '1.6', maxWidth: '580px', margin: '0 auto 24px auto' }}>
          {t('fc_protectedInventoryDesc')}
        </p>

        <div
          style={{
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '14px',
            padding: '16px 20px',
            maxWidth: '520px',
            margin: '0 auto 28px auto',
            textAlign: 'left',
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: '800', color: '#065f46', marginBottom: '6px' }}>
            {t('fc_supportedWebRoles')}
          </div>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: '#166534', lineHeight: '1.6' }}>
            <li><strong>{t('roleNurseryOwner')}:</strong> {t('fc_roleGateNurseryDesc')}</li>
            <li><strong>{t('fc_roleAgriRetailerFull')}:</strong> {t('fc_roleGateSellerDesc')}</li>
            <li><strong>{t('roleFarmer')}:</strong> {t('fc_roleGateFarmerDesc')}</li>
          </ul>
        </div>

        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={onTriggerLogin}
            className="btn btn-primary btn-lg"
            style={{
              padding: '12px 26px',
              fontWeight: '800',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <LogIn size={18} />
            <span>{t('fc_signInAsSeller')}</span>
          </button>

          <button
            onClick={onTriggerRegister}
            className="btn btn-secondary btn-lg"
            style={{
              padding: '12px 26px',
              fontWeight: '800',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <UserPlus size={18} />
            <span>{t('fc_registerNewBusiness')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
