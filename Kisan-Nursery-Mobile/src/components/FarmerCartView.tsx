import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';

interface FarmerCartViewProps {
  onNavigate: (screen: string, params?: any) => void;
  onBack: () => void;
}

export const FarmerCartView: React.FC<FarmerCartViewProps> = ({ onNavigate, onBack }) => {
  const { user } = useAuth();
  const {
    cartItems,
    couponCode,
    priceLockSeconds,
    totalCount,
    subtotal,
    subsidyDiscount,
    promoDiscount,
    deliveryFee,
    totalPayable,
    totalSavings,
    removeFromCart,
    updateQuantity,
    saveForLater,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [previewEmptyCart, setPreviewEmptyCart] = useState(false);
  const [localSeconds, setLocalSeconds] = useState(priceLockSeconds || 864);

  useEffect(() => {
    const timer = setInterval(() => {
      setLocalSeconds((prev) => (prev > 0 ? prev - 1 : 900));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format price lock seconds into MM:SS
  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleToggleCoupon = () => {
    if (couponCode) {
      removeCoupon();
    } else {
      applyCoupon('KISANKARIP24');
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      Alert.alert('Cart is Empty', 'Please add items to cart before proceeding to checkout.');
      return;
    }
    // Navigate to Step 2 of 2 Review & Pay Checkout
    onNavigate('checkout', {
      cartItems: cartItems,
      totalAmount: totalPayable,
    });
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>
          <View style={styles.logoBadge}>
            <Ionicons name="leaf" size={16} color="#ffffff" />
          </View>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.headerTitle}>KrushiLink</Text>
              <View style={styles.modeBadge}>
                <Text style={styles.modeBadgeText}>शेतकरी</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.headerSubtitle}>My Cart / माझी खरेदी कार्ट </Text>
              <View style={styles.itemsBadge}>
                <Text style={styles.itemsBadgeText}>{totalCount} Items</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="language" size={20} color="#1e293b" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() =>
              Alert.alert(
                'Kisan Support',
                'Need help with your cart? Call our dedicated farmer desk at 1800-123-456.'
              )
            }
            activeOpacity={0.7}
          >
            <Ionicons name="help-circle-outline" size={22} color="#1e293b" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Delivering To Banner */}
        <View style={styles.deliveryBanner}>
          <View style={styles.deliveryIconCircle}>
            <Ionicons name="location" size={20} color="#15803d" />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.deliverToHeading}>Delivering to / वितरण पत्ता:</Text>
              <View style={styles.homePill}>
                <Text style={styles.homePillText}>Home / घर</Text>
              </View>
            </View>
            <Text style={styles.farmerAddressText} numberOfLines={1}>
              {user?.name || 'Rahul Patil'}, Niphad, Nashik - {user?.pincode || '422303'}
            </Text>
            <View style={styles.expressRow}>
              <Ionicons name="flash" size={12} color="#15803d" />
              <Text style={styles.expressText}>Express Farm Delivery by Tomorrow</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.changeAddressBtn}
            onPress={() => onNavigate('saved_locations')}
            activeOpacity={0.7}
          >
            <Text style={styles.changeAddressText}>Change</Text>
          </TouchableOpacity>
        </View>

        {/* 15-Min Price Lock Banner */}
        <View style={styles.priceLockBanner}>
          <View style={styles.priceLockTopRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="time-outline" size={16} color="#92400e" />
              <Text style={styles.priceLockTitle}>15-Min Price Lock Active</Text>
            </View>
            <View style={styles.timerPill}>
              <Text style={styles.timerText}>{formatTimer(localSeconds)}</Text>
            </View>
          </View>
          <Text style={styles.priceLockSub}>
            Items currently in cart have locked prices. Jain Drip Lateral 100m in your saved list had a price update.
          </Text>
        </View>

        {/* Farmer Mode Info Pill */}
        <View style={styles.farmerModeInfoCard}>
          <Ionicons name="leaf" size={15} color="#15803d" />
          <Text style={styles.farmerModeInfoText}>
            <Text style={{ fontWeight: '800' }}>Farmer Mode / शेतकरी सुविधा:</Text> All Direct APMC &amp; Factory Inputs
          </Text>
        </View>

        {/* Cart Items List */}
        {cartItems.length > 0 && !previewEmptyCart ? (
          <View style={styles.cartList}>
            {cartItems.map((item) => (
              <View key={item.id} style={styles.cartItemCard}>
                {/* Badges on top */}
                <View style={styles.itemTopBadgesRow}>
                  {item.subsidy_amount ? (
                    <View style={styles.subsidyPill}>
                      <Ionicons name="shield-checkmark" size={11} color="#15803d" />
                      <Text style={styles.subsidyPillText}>Govt Subsidy Applied (-₹{item.subsidy_amount})</Text>
                    </View>
                  ) : null}

                  {item.in_stock ? (
                    <View style={styles.inStockPill}>
                      <View style={styles.greenStockDot} />
                      <Text style={styles.inStockPillText}>In Stock (उपलब्ध)</Text>
                    </View>
                  ) : null}

                  {item.stock_warning ? (
                    <View style={styles.warningPill}>
                      <Ionicons name="alert-circle" size={11} color="#b45309" />
                      <Text style={styles.warningPillText}>{item.stock_warning}</Text>
                    </View>
                  ) : null}
                </View>

                {/* Main Product Row */}
                <View style={styles.itemMainRow}>
                  <View style={styles.itemImageWrap}>
                    <Image source={{ uri: item.image_url }} style={styles.itemImage} />
                    {item.badge_text ? (
                      <View style={styles.itemBadge}>
                        <Text style={styles.itemBadgeText}>{item.badge_text}</Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.itemDetailsCol}>
                    <Text style={styles.itemTitle}>{item.name}</Text>
                    <Text style={styles.itemPack}>{item.pack_size}</Text>

                    <View style={styles.itemShopRow}>
                      <Ionicons name="business-outline" size={12} color="#64748b" />
                      <Text style={styles.itemShopText} numberOfLines={1}>
                        {item.shop_name} • {item.shop_subtitle || 'APMC Market'}
                      </Text>
                    </View>

                    <View style={styles.itemPriceRow}>
                      <Text style={styles.itemPrice}>₹{item.price}</Text>
                      {item.original_price > item.price ? (
                        <>
                          <Text style={styles.itemOriginalPrice}>₹{item.original_price}</Text>
                          <View style={styles.saveBadge}>
                            <Text style={styles.saveBadgeText}>
                              Save ₹{item.original_price - item.price}
                            </Text>
                          </View>
                        </>
                      ) : null}
                    </View>
                  </View>
                </View>

                {/* Bottom Action Row: Remove, Save For Later, Stepper */}
                <View style={styles.itemActionRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => removeFromCart(item.id)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="trash-outline" size={15} color="#64748b" />
                      <Text style={styles.actionBtnText}>Remove</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => saveForLater(item.id)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="bookmark-outline" size={15} color="#64748b" />
                      <Text style={styles.actionBtnText}>Save for later</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Stepper */}
                  <View style={styles.stepperContainer}>
                    <TouchableOpacity
                      style={styles.stepperButton}
                      onPress={() => updateQuantity(item.id, -1)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="remove" size={15} color="#0f172a" />
                    </TouchableOpacity>
                    <View style={styles.stepperValue}>
                      <Text style={styles.stepperValueText}>{item.quantity}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.stepperButton}
                      onPress={() => updateQuantity(item.id, 1)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="add" size={15} color="#0f172a" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          /* Empty Cart State Preview */
          <View style={styles.emptyCartCard}>
            <View style={styles.emptyCartCircle}>
              <Ionicons name="cart-outline" size={44} color="#94a3b8" />
            </View>
            <Text style={styles.emptyCartTitle}>Your Cart is Empty / कार्ट रिकामी आहे</Text>
            <Text style={styles.emptyCartSub}>
              Browse certified seeds, fertilizers, and agro tools directly from authorized dealers.
            </Text>
            <TouchableOpacity
              style={styles.shopNowBtn}
              onPress={() => onNavigate('catalog')}
              activeOpacity={0.8}
            >
              <Text style={styles.shopNowBtnText}>Explore Products / उत्पादने पहा</Text>
              <Ionicons name="arrow-forward" size={16} color="#ffffff" />
            </TouchableOpacity>
          </View>
        )}

        {/* Kisan Coupon Card */}
        <View style={styles.couponCard}>
          <View style={styles.couponHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="pricetag" size={16} color="#15803d" />
              <Text style={styles.couponTitle}>Kisan Coupon / कृषी सवलत कूपन</Text>
            </View>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.viewAllCoupons}>View All (4)</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.couponAppliedRow}>
            <View style={styles.couponInputSim}>
              <Ionicons
                name={couponCode ? 'checkmark-circle' : 'ticket-outline'}
                size={18}
                color={couponCode ? '#15803d' : '#64748b'}
                style={{ marginRight: 6 }}
              />
              <Text style={styles.couponCodeText}>{couponCode || 'KISANKARIP24'}</Text>
            </View>

            <TouchableOpacity
              style={[styles.applyBtn, couponCode ? styles.appliedBtn : null]}
              onPress={handleToggleCoupon}
              activeOpacity={0.8}
            >
              <Text style={[styles.applyBtnText, couponCode ? styles.appliedBtnText : null]}>
                {couponCode ? 'Applied' : 'Apply'}
              </Text>
            </TouchableOpacity>
          </View>

          {couponCode ? (
            <View style={styles.couponSavedAlert}>
              <Ionicons name="checkmark-circle" size={14} color="#15803d" style={{ marginRight: 5 }} />
              <Text style={styles.couponSavedAlertText}>
                'KISANKARIP24' applied: ₹50 Extra Kharif Season Discount Saved!
              </Text>
            </View>
          ) : null}
        </View>

        {/* Trust Badges */}
        <View style={styles.trustBadgesRow}>
          <View style={styles.trustTile}>
            <Ionicons name="shield-checkmark-outline" size={20} color="#15803d" />
            <Text style={styles.trustTileTitle}>100% Genuine</Text>
            <Text style={styles.trustTileSub}>Govt Certified</Text>
          </View>

          <View style={styles.trustTile}>
            <Ionicons name="wallet-outline" size={20} color="#15803d" />
            <Text style={styles.trustTileTitle}>Pay on Delivery</Text>
            <Text style={styles.trustTileSub}>Cash / UPI Available</Text>
          </View>

          <View style={styles.trustTile}>
            <Ionicons name="repeat-outline" size={20} color="#15803d" />
            <Text style={styles.trustTileTitle}>Easy Return</Text>
            <Text style={styles.trustTileSub}>Damaged Goods</Text>
          </View>
        </View>

        {/* Order Summary / बिल तपशील */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="receipt-outline" size={18} color="#0f172a" />
              <Text style={styles.summaryTitle}>Order Summary / बिल तपशील</Text>
            </View>
            <Text style={styles.summaryItemCount}>{totalCount} Products</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryRowLabel}>Subtotal ({totalCount} items) / मूळ किंमत</Text>
            <Text style={styles.summaryRowVal}>₹{subtotal.toLocaleString()}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryRowLabelGreen}>Agri Subsidy &amp; Promo Discount ⓘ</Text>
            <Text style={styles.summaryRowValGreen}>
              -₹{(subsidyDiscount + promoDiscount).toLocaleString()}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryRowLabel}>Estimated Delivery / वाहतूक खर्च</Text>
              <Text style={styles.deliveryDistNote}>Local Agri Delivery within 10km</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Text style={styles.oldDeliveryFee}>₹80</Text>
              <Text style={styles.freeDeliveryText}>FREE</Text>
            </View>
          </View>

          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryRowLabel}>Applicable Taxes (GST 0%)</Text>
              <Text style={styles.deliveryDistNote}>Seeds/Bio-fertilizers Govt Norms</Text>
            </View>
            <Text style={styles.summaryRowVal}>₹0</Text>
          </View>

          <View style={styles.dividerDashed} />

          <View style={styles.totalPayableRow}>
            <View>
              <Text style={styles.totalPayableLabel}>Total Payable</Text>
              <Text style={styles.totalPayableMr}>एकूण देय रक्कम (सर्व करांसहित)</Text>
            </View>
            <Text style={styles.totalPayableAmount}>₹{totalPayable.toLocaleString()}</Text>
          </View>

          <View style={styles.savingsBanner}>
            <Ionicons name="pricetag" size={14} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.savingsBannerText}>
              You are saving ₹{totalSavings.toLocaleString()} on this order! / ₹{totalSavings.toLocaleString()} ची एकूण बचत
            </Text>
          </View>
        </View>

        {/* Continue Shopping Link */}
        <TouchableOpacity
          style={styles.continueShoppingRow}
          onPress={() => onNavigate('catalog')}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={15} color="#15803d" style={{ marginRight: 6 }} />
          <Text style={styles.continueShoppingText}>Continue Shopping / आणखी खरेदी करा</Text>
        </TouchableOpacity>

        {/* Empty Cart State Preview Toggle */}
        <TouchableOpacity
          style={styles.toggleEmptyPreviewRow}
          onPress={() => setPreviewEmptyCart(!previewEmptyCart)}
          activeOpacity={0.7}
        >
          <Ionicons name="newspaper-outline" size={15} color="#64748b" style={{ marginRight: 6 }} />
          <Text style={styles.toggleEmptyPreviewText}>
            {previewEmptyCart
              ? 'Hide Empty Cart Preview / पूर्ववत करा'
              : 'Preview Empty Cart State (कार्ट रिकामी असताना)'}
          </Text>
          <Ionicons
            name={previewEmptyCart ? 'chevron-up' : 'chevron-down'}
            size={14}
            color="#64748b"
            style={{ marginLeft: 4 }}
          />
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Sticky Bottom Checkout Bar */}
      <View style={styles.stickyCheckoutBar}>
        <View style={styles.checkoutTotalCol}>
          <Text style={styles.checkoutTotalLabel}>TOTAL / देय</Text>
          <Text style={styles.checkoutTotalAmount}>₹{totalPayable.toLocaleString()}</Text>
          <Text style={styles.checkoutSavedNote}>Saved ₹{totalSavings.toLocaleString()}</Text>
        </View>

        <TouchableOpacity
          style={styles.proceedCheckoutBtn}
          onPress={handleCheckout}
          activeOpacity={0.85}
        >
          <Text style={styles.proceedCheckoutText}>Proceed to Checkout / पुढे जा</Text>
          <Ionicons name="arrow-forward" size={16} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Bottom Nav Bar */}
      <FarmerBottomNav activeTab="cart" onNavigate={onNavigate} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backBtn: {
    paddingRight: 8,
  },
  logoBadge: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginRight: 6,
  },
  modeBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  modeBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803d',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#475569',
  },
  itemsBadge: {
    backgroundColor: '#15803d',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
  },
  itemsBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#ffffff',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBtn: {
    padding: 4,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },
  deliveryBanner: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  deliveryIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  deliverToHeading: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  homePill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  homePillText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
  },
  farmerAddressText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 1,
  },
  expressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  expressText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  changeAddressBtn: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  changeAddressText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  priceLockBanner: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  priceLockTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  priceLockTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#92400e',
  },
  timerPill: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  timerText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#92400e',
  },
  priceLockSub: {
    fontSize: 10,
    color: '#78350f',
    lineHeight: 14,
  },
  farmerModeInfoCard: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  farmerModeInfoText: {
    fontSize: 11,
    color: '#166534',
    flex: 1,
  },
  cartList: {
    gap: 12,
    marginBottom: 14,
  },
  cartItemCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  itemTopBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  subsidyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  subsidyPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  inStockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  greenStockDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#15803d',
  },
  inStockPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  warningPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  warningPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#b45309',
  },
  itemMainRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  itemImageWrap: {
    width: 80,
    height: 80,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    marginRight: 10,
    backgroundColor: '#f8fafc',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemBadge: {
    position: 'absolute',
    bottom: 2,
    left: 2,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  itemBadgeText: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: '800',
  },
  itemDetailsCol: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    lineHeight: 17,
  },
  itemPack: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  itemShopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  itemShopText: {
    fontSize: 10,
    color: '#64748b',
  },
  itemPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
  },
  itemOriginalPrice: {
    fontSize: 12,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  saveBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  saveBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  itemActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionBtnText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    backgroundColor: '#ffffff',
  },
  stepperButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  stepperValue: {
    paddingHorizontal: 10,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#cbd5e1',
  },
  stepperValueText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  emptyCartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  emptyCartCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyCartTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 6,
  },
  emptyCartSub: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  shopNowBtn: {
    backgroundColor: '#15803d',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  shopNowBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  couponCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  couponHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  couponTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  viewAllCoupons: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  couponAppliedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  couponInputSim: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#86efac',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 40,
  },
  couponCodeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: 0.5,
  },
  applyBtn: {
    backgroundColor: '#15803d',
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appliedBtn: {
    backgroundColor: '#86efac',
  },
  applyBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  appliedBtnText: {
    color: '#14532d',
  },
  couponSavedAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 6,
    marginTop: 8,
  },
  couponSavedAlertText: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '700',
    flex: 1,
  },
  trustBadgesRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  trustTile: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 2,
  },
  trustTileTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
  },
  trustTileSub: {
    fontSize: 9,
    color: '#64748b',
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  summaryItemCount: {
    fontSize: 11,
    color: '#64748b',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryRowLabel: {
    fontSize: 12,
    color: '#475569',
  },
  summaryRowVal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  summaryRowLabelGreen: {
    fontSize: 12,
    color: '#15803d',
    fontWeight: '700',
  },
  summaryRowValGreen: {
    fontSize: 13,
    fontWeight: '800',
    color: '#15803d',
  },
  deliveryDistNote: {
    fontSize: 10,
    color: '#94a3b8',
  },
  oldDeliveryFee: {
    fontSize: 11,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  freeDeliveryText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  dividerDashed: {
    borderBottomWidth: 1,
    borderBottomColor: '#cbd5e1',
    borderStyle: 'dashed',
    marginVertical: 10,
  },
  totalPayableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalPayableLabel: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  totalPayableMr: {
    fontSize: 10,
    color: '#64748b',
  },
  totalPayableAmount: {
    fontSize: 22,
    fontWeight: '900',
    color: '#15803d',
  },
  savingsBanner: {
    backgroundColor: '#dcfce7',
    borderRadius: 8,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  savingsBannerText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
    flex: 1,
  },
  continueShoppingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginBottom: 6,
  },
  continueShoppingText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  toggleEmptyPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    marginBottom: 20,
  },
  toggleEmptyPreviewText: {
    fontSize: 11,
    color: '#64748b',
  },
  stickyCheckoutBar: {
    position: 'absolute',
    bottom: 64, // Positioned right above the bottom navigation bar
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 10,
  },
  checkoutTotalCol: {
    minWidth: 90,
  },
  checkoutTotalLabel: {
    fontSize: 9,
    color: '#64748b',
    fontWeight: '700',
  },
  checkoutTotalAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: '#15803d',
  },
  checkoutSavedNote: {
    fontSize: 10,
    color: '#16a34a',
    fontWeight: '700',
  },
  proceedCheckoutBtn: {
    flex: 1,
    marginLeft: 14,
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  proceedCheckoutText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#ffffff',
  },
});
