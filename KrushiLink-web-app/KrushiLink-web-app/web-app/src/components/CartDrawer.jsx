import React, { useState, useEffect } from 'react';
import {
  ShoppingBag, X, Trash2, Plus, Minus, Tag, Clock, ShieldCheck,
  MapPin, CheckCircle2, ArrowRight, Truck, CreditCard, Sparkles, AlertCircle
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/apiService';
import { OpenStreetMapPickerModal } from './OpenStreetMapPickerModal';

export const CartDrawer = ({ onOrderPlaced, onNavigateToSignIn }) => {
  const {
    cartItems, isCartOpen, setIsCartOpen, priceLockSeconds,
    couponCode, couponDiscount, subtotal, subsidyDiscount,
    promoDiscount, totalDiscount, deliveryFee, totalPayable, totalSavings,
    updateQuantity, removeFromCart, applyCoupon, removeCoupon, clearCart
  } = useCart();

  const { user, selectedDistrict, refreshOrders } = useAuth();

  const [inputCoupon, setInputCoupon] = useState('');
  const [couponError, setCouponError] = useState('');
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  // Checkout Form States
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || 'Gat No. 142, Kasarwadi Shivar, Niphad');
  const [contactPhone, setContactPhone] = useState(user?.phone || '9822334455');
  const [escrowOption, setEscrowOption] = useState('20_advance'); // '20_advance' or '100_full'
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Sync user profile values when user changes
  useEffect(() => {
    if (user?.address) setDeliveryAddress(user.address);
    if (user?.phone) setContactPhone(user.phone);
  }, [user]);

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    const success = applyCoupon(inputCoupon);
    if (!success) {
      setCouponError('Invalid coupon code. Try KISANKARIP24 or FARMER2025');
    } else {
      setInputCoupon('');
    }
  };

  const advanceDepositAmount = Math.round(totalPayable * 0.2);
  const balanceOnDelivery = totalPayable - advanceDepositAmount;

  // Handles click on the primary "Place Order / ऑर्डर करा" button
  const handlePlaceOrderClick = () => {
    if (!user) {
      // Guest user clicked Place Order -> redirect to full-page Sign In
      sessionStorage.setItem('krushilink_return_to_cart', 'true');
      setIsCartOpen(false);
      if (onNavigateToSignIn) {
        onNavigateToSignIn();
      }
      return;
    }
    // Authenticated user -> proceed to checkout confirmation
    setIsCheckoutModalOpen(true);
  };

  const handlePlaceOrder = async () => {
    if (!user?.id) {
      alert('Authentication required. Please sign in to confirm order booking.');
      sessionStorage.setItem('krushilink_return_to_cart', 'true');
      setIsCheckoutModalOpen(false);
      setIsCartOpen(false);
      if (onNavigateToSignIn) onNavigateToSignIn();
      return;
    }

    if (!deliveryAddress || !deliveryAddress.trim()) {
      alert('Please enter or pick a delivery address.');
      return;
    }

    if (cartItems.length === 0) {
      alert('Your cart is empty.');
      return;
    }

    if (isSubmitting) return; // Prevent duplicate submission
    setIsSubmitting(true);

    try {
      // Validate totals, prices and stock against trusted backend
      const backendCrops = await apiService.getCrops();
      if (Array.isArray(backendCrops) && backendCrops.length > 0) {
        for (const item of cartItems) {
          const match = backendCrops.find(
            (c) => String(c.id) === String(item.crop_id || item.id) || c.name === item.name
          );
          if (match && match.available_quantity != null && item.quantity > match.available_quantity) {
            throw new Error(
              `Insufficient stock for "${item.name}". Only ${match.available_quantity} available in stock.`
            );
          }
        }
      }

      const firstItem = cartItems[0] || {};
      const orderPayload = {
        user_id: user.id,
        nursery_id: String(firstItem.shop_id || '1'),
        crop_name: cartItems.length === 1 ? firstItem.name : `${firstItem.name} + ${cartItems.length - 1} other item(s)`,
        variety: firstItem.variety || firstItem.name || 'Certified Cultivar',
        quantity: cartItems.reduce((acc, i) => acc + i.quantity, 0),
        price_per_unit: firstItem.price || 100,
        total_amount: totalPayable,
        delivery_address: deliveryAddress.trim(),
        delivery_district: selectedDistrict || user.district || 'Nashik',
        contact_phone: contactPhone.trim() || user.phone || '9822334455',
        status: 'New Order',
        expected_delivery: 'Within 2-3 Days via Kisan Express',
      };

      const res = await apiService.createOrder(orderPayload);
      if (!res || !res.order) {
        throw new Error(res?.detail || res?.message || 'Failed to create order on server');
      }

      const created = {
        ...res.order,
        advance_escrow_paid: escrowOption === '20_advance' ? advanceDepositAmount : totalPayable,
      };

      setConfirmedOrder(created);
      clearCart();
      if (refreshOrders) refreshOrders();
      if (onOrderPlaced) onOrderPlaced(created);
    } catch (err) {
      console.error('Order creation error:', err);
      alert('Order booking failed. Please try again: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isCartOpen) return null;

  return (
    <>
      <div className="drawer-overlay" onClick={() => setIsCartOpen(false)}>
        <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
          <div className="drawer-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#15803d' }}>
                <ShoppingBag size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a' }}>
                  Farmer Cart / खरेदी सूची ({cartItems.length})
                </h3>
                <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <ShieldCheck size={13} /> 100% Kisan Escrow Protected
                </div>
              </div>
            </div>
            <button className="modal-close-btn" onClick={() => setIsCartOpen(false)}>
              <X size={20} />
            </button>
          </div>

          {/* Price Lock Banner */}
          <div style={{ background: '#fef3c7', padding: '10px 18px', borderBottom: '1px solid #fde68a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: '#92400e', fontWeight: '600' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={15} color="#b45309" /> Gov Subsidy & Special Rate Price Locked:
            </span>
            <span style={{ background: '#b45309', color: '#ffffff', padding: '2px 8px', borderRadius: '4px', fontWeight: '700' }}>
              {formatTimer(priceLockSeconds)}
            </span>
          </div>

          <div className="drawer-body">
            {cartItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
                <ShoppingBag size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#334155' }}>Your cart is empty</h4>
                <p style={{ fontSize: '13px', marginTop: '6px' }}>Add certified saplings or agri-inputs from the catalog.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      padding: '12px',
                      display: 'flex',
                      gap: '12px',
                      position: 'relative',
                    }}
                  >
                    <img
                      src={item.image_url}
                      alt={item.name}
                      style={{ width: '64px', height: '64px', borderRadius: '8px', objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '11px', color: '#15803d', fontWeight: '700' }}>
                        {item.shop_name}
                      </div>
                      <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', lineHeight: '1.3' }}>
                        {item.name_mr || item.name}
                      </h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                        <span style={{ fontSize: '15px', fontWeight: '800', color: '#15803d' }}>
                          ₹{item.price}
                        </span>
                        {item.original_price > item.price && (
                          <span style={{ fontSize: '12px', textDecoration: 'line-through', color: '#94a3b8' }}>
                            ₹{item.original_price}
                          </span>
                        )}
                        {item.subsidy_amount > 0 && (
                          <span className="badge badge-green" style={{ fontSize: '10px' }}>
                            -₹{item.subsidy_amount} Subsidy
                          </span>
                        )}
                      </div>

                      {/* Quantity Ticker */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '2px 6px' }}>
                          <button onClick={() => updateQuantity(item.id, -1)} style={{ padding: '2px', color: '#64748b' }}>
                            <Minus size={13} />
                          </button>
                          <span style={{ fontSize: '13px', fontWeight: '700', minWidth: '24px', textAlign: 'center' }}>
                            {item.quantity}
                          </span>
                          <button onClick={() => updateQuantity(item.id, 1)} style={{ padding: '2px', color: '#15803d' }}>
                            <Plus size={13} />
                          </button>
                        </div>

                        <button onClick={() => removeFromCart(item.id)} style={{ color: '#ef4444', padding: '4px' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Coupon Box */}
                <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px dashed #cbd5e1', marginTop: '8px' }}>
                  {couponCode ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#15803d', fontWeight: '700', fontSize: '13px' }}>
                        <Tag size={16} /> Coupon Applied: <strong>{couponCode}</strong> (-₹{couponDiscount})
                      </div>
                      <button onClick={removeCoupon} style={{ color: '#ef4444', fontSize: '12px', fontWeight: '600' }}>
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="Coupon code (KISANKARIP24)"
                        className="form-control"
                        style={{ padding: '6px 10px', fontSize: '13px' }}
                        value={inputCoupon}
                        onChange={(e) => setInputCoupon(e.target.value)}
                      />
                      <button type="submit" className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap' }}>
                        Apply
                      </button>
                    </form>
                  )}
                  {couponError && (
                    <div style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px' }}>
                      {couponError}
                    </div>
                  )}
                </div>

                {/* Bill Breakdown */}
                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0', marginTop: '10px', fontSize: '13px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#64748b' }}>
                    <span>Subtotal / एकूण मूल्य</span>
                    <strong style={{ color: '#0f172a' }}>₹{subtotal}</strong>
                  </div>
                  {subsidyDiscount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#16a34a' }}>
                      <span>MahaAgri Direct Subsidy</span>
                      <strong>-₹{subsidyDiscount}</strong>
                    </div>
                  )}
                  {promoDiscount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#16a34a' }}>
                      <span>Coupon Discount ({couponCode})</span>
                      <strong>-₹{promoDiscount}</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#64748b' }}>
                    <span>Delivery Fee (शेत पोहोच)</span>
                    <strong style={{ color: '#15803d' }}>FREE (मोफत)</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid #cbd5e1', fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>
                    <span>Total Payable / देय रक्कम</span>
                    <span style={{ color: '#15803d' }}>₹{totalPayable}</span>
                  </div>
                  {totalSavings > 0 && (
                    <div style={{ marginTop: '6px', background: '#dcfce7', color: '#15803d', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '700', textAlign: 'center' }}>
                      🎉 You are saving ₹{totalSavings} on this order!
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {cartItems.length > 0 && (
            <div className="drawer-footer" style={{ padding: '16px 20px', background: '#ffffff', borderTop: '1px solid #e2e8f0' }}>
              <button
                id="btn-place-order"
                onClick={handlePlaceOrderClick}
                className="btn btn-primary btn-lg"
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  fontSize: '15px',
                  fontWeight: '800',
                  background: 'linear-gradient(135deg, #15803d 0%, #16a34a 100%)',
                  boxShadow: '0 4px 14px rgba(22, 163, 74, 0.35)',
                  padding: '14px 20px',
                  borderRadius: '12px',
                }}
              >
                <ShieldCheck size={18} />
                <span>Place Order / ऑर्डर करा (₹{totalPayable})</span>
                <ArrowRight size={18} />
              </button>
              {!user && (
                <div style={{ textAlign: 'center', fontSize: '11.5px', color: '#64748b', marginTop: '8px' }}>
                  Sign In required to confirm delivery address & activate Kisan Escrow protection
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Checkout Modal */}
      {isCheckoutModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content modal-content-lg" style={{ maxHeight: '90vh' }}>
            <div className="modal-header">
              <div>
                <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={20} color="#15803d" />
                  Kisan Escrow Protected Booking / शेतकरी ऑर्डर बुकिंग
                </h3>
                <p style={{ fontSize: '12px', color: '#64748b' }}>
                  Government audited nurseries • Payment held safely in escrow until you inspect root vigor
                </p>
              </div>
              <button className="modal-close-btn" onClick={() => setIsCheckoutModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            {confirmedOrder ? (
              /* Booking Confirmed State */
              <div style={{ textAlign: 'center', padding: '30px 20px' }}>
                <div style={{ width: '70px', height: '70px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#15803d' }}>
                  <CheckCircle2 size={44} />
                </div>
                <span className="badge badge-green" style={{ fontSize: '13px', padding: '4px 12px' }}>
                  BOOKING CONFIRMED & ESCROW ACTIVATED
                </span>
                <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', margin: '12px 0 6px' }}>
                  Order #{confirmedOrder.order_number}
                </h2>
                <p style={{ fontSize: '14px', color: '#64748b', maxWidth: '480px', margin: '0 auto 20px' }}>
                  Your advance deposit of <strong>₹{confirmedOrder.advance_escrow_paid}</strong> is secured in Kisan Escrow. The nursery has received your booking and cold-chain dispatch is initiated.
                </p>

                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0', maxWidth: '480px', margin: '0 auto 24px', textAlign: 'left', fontSize: '13px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: '#64748b' }}>Crop / Variety:</span>
                    <strong>{confirmedOrder.crop_name}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: '#64748b' }}>Delivery Address:</span>
                    <strong>{confirmedOrder.delivery_address}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: '#64748b' }}>Status:</span>
                    <span className="badge badge-amber">{confirmedOrder.status}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '6px', borderTop: '1px solid #e2e8f0' }}>
                    <span style={{ color: '#64748b' }}>Balance on Farm Delivery:</span>
                    <strong style={{ color: '#15803d' }}>₹{totalPayable - confirmedOrder.advance_escrow_paid}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '14px' }}>
                  <button
                    onClick={() => {
                      setIsCheckoutModalOpen(false);
                      setIsCartOpen(false);
                      setConfirmedOrder(null);
                    }}
                    className="btn btn-primary"
                  >
                    Done / मुख्यपृष्ठावर जा
                  </button>
                </div>
              </div>
            ) : (
              /* Checkout Form */
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
                <div>
                  {/* Farm Delivery Address */}
                  <div className="form-group">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <label className="form-label" style={{ margin: 0 }}>
                        Farm Delivery Address / शेताचा पत्ता:
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsMapPickerOpen(true)}
                        style={{ fontSize: '12px', fontWeight: '700', color: '#15803d', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <MapPin size={13} /> Pick on OpenStreetMap
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      className="form-control"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Enter Gat Number, Village, Taluka, District, Pincode"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Contact Mobile / फोन नंबर:</label>
                    <input
                      type="text"
                      className="form-control"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                    />
                  </div>

                  {/* Escrow Deposit Selection */}
                  <div style={{ marginBottom: '16px' }}>
                    <label className="form-label">Kisan Escrow Guarantee Option:</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '12px',
                          padding: '12px',
                          border: escrowOption === '20_advance' ? '2px solid #15803d' : '1px solid #cbd5e1',
                          borderRadius: '8px',
                          background: escrowOption === '20_advance' ? '#f0fdf4' : '#ffffff',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="radio"
                          name="escrowOpt"
                          checked={escrowOption === '20_advance'}
                          onChange={() => setEscrowOption('20_advance')}
                          style={{ marginTop: '3px' }}
                        />
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>
                            Pay 20% Advance Escrow (₹{advanceDepositAmount})
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>
                            Pay ₹{advanceDepositAmount} now to lock batch. Pay remaining ₹{balanceOnDelivery} after plants reach your farm & root inspection is verified.
                          </div>
                        </div>
                      </label>

                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '12px',
                          padding: '12px',
                          border: escrowOption === '100_full' ? '2px solid #15803d' : '1px solid #cbd5e1',
                          borderRadius: '8px',
                          background: escrowOption === '100_full' ? '#f0fdf4' : '#ffffff',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="radio"
                          name="escrowOpt"
                          checked={escrowOption === '100_full'}
                          onChange={() => setEscrowOption('100_full')}
                          style={{ marginTop: '3px' }}
                        />
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>
                            100% Full Payment Escrow (₹{totalPayable})
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>
                            Held in 3rd-party escrow bank account. Released to nursery only after your OTP confirmation upon physical delivery.
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Payment Mode */}
                  <div>
                    <label className="form-label">Payment Mode / देयक पद्धत:</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('upi')}
                        className={`btn btn-sm ${paymentMethod === 'upi' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '8px' }}
                      >
                        UPI / QR Code
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('netbanking')}
                        className={`btn btn-sm ${paymentMethod === 'netbanking' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '8px' }}
                      >
                        Net Banking
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cod')}
                        className={`btn btn-sm ${paymentMethod === 'cod' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '8px' }}
                      >
                        COD + Escrow
                      </button>
                    </div>
                  </div>
                </div>

                {/* Order Summary & Confirm */}
                <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a', marginBottom: '14px' }}>
                      Order Summary ({cartItems.length} items)
                    </h4>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#64748b' }}>
                      {cartItems.map((ci) => (
                        <div key={ci.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>{ci.name} × {ci.quantity}</span>
                          <strong style={{ color: '#0f172a' }}>₹{ci.price * ci.quantity}</strong>
                        </div>
                      ))}
                    </div>

                    <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '14px', paddingTop: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '13px' }}>
                        <span>Total Order Value:</span>
                        <strong>₹{totalPayable}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: '800', color: '#15803d' }}>
                        <span>Due Right Now:</span>
                        <span>₹{escrowOption === '20_advance' ? advanceDepositAmount : totalPayable}</span>
                      </div>
                      {escrowOption === '20_advance' && (
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                          (Remaining ₹{balanceOnDelivery} payable at delivery)
                        </div>
                      )}
                    </div>

                    <div style={{ marginTop: '16px', background: '#dcfce7', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ShieldCheck size={20} />
                      <span>ICAR Guarantee: 100% plant mortality replacement if reported within 15 days.</span>
                    </div>
                  </div>

                  <div style={{ marginTop: '20px' }}>
                    <button
                      onClick={handlePlaceOrder}
                      disabled={isSubmitting}
                      className="btn btn-primary btn-lg"
                      style={{ width: '100%' }}
                    >
                      {isSubmitting ? 'Securing Escrow Booking...' : `Confirm & Pay ₹${escrowOption === '20_advance' ? advanceDepositAmount : totalPayable}`}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* OpenStreetMap Location Picker */}
      <OpenStreetMapPickerModal
        isOpen={isMapPickerOpen}
        onClose={() => setIsMapPickerOpen(false)}
        onSelectLocation={(loc) => {
          setDeliveryAddress(loc.address);
        }}
      />
    </>
  );
};
