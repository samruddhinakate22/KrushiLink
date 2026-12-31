import React, { useState, useEffect } from 'react';
import {
  X, Star, ShieldCheck, Phone, MapPin, Award, CheckCircle2,
  Package, MessageSquare, Send, Loader2
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { apiService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const pinIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export const NurseryDetailsModal = ({ isOpen, onClose, nurseryId, onSelectProduct }) => {
  const { user, language, t, tCategory, tLocation, tError, formatNumber } = useAuth();
  const { addToCart } = useCart();

  const [nurseryData, setNurseryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('products'); // 'products', 'reviews', 'location'

  // Review Form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewCrop, setReviewCrop] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (isOpen && nurseryId) {
      loadDetails();
    }
  }, [isOpen, nurseryId]);

  const loadDetails = async () => {
    setLoading(true);
    try {
      const data = await apiService.getNurseryDetails(nurseryId);
      setNurseryData(data);
    } catch (err) {
      console.warn('Error loading nursery:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    setSubmittingReview(true);
    try {
      await apiService.submitReview({
        nursery_id: nurseryId,
        farmer_name: user?.name || t('ff_verifiedFarmerFallback'),
        farmer_district: user?.district || 'Nashik',
        rating: reviewRating,
        comment: reviewComment,
        crop_bought: reviewCrop || 'Certified Saplings',
      });
      setReviewComment('');
      setReviewCrop('');
      alert(t('ff_reviewSubmittedAlert'));
      loadDetails();
    } catch (err) {
      alert(t('ff_reviewSubmittedLocalAlert', { error: tError(err) }));
    } finally {
      setSubmittingReview(false);
    }
  };

  if (!isOpen) return null;

  const nursery = nurseryData?.nursery || {};
  const crops = nurseryData?.crops || [];
  const reviews = nurseryData?.reviews || [];
  const lat = (typeof nursery.latitude === 'number' && !isNaN(nursery.latitude)) ? nursery.latitude : (Number(nursery.latitude) || 16.7050);
  const lng = (typeof nursery.longitude === 'number' && !isNaN(nursery.longitude)) ? nursery.longitude : (Number(nursery.longitude) || 74.2433);

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-content-lg" style={{ height: '88vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="badge badge-green">
                <ShieldCheck size={12} /> {nursery.audit_badge || t('ff_defaultAuditBadge')}
              </span>
              <span className="badge badge-amber" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Star size={12} fill="#f59e0b" color="#f59e0b" /> {nursery.rating || 4.9} ({nursery.review_count || 120})
              </span>
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', margin: '4px 0 2px' }}>
              {language === 'mr' && nursery.name_mr ? nursery.name_mr : nursery.name}
            </h2>
            <div style={{ fontSize: '13px', color: '#64748b' }}>
              {t('ff_licenseNoColon')} <strong>{nursery.license_no || 'MH-NSK-2023-8891'}</strong> • {t('ff_ownerColon')} <strong>{nursery.owner_name}</strong>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
          <button
            onClick={() => setActiveTab('products')}
            className={`btn btn-sm ${activeTab === 'products' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Package size={14} /> {t('ff_tabProducts', { count: crops.length })}
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`btn btn-sm ${activeTab === 'reviews' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <MessageSquare size={14} /> {t('ff_tabReviews', { count: reviews.length })}
          </button>
          <button
            onClick={() => setActiveTab('location')}
            className={`btn btn-sm ${activeTab === 'location' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <MapPin size={14} /> {t('ff_tabLocation')}
          </button>
        </div>

        {/* Content Area */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '4px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
              <Loader2 size={32} className="spin" style={{ margin: '0 auto 12px' }} />
              {t('ff_loadingCenterDetails')}
            </div>
          ) : (
            <>
              {/* TAB 1: Products */}
              {activeTab === 'products' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                  {crops.map((c) => (
                    <div
                      key={c.id || c.crop_id}
                      className="card"
                      style={{
                        padding: '16px',
                        display: 'flex',
                        gap: '14px',
                        cursor: 'pointer',
                      }}
                      onClick={() => onSelectProduct && onSelectProduct(c)}
                    >
                      <img
                        src={c.image_url || 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=300&q=80'}
                        alt={c.name}
                        style={{ width: '84px', height: '84px', borderRadius: '8px', objectFit: 'cover' }}
                      />
                      <div style={{ flex: 1 }}>
                        <span className="badge badge-amber" style={{ fontSize: '10px' }}>
                          {tCategory(c.category || 'Sapling')}
                        </span>
                        <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a', margin: '4px 0' }}>
                          {language === 'mr' && c.name_mr ? c.name_mr : c.name}
                        </h4>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          {t('ff_varietyLabel')} <strong>{c.variety}</strong>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
                          <span style={{ fontSize: '17px', fontWeight: '800', color: '#15803d' }}>
                            ₹{formatNumber(c.price_per_plant)}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart({
                                ...c,
                                shop_name: nursery.name,
                                shop_id: nursery.id,
                                price: c.price_per_plant,
                                quantity: c.min_order_qty || 25,
                              });
                            }}
                            className="btn btn-primary btn-sm"
                          >
                            {t('addToCart')}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 2: Farmer Reviews */}
              {activeTab === 'reviews' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {/* Reviews List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {reviews.map((rev, i) => (
                      <div key={i} style={{ background: '#f8fafc', padding: '14px 18px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div>
                            <strong style={{ fontSize: '14px', color: '#0f172a' }}>{rev.farmer_name}</strong>
                            <span style={{ fontSize: '12px', color: '#64748b', marginLeft: '6px' }}>({tLocation(rev.farmer_district)})</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#f59e0b', fontSize: '12px', fontWeight: '700' }}>
                            <Star size={13} fill="#f59e0b" color="#f59e0b" /> {t('ff_starsCount', { count: rev.rating })}
                          </div>
                        </div>
                        <p style={{ fontSize: '13px', color: '#334155', marginTop: '6px' }}>
                          "{rev.comment}"
                        </p>
                        <div style={{ fontSize: '11px', color: '#15803d', fontWeight: '600', marginTop: '4px' }}>
                          {t('ff_verifiedPurchase')} {rev.crop_bought || t('ff_certifiedSaplings')}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Review Form */}
                  <div style={{ background: '#ffffff', padding: '18px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
                    <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a', marginBottom: '12px' }}>
                      {t('ff_leaveVerifiedReview')}
                    </h4>
                    <form onSubmit={handleSubmitReview}>
                      <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                        <div>
                          <label className="form-label">{t('ff_ratingStarsLabel')}</label>
                          <select
                            className="form-control"
                            style={{ padding: '6px 12px' }}
                            value={reviewRating}
                            onChange={(e) => setReviewRating(parseFloat(e.target.value) || 5)}
                          >
                            <option value="5">{t('ff_rating5')}</option>
                            <option value="4">{t('ff_rating4')}</option>
                            <option value="3">{t('ff_rating3')}</option>
                          </select>
                        </div>
                        <div style={{ flex: 1 }}>
                          <label className="form-label">{t('ff_cropPurchasedLabel')}</label>
                          <input
                            type="text"
                            placeholder={t('ff_cropPurchasedPlaceholder')}
                            className="form-control"
                            value={reviewCrop}
                            onChange={(e) => setReviewCrop(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">{t('ff_yourReviewComment')}</label>
                        <textarea
                          rows={2}
                          required
                          placeholder={t('ff_reviewCommentPlaceholder')}
                          className="form-control"
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                        />
                      </div>

                      <button type="submit" disabled={submittingReview} className="btn btn-primary btn-sm">
                        <Send size={14} /> {submittingReview ? t('ff_submitting') : t('ff_postReview')}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 3: Map Location */}
              {activeTab === 'location' && (
                <div style={{ height: '380px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
                  <MapContainer
                    center={[lat, lng]}
                    zoom={13}
                    scrollWheelZoom={false}
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={[lat, lng]} icon={pinIcon}>
                      <Popup>
                        <strong>{language === 'mr' && nursery.name_mr ? nursery.name_mr : nursery.name}</strong><br />
                        {nursery.address}<br />
                        {t('ff_popupPhone')} {nursery.phone}
                      </Popup>
                    </Marker>
                  </MapContainer>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '14px', marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: '13px', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={16} color="#15803d" /> {nursery.address || `${tLocation(nursery.district)}, ${tLocation('Maharashtra')}`}
          </div>

          <a href={`tel:${nursery.phone}`} className="btn btn-secondary">
            <Phone size={15} color="#15803d" /> {t('ff_callCenterPhone', { phone: nursery.phone })}
          </a>
        </div>
      </div>
    </div>
  );
};
