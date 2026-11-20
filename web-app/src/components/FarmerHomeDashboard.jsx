import React, { useState, useEffect } from 'react';
import {
  Sparkles, ShieldCheck, Star, ShoppingBag, MapPin, Phone,
  ArrowRight, Award, Sprout, TrendingUp, CheckCircle2, ChevronRight,
  GitCompare, Truck, Clock, RefreshCw
} from 'lucide-react';
import { apiService, resolveProductImage, handleImageFallback } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const FarmerHomeDashboard = ({ onNavigate, onSelectProduct, onSelectNursery }) => {
  const { selectedDistrict, t } = useAuth();
  const { addToCart } = useCart();

  const [activeCategory, setActiveCategory] = useState('All');
  const [crops, setCrops] = useState([]);
  const [nurseries, setNurseries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHomeData();
  }, [selectedDistrict, activeCategory]);

  const loadHomeData = async () => {
    setLoading(true);
    try {
      const [cropsData, nurseriesData] = await Promise.all([
        apiService.getCrops(activeCategory === 'All' ? '' : activeCategory, '', selectedDistrict),
        apiService.getNurseries(selectedDistrict),
      ]);
      setCrops(cropsData);
      setNurseries(nurseriesData);
    } catch (e) {
      console.warn('Home data load error:', e);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { key: 'All', labelMr: 'सर्व उत्पादने', labelEn: 'All' },
    { key: 'Fruit Crop', labelMr: 'फळबागा कलमे', labelEn: 'Fruit Crops' },
    { key: 'Vegetable', labelMr: 'भाजीपाला रोपे', labelEn: 'Vegetables' },
    { key: 'Seeds', labelMr: 'प्रमाणित बियाणे', labelEn: 'Seeds' },
    { key: 'Fertilizer', labelMr: 'खते व सूक्ष्म अन्नद्रव्ये', labelEn: 'Fertilizers' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Hero Banner */}
      <div className="hero-banner">
        <div className="hero-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <span className="badge badge-green" style={{ background: 'rgba(255,255,255,0.2)', color: '#ffffff', fontSize: '12px' }}>
              <ShieldCheck size={14} /> ICAR & MahaAgri Certified Agrarian Network
            </span>
            <span className="badge badge-amber" style={{ fontSize: '11px' }}>
              १००% एस्क्रो सुरक्षा
            </span>
          </div>

          <h1 className="hero-title">
            शेतकऱ्यांसाठी थेट प्रमाणित रोपवाटिका व एस्क्रो सुरक्षित बाजारपेठ
          </h1>

          <p className="hero-subtitle">
            Order virus-free certified saplings, hybrid vegetable seedlings, seeds, and nano fertilizers directly from audited government-certified centers with 100% advance deposit escrow protection.
          </p>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <button
              onClick={() => onNavigate('smart_recommendations')}
              className="btn btn-primary btn-lg"
              style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)', color: '#ffffff', border: 'none', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 14px rgba(124, 58, 237, 0.35)' }}
            >
              <Award size={18} color="#fde047" /> Smart Nursery Match (रोपवाटिका जुळणी)
            </button>

            <button
              onClick={() => onNavigate('catalog')}
              className="btn btn-accent btn-lg"
              style={{ fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <ShoppingBag size={18} /> Explore Catalog & Saplings
            </button>


          </div>
        </div>
      </div>

      {/* Quick Agrarian Action Hub */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
        <div
          className="card"
          style={{ padding: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '14px', borderLeft: '4px solid #7c3aed' }}
          onClick={() => onNavigate('smart_recommendations')}
        >
          <div style={{ width: '46px', height: '46px', borderRadius: '10px', background: '#f3e8ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7c3aed' }}>
            <Award size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>Smart Nursery Match</h4>
            <p style={{ fontSize: '12px', color: '#64748b' }}>Custom stock & budget matching</p>
          </div>
        </div>



        <div
          className="card"
          style={{ padding: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '14px', borderLeft: '4px solid #0284c7' }}
          onClick={() => onNavigate('nearby_nurseries')}
        >
          <div style={{ width: '46px', height: '46px', borderRadius: '10px', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0284c7' }}>
            <MapPin size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>Nearby Agro Centers</h4>
            <p style={{ fontSize: '12px', color: '#64748b' }}>Interactive OpenStreetMap</p>
          </div>
        </div>

        <div
          className="card"
          style={{ padding: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '14px', borderLeft: '4px solid #f59e0b' }}
          onClick={() => onNavigate('compare_varieties')}
        >
          <div style={{ width: '46px', height: '46px', borderRadius: '10px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#b45309' }}>
            <GitCompare size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>Compare Varieties</h4>
            <p style={{ fontSize: '12px', color: '#64748b' }}>Yield, price & blight resistance</p>
          </div>
        </div>

        <div
          className="card"
          style={{ padding: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '14px', borderLeft: '4px solid #7e22ce' }}
          onClick={() => onNavigate('my_orders')}
        >
          <div style={{ width: '46px', height: '46px', borderRadius: '10px', background: '#f3e8ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7e22ce' }}>
            <Truck size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>My Orders & Tracking</h4>
            <p style={{ fontSize: '12px', color: '#64748b' }}>Live Cold-Chain GPS Tracking</p>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              style={{
                padding: '8px 18px',
                borderRadius: '9999px',
                fontSize: '13px',
                fontWeight: '700',
                background: activeCategory === cat.key ? '#15803d' : '#ffffff',
                color: activeCategory === cat.key ? '#ffffff' : '#475569',
                border: activeCategory === cat.key ? '1px solid #15803d' : '1px solid #e2e8f0',
                boxShadow: activeCategory === cat.key ? '0 2px 6px rgba(21, 128, 61, 0.25)' : 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {cat.labelMr} ({cat.labelEn})
            </button>
          ))}
        </div>

        <div style={{ fontSize: '13px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <MapPin size={15} color="#15803d" />
          District: <strong>{selectedDistrict}</strong>
        </div>
      </div>

      {/* Verified Agro Centers & Nurseries Showcase */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award size={20} color="#15803d" /> Verified Nurseries & Input Centers in {selectedDistrict}
            </h2>
            <p style={{ fontSize: '13px', color: '#64748b' }}>
              Government audited centers with ICAR certified mother trees and official seed license
            </p>
          </div>

          <button
            onClick={() => onNavigate('nearby_nurseries')}
            style={{ fontSize: '13px', fontWeight: '700', color: '#15803d', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            View Map & All Centers <ChevronRight size={16} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
          {nurseries.slice(0, 4).map((n) => (
            <div
              key={n.id}
              className="card"
              style={{
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                cursor: 'pointer',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease'
              }}
              onClick={() => onSelectNursery(n.id)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.06)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.03)';
              }}
            >
              <div>
                {/* 1. Top Row: Verification Badge (left) & Star Rating (right) */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
                  {(n.is_verified || n.audit_badge) ? (
                    <span className="badge badge-green" style={{ fontSize: '10.5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <ShieldCheck size={12} /> {n.audit_badge || 'MahaAgri APMC Verified Dealer'}
                    </span>
                  ) : <span />}

                  {n.rating ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', background: '#fef3c7', padding: '3px 8px', borderRadius: '12px', fontSize: '11.5px', fontWeight: '800', color: '#b45309' }}>
                      <Star size={12} fill="#f59e0b" color="#f59e0b" />
                      <span>{n.rating}</span>
                    </div>
                  ) : null}
                </div>

                {/* 2. Nursery Name (Prominently in bold) */}
                <h4 style={{ fontSize: '16px', fontWeight: '900', color: '#0f172a', margin: '4px 0 10px', lineHeight: '1.3' }}>
                  {n.name_mr ? n.name_mr : n.name}
                </h4>

                {/* 3. Specialization Information Box (Subtle light-gray container) */}
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '8px 12px', fontSize: '12px', color: '#334155', marginBottom: '14px', lineHeight: '1.4' }}>
                  <strong style={{ color: '#0f172a' }}>Speciality:</strong> {n.speciality || 'Certified Saplings & Inputs'}
                </div>
              </div>

              {/* 4. Bottom Action Link */}
              <div style={{ paddingTop: '10px', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '12.5px', color: '#15803d', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  View Shop →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trending Certified Products & Saplings */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sprout size={20} color="#15803d" /> Trending Certified Saplings & Agronomic Inputs
            </h2>
            <p style={{ fontSize: '13px', color: '#64748b' }}>
              Hardened tap roots, high-germination hybrid seeds & DBT-subsidized fertilizers
            </p>
          </div>

          <button
            onClick={() => onNavigate('catalog')}
            style={{ fontSize: '13px', fontWeight: '700', color: '#15803d', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            Full Catalog ({crops.length} items) <ChevronRight size={16} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '18px' }}>
          {crops.slice(0, 8).map((crop) => (
            <div
              key={crop.id || crop.crop_id}
              className="card"
              style={{
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                cursor: 'pointer',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease'
              }}
              onClick={() => onSelectProduct(crop)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.06)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.03)';
              }}
            >
              <div>
                {/* 1. Top Header Row: Certification Badge (left) & Location Badge (right) */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
                  {(crop.root_health_grade || crop.is_certified) ? (
                    <span className="badge badge-green" style={{ fontSize: '10.5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <ShieldCheck size={12} /> {crop.root_health_grade || 'Grade A+ Certified'}
                    </span>
                  ) : <span />}

                  {crop.nursery_district && (
                    <span style={{ fontSize: '11px', fontWeight: '700', color: '#475569', background: '#f1f5f9', padding: '2px 8px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <MapPin size={11} color="#15803d" />
                      {crop.nursery_district}
                    </span>
                  )}
                </div>

                {/* 2. Nursery Name (Green text) */}
                <div style={{ fontSize: '12px', color: '#15803d', fontWeight: '700', marginBottom: '3px' }}>
                  {crop.nursery_name || 'Kisan Certified Agro Center'}
                </div>

                {/* 3. Product Title (Prominently in bold) */}
                <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: '0 0 4px', lineHeight: '1.25' }}>
                  {crop.name_mr ? `${crop.name_mr}` : crop.name}
                </h4>

                {/* 4. Variety (Clear display) */}
                <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                  Variety: <strong style={{ color: '#334155' }}>{crop.variety || 'Certified Variety'}</strong>
                </div>

                {/* 5. Pricing (Clearly highlighted) */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '20px', fontWeight: '900', color: '#15803d' }}>
                    ₹{crop.price_per_plant}
                  </span>
                  {crop.discount_price && Number(crop.discount_price) > 0 && Number(crop.discount_price) !== Number(crop.price_per_plant) && (
                    <span style={{ fontSize: '12px', textDecoration: 'line-through', color: '#94a3b8' }}>
                      ₹{crop.discount_price}
                    </span>
                  )}
                  <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '600' }}>
                    / {crop.unit || (crop.category === 'Seeds' ? 'packet' : crop.category === 'Fertilizers' ? 'bag' : 'plant')}
                  </span>
                </div>

                {/* 6. Product Information Box: Stock & Minimum Order Quantity */}
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '8px 12px', fontSize: '11.5px', color: '#475569', marginBottom: '10px' }}>
                  Available: <strong style={{ color: Number(crop.available_quantity) > 0 ? '#15803d' : '#ef4444' }}>{crop.available_quantity}</strong> • Min Order: <strong>{crop.min_order_qty || 25}</strong>
                </div>
              </div>

              {/* 7. Bottom Action */}
              <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart({
                      ...crop,
                      price: crop.price_per_plant,
                      quantity: crop.min_order_qty || 25,
                    });
                  }}
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%', fontSize: '12px', fontWeight: '700' }}
                >
                  <ShoppingBag size={14} /> Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Escrow Trust Pillar Card */}
      <div className="card" style={{ padding: '24px', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
            <ShieldCheck size={28} />
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#14532d' }}>
              १००% शासकीय एस्क्रो हमी (100% Kisan Escrow Deposit Guarantee)
            </h3>
            <p style={{ fontSize: '13px', color: '#166534' }}>
              Pay only 20% advance to lock your batch. Your funds are held securely in bank escrow and only released to the nursery after you inspect root vigor upon physical farm delivery.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', fontSize: '13px', color: '#14532d', borderTop: '1px solid #bbf7d0', paddingTop: '14px' }}>
          <div>
            <strong>✓ ICAR Mother Stock:</strong> 100% disease-free true-to-type mother plants.
          </div>
          <div>
            <strong>✓ Free Replacement:</strong> 15-day plant mortality replacement guarantee.
          </div>
          <div>
            <strong>✓ Cold-Chain Courier:</strong> Temperature monitored transit to farm.
          </div>
        </div>
      </div>
    </div>
  );
};
