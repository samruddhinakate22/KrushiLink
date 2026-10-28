import React, { useState, useEffect } from 'react';
import {
  Search, Filter, ShoppingBag, ShieldCheck, Star, ArrowUpDown,
  Tag, Loader2, Sparkles, Sprout
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { IoniconsLeaf } from './KrushiLinkLogo';

export const FarmerCatalogView = ({ onSelectProduct, initialCategory = 'All' }) => {
  const { selectedDistrict } = useAuth();
  const { addToCart } = useCart();

  const [category, setCategory] = useState(initialCategory);
  const [district, setDistrict] = useState(selectedDistrict || 'All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCatalog();
  }, [category, district, search]);

  const loadCatalog = async () => {
    setLoading(true);
    try {
      const data = await apiService.getCrops(
        category === 'All' ? '' : category,
        search,
        district === 'All' ? '' : district
      );
      setCrops(data);
    } catch (err) {
      console.warn('Catalog load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const sortedCrops = [...crops].sort((a, b) => {
    if (sortBy === 'price_asc') return (a.price_per_plant || 0) - (b.price_per_plant || 0);
    if (sortBy === 'price_desc') return (b.price_per_plant || 0) - (a.price_per_plant || 0);
    if (sortBy === 'stock_desc') return (b.available_quantity || 0) - (a.available_quantity || 0);
    return 0;
  });

  const categoryList = [
    { key: 'All', label: 'All Products (सर्व)' },
    { key: 'Fruit Crop', label: 'Fruit Crops (फळबागा)' },
    { key: 'Vegetable', label: 'Vegetables (भाजीपाला)' },
    { key: 'Seeds', label: 'Certified Seeds (बियाणे)' },
    { key: 'Fertilizer', label: 'Fertilizers & DAP (खते)' },
    { key: 'Forestry', label: 'Forestry (इमारती लाकूड)' },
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

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Search Input */}
            <div style={{ position: 'relative', width: '260px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: '36px', fontSize: '13px' }}
                placeholder="Search saplings, seeds..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* District Filter */}
            <select
              className="form-control"
              style={{ width: 'auto', padding: '8px 12px', fontSize: '13px' }}
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              <option value="All">All Districts (सर्व)</option>
              <option value="Nashik">Nashik (नाशिक)</option>
              <option value="Pune">Pune (पुणे)</option>
              <option value="Solapur">Solapur (सोलापूर)</option>
              <option value="Ratnagiri">Ratnagiri (रत्नागिरी)</option>
              <option value="Kolhapur">Kolhapur (कोल्हापूर)</option>
            </select>

            {/* Sort Dropdown */}
            <select
              className="form-control"
              style={{ width: 'auto', padding: '8px 12px', fontSize: '13px' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popular">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="stock_desc">Highest Stock</option>
            </select>
          </div>
        </div>

        {/* Categories Bar */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #f1f5f9' }}>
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
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
          <Loader2 size={32} className="spin" style={{ margin: '0 auto 12px' }} />
          Loading certified catalog...
        </div>
      ) : sortedCrops.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
          <Sprout size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
          <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#334155' }}>No items match your criteria</h4>
          <p style={{ fontSize: '14px', marginTop: '6px' }}>Try switching category or district filter.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '18px' }}>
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
              }}
              onClick={() => onSelectProduct(crop)}
            >
              <div>
                <div style={{ position: 'relative' }}>
                  <img
                    src={crop.image_url || 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=400&q=80'}
                    alt={crop.name}
                    style={{ width: '100%', height: '150px', borderRadius: '10px', objectFit: 'cover' }}
                  />
                  <span
                    className="badge badge-green"
                    style={{ position: 'absolute', top: '8px', left: '8px', fontSize: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                  >
                    {crop.root_health_grade || 'Grade A+'}
                  </span>
                </div>

                <div style={{ marginTop: '10px' }}>
                  <div style={{ fontSize: '11px', color: '#15803d', fontWeight: '700' }}>
                    {crop.nursery_name || 'Kisan Certified Agro Center'}
                  </div>
                  <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: '2px 0 4px', lineHeight: '1.2' }}>
                    {crop.name_mr ? `${crop.name_mr}` : crop.name}
                  </h4>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    Variety: <strong>{crop.variety}</strong>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '8px' }}>
                    <span style={{ fontSize: '22px', fontWeight: '800', color: '#15803d' }}>
                      ₹{crop.price_per_plant}
                    </span>
                    {crop.discount_price && (
                      <span style={{ fontSize: '13px', textDecoration: 'line-through', color: '#94a3b8' }}>
                        ₹{crop.discount_price}
                      </span>
                    )}
                    <span style={{ fontSize: '11px', color: '#64748b' }}>/ plant</span>
                  </div>

                  <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                    Available: <strong>{crop.available_quantity}</strong> • Min Order: {crop.min_order_qty}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '8px' }}>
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
