import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { CropItem } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';

interface ReviewBookingViewProps {
  crop: CropItem;
  onBack: () => void;
  onProceedToPayment: (bookingData: any) => void;
}

export const ReviewBookingView: React.FC<ReviewBookingViewProps> = ({
  crop,
  onBack,
  onProceedToPayment,
}) => {
  const { user } = useAuth();
  const minQty = crop.min_order_qty || 50;
  const [quantity, setQuantity] = useState<string>(String(minQty));
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [taluka, setTaluka] = useState<string>('');
  const [district, setDistrict] = useState<string>(user?.district || 'Nashik');
  const [contactPhone, setContactPhone] = useState<string>(user?.phone || '');
  const [plantingDate, setPlantingDate] = useState<string>('Within 7-10 Days');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const numQty = parseInt(quantity, 10) || 0;
  const unitPrice = crop.discount_price || crop.price_per_plant;
  const baseCost = numQty * unitPrice;
  const packagingFee = Math.round(numQty * 0.5);
  const insuranceFee = Math.round(numQty * 0.3);
  const totalAmount = baseCost + packagingFee + insuranceFee;
  const advanceEscrow20 = Math.round(totalAmount * 0.2);
  const balanceOnDelivery = totalAmount - advanceEscrow20;

  const handlePhoneChange = (text: string) => {
    setErrorMessage('');
    const digits = text.replace(/\D/g, '').slice(0, 10);
    setContactPhone(digits);
  };

  const handleProceed = () => {
    setErrorMessage('');

    if (numQty < minQty) {
      setErrorMessage(`Minimum order quantity for this certified cultivar is ${minQty} saplings.`);
      return;
    }

    if (numQty > crop.available_quantity) {
      setErrorMessage(`Only ${crop.available_quantity.toLocaleString()} saplings currently available in nursery stock.`);
      return;
    }

    if (!deliveryAddress.trim()) {
      setErrorMessage('Please enter your farm / delivery address.');
      return;
    }

    if (!contactPhone || contactPhone.length !== 10) {
      setErrorMessage('Please enter a strictly 10-digit mobile number for transit driver coordination.');
      return;
    }

    onProceedToPayment({
      crop,
      quantity: numQty,
      unitPrice,
      totalAmount,
      advanceEscrow20,
      balanceOnDelivery,
      deliveryAddress: `${deliveryAddress.trim()}, ${taluka.trim() ? `${taluka.trim()}, ` : ''}${district.trim()}`,
      deliveryDistrict: district.trim(),
      contactPhone: contactPhone.trim(),
      plantingDate,
    });
  };

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title="Review Booking" subtitle="Quantity & Cost Calculator" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Crop Summary Card */}
        <View style={styles.cropCard}>
          <View style={styles.cropHeader}>
            <View>
              <Text style={styles.cropName}>{crop.name}</Text>
              <Text style={styles.varietyName}>Variety: {crop.variety}</Text>
              <Text style={styles.nurseryName}>Nursery: {crop.nursery_name} ({crop.nursery_district})</Text>
            </View>
            <View style={styles.gradeBadge}>
              <Text style={styles.gradeText}>{crop.root_health_grade}</Text>
            </View>
          </View>

          <View style={styles.cropPriceRow}>
            <Text style={styles.priceUnitLabel}>Unit Rate:</Text>
            <Text style={styles.priceUnitVal}>₹{unitPrice} / sapling</Text>
          </View>
        </View>

        {/* Quantity Calculator */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Sapling Quantity (संख्या)</Text>
          <Text style={styles.sectionSub}>Min. order {minQty} saplings • Max. {crop.available_quantity.toLocaleString()}</Text>

          {/* Stepper / Input */}
          <View style={styles.qtyRow}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => {
                if (numQty > minQty) {
                  setQuantity(String(Math.max(minQty, numQty - 50)));
                }
              }}
            >
              <Ionicons name="remove" size={20} color="#064e3b" />
            </TouchableOpacity>

            <TextInput
              style={styles.qtyInput}
              keyboardType="number-pad"
              value={quantity}
              onChangeText={(t) => {
                setErrorMessage('');
                setQuantity(t.replace(/[^0-9]/g, ''));
              }}
            />

            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => {
                if (numQty < crop.available_quantity) {
                  setQuantity(String(numQty + 50));
                }
              }}
            >
              <Ionicons name="add" size={20} color="#064e3b" />
            </TouchableOpacity>
          </View>

          {/* Quick Quantity Chips */}
          <View style={styles.presetChips}>
            {[100, 250, 500, 1000].map((preset) => (
              <TouchableOpacity
                key={preset}
                style={[styles.presetChip, numQty === preset && styles.presetChipActive]}
                onPress={() => setQuantity(String(preset))}
              >
                <Text style={[styles.presetChipText, numQty === preset && styles.presetChipTextActive]}>
                  {preset} pcs
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Delivery Farm Address */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Farm Delivery Details</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Farm / Village Address *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Gut No. 42, Near Canal, Pimpalgaon"
              placeholderTextColor="#94a3b8"
              value={deliveryAddress}
              onChangeText={(t) => {
                setErrorMessage('');
                setDeliveryAddress(t);
              }}
            />
          </View>

          <View style={styles.rowFields}>
            <View style={[styles.fieldGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Taluka (तालुका)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Niphad"
                placeholderTextColor="#94a3b8"
                value={taluka}
                onChangeText={setTaluka}
              />
            </View>

            <View style={[styles.fieldGroup, { flex: 1 }]}>
              <Text style={styles.label}>District</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Nashik"
                placeholderTextColor="#94a3b8"
                value={district}
                onChangeText={setDistrict}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Driver Contact Phone (Strict 10 Digits) *</Text>
            <View style={styles.phoneBox}>
              <Text style={styles.flag}>🇮🇳 +91</Text>
              <TextInput
                style={styles.phoneInput}
                placeholder="9876543210"
                placeholderTextColor="#94a3b8"
                keyboardType="number-pad"
                maxLength={10}
                value={contactPhone}
                onChangeText={handlePhoneChange}
              />
              <Text style={styles.counterText}>{contactPhone.length}/10</Text>
            </View>
          </View>
        </View>

        {/* Cost Breakdown with Escrow */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Financial Summary & Escrow Protection</Text>

          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Saplings Base Cost ({numQty} × ₹{unitPrice})</Text>
            <Text style={styles.breakdownVal}>₹{baseCost.toLocaleString()}</Text>
          </View>

          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Aerated Packaging & Root Cushioning</Text>
            <Text style={styles.breakdownVal}>₹{packagingFee.toLocaleString()}</Text>
          </View>

          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Climate Transit Damage Insurance</Text>
            <Text style={styles.breakdownVal}>₹{insuranceFee.toLocaleString()}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.breakdownRowTotal}>
            <Text style={styles.totalLabel}>Total Estimated Price</Text>
            <Text style={styles.totalAmount}>₹{totalAmount.toLocaleString()}</Text>
          </View>

          {/* 20% Escrow Advance Pill */}
          <View style={styles.escrowCard}>
            <View style={styles.escrowHeader}>
              <Ionicons name="shield-checkmark" size={16} color="#15803d" />
              <Text style={styles.escrowTitle}>20% Govt. Escrow Advance Required</Text>
            </View>
            <Text style={styles.escrowDesc}>
              You pay only <Text style={styles.escrowBold}>₹{advanceEscrow20.toLocaleString()}</Text> now.
              The remaining <Text style={styles.escrowBold}>₹{balanceOnDelivery.toLocaleString()}</Text> is paid upon root health verification at your farm.
            </Text>
          </View>
        </View>

        {/* Error Banner */}
        {errorMessage ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color="#dc2626" />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Bottom Proceed Action */}
        <TouchableOpacity
          style={styles.proceedBtn}
          onPress={handleProceed}
          activeOpacity={0.85}
        >
          <Text style={styles.proceedBtnText}>
            Proceed to Escrow Advance (₹{advanceEscrow20.toLocaleString()})
          </Text>
          <Ionicons name="arrow-forward" size={18} color="#ffffff" />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  cropCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cropHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cropName: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0f172a',
  },
  varietyName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803d',
    marginTop: 2,
  },
  nurseryName: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  gradeBadge: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  gradeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#107c41',
  },
  cropPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 8,
  },
  priceUnitLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  priceUnitVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#064e3b',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 12,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginVertical: 6,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ecfdf5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#a7f3d0',
  },
  qtyInput: {
    fontSize: 24,
    fontWeight: '900',
    color: '#064e3b',
    textAlign: 'center',
    minWidth: 100,
    backgroundColor: '#f8fafc',
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  presetChips: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  presetChip: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  presetChipActive: {
    backgroundColor: '#dcfce7',
    borderWidth: 1,
    borderColor: '#107c41',
  },
  presetChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  presetChipTextActive: {
    color: '#15803d',
    fontWeight: '800',
  },
  fieldGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0f172a',
    backgroundColor: '#ffffff',
  },
  rowFields: {
    flexDirection: 'row',
  },
  phoneBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#ffffff',
  },
  flag: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginRight: 6,
  },
  phoneInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0f172a',
  },
  counterText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  breakdownLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  breakdownVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1e293b',
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 8,
  },
  breakdownRowTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: '#064e3b',
  },
  escrowCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  escrowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  escrowTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#166534',
  },
  escrowDesc: {
    fontSize: 11,
    color: '#334155',
    lineHeight: 16,
  },
  escrowBold: {
    fontWeight: '800',
    color: '#065f46',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    padding: 10,
    borderRadius: 10,
    gap: 6,
  },
  errorText: {
    fontSize: 12,
    color: '#dc2626',
    fontWeight: '600',
  },
  proceedBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    shadowColor: '#107c41',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  proceedBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
});
