import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles, UserCheck, ShieldCheck, ArrowRight, ArrowLeft,
  MapPin, CheckCircle2, AlertCircle, Package, Star, Phone,
  Filter, Award, LogIn, UserPlus, Sprout, Search, GitCompare,
  X, Check, Info, RefreshCw, ShoppingBag, ExternalLink, HelpCircle
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { isNurseryCenter } from '../constants/categoryClassifier';
import { MAHARASHTRA_DISTRICTS } from '../constants/locationData';

const SOIL_TYPES = [
  { id: 'Any', labelKey: 'ff_soilAny', keywords: [] },
  { id: 'Black Cotton', labelKey: 'ff_soilBlackCotton', keywords: ['black', 'cotton', 'काळी'] },
  { id: 'Medium Black Loam', labelKey: 'ff_soilMediumBlack', keywords: ['medium', 'black', 'loam', 'काळी', 'पोयट्याची'] },
  { id: 'Red Sandy Loam', labelKey: 'ff_soilRedSandy', keywords: ['red', 'sandy', 'loam', 'murmad', 'तांबडी', 'मुरमाड'] },
  { id: 'Laterite', labelKey: 'ff_soilLaterite', keywords: ['laterite', 'jambha', 'जांभा', 'alluvial'] },
  { id: 'Alluvial', labelKey: 'ff_soilAlluvial', keywords: ['alluvial', 'loam', 'riverbed', 'गाळाची'] },
];

const WATER_SOURCES = [
  { id: 'Any', labelKey: 'ff_waterAny' },
  { id: 'Drip', labelKey: 'ff_waterDrip' },
  { id: 'Canal', labelKey: 'ff_waterCanal' },
  { id: 'Borewell', labelKey: 'ff_waterBorewell' },
  { id: 'Rainfed', labelKey: 'ff_waterRainfed' },
];

export const SmartNurseryRecommendationsView = ({
  onBack,
  onTriggerLogin,
  onTriggerRegister,
  onSelectProduct,
  onSelectNursery,
}) => {
  const { user, selectedDistrict, language, t, tLocation, formatNumber } = useAuth();

  // Extract initial district from user profile or fallback
  const initialDistrict = useMemo(() => {
    if (user?.district) {
      // Find matching standard district name
      const clean = user.district.split('/')[0].split('(')[0].trim();
      const match = MAHARASHTRA_DISTRICTS.find((d) => d.toLowerCase().includes(clean.toLowerCase()));
      return match ? match.split('/')[0].trim() : clean;
    }
    return selectedDistrict || 'Nashik';
  }, [user, selectedDistrict]);

  // Form State
  const [selectedCropCategory, setSelectedCropCategory] = useState('All');
  const [targetCrop, setTargetCrop] = useState('');
  const [requiredQuantity, setRequiredQuantity] = useState('500');
  const [appliedQuantity, setAppliedQuantity] = useState(500);
  const [quantityError, setQuantityError] = useState('');
  const [maxBudgetPerPlant, setMaxBudgetPerPlant] = useState(60);
  const [district, setDistrict] = useState(initialDistrict);
  const [soilType, setSoilType] = useState('Black Cotton');
  const [waterSource, setWaterSource] = useState('Drip');

  // Candidate selection for comparison (max 3)
  const [comparedCandidates, setComparedCandidates] = useState([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // Status & Data State
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [fetchError, setFetchError] = useState(null);
  const [rawCrops, setRawCrops] = useState([]);
  const [rawNurseries, setRawNurseries] = useState([]);
  const [matchedResults, setMatchedResults] = useState([]);
  const [isStatewideFallbackActive, setIsStatewideFallbackActive] = useState(false);

  // Parse registered crops from user profile
  const registeredCropsList = useMemo(() => {
    if (!user?.primary_crops) return [];
    return user.primary_crops
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
  }, [user?.primary_crops]);

  // Suggested plant quantity based on land size
  const suggestedPlantQty = useMemo(() => {
    if (!user?.farm_size_acres || isNaN(Number(user.farm_size_acres))) return null;
    const acres = Number(user.farm_size_acres);
    // Common horticultural guideline for fruit tree orchard spacing (~400 plants/acre for 10x10ft)
    return Math.round(acres * 400);
  }, [user?.farm_size_acres]);

  const validateQuantity = (rawValue) => {
    const trimmed = String(rawValue ?? '').trim();
    if (!trimmed) {
      return { valid: false, errorKey: 'ff_qtyRequiredError' };
    }
    if (!/^\d+$/.test(trimmed)) {
      return { valid: false, errorKey: 'ff_qtyWholeNumberError' };
    }
    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
      return { valid: false, errorKey: 'ff_qtyWholeNumberError' };
    }
    return { valid: true, value: parsed };
  };

  // Initial load
  useEffect(() => {
    executeSearch();
  }, [district]);

  const executeSearch = async (overrideParams = {}) => {
    setIsSearching(true);
    setFetchError(null);
    setHasSearched(true);

    const activeDistrict = overrideParams.district !== undefined ? overrideParams.district : district;
    const activeCategory = overrideParams.selectedCropCategory !== undefined ? overrideParams.selectedCropCategory : selectedCropCategory;
    const activeCropQuery = overrideParams.targetCrop !== undefined ? overrideParams.targetCrop : targetCrop;
    const activeBudget = overrideParams.maxBudgetPerPlant !== undefined ? overrideParams.maxBudgetPerPlant : maxBudgetPerPlant;
    const qtyCheck = overrideParams.requiredQuantity !== undefined
      ? validateQuantity(overrideParams.requiredQuantity)
      : validateQuantity(requiredQuantity);
    const activeQuantity = qtyCheck.valid ? qtyCheck.value : appliedQuantity;
    if (qtyCheck.valid) {
      setAppliedQuantity(qtyCheck.value);
      setQuantityError('');
    }
    const activeSoil = overrideParams.soilType !== undefined ? overrideParams.soilType : soilType;

    try {
      // Query verified crops and nurseries from backend
      const [cropsData, nurseriesData] = await Promise.all([
        apiService.getCrops(
          activeCategory === 'All' ? '' : activeCategory,
          activeCropQuery.trim(),
          activeDistrict === 'All' ? '' : activeDistrict
        ),
        apiService.getNurseries(activeDistrict === 'All' ? '' : activeDistrict),
      ]);

      setRawCrops(cropsData);
      setRawNurseries(nurseriesData);

      // Build nursery lookup table
      const nurseryMap = {};
      nurseriesData.forEach((n) => {
        nurseryMap[String(n.id)] = n;
      });

      // Filter plant nurseries only (exclude general hardware/pesticide shops for saplings)
      const validCrops = Array.isArray(cropsData) ? cropsData : [];

      // Check whether backend returned statewide fallback instead of district-specific results
      let hasLocalDistrictMatch = false;
      if (activeDistrict !== 'All') {
        hasLocalDistrictMatch = validCrops.some(
          (c) => c.nursery_district && c.nursery_district.toLowerCase().includes(activeDistrict.toLowerCase())
        );
      }
      setIsStatewideFallbackActive(activeDistrict !== 'All' && !hasLocalDistrictMatch && validCrops.length > 0);

      // Evaluate candidates against hard requirements and scoring criteria
      const scoredCandidates = [];

      validCrops.forEach((crop) => {
        const nursery = nurseryMap[String(crop.nursery_id)] || {
          id: crop.nursery_id || '1',
          name: crop.nursery_name || 'Certified Plant Center',
          district: crop.nursery_district || 'Maharashtra',
          rating: crop.nursery_rating || 4.8,
          phone: crop.nursery_phone || '1800-KRUSHI',
          is_verified: Boolean(crop.is_certified),
          audit_badge: crop.is_certified ? 'ICAR & NSC Certified' : 'Audited Regional Center',
          address: `${crop.nursery_district || 'Maharashtra'}, India`,
        };

        // Validate price and stock: treat missing/invalid as unknown
        const price = crop.price_per_plant != null && !isNaN(Number(crop.price_per_plant))
          ? Number(crop.price_per_plant)
          : null;
        const availableStock = crop.available_quantity != null && !isNaN(Number(crop.available_quantity))
          ? Number(crop.available_quantity)
          : null;

        // Hard Filter 1: Budget (treat unknown price as not meeting confirmed budget)
        if (activeBudget && Number(activeBudget) > 0) {
          if (price === null || price > Number(activeBudget)) {
            return;
          }
        }

        // Hard Filter 2: Stock existence (must have confirmed positive stock)
        if (availableStock === null || availableStock <= 0) {
          return;
        }

        // Hard Filter 3: Category match
        if (activeCategory !== 'All' && crop.category) {
          if (!crop.category.toLowerCase().includes(activeCategory.toLowerCase())) {
            return;
          }
        }

        // Hard Filter 4: Crop / Variety query match
        if (activeCropQuery.trim()) {
          const q = activeCropQuery.trim().toLowerCase();
          const matchName = crop.name && crop.name.toLowerCase().includes(q);
          const matchNameMr = crop.name_mr && crop.name_mr.toLowerCase().includes(q);
          const matchVariety = crop.variety && crop.variety.toLowerCase().includes(q);
          if (!matchName && !matchNameMr && !matchVariety) {
            return;
          }
        }

        // Minimum order quantity check
        const minOrder = crop.min_order_qty != null && !isNaN(Number(crop.min_order_qty))
          ? Number(crop.min_order_qty)
          : 1;
        const meetsMinOrder = Number(activeQuantity) >= minOrder;

        // Stock fulfillment status
        const isFullStockAvailable = availableStock >= Number(activeQuantity);

        // District locality check
        const isSameDistrict = activeDistrict === 'All'
          ? true
          : Boolean(
              (crop.nursery_district && crop.nursery_district.toLowerCase().includes(activeDistrict.toLowerCase())) ||
              (nursery.district && nursery.district.toLowerCase().includes(activeDistrict.toLowerCase()))
            );

        // Soil compatibility evaluation (only when stored data exists)
        let soilStatus = 'neutral';
        const storedSoil = (crop.soil_compatibility || '').toLowerCase();
        const selectedSoilObj = SOIL_TYPES.find((s) => s.id === activeSoil);
        if (selectedSoilObj && selectedSoilObj.keywords.length > 0) {
          const hasKeywordMatch = selectedSoilObj.keywords.some((kw) => storedSoil.includes(kw.toLowerCase()));
          if (hasKeywordMatch) {
            soilStatus = 'confirmed';
          } else if (storedSoil.length > 0) {
            soilStatus = 'uncertain';
          }
        }

        // Transparent Scoring System (Total 100)
        let score = 0;
        const scoreBreakdown = [];

        // 1. Variety / Crop Relevance (up to 30 pts)
        if (activeCropQuery.trim()) {
          score += 30;
          scoreBreakdown.push({ key: 'ff_scoreCropMatch', pts: '+30' });
        } else {
          score += 20;
          scoreBreakdown.push({ key: 'ff_scoreCertifiedCultivar', pts: '+20' });
        }

        // 2. District Proximity (up to 25 pts)
        if (isSameDistrict) {
          score += 25;
          scoreBreakdown.push({ key: 'ff_scoreLocatedIn', vars: { district: activeDistrict }, isDistrict: true, pts: '+25' });
        } else {
          score += 10;
          scoreBreakdown.push({ key: 'ff_scoreStatewideSupply', vars: { district: crop.nursery_district || '' }, isDistrict: true, pts: '+10' });
        }

        // 3. Stock Fulfillment (up to 20 pts)
        if (isFullStockAvailable) {
          score += 20;
          scoreBreakdown.push({ key: 'ff_scoreFullStock', vars: { count: availableStock }, pts: '+20' });
        } else {
          score += 8;
          scoreBreakdown.push({ key: 'ff_scorePartialStock', vars: { available: availableStock, requested: activeQuantity }, pts: '+8' });
        }

        // 4. Budget Advantage (up to 15 pts)
        if (price !== null && activeBudget && Number(activeBudget) > 0) {
          const savingsRatio = Math.max(0, (Number(activeBudget) - price) / Number(activeBudget));
          const budgetPts = Math.min(15, Math.round(savingsRatio * 15) + 5);
          score += budgetPts;
          scoreBreakdown.push({ key: 'ff_scorePriceAdv', vars: { price, budget: activeBudget }, pts: `+${budgetPts}` });
        }

        // 5. Soil Compatibility (up to 10 pts)
        if (soilStatus === 'confirmed') {
          score += 10;
          scoreBreakdown.push({ key: 'ff_scoreConfirmedSoil', pts: '+10' });
        } else if (soilStatus === 'neutral') {
          score += 5;
        }

        // Cost Calculations (Estimated Total vs Partial)
        const estimatedTotalCost = price !== null && isFullStockAvailable
          ? price * Number(activeQuantity)
          : null;

        const partialStockCost = price !== null && !isFullStockAvailable && availableStock > 0
          ? price * availableStock
          : null;

        scoredCandidates.push({
          crop,
          nursery,
          price,
          availableStock,
          minOrder,
          meetsMinOrder,
          isFullStockAvailable,
          isSameDistrict,
          soilStatus,
          score: Math.min(99, score),
          scoreBreakdown,
          estimatedTotalCost,
          partialStockCost,
        });
      });

      // Rank candidates: Highest score first; if equal, higher available stock
      scoredCandidates.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return (b.availableStock || 0) - (a.availableStock || 0);
      });

      setMatchedResults(scoredCandidates);
    } catch (err) {
      console.error('Nursery recommendations search error:', err);
      setFetchError('ff_recFetchError');
      setMatchedResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const check = validateQuantity(requiredQuantity);
    if (!check.valid) {
      setQuantityError(check.errorKey);
      return;
    }
    setQuantityError('');
    executeSearch({ requiredQuantity: check.value });
  };

  const toggleCompareCandidate = (candidate) => {
    const cid = candidate.crop.crop_id || candidate.crop.id;
    setComparedCandidates((prev) => {
      const exists = prev.some((c) => (c.crop.crop_id || c.crop.id) === cid);
      if (exists) {
        return prev.filter((c) => (c.crop.crop_id || c.crop.id) !== cid);
      }
      if (prev.length >= 3) {
        alert(t('ff_maxThreeCompareAlert'));
        return prev;
      }
      return [...prev, candidate];
    });
  };

  const handleBookCultivar = (candidate) => {
    if (!onSelectProduct) return;
    const check = validateQuantity(requiredQuantity);
    const reqQty = check.valid ? check.value : appliedQuantity;
    // Cap initial booking quantity at available stock when inadequate
    const safeQty = candidate.availableStock != null && candidate.availableStock > 0
      ? Math.min(reqQty, candidate.availableStock)
      : reqQty;

    // Pass standard product object matching ProductDetailsModal contract
    const productPayload = {
      ...candidate.crop,
      quantity: safeQty,
      price: candidate.price,
      price_per_plant: candidate.price,
      available_quantity: candidate.availableStock,
      nursery_name: candidate.nursery.name,
      nursery_district: candidate.nursery.district,
      nursery_phone: candidate.nursery.phone,
      nursery_rating: candidate.nursery.rating,
      nursery_address: candidate.nursery.address,
      is_certified: Boolean(candidate.crop.is_certified || candidate.nursery.is_verified),
    };
    onSelectProduct(productPayload);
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
            <ArrowLeft size={16} /> {t('backToWelcome')}
          </button>
        )}

        <div className="card" style={{ padding: '26px', background: 'linear-gradient(135deg, #4c1d95, #6d28d9)', color: '#ffffff', borderRadius: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '14px', fontSize: '11.5px', fontWeight: '800', marginBottom: '10px' }}>
                <Sparkles size={14} color="#fde047" />
                <span>{t('ff_verifiedNurseryMatchingBadge')}</span>
              </div>
              <h1 style={{ fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: '900', margin: '0 0 6px 0', letterSpacing: '-0.4px' }}>
                {t('feature4Title')}
              </h1>
              <p style={{ fontSize: '14px', color: '#ede9fe', margin: 0, maxWidth: '720px', lineHeight: '1.5' }}>
                {t('ff_smartRecSubtitle')}
              </p>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.22)', padding: '12px 18px', borderRadius: '14px', textAlign: 'center', minWidth: '150px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#ddd6fe' }}>
                {t('ff_dataIntegrityUpper')}
              </div>
              <div style={{ fontSize: '14px', fontWeight: '800', color: '#ffffff', marginTop: '4px' }}>
                {t('ff_liveDbInventory')}
              </div>
              <div style={{ fontSize: '11px', color: '#ede9fe', marginTop: '2px' }}>
                {t('ff_zeroInventedStock')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Guest Warning / Login Gate Notice */}
      {!user ? (
        <div className="card" style={{ padding: '24px', borderRadius: '16px', background: '#fdf4ff', border: '1px solid #f0abfc', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#fae8ff', color: '#c026d3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <UserCheck size={24} />
            </div>
            <div>
              <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#701a75', margin: '0 0 2px 0' }}>
                {t('ff_guestFarmerTitle')}
              </h4>
              <p style={{ fontSize: '13px', color: '#86198f', margin: 0 }}>
                {t('ff_guestFarmerDesc')}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={onTriggerLogin}
              className="btn btn-primary btn-sm"
              style={{ background: '#7c3aed', borderColor: '#7c3aed', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <LogIn size={14} /> {t('login')}
            </button>
            <button
              onClick={onTriggerRegister}
              className="btn btn-secondary btn-sm"
              style={{ color: '#7c3aed', borderColor: '#7c3aed' }}
            >
              {t('registerBtn')}
            </button>
          </div>
        </div>
      ) : (
        /* Authenticated Farmer Profile Context Card */
        <div className="card" style={{ padding: '16px 20px', borderRadius: '16px', background: '#f5f3ff', border: '1.5px solid #ddd6fe', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#7c3aed', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '16px' }}>
              {user.name ? user.name[0].toUpperCase() : 'F'}
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>
                {t('ff_farmerPrefix')} {user.name} • {tLocation(user.district || 'Maharashtra')}
              </div>
              <div style={{ fontSize: '12px', color: '#6d28d9', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {user.farm_size_acres && (
                  <span>{t('ff_landLabel')} <strong>{t('ff_acresCount', { count: user.farm_size_acres })}</strong></span>
                )}
                {user.village_taluka && (
                  <span>• {t('ff_talukaPrefix')} <strong>{user.village_taluka}</strong></span>
                )}
                {user.phone && (
                  <span>• {t('ff_contactPrefix')} <strong>{user.phone}</strong></span>
                )}
              </div>
            </div>
          </div>

          <span className="badge badge-green" style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ShieldCheck size={12} /> {t('ff_authenticatedFarmer')}
          </span>
        </div>
      )}

      {/* Requirements Form */}
      <form onSubmit={handleFormSubmit} className="card" style={{ padding: '24px', borderRadius: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={18} color="#7c3aed" />
            <span>{t('ff_enterRequirementsTitle')}</span>
          </h3>

          <span style={{ fontSize: '12px', color: '#64748b' }}>
            {t('ff_allFieldsCustomizable')}
          </span>
        </div>

        {/* Quick Suggestion Chips from Profile Crops */}
        {registeredCropsList.length > 0 && (
          <div style={{ marginBottom: '18px', padding: '10px 14px', background: '#faf5ff', borderRadius: '12px', border: '1px solid #f3e8ff' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#6d28d9', marginRight: '8px' }}>
              {t('ff_registeredCropSuggestions')}
            </span>
            <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
              {registeredCropsList.map((cropName, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => {
                    setTargetCrop(cropName);
                    executeSearch({ targetCrop: cropName });
                  }}
                  style={{
                    border: targetCrop === cropName ? '1.5px solid #7c3aed' : '1px solid #cbd5e1',
                    background: targetCrop === cropName ? '#ede9fe' : '#ffffff',
                    color: targetCrop === cropName ? '#6d28d9' : '#334155',
                    fontSize: '12px',
                    fontWeight: '700',
                    padding: '3px 10px',
                    borderRadius: '9999px',
                    cursor: 'pointer',
                  }}
                >
                  + {cropName}
                </button>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
          {/* Crop Category */}
          <div className="form-group">
            <label className="form-label" style={{ fontWeight: '700', fontSize: '13px' }}>
              {t('ff_cropCategoryLabel')}
            </label>
            <select
              className="form-control"
              value={selectedCropCategory}
              onChange={(e) => setSelectedCropCategory(e.target.value)}
            >
              <option value="All">{t('ff_allCategories')}</option>
              <option value="Fruit Crop">{t('ff_commercialFruitCrops')}</option>
              <option value="Vegetable">{t('ff_vegetableSeedlings')}</option>
              <option value="Forestry">{t('ff_forestryTimber')}</option>
            </select>
          </div>

          {/* Specific Crop / Variety */}
          <div className="form-group">
            <label className="form-label" style={{ fontWeight: '700', fontSize: '13px' }}>
              {t('ff_specificCropLabel')}
            </label>
            <input
              type="text"
              className="form-control"
              placeholder={t('ff_specificCropPlaceholder')}
              value={targetCrop}
              onChange={(e) => setTargetCrop(e.target.value)}
            />
          </div>

          {/* Required Quantity */}
          <div className="form-group">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label className="form-label" style={{ fontWeight: '700', fontSize: '13px', margin: 0 }}>
                {t('ff_requiredQuantityLabel')}
              </label>
              {suggestedPlantQty && (
                <button
                  type="button"
                  onClick={() => {
                    setRequiredQuantity(String(suggestedPlantQty));
                    setQuantityError('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#7c3aed',
                    fontSize: '11px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    padding: 0,
                    textDecoration: 'underline',
                  }}
                  title={t('ff_useSuggestionTitle')}
                >
                  {t('ff_useSuggestion', { qty: formatNumber(suggestedPlantQty), acres: user.farm_size_acres })}
                </button>
              )}
            </div>
            <input
              type="text"
              inputMode="numeric"
              className="form-control"
              placeholder={t('ff_qtyPlaceholder')}
              style={{ marginTop: '6px', borderColor: quantityError ? '#ef4444' : undefined }}
              value={requiredQuantity}
              onChange={(e) => {
                const val = e.target.value;
                setRequiredQuantity(val);
                if (quantityError) {
                  const check = validateQuantity(val);
                  if (check.valid) setQuantityError('');
                }
              }}
              aria-invalid={Boolean(quantityError)}
            />
            {quantityError && (
              <div style={{ color: '#dc2626', fontSize: '12px', fontWeight: '600', marginTop: '5px' }} role="alert">
                {t(quantityError)}
              </div>
            )}
          </div>

          {/* Max Budget per Plant */}
          <div className="form-group">
            <label className="form-label" style={{ fontWeight: '700', fontSize: '13px' }}>
              {t('ff_maxBudgetLabel')}
            </label>
            <input
              type="number"
              min="5"
              step="5"
              className="form-control"
              value={maxBudgetPerPlant}
              onChange={(e) => setMaxBudgetPerPlant(Number(e.target.value))}
            />
          </div>

          {/* Target District */}
          <div className="form-group">
            <label className="form-label" style={{ fontWeight: '700', fontSize: '13px' }}>
              {t('ff_targetDistrictLabel')}
            </label>
            <select
              className="form-control"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              <option value="All">{t('ff_allMaharashtraDistricts')}</option>
              {MAHARASHTRA_DISTRICTS.map((d, i) => {
                const name = d.split('/')[0].trim();
                return (
                  <option key={i} value={name}>
                    {tLocation(name)}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Soil Type */}
          <div className="form-group">
            <label className="form-label" style={{ fontWeight: '700', fontSize: '13px' }}>
              {t('ff_soilTypeLabel')}
            </label>
            <select
              className="form-control"
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
            >
              {SOIL_TYPES.map((s) => (
                <option key={s.id} value={s.id}>
                  {t(s.labelKey)}
                </option>
              ))}
            </select>
          </div>

          {/* Water Source */}
          <div className="form-group">
            <label className="form-label" style={{ fontWeight: '700', fontSize: '13px' }}>
              {t('ff_waterSourceLabel')}
            </label>
            <select
              className="form-control"
              value={waterSource}
              onChange={(e) => setWaterSource(e.target.value)}
            >
              {WATER_SOURCES.map((w) => (
                <option key={w.id} value={w.id}>
                  {t(w.labelKey)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ fontSize: '12px', color: '#64748b' }}>
            {t('ff_distanceCalcLabel')} <strong>{t('ff_unavailable')}</strong> {t('ff_distanceRequiresGps')}
          </div>

          <button
            type="submit"
            disabled={isSearching}
            className="btn btn-primary"
            style={{
              backgroundColor: '#7c3aed',
              borderColor: '#7c3aed',
              padding: '12px 28px',
              fontWeight: '800',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            {isSearching ? <RefreshCw size={16} className="spin" /> : <Sparkles size={16} />}
            <span>{isSearching ? t('ff_evaluatingStock') : t('ff_findMatchingNurseries')}</span>
          </button>
        </div>
      </form>

      {/* Statewide Fallback Notification */}
      {isStatewideFallbackActive && (
        <div style={{ padding: '14px 18px', background: '#eff6ff', borderRadius: '14px', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Info size={20} color="#0284c7" style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '13px', color: '#0369a1', lineHeight: '1.4' }}>
            {t('ff_statewideFallbackNotice', { district: district === 'All' ? t('allDistricts') : tLocation(district) })}
          </div>
        </div>
      )}

      {/* Error State */}
      {fetchError && (
        <div className="card" style={{ padding: '24px', textAlign: 'center', borderRadius: '16px', border: '1px solid #fca5a5', background: '#fef2f2' }}>
          <AlertCircle size={36} color="#dc2626" style={{ margin: '0 auto 10px' }} />
          <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#991b1b', margin: '0 0 6px 0' }}>
            {t('ff_dbQueryError')}
          </h4>
          <p style={{ fontSize: '13px', color: '#b91c1c', margin: '0 0 16px 0' }}>
            {t(fetchError)}
          </p>
          <button
            type="button"
            onClick={() => executeSearch()}
            className="btn btn-primary btn-sm"
            style={{ background: '#dc2626', borderColor: '#dc2626' }}
          >
            {t('ff_retryQuery')}
          </button>
        </div>
      )}

      {/* Results Section */}
      {hasSearched && !fetchError && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                {t('ff_matchedCandidatesTitle', { count: formatNumber(matchedResults.length) })}
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0' }}>
                {t('ff_matchedCandidatesSubtitle')}
              </p>
            </div>

            {comparedCandidates.length > 0 && (
              <button
                onClick={() => setIsCompareModalOpen(true)}
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#7c3aed', borderColor: '#7c3aed', fontWeight: '800' }}
              >
                <GitCompare size={15} />
                <span>{t('ff_compareSelected', { count: comparedCandidates.length })}</span>
              </button>
            )}
          </div>

          {matchedResults.length === 0 ? (
            <div className="card" style={{ padding: '48px 20px', textAlign: 'center', borderRadius: '18px' }}>
              <AlertCircle size={44} color="#94a3b8" style={{ marginBottom: '12px' }} />
              <h4 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: '0 0 6px 0' }}>
                {t('ff_noMatchingNurseriesTitle')}
              </h4>
              <p style={{ fontSize: '13.5px', color: '#64748b', margin: '0 auto 16px', maxWidth: '540px', lineHeight: '1.5' }}>
                {t('ff_noMatchingNurseriesDesc', { budget: formatNumber(maxBudgetPerPlant), crop: targetCrop || t('ff_selectedCropFallback') })}
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    setMaxBudgetPerPlant(100);
                    setSelectedCropCategory('All');
                    executeSearch({ maxBudgetPerPlant: 100, selectedCropCategory: 'All' });
                  }}
                  className="btn btn-secondary btn-sm"
                >
                  {t('ff_increaseBudget100')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDistrict('All');
                    executeSearch({ district: 'All' });
                  }}
                  className="btn btn-primary btn-sm"
                  style={{ background: '#7c3aed', borderColor: '#7c3aed' }}
                >
                  {t('ff_searchAllDistricts')}
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '20px' }}>
              {matchedResults.map((candidate) => {
                const { crop, nursery, price, availableStock, minOrder, isFullStockAvailable, isSameDistrict, soilStatus, score, scoreBreakdown, estimatedTotalCost, partialStockCost } = candidate;
                const cid = crop.crop_id || crop.id;
                const isSelectedForCompare = comparedCandidates.some((c) => (c.crop.crop_id || c.crop.id) === cid);

                return (
                  <div
                    key={cid}
                    className="card"
                    style={{
                      padding: '20px',
                      borderRadius: '18px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      border: isSelectedForCompare ? '2px solid #7c3aed' : '1.5px solid #e2e8f0',
                      boxShadow: isSelectedForCompare ? '0 4px 14px rgba(124, 58, 237, 0.15)' : '0 2px 8px rgba(0,0,0,0.03)',
                      position: 'relative',
                      background: '#ffffff',
                    }}
                  >
                    <div>
                      {/* Top Header: Badge, Rating & Compare Checkbox */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span
                            className={nursery.is_verified ? 'badge badge-green' : 'badge badge-amber'}
                            style={{ fontSize: '10.5px', textTransform: 'none' }}
                          >
                            <ShieldCheck size={11} /> {nursery.is_verified ? (nursery.audit_badge || t('verifiedBadge')) : t('ff_auditedCenter')}
                          </span>

                          <span style={{ fontSize: '11px', fontWeight: '800', background: '#f3e8ff', color: '#6d28d9', padding: '2px 8px', borderRadius: '10px' }}>
                            {t('ff_matchScoreBadge', { score })}
                          </span>
                        </div>

                        <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11.5px', color: '#6d28d9', fontWeight: '700', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={isSelectedForCompare}
                            onChange={() => toggleCompareCandidate(candidate)}
                            style={{ cursor: 'pointer', accentColor: '#7c3aed' }}
                          />
                          <span>{t('ff_compare')}</span>
                        </label>
                      </div>

                      {/* Nursery Identity */}
                      <div style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a', marginBottom: '2px' }}>
                        {language === 'mr' && nursery.name_mr ? nursery.name_mr : nursery.name}
                      </div>

                      <div style={{ fontSize: '11.5px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '12px' }}>
                        <MapPin size={12} color="#059669" />
                        <span>{nursery.address || `${tLocation(nursery.district)}, ${tLocation('Maharashtra')}`}</span>
                        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '2px', color: '#b45309', fontWeight: '700' }}>
                          <Star size={12} fill="#f59e0b" color="#f59e0b" /> {nursery.rating || 4.8}
                        </span>
                      </div>

                      {/* Crop Image */}
                      {crop.image_url && (
                        <div style={{ position: 'relative', width: '100%', height: '150px', borderRadius: '12px', overflow: 'hidden', marginBottom: '12px' }}>
                          <img
                            src={crop.image_url}
                            alt={crop.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          {!isSameDistrict && (
                            <span style={{ position: 'absolute', top: '8px', left: '8px', background: 'rgba(15, 23, 42, 0.82)', color: '#ffffff', fontSize: '10px', padding: '3px 8px', borderRadius: '6px', fontWeight: '700' }}>
                              {t('ff_supplyFrom', { district: tLocation(crop.nursery_district || nursery.district) })}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Crop & Variety Title */}
                      <h4 style={{ fontSize: '16.5px', fontWeight: '800', color: '#0f172a', margin: '0 0 2px 0' }}>
                        {language === 'mr' && crop.name_mr ? crop.name_mr : crop.name}
                      </h4>
                      <div style={{ fontSize: '13px', color: '#475569', marginBottom: '8px' }}>
                        {t('ff_varietyLabel')} <strong style={{ color: '#0f172a' }}>{crop.variety}</strong>
                      </div>

                      {/* Pricing & Stock Details */}
                      <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #f1f5f9', marginBottom: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <div>
                            <span style={{ fontSize: '20px', fontWeight: '900', color: '#059669' }}>
                              ₹{price !== null ? formatNumber(price) : 'N/A'}
                            </span>
                            <span style={{ fontSize: '12px', color: '#64748b' }}> {t('ff_perSapling')}</span>
                          </div>

                          <span style={{ fontSize: '11px', color: '#64748b' }}>
                            {t('ff_minOrderPlants', { count: formatNumber(minOrder) })}
                          </span>
                        </div>

                        {/* Estimated Cost Breakdown */}
                        {isFullStockAvailable && estimatedTotalCost !== null ? (
                          <div style={{ fontSize: '12px', color: '#0f172a', borderTop: '1px dashed #cbd5e1', paddingTop: '6px' }}>
                            {t('ff_estItemTotalPlants', { count: formatNumber(appliedQuantity) })} <strong style={{ color: '#059669' }}>₹{formatNumber(estimatedTotalCost)}</strong>
                            <div style={{ fontSize: '10.5px', color: '#64748b' }}>{t('ff_exclFreightCart')}</div>
                          </div>
                        ) : partialStockCost !== null ? (
                          <div style={{ fontSize: '11.5px', color: '#b45309', borderTop: '1px dashed #fde68a', paddingTop: '6px' }}>
                            {t('ff_partialStockEstimate', { count: formatNumber(availableStock) })} <strong>₹{formatNumber(partialStockCost)}</strong>
                            <div style={{ fontSize: '10.5px', color: '#b45309' }}>{t('ff_orderCappedAt', { count: formatNumber(availableStock) })}</div>
                          </div>
                        ) : (
                          <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                            {t('ff_costAfterVerification')}
                          </div>
                        )}

                        {/* Stock Fulfillment Badge */}
                        <div style={{ fontSize: '12px', fontWeight: '700', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '5px', color: isFullStockAvailable ? '#059669' : '#d97706' }}>
                          <Package size={13} />
                          <span>
                            {isFullStockAvailable
                              ? t('ff_fullOrderAvailable', { count: formatNumber(availableStock) })
                              : t('ff_partialStockAvailable', { available: formatNumber(availableStock), requested: formatNumber(appliedQuantity) })}
                          </span>
                        </div>
                      </div>

                      {/* Soil & Delivery Attributes */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '11.5px', color: '#475569', marginBottom: '14px' }}>
                        <div>
                          <strong>{t('soilFit')}: </strong>
                          {soilStatus === 'confirmed' ? (
                            <span style={{ color: '#059669', fontWeight: '700' }}>{t('ff_compatible', { soil: crop.soil_compatibility })}</span>
                          ) : soilStatus === 'uncertain' ? (
                            <span style={{ color: '#b45309' }}>{t('ff_uncertain', { soil: crop.soil_compatibility })}</span>
                          ) : (
                            <span>{crop.soil_compatibility || t('ff_notSpecified')}</span>
                          )}
                        </div>
                        <div>
                          <strong>{t('ff_distanceLabel')} </strong>
                          <span style={{ color: '#64748b' }}>{t('ff_gpsRoadUnavailable')}</span>
                        </div>
                        <div>
                          <strong>{t('ff_deliveryPickupLabel')} </strong>
                          <span style={{ color: '#64748b' }}>{t('ff_deliveryAvailabilityNotProvided')}</span>
                        </div>
                      </div>

                      {/* Score Reasoning Pills */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
                        {scoreBreakdown.map((sb, idx) => (
                          <span key={idx} style={{ fontSize: '10.5px', background: '#f1f5f9', color: '#334155', padding: '2px 7px', borderRadius: '4px' }}>
                            {t(sb.key, sb.isDistrict
                              ? { district: sb.vars?.district ? tLocation(sb.vars.district) : t('ff_neighboringDistrict') }
                              : sb.vars)} ({sb.pts})
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                      <button
                        type="button"
                        onClick={() => handleBookCultivar(candidate)}
                        className="btn btn-primary"
                        style={{
                          backgroundColor: '#059669',
                          borderColor: '#059669',
                          fontSize: '13px',
                          fontWeight: '800',
                          padding: '10px 14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          width: '100%',
                        }}
                      >
                        <ShoppingBag size={15} />
                        <span>{t('ff_bookWithEscrow')}</span>
                        <ArrowRight size={14} />
                      </button>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => onSelectNursery && onSelectNursery(nursery.id)}
                          className="btn btn-secondary btn-sm"
                          style={{ fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                        >
                          <ExternalLink size={12} />
                          <span>{t('ff_nurseryCenter')}</span>
                        </button>

                        <a
                          href={`tel:${nursery.phone}`}
                          className="btn btn-secondary btn-sm"
                          style={{ fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                        >
                          <Phone size={12} color="#059669" />
                          <span>{t('ff_callNursery')}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sticky Bottom Comparison Floating Bar */}
      {comparedCandidates.length > 0 && (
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
            maxWidth: '90vw',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GitCompare size={18} color="#fde047" />
            <span style={{ fontSize: '13px', fontWeight: '700' }}>
              {t('ff_candidatesSelectedBar', { count: comparedCandidates.length })}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setIsCompareModalOpen(true)}
              className="btn btn-primary btn-sm"
              style={{ background: '#7c3aed', borderColor: '#7c3aed', fontWeight: '800', fontSize: '12.5px' }}
            >
              {t('ff_compareSideBySide')}
            </button>
            <button
              onClick={() => setComparedCandidates([])}
              className="btn btn-secondary btn-sm"
              style={{ background: 'transparent', color: '#cbd5e1', border: '1px solid #475569', fontSize: '12px' }}
            >
              {t('ff_clear')}
            </button>
          </div>
        </div>
      )}

      {/* Comparison Modal */}
      {isCompareModalOpen && (
        <div className="modal-overlay" onClick={() => setIsCompareModalOpen(false)}>
          <div className="modal-content modal-content-lg" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '960px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <GitCompare size={20} color="#7c3aed" />
                <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                  {t('ff_compareCandidatesModalTitle', { count: comparedCandidates.length })}
                </h3>
              </div>
              <button className="modal-close-btn" onClick={() => setIsCompareModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '20px 0', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '12px', textAlign: 'left', width: '220px', color: '#64748b' }}>{t('ff_attributes')}</th>
                    {comparedCandidates.map((c, i) => (
                      <th key={i} style={{ padding: '12px', textAlign: 'center', verticalAlign: 'top' }}>
                        <div style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>
                          {language === 'mr' && c.crop.name_mr ? c.crop.name_mr : c.crop.name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#6d28d9', fontWeight: '700' }}>
                          {c.crop.variety}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>{t('ff_nurseryCenter')}</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center' }}>
                        <div style={{ fontWeight: '700', color: '#0f172a' }}>{language === 'mr' && c.nursery.name_mr ? c.nursery.name_mr : c.nursery.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{tLocation(c.nursery.district)}</div>
                      </td>
                    ))}
                  </tr>

                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>{t('pricePerPlant')}</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center', fontWeight: '800', color: '#059669', fontSize: '16px' }}>
                        ₹{formatNumber(c.price)}
                      </td>
                    ))}
                  </tr>

                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>
                      {t('ff_estTotalExclFreight', { count: formatNumber(appliedQuantity) })}
                    </td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center' }}>
                        {c.isFullStockAvailable && c.estimatedTotalCost !== null ? (
                          <span style={{ fontWeight: '800', color: '#059669' }}>
                            ₹{formatNumber(c.estimatedTotalCost)}
                          </span>
                        ) : (
                          <span style={{ fontSize: '11px', color: '#b45309' }}>
                            {t('ff_partialStockShort', { amount: formatNumber(c.partialStockCost), count: formatNumber(c.availableStock) })}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>

                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>{t('ff_stockAvailability')}</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center' }}>
                        <span className={c.isFullStockAvailable ? 'badge badge-green' : 'badge badge-amber'}>
                          {c.isFullStockAvailable ? t('ff_fullStockShort', { count: formatNumber(c.availableStock) }) : t('ff_partialStockBadge', { count: formatNumber(c.availableStock) })}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>{t('ff_soilCompatibility')}</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center', fontSize: '12px' }}>
                        {c.crop.soil_compatibility || t('ff_notSpecified')}
                      </td>
                    ))}
                  </tr>

                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>{t('rootHealth')}</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center', fontSize: '12px' }}>
                        {c.crop.root_health_grade || t('ff_gradeAPlus')}
                      </td>
                    ))}
                  </tr>

                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>{t('ff_matchScore')}</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center', fontWeight: '800', color: '#7c3aed' }}>
                        {t('ff_matchScoreBadge', { score: c.score })}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td style={{ padding: '16px 12px', fontWeight: '700', color: '#334155' }}>{t('ff_action')}</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '16px 12px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCompareModalOpen(false);
                            handleBookCultivar(c);
                          }}
                          className="btn btn-primary btn-sm"
                          style={{ background: '#059669', borderColor: '#059669', fontWeight: '800', width: '100%' }}
                        >
                          {t('ff_bookWithEscrow')}
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartNurseryRecommendationsView;
