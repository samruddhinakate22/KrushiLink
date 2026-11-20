import React, { useState, useEffect, useMemo } from 'react';
import {
  ShoppingBag, X, Trash2, Plus, Minus, Tag, Clock, ShieldCheck,
  MapPin, CheckCircle2, ArrowRight, Truck, CreditCard, Sparkles, AlertCircle,
  Store, Banknote, Building, AlertTriangle, Check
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

  const { user, selectedDistrict } = useAuth();

  const [inputCoupon, setInputCoupon] = useState('');
  const [couponError, setCouponError] = useState('');
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  // Group cart items by unique seller / nursery ID
  const groupedCartBySeller = useMemo(() => {
    const map = {};
    cartItems.forEach((item) => {
      const sellerId = String(item.nursery_id || item.shop_id || '1');
      if (!map[sellerId]) {
        map[sellerId] = {
          sellerId,
          sellerName: item.shop_name || item.nursery_name || `Seller #${sellerId}`,
          items: [],
          subtotal: 0,
        };
      }
      map[sellerId].items.push(item);
      map[sellerId].subtotal += (Number(item.price) || 0) * (Number(item.quantity) || 1);
    });
    return map;
  }, [cartItems]);

  const sellerIds = useMemo(() => Object.keys(groupedCartBySeller), [groupedCartBySeller]);

  // Per-Seller Fulfilment & Payment Preferences Maps
  const [sellerFulfilmentMap, setSellerFulfilmentMap] = useState({});
  const [selectedFulfilmentMap, setSelectedFulfilmentMap] = useState({});
  const [selectedPaymentModeMap, setSelectedPaymentModeMap] = useState({});
  const [escrowOptionMap, setEscrowOptionMap] = useState({});
  const [loadingSellerSettings, setLoadingSellerSettings] = useState(false);

  // Checkout Form States
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || 'Gat No. 142, Kasarwadi Shivar, Niphad');
  const [contactPhone, setContactPhone] = useState(user?.phone || '9822334455');
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' or 'netbanking'
  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Sync user profile values when user changes
  useEffect(() => {
    if (user?.address) setDeliveryAddress(user.address);
    if (user?.phone) setContactPhone(user.phone);
  }, [user]);

  // Fetch fulfilment settings for all unique sellers in cart when checkout modal opens
  useEffect(() => {
    if (!isCheckoutModalOpen || sellerIds.length === 0) return;

    let isMounted = true;
    setLoadingSellerSettings(true);

    Promise.all(
      sellerIds.map(async (sid) => {
        try {
          const settings = await apiService.getSellerFulfilmentSettings(sid);
          return { sid, settings };
        } catch (e) {
          console.warn(`Could not load settings for seller ${sid}:`, e);
          return { sid, settings: null };
        }
      })
    )
      .then((results) => {
        if (!isMounted) return;

        setSellerFulfilmentMap((prev) => {
          const updated = { ...prev };
          results.forEach(({ sid, settings }) => {
            if (settings) updated[sid] = settings;
          });
          return updated;
        });

        // Initialize selections based on seller settings
        setSelectedFulfilmentMap((prev) => {
          const updated = { ...prev };
          results.forEach(({ sid, settings }) => {
            if (!updated[sid]) {
              const opt = settings?.fulfilment_option || 'both';
              if (opt === 'store_pickup' || opt === 'store_pickup_only') {
                updated[sid] = 'store_pickup';
              } else if (opt === 'home_delivery' || opt === 'home_delivery_only') {
                updated[sid] = 'home_delivery';
              } else {
                updated[sid] = 'home_delivery';
              }
            }
          });
          return updated;
        });

        setSelectedPaymentModeMap((prev) => {
          const updated = { ...prev };
          results.forEach(({ sid, settings }) => {
            if (!updated[sid]) {
              const onlineOk = settings ? settings.enable_online_payment !== false : true;
              const cashOk = settings ? settings.enable_cash_payment !== false : true;
              if (onlineOk && !cashOk) {
                updated[sid] = 'online';
              } else if (!onlineOk && cashOk) {
                updated[sid] = 'cash';
              } else {
                updated[sid] = 'online';
              }
            }
          });
          return updated;
        });

        setEscrowOptionMap((prev) => {
          const updated = { ...prev };
          results.forEach(({ sid }) => {
            if (!updated[sid]) {
              updated[sid] = '20_advance';
            }
          });
          return updated;
        });
      })
      .finally(() => {
        if (isMounted) setLoadingSellerSettings(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isCheckoutModalOpen, sellerIds]);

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

  // --- Financial Calculations across all Seller Groups ---
  const sellerCalculations = useMemo(() => {
    const map = {};
    let totalDeliveryFee = 0;
    let totalOnlineAdvance = 0;
    let totalCashPayable = 0;
    let anyBelowMinDelivery = false;
    let anyHomeDelivery = false;

    sellerIds.forEach((sid) => {
      const group = groupedCartBySeller[sid];
      const settings = sellerFulfilmentMap[sid];
      const fulfilment = selectedFulfilmentMap[sid] || 'home_delivery';
      const paymentMode = selectedPaymentModeMap[sid] || 'online';
      const escrowOpt = escrowOptionMap[sid] || '20_advance';

      const isPickup = fulfilment === 'store_pickup';
      const isCash = paymentMode === 'cash';

      if (!isPickup) anyHomeDelivery = true;

      const configuredFee = Number(settings?.delivery_charges !== undefined ? settings.delivery_charges : 50);
      const deliveryCharge = isPickup ? 0 : configuredFee;
      totalDeliveryFee += deliveryCharge;

      const groupSubtotal = group?.subtotal || 0;
      const groupTotal = groupSubtotal + deliveryCharge;

      let groupAdvance = 0;
      let groupBalance = groupTotal;

      if (!isCash) {
        groupAdvance = escrowOpt === '100_full' ? groupTotal : Math.round(groupTotal * 0.2);
        groupBalance = groupTotal - groupAdvance;
        totalOnlineAdvance += groupAdvance;
      } else {
        totalCashPayable += groupTotal;
      }

      const minDelivery = Number(settings?.min_delivery_order_amount || 0);
      const isBelowMin = !isPickup && minDelivery > 0 && groupSubtotal < minDelivery;
      if (isBelowMin) anyBelowMinDelivery = true;

      map[sid] = {
        subtotal: groupSubtotal,
        deliveryCharge,
        total: groupTotal,
        advance: groupAdvance,
        balance: groupBalance,
        isPickup,
        isCash,
        escrowOpt,
        minDelivery,
        isBelowMin,
        settings,
      };
    });

    const rawTotalPayable = Math.max(0, subtotal - totalDiscount + totalDeliveryFee);

    return {
      bySeller: map,
      totalDeliveryFee,
      totalOnlineAdvance,
      totalCashPayable,
      rawTotalPayable,
      anyBelowMinDelivery,
      anyHomeDelivery,
    };
  }, [sellerIds, groupedCartBySeller, sellerFulfilmentMap, selectedFulfilmentMap, selectedPaymentModeMap, escrowOptionMap, subtotal, totalDiscount]);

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

    if (sellerCalculations.anyHomeDelivery && (!deliveryAddress || !deliveryAddress.trim())) {
      alert('Please enter or pick a farm delivery address for your home delivery items.');
      return;
    }

    if (sellerCalculations.anyBelowMinDelivery) {
      alert('One or more sellers have not reached their minimum order subtotal for Home Delivery. Please adjust order or switch to Store Pickup.');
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
      const primarySellerId = String(firstItem.nursery_id || firstItem.shop_id || '1');
      const primaryCalc = sellerCalculations.bySeller[primarySellerId] || {};

      // Build structured seller_orders payload
      const sellerOrdersPayload = sellerIds.map((sid) => {
        const calc = sellerCalculations.bySeller[sid] || {};
        const settings = sellerFulfilmentMap[sid] || {};
        const fMethod = calc.isPickup ? 'Store Pickup' : 'Home Delivery';
        const pMethod = calc.isCash
          ? (calc.isPickup ? 'Cash at Shop' : 'Cash on Delivery')
          : 'Online Payment';

        return {
          nursery_id: sid,
          fulfilment_method: fMethod,
          payment_method: pMethod,
          escrow_option: calc.escrowOpt || '20_advance',
          delivery_address: calc.isPickup ? (settings.pickup_address || user?.address || 'Shop Counter') : deliveryAddress.trim(),
          pickup_instructions: calc.isPickup ? (settings.pickup_instructions || '') : '',
          expected_delivery: calc.isPickup ? 'Ready for Pickup within 24 Hours' : 'Within 2-3 Days via Kisan Express',
        };
      });

      // Build items payload with per-item seller & fulfilment annotation
      const itemsPayload = cartItems.map((item) => {
        const sid = String(item.nursery_id || item.shop_id || primarySellerId);
        const calc = sellerCalculations.bySeller[sid] || {};
        const fMethod = calc.isPickup ? 'Store Pickup' : 'Home Delivery';
        const pMethod = calc.isCash
          ? (calc.isPickup ? 'Cash at Shop' : 'Cash on Delivery')
          : 'Online Payment';

        return {
          crop_name: item.name,
          variety: item.variety || item.name || 'Certified Cultivar',
          quantity: item.quantity || 1,
          price_per_unit: item.price || 100,
          nursery_id: sid,
          crop_id: item.crop_id || item.id,
          fulfilment_method: fMethod,
          payment_method: pMethod,
        };
      });

      const orderPayload = {
        user_id: user.id,
        nursery_id: primarySellerId,
        crop_name: firstItem.name,
        variety: firstItem.variety || firstItem.name || 'Certified Cultivar',
        quantity: cartItems.reduce((acc, i) => acc + (i.quantity || 1), 0),
        price_per_unit: firstItem.price || 100,
        total_amount: sellerCalculations.rawTotalPayable,
        delivery_address: deliveryAddress.trim() || user?.address || 'Farm Delivery',
        delivery_district: selectedDistrict || user?.district || 'Nashik',
        contact_phone: contactPhone.trim() || user?.phone || '9822334455',
        status: 'Booking Confirmed',
        expected_delivery: 'Within 2-3 Days via Kisan Express',
        fulfilment_method: primaryCalc.isPickup ? 'Store Pickup' : 'Home Delivery',
        payment_method: primaryCalc.isCash ? 'Cash on Delivery' : 'Online Payment',
        seller_orders: sellerOrdersPayload,
        items: itemsPayload,
      };

      const res = await apiService.createOrder(orderPayload);
      if (!res || (!res.order && !res.booking_reference)) {
        throw new Error(res?.detail || res?.message || 'Failed to create order on server');
      }

      setConfirmedOrder(res);
      clearCart();
      if (onOrderPlaced) onOrderPlaced(res.order || res);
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Render Cart Items Grouped by Seller */}
                {Object.values(groupedCartBySeller).map((sellerGroup) => (
                  <div
                    key={sellerGroup.sellerId}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      background: '#ffffff',
                    }}
                  >
                    {/* Seller Section Header */}
                    <div
                      style={{
                        padding: '10px 14px',
                        background: '#f8fafc',
                        borderBottom: '1px solid #e2e8f0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Store size={15} color="#15803d" />
                        <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>
                          {sellerGroup.sellerName}
                        </span>
                      </div>
                      <span className="badge badge-green" style={{ fontSize: '10px' }}>
                        {sellerGroup.items.length} item{sellerGroup.items.length > 1 ? 's' : ''}
                      </span>
                    </div>

                    {/* Items for this seller */}
                    <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {sellerGroup.items.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            display: 'flex',
                            gap: '12px',
                            position: 'relative',
                            paddingBottom: '8px',
                            borderBottom: '1px dashed #f1f5f9',
                          }}
                        >
                          <img
                            src={item.image_url}
                            alt={item.name}
                            style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }}
                          />
                          <div style={{ flex: 1 }}>
                            <h4 style={{ fontSize: '13.5px', fontWeight: '700', color: '#0f172a', lineHeight: '1.3' }}>
                              {item.name_mr || item.name}
                            </h4>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '3px' }}>
                              <span style={{ fontSize: '15px', fontWeight: '800', color: '#15803d' }}>
                                ₹{item.price}
                              </span>
                              {item.original_price > item.price && (
                                <span style={{ fontSize: '12px', textDecoration: 'line-through', color: '#94a3b8' }}>
                                  ₹{item.original_price}
                                </span>
                              )}
                              {item.subsidy_amount > 0 && (
                                <span className="badge badge-green" style={{ fontSize: '9.5px' }}>
                                  -₹{item.subsidy_amount} Subsidy
                                </span>
                              )}
                            </div>

                            {/* Quantity Ticker */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '2px 6px' }}>
                                <button onClick={() => updateQuantity(item.id, -1)} style={{ padding: '2px', color: '#64748b' }}>
                                  <Minus size={12} />
                                </button>
                                <span style={{ fontSize: '12.5px', fontWeight: '700', minWidth: '22px', textAlign: 'center' }}>
                                  {item.quantity}
                                </span>
                                <button onClick={() => updateQuantity(item.id, 1)} style={{ padding: '2px', color: '#15803d' }}>
                                  <Plus size={12} />
                                </button>
                              </div>

                              <button onClick={() => removeFromCart(item.id)} style={{ color: '#ef4444', padding: '4px' }}>
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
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
                    <span>Product Subtotal / एकूण मूल्य</span>
                    <strong style={{ color: '#0f172a' }}>₹{subtotal.toLocaleString('en-IN')}</strong>
                  </div>
                  {subsidyDiscount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#16a34a' }}>
                      <span>MahaAgri Direct Subsidy</span>
                      <strong>-₹{subsidyDiscount.toLocaleString('en-IN')}</strong>
                    </div>
                  )}
                  {promoDiscount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#16a34a' }}>
                      <span>Coupon Discount ({couponCode})</span>
                      <strong>-₹{promoDiscount.toLocaleString('en-IN')}</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#64748b' }}>
                    <span>Sellers in Cart</span>
                    <strong style={{ color: '#0f172a' }}>{sellerIds.length} Independent Hub{sellerIds.length > 1 ? 's' : ''}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid #cbd5e1', fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>
                    <span>Estimated Total / अंदाजे देय</span>
                    <span style={{ color: '#15803d' }}>₹{Math.max(0, subtotal - totalDiscount).toLocaleString('en-IN')}</span>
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
                <span>Place Order / ऑर्डर करा (₹{Math.max(0, subtotal - totalDiscount)})</span>
                <ArrowRight size={18} />
              </button>
              {!user && (
                <div style={{ textAlign: 'center', fontSize: '11.5px', color: '#64748b', marginTop: '8px' }}>
                  Sign In required to select delivery preferences & activate Kisan Escrow protection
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
                  Government audited nurseries & shops • Configure fulfilment and payment preferences independently per seller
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
                  BOOKING CONFIRMED & SECURED
                </span>
                <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', margin: '12px 0 6px' }}>
                  Booking #{confirmedOrder.booking_reference || confirmedOrder.order?.booking_reference || confirmedOrder.order?.order_number}
                </h2>
                <p style={{ fontSize: '14px', color: '#64748b', maxWidth: '520px', margin: '0 auto 20px' }}>
                  Your booking has been registered across {confirmedOrder.seller_orders?.length || sellerIds.length} verified agricultural seller(s).
                </p>

                {/* Seller-wise Breakdown of Confirmed Booking */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '560px', margin: '0 auto 24px', textAlign: 'left' }}>
                  {(confirmedOrder.seller_orders || []).map((so, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: '#f8fafc',
                        padding: '14px 16px',
                        borderRadius: '10px',
                        border: '1px solid #e2e8f0',
                        fontSize: '13px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>
                        <span style={{ fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Store size={15} color="#15803d" /> {so.seller_name}
                        </span>
                        <span className="badge badge-green" style={{ fontSize: '11px' }}>
                          {so.fulfilment_method}
                        </span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '12.5px', color: '#334155' }}>
                        <div><strong>Order Ref:</strong> {so.order_numbers?.join(', ') || so.seller_order_prefix}</div>
                        <div><strong>Tracking:</strong> {so.tracking_number}</div>
                        <div><strong>Payment:</strong> {so.payment_method}</div>
                        <div><strong>Total:</strong> ₹{so.total_amount}</div>
                        <div><strong>Advance Paid:</strong> ₹{so.advance_escrow_paid}</div>
                        <div><strong>Balance Due:</strong> <span style={{ color: '#15803d', fontWeight: '800' }}>₹{so.balance_due}</span></div>
                      </div>
                      <div style={{ marginTop: '8px', fontSize: '12px', color: '#64748b' }}>
                        📍 <strong>{so.fulfilment_method === 'Store Pickup' ? 'Pickup Counter:' : 'Delivery Address:'}</strong> {so.delivery_address}
                      </div>
                      {so.pickup_instructions && (
                        <div style={{ marginTop: '4px', fontSize: '11.5px', color: '#1e293b', background: '#e2e8f0', padding: '4px 8px', borderRadius: '4px' }}>
                          💡 {so.pickup_instructions}
                        </div>
                      )}
                    </div>
                  ))}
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
              <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '24px' }}>
                <div style={{ maxHeight: '72vh', overflowY: 'auto', paddingRight: '8px' }}>
                  {loadingSellerSettings && (
                    <div style={{ padding: '8px 12px', background: '#e0f2fe', color: '#0369a1', borderRadius: '8px', fontSize: '12px', marginBottom: '14px', fontWeight: '600' }}>
                      Fetching verified seller preferences & delivery policies...
                    </div>
                  )}

                  {/* SECTION 1: Seller Groups & Preferences */}
                  <div style={{ marginBottom: '18px' }}>
                    <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a', marginBottom: '10px' }}>
                      1. Seller Fulfilment & Payment Preferences ({sellerIds.length} seller{sellerIds.length > 1 ? 's' : ''}):
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {sellerIds.map((sid, idx) => {
                        const group = groupedCartBySeller[sid];
                        const settings = sellerFulfilmentMap[sid] || {};
                        const calc = sellerCalculations.bySeller[sid] || {};
                        const currentFulfilment = selectedFulfilmentMap[sid] || 'home_delivery';
                        const currentPayment = selectedPaymentModeMap[sid] || 'online';
                        const currentEscrowOpt = escrowOptionMap[sid] || '20_advance';

                        const fulfilmentOption = settings.fulfilment_option || 'both';
                        const onlineAllowed = settings.enable_online_payment !== false;
                        const cashAllowed = settings.enable_cash_payment !== false;
                        const configuredFee = Number(settings.delivery_charges !== undefined ? settings.delivery_charges : 50);

                        return (
                          <div
                            key={sid}
                            style={{
                              border: '1.5px solid #cbd5e1',
                              borderRadius: '10px',
                              padding: '14px',
                              background: '#ffffff',
                              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                            }}
                          >
                            {/* Seller Header */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Store size={16} color="#15803d" />
                                <span style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>
                                  {group.sellerName}
                                </span>
                              </div>
                              <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>
                                {group.items.length} product{group.items.length > 1 ? 's' : ''} • Subtotal: <strong>₹{group.subtotal}</strong>
                              </span>
                            </div>

                            {/* Fulfilment Selector for this Seller */}
                            <div style={{ marginBottom: '12px' }}>
                              <div style={{ fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>
                                Fulfilment Method:
                              </div>

                              {fulfilmentOption === 'both' ? (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                  <label
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      padding: '10px',
                                      borderRadius: '8px',
                                      border: `1.5px solid ${currentFulfilment === 'store_pickup' ? '#15803d' : '#cbd5e1'}`,
                                      background: currentFulfilment === 'store_pickup' ? '#f0fdf4' : '#ffffff',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <input
                                      type="radio"
                                      name={`fulfilment_${sid}`}
                                      value="store_pickup"
                                      checked={currentFulfilment === 'store_pickup'}
                                      onChange={() => setSelectedFulfilmentMap((prev) => ({ ...prev, [sid]: 'store_pickup' }))}
                                      style={{ accentColor: '#15803d' }}
                                    />
                                    <div>
                                      <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Store size={14} color="#15803d" /> Store Pickup
                                      </div>
                                      <div style={{ fontSize: '11px', color: '#15803d', fontWeight: '700' }}>
                                        Free (₹0 Delivery)
                                      </div>
                                    </div>
                                  </label>

                                  <label
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      padding: '10px',
                                      borderRadius: '8px',
                                      border: `1.5px solid ${currentFulfilment === 'home_delivery' ? '#15803d' : '#cbd5e1'}`,
                                      background: currentFulfilment === 'home_delivery' ? '#f0fdf4' : '#ffffff',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <input
                                      type="radio"
                                      name={`fulfilment_${sid}`}
                                      value="home_delivery"
                                      checked={currentFulfilment === 'home_delivery'}
                                      onChange={() => setSelectedFulfilmentMap((prev) => ({ ...prev, [sid]: 'home_delivery' }))}
                                      style={{ accentColor: '#15803d' }}
                                    />
                                    <div>
                                      <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Truck size={14} color="#15803d" /> Home Delivery
                                      </div>
                                      <div style={{ fontSize: '11px', color: '#64748b' }}>
                                        {configuredFee > 0 ? `+₹${configuredFee} fee` : 'Free Delivery'}
                                      </div>
                                    </div>
                                  </label>
                                </div>
                              ) : fulfilmentOption === 'store_pickup' || fulfilmentOption === 'store_pickup_only' ? (
                                <div style={{ padding: '8px 12px', borderRadius: '6px', backgroundColor: '#f0fdf4', border: '1px solid #15803d', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <Store size={16} color="#15803d" />
                                  <div style={{ fontSize: '12px', fontWeight: '700', color: '#15803d' }}>
                                    Store Pickup Only (Customer visits shop for collection)
                                  </div>
                                </div>
                              ) : (
                                <div style={{ padding: '8px 12px', borderRadius: '6px', backgroundColor: '#eff6ff', border: '1px solid #3b82f6', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <Truck size={16} color="#2563eb" />
                                  <div style={{ fontSize: '12px', fontWeight: '700', color: '#1d4ed8' }}>
                                    Home Delivery Only (Direct dispatch to farm • ₹{configuredFee})
                                  </div>
                                </div>
                              )}

                              {/* Pickup Counter Details if Store Pickup */}
                              {currentFulfilment === 'store_pickup' && (
                                <div style={{ marginTop: '8px', padding: '10px 12px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                                  <div><strong>Pickup Address:</strong> {settings.pickup_address || user?.address || 'Shop Front Counter, APMC Market Yard'}</div>
                                  <div style={{ marginTop: '2px', color: '#64748b' }}><strong>Hours:</strong> {settings.pickup_hours || '9:00 AM - 7:00 PM (Mon-Sat)'}</div>
                                  {settings.pickup_instructions && (
                                    <div style={{ marginTop: '4px', color: '#15803d', fontWeight: '600' }}>💡 {settings.pickup_instructions}</div>
                                  )}
                                </div>
                              )}

                              {/* Min delivery check alert */}
                              {calc.isBelowMin && (
                                <div style={{ marginTop: '6px', padding: '6px 10px', borderRadius: '6px', background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: '11.5px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <AlertTriangle size={14} />
                                  <span>Min order for Home Delivery from this seller is ₹{calc.minDelivery}. Subtotal: ₹{calc.subtotal}.</span>
                                </div>
                              )}
                            </div>

                            {/* Payment Method Selector for this Seller */}
                            <div>
                              <div style={{ fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>
                                Payment Method:
                              </div>

                              {onlineAllowed && cashAllowed ? (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                                  <label
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      padding: '8px 10px',
                                      borderRadius: '6px',
                                      border: `1.5px solid ${currentPayment === 'online' ? '#15803d' : '#cbd5e1'}`,
                                      background: currentPayment === 'online' ? '#f0fdf4' : '#ffffff',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <input
                                      type="radio"
                                      name={`payment_${sid}`}
                                      value="online"
                                      checked={currentPayment === 'online'}
                                      onChange={() => setSelectedPaymentModeMap((prev) => ({ ...prev, [sid]: 'online' }))}
                                      style={{ accentColor: '#15803d' }}
                                    />
                                    <div>
                                      <div style={{ fontSize: '12px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <CreditCard size={13} color="#15803d" /> Online Escrow
                                      </div>
                                    </div>
                                  </label>

                                  <label
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      padding: '8px 10px',
                                      borderRadius: '6px',
                                      border: `1.5px solid ${currentPayment === 'cash' ? '#15803d' : '#cbd5e1'}`,
                                      background: currentPayment === 'cash' ? '#f0fdf4' : '#ffffff',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <input
                                      type="radio"
                                      name={`payment_${sid}`}
                                      value="cash"
                                      checked={currentPayment === 'cash'}
                                      onChange={() => setSelectedPaymentModeMap((prev) => ({ ...prev, [sid]: 'cash' }))}
                                      style={{ accentColor: '#15803d' }}
                                    />
                                    <div>
                                      <div style={{ fontSize: '12px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Banknote size={13} color="#b45309" />
                                        <span>{currentFulfilment === 'store_pickup' ? 'Cash at Shop' : 'Cash on Delivery'}</span>
                                      </div>
                                    </div>
                                  </label>
                                </div>
                              ) : onlineAllowed ? (
                                <div style={{ padding: '6px 10px', borderRadius: '6px', background: '#f0fdf4', border: '1px solid #15803d', fontSize: '11.5px', color: '#15803d', fontWeight: '700', marginBottom: '8px' }}>
                                  Online Escrow Only
                                </div>
                              ) : (
                                <div style={{ padding: '6px 10px', borderRadius: '6px', background: '#fef3c7', border: '1px solid #f59e0b', fontSize: '11.5px', color: '#b45309', fontWeight: '700', marginBottom: '8px' }}>
                                  {currentFulfilment === 'store_pickup' ? 'Cash at Shop Only' : 'Cash on Delivery Only'}
                                </div>
                              )}

                              {/* Escrow Option if Online */}
                              {currentPayment === 'online' ? (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '11.5px' }}>
                                  <label
                                    style={{
                                      padding: '6px 8px',
                                      border: currentEscrowOpt === '20_advance' ? '1.5px solid #15803d' : '1px solid #cbd5e1',
                                      borderRadius: '6px',
                                      background: currentEscrowOpt === '20_advance' ? '#f0fdf4' : '#ffffff',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '6px',
                                    }}
                                  >
                                    <input
                                      type="radio"
                                      name={`escrow_${sid}`}
                                      checked={currentEscrowOpt === '20_advance'}
                                      onChange={() => setEscrowOptionMap((prev) => ({ ...prev, [sid]: '20_advance' }))}
                                    />
                                    <span>20% Advance (₹{calc.advance})</span>
                                  </label>

                                  <label
                                    style={{
                                      padding: '6px 8px',
                                      border: currentEscrowOpt === '100_full' ? '1.5px solid #15803d' : '1px solid #cbd5e1',
                                      borderRadius: '6px',
                                      background: currentEscrowOpt === '100_full' ? '#f0fdf4' : '#ffffff',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '6px',
                                    }}
                                  >
                                    <input
                                      type="radio"
                                      name={`escrow_${sid}`}
                                      checked={currentEscrowOpt === '100_full'}
                                      onChange={() => setEscrowOptionMap((prev) => ({ ...prev, [sid]: '100_full' }))}
                                    />
                                    <span>100% Full (₹{calc.total})</span>
                                  </label>
                                </div>
                              ) : (
                                <div style={{ fontSize: '11px', color: '#92400e', background: '#fef3c7', padding: '6px 8px', borderRadius: '6px' }}>
                                  💵 Pay full amount of ₹{calc.total} in cash upon {currentFulfilment === 'store_pickup' ? 'store collection' : 'farm delivery'}. ₹0 advance due now.
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* SECTION 2: Farm Delivery Destination (Rendered if any seller has Home Delivery) */}
                  {sellerCalculations.anyHomeDelivery && (
                    <div style={{ marginBottom: '16px' }}>
                      <div className="form-group" style={{ marginBottom: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <label className="form-label" style={{ margin: 0, fontWeight: '700', fontSize: '13px' }}>
                            Farm Delivery Address / शेताचा पत्ता *:
                          </label>
                          <button
                            type="button"
                            onClick={() => setIsMapPickerOpen(true)}
                            style={{ fontSize: '12px', fontWeight: '700', color: '#15803d', display: 'flex', alignItems: 'center', gap: '4px', background: 'transparent', border: 'none', cursor: 'pointer' }}
                          >
                            <MapPin size={13} /> Pick on OpenStreetMap
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          className="form-control"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="Enter Gat Number, Village, Taluka, District, Pincode"
                        />
                      </div>
                    </div>
                  )}

                  {/* Contact Mobile */}
                  <div className="form-group" style={{ marginBottom: '16px' }}>
                    <label className="form-label" style={{ fontWeight: '700', fontSize: '13px' }}>Contact Mobile / फोन नंबर:</label>
                    <input
                      type="text"
                      className="form-control"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                    />
                  </div>
                </div>

                {/* SECTION 3: Order Summary & Reconciliation */}
                <div style={{ background: '#f8fafc', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a', marginBottom: '12px' }}>
                      Checkout Summary ({cartItems.length} items)
                    </h4>

                    {/* Breakdown per seller */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px', marginBottom: '12px' }}>
                      {sellerIds.map((sid) => {
                        const group = groupedCartBySeller[sid];
                        const calc = sellerCalculations.bySeller[sid] || {};
                        return (
                          <div key={sid} style={{ padding: '8px', background: '#ffffff', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', color: '#0f172a' }}>
                              <span>{group.sellerName}</span>
                              <span>₹{calc.total}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '11px', marginTop: '2px' }}>
                              <span>Items: ₹{calc.subtotal} • {calc.isPickup ? 'Store Pickup (₹0)' : `Delivery (+₹${calc.deliveryCharge})`}</span>
                              <span>{calc.isCash ? 'Cash on Handover' : `Online Advance: ₹${calc.advance}`}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                        <span>Products Subtotal:</span>
                        <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                        <span>Total Delivery Fees:</span>
                        <strong style={{ color: sellerCalculations.totalDeliveryFee > 0 ? '#0f172a' : '#15803d' }}>
                          {sellerCalculations.totalDeliveryFee > 0 ? `₹${sellerCalculations.totalDeliveryFee}` : 'Free (₹0)'}
                        </strong>
                      </div>

                      {totalDiscount > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d' }}>
                          <span>Total Savings / Discount:</span>
                          <strong>-₹{totalDiscount.toLocaleString('en-IN')}</strong>
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: '900', color: '#0f172a', paddingTop: '6px', borderTop: '1px solid #e2e8f0' }}>
                        <span>Total Cart Value:</span>
                        <span>₹{sellerCalculations.rawTotalPayable.toLocaleString('en-IN')}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: '800', color: '#15803d', marginTop: '6px' }}>
                        <span>Total Due Right Now:</span>
                        <span>₹{sellerCalculations.totalOnlineAdvance.toLocaleString('en-IN')}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#475569', marginTop: '2px' }}>
                        <span>Balance Due on Delivery/Pickup:</span>
                        <strong>₹{(sellerCalculations.rawTotalPayable - sellerCalculations.totalOnlineAdvance).toLocaleString('en-IN')}</strong>
                      </div>
                    </div>

                    <div style={{ marginTop: '14px', background: '#dcfce7', padding: '10px 12px', borderRadius: '8px', fontSize: '11px', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ShieldCheck size={18} style={{ flexShrink: 0 }} />
                      <span>KrushiLink Guarantee: Advance is held safely in escrow until you inspect roots & varieties.</span>
                    </div>
                  </div>

                  <div style={{ marginTop: '16px' }}>
                    <button
                      onClick={handlePlaceOrder}
                      disabled={isSubmitting || sellerCalculations.anyBelowMinDelivery}
                      className="btn btn-primary btn-lg"
                      style={{
                        width: '100%',
                        backgroundColor: '#15803d',
                        borderColor: '#15803d',
                        fontWeight: '800',
                        fontSize: '14px',
                        padding: '12px',
                      }}
                    >
                      {isSubmitting
                        ? 'Confirming Order Booking...'
                        : sellerCalculations.anyBelowMinDelivery
                        ? 'Min. Delivery Subtotal Required'
                        : sellerCalculations.totalOnlineAdvance === 0
                        ? `Confirm Cash Booking (₹${sellerCalculations.rawTotalPayable.toLocaleString('en-IN')})`
                        : `Confirm & Pay Advance ₹${sellerCalculations.totalOnlineAdvance.toLocaleString('en-IN')}`}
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
