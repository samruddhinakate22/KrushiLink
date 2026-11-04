import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';
import { nurseryCart, NurseryCartItem } from '@/services/nurseryCartService';
import { apiService } from '@/services/apiService';

interface FarmerNurseryCartViewProps {
  onBack: () => void;
  onNavigate: (screen: string, params?: any) => void;
}

export const FarmerNurseryCartView: React.FC<FarmerNurseryCartViewProps> = ({
  onBack,
  onNavigate,
}) => {
  const { user, language, setLanguage } = useAuth();
  const [items, setItems] = useState<NurseryCartItem[]>(nurseryCart.getItems());
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>(
    nurseryCart.getFulfillmentOption()
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const unsub = nurseryCart.subscribe((cartItems) => {
      setItems(cartItems);
      setFulfillment(nurseryCart.getFulfillmentOption());
    });
    return unsub;
  }, []);

  const summary = nurseryCart.getSummary();

  const handleUpdateTrays = (id: string | number, currentTrays: number, delta: number) => {
    const newTrays = currentTrays + delta;
    if (newTrays <= 0) {
      handleRemoveItem(id);
    } else {
      nurseryCart.updateTrays(id, newTrays);
    }
  };

  const handleRemoveItem = (id: string | number) => {
    Alert.alert('काढून टाका', 'हे रोप कार्टमधून काढून टाकायचे का?', [
      { text: 'रद्द करा', style: 'cancel' },
      {
        text: 'काढून टाका',
        style: 'destructive',
        onPress: () => nurseryCart.removeItem(id),
      },
    ]);
  };

  const handleClearCart = () => {
    Alert.alert('कार्ट रिकामी करा', 'सर्व रोपे कार्टमधून काढून टाकायची का?', [
      { text: 'रद्द करा', style: 'cancel' },
      {
        text: 'होय, रिकामी करा',
        style: 'destructive',
        onPress: () => nurseryCart.clearCart(),
      },
    ]);
  };

  const handleFulfillmentChange = (option: 'pickup' | 'delivery') => {
    setFulfillment(option);
    nurseryCart.setFulfillmentOption(option);
  };

  const handleProceedCheckout = async () => {
    if (items.length === 0) {
      Alert.alert('कार्ट रिकामी आहे', 'कृपया आधी रोपे निवडा.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Synchronize in SQLite orders table in real time
      const primaryItem = items[0];
      const createdOrder = await apiService.createOrder({
        user_id: user?.id || 1,
        nursery_id: 'sahyadri-hitech-nursery',
        crop_name: primaryItem.name,
        variety: `${items.length} Varieties (${summary.totalTrays} Trays)`,
        quantity: summary.totalSeedlings,
        price_per_unit: Number((summary.subtotal / (summary.totalSeedlings || 1)).toFixed(2)),
        total_amount: summary.totalOrderValue,
        delivery_address:
          fulfillment === 'pickup'
            ? 'रोपवाटिका थेट गेट पिकअप (Self Gate Pickup) - Saykheda Road, Nashik'
            : (user?.address || 'दिंडोरी शिवार, नाशिक'),
        delivery_district: user?.district || 'Nashik',
        contact_phone: user?.phone || '9822145670',
        status: 'Token Paid - Pending Gate Pickup',
        expected_delivery: '24 June 2024',
      });

      // Navigate to dedicated Nursery Checkout screen (Matching exact design)
      onNavigate('farmer_nursery_checkout', {
        fulfillment,
        createdOrderId: createdOrder?.id,
      });
    } catch (e: any) {
      console.warn('Checkout save fallback', e);
      // Fallback navigation to Nursery Checkout
      onNavigate('farmer_nursery_checkout', {
        fulfillment,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Header App Bar */}
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>

        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>
            रोपवाटिका बुकिंग कार्ट <Text style={styles.headerCartPill}>(Cart)</Text>
          </Text>
          <Text style={styles.headerSub}>सह्याद्री हाय-टेक ॲग्रो रोपवाटिका</Text>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            style={styles.langPill}
            onPress={() => setLanguage(language === 'mr' ? 'en' : 'mr')}
            activeOpacity={0.7}
          >
            <Text style={styles.langPillText}>A/अ मराठी</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.trashBtn} onPress={handleClearCart} activeOpacity={0.7}>
            <Ionicons name="trash-outline" size={20} color="#64748b" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Nursery Header Card */}
        <View style={styles.nurseryCard}>
          <View style={styles.nurseryIconBox}>
            <Ionicons name="leaf" size={16} color="#15803d" />
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.nurseryName}>सह्याद्री हाय-टेक ॲग्रो रोपवाटिका</Text>
            <Text style={styles.nurserySub}>Sahyadri Hi-Tech Agro Nursery</Text>
            <View style={styles.nurseryBadgeRow}>
              <View style={styles.certPill}>
                <Ionicons name="shield-checkmark" size={11} color="#15803d" style={{ marginRight: 3 }} />
                <Text style={styles.certPillText}>महा-कृषी प्रमाणित • #MH-NSK-2021-0842</Text>
              </View>
            </View>
            <View style={styles.nurseryDistRow}>
              <Ionicons name="location" size={13} color="#64748b" style={{ marginRight: 4 }} />
              <Text style={styles.nurseryDistText}>दिंडोरी रोड, म्हसरूळ, जि. नाशिक • ४.२ किमी अंतर</Text>
            </View>
            <View style={styles.singleSourceRow}>
              <Ionicons name="cube-outline" size={13} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={styles.singleSourceText}>
                सर्व निवडलेली रोपे एकाच रोपवाटिकेतून थेट उपलब्ध व तयार आहेत.
              </Text>
            </View>
          </View>
        </View>

        {/* Verification Status Banner */}
        <View style={styles.verifiedBanner}>
          <Ionicons name="shield-checkmark" size={18} color="#15803d" style={{ marginRight: 8, marginTop: 1 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.verifiedBannerTitle}>
              किंमत व साठा पडताळणी पूर्ण <Text style={styles.verifiedSub}>[Live Stock & Rates Verified ✓]</Text>
            </Text>
            <Text style={styles.verifiedBannerText}>
              सर्व वाणांचा साठा उपलब्ध आहे. दर आणि ट्रे संख्या रोपवाटिकेच्या नियमांनुसार वैध ठरवली आहे.
            </Text>
          </View>
        </View>

        {/* Order Items Section */}
        <View style={styles.itemsSectionHeader}>
          <Text style={styles.itemsSectionTitle}>
            निवडलेली रोपे व वाण ({items.length})
          </Text>
          <Text style={styles.itemsSectionTrays}>[एकूण {summary.totalTrays} ट्रे]</Text>
        </View>

        {items.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="cart-outline" size={48} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>आपली बुकिंग कार्ट रिकामी आहे</Text>
            <TouchableOpacity
              style={styles.sampleRestoreBtn}
              onPress={() => nurseryCart.resetToSample()}
            >
              <Text style={styles.sampleRestoreBtnText}>+ नमुना रोपे जोडा (Restore)</Text>
            </TouchableOpacity>
          </View>
        ) : (
          items.map((item) => (
            <View key={item.id} style={styles.itemCard}>
              <View style={styles.itemRow}>
                <Image source={{ uri: item.image_url }} style={styles.itemImage} />
                <View style={styles.itemInfo}>
                  <View style={styles.itemHeaderLine}>
                    <Text style={styles.itemName}>{item.name_mr}</Text>
                    <TouchableOpacity
                      onPress={() => handleRemoveItem(item.id)}
                      activeOpacity={0.7}
                      style={{ padding: 4 }}
                    >
                      <Ionicons name="trash-outline" size={16} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.itemSub}>{item.sub_name}</Text>
                  <Text style={styles.itemAge}>{item.age_info}</Text>

                  <View style={styles.itemRateRow}>
                    <Text style={styles.itemSeedlingRate}>
                      ₹{item.price_per_seedling.toFixed(2)} <Text style={styles.itemPerUnit}>/रोप</Text>
                    </Text>
                    <Text style={styles.itemTrayRate}>
                      (₹{item.price_per_tray.toFixed(2)} प्रति ट्रे)
                    </Text>
                  </View>

                  {/* Stepper Row */}
                  <View style={styles.stepperRow}>
                    <TouchableOpacity
                      style={styles.stepBtnMinus}
                      onPress={() => handleUpdateTrays(item.id, item.trays, -1)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="remove" size={16} color="#0f172a" />
                    </TouchableOpacity>

                    <View style={styles.stepCountBox}>
                      <Text style={styles.stepCountText}>{item.trays} ट्रे</Text>
                      <Text style={styles.stepCountSub}>({item.total_seedlings.toLocaleString()} रोपे)</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.stepBtnPlus}
                      onPress={() => handleUpdateTrays(item.id, item.trays, 1)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="add" size={16} color="#ffffff" />
                    </TouchableOpacity>
                  </View>

                  {/* Line Total & Token Row */}
                  <View style={styles.lineTotalRow}>
                    <Text style={styles.lineTotalText}>
                      लाइन एकूण रक्कम: <Text style={styles.boldAmount}>₹{item.line_total.toFixed(2)}</Text>
                    </Text>
                    <Text style={styles.lineTokenText}>
                      टोकन २०%: ₹{item.token_advance.toFixed(2)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))
        )}

        {/* Fulfillment Options */}
        <View style={styles.fulfillmentSection}>
          <View style={styles.fulfillmentHeader}>
            <Ionicons name="car-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.fulfillmentTitle}>डिलिव्हरी किंवा पिकअप पर्याय</Text>
            <Text style={styles.fulfillmentEn}>Fulfillment</Text>
          </View>

          <TouchableOpacity
            style={[styles.radioCard, fulfillment === 'pickup' && styles.radioCardActive]}
            onPress={() => handleFulfillmentChange('pickup')}
            activeOpacity={0.8}
          >
            <View style={styles.radioHeader}>
              <Ionicons
                name={fulfillment === 'pickup' ? 'radio-button-on' : 'radio-button-off'}
                size={18}
                color={fulfillment === 'pickup' ? '#15803d' : '#94a3b8'}
                style={{ marginRight: 8 }}
              />
              <Text style={styles.radioTitle}>रोपवाटिका थेट गेट पिकअप (Self Gate Pickup)</Text>
              <View style={styles.freeBadge}>
                <Text style={styles.freeBadgeText}>मोफत</Text>
              </View>
            </View>
            <Text style={styles.radioDesc}>
              २४ जून पासून पिकअप सज्ज. शेतकरी स्वतः उपस्थित राहून ट्रे मुळांची सशक्तता तपासून सुरक्षित नेऊ शकतात.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.radioCard, fulfillment === 'delivery' && styles.radioCardActive]}
            onPress={() => handleFulfillmentChange('delivery')}
            activeOpacity={0.8}
          >
            <View style={styles.radioHeader}>
              <Ionicons
                name={fulfillment === 'delivery' ? 'radio-button-on' : 'radio-button-off'}
                size={18}
                color={fulfillment === 'delivery' ? '#15803d' : '#94a3b8'}
                style={{ marginRight: 8 }}
              />
              <Text style={styles.radioTitle}>शेत बांधावर टेम्पो डिलिव्हरी (Farm Delivery)</Text>
              <View style={styles.rateBadge}>
                <Text style={styles.rateBadgeText}>₹५००.००</Text>
              </View>
            </View>
            <Text style={styles.radioDesc}>
              किमान ५,००० रोपे वातानुकूलित, नाशिक व दिंडोरी परिसरात थेट शेतात पोहोच वाहन व्यवस्था.
            </Text>
          </TouchableOpacity>
        </View>

        {/* Refundable Tray Security Deposit */}
        <View style={styles.depositCard}>
          <View style={styles.depositHeader}>
            <Ionicons name="refresh-circle" size={18} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.depositTitle}>प्रो-ट्रे अनामत सुरक्षा ठेव</Text>
            <Text style={styles.depositAmount}>₹{summary.trayDeposit.toFixed(2)}</Text>
          </View>
          <Text style={styles.depositSubText}>
            रिकामे प्रो-ट्रे अनामत ठेव: ₹२० प्रति ट्रे (एकूण {summary.totalTrays} ट्रे = ₹{summary.trayDeposit.toFixed(2)})
          </Text>
          <View style={styles.depositRefundNote}>
            <Ionicons name="checkmark-circle-outline" size={14} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.depositRefundText}>
              रोपे शेतात लावून रिकामे ट्रे सुरक्षित परत केल्यास ₹{summary.trayDeposit} ची अनामत रक्कम शेतकऱ्यास तत्काळ रोख किंवा बँक खात्यावर परत मिळेल.
            </Text>
          </View>
        </View>

        {/* Cost Breakdown Card */}
        <View style={styles.estimateCard}>
          <View style={styles.estimateHeader}>
            <Ionicons name="receipt-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.estimateTitle}>अंदाजपत्रक व खर्च तपशील</Text>
            <Text style={styles.estimateEn}>Cost Estimate</Text>
          </View>

          <View style={styles.estimateRow}>
            <Text style={styles.estimateLabel}>एकूण रोपे संख्या</Text>
            <Text style={styles.estimateValue}>
              {summary.totalSeedlings.toLocaleString()} रोपे ({summary.totalTrays} प्रो-ट्रे)
            </Text>
          </View>

          <View style={styles.estimateRow}>
            <Text style={styles.estimateLabel}>एकूण मूळ किंमत [Subtotal]</Text>
            <Text style={styles.estimateValue}>₹{summary.subtotal.toFixed(2)}</Text>
          </View>

          <View style={styles.estimateRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.estimateLabel}>प्रो-ट्रे सुरक्षा अनामत </Text>
              <View style={styles.refundablePill}>
                <Text style={styles.refundablePillText}>परत मिळणारी</Text>
              </View>
            </View>
            <Text style={styles.estimateValue}>₹{summary.trayDeposit.toFixed(2)}</Text>
          </View>

          <View style={styles.estimateRow}>
            <Text style={styles.estimateLabel}>
              पिकअप शुल्क ({fulfillment === 'pickup' ? 'Gate Pickup' : 'Farm Delivery'})
            </Text>
            <Text style={styles.estimateValue}>
              {summary.deliveryFee === 0 ? 'मोफत (₹०.००)' : `₹${summary.deliveryFee.toFixed(2)}`}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.orderValueRow}>
            <Text style={styles.orderValueLabel}>एकूण देय रक्कम (Order Value)</Text>
            <Text style={styles.orderValueNumber}>₹{summary.totalOrderValue.toFixed(2)}</Text>
          </View>

          {/* Highlighted Token Callout */}
          <View style={styles.tokenCallout}>
            <View style={styles.tokenCalloutTop}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="lock-closed" size={15} color="#15803d" style={{ marginRight: 6 }} />
                <Text style={styles.tokenCalloutLabel}>फक्त २०% टोकन ॲडव्हान्स (Pay Now)</Text>
              </View>
              <Text style={styles.tokenCalloutAmount}>₹{summary.tokenAdvance.toFixed(2)}</Text>
            </View>
            <Text style={styles.tokenCalloutBalance}>
              रोपवाटिका प्रत्यक्ष पिकअपवेळी देय (८०% + ठेव): ₹{summary.balanceDue.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Stock Guard Notice */}
        <View style={styles.noticeCard}>
          <Ionicons name="information-circle-outline" size={16} color="#64748b" style={{ marginRight: 6 }} />
          <Text style={styles.noticeText}>
            साठा कमी असल्यास किंवा कमाल मर्यादेपेक्षा जास्त संख्या निवडल्यास सिस्टम अलर्ट देईल. रिकाम्या कार्टसाठी 'रोपे निवडा' हा पर्याय उपलब्ध राहील.
          </Text>
        </View>
      </ScrollView>

      {/* Sticky Bottom Checkout Bar */}
      <View style={styles.stickyBottomBar}>
        <View style={styles.bottomSummaryCol}>
          <Text style={styles.bottomTokenText}>
            टोकन ॲडव्हान्स: <Text style={styles.boldGreen}>₹{Math.round(summary.tokenAdvance).toLocaleString()}</Text>
          </Text>
          <Text style={styles.bottomTotalText}>
            एकूण रक्कम: ₹{Math.round(summary.totalOrderValue).toLocaleString()}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={handleProceedCheckout}
          disabled={isSubmitting}
          activeOpacity={0.85}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <>
              <Text style={styles.checkoutBtnText}>चेकआउटकडे जा</Text>
              <Ionicons name="arrow-forward" size={16} color="#ffffff" style={{ marginLeft: 6 }} />
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Farmer Bottom Nav */}
      <FarmerBottomNav
        activeTab="cart"
        onNavigate={(screen) => {
          if (screen === 'categories') {
            onNavigate('nearby_nurseries');
          } else {
            onNavigate(screen);
          }
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6fbf7',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  headerTitleBox: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerCartPill: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  headerSub: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '600',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  langPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  trashBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 90,
  },
  nurseryCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  nurseryIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nurseryName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  nurserySub: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 4,
  },
  nurseryBadgeRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  certPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  certPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  nurseryDistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  nurseryDistText: {
    fontSize: 10,
    color: '#64748b',
  },
  singleSourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  singleSourceText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '600',
    flex: 1,
  },
  verifiedBanner: {
    flexDirection: 'row',
    backgroundColor: '#f0fdf4',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 12,
  },
  verifiedBannerTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#166534',
  },
  verifiedSub: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  verifiedBannerText: {
    fontSize: 10,
    color: '#166534',
    marginTop: 2,
    lineHeight: 14,
  },
  itemsSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  itemsSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  itemsSectionTrays: {
    fontSize: 12,
    color: '#15803d',
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 14,
  },
  sampleRestoreBtn: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  sampleRestoreBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  itemCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  itemRow: {
    flexDirection: 'row',
  },
  itemImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 10,
  },
  itemInfo: {
    flex: 1,
  },
  itemHeaderLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    flex: 1,
  },
  itemSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  itemAge: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '600',
    marginTop: 1,
  },
  itemRateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  itemSeedlingRate: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  itemPerUnit: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '500',
  },
  itemTrayRate: {
    fontSize: 10,
    color: '#64748b',
    marginLeft: 4,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginVertical: 4,
  },
  stepBtnMinus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  stepCountBox: {
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  stepCountText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  stepCountSub: {
    fontSize: 9,
    color: '#64748b',
  },
  stepBtnPlus: {
    backgroundColor: '#15803d',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderTopRightRadius: 7,
    borderBottomRightRadius: 7,
  },
  lineTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  lineTotalText: {
    fontSize: 11,
    color: '#475569',
  },
  boldAmount: {
    fontWeight: '800',
    color: '#0f172a',
  },
  lineTokenText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  fulfillmentSection: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  fulfillmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  fulfillmentTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  fulfillmentEn: {
    fontSize: 10,
    color: '#64748b',
    marginLeft: 6,
  },
  radioCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  radioCardActive: {
    borderColor: '#86efac',
    backgroundColor: '#f0fdf4',
  },
  radioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
    flex: 1,
  },
  freeBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  freeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  rateBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  rateBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#b45309',
  },
  radioDesc: {
    fontSize: 10,
    color: '#475569',
    marginTop: 4,
    lineHeight: 14,
    marginLeft: 26,
  },
  depositCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  depositHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  depositTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    flex: 1,
  },
  depositAmount: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  depositSubText: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 8,
  },
  depositRefundNote: {
    flexDirection: 'row',
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 6,
    alignItems: 'flex-start',
  },
  depositRefundText: {
    fontSize: 10,
    color: '#166534',
    flex: 1,
    lineHeight: 14,
  },
  estimateCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  estimateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  estimateTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  estimateEn: {
    fontSize: 10,
    color: '#64748b',
    marginLeft: 6,
  },
  estimateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  estimateLabel: {
    fontSize: 11,
    color: '#475569',
  },
  estimateValue: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  refundablePill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  refundablePillText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#15803d',
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 8,
  },
  orderValueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  orderValueLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  orderValueNumber: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
  },
  tokenCallout: {
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  tokenCalloutTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  tokenCalloutLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  tokenCalloutAmount: {
    fontSize: 15,
    fontWeight: '900',
    color: '#15803d',
  },
  tokenCalloutBalance: {
    fontSize: 10,
    color: '#166534',
    fontWeight: '600',
  },
  noticeCard: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  noticeText: {
    fontSize: 10,
    color: '#64748b',
    flex: 1,
    lineHeight: 14,
  },
  stickyBottomBar: {
    position: 'absolute',
    bottom: 56,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#cbd5e1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  bottomSummaryCol: {
    flex: 1,
  },
  bottomTokenText: {
    fontSize: 12,
    color: '#0f172a',
  },
  boldGreen: {
    fontSize: 14,
    fontWeight: '900',
    color: '#15803d',
  },
  bottomTotalText: {
    fontSize: 10,
    color: '#64748b',
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  checkoutBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
});
