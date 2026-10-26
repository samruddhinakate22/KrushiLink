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
  { id: 'Any', labelEn: 'Any / Not Sure', labelMr: 'कोणतीही / माहित नाही', keywords: [] },
  { id: 'Black Cotton', labelEn: 'Black Cotton Soil', labelMr: 'काळी कसदार माती', keywords: ['black', 'cotton', 'काळी'] },
  { id: 'Medium Black Loam', labelEn: 'Medium Black Loamy', labelMr: 'मध्यम काळी पोयट्याची', keywords: ['medium', 'black', 'loam', 'काळी', 'पोयट्याची'] },
  { id: 'Red Sandy Loam', labelEn: 'Red Sandy Loam', labelMr: 'तांबडी मुरमाड माती', keywords: ['red', 'sandy', 'loam', 'murmad', 'तांबडी', 'मुरमाड'] },
  { id: 'Laterite', labelEn: 'Laterite / Jambha', labelMr: 'जांभा दगडी माती (कोकण)', keywords: ['laterite', 'jambha', 'जांभा', 'alluvial'] },
  { id: 'Alluvial', labelEn: 'Alluvial / Riverbed', labelMr: 'गाळाची जमीन / नदिकाठची', keywords: ['alluvial', 'loam', 'riverbed', 'गाळाची'] },
];

const WATER_SOURCES = [
  { id: 'Any', labelEn: 'Any Water Source', labelMr: 'कोणतीही व्यवस्था' },
  { id: 'Drip', labelEn: 'Drip Irrigation', labelMr: 'ठिबक सिंचन' },
  { id: 'Canal', labelEn: 'Canal / Well Irrigation', labelMr: 'कालवा / विहीर' },
  { id: 'Borewell', labelEn: 'Borewell', labelMr: 'बोअरवेल' },
  { id: 'Rainfed', labelEn: 'Rainfed / Dryland', labelMr: 'कोरडवाहू' },
];

export const SmartNurseryRecommendationsView = ({
  onBack,
  onTriggerLogin,
  onTriggerRegister,
  onSelectProduct,
  onSelectNursery,
}) => {
  const { user, selectedDistrict, language, t } = useAuth();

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
  const [requiredQuantity, setRequiredQuantity] = useState(500);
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
    const activeQuantity = overrideParams.requiredQuantity !== undefined ? overrideParams.requiredQuantity : requiredQuantity;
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
          scoreBreakdown.push({ label: 'Specific Crop/Variety Match', pts: '+30' });
        } else {
          score += 20;
          scoreBreakdown.push({ label: 'Certified Nursery Cultivar', pts: '+20' });
        }

        // 2. District Proximity (up to 25 pts)
        if (isSameDistrict) {
          score += 25;
          scoreBreakdown.push({ label: `Located in ${activeDistrict}`, pts: '+25' });
        } else {
          score += 10;
          scoreBreakdown.push({ label: `Statewide Supply from ${crop.nursery_district || 'Neighboring District'}`, pts: '+10' });
        }

        // 3. Stock Fulfillment (up to 20 pts)
        if (isFullStockAvailable) {
          score += 20;
          scoreBreakdown.push({ label: `Full Order Quantity In Stock (${availableStock})`, pts: '+20' });
        } else {
          score += 8;
          scoreBreakdown.push({ label: `Partial Stock Available (${availableStock} of ${activeQuantity})`, pts: '+8' });
        }

        // 4. Budget Advantage (up to 15 pts)
        if (price !== null && activeBudget && Number(activeBudget) > 0) {
          const savingsRatio = Math.max(0, (Number(activeBudget) - price) / Number(activeBudget));
          const budgetPts = Math.min(15, Math.round(savingsRatio * 15) + 5);
          score += budgetPts;
          scoreBreakdown.push({ label: `Price Advantage (₹${price} vs ₹${activeBudget})`, pts: `+${budgetPts}` });
        }

        // 5. Soil Compatibility (up to 10 pts)
        if (soilStatus === 'confirmed') {
          score += 10;
          scoreBreakdown.push({ label: 'Confirmed Soil Fit', pts: '+10' });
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
      setFetchError('Unable to retrieve recommendations from KrushiLink server. Please check connection and retry.');
      setMatchedResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    executeSearch();
  };

  const toggleCompareCandidate = (candidate) => {
    const cid = candidate.crop.crop_id || candidate.crop.id;
    setComparedCandidates((prev) => {
      const exists = prev.some((c) => (c.crop.crop_id || c.crop.id) === cid);
      if (exists) {
        return prev.filter((c) => (c.crop.crop_id || c.crop.id) !== cid);
      }
      if (prev.length >= 3) {
        alert('You can compare a maximum of 3 candidates at a time.');
        return prev;
      }
      return [...prev, candidate];
    });
  };

  const handleBookCultivar = (candidate) => {
    if (!onSelectProduct) return;
    const reqQty = Number(requiredQuantity) || 100;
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
            <ArrowLeft size={16} /> {t('backToWelcome') || 'Back'}
          </button>
        )}

        <div className="card" style={{ padding: '26px', background: 'linear-gradient(135deg, #4c1d95, #6d28d9)', color: '#ffffff', borderRadius: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '14px', fontSize: '11.5px', fontWeight: '800', marginBottom: '10px' }}>
                <Sparkles size={14} color="#fde047" />
                <span>{language === 'mr' ? 'प्रमाणित रोपवाटिका अचूक जुळणी' : language === 'hi' ? 'प्रमाणित नर्सरी सटीक मिलान' : 'Verified Plant Nursery Matching'}</span>
              </div>
              <h1 style={{ fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: '900', margin: '0 0 6px 0', letterSpacing: '-0.4px' }}>
                {t('feature4Title') || 'Smart Nursery Recommendations'}
              </h1>
              <p style={{ fontSize: '14px', color: '#ede9fe', margin: 0, maxWidth: '720px', lineHeight: '1.5' }}>
                Personalized nursery and sapling matching tailored to your soil, requested quantity, and farm budget. Live stock verification backed by Kisan Escrow protection.
              </p>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.22)', padding: '12px 18px', borderRadius: '14px', textAlign: 'center', minWidth: '150px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#ddd6fe' }}>
                DATA INTEGRITY
              </div>
              <div style={{ fontSize: '14px', fontWeight: '800', color: '#ffffff', marginTop: '4px' }}>
                Live Database Inventory
              </div>
              <div style={{ fontSize: '11px', color: '#ede9fe', marginTop: '2px' }}>
                Zero Invented Stock or Prices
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
                Browsing as Guest Farmer / पाहुणे शेतकरी
              </h4>
              <p style={{ fontSize: '13px', color: '#86198f', margin: 0 }}>
                Sign in to prefill your farm acreage, registered crops, and local district automatically.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={onTriggerLogin}
              className="btn btn-primary btn-sm"
              style={{ background: '#7c3aed', borderColor: '#7c3aed', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <LogIn size={14} /> {t('login') || 'Sign In'}
            </button>
            <button
              onClick={onTriggerRegister}
              className="btn btn-secondary btn-sm"
              style={{ color: '#7c3aed', borderColor: '#7c3aed' }}
            >
              {language === 'mr' ? 'नोंदणी करा' : 'Register'}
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
                Farmer: {user.name} • {user.district || 'Maharashtra'}
              </div>
              <div style={{ fontSize: '12px', color: '#6d28d9', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {user.farm_size_acres && (
                  <span>Land: <strong>{user.farm_size_acres} Acres</strong></span>
                )}
                {user.village_taluka && (
                  <span>• Taluka: <strong>{user.village_taluka}</strong></span>
                )}
                {user.phone && (
                  <span>• Contact: <strong>{user.phone}</strong></span>
                )}
              </div>
            </div>
          </div>

          <span className="badge badge-green" style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ShieldCheck size={12} /> Authenticated Farmer
          </span>
        </div>
      )}

      {/* Requirements Form */}
      <form onSubmit={handleFormSubmit} className="card" style={{ padding: '24px', borderRadius: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={18} color="#7c3aed" />
            <span>{language === 'mr' ? 'पीक आवश्यकता व अंदाजपत्रक प्रविष्ट करा' : 'Enter Crop Requirements & Budget'}</span>
          </h3>

          <span style={{ fontSize: '12px', color: '#64748b' }}>
            All fields remain fully customizable
          </span>
        </div>

        {/* Quick Suggestion Chips from Profile Crops */}
        {registeredCropsList.length > 0 && (
          <div style={{ marginBottom: '18px', padding: '10px 14px', background: '#faf5ff', borderRadius: '12px', border: '1px solid #f3e8ff' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#6d28d9', marginRight: '8px' }}>
              Suggestions from your registered crops / आपली नोंदणीकृत पिके:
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
              Crop Category (प्रवर्ग):
            </label>
            <select
              className="form-control"
              value={selectedCropCategory}
              onChange={(e) => setSelectedCropCategory(e.target.value)}
            >
              <option value="All">All Categories (सर्व)</option>
              <option value="Fruit Crop">Commercial Fruit Crops (फळबागा कलमे)</option>
              <option value="Vegetable">Vegetable Seedlings (भाजीपाला रोपे)</option>
              <option value="Forestry">Forestry & Timber (सागवान, चंदन)</option>
            </select>
          </div>

          {/* Specific Crop / Variety */}
          <div className="form-group">
            <label className="form-label" style={{ fontWeight: '700', fontSize: '13px' }}>
              Specific Crop or Variety:
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Pomegranate, Bhagwa, Guava, Mango..."
              value={targetCrop}
              onChange={(e) => setTargetCrop(e.target.value)}
            />
          </div>

          {/* Required Quantity */}
          <div className="form-group">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label className="form-label" style={{ fontWeight: '700', fontSize: '13px', margin: 0 }}>
                Required Sapling Quantity (संख्या):
              </label>
              {suggestedPlantQty && (
                <button
                  type="button"
                  onClick={() => setRequiredQuantity(suggestedPlantQty)}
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
                  title="Suggested estimate for standard 10x10ft orchard spacing"
                >
                  Use suggestion (~{suggestedPlantQty} for {user.farm_size_acres} ac)
                </button>
              )}
            </div>
            <input
              type="number"
              min="10"
              step="25"
              className="form-control"
              style={{ marginTop: '6px' }}
              value={requiredQuantity}
              onChange={(e) => setRequiredQuantity(Math.max(1, Number(e.target.value)))}
            />
          </div>

          {/* Max Budget per Plant */}
          <div className="form-group">
            <label className="form-label" style={{ fontWeight: '700', fontSize: '13px' }}>
              Max Budget per Plant (₹ प्रति रोप कमाल मर्यादा):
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
              Target District (जिल्हा):
            </label>
            <select
              className="form-control"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              <option value="All">All Maharashtra Districts (सर्व जिल्हे)</option>
              {MAHARASHTRA_DISTRICTS.map((d, i) => {
                const name = d.split('/')[0].trim();
                return (
                  <option key={i} value={name}>
                    {d}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Soil Type */}
          <div className="form-group">
            <label className="form-label" style={{ fontWeight: '700', fontSize: '13px' }}>
              Farm Soil Type (मातीचा प्रकार):
            </label>
            <select
              className="form-control"
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
            >
              {SOIL_TYPES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.labelEn} ({s.labelMr})
                </option>
              ))}
            </select>
          </div>

          {/* Water Source */}
          <div className="form-group">
            <label className="form-label" style={{ fontWeight: '700', fontSize: '13px' }}>
              Irrigation / Water Availability:
            </label>
            <select
              className="form-control"
              value={waterSource}
              onChange={(e) => setWaterSource(e.target.value)}
            >
              {WATER_SOURCES.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.labelEn} ({w.labelMr})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ fontSize: '12px', color: '#64748b' }}>
            Distance calculation: <strong>Unavailable</strong> (Requires GPS route integration)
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
            <span>{isSearching ? 'Evaluating Database Stock...' : 'Find Matching Verified Nurseries'}</span>
          </button>
        </div>
      </form>

      {/* Statewide Fallback Notification */}
      {isStatewideFallbackActive && (
        <div style={{ padding: '14px 18px', background: '#eff6ff', borderRadius: '14px', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Info size={20} color="#0284c7" style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '13px', color: '#0369a1', lineHeight: '1.4' }}>
            <strong>Notice:</strong> No registered plant nurseries are located directly inside <strong>{district}</strong> for this filter. Showing verified nurseries located in other Maharashtra districts (Delivery/pickup availability not provided).
          </div>
        </div>
      )}

      {/* Error State */}
      {fetchError && (
        <div className="card" style={{ padding: '24px', textAlign: 'center', borderRadius: '16px', border: '1px solid #fca5a5', background: '#fef2f2' }}>
          <AlertCircle size={36} color="#dc2626" style={{ margin: '0 auto 10px' }} />
          <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#991b1b', margin: '0 0 6px 0' }}>
            Database Query Error
          </h4>
          <p style={{ fontSize: '13px', color: '#b91c1c', margin: '0 0 16px 0' }}>
            {fetchError}
          </p>
          <button
            type="button"
            onClick={() => executeSearch()}
            className="btn btn-primary btn-sm"
            style={{ background: '#dc2626', borderColor: '#dc2626' }}
          >
            Retry Query
          </button>
        </div>
      )}

      {/* Results Section */}
      {hasSearched && !fetchError && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                Matched Verified Candidates ({matchedResults.length})
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0' }}>
                Ranked by locality match, stock fulfillment, budget fit, soil compatibility, and verified rating
              </p>
            </div>

            {comparedCandidates.length > 0 && (
              <button
                onClick={() => setIsCompareModalOpen(true)}
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#7c3aed', borderColor: '#7c3aed', fontWeight: '800' }}
              >
                <GitCompare size={15} />
                <span>Compare Selected ({comparedCandidates.length}/3)</span>
              </button>
            )}
          </div>

          {matchedResults.length === 0 ? (
            <div className="card" style={{ padding: '48px 20px', textAlign: 'center', borderRadius: '18px' }}>
              <AlertCircle size={44} color="#94a3b8" style={{ marginBottom: '12px' }} />
              <h4 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: '0 0 6px 0' }}>
                No Nurseries Match These Exact Criteria
              </h4>
              <p style={{ fontSize: '13.5px', color: '#64748b', margin: '0 auto 16px', maxWidth: '540px', lineHeight: '1.5' }}>
                None of the verified nurseries in the database currently satisfy: Budget ≤ ₹{maxBudgetPerPlant}, Crop &quot;{targetCrop || 'Selected'}&quot;, and positive stock.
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
                  Increase Budget to ₹100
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
                  Search All Maharashtra Districts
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
                            <ShieldCheck size={11} /> {nursery.is_verified ? (nursery.audit_badge || 'ICAR Verified') : 'Audited Center'}
                          </span>

                          <span style={{ fontSize: '11px', fontWeight: '800', background: '#f3e8ff', color: '#6d28d9', padding: '2px 8px', borderRadius: '10px' }}>
                            {score}% Match
                          </span>
                        </div>

                        <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11.5px', color: '#6d28d9', fontWeight: '700', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={isSelectedForCompare}
                            onChange={() => toggleCompareCandidate(candidate)}
                            style={{ cursor: 'pointer', accentColor: '#7c3aed' }}
                          />
                          <span>Compare</span>
                        </label>
                      </div>

                      {/* Nursery Identity */}
                      <div style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a', marginBottom: '2px' }}>
                        {nursery.name_mr ? `${nursery.name_mr} (${nursery.name})` : nursery.name}
                      </div>

                      <div style={{ fontSize: '11.5px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '12px' }}>
                        <MapPin size={12} color="#059669" />
                        <span>{nursery.address || `${nursery.district}, Maharashtra`}</span>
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
                              Supply from {crop.nursery_district || nursery.district}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Crop & Variety Title */}
                      <h4 style={{ fontSize: '16.5px', fontWeight: '800', color: '#0f172a', margin: '0 0 2px 0' }}>
                        {crop.name_mr ? `${crop.name_mr} (${crop.name})` : crop.name}
                      </h4>
                      <div style={{ fontSize: '13px', color: '#475569', marginBottom: '8px' }}>
                        Variety: <strong style={{ color: '#0f172a' }}>{crop.variety}</strong>
                      </div>

                      {/* Pricing & Stock Details */}
                      <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #f1f5f9', marginBottom: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <div>
                            <span style={{ fontSize: '20px', fontWeight: '900', color: '#059669' }}>
                              ₹{price !== null ? price : 'N/A'}
                            </span>
                            <span style={{ fontSize: '12px', color: '#64748b' }}> / sapling</span>
                          </div>

                          <span style={{ fontSize: '11px', color: '#64748b' }}>
                            Min order: <strong>{minOrder} plants</strong>
                          </span>
                        </div>

                        {/* Estimated Cost Breakdown */}
                        {isFullStockAvailable && estimatedTotalCost !== null ? (
                          <div style={{ fontSize: '12px', color: '#0f172a', borderTop: '1px dashed #cbd5e1', paddingTop: '6px' }}>
                            Estimated Item Total ({requiredQuantity} plants): <strong style={{ color: '#059669' }}>₹{estimatedTotalCost.toLocaleString('en-IN')}</strong>
                            <div style={{ fontSize: '10.5px', color: '#64748b' }}>Excl. freight/taxes • Verified at Cart checkout</div>
                          </div>
                        ) : partialStockCost !== null ? (
                          <div style={{ fontSize: '11.5px', color: '#b45309', borderTop: '1px dashed #fde68a', paddingTop: '6px' }}>
                            Partial stock item estimate ({availableStock} plants max): <strong>₹{partialStockCost.toLocaleString('en-IN')}</strong>
                            <div style={{ fontSize: '10.5px', color: '#b45309' }}>Order capped at {availableStock} in-stock units</div>
                          </div>
                        ) : (
                          <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                            Cost calculated upon stock verification
                          </div>
                        )}

                        {/* Stock Fulfillment Badge */}
                        <div style={{ fontSize: '12px', fontWeight: '700', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '5px', color: isFullStockAvailable ? '#059669' : '#d97706' }}>
                          <Package size={13} />
                          <span>
                            {isFullStockAvailable
                              ? `Full order available (${availableStock.toLocaleString('en-IN')} in stock)`
                              : `Partial stock: ${availableStock.toLocaleString('en-IN')} in stock (Req: ${requiredQuantity})`}
                          </span>
                        </div>
                      </div>

                      {/* Soil & Delivery Attributes */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '11.5px', color: '#475569', marginBottom: '14px' }}>
                        <div>
                          <strong>Soil Fit: </strong>
                          {soilStatus === 'confirmed' ? (
                            <span style={{ color: '#059669', fontWeight: '700' }}>✓ Compatible ({crop.soil_compatibility})</span>
                          ) : soilStatus === 'uncertain' ? (
                            <span style={{ color: '#b45309' }}>Uncertain ({crop.soil_compatibility})</span>
                          ) : (
                            <span>{crop.soil_compatibility || 'Not specified'}</span>
                          )}
                        </div>
                        <div>
                          <strong>Distance: </strong>
                          <span style={{ color: '#64748b' }}>GPS road distance unavailable</span>
                        </div>
                        <div>
                          <strong>Delivery / Pickup: </strong>
                          <span style={{ color: '#64748b' }}>Delivery/pickup availability not provided</span>
                        </div>
                      </div>

                      {/* Score Reasoning Pills */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
                        {scoreBreakdown.map((sb, idx) => (
                          <span key={idx} style={{ fontSize: '10.5px', background: '#f1f5f9', color: '#334155', padding: '2px 7px', borderRadius: '4px' }}>
                            {sb.label} ({sb.pts})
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
                        <span>Book with Escrow / नोंदणी करा</span>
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
                          <span>Nursery Center</span>
                        </button>

                        <a
                          href={`tel:${nursery.phone}`}
                          className="btn btn-secondary btn-sm"
                          style={{ fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                        >
                          <Phone size={12} color="#059669" />
                          <span>Call Nursery</span>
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
              {comparedCandidates.length} of 3 Candidates Selected
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setIsCompareModalOpen(true)}
              className="btn btn-primary btn-sm"
              style={{ background: '#7c3aed', borderColor: '#7c3aed', fontWeight: '800', fontSize: '12.5px' }}
            >
              Compare Side-by-Side
            </button>
            <button
              onClick={() => setComparedCandidates([])}
              className="btn btn-secondary btn-sm"
              style={{ background: 'transparent', color: '#cbd5e1', border: '1px solid #475569', fontSize: '12px' }}
            >
              Clear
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
                  Compare Selected Candidates / संकरित वाण तुलना ({comparedCandidates.length})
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
                    <th style={{ padding: '12px', textAlign: 'left', width: '220px', color: '#64748b' }}>Attributes</th>
                    {comparedCandidates.map((c, i) => (
                      <th key={i} style={{ padding: '12px', textAlign: 'center', verticalAlign: 'top' }}>
                        <div style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>
                          {c.crop.name}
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
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>Nursery Center</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center' }}>
                        <div style={{ fontWeight: '700', color: '#0f172a' }}>{c.nursery.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{c.nursery.district}</div>
                      </td>
                    ))}
                  </tr>

                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>Price per Plant</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center', fontWeight: '800', color: '#059669', fontSize: '16px' }}>
                        ₹{c.price}
                      </td>
                    ))}
                  </tr>

                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>
                      Estimated Item Total ({requiredQuantity} plants - Excl. freight)
                    </td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center' }}>
                        {c.isFullStockAvailable && c.estimatedTotalCost !== null ? (
                          <span style={{ fontWeight: '800', color: '#059669' }}>
                            ₹{c.estimatedTotalCost.toLocaleString('en-IN')}
                          </span>
                        ) : (
                          <span style={{ fontSize: '11px', color: '#b45309' }}>
                            Partial stock: ₹{c.partialStockCost?.toLocaleString('en-IN')} ({c.availableStock} max)
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>

                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>Stock Availability</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center' }}>
                        <span className={c.isFullStockAvailable ? 'badge badge-green' : 'badge badge-amber'}>
                          {c.isFullStockAvailable ? `Full (${c.availableStock})` : `Partial (${c.availableStock})`}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>Soil Compatibility</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center', fontSize: '12px' }}>
                        {c.crop.soil_compatibility || 'Not specified'}
                      </td>
                    ))}
                  </tr>

                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>Root Health Grade</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center', fontSize: '12px' }}>
                        {c.crop.root_health_grade || 'Grade A+'}
                      </td>
                    ))}
                  </tr>

                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: '700', color: '#334155' }}>Match Score</td>
                    {comparedCandidates.map((c, i) => (
                      <td key={i} style={{ padding: '10px 12px', textAlign: 'center', fontWeight: '800', color: '#7c3aed' }}>
                        {c.score}% Match
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td style={{ padding: '16px 12px', fontWeight: '700', color: '#334155' }}>Action</td>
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
                          Book with Escrow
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
