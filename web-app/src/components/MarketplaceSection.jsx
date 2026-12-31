import React, { useState, useEffect } from 'react';
import {
  Search, Sprout, Store, Sparkles, MapPin, ShieldCheck, Star,
  Phone, Package, ArrowRight, ArrowUpRight, CheckCircle2, Filter,
  Tag, Loader2, ChevronRight, ShoppingBag
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

export const MarketplaceSection = ({
  onNavigateToNurseries,
  onNavigateToShops,
  onNavigateToCatalog,
  onSelectNursery,
  onSelectProduct,
}) => {
  const { language, t, tCategory, tLocation, formatNumber } = useAuth();

  const formatUnit = (unit) => {
    const raw = String(unit || '').trim().toLowerCase();
    if (!raw || raw === 'unit') return t('fc_unitDefault');
    if (raw === 'plant' || raw === 'sapling' || raw === 'seedling') return t('fc_unitPlant');
    if (raw === 'packet' || raw === 'pack' || raw === 'pkt') return t('fc_unitPacket');
    if (raw === 'bag') return t('fc_unitBag');
    if (raw === 'bottle') return t('fc_unitBottle');
    if (raw === 'tray') return t('fc_unitTray');
    if (raw === 'kg' || raw === 'kilogram') return t('fc_unitKg');
    if (raw === 'g' || raw === 'gm' || raw === 'gram') return t('fc_unitGram');
    if (raw === 'l' || raw === 'liter' || raw === 'litre') return t('fc_unitLiter');
    return unit;
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearchFilter, setActiveSearchFilter] = useState('all');
  const [nurseries, setNurseries] = useState([]);
  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [entityStats, setEntityStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMarketplaceData();
  }, []);

  const loadMarketplaceData = async () => {
    setLoading(true);
    try {
      const [allAgroCenters, allProducts] = await Promise.all([
        apiService.getNurseries(),
        apiService.getCrops(),
      ]);

      // Calculate real price ranges and inventory counts per center from genuine database records
      const statsMap = {};
      allProducts.forEach((item) => {
        const nid = item.nursery_id;
        if (!nid) return;
        if (!statsMap[nid]) {
          statsMap[nid] = {
            count: 0,
            minPrice: item.price_per_plant,
            maxPrice: item.price_per_plant,
            totalStock: 0,
          };
        }
        statsMap[nid].count += 1;
        statsMap[nid].totalStock += item.available_quantity || 0;
        if (item.price_per_plant < statsMap[nid].minPrice) {
          statsMap[nid].minPrice = item.price_per_plant;
        }
        if (item.price_per_plant > statsMap[nid].maxPrice) {
          statsMap[nid].maxPrice = item.price_per_plant;
        }
      });
      setEntityStats(statsMap);

      // Distinguish Plant Nurseries vs Agricultural Retailers / Input Shops based on real database attributes
      const nurseryList = [];
      const shopList = [];

      allAgroCenters.forEach((item) => {
        const spec = (item.speciality || '').toLowerCase();
        const name = (item.name || '').toLowerCase();
        // Centers specializing in nursery saplings / grafted fruit crops / research
        if (
          item.id === '1' ||
          item.id === '2' ||
          item.id === '3' ||
          item.id === '4' ||
          name.includes('nursery') ||
          spec.includes('grafted') ||
          spec.includes('tissue culture')
        ) {
          nurseryList.push(item);
        } else {
          shopList.push(item);
        }
      });

      setNurseries(nurseryList);
      setShops(shopList);
      setProducts(allProducts);
    } catch (err) {
      console.warn('Failed to load marketplace data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // Route search appropriately based on filter or query
    if (activeSearchFilter === 'nurseries') {
      if (onNavigateToNurseries) onNavigateToNurseries(searchQuery.trim());
    } else if (activeSearchFilter === 'shops') {
      if (onNavigateToShops) onNavigateToShops(searchQuery.trim());
    } else {
      if (onNavigateToCatalog) onNavigateToCatalog(searchQuery.trim());
    }
  };

  // Filter items for quick live search if query typed on page
  const filteredNurseries = searchQuery.trim()
    ? nurseries.filter(
        (n) =>
          n.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (n.name_mr && n.name_mr.includes(searchQuery)) ||
          n.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (n.speciality && n.speciality.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : nurseries.slice(0, 4);

  const filteredShops = searchQuery.trim()
    ? shops.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (s.name_mr && s.name_mr.includes(searchQuery)) ||
          s.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (s.owner_name && s.owner_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (s.speciality && s.speciality.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : shops.slice(0, 4);

  const featuredProducts = searchQuery.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.name_mr && p.name_mr.includes(searchQuery)) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.variety.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 8)
    : products.slice(0, 8);

  return (
    <section
      className="explore-marketplace-section"
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '28px',
        border: '1.5px solid #e2e8f0',
        padding: '36px 28px',
        marginBottom: '52px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
      }}
    >
      {/* ======================================================== */}
      {/* 1. Section Header & Badge                                */}
      {/* ======================================================== */}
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
          <Store size={14} color="#059669" />
          <span>{t('marketplaceSectionBadge')}</span>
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
          {t('marketplaceSectionTitle')}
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
          {t('marketplaceSectionSubtitle')}
        </p>
      </div>

      {/* ======================================================== */}
      {/* A. Search Bar                                            */}
      {/* ======================================================== */}
      <div
        style={{
          maxWidth: '820px',
          margin: '0 auto 40px auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <form
          onSubmit={handleSearchSubmit}
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#f8fafc',
            border: '2px solid #cbd5e1',
            borderRadius: '16px',
            padding: '6px 8px 6px 18px',
            boxShadow: '0 3px 10px rgba(0,0,0,0.04)',
            transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = '#059669';
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(5, 150, 105, 0.15)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = '#cbd5e1';
            e.currentTarget.style.boxShadow = '0 3px 10px rgba(0,0,0,0.04)';
          }}
        >
          <Search size={20} color="#64748b" style={{ flexShrink: 0, marginRight: '10px' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('marketplaceSearchPlaceholder')}
            style={{
              flex: 1,
              border: 'none',
              backgroundColor: 'transparent',
              fontSize: '15px',
              color: '#0f172a',
              outline: 'none',
              padding: '8px 0',
            }}
          />
          <button
            type="submit"
            className="btn btn-primary"
            style={{
              padding: '10px 22px',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '800',
              flexShrink: 0,
            }}
          >
            {t('search')}
          </button>
        </form>

        {/* Quick Filter Tag Chips */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12px', fontWeight: '700', color: '#64748b' }}>
            {t('fc_quickFilters')}
          </span>
          {[
            { id: 'all', label: t('all') },
            { id: 'nurseries', label: t('categoryNurseriesTitle') },
            { id: 'seeds', label: t('fc_chipSeeds') },
            { id: 'fertilizers', label: t('fc_chipFertilizers') },
            { id: 'shops', label: t('agriShopsNav') },
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => {
                setActiveSearchFilter(chip.id);
                if (chip.id === 'nurseries' && onNavigateToNurseries) {
                  onNavigateToNurseries();
                } else if (chip.id === 'shops' && onNavigateToShops) {
                  onNavigateToShops();
                } else if (chip.id === 'fertilizers' && onNavigateToCatalog) {
                  onNavigateToCatalog('Fertilizer');
                } else if (chip.id === 'seeds' && onNavigateToCatalog) {
                  onNavigateToCatalog('Seeds');
                }
              }}
              style={{
                border: activeSearchFilter === chip.id ? '1px solid #059669' : '1px solid #e2e8f0',
                backgroundColor: activeSearchFilter === chip.id ? '#ecfdf5' : '#ffffff',
                color: activeSearchFilter === chip.id ? '#065f46' : '#64748b',
                padding: '4px 12px',
                borderRadius: '16px',
                fontSize: '11.5px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* ======================================================== */}
      {/* B. Browse by Category (3 Prominent Cards)                */}
      {/* ======================================================== */}
      <div style={{ marginBottom: '48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a', margin: '0 0 4px 0' }}>
              {t('fc_browseByCategory')}
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
              {t('fc_browseByCategorySubtitle')}
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
          }}
        >
          {/* Category Card 1: Nurseries */}
          <div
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
              border: '1.5px solid #d1fae5',
              boxShadow: '0 3px 12px rgba(5, 150, 105, 0.05)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'all 0.22s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 10px 24px rgba(5, 150, 105, 0.14)';
              e.currentTarget.style.borderColor = '#059669';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 3px 12px rgba(5, 150, 105, 0.05)';
              e.currentTarget.style.borderColor = '#d1fae5';
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '16px',
                    backgroundColor: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Sprout size={28} color="#059669" />
                </div>
                <span
                  style={{
                    backgroundColor: '#ecfdf5',
                    color: '#065f46',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: '800',
                  }}
                >
                  {formatNumber(nurseries.length)} {t('fc_centersLabel')}
                </span>
              </div>

              <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: '0 0 8px 0' }}>
                {t('categoryNurseriesTitle')}
              </h4>
              <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.5', margin: 0 }}>
                {t('categoryNurseriesDesc')}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                color: '#059669',
                fontSize: '13px',
                fontWeight: '800',
                marginTop: '16px',
                paddingTop: '12px',
                borderTop: '1px solid #f1f5f9',
              }}
            >
              <span>{t('feature1Action')}</span>
              <ArrowRight size={15} />
            </div>
          </div>

          {/* Category Card 2: Seed Suppliers */}
          <div
            tabIndex={0}
            role="button"
            onClick={() => onNavigateToCatalog ? onNavigateToCatalog('Seeds') : onNavigateToShops('seeds')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (onNavigateToCatalog) onNavigateToCatalog('Seeds');
              }
            }}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '24px',
              border: '1.5px solid #fef3c7',
              boxShadow: '0 3px 12px rgba(217, 119, 6, 0.05)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'all 0.22s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 10px 24px rgba(217, 119, 6, 0.14)';
              e.currentTarget.style.borderColor = '#d97706';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 3px 12px rgba(217, 119, 6, 0.05)';
              e.currentTarget.style.borderColor = '#fef3c7';
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '16px',
                    backgroundColor: '#fffbeb',
                    border: '1px solid #fde68a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Sparkles size={28} color="#d97706" />
                </div>
                <span
                  style={{
                    backgroundColor: '#fffbeb',
                    color: '#92400e',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: '800',
                  }}
                >
                  {t('fc_seedsAndCultivars')}
                </span>
              </div>

              <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: '0 0 8px 0' }}>
                {t('categorySeedsTitle')}
              </h4>
              <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.5', margin: 0 }}>
                {t('categorySeedsDesc')}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                color: '#d97706',
                fontSize: '13px',
                fontWeight: '800',
                marginTop: '16px',
                paddingTop: '12px',
                borderTop: '1px solid #f1f5f9',
              }}
            >
              <span>{t('fc_browseSeedSuppliers')}</span>
              <ArrowRight size={15} />
            </div>
          </div>

          {/* Category Card 3: Agricultural Retailers */}
          <div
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
              border: '1.5px solid #e0f2fe',
              boxShadow: '0 3px 12px rgba(2, 132, 199, 0.05)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'all 0.22s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 10px 24px rgba(2, 132, 199, 0.14)';
              e.currentTarget.style.borderColor = '#0284c7';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 3px 12px rgba(2, 132, 199, 0.05)';
              e.currentTarget.style.borderColor = '#e0f2fe';
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '16px',
                    backgroundColor: '#f0f9ff',
                    border: '1px solid #bae6fd',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Store size={28} color="#0284c7" />
                </div>
                <span
                  style={{
                    backgroundColor: '#f0f9ff',
                    color: '#0369a1',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: '800',
                  }}
                >
                  {formatNumber(shops.length)} {t('fc_registeredShopsCount')}
                </span>
              </div>

              <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: '0 0 8px 0' }}>
                {t('categoryRetailersTitle')}
              </h4>
              <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.5', margin: 0 }}>
                {t('categoryRetailersDesc')}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                color: '#0284c7',
                fontSize: '13px',
                fontWeight: '800',
                marginTop: '16px',
                paddingTop: '12px',
                borderTop: '1px solid #f1f5f9',
              }}
            >
              <span>{t('feature2Action')}</span>
              <ArrowRight size={15} />
            </div>
          </div>
        </div>

        {/* Integrated Fertilizer Suppliers Discovery Banner */}
        <div
          style={{
            marginTop: '18px',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '13px',
            color: '#475569',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-amber" style={{ fontSize: '10.5px' }}>
              {t('fc_fertilizersAndNutrients')}
            </span>
            <span>
              {t('fc_fertilizerBannerDesc')}
            </span>
          </div>
          <button
            onClick={() => onNavigateToCatalog ? onNavigateToCatalog('Fertilizer') : onNavigateToShops('fertilizers')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#059669',
              fontWeight: '800',
              fontSize: '12.5px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>{t('fc_browseFertilizerSuppliers')}</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* E. Compact Product Preview ("Browse Agricultural Products")*/}
      {/* ======================================================== */}
      <div id="catalog-products" style={{ marginBottom: '48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a', margin: '0 0 4px 0' }}>
              {t('browseProductsTitle')}
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
              {t('browseProductsSubtitle')}
            </p>
          </div>

          <button
            onClick={() => onNavigateToCatalog ? onNavigateToCatalog() : onNavigateToShops()}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#059669',
              fontWeight: '800',
              fontSize: '13.5px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>{t('viewAll')} ({formatNumber(products.length)})</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            <Loader2 size={24} className="spin" style={{ margin: '0 auto 8px auto' }} />
            <div>{t('fc_loadingCatalogProducts')}</div>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: '18px',
            }}
          >
            {featuredProducts.map((prod) => (
              <div
                key={prod.crop_id || prod.id}
                className="card"
                style={{
                  borderRadius: '16px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                }}
                onClick={() => onSelectProduct ? onSelectProduct(prod) : onNavigateToCatalog()}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 8px 18px rgba(0,0,0,0.08)';
                  e.currentTarget.style.borderColor = '#059669';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.03)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span className="badge badge-green" style={{ fontSize: '10.5px' }}>
                      <ShieldCheck size={11} /> {tCategory(prod.category)}
                    </span>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                      {prod.variety}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: '4px 0 6px', lineHeight: '1.25' }}>
                    {language === 'mr' && prod.name_mr ? prod.name_mr : prod.name}
                  </h4>

                  {/* Genuine Price from database */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '20px', fontWeight: '900', color: '#059669' }}>
                      ₹{formatNumber(prod.price_per_plant)}
                    </span>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>/ {formatUnit(prod.unit)}</span>
                  </div>

                  {/* Genuine Stock from database */}
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '6px 10px', fontSize: '11.5px', color: '#475569', marginBottom: '8px' }}>
                    {t('fc_availableLabel')}: <strong style={{ color: Number(prod.available_quantity) > 0 ? '#15803d' : '#ef4444' }}>{formatNumber(prod.available_quantity || 0)}</strong> • {t('fc_minShort')}: <strong>{formatNumber(prod.min_order_qty || 25)}</strong>
                  </div>
                </div>

                <div style={{ paddingTop: '10px', marginTop: '12px', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', fontWeight: '800', color: '#059669' }}>
                    {t('viewDetails')}
                  </span>
                  <ArrowRight size={13} color="#059669" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* C. Featured Nurseries Section                            */}
      {/* ======================================================== */}
      <div id="agro-centers" style={{ marginBottom: '48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a', margin: '0 0 4px 0' }}>
              {t('featuredNurseriesTitle')}
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
              {t('featuredNurseriesSubtitle')}
            </p>
          </div>

          <button
            onClick={onNavigateToNurseries}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#059669',
              fontWeight: '800',
              fontSize: '13.5px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>{t('viewAll')} ({formatNumber(nurseries.length)})</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            <Loader2 size={24} className="spin" style={{ margin: '0 auto 8px auto' }} />
            <div>{t('fc_loadingVerifiedNurseries')}</div>
          </div>
        ) : filteredNurseries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b', backgroundColor: '#f8fafc', borderRadius: '16px' }}>
            {t('fc_noNurseriesMatch')}
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '20px',
            }}
          >
            {filteredNurseries.map((nursery) => (
              <div
                key={nursery.id}
                className="card"
                style={{
                  borderRadius: '18px',
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1.5px solid #e2e8f0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                }}
                onClick={() => onSelectNursery ? onSelectNursery(nursery.id) : onNavigateToNurseries()}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(5, 150, 105, 0.12)';
                  e.currentTarget.style.borderColor = '#059669';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.03)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }}
              >
                <div>
                  {/* Top Badges */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
                    {(nursery.audit_badge || nursery.is_verified) ? (
                      <span className="badge badge-green" style={{ fontSize: '10.5px' }}>
                        <ShieldCheck size={11} /> {nursery.audit_badge || t('fc_verifiedCenter')}
                      </span>
                    ) : (
                      <span className="badge" style={{ fontSize: '10.5px', background: '#f1f5f9', color: '#475569' }}>
                        {t('fc_registeredCenter')}
                      </span>
                    )}
                    {nursery.rating ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11.5px', fontWeight: '800', color: '#b45309', background: '#fef3c7', padding: '2px 7px', borderRadius: '10px' }}>
                        <Star size={12} fill="#f59e0b" color="#f59e0b" /> {formatNumber(nursery.rating)}
                      </span>
                    ) : null}
                  </div>

                  {/* Name */}
                  <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: '6px 0 4px 0', lineHeight: '1.3' }}>
                    {language === 'mr' && nursery.name_mr ? nursery.name_mr : nursery.name}
                  </h4>

                  {/* Location */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                    <MapPin size={13} color="#059669" />
                    <span>{tLocation(nursery.district)}, {tLocation('Maharashtra')}</span>
                  </div>

                  {/* Speciality */}
                  {nursery.speciality && (
                    <div style={{ fontSize: '12px', color: '#334155', background: '#f8fafc', padding: '6px 10px', borderRadius: '8px', marginBottom: '10px' }}>
                      <strong>{t('speciality')}:</strong> {nursery.speciality}
                    </div>
                  )}

                  {/* Available Seedlings */}
                  {nursery.total_saplings_available ? (
                    <div style={{ fontSize: '12px', fontWeight: '700', color: '#059669', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                      <Package size={13} />
                      <span>{t('fc_availableSeedlingsCount', { count: formatNumber(nursery.total_saplings_available) })}</span>
                    </div>
                  ) : null}

                  {/* Price Information */}
                  {entityStats[nursery.id]?.minPrice ? (
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', fontSize: '12px', color: '#334155' }}>
                      <span style={{ color: '#64748b', fontWeight: '600' }}>{t('priceLabel')}:</span>
                      <span style={{ fontWeight: '900', color: '#059669', fontSize: '14px' }}>
                        {t('fc_fromPricePerSeedling', { price: formatNumber(entityStats[nursery.id].minPrice) })}
                      </span>
                    </div>
                  ) : null}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', marginTop: '14px', borderTop: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '12px', fontWeight: '800', color: '#059669' }}>
                    {t('fc_viewInventory')}
                  </span>
                  <ArrowRight size={14} color="#059669" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* D. Popular Agricultural Shops Section                    */}
      {/* ======================================================== */}
      <div id="agri-shops" style={{ marginBottom: '48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a', margin: '0 0 4px 0' }}>
              {t('popularShopsTitle')}
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
              {t('popularShopsSubtitle')}
            </p>
          </div>

          <button
            onClick={onNavigateToShops}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#0284c7',
              fontWeight: '800',
              fontSize: '13.5px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>{t('viewAll')} ({formatNumber(shops.length)})</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            <Loader2 size={24} className="spin" style={{ margin: '0 auto 8px auto' }} />
            <div>{t('fc_loadingAgriShops')}</div>
          </div>
        ) : filteredShops.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b', backgroundColor: '#f8fafc', borderRadius: '16px' }}>
            {t('fc_noShopsMatch')}
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '20px',
            }}
          >
            {filteredShops.map((shop) => (
              <div
                key={shop.id}
                className="card"
                style={{
                  borderRadius: '18px',
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1.5px solid #e2e8f0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                }}
                onClick={() => onSelectNursery ? onSelectNursery(shop.id) : onNavigateToShops()}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(2, 132, 199, 0.12)';
                  e.currentTarget.style.borderColor = '#0284c7';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.03)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }}
              >
                <div>
                  {/* Top Badges */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
                    {(shop.audit_badge || shop.is_verified) ? (
                      <span className="badge badge-green" style={{ fontSize: '10.5px' }}>
                        <ShieldCheck size={11} /> {shop.audit_badge || t('fc_verifiedDealer')}
                      </span>
                    ) : (
                      <span className="badge" style={{ fontSize: '10.5px', background: '#f0f9ff', color: '#0369a1' }}>
                        {t('fc_agriShopBadge')}
                      </span>
                    )}
                    {shop.rating ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11.5px', fontWeight: '800', color: '#b45309', background: '#fef3c7', padding: '2px 7px', borderRadius: '10px' }}>
                        <Star size={12} fill="#f59e0b" color="#f59e0b" /> {formatNumber(shop.rating)}
                      </span>
                    ) : null}
                  </div>

                  {/* Name */}
                  <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: '0 0 4px 0', lineHeight: '1.3' }}>
                    {language === 'mr' && shop.name_mr ? shop.name_mr : shop.name}
                  </h4>

                  {/* Owner & License */}
                  {shop.owner_name && (
                    <div style={{ fontSize: '12px', color: '#475569', marginBottom: '6px' }}>
                      <strong>{t('ownerLabel')}:</strong> {shop.owner_name}
                    </div>
                  )}
                  {shop.license_no && (
                    <div style={{ fontSize: '11.5px', color: '#64748b', marginBottom: '8px' }}>
                      {t('fc_licShort')}: <span style={{ fontFamily: 'monospace', fontWeight: '700' }}>{shop.license_no}</span>
                    </div>
                  )}

                  {/* Location */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#64748b', marginBottom: '10px' }}>
                    <MapPin size={13} color="#0284c7" />
                    <span>{shop.address || `${tLocation(shop.district)}, ${tLocation('Maharashtra')}`}</span>
                  </div>

                  {/* Categories Supported */}
                  <div style={{ background: '#f0f9ff', border: '1px solid #e0f2fe', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', color: '#0369a1', marginBottom: '8px' }}>
                    <strong>{t('fc_categoriesLabel')}:</strong> {shop.speciality || t('fc_defaultShopCategories')}
                  </div>

                  {/* Public Stock Information from authentic database relationships */}
                  {entityStats[shop.id]?.count ? (
                    <div style={{ fontSize: '12px', fontWeight: '700', color: '#0284c7', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Package size={13} />
                      <span>
                        {t('fc_shopStockSummary', {
                          count: formatNumber(entityStats[shop.id].count),
                          stock: formatNumber(entityStats[shop.id].totalStock),
                        })}
                      </span>
                    </div>
                  ) : null}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', marginTop: '14px', borderTop: '1px solid #f1f5f9' }}>
                  {shop.phone ? (
                    <a
                      href={`tel:${shop.phone}`}
                      onClick={(e) => e.stopPropagation()}
                      style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                    >
                      <Phone size={12} color="#059669" />
                      <span>{shop.phone}</span>
                    </a>
                  ) : <span />}

                  <span style={{ fontSize: '12px', fontWeight: '800', color: '#0284c7', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    {t('fc_browseStock')} <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ======================================================== */}
      </section>
  );
};
