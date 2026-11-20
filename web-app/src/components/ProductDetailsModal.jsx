import React, { useState, useEffect } from 'react';
import {
  X, Star, ShieldCheck, Phone, CheckCircle2, ShoppingBag,
  Calendar, Mountain, Droplets, ArrowRight, Award, Plus, Minus
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { resolveProductImage, handleImageFallback } from '../services/apiService';

export const ProductDetailsModal = ({ isOpen, onClose, product, onProceedToBooking }) => {
  const { addToCart } = useCart();
  const { t } = useAuth();

  const isSeedOrFert = product?.category === 'Seeds' || product?.category === 'Fertilizers' || (product?.id && product.id >= 1000);
  const minQty = product?.min_order_qty != null && !isNaN(Number(product.min_order_qty))
    ? Number(product.min_order_qty)
    : (isSeedOrFert ? 1 : 25);
  const maxStock = product?.available_quantity != null && !isNaN(Number(product.available_quantity))
    ? Number(product.available_quantity)
    : (product?.stock != null && !isNaN(Number(product.stock)) ? Number(product.stock) : Infinity);
  const stepQty = isSeedOrFert || minQty <= 5 ? 1 : 25;

  const getValidInitialQty = (p) => {
    const isSpecial = p?.category === 'Seeds' || p?.category === 'Fertilizers' || (p?.id && p.id >= 1000);
    const min = p?.min_order_qty != null && !isNaN(Number(p.min_order_qty))
      ? Number(p.min_order_qty)
      : (isSpecial ? 1 : 25);
    const raw = Number(p?.quantity) || min;
    const max = p?.available_quantity != null && !isNaN(Number(p.available_quantity))
      ? Number(p.available_quantity)
      : (p?.stock != null && !isNaN(Number(p.stock)) ? Number(p.stock) : Infinity);
    return Math.min(max, Math.max(min, raw));
  };

  const [quantity, setQuantity] = useState(() => getValidInitialQty(product));

  useEffect(() => {
    if (product) {
      setQuantity(getValidInitialQty(product));
    }
  }, [product?.id, product?.crop_id, product?.quantity, product?.available_quantity]);

  if (!isOpen || !product) return null;

  const unitPrice = product.price_per_plant || product.price || 45;
  const totalPrice = unitPrice * quantity;

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-content-lg" style={{ maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-green" style={{ fontSize: '11px' }}>
              <ShieldCheck size={12} /> {product.is_certified ? 'ICAR & NSC Certified' : 'Verified Quality'}
            </span>
            <span className="badge badge-amber" style={{ fontSize: '11px' }}>
              {product.category || 'Fruit Crop'}
            </span>
            {product.subcategory && (
              <span className="badge badge-blue" style={{ fontSize: '11px' }}>
                {product.subcategory}
              </span>
            )}
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '24px' }}>
            {/* Left: Product Image & Nursery Info */}
            <div>
              <img
                src={resolveProductImage(product)}
                alt={product.name}
                onError={(e) => handleImageFallback(e, product.category)}
                style={{ width: '100%', height: '240px', objectFit: 'cover', borderRadius: '12px' }}
              />

              <div style={{ marginTop: '16px', background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#15803d', textTransform: 'uppercase' }}>
                  {isSeedOrFert ? (product.category === 'Seeds' ? 'SOURCE SEED SUPPLIER / प्रमाणित बियाणे पुरवठादार' : 'SOURCE AGRO STORE / अधिकृत कृषी केंद्र') : 'SOURCE NURSERY / पुरवठादार रोपवाटिका'}
                </div>
                <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a', marginTop: '2px' }}>
                  {product.nursery_name || 'Kisan Certified Agro Center'}
                </h4>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  District: {product.nursery_district || 'Nashik'} • Rating: {product.nursery_rating || 4.9} ★
                </div>

                {product.nursery_phone && (
                  <a
                    href={`tel:${product.nursery_phone}`}
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: '10px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <Phone size={14} color="#15803d" /> Call {isSeedOrFert ? 'Supplier' : 'Nursery'} ({product.nursery_phone})
                  </a>
                )}
              </div>
            </div>

            {/* Right: Specifications & Pricing */}
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#0f172a', lineHeight: '1.2' }}>
                {product.name_mr ? `${product.name_mr} (${product.name})` : product.name}
              </h2>

              <div style={{ fontSize: '15px', fontWeight: '600', color: '#15803d', marginTop: '4px' }}>
                Variety: {product.variety}
              </div>

              {/* Price */}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', margin: '14px 0' }}>
                <span style={{ fontSize: '28px', fontWeight: '800', color: '#15803d' }}>
                  ₹{unitPrice}
                </span>
                <span style={{ fontSize: '13px', color: '#64748b' }}>per {product.unit || (product.category === 'Seeds' ? 'packet' : product.category === 'Fertilizers' ? 'bag' : 'plant')} / प्रति {product.category === 'Seeds' ? 'पॅकेट' : product.category === 'Fertilizers' ? 'बॅग' : 'रोप'}</span>
                {product.discount_price && product.discount_price < unitPrice && (
                  <span style={{ fontSize: '14px', textDecoration: 'line-through', color: '#94a3b8' }}>
                    ₹{product.discount_price}
                  </span>
                )}
              </div>

              {/* Agronomic Attributes Matrix */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px', marginBottom: '16px' }}>
                <div>
                  <span style={{ color: '#64748b', display: 'block' }}>Root Health Grade:</span>
                  <strong style={{ color: '#0f172a' }}>{product.root_health_grade || 'Grade A+ Root Hardened'}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b', display: 'block' }}>Plant Age:</span>
                  <strong style={{ color: '#0f172a' }}>{product.age_months || 8} Months</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b', display: 'block' }}>Soil Fit:</span>
                  <strong style={{ color: '#0f172a' }}>{product.soil_compatibility || 'Black Cotton & Loam'}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b', display: 'block' }}>Sowing Season:</span>
                  <strong style={{ color: '#0f172a' }}>{product.season || 'Kharif & Rabi'}</strong>
                </div>
              </div>

              {/* Description */}
              <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.5', marginBottom: '18px' }}>
                {product.description || 'High-yielding certified cultivar with true-to-type mother tree propagation. Inspected for viral immunity and root fungal resistance.'}
              </p>

              {/* Quantity Selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>
                  Order Quantity:
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '4px 10px' }}>
                  <button
                    onClick={() => setQuantity(Math.max(minQty, quantity - stepQty))}
                    disabled={quantity <= minQty}
                    style={{ color: quantity <= minQty ? '#cbd5e1' : '#64748b', cursor: quantity <= minQty ? 'not-allowed' : 'pointer' }}
                  >
                    <Minus size={16} />
                  </button>
                  <span style={{ fontSize: '16px', fontWeight: '800', minWidth: '40px', textAlign: 'center' }}>
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(maxStock, quantity + stepQty))}
                    disabled={quantity >= maxStock}
                    style={{ color: quantity >= maxStock ? '#cbd5e1' : '#15803d', cursor: quantity >= maxStock ? 'not-allowed' : 'pointer' }}
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    (Min: {minQty} {product.unit || (product.category === 'Seeds' ? 'packet(s)' : product.category === 'Fertilizers' ? 'bag(s)' : 'saplings')}{maxStock < Infinity ? ` • In Stock: ${maxStock}` : ''})
                  </span>
                  {maxStock < Infinity && quantity >= maxStock && (
                    <span style={{ fontSize: '11px', color: '#b45309', fontWeight: '700' }}>
                      Max available stock reached
                    </span>
                  )}
                </div>
              </div>

              {/* Total & Action Buttons */}
              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '14px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#64748b' }}>Estimated Item Total (Excl. delivery):</div>
                  <div style={{ fontSize: '22px', fontWeight: '800', color: '#15803d' }}>
                    ₹{totalPrice.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: '600' }}>
                    (Pay 20% Escrow Advance: ₹{Math.round(totalPrice * 0.2).toLocaleString('en-IN')})
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#94a3b8' }}>
                    Checkout total verified at Cart
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => {
                      addToCart({
                        ...product,
                        quantity,
                        price: unitPrice,
                      });
                      onClose();
                    }}
                    className="btn btn-secondary"
                  >
                    <ShoppingBag size={16} /> Add to Cart
                  </button>

                  <button
                    onClick={() => {
                      addToCart({
                        ...product,
                        quantity,
                        price: unitPrice,
                      });
                      onClose();
                    }}
                    className="btn btn-primary"
                  >
                    Instant Escrow Booking <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
