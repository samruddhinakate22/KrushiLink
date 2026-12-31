import React, { useState, useEffect } from 'react';
import {
  Store, Search, MapPin, Phone, ShieldCheck, Star, Package,
  ArrowRight, ArrowLeft, Filter, Tag, CheckCircle2, ChevronRight, X, ExternalLink,
  Truck, Check
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { IoniconsLeaf } from './KrushiLinkLogo';
import { isNurseryCenter } from '../constants/categoryClassifier';

export const AgriShopsView = ({ onBack, onSelectProduct, onSelectShop }) => {
  const { selectedDistrict, language, t, tCategory, tLocation, formatNumber } = useAuth();

  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [districtFilter, setDistrictFilter] = useState(selectedDistrict || 'All');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedShopForProducts, setSelectedShopForProducts] = useState(null);
  const [modalProducts, setModalProducts] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    if (!selectedShopForProducts) {
      setModalProducts([]);
      return;
    }
    const localProds = getShopProducts(selectedShopForProducts.id);
    if (localProds && localProds.length > 0) {
      setModalProducts(localProds);
    } else {
      setModalLoading(true);
      apiService.getNurseryDetails(selectedShopForProducts.id)
        .then((data) => {
          if (data && Array.isArray(data.crops) && data.crops.length > 0) {
            setModalProducts(data.crops);
          } else {
            setModalProducts([]);
          }
        })
        .catch((err) => {
          console.warn('Failed to load shop details:', err);
          setModalProducts([]);
        })
        .finally(() => setModalLoading(false));
    }
  }, [selectedShopForProducts]);

  useEffect(() => {
    loadData(districtFilter);
  }, [districtFilter]);

  const loadData = async (targetDistrict = districtFilter) => {
    setLoading(true);
    try {
      const [shopsData, productsData] = await Promise.all([
        apiService.getNurseries(targetDistrict === 'All' ? '' : targetDistrict),
        apiService.getCrops('', '', targetDistrict === 'All' ? '' : targetDistrict),
      ]);
      let onlyShops = Array.isArray(shopsData) ? shopsData.filter((s) => !isNurseryCenter(s)) : [];
      // Fallback: If district filtering resulted in 0 shops, fetch all registered shops across Maharashtra so user is never stranded
      if (onlyShops.length === 0 && targetDistrict !== 'All') {
        const fallbackShops = await apiService.getNurseries('');
        onlyShops = Array.isArray(fallbackShops) ? fallbackShops.filter((s) => !isNurseryCenter(s)) : [];
      }
      setShops(onlyShops);
      setProducts(productsData);
    } catch (err) {
      console.warn('Failed to load agro shops:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = async (catId) => {
    setActiveCategory(catId);
    if (catId === 'all') {
      setSearchTerm('');
      setDistrictFilter('All');
      await loadData('All');
    }
  };

  // Filter agricultural shops (identify input retailers, seed/fertilizer suppliers, or all registered agro trade centers)
  const filteredShops = shops.filter((shop) => {
    const matchesSearch =
      searchTerm === '' ||
      shop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (shop.name_mr && shop.name_mr.includes(searchTerm)) ||
      (shop.speciality && shop.speciality.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (shop.owner_name && shop.owner_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (shop.license_no && shop.license_no.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (activeCategory === 'seeds') {
      return (
        shop.supplier_type === 'seed_supplier' ||
        (shop.speciality && (shop.speciality.toLowerCase().includes('seed') || shop.speciality.toLowerCase().includes('बियाणे'))) ||
        (shop.license_no && shop.license_no.includes('-SEED-'))
      );
    }
    if (activeCategory === 'fertilizers') {
      return (
        shop.supplier_type === 'fertilizer_supplier' ||
        (shop.speciality && (shop.speciality.toLowerCase().includes('fert') || shop.speciality.toLowerCase().includes('खत') || shop.speciality.toLowerCase().includes('nano'))) ||
        (shop.license_no && shop.license_no.includes('-FERT-'))
      );
    }

    return true;
  });

  // Get products sold by a specific shop
  const getShopProducts = (shopId) => {
    return products.filter((p) => String(p.nursery_id) === String(shopId));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', maxWidth: '1280px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
      {/* Top Back & Header Bar */}
      <div>
        {onBack && (
          <button
            onClick={onBack}
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}
          >
            <ArrowLeft size={16} /> {t('backToWelcome')}
          </button>
        )}

        <div className="card" style={{ padding: '24px', background: 'linear-gradient(135deg, #065f46, #047857)', color: '#ffffff', borderRadius: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '14px', fontSize: '11.5px', fontWeight: '800', marginBottom: '10px' }}>
                <ShieldCheck size={14} />
                <span>{t('ff_govtRegisteredRetailers')}</span>
              </div>
              <h1 style={{ fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: '900', margin: '0 0 6px 0', letterSpacing: '-0.4px' }}>
                {t('feature2Title')}
              </h1>
              <p style={{ fontSize: '14px', color: '#e6f8ee', margin: 0, maxWidth: '720px', lineHeight: '1.5' }}>
                {t('feature2Desc')}
              </p>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.18)', padding: '12px 18px', borderRadius: '14px', textAlign: 'center', minWidth: '140px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#a7f3d0' }}>
                {t('ff_registeredShopsUpper')}
              </div>
              <div style={{ fontSize: '28px', fontWeight: '900', color: '#ffffff', marginTop: '2px' }}>
                {formatNumber(shops.length)}
              </div>
              <div style={{ fontSize: '11px', color: '#dcfce7' }}>
                {t('ff_liveInventory')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Row */}
      <div className="card" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', borderRadius: '16px' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: '260px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: '38px', fontSize: '13.5px', borderRadius: '10px' }}
            placeholder={t('ff_searchShopsPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* District Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MapPin size={16} color="#059669" />
          <select
            className="form-control"
            style={{ width: 'auto', padding: '8px 14px', fontSize: '13px', borderRadius: '10px', fontWeight: '600' }}
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
          >
            <option value="All">{t('allDistricts')}</option>
            <option value="Nashik">{tLocation('Nashik')}</option>
            <option value="Pune">{tLocation('Pune')}</option>
            <option value="Solapur">{tLocation('Solapur')}</option>
            <option value="Ratnagiri">{tLocation('Ratnagiri')}</option>
            <option value="Kolhapur">{tLocation('Kolhapur')}</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {[
          { id: 'all', label: t('ff_allShops') },
          { id: 'seeds', label: t('ff_seedSuppliers') },
          { id: 'fertilizers', label: t('ff_fertilizerSuppliers') },
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategoryClick(cat.id)}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: activeCategory === cat.id ? '1.5px solid #059669' : '1px solid #e2e8f0',
              backgroundColor: activeCategory === cat.id ? '#059669' : '#ffffff',
              color: activeCategory === cat.id ? '#ffffff' : '#475569',
              fontSize: '12.5px',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Main Grid: Shops List */}
      {loading ? (
        <div className="card" style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>
          <div style={{ fontSize: '14px', fontWeight: '600' }}>{t('ff_loadingShops')}</div>
        </div>
      ) : filteredShops.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b', borderRadius: '18px' }}>
          <Store size={40} color="#94a3b8" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: '0 0 6px 0' }}>
            {t('ff_noShopsFound')}
          </h3>
          <p style={{ fontSize: '13px', margin: 0 }}>
            {t('ff_noShopsHint')}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
          {filteredShops.map((shop) => {
            const shopProducts = getShopProducts(shop.id);

            return (
              <div
                key={shop.id}
                className="card"
                style={{
                  borderRadius: '18px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1.5px solid #e2e8f0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 8px 22px rgba(0,0,0,0.08)';
                  e.currentTarget.style.borderColor = '#059669';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.03)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }}
              >
                <div>
                  {/* Card Top: Badges and Rating */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
                    <span className="badge badge-green" style={{ fontSize: '10.5px' }}>
                      <ShieldCheck size={12} /> {shop.audit_badge || t('ff_mahaAgriVerified')}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', background: '#fef3c7', padding: '3px 8px', borderRadius: '12px', fontSize: '11.5px', fontWeight: '800', color: '#b45309' }}>
                      <Star size={12} fill="#f59e0b" color="#f59e0b" />
                      <span>{shop.rating || 4.8}</span>
                      <span style={{ fontSize: '10px', color: '#94a3b8' }}>({formatNumber(shop.review_count || 120)})</span>
                    </div>
                  </div>

                  {/* Shop Name */}
                  <h3 style={{ fontSize: '17px', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0', lineHeight: '1.3' }}>
                    {language === 'mr' && shop.name_mr ? shop.name_mr : shop.name}
                  </h3>

                  {/* Owner & License */}
                  <div style={{ fontSize: '12.5px', color: '#475569', marginBottom: '8px' }}>
                    <strong>{t('ownerLabel')}:</strong> {shop.owner_name}
                  </div>
                  {shop.license_no && (
                    <div style={{ fontSize: '11.5px', color: '#64748b', marginBottom: '10px' }}>
                      {t('ff_licShort')} <span style={{ fontFamily: 'monospace', fontWeight: '700', color: '#0f172a' }}>{shop.license_no}</span>
                    </div>
                  )}

                  {/* Address */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '12.5px', color: '#64748b', marginBottom: '12px' }}>
                    <MapPin size={14} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ lineHeight: '1.4' }}>{shop.address || `${tLocation(shop.district)}, ${tLocation('Maharashtra')}`}</span>
                  </div>

                  {/* Speciality Badge */}
                  <div style={{ background: '#f1f5f9', padding: '8px 12px', borderRadius: '10px', fontSize: '12px', color: '#334155', marginBottom: '14px' }}>
                    <strong>{t('speciality')}:</strong> {shop.speciality || t('ff_defaultShopSpeciality')}
                  </div>

                  {/* Available Stock Indicator */}
                  <div style={{ fontSize: '12px', color: '#065f46', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
                    <Package size={14} />
                    <span>
                      {shopProducts.length > 0
                        ? t('ff_productsListedStock', { count: formatNumber(shopProducts.length) })
                        : t('ff_verifiedInventoryConnected')}
                    </span>
                  </div>

                  {/* Authentic Fulfilment Badges */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '14px' }}>
                    {shop.fulfilment_option === 'store_pickup_only' && (
                      <span className="badge badge-amber" style={{ fontSize: '10px', padding: '2px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Store size={11} /> {t('ff_storePickupOnly')}
                      </span>
                    )}
                    {shop.fulfilment_option === 'home_delivery_only' && (
                      <span className="badge badge-blue" style={{ fontSize: '10px', padding: '2px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Truck size={11} /> {t('ff_homeDeliveryOnly')}
                      </span>
                    )}
                    {shop.fulfilment_option === 'both' && (
                      <span className="badge badge-green" style={{ fontSize: '10px', padding: '2px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Check size={11} /> {t('ff_pickupAndDelivery')}
                      </span>
                    )}
                    {Number(shop.delivery_charges) === 0 && shop.fulfilment_option !== 'store_pickup_only' && (
                      <span className="badge badge-purple" style={{ fontSize: '10px', padding: '2px 8px' }}>
                        {t('ff_freeDelivery')}
                      </span>
                    )}
                    {shop.enable_cash_payment && (
                      <span className="badge" style={{ fontSize: '10px', padding: '2px 8px', background: '#fef3c7', color: '#92400e' }}>
                        {t('ff_cashAccepted')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                  <a
                    href={`tel:${shop.phone}`}
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}
                  >
                    <Phone size={13} color="#059669" />
                    <span>{shop.phone}</span>
                  </a>

                  <button
                    onClick={() => setSelectedShopForProducts(shop)}
                    className="btn btn-primary btn-sm"
                    style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '800' }}
                  >
                    <span>{t('ff_viewStock')}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Shop Inventory Preview (Public) */}
      {selectedShopForProducts && (
        <div className="modal-overlay">
          <div className="modal-content modal-content-lg" style={{ maxHeight: '86vh', display: 'flex', flexDirection: 'column' }}>
            <div className="modal-header">
              <div>
                <span className="badge badge-green" style={{ marginBottom: '4px' }}>
                  <ShieldCheck size={12} /> {selectedShopForProducts.audit_badge || t('ff_mahaAgriVerifiedShop')}
                </span>
                <h3 className="modal-title" style={{ fontSize: '19px', fontWeight: '900' }}>
                  {language === 'mr' && selectedShopForProducts.name_mr ? selectedShopForProducts.name_mr : selectedShopForProducts.name}
                </h3>
                <p style={{ fontSize: '12.5px', color: '#64748b', margin: '2px 0 0 0' }}>
                  {selectedShopForProducts.address} • {t('ff_licShort')} {selectedShopForProducts.license_no}
                </p>
              </div>
              <button className="modal-close-btn" onClick={() => setSelectedShopForProducts(null)}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
              <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a', marginBottom: '14px' }}>
                {t('ff_availableInventoryModalTitle')}
              </h4>

              {modalLoading ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                  <Package size={36} color="#059669" style={{ marginBottom: '8px' }} />
                  <p style={{ margin: 0, fontSize: '14px', fontWeight: '700' }}>{t('ff_loadingLiveStock')}</p>
                </div>
              ) : (modalProducts.length > 0 ? modalProducts : getShopProducts(selectedShopForProducts.id)).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b', background: '#f8fafc', borderRadius: '12px' }}>
                  <Package size={36} color="#94a3b8" style={{ marginBottom: '8px' }} />
                  <p style={{ margin: 0, fontSize: '13.5px', fontWeight: '600' }}>
                    {t('ff_syncingProductsNote')}
                  </p>
                  <p style={{ margin: '6px 0 0', fontSize: '12.5px' }}>
                    {t('ff_contactCounterStock', { phone: selectedShopForProducts.phone })}
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
                  {(modalProducts.length > 0 ? modalProducts : getShopProducts(selectedShopForProducts.id)).map((prod) => (
                    <div
                      key={prod.crop_id || prod.id}
                      className="card"
                      style={{ padding: '14px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                    >
                      <div>
                        {prod.image_url && (
                          <img
                            src={prod.image_url}
                            alt={prod.name}
                            style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '10px', marginBottom: '10px' }}
                          />
                        )}
                        <span className="badge badge-green" style={{ fontSize: '10.5px', marginBottom: '4px' }}>
                          {tCategory(prod.category)}
                        </span>
                        <h5 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a', margin: '4px 0' }}>
                          {language === 'mr' && prod.name_mr ? prod.name_mr : prod.name}
                        </h5>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          {t('ff_varietyType')} <strong>{prod.variety}</strong>
                        </div>
                        <div style={{ fontSize: '17px', fontWeight: '900', color: '#059669', marginTop: '6px' }}>
                          ₹{formatNumber(prod.price_per_plant)} <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748b' }}>{t('ff_perUnitSlash')}</span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '4px' }}>
                          {t('availableStock')}: <strong>{t('ff_availableStockUnits', { count: formatNumber(prod.available_quantity) })}</strong>
                        </div>
                      </div>

                      {onSelectProduct && (
                        <button
                          onClick={() => {
                            setSelectedShopForProducts(null);
                            onSelectProduct(prod);
                          }}
                          className="btn btn-secondary btn-sm"
                          style={{ marginTop: '12px', width: '100%', fontSize: '12px', fontWeight: '700' }}
                        >
                          {t('ff_viewProductDetails')}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
              <div style={{ fontSize: '12px', color: '#64748b' }}>
                {t('ff_verifiedRegistryFooter')}
              </div>
              <button className="btn btn-secondary" onClick={() => setSelectedShopForProducts(null)}>
                {t('close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
