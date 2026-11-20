import React, { useState, useEffect, useMemo } from 'react';
import {
  Search, Filter, ShoppingBag, ShieldCheck, Star, ArrowUpDown,
  Tag, Loader2, Sparkles, Sprout, Store, Truck, Check, RotateCcw, X, MapPin
} from 'lucide-react';
import { apiService, resolveProductImage, handleImageFallback } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { IoniconsLeaf } from './KrushiLinkLogo';

export const FarmerCatalogView = ({ onSelectProduct, initialCategory = 'All' }) => {
  const { selectedDistrict } = useAuth();
  const { addToCart } = useCart();

  const [category, setCategory] = useState(initialCategory);
  const [district, setDistrict] = useState(selectedDistrict || 'All');
  const [variety, setVariety] = useState('All');
  const [priceRange, setPriceRange] = useState('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [crops, setCrops] = useState([]);
  const [allAvailableVarieties, setAllAvailableVarieties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Synchronize local district when global selectedDistrict changes (if not explicitly overridden to 'All')
  useEffect(() => {
    if (selectedDistrict && district === 'All') {
      setDistrict(selectedDistrict);
    }
  }, [selectedDistrict]);

  // Load catalog when primary server filters change
  useEffect(() => {
    loadCatalog();
  }, [category, district, variety, priceRange, inStockOnly, search, sortBy]);

  const loadCatalog = async () => {
    setLoading(true);
    try {
      let minPrice = null;
      let maxPrice = null;

      if (priceRange === 'under_10') {
        maxPrice = 10;
      } else if (priceRange === '10_50') {
        minPrice = 10;
        maxPrice = 50;
      } else if (priceRange === '50_150') {
        minPrice = 50;
        maxPrice = 150;
      } else if (priceRange === 'above_150') {
        minPrice = 150;
      }

      const data = await apiService.getCrops({
        category: category === 'All' ? '' : category,
        search: search.trim(),
        district: district === 'All' ? '' : district,
        variety: variety === 'All' ? '' : variety,
        minPrice,
        maxPrice,
        inStock: inStockOnly,
        sortBy
      });

      setCrops(data);

      // Extract unique varieties for the dynamic variety filter dropdown
      if (Array.isArray(data)) {
        const vars = Array.from(
          new Set(
            data
              .map((c) => (c.variety || '').trim())
              .filter((v) => v && v !== 'Standard' && v !== 'Standard Grade' && v !== 'Certified Quality Seed')
          )
        ).sort();
        if (vars.length > 0) {
          setAllAvailableVarieties((prev) => Array.from(new Set([...prev, ...vars])).sort());
        }
      }
    } catch (err) {
      console.warn('Catalog load error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Client-side sort fallback to guarantee instantaneous UI updates
  const sortedCrops = useMemo(() => {
    const list = [...crops];
    if (sortBy === 'price_asc') {
      list.sort((a, b) => (Number(a.price_per_plant) || 0) - (Number(b.price_per_plant) || 0));
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => (Number(b.price_per_plant) || 0) - (Number(a.price_per_plant) || 0));
    } else if (sortBy === 'stock_desc') {
      list.sort((a, b) => (Number(b.available_quantity) || 0) - (Number(a.available_quantity) || 0));
    } else if (sortBy === 'rating_desc') {
      list.sort((a, b) => (Number(b.nursery_rating) || 0) - (Number(a.nursery_rating) || 0));
    }
    return list;
  }, [crops, sortBy]);

  // Compute active filters count
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (category !== 'All') count++;
    if (district !== 'All') count++;
    if (variety !== 'All') count++;
    if (priceRange !== 'All') count++;
    if (inStockOnly) count++;
    if (search.trim()) count++;
    return count;
  }, [category, district, variety, priceRange, inStockOnly, search]);

  const handleResetFilters = () => {
    setCategory('All');
    setDistrict('All');
    setVariety('All');
    setPriceRange('All');
    setInStockOnly(false);
    setSearch('');
    setSortBy('popular');
  };

  const categoryList = [
    { key: 'All', label: 'All Products (सर्व)' },
    { key: 'Fruit Crop', label: 'Fruit Crops (फळबागा कलमे)' },
    { key: 'Vegetable', label: 'Vegetables (भाजीपाला रोपे)' },
    { key: 'Seeds', label: 'Certified Seeds (बियाणे)' },
    { key: 'Fertilizer', label: 'Fertilizers & Nutrients (खते)' },
    { key: 'Cash Crops', label: 'Cash Crops (नगदी पिके)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Filter & Search Header */}
      <div className="card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <IoniconsLeaf size={24} color="#15803d" /> KrushiLink Agrarian Catalog (उत्पादने व रोपे)
            </h2>
            <p style={{ fontSize: '13px', color: '#64748b' }}>
              Certified fruit saplings, hybrid vegetable seedlings, certified seeds and nano fertilizers
            </p>
          </div>

          {/* Active Filter Counter & Reset Button */}
          {activeFiltersCount > 0 && (
            <button
              onClick={handleResetFilters}
              className="btn btn-secondary btn-sm"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                borderColor: '#15803d',
                color: '#15803d',
                fontWeight: '700',
                fontSize: '12px',
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor: '#f0fdf4'
              }}
            >
              <RotateCcw size={14} /> Clear All Filters ({activeFiltersCount})
            </button>
          )}
        </div>

        {/* Filter Controls Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginTop: '16px' }}>
          {/* Search Input */}
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '36px', paddingRight: search ? '32px' : '12px', fontSize: '13px' }}
              placeholder="Search crop, variety, nursery..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#94a3b8',
                  padding: 0
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Variety Filter Dropdown */}
          <select
            className="form-control"
            style={{ fontSize: '13px', padding: '8px 12px' }}
            value={variety}
            onChange={(e) => setVariety(e.target.value)}
          >
            <option value="All">All Varieties (सर्व वाण)</option>
            {allAvailableVarieties.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>

          {/* District Filter */}
          <select
            className="form-control"
            style={{ fontSize: '13px', padding: '8px 12px' }}
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
          >
            <option value="All">All Districts (सर्व जिल्हे)</option>
            <option value="Nashik">Nashik (नाशिक)</option>
            <option value="Pune">Pune (पुणे)</option>
            <option value="Solapur">Solapur (सोलापूर)</option>
            <option value="Kolhapur">Kolhapur (कोल्हापूर)</option>
            <option value="Ratnagiri">Ratnagiri (रत्नागिरी)</option>
            <option value="Nagpur">Nagpur (नागपूर)</option>
            <option value="Ahmednagar">Ahmednagar (अहमदनगर)</option>
            <option value="Sangli">Sangli (सांगली)</option>
            <option value="Satara">Satara (सातारा)</option>
          </select>

          {/* Price Range Filter */}
          <select
            className="form-control"
            style={{ fontSize: '13px', padding: '8px 12px' }}
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
          >
            <option value="All">All Prices (सर्व दर)</option>
            <option value="under_10">Under ₹10 (₹१० पेक्षा कमी)</option>
            <option value="10_50">₹10 – ₹50 (₹१० ते ₹५०)</option>
            <option value="50_150">₹50 – ₹150 (₹५० ते ₹१५०)</option>
            <option value="above_150">Above ₹150 (₹१५० पेक्षा जास्त)</option>
          </select>

          {/* Sort Dropdown */}
          <select
            className="form-control"
            style={{ fontSize: '13px', padding: '8px 12px' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="popular">Sort: Featured (वैशिष्ट्यपूर्ण)</option>
            <option value="price_asc">Price: Low to High (किंमत: कमी ते जास्त)</option>
            <option value="price_desc">Price: High to Low (किंमत: जास्त ते कमी)</option>
            <option value="stock_desc">Highest Stock (सर्वात जास्त साठा)</option>
            <option value="rating_desc">Nursery Rating (रोपवाटिका रेटिंग)</option>
          </select>
        </div>

        {/* Categories Bar & In-Stock Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {categoryList.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setCategory(cat.key)}
                className={`btn btn-sm ${category === cat.key ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '12px' }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* In-Stock Only Toggle */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer', userSelect: 'none', fontWeight: '600', color: inStockOnly ? '#15803d' : '#475569' }}>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              style={{ width: '16px', height: '16px', accentColor: '#15803d', cursor: 'pointer' }}
            />
            In Stock Only (शिल्लक रोपे)
          </label>
        </div>
      </div>

      {/* Catalog Results Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
        <div style={{ fontSize: '13.5px', color: '#64748b' }}>
          Showing <strong>{sortedCrops.length}</strong> authenticated products
          {district !== 'All' && <span> in <strong>{district}</strong></span>}
          {category !== 'All' && <span> under <strong>{category}</strong></span>}
          {variety !== 'All' && <span> variety: <strong>{variety}</strong></span>}
        </div>
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
          <Loader2 size={32} className="spin" style={{ margin: '0 auto 12px', color: '#15803d' }} />
          Loading certified catalog...
        </div>
      ) : sortedCrops.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
          <Sprout size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
          <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#334155' }}>No products match your criteria</h4>
          <p style={{ fontSize: '14px', marginTop: '6px' }}>Try switching category, price range, or district filter.</p>
          <button
            onClick={handleResetFilters}
            className="btn btn-primary btn-sm"
            style={{ marginTop: '16px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <RotateCcw size={14} /> Clear All Filters
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '18px' }}>
          {sortedCrops.map((crop) => (
            <div
              key={crop.id || crop.crop_id}
              className="card"
              style={{
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                cursor: 'pointer',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease'
              }}
              onClick={() => onSelectProduct(crop)}
            >
              <div>
                {/* 1. Top Header Row: Certification Badge (left) & Location Badge (right) */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
                  {(crop.root_health_grade || crop.is_certified) ? (
                    <span className="badge badge-green" style={{ fontSize: '10.5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <ShieldCheck size={12} /> {crop.root_health_grade || 'Certified'}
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
                <h4 style={{ fontSize: '16.5px', fontWeight: '800', color: '#0f172a', margin: '0 0 4px', lineHeight: '1.25' }}>
                  {crop.name_mr ? `${crop.name_mr}` : crop.name}
                </h4>

                {/* 4. Variety (Clear display) */}
                <div style={{ fontSize: '12.5px', color: '#64748b', marginBottom: '8px' }}>
                  Variety: <strong style={{ color: '#334155' }}>{crop.variety || 'Certified Variety'}</strong>
                </div>

                {/* 5. Pricing (Clearly highlighted) */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '22px', fontWeight: '900', color: '#15803d' }}>
                    ₹{crop.price_per_plant}
                  </span>
                  {crop.discount_price && Number(crop.discount_price) > 0 && Number(crop.discount_price) !== Number(crop.price_per_plant) && (
                    <span style={{ fontSize: '13px', textDecoration: 'line-through', color: '#94a3b8' }}>
                      ₹{crop.discount_price}
                    </span>
                  )}
                  <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: '600' }}>
                    / {crop.unit || (crop.category === 'Seeds' ? 'packet' : crop.category === 'Fertilizers' ? 'bag' : 'plant')}
                  </span>
                </div>

                {/* 6. Product Information Box: Stock & Minimum Order Quantity */}
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '8px 12px', fontSize: '12px', color: '#475569', marginBottom: '10px' }}>
                  Available: <strong style={{ color: Number(crop.available_quantity) > 0 ? '#15803d' : '#ef4444' }}>{crop.available_quantity}</strong> • Min Order: <strong>{crop.min_order_qty || (crop.category === 'Seeds' || crop.category === 'Fertilizers' ? 1 : 25)}</strong>
                </div>

                {/* 7. Authentic Fulfilment Badges from Seller Preferences */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
                  {crop.fulfilment_option === 'store_pickup_only' && (
                    <span className="badge badge-amber" style={{ fontSize: '9.5px', padding: '2px 6px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Store size={10} /> Store Pickup Only
                    </span>
                  )}
                  {crop.fulfilment_option === 'home_delivery_only' && (
                    <span className="badge badge-blue" style={{ fontSize: '9.5px', padding: '2px 6px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Truck size={10} /> Home Delivery Only
                    </span>
                  )}
                  {crop.fulfilment_option === 'both' && (
                    <span className="badge badge-green" style={{ fontSize: '9.5px', padding: '2px 6px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Check size={10} /> Pickup & Delivery
                    </span>
                  )}
                  {Number(crop.delivery_charges) === 0 && crop.fulfilment_option !== 'store_pickup_only' && (
                    <span className="badge badge-purple" style={{ fontSize: '9.5px', padding: '2px 6px' }}>
                      Free Delivery
                    </span>
                  )}
                  {crop.enable_cash_payment && (
                    <span className="badge" style={{ fontSize: '9.5px', padding: '2px 6px', background: '#fef3c7', color: '#92400e' }}>
                      Cash Accepted
                    </span>
                  )}
                </div>
              </div>

              <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '8px' }}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart({
                      ...crop,
                      price: crop.price_per_plant,
                      quantity: crop.min_order_qty || (crop.category === 'Seeds' || crop.category === 'Fertilizers' ? 1 : 25),
                    });
                  }}
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%' }}
                >
                  <ShoppingBag size={14} /> Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
