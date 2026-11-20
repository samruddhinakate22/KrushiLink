import React, { useState, useEffect } from 'react';
import {
  GitCompare, CheckCircle2, ShieldCheck, Search, Filter, AlertCircle,
  RefreshCw, Star, MapPin, Package, Check, X, Info, ShoppingBag, ArrowRight, ArrowLeft
} from 'lucide-react';
import { apiService, resolveProductImage, handleImageFallback } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

export const CompareVarietiesView = ({ onSelectForBooking, onSelectProduct, onBack }) => {
  const { t, language } = useAuth();

  // Step 1: Available Crops state
  const [cropsList, setCropsList] = useState([]);
  const [isLoadingCrops, setIsLoadingCrops] = useState(true);
  const [cropsError, setCropsError] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState('');

  // Step 2 & 3: Varieties state for selected crop
  const [varieties, setVarieties] = useState([]);
  const [isLoadingVarieties, setIsLoadingVarieties] = useState(false);
  const [varietiesError, setVarietiesError] = useState(null);
  const [selectedVarieties, setSelectedVarieties] = useState([]);

  // Step 4: Comparison view mode
  const [isComparing, setIsComparing] = useState(false);
  const [backendCompareData, setBackendCompareData] = useState(null);
  const [isBackendValidating, setIsBackendValidating] = useState(false);
  const [validationError, setValidationError] = useState(null);

  // Load dynamically available crops on component mount
  useEffect(() => {
    loadCropsList();
  }, []);

  const loadCropsList = async () => {
    setIsLoadingCrops(true);
    setCropsError(null);
    try {
      const data = await apiService.getAvailableCropsList();
      const list = Array.isArray(data) ? data : [];
      setCropsList(list);
    } catch (err) {
      console.error('Failed to load crops list:', err);
      setCropsError('Unable to load crops from KrushiLink database. Please verify connection.');
    } finally {
      setIsLoadingCrops(false);
    }
  };

  // Step 1 -> Step 2: Handle user crop selection
  const handleCropSelect = async (cropName) => {
    if (!cropName) {
      setSelectedCrop('');
      setVarieties([]);
      setSelectedVarieties([]);
      setIsComparing(false);
      setBackendCompareData(null);
      return;
    }

    setSelectedCrop(cropName);
    // Clear previously selected varieties when crop changes
    setSelectedVarieties([]);
    setIsComparing(false);
    setBackendCompareData(null);
    setValidationError(null);

    await loadVarietiesForCrop(cropName);
  };

  const loadVarietiesForCrop = async (cropName) => {
    setIsLoadingVarieties(true);
    setVarietiesError(null);
    try {
      const data = await apiService.getVarietiesForCrop(cropName);
      const varList = Array.isArray(data) ? data : [];
      setVarieties(varList);
    } catch (err) {
      console.error(`Failed to load varieties for ${cropName}:`, err);
      setVarietiesError(`Failed to load varieties for ${cropName}. Please retry.`);
    } finally {
      setIsLoadingVarieties(false);
    }
  };

  // Step 3: Toggle variety selection for comparison (strictly 2 to 4 varieties of SAME crop)
  const toggleVarietySelection = (variety) => {
    const vid = variety.id || variety.crop_id;
    setValidationError(null);

    setSelectedVarieties((prev) => {
      const exists = prev.some((v) => (v.id || v.crop_id) === vid);
      if (exists) {
        return prev.filter((v) => (v.id || v.crop_id) !== vid);
      }
      if (prev.length >= 4) {
        setValidationError(t('maxFourVarietiesNote') || 'You can compare up to 4 varieties.');
        return prev;
      }
      return [...prev, variety];
    });
  };

  const isVarietySelected = (variety) => {
    const vid = variety.id || variety.crop_id;
    return selectedVarieties.some((v) => (v.id || v.crop_id) === vid);
  };

  // Step 4: Trigger side-by-side comparison with backend validation
  const handleStartComparison = async () => {
    if (selectedVarieties.length < 2) {
      setValidationError(t('selectAtLeastTwoVarieties') || 'Select at least 2 varieties to compare.');
      return;
    }
    if (selectedVarieties.length > 4) {
      setValidationError(t('maxFourVarietiesNote') || 'You can compare up to 4 varieties.');
      return;
    }

    setIsBackendValidating(true);
    setValidationError(null);

    try {
      const ids = selectedVarieties.map((v) => v.id || v.crop_id);
      const res = await apiService.compareVarieties(ids, selectedCrop);
      setBackendCompareData(res.comparison_data || selectedVarieties);
      setIsComparing(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.warn('Backend compare validation error:', err);
      setValidationError(err.message || 'Validation failed. Ensure all selected varieties belong to the same crop.');
    } finally {
      setIsBackendValidating(false);
    }
  };

  // Remove a variety column from comparison table
  const handleRemoveVarietyFromTable = (varietyId) => {
    const updated = selectedVarieties.filter((v) => (v.id || v.crop_id) !== varietyId);
    setSelectedVarieties(updated);
    if (backendCompareData) {
      setBackendCompareData(backendCompareData.filter((v) => (v.id || v.crop_id) !== varietyId));
    }
    if (updated.length < 2) {
      setIsComparing(false);
      setValidationError(t('selectAtLeastTwoVarieties') || 'Select at least 2 varieties to compare.');
    }
  };

  // Reset entire flow to start new comparison
  const handleResetFlow = () => {
    setSelectedCrop('');
    setVarieties([]);
    setSelectedVarieties([]);
    setIsComparing(false);
    setBackendCompareData(null);
    setValidationError(null);
  };

  // Booking action
  const handleBookCrop = (variety) => {
    if (onSelectProduct) {
      onSelectProduct(variety);
    } else if (onSelectForBooking) {
      onSelectForBooking(variety);
    }
  };

  // Display items for table (backend validated or selected)
  const activeComparisonList = backendCompareData && backendCompareData.length > 0
    ? backendCompareData
    : selectedVarieties;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', maxWidth: '1220px', margin: '0 auto', width: '100%', boxSizing: 'border-box', padding: '0 12px 60px' }}>
      {/* Top Header */}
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
                {t('compareVarieties') || 'Compare Varieties'} (वाण तुलना)
              </h1>
              <p style={{ fontSize: '13.5px', color: '#dcfce7', margin: 0, maxWidth: '740px', lineHeight: '1.5' }}>
                {language === 'mr'
                  ? 'एकाच पिकाच्या विविध संकरित वाणांचे दर, पक्वता कालावधी, साठा व माती अनुकूलतेची थेट तुलना करा.'
                  : language === 'hi'
                  ? 'एक ही फसल की विभिन्न किस्मों के मूल्य, परिपक्वता अवधि, स्टॉक और मिट्टी अनुकूलता की सीधी तुलना करें।'
                  : 'Select a crop first, then compare verified varieties of that same crop side-by-side using official database records.'}
              </p>
            </div>

            {selectedCrop && (
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '12px 18px', borderRadius: '12px', textAlign: 'center', minWidth: '160px' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#86efac' }}>
                  SELECTED CROP
                </div>
                <div style={{ fontSize: '19px', fontWeight: '900', color: '#ffffff' }}>
                  {selectedCrop}
                </div>
                <div style={{ fontSize: '11px', color: '#bbf7d0' }}>
                  {varieties.length} Varieties Available
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* STEP 1: Select a Crop (Required First Step) */}
      <div className="card" style={{ padding: '20px', borderRadius: '16px', border: '1.5px solid #cbd5e1' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
          <div>
            <div style={{ fontSize: '12px', fontWeight: '800', color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              STEP 1: SELECT CROP (पायरी १: पीक निवडा)
            </div>
            <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: '2px 0 0 0' }}>
              {t('selectCropPrompt') || 'Select a Crop to Compare Varieties'}
            </h3>
          </div>

          {selectedCrop && (
            <button
              onClick={handleResetFlow}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '12px', fontWeight: '700' }}
            >
              {t('newComparison') || 'New Comparison (नवीन तुलना)'}
            </button>
          )}
        </div>

        {/* Dynamic Crop Selection Dropdown */}
        {isLoadingCrops ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '13px', padding: '10px 0' }}>
            <RefreshCw size={16} className="spin" color="#15803d" />
            <span>Loading crops from database...</span>
          </div>
        ) : cropsError ? (
          <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#b91c1c', fontSize: '13px' }}>
            {cropsError}
            <button onClick={loadCropsList} className="btn btn-sm btn-secondary" style={{ marginLeft: '12px' }}>
              Retry
            </button>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ flex: '1', minWidth: '260px' }}>
                <label htmlFor="crop-select" style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  {t('selectCropLabel') || 'Select Crop / पीक निवडा'} <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <select
                  id="crop-select"
                  className="form-control"
                  style={{
                    padding: '10px 14px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: '700',
                    border: '2px solid #15803d',
                    backgroundColor: '#ffffff'
                  }}
                  value={selectedCrop}
                  onChange={(e) => handleCropSelect(e.target.value)}
                >
                  <option value="">{t('selectCropPlaceholder') || '-- Select a Crop (e.g. Wheat, Onion, Tomato) --'}</option>
                  {cropsList.map((c) => (
                    <option key={c.crop_name} value={c.crop_name}>
                      {c.crop_name} ({c.name_mr || c.crop_name}) • {c.variety_count} {c.variety_count === 1 ? 'variety' : 'varieties'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Crop Pills for easy tapping on mobile/desktop */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#64748b' }}>Quick Select:</span>
              {cropsList.slice(0, 8).map((c) => (
                <button
                  key={c.crop_name}
                  type="button"
                  onClick={() => handleCropSelect(c.crop_name)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '16px',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    border: selectedCrop === c.crop_name ? '1.5px solid #15803d' : '1px solid #cbd5e1',
                    background: selectedCrop === c.crop_name ? '#15803d' : '#f8fafc',
                    color: selectedCrop === c.crop_name ? '#ffffff' : '#334155'
                  }}
                >
                  {c.crop_name} ({c.name_mr || c.crop_name})
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* If No Crop is selected yet, prompt user */}
      {!selectedCrop && (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center', borderRadius: '16px', color: '#64748b' }}>
          <GitCompare size={48} color="#94a3b8" style={{ margin: '0 auto 14px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: '0 0 6px 0' }}>
            {t('selectCropPrompt') || 'Select a Crop to Compare Varieties'}
          </h3>
          <p style={{ fontSize: '13.5px', maxWidth: '480px', margin: '0 auto' }}>
            {language === 'mr'
              ? 'कृपया प्रथम वरील ड्रॉपडाउनमधून पीक निवडा (उदा. गहू किंवा कांदा). त्यानंतर फक्त त्याच पिकाचे संकरित वाण निवडता येतील.'
              : language === 'hi'
              ? 'कृपया पहले ऊपर दिए गए ड्रॉपडाउन से फसल चुनें (उदा. गेहूं या प्याज)। उसके बाद केवल उसी फसल की किस्मों की तुलना की जा सकेगी।'
              : 'Choose a crop above to explore its certified varieties. Comparisons are restricted to varieties of the same crop to ensure accurate agronomic analysis.'}
          </p>
        </div>
      )}

      {/* STEP 2 & 3: Varieties Selection for Selected Crop */}
      {selectedCrop && !isComparing && (
        <div>
          {/* Validation Notice Bar */}
          <div style={{
            padding: '14px 18px',
            borderRadius: '12px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            background: selectedVarieties.length >= 2 ? '#ecfdf5' : '#fffbeb',
            border: selectedVarieties.length >= 2 ? '1.5px solid #86efac' : '1.5px solid #fde68a',
            color: selectedVarieties.length >= 2 ? '#065f46' : '#92400e'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {selectedVarieties.length >= 2 ? (
                <CheckCircle2 size={20} color="#16a34a" />
              ) : (
                <Info size={20} color="#d97706" />
              )}
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: '800' }}>
                  {selectedVarieties.length === 0
                    ? `${t('selectAtLeastTwoVarieties') || 'Select at least 2 varieties'} of ${selectedCrop}`
                    : selectedVarieties.length === 1
                    ? `${t('selectOneMoreVariety') || 'Select at least 1 more variety'} to compare with ${selectedVarieties[0].variety_name}`
                    : `Ready! ${selectedVarieties.length} varieties of ${selectedCrop} selected for comparison.`}
                </div>
                <div style={{ fontSize: '12px', opacity: 0.9 }}>
                  {t('sameCropRule') || 'All selected varieties belong to the same crop.'} • {t('maxFourVarietiesNote') || 'You can compare up to 4 varieties.'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                disabled={selectedVarieties.length < 2 || isBackendValidating}
                onClick={handleStartComparison}
                className="btn btn-primary"
                style={{
                  background: selectedVarieties.length >= 2 ? '#15803d' : '#94a3b8',
                  borderColor: selectedVarieties.length >= 2 ? '#15803d' : '#94a3b8',
                  fontWeight: '800',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: selectedVarieties.length >= 2 ? 'pointer' : 'not-allowed'
                }}
              >
                {isBackendValidating ? (
                  <>
                    <RefreshCw size={14} className="spin" />
                    <span>Validating...</span>
                  </>
                ) : (
                  <>
                    <GitCompare size={15} />
                    <span>{t('compareNow') || 'Compare Varieties'} ({selectedVarieties.length})</span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            </div>
          </div>

          {validationError && (
            <div style={{ padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', color: '#b91c1c', fontSize: '13px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={16} />
              <span>{validationError}</span>
            </div>
          )}

          {/* Loading Varieties */}
          {isLoadingVarieties && (
            <div className="card" style={{ padding: '50px 20px', textAlign: 'center', borderRadius: '16px' }}>
              <RefreshCw size={32} color="#15803d" className="spin" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>Loading {selectedCrop} varieties from database...</div>
            </div>
          )}

          {/* Error loading varieties */}
          {varietiesError && !isLoadingVarieties && (
            <div className="card" style={{ padding: '24px', textAlign: 'center', borderRadius: '16px', background: '#fef2f2', border: '1px solid #fecaca' }}>
              <AlertCircle size={32} color="#dc2626" style={{ margin: '0 auto 8px' }} />
              <h4 style={{ color: '#991b1b', margin: '0 0 6px 0' }}>{varietiesError}</h4>
              <button onClick={() => loadVarietiesForCrop(selectedCrop)} className="btn btn-primary btn-sm" style={{ background: '#dc2626', borderColor: '#dc2626' }}>
                Retry Loading
              </button>
            </div>
          )}

          {/* Empty varieties */}
          {!isLoadingVarieties && !varietiesError && varieties.length === 0 && (
            <div className="card" style={{ padding: '48px 20px', textAlign: 'center', borderRadius: '16px' }}>
              <AlertCircle size={36} color="#94a3b8" style={{ marginBottom: '10px' }} />
              <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: '0 0 4px 0' }}>
                {t('noVarietiesForCrop') || 'No varieties found for this crop'}
              </h4>
              <p style={{ fontSize: '13px', color: '#64748b', margin: '0 auto 14px' }}>
                No certified varieties are currently registered under &quot;{selectedCrop}&quot;. Try selecting another crop.
              </p>
              <button onClick={handleResetFlow} className="btn btn-secondary btn-sm">
                {t('changeCrop') || 'Change Crop'}
              </button>
            </div>
          )}

          {/* Varieties Cards Grid */}
          {!isLoadingVarieties && !varietiesError && varieties.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                  {t('chooseVarietiesToCompare') || 'Choose Varieties to Compare'} ({varieties.length} Available)
                </h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  Click card or checkbox to select
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '18px' }}>
                {varieties.map((item) => {
                  const isSelected = isVarietySelected(item);

                  return (
                    <div
                      key={item.id || item.crop_id}
                      onClick={() => toggleVarietySelection(item)}
                      className="card"
                      style={{
                        padding: '18px',
                        borderRadius: '16px',
                        cursor: 'pointer',
                        border: isSelected ? '2.5px solid #15803d' : '1.5px solid #e2e8f0',
                        boxShadow: isSelected ? '0 8px 22px rgba(21, 128, 61, 0.15)' : '0 2px 6px rgba(0,0,0,0.03)',
                        backgroundColor: isSelected ? '#f0fdf4' : '#ffffff',
                        transition: 'all 0.15s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div>
                        {/* Header: Checkbox & Certification Badge */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
                          <span className={item.is_certified ? 'badge badge-green' : 'badge badge-amber'} style={{ fontSize: '10.5px' }}>
                            <ShieldCheck size={12} /> {item.is_certified ? 'ICAR & NSC Certified' : 'Verified'}
                          </span>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => {
                                e.stopPropagation();
                                toggleVarietySelection(item);
                              }}
                              style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#15803d' }}
                            />
                            <span style={{ fontSize: '12px', fontWeight: '700', color: isSelected ? '#15803d' : '#64748b' }}>
                              {isSelected ? 'Selected' : 'Select'}
                            </span>
                          </div>
                        </div>

                        {/* Image */}
                        <div style={{ width: '100%', height: '130px', borderRadius: '10px', overflow: 'hidden', marginBottom: '10px' }}>
                          <img
                            src={resolveProductImage(item)}
                            alt={item.variety_name}
                            onError={(e) => handleImageFallback(e, item.category)}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>

                        {/* Variety Title */}
                        <div style={{ fontSize: '11.5px', color: '#15803d', fontWeight: '800', textTransform: 'uppercase' }}>
                          {item.crop_name_mr ? `${item.crop_name} (${item.crop_name_mr})` : item.crop_name}
                        </div>
                        <h4 style={{ fontSize: '17px', fontWeight: '900', color: '#0f172a', margin: '2px 0 6px 0' }}>
                          {item.variety_name}
                        </h4>

                        {/* Nursery Info */}
                        <div style={{ fontSize: '12px', color: '#475569', background: '#f8fafc', padding: '6px 10px', borderRadius: '8px', marginBottom: '12px' }}>
                          <div style={{ fontWeight: '700', color: '#0f172a' }}>{item.nursery_name}</div>
                          <div style={{ fontSize: '11px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                            <MapPin size={11} color="#15803d" /> {item.nursery_district} • ★ {item.nursery_rating}
                          </div>
                        </div>

                        {/* Price & Stock */}
                        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '10px' }}>
                          <div>
                            <span style={{ fontSize: '20px', fontWeight: '900', color: '#15803d' }}>
                              ₹{item.price_per_plant}
                            </span>
                            <span style={{ fontSize: '11px', color: '#64748b' }}> / plant</span>
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#0f172a', fontWeight: '700' }}>
                            Stock: {Number(item.available_quantity).toLocaleString('en-IN')}
                          </div>
                        </div>

                        {/* Key Attributes */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '11.5px', color: '#334155', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                          <div>
                            <span style={{ color: '#64748b', display: 'block' }}>Duration:</span>
                            <strong>{item.maturity_days ? `${item.maturity_days} Days` : 'Not specified'}</strong>
                          </div>
                          <div>
                            <span style={{ color: '#64748b', display: 'block' }}>Season:</span>
                            <strong>{item.season || 'All Season'}</strong>
                          </div>
                        </div>
                      </div>

                      {/* Select / Deselect Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleVarietySelection(item);
                        }}
                        className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                        style={{
                          marginTop: '14px',
                          width: '100%',
                          fontSize: '12px',
                          fontWeight: '800',
                          backgroundColor: isSelected ? '#15803d' : '#f8fafc',
                          borderColor: isSelected ? '#15803d' : '#cbd5e1'
                        }}
                      >
                        {isSelected ? '✓ Selected for Comparison' : '+ Select to Compare'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 4: Side-by-Side Comparison Table */}
      {selectedCrop && isComparing && (
        <div className="card" style={{ padding: '24px', borderRadius: '18px', overflowX: 'auto', border: '1.5px solid #cbd5e1' }}>
          {/* Top Comparison Action Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1.5px solid #f1f5f9' }}>
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                {t('comparingVarietiesFor') || 'Comparing Varieties for:'}
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a', margin: '2px 0 0 0' }}>
                {selectedCrop} ({activeComparisonList.length} Varieties Selected)
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => setIsComparing(false)}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '12px', fontWeight: '700' }}
              >
                + Add / Change Varieties
              </button>
              <button
                onClick={handleResetFlow}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '12px', fontWeight: '700' }}
              >
                {t('changeCrop') || 'Change Crop'}
              </button>
            </div>
          </div>

          {/* Comparison Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', minWidth: '720px' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ padding: '14px 12px', textAlign: 'left', width: '220px', color: '#334155', fontWeight: '800' }}>
                    {t('cultivarAttributes') || 'Cultivar Attributes'}
                  </th>
                  {activeComparisonList.map((item) => (
                    <th key={item.id || item.crop_id} style={{ padding: '14px 12px', textAlign: 'center', verticalAlign: 'top', minWidth: '220px' }}>
                      <div style={{ position: 'relative', padding: '4px' }}>
                        <button
                          onClick={() => handleRemoveVarietyFromTable(item.id || item.crop_id)}
                          title="Remove from comparison"
                          style={{
                            position: 'absolute',
                            top: '-6px',
                            right: '-6px',
                            background: '#fee2e2',
                            border: 'none',
                            borderRadius: '50%',
                            width: '24px',
                            height: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: '#dc2626'
                          }}
                        >
                          <X size={13} />
                        </button>
                        <div style={{ fontSize: '11px', color: '#15803d', fontWeight: '800' }}>
                          {item.crop_name}
                        </div>
                        <h4 style={{ fontSize: '16px', fontWeight: '900', color: '#0f172a', margin: '2px 0 4px 0' }}>
                          {item.variety_name}
                        </h4>
                        <span className={item.is_certified ? 'badge badge-green' : 'badge badge-amber'} style={{ fontSize: '10px' }}>
                          <ShieldCheck size={11} /> {item.is_certified ? 'Certified' : 'Verified'}
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* 1. Crop Duration */}
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>
                    {t('cropDuration') || 'Crop Duration'}
                  </td>
                  {activeComparisonList.map((item, i) => (
                    <td key={i} style={{ padding: '12px', textAlign: 'center', fontWeight: '700', color: '#0f172a' }}>
                      {item.maturity_days ? `${item.maturity_days} Days / दिवस` : (t('notAvailable') || 'Not available')}
                    </td>
                  ))}
                </tr>

                {/* 2. Sowing Season */}
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>
                    {t('season') || 'Sowing Season'}
                  </td>
                  {activeComparisonList.map((item, i) => (
                    <td key={i} style={{ padding: '12px', textAlign: 'center' }}>
                      {item.season || (t('notAvailable') || 'Not available')}
                    </td>
                  ))}
                </tr>

                {/* 3. Price per Unit */}
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>
                    {t('pricePerPlant') || 'Price per Plant'}
                  </td>
                  {activeComparisonList.map((item, i) => (
                    <td key={i} style={{ padding: '12px', textAlign: 'center' }}>
                      <span style={{ fontSize: '17px', fontWeight: '900', color: '#15803d' }}>
                        ₹{item.price_per_plant}
                      </span>
                      <span style={{ fontSize: '11px', color: '#64748b' }}> / unit</span>
                      {item.discount_price && item.discount_price < item.price_per_plant && (
                        <div style={{ fontSize: '11px', color: '#94a3b8', textDecoration: 'line-through' }}>
                          ₹{item.discount_price}
                        </div>
                      )}
                    </td>
                  ))}
                </tr>

                {/* 4. Available Stock */}
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>
                    {t('availableStock') || 'Available Stock'}
                  </td>
                  {activeComparisonList.map((item, i) => (
                    <td key={i} style={{ padding: '12px', textAlign: 'center', fontWeight: '700' }}>
                      {item.available_quantity != null ? `${Number(item.available_quantity).toLocaleString('en-IN')} units` : (t('notAvailable') || 'Not available')}
                    </td>
                  ))}
                </tr>

                {/* 5. Root Health Grade */}
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>
                    {t('rootHealth') || 'Root Health Grade'}
                  </td>
                  {activeComparisonList.map((item, i) => (
                    <td key={i} style={{ padding: '12px', textAlign: 'center' }}>
                      {item.root_health_grade || (t('notAvailable') || 'Not available')}
                    </td>
                  ))}
                </tr>

                {/* 6. Suitable Soil */}
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>
                    {t('soilFit') || 'Suitable Soil'}
                  </td>
                  {activeComparisonList.map((item, i) => (
                    <td key={i} style={{ padding: '12px', textAlign: 'center', fontSize: '12px' }}>
                      {item.soil_compatibility || (t('notAvailable') || 'Not available')}
                    </td>
                  ))}
                </tr>

                {/* 7. Suitable Climate */}
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>
                    Agro-Climatic Fit
                  </td>
                  {activeComparisonList.map((item, i) => (
                    <td key={i} style={{ padding: '12px', textAlign: 'center', fontSize: '12px' }}>
                      {item.climate_fit || (t('notAvailable') || 'Not available')}
                    </td>
                  ))}
                </tr>

                {/* 8. Source Nursery */}
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>
                    Source Nursery
                  </td>
                  {activeComparisonList.map((item, i) => (
                    <td key={i} style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ fontWeight: '700', color: '#0f172a' }}>{item.nursery_name}</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>
                        <MapPin size={11} style={{ display: 'inline', marginRight: '2px' }} />
                        {item.nursery_district} • ★ {item.nursery_rating}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* 9. Disease Resistance & Characteristics */}
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#334155' }}>
                    {t('diseaseResistance') || 'Disease Resistance & Traits'}
                  </td>
                  {activeComparisonList.map((item, i) => (
                    <td key={i} style={{ padding: '12px', textAlign: 'center', fontSize: '12px', color: '#475569', lineHeight: '1.4' }}>
                      {item.description || (t('notAvailable') || 'Not available')}
                    </td>
                  ))}
                </tr>

                {/* 10. Expected Yield (Agronomic field explicitly not tracked in live nursery schema) */}
                <tr style={{ borderBottom: '1px solid #f1f5f9', background: '#fafafa' }}>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#64748b' }}>
                    {t('expectedYield') || 'Expected Yield'}
                    <span style={{ display: 'block', fontSize: '10px', color: '#94a3b8' }}>Agronomic API field</span>
                  </td>
                  {activeComparisonList.map((_, i) => (
                    <td key={i} style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic', fontSize: '12px' }}>
                      {t('notAvailable') || 'Not available'}
                    </td>
                  ))}
                </tr>

                {/* 11. Water Requirements */}
                <tr style={{ borderBottom: '1px solid #f1f5f9', background: '#fafafa' }}>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#64748b' }}>
                    {t('waterRequirements') || 'Water Requirements'}
                    <span style={{ display: 'block', fontSize: '10px', color: '#94a3b8' }}>Agronomic API field</span>
                  </td>
                  {activeComparisonList.map((_, i) => (
                    <td key={i} style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic', fontSize: '12px' }}>
                      {t('notAvailable') || 'Not available'}
                    </td>
                  ))}
                </tr>

                {/* 12. APMC Market Rate */}
                <tr style={{ borderBottom: '1px solid #f1f5f9', background: '#fafafa' }}>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#64748b' }}>
                    APMC Market Rate
                    <span style={{ display: 'block', fontSize: '10px', color: '#94a3b8' }}>Market price API field</span>
                  </td>
                  {activeComparisonList.map((_, i) => (
                    <td key={i} style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic', fontSize: '12px' }}>
                      {t('notAvailable') || 'Not available'}
                    </td>
                  ))}
                </tr>

                {/* 13. Action Row */}
                <tr>
                  <td style={{ padding: '16px 12px', fontWeight: '700', color: '#334155' }}>
                    Action
                  </td>
                  {activeComparisonList.map((item, i) => (
                    <td key={i} style={{ padding: '16px 12px', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => handleBookCrop(item)}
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
          </div>
        </div>
      )}
    </div>
  );
};

export default CompareVarietiesView;
