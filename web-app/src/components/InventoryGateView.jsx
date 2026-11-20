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
  const { user, language, t } = useAuth();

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
            {language === 'mr' ? 'भूमिका अधिकृतता मर्यादा: शेतकरी खाते' : language === 'hi' ? 'भूमिका प्राधिकरण सूचना: किसान खाता' : 'Role Authorization Notice: Farmer Account'}
          </h2>

          <p style={{ fontSize: '14.5px', color: '#475569', lineHeight: '1.6', maxWidth: '580px', margin: '0 auto 20px auto' }}>
            {language === 'mr'
              ? `आपण सध्या शेतकरी (${user.name}) म्हणून लॉगिन आहात. इन्व्हेंटरी आणि साठा व्यवस्थापन केवळ शासकीय नोंदणीकृत रोपवाटिका चालक आणि कृषी केंद्र विक्रेत्यांसाठी राखीव आहे.`
              : language === 'hi'
              ? `आप वर्तमान में किसान (${user.name}) के रूप में लॉगिन हैं। इन्वेंट्री और स्टॉक प्रबंधन केवल सरकारी पंजीकृत नर्सरी मालिकों और कृषि केंद्र विक्रेताओं के लिए आरक्षित है।`
              : `You are currently signed in with a Farmer account (${user.name}). Inventory management is reserved exclusively for registered Nursery Owners and Agricultural Retailers / Input Sellers.`}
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
            <div style={{ fontWeight: '800', marginBottom: '6px', color: '#0f172a' }}>Supported Web Roles:</div>
            <div>• <strong>Farmer:</strong> Browse verified nurseries, order saplings & fertilizers, escrow protected delivery.</div>
            <div>• <strong>Agri Retailer / Input Seller:</strong> Manage inventory, seeds, fertilizers, pricing & orders.</div>
            <div>• <strong>Nursery Owner:</strong> Manage sapling batches, ICAR root-hardened stock & mother orchard listings.</div>
          </div>

          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={onTriggerLogin}
              className="btn btn-primary"
              style={{ padding: '12px 24px', fontWeight: '800', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <RefreshCw size={16} />
              <span>{language === 'mr' ? 'विक्रेता खात्यात स्विच करा' : language === 'hi' ? 'विक्रेता खाते में बदलें' : 'Switch to Seller / Nursery Account'}</span>
            </button>

            <button
              onClick={onNavigateFarmerHome}
              className="btn btn-secondary"
              style={{ padding: '12px 24px', fontWeight: '800', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <span>{language === 'mr' ? 'शेतकरी मुख्यपृष्ठावर जा' : language === 'hi' ? 'किसान होम पर जाएं' : 'Return to Farmer Home'}</span>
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
          {language === 'mr' ? 'सुरक्षित साठा व्यवस्थापन (इन्व्हेंटरी)' : language === 'hi' ? 'संरक्षित इन्वेंट्री प्रबंधन' : 'Protected Inventory Management Portal'}
        </h2>

        <p style={{ fontSize: '14.5px', color: '#475569', lineHeight: '1.6', maxWidth: '580px', margin: '0 auto 24px auto' }}>
          {language === 'mr'
            ? 'रोपवाटिका चालक आणि कृषी केंद्र विक्रेत्यांना उत्पादने, दर, उपलब्ध साठा आणि किमान ऑर्डर मर्यादा व्यवस्थापित करण्यासाठी अधिकृत लॉगिन आवश्यक आहे.'
            : language === 'hi'
            ? 'नर्सरी मालिकों और कृषि केंद्र विक्रेताओं को उत्पाद, दर, उपलब्ध स्टॉक और न्यूनतम ऑर्डर प्रबंधित करने के लिए अधिकृत लॉगिन आवश्यक है।'
            : 'Access to manage crop listings, live stock quantities, seedling prices, and dispatch fulfillment is restricted to authorized Nursery Owners and Agricultural Retailers / Input Sellers.'}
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
            Supported Web Roles:
          </div>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: '#166534', lineHeight: '1.6' }}>
            <li><strong>Nursery Owner:</strong> Manage grafted saplings, varieties, root grade and stock.</li>
            <li><strong>Agri Retailer / Input Seller:</strong> Manage seeds, fertilizers, pesticides, tools and pricing.</li>
            <li><strong>Farmer:</strong> Explore public catalogs and place escrow orders (no seller access).</li>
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
            <span>{language === 'mr' ? 'विक्रेता / रोपवाटिका साइन इन' : language === 'hi' ? 'विक्रेता / नर्सरी साइन इन' : 'Sign In as Seller / Nursery'}</span>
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
            <span>{language === 'mr' ? 'नवीन विक्रेता नोंदणी' : language === 'hi' ? 'नया विक्रेता पंजीकरण' : 'Register New Business'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
