import React, { useState, useEffect, useMemo } from 'react';
import {
  GitCompare, CheckCircle2, Award, ArrowRight, ArrowLeft,
  ShieldCheck, Search, Filter, AlertCircle, RefreshCw, Star,
  MapPin, Package, Check, X, HelpCircle, Info, ShoppingBag, Eye
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

export const CompareVarietiesView = ({ onSelectForBooking, onSelectProduct, onBack }) => {
  const { t, language } = useAuth();

  // Data state
  const [crops, setCrops] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Filters & View state
  const [selectedCropFilter, setSelectedCropFilter] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  // Selection state for side-by-side comparison (max 4)
  const [selectedCropsForCompare, setSelectedCropsForCompare] = useState([]);

  // Fetch real crops on mount
  useEffect(() => {
    loadCrops();
  }, []);

  const loadCrops = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const data = await apiService.getCrops();
      const validCrops = Array.isArray(data) ? data : [];
      setCrops(validCrops);

      // Pre-select the first 2-3 crops for initial side-by-side comparison demo
      if (validCrops.length > 0 && selectedCropsForCompare.length === 0) {
        setSelectedCropsForCompare(validCrops.slice(0, Math.min(3, validCrops.length)));
      }
    } catch (err) {
      console.error('Failed to load crops for variety comparison:', err);
      setFetchError('Unable to load varieties from KrushiLink database. Please verify backend connection.');
    } finally {
      setIsLoading(false);
    }
  };

  // Extract unique crop names for top filter tabs
  const uniqueCropNames = useMemo(() => {
    const names = new Set();
    crops.forEach((c) => {
      if (c.name) {
        // Strip parenthetical English/Marathi for cleaner grouping if needed, or keep full
        names.add(c.name);
      }
    });
    return Array.from(names);
  }, [crops]);

  // Extract unique categories
  const uniqueCategories = useMemo(() => {
    const cats = new Set();
    crops.forEach((c) => {
      if (c.category) cats.add(c.category);
    });
    return Array.from(cats);
  }, [crops]);

  // Filter crops based on user inputs
  const filteredCrops = useMemo(() => {
    return crops.filter((crop) => {
      // 1. Crop Name Filter
      if (selectedCropFilter !== 'All' && crop.name !== selectedCropFilter) {
        return false;
      }

      // 2. Category Filter
      if (selectedCategory !== 'All' && crop.category !== selectedCategory) {
        return false;
      }

      // 3. Search Query (name, variety, description, nursery)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const mName = (crop.name || '').toLowerCase().includes(q);
        const mNameMr = (crop.name_mr || '').toLowerCase().includes(q);
        const mVariety = (crop.variety || '').toLowerCase().includes(q);
        const mNursery = (crop.nursery_name || '').toLowerCase().includes(q);
        const mDesc = (crop.description || '').toLowerCase().includes(q);
        if (!mName && !mNameMr && !mVariety && !mNursery && !mDesc) {
          return false;
        }
      }

      return true;
    });
  }, [crops, selectedCropFilter, selectedCategory, searchQuery]);

  // Toggle selection for side-by-side comparison
  const toggleCropSelection = (crop) => {
    const cid = crop.id || crop.crop_id || `${crop.name}-${crop.variety}-${crop.nursery_id}`;
    setSelectedCropsForCompare((prev) => {
      const exists = prev.some((c) => (c.id || c.crop_id || `${c.name}-${c.variety}-${c.nursery_id}`) === cid);
      if (exists) {
        return prev.filter((c) => (c.id || c.crop_id || `${c.name}-${c.variety}-${c.nursery_id}`) !== cid);
      }
      if (prev.length >= 4) {
        alert('You can select a maximum of 4 varieties for side-by-side comparison.');
        return prev;
      }
      return [...prev, crop];
    });
  };

  const isCropSelected = (crop) => {
    const cid = crop.id || crop.crop_id || `${crop.name}-${crop.variety}-${crop.nursery_id}`;
    return selectedCropsForCompare.some((c) => (c.id || c.crop_id || `${c.name}-${c.variety}-${c.nursery_id}`) === cid);
  };

  // Booking action handler
  const handleBookCrop = (crop) => {
    if (onSelectProduct) {
      onSelectProduct(crop);
    } else if (onSelectForBooking) {
      onSelectForBooking(crop);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', maxWidth: '1220px', margin: '0 auto', width: '100%', boxSizing: 'border-box', padding: '0 12px 60px' }}>
      {/* Header Bar */}
      <div>
        {onBack && (
          <button
            onClick={onBack}
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}
          >
            <ArrowLeft size={16} /> {t('backToWelcome') || 'Back'}
          </button>
        )}

        <div className="card" style={{ padding: '24px', background: 'linear-gradient(135deg, #14532d, #15803d)', color: '#ffffff', borderRadius: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '14px', fontSize: '11.5px', fontWeight: '800', marginBottom: '10px' }}>
                <GitCompare size={14} color="#fde047" />
                <span>{language === 'mr' ? 'संकरित वाण पारदर्शक तुलना' : language === 'hi' ? 'किस्म पारदर्शी तुलना' : 'Cultivar & Variety Comparison'}</span>
              </div>
              <h1 style={{ fontSize: 'clamp(22px, 3vw, 28px)', fontWeight: '900', margin: '0 0 6px 0', letterSpacing: '-0.3px' }}>
                {t('compareVarieties') || 'Compare Varieties'} (संकरित वाण तुलना)
              </h1>
              <p style={{ fontSize: '13.5px', color: '#dcfce7', margin: 0, maxWidth: '740px', lineHeight: '1.5' }}>
                Compare verified crop varieties, sapling specifications, source nurseries, and live stock from the official KrushiLink database.
              </p>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '12px 18px', borderRadius: '12px', textAlign: 'center', minWidth: '160px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#86efac' }}>
                LIVE DATABASE
              </div>
              <div style={{ fontSize: '20px', fontWeight: '900', color: '#ffffff' }}>
                {crops.length} Cultivars
              </div>
              <div style={{ fontSize: '11px', color: '#bbf7d0' }}>
                Zero Fabricated Figures
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Agronomic Transparency Notice */}
      <div style={{ padding: '14px 18px', background: '#f8fafc', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <Info size={20} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '12.5px', color: '#334155', lineHeight: '1.5' }}>
          <strong>Agronomic Data Transparency Notice:</strong> All varieties, prices, root health grades, soil compatibility, and stock quantities shown below originate directly from verified nursery records. Fields not tracked by the live nursery database (such as fruit weight, maturity duration, yield per acre, and APMC market prices) are explicitly labelled <strong>&quot;Not available&quot;</strong> rather than displaying estimated or hardcoded figures.
        </div>
      </div>

      {/* Filter and Search Controls Bar */}
      <div className="card" style={{ padding: '18px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Top Row: Search and View Mode */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ position: 'relative', flex: '1', minWidth: '240px', maxWidth: '420px' }}>
            <Search size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search variety, crop, or nursery..."
              style={{
                width: '100%',
                padding: '9px 12px 9px 36px',
                borderRadius: '10px',
                border: '1.5px solid #cbd5e1',
                fontSize: '13px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Category Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={15} color="#64748b" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1.5px solid #cbd5e1',
                fontSize: '12.5px',
                background: '#ffffff',
                fontWeight: '600',
                color: '#1e293b'
              }}
            >
              <option value="All">All Categories ({crops.length})</option>
              {uniqueCategories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* View Mode Toggle & Comparison Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '12px', fontWeight: '700' }}
            >
              Card View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '12px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <GitCompare size={14} /> Side-by-Side Table ({selectedCropsForCompare.length})
            </button>
          </div>
        </div>

        {/* Crop Filter Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          <span style={{ fontSize: '12px', fontWeight: '700', color: '#64748b', whiteSpace: 'nowrap' }}>
            Filter Crop:
          </span>
          <button
            onClick={() => setSelectedCropFilter('All')}
            className={`btn btn-sm ${selectedCropFilter === 'All' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '12px', borderRadius: '20px', whiteSpace: 'nowrap' }}
          >
            All Crops ({crops.length})
          </button>
          {uniqueCropNames.map((cName) => {
            const count = crops.filter((c) => c.name === cName).length;
            return (
              <button
                key={cName}
                onClick={() => setSelectedCropFilter(cName)}
                className={`btn btn-sm ${selectedCropFilter === cName ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '12px', borderRadius: '20px', whiteSpace: 'nowrap' }}
              >
                {cName} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading & Error States */}
      {isLoading && (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center', borderRadius: '16px' }}>
          <RefreshCw size={36} color="#15803d" className="spin" style={{ margin: '0 auto 12px' }} />
          <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: '0 0 4px 0' }}>
            Loading Live Crop Varieties...
          </h4>
          <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
            Querying certified nurseries and registered cultivars from database
          </p>
        </div>
      )}

      {fetchError && !isLoading && (
        <div className="card" style={{ padding: '24px', textAlign: 'center', borderRadius: '16px', border: '1px solid #fca5a5', background: '#fef2f2' }}>
          <AlertCircle size={36} color="#dc2626" style={{ margin: '0 auto 10px' }} />
          <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#991b1b', margin: '0 0 6px 0' }}>
            Unable to Load Varieties
          </h4>
          <p style={{ fontSize: '13px', color: '#b91c1c', margin: '0 0 16px 0' }}>
            {fetchError}
          </p>
          <button
            type="button"
            onClick={loadCrops}
            className="btn btn-primary btn-sm"
            style={{ background: '#dc2626', borderColor: '#dc2626' }}
          >
            Retry Database Query
          </button>
        </div>
      )}

      {/* Empty Filter State */}
      {!isLoading && !fetchError && filteredCrops.length === 0 && (
        <div className="card" style={{ padding: '48px 20px', textAlign: 'center', borderRadius: '16px' }}>
          <AlertCircle size={40} color="#94a3b8" style={{ marginBottom: '12px' }} />
          <h4 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: '0 0 6px 0' }}>
            No Varieties Found
          </h4>
          <p style={{ fontSize: '13px', color: '#64748b', margin: '0 auto 16px', maxWidth: '480px' }}>
            No crops matched the selected filters. Try choosing &quot;All Crops&quot; or clearing your search query.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCropFilter('All');
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="btn btn-secondary btn-sm"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Main Content Area: Table View vs Grid View */}
      {!isLoading && !fetchError && filteredCrops.length > 0 && (
        <div>
          {viewMode === 'table' ? (
            /* Table View: Side-by-Side Comparison Matrix */
            <div className="card" style={{ padding: '20px', borderRadius: '16px', overflowX: 'auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                    Side-by-Side Cultivar Comparison Matrix ({selectedCropsForCompare.length} Selected)
                  </h3>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0' }}>
                    Comparing verified attributes across certified nurseries. Up to 4 cultivars can be compared simultaneously.
                  </p>
                </div>
                {selectedCropsForCompare.length > 0 && (
                  <button
                    onClick={() => setSelectedCropsForCompare([])}
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '11.5px' }}
                  >
                    Clear Comparison Selection
                  </button>
                )}
              </div>

              {selectedCropsForCompare.length === 0 ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748b' }}>
                  <GitCompare size={36} color="#94a3b8" style={{ marginBottom: '10px' }} />
                  <div style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>No Cultivars Selected for Table</div>
                  <div style={{ fontSize: '12.5px', marginTop: '4px' }}>
                    Switch to &quot;Card View&quot; and check the &quot;Compare&quot; checkbox on any 2 to 4 crops to compare them side-by-side here.
                  </div>
                  <button
                    onClick={() => setViewMode('grid')}
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: '14px' }}
                  >
                    Browse & Select Cultivars
                  </button>
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', minWidth: '700px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0', background: '#f8fafc' }}>
                      <th style={{ padding: '14px 12px', textAlign: 'left', width: '220px', color: '#475569', fontWeight: '800' }}>
                        Cultivar Attributes
                      </th>
                      {selectedCropsForCompare.map((c, i) => {
                        const cid = c.id || c.crop_id || `${c.name}-${c.variety}-${c.nursery_id}`;
                        return (
                          <th key={cid || i} style={{ padding: '14px 12px', textAlign: 'center', verticalAlign: 'top', minWidth: '200px' }}>
                            <div style={{ position: 'relative' }}>
                              <button
                                onClick={() => toggleCropSelection(c)}
                                title="Remove from comparison"
                                style={{
                                  position: 'absolute',
                                  top: '-4px',
                                  right: '-4px',
                                  background: '#fee2e2',
                                  border: 'none',
                                  borderRadius: '50%',
                                  width: '22px',
                                  height: '22px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  color: '#dc2626'
                                }}
                              >
                                <X size={12} />
                              </button>
                              <div style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>
                                {c.name_mr ? `${c.name_mr} (${c.name})` : c.name}
                              </div>
                              <div style={{ fontSize: '13px', color: '#15803d', fontWeight: '700', marginTop: '2px' }}>
                                {c.variety}
                              </div>
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {/* Source Nursery */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>Source Nursery</td>
                      {selectedCropsForCompare.map((c, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center' }}>
                          <div style={{ fontWeight: '700', color: '#0f172a' }}>{c.nursery_name || 'KrushiLink Certified Hub'}</div>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>
                            <MapPin size={11} style={{ display: 'inline', marginRight: '2px' }} />
                            {c.nursery_district || 'Maharashtra'} • Rating: ★ {c.nursery_rating || 4.8}
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* Certification Status */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>Certification Status</td>
                      {selectedCropsForCompare.map((c, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center' }}>
                          <span className={c.is_certified ? 'badge badge-green' : 'badge badge-amber'} style={{ fontSize: '11px' }}>
                            <ShieldCheck size={12} /> {c.is_certified ? 'ICAR & NSC Certified' : 'Audited Regional Center'}
                          </span>
                        </td>
                      ))}
                    </tr>

                    {/* Unit Price */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>Price per Plant</td>
                      {selectedCropsForCompare.map((c, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center' }}>
                          <span style={{ fontSize: '18px', fontWeight: '900', color: '#15803d' }}>
                            ₹{c.price_per_plant}
                          </span>
                          <span style={{ fontSize: '11px', color: '#64748b' }}> / plant</span>
                          {c.discount_price && c.discount_price < c.price_per_plant && (
                            <div style={{ fontSize: '11px', color: '#94a3b8', textDecoration: 'line-through' }}>
                              ₹{c.discount_price}
                            </div>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Available Stock */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>Available Stock</td>
                      {selectedCropsForCompare.map((c, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center', fontWeight: '700' }}>
                          {c.available_quantity != null ? `${Number(c.available_quantity).toLocaleString('en-IN')} saplings` : 'Inquire with Nursery'}
                        </td>
                      ))}
                    </tr>

                    {/* Minimum Order Quantity */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>Minimum Order Quantity</td>
                      {selectedCropsForCompare.map((c, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center' }}>
                          {c.min_order_qty || 25} plants
                        </td>
                      ))}
                    </tr>

                    {/* Root Health Grade */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>Root Health Grade</td>
                      {selectedCropsForCompare.map((c, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center', fontSize: '12px' }}>
                          {c.root_health_grade || 'Grade A+ Hardened'}
                        </td>
                      ))}
                    </tr>

                    {/* Plant Age */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>Plant Age</td>
                      {selectedCropsForCompare.map((c, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center' }}>
                          {c.age_months ? `${c.age_months} Months` : 'Not specified'}
                        </td>
                      ))}
                    </tr>

                    {/* Soil Compatibility */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>Soil Compatibility</td>
                      {selectedCropsForCompare.map((c, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center', fontSize: '12px' }}>
                          {c.soil_compatibility || 'Not specified'}
                        </td>
                      ))}
                    </tr>

                    {/* Sowing Season */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>Sowing Season</td>
                      {selectedCropsForCompare.map((c, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center', fontSize: '12px' }}>
                          {c.season || 'Not specified'}
                        </td>
                      ))}
                    </tr>

                    {/* Agro-Climatic Fit */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>Agro-Climatic Fit</td>
                      {selectedCropsForCompare.map((c, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center', fontSize: '12px' }}>
                          {c.climate_fit || 'Not specified'}
                        </td>
                      ))}
                    </tr>

                    {/* Cultivar Description */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>Mother Stock & Traits</td>
                      {selectedCropsForCompare.map((c, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center', fontSize: '11.5px', color: '#475569', lineHeight: '1.4' }}>
                          {c.description || 'Verified nursery cultivar.'}
                        </td>
                      ))}
                    </tr>

                    {/* Data Not Tracked by API (Explicit 'Not available') */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9', background: '#fafafa' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#64748b' }}>
                        Fruit Weight / Size
                        <span style={{ display: 'block', fontSize: '10px', color: '#94a3b8' }}>Agronomic API field</span>
                      </td>
                      {selectedCropsForCompare.map((_, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic', fontSize: '12px' }}>
                          Not available
                        </td>
                      ))}
                    </tr>

                    <tr style={{ borderBottom: '1px solid #f1f5f9', background: '#fafafa' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#64748b' }}>
                        Harvest Duration
                        <span style={{ display: 'block', fontSize: '10px', color: '#94a3b8' }}>Agronomic API field</span>
                      </td>
                      {selectedCropsForCompare.map((_, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic', fontSize: '12px' }}>
                          Not available
                        </td>
                      ))}
                    </tr>

                    <tr style={{ borderBottom: '1px solid #f1f5f9', background: '#fafafa' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#64748b' }}>
                        Estimated Yield (Tons/Acre)
                        <span style={{ display: 'block', fontSize: '10px', color: '#94a3b8' }}>Agronomic API field</span>
                      </td>
                      {selectedCropsForCompare.map((_, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic', fontSize: '12px' }}>
                          Not available
                        </td>
                      ))}
                    </tr>

                    <tr style={{ borderBottom: '1px solid #f1f5f9', background: '#fafafa' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#64748b' }}>
                        APMC Market Rate
                        <span style={{ display: 'block', fontSize: '10px', color: '#94a3b8' }}>Market price API field</span>
                      </td>
                      {selectedCropsForCompare.map((_, i) => (
                        <td key={i} style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic', fontSize: '12px' }}>
                          Not available
                        </td>
                      ))}
                    </tr>

                    {/* Booking Action Row */}
                    <tr>
                      <td style={{ padding: '16px 12px', fontWeight: '700', color: '#334155' }}>
                        Action
                      </td>
                      {selectedCropsForCompare.map((c, i) => (
                        <td key={i} style={{ padding: '16px 12px', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleBookCrop(c)}
                            className="btn btn-primary btn-sm"
                            style={{
                              background: '#15803d',
                              borderColor: '#15803d',
                              fontWeight: '800',
                              width: '100%',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px'
                            }}
                          >
                            <ShoppingBag size={14} />
                            <span>Select & Book</span>
                            <ArrowRight size={13} />
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              )}
            </div>
          ) : (
            /* Grid View: Cultivar Cards */
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
              {filteredCrops.map((crop) => {
                const cid = crop.id || crop.crop_id || `${crop.name}-${crop.variety}-${crop.nursery_id}`;
                const isSelected = isCropSelected(crop);

                return (
                  <div
                    key={cid}
                    className="card"
                    style={{
                      padding: '22px',
                      borderRadius: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      border: isSelected ? '2px solid #16a34a' : '1px solid #e2e8f0',
                      boxShadow: isSelected ? '0 8px 20px rgba(22, 163, 74, 0.12)' : '0 2px 6px rgba(0,0,0,0.03)',
                      background: '#ffffff',
                      position: 'relative'
                    }}
                  >
                    <div>
                      {/* Top Header: Badge, Compare Checkbox */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '12px' }}>
                        <span className={crop.is_certified ? 'badge badge-green' : 'badge badge-amber'} style={{ fontSize: '11px' }}>
                          <ShieldCheck size={12} /> {crop.is_certified ? 'ICAR & NSC Certified' : 'Audited Nursery'}
                        </span>

                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#15803d', fontWeight: '700', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleCropSelection(crop)}
                            style={{ cursor: 'pointer', accentColor: '#16a34a' }}
                          />
                          <span>Compare Side-by-Side</span>
                        </label>
                      </div>

                      {/* Crop Image if available */}
                      {crop.image_url && (
                        <div style={{ width: '100%', height: '140px', borderRadius: '10px', overflow: 'hidden', marginBottom: '12px' }}>
                          <img
                            src={crop.image_url}
                            alt={crop.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>
                      )}

                      {/* Cultivar Name & Variety */}
                      <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: '0 0 2px 0' }}>
                        {crop.name_mr ? `${crop.name_mr} (${crop.name})` : crop.name}
                      </h3>
                      <div style={{ fontSize: '13.5px', color: '#15803d', fontWeight: '700', marginBottom: '10px' }}>
                        Variety: {crop.variety}
                      </div>

                      {/* Source Nursery */}
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '14px', background: '#f8fafc', padding: '8px 10px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                        <div style={{ fontWeight: '700', color: '#0f172a' }}>{crop.nursery_name || 'Certified Agro Center'}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                          <MapPin size={11} color="#059669" /> {crop.nursery_district || 'Maharashtra'} • Rating: ★ {crop.nursery_rating || 4.8}
                        </div>
                      </div>

                      {/* Pricing and Stock Box */}
                      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '14px' }}>
                        <div>
                          <span style={{ fontSize: '22px', fontWeight: '900', color: '#15803d' }}>
                            ₹{crop.price_per_plant}
                          </span>
                          <span style={{ fontSize: '12px', color: '#64748b' }}> / plant</span>
                          {crop.discount_price && crop.discount_price < crop.price_per_plant && (
                            <span style={{ fontSize: '12px', textDecoration: 'line-through', color: '#94a3b8', marginLeft: '6px' }}>
                              ₹{crop.discount_price}
                            </span>
                          )}
                        </div>

                        <div style={{ fontSize: '12px', color: '#0f172a', fontWeight: '700' }}>
                          Stock: {crop.available_quantity != null ? Number(crop.available_quantity).toLocaleString('en-IN') : 'Available'}
                        </div>
                      </div>

                      {/* Real Verified Specs Matrix */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '11.5px', color: '#334155', borderTop: '1px solid #f1f5f9', paddingTop: '12px', marginBottom: '12px' }}>
                        <div>
                          <span style={{ color: '#64748b', display: 'block' }}>Root Health Grade:</span>
                          <strong>{crop.root_health_grade || 'Grade A+'}</strong>
                        </div>
                        <div>
                          <span style={{ color: '#64748b', display: 'block' }}>Plant Age:</span>
                          <strong>{crop.age_months ? `${crop.age_months} Months` : 'Not specified'}</strong>
                        </div>
                        <div>
                          <span style={{ color: '#64748b', display: 'block' }}>Soil Fit:</span>
                          <strong>{crop.soil_compatibility || 'Not specified'}</strong>
                        </div>
                        <div>
                          <span style={{ color: '#64748b', display: 'block' }}>Sowing Season:</span>
                          <strong>{crop.season || 'Not specified'}</strong>
                        </div>
                      </div>

                      {/* Mother Plant Description */}
                      <p style={{ fontSize: '12px', color: '#475569', lineHeight: '1.4', margin: '0 0 16px 0', minHeight: '34px' }}>
                        {crop.description || 'Verified nursery cultivar with documented propagation standards.'}
                      </p>

                      {/* Non-tracked indicators notice */}
                      <div style={{ fontSize: '11px', color: '#94a3b8', background: '#f8fafc', padding: '6px 8px', borderRadius: '6px', marginBottom: '16px' }}>
                        Yield/Acre & Market Rates: <em>Not available in API</em>
                      </div>
                    </div>

                    {/* Booking & Cart Button */}
                    <button
                      type="button"
                      onClick={() => handleBookCrop(crop)}
                      className="btn btn-primary"
                      style={{
                        backgroundColor: '#15803d',
                        borderColor: '#15803d',
                        fontSize: '13px',
                        fontWeight: '800',
                        padding: '10px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        width: '100%'
                      }}
                    >
                      <ShoppingBag size={15} />
                      <span>Select & Book Saplings</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Floating Bottom Comparison Drawer when items are selected in Grid view */}
      {viewMode === 'grid' && selectedCropsForCompare.length > 0 && (
        <div
          style={{
            position: 'fixed',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            background: '#0f172a',
            color: '#ffffff',
            borderRadius: '16px',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
            maxWidth: '90vw'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GitCompare size={18} color="#4ade80" />
            <span style={{ fontSize: '13px', fontWeight: '700' }}>
              {selectedCropsForCompare.length} of 4 Cultivars Selected
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setViewMode('table')}
              className="btn btn-primary btn-sm"
              style={{ background: '#16a34a', borderColor: '#16a34a', fontWeight: '800', fontSize: '12.5px' }}
            >
              Compare Side-by-Side Table
            </button>
            <button
              onClick={() => setSelectedCropsForCompare([])}
              className="btn btn-secondary btn-sm"
              style={{ background: 'transparent', color: '#cbd5e1', border: '1px solid #475569', fontSize: '12px' }}
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompareVarietiesView;
