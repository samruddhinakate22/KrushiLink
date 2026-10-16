import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Share,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '@/context/CartContext';

interface FarmerProductDetailsViewProps {
  productId?: string | number;
  productName?: string;
  onNavigate: (screen: string, params?: any) => void;
  onBack: () => void;
}

export const FarmerProductDetailsView: React.FC<FarmerProductDetailsViewProps> = ({
  productId = 'prod-mahyco-cotton-450g',
  productName = 'Mahyco Bollgard II Cotton Seeds 450g',
  onNavigate,
  onBack,
}) => {
  const { addToCart, totalCount } = useCart();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedPackIndex, setSelectedPackIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  const images = [
    'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1592417817098-8f3d6eb2252a?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
  ];

  const packOptions = [
    {
      id: 'pack-450g',
      title: '450g Pack (₹850)',
      sub: 'Standard Acre Dose (1 एकर प्रमाण)',
      price: 850,
      originalPrice: 950,
      badge: 'Popular',
    },
    {
      id: 'pack-900g',
      title: '900g Twin Pack (₹1,650)',
      sub: 'Save ₹50 extra',
      price: 1650,
      originalPrice: 1900,
      badge: '₹1,650',
    },
    {
      id: 'pack-45kg',
      title: '4.5kg Bag (Bulk - 10 Packs)',
      sub: 'For 10 acres farming',
      price: 8100,
      originalPrice: 9500,
      badge: '₹8,100',
    },
  ];

  const currentPack = packOptions[selectedPackIndex];
  const totalPrice = currentPack.price * quantity;

  const showToast = (msg: string) => {
    setAddedToast(msg);
    setTimeout(() => {
      setAddedToast(null);
    }, 2500);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Buy certified Mahyco Bollgard II Cotton Seeds on KrushiLink for ₹${currentPack.price}!`,
      });
    } catch {}
  };

  const handleCallSeller = () => {
    Linking.openURL('tel:9822012345').catch(() => {
      Alert.alert('Seller Contact', 'Calling Patil Krushi Seva Kendra: +91 98220 12345');
    });
  };

  const handleAddToCartCurrent = () => {
    addToCart({
      id: `${productId}-${currentPack.id}`,
      name: `Mahyco Bollgard II Cotton Seeds (${currentPack.title.split(' ')[0]})`,
      price: currentPack.price,
      original_price: currentPack.originalPrice,
      pack_size: currentPack.title,
      shop_name: 'Patil Krushi Seva Kendra',
      quantity: quantity,
      image_url: images[0],
    });
    showToast(`✓ Added ${quantity} pack(s) to Cart!`);
  };

  const handleBuyNow = () => {
    handleAddToCartCurrent();
    onNavigate('cart');
  };

  return (
    <View style={styles.container}>
      {/* Toast Notification */}
      {addedToast ? (
        <View style={styles.toastCard}>
          <Ionicons name="checkmark-circle" size={18} color="#ffffff" style={{ marginRight: 6 }} />
          <Text style={styles.toastText}>{addedToast}</Text>
        </View>
      ) : null}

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
            <Text style={styles.headerTitle}>Product Details</Text>
            <Text style={styles.headerSubtitle}>उत्पादन तपशील</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={handleShare} activeOpacity={0.7}>
            <Ionicons name="share-social-outline" size={20} color="#1e293b" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => setIsWishlisted(!isWishlisted)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isWishlisted ? 'heart' : 'heart-outline'}
              size={22}
              color={isWishlisted ? '#ef4444' : '#1e293b'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => onNavigate('cart')}
            activeOpacity={0.7}
          >
            <Ionicons name="cart-outline" size={22} color="#1e293b" />
            {totalCount > 0 ? (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{totalCount}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Verification Banners */}
        <View style={styles.verificationRow}>
          <View style={styles.genuineBadge}>
            <Ionicons name="shield-checkmark" size={13} color="#15803d" />
            <Text style={styles.genuineBadgeText}>100% Genuine Seed / अस्सल बियाणे</Text>
          </View>
          <View style={styles.subsidyBadge}>
            <Ionicons name="ribbon-outline" size={13} color="#92400e" />
            <Text style={styles.subsidyBadgeText}>Govt Subsidy</Text>
          </View>
        </View>

        {/* Image Gallery */}
        <View style={styles.imageGalleryCard}>
          <View style={styles.mainImageWrap}>
            <Image source={{ uri: images[activeImageIndex] }} style={styles.mainImage} />
            <View style={styles.bchBadge}>
              <Text style={styles.bchBadgeText}>BCH Certified</Text>
            </View>
            <View style={styles.counterBadge}>
              <Text style={styles.counterBadgeText}>{activeImageIndex + 1}/4</Text>
            </View>
          </View>

          {/* Thumbnails */}
          <View style={styles.thumbnailsRow}>
            {images.map((img, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.thumbnailWrap, activeImageIndex === idx && styles.thumbnailActive]}
                onPress={() => setActiveImageIndex(idx)}
                activeOpacity={0.8}
              >
                <Image source={{ uri: img }} style={styles.thumbnailImg} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Brand & Title Info */}
        <View style={styles.infoSection}>
          <View style={styles.brandPillRow}>
            <View>
              <Text style={styles.brandName}>MAHYCO</Text>
              <Text style={styles.hybridType}>Bollgard II Cotton Hybrid Seeds (C3)</Text>
            </View>
            <View style={styles.kisanFirstPill}>
              <Ionicons name="checkmark-circle" size={12} color="#15803d" />
              <Text style={styles.kisanFirstText}>Kisan First</Text>
            </View>
          </View>

          <Text style={styles.productTitle}>
            Mahyco Bollgard II Cotton Seeds 450g (MRC 7351 BG-II)
          </Text>
          <Text style={styles.productSubtitleMarathi}>
            माहिती: बियाणे 1 एकराची तयारी + उच्च उत्पादन वाण
          </Text>

          <View style={styles.ratingsRow}>
            <View style={styles.starPill}>
              <Text style={styles.starText}>4.8 ★</Text>
            </View>
            <Text style={styles.reviewsCountText}>182 reviews</Text>
            <View style={styles.verifiedDotRow}>
              <View style={styles.greenDot} />
              <Text style={styles.verifiedLabel}>Kisan Verified</Text>
            </View>
          </View>

          {/* Price Block */}
          <View style={styles.priceCard}>
            <View style={styles.priceRow}>
              <Text style={styles.mainPrice}>₹{currentPack.price}</Text>
              <Text style={styles.originalPrice}>₹{currentPack.originalPrice}</Text>
              <View style={styles.discountPill}>
                <Text style={styles.discountPillText}>10% OFF / ₹100 बचत</Text>
              </View>
            </View>
            <Text style={styles.taxSubtext}>incl. all taxes (GST 0%)</Text>

            <View style={styles.stockAlertPill}>
              <View style={styles.greenPulseDot} />
              <Text style={styles.stockAlertText}>
                In Stock (उपलब्ध) • 16 packets left at selected dealer
              </Text>
            </View>
          </View>
        </View>

        {/* Pack Size Selector */}
        <View style={styles.packSection}>
          <Text style={styles.sectionHeading}>Select Pack Size / पॅकेट आकार निवडा</Text>
          <View style={styles.packList}>
            {packOptions.map((pack, idx) => {
              const isSelected = selectedPackIndex === idx;
              return (
                <TouchableOpacity
                  key={pack.id}
                  style={[styles.packCard, isSelected && styles.packCardSelected]}
                  onPress={() => setSelectedPackIndex(idx)}
                  activeOpacity={0.8}
                >
                  <View style={styles.packLeftRow}>
                    <Ionicons
                      name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                      size={20}
                      color={isSelected ? '#15803d' : '#94a3b8'}
                      style={{ marginRight: 10 }}
                    />
                    <View>
                      <Text style={[styles.packTitle, isSelected && styles.packTitleSelected]}>
                        {pack.title}
                      </Text>
                      <Text style={styles.packSubtitle}>{pack.sub}</Text>
                    </View>
                  </View>
                  <View style={[styles.packBadge, isSelected && styles.packBadgeSelected]}>
                    <Text style={[styles.packBadgeText, isSelected && styles.packBadgeTextSelected]}>
                      {pack.badge}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Quantity Selector */}
        <View style={styles.quantitySection}>
          <View>
            <Text style={styles.sectionHeading}>Quantity (नग)</Text>
            <Text style={styles.quantityQuotaText}>Max 10 packs per farmer quota</Text>
          </View>

          <View style={styles.stepperBox}>
            <TouchableOpacity
              style={styles.stepperBtn}
              onPress={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
            >
              <Ionicons name="remove" size={18} color={quantity <= 1 ? '#cbd5e1' : '#0f172a'} />
            </TouchableOpacity>

            <View style={styles.stepperCountWrap}>
              <Text style={styles.stepperCountText}>{quantity}</Text>
            </View>

            <TouchableOpacity
              style={styles.stepperBtn}
              onPress={() => setQuantity((q) => Math.min(10, q + 1))}
              disabled={quantity >= 10}
            >
              <Ionicons name="add" size={18} color={quantity >= 10 ? '#cbd5e1' : '#0f172a'} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Delivery & Pickup Info */}
        <View style={styles.deliveryCard}>
          <View style={styles.deliveryHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="car-outline" size={16} color="#0f172a" />
              <Text style={styles.deliverToText}>
                Deliver to / वितरण पत्ता: <Text style={{ fontWeight: '800' }}>Niphad, Nashik 422303</Text>
              </Text>
            </View>
            <TouchableOpacity onPress={() => onNavigate('saved_locations')}>
              <Text style={styles.changeLinkText}>Change</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.deliveryOptionRow}>
            <Ionicons name="flash" size={15} color="#15803d" />
            <View style={{ flex: 1 }}>
              <Text style={styles.deliveryTitle}>Tomorrow by 2:00 PM</Text>
              <Text style={styles.deliveryDesc}>Express Agri Rural Delivery direct to farm</Text>
            </View>
          </View>

          <View style={styles.deliveryOptionRow}>
            <Ionicons name="storefront" size={15} color="#15803d" />
            <View style={{ flex: 1 }}>
              <Text style={styles.deliveryTitle}>Store Pickup Available Today</Text>
              <Text style={styles.deliveryDesc}>
                Pick up from Patil Krushi Seva Kendra (1.4 km away)
              </Text>
            </View>
          </View>

          <View style={styles.payBadgesRow}>
            <View style={styles.payBadge}>
              <Ionicons name="checkmark-circle" size={12} color="#15803d" />
              <Text style={styles.payBadgeText}>Cash on Delivery (COD)</Text>
            </View>
            <View style={styles.payBadge}>
              <Ionicons name="checkmark-circle" size={12} color="#15803d" />
              <Text style={styles.payBadgeText}>Instant UPI / QR</Text>
            </View>
          </View>
        </View>

        {/* Seller Card */}
        <View style={styles.sellerCard}>
          <View style={styles.sellerTopRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={styles.sellerLabelBadge}>
                <Text style={styles.sellerLabelText}>Seller / विक्रेता</Text>
              </View>
              <View style={styles.verifiedDealerPill}>
                <Ionicons name="shield-checkmark" size={11} color="#15803d" />
                <Text style={styles.verifiedDealerText}>Verified Dealer</Text>
              </View>
            </View>
            <View style={styles.ratingBox}>
              <Text style={styles.ratingNumber}>4.8 ★</Text>
              <Text style={styles.ratingReviews}>312 reviews</Text>
            </View>
          </View>

          <Text style={styles.sellerName}>Patil Krushi Seva Kendra</Text>
          <Text style={styles.sellerMarathiSub}>पाटील कृषी सेवा केंद्र • APMC Market</Text>

          <View style={styles.sellerDetailRow}>
            <Ionicons name="location-outline" size={13} color="#64748b" />
            <Text style={styles.sellerDetailText}>
              1.4 km away • Shop No. 14, APMC Market Yard, Niphad
            </Text>
          </View>

          <View style={styles.sellerDetailRow}>
            <Ionicons name="newspaper-outline" size={13} color="#64748b" />
            <Text style={styles.sellerDetailText}>
              Maha Agri License: MH-NSK-SEED-2021-0094
            </Text>
          </View>

          <View style={styles.sellerActionsRow}>
            <TouchableOpacity
              style={styles.viewShopBtn}
              onPress={() => onNavigate('shop_details', { shopId: 'patil-krushi-seva-kendra' })}
              activeOpacity={0.8}
            >
              <Text style={styles.viewShopBtnText}>View Shop / दुकान पहा</Text>
              <Ionicons name="arrow-forward" size={14} color="#15803d" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.callSellerBtn}
              onPress={handleCallSeller}
              activeOpacity={0.8}
            >
              <Ionicons name="call" size={18} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Agronomic Profile & Specs Table */}
        <View style={styles.specsCard}>
          <View style={styles.specsHeaderRow}>
            <Ionicons name="leaf-outline" size={18} color="#15803d" />
            <Text style={styles.specsHeading}>Agronomic Profile &amp; Specs</Text>
          </View>

          <View style={styles.specsTable}>
            <View style={styles.tableRow}>
              <Text style={styles.tableColLeft}>Crop Type</Text>
              <Text style={styles.tableColRight}>Cotton (कापूस / कपाशी)</Text>
            </View>
            <View style={[styles.tableRow, styles.tableRowAlt]}>
              <Text style={styles.tableColLeft}>Variety / Hybrid</Text>
              <Text style={styles.tableColRight}>MRC 7351 BG-II Bollgard</Text>
            </View>
            <View style={styles.tableRow}>
              <Text style={styles.tableColLeft}>Seed Treatment</Text>
              <Text style={styles.tableColRight}>Imidacloprid (Sucking Pest)</Text>
            </View>
            <View style={[styles.tableRow, styles.tableRowAlt]}>
              <Text style={styles.tableColLeft}>Germination Rate</Text>
              <Text style={[styles.tableColRight, { color: '#15803d', fontWeight: '800' }]}>
                ≥ 85% Certified (May 2024)
              </Text>
            </View>
            <View style={styles.tableRow}>
              <Text style={styles.tableColLeft}>Maturity Duration</Text>
              <Text style={styles.tableColRight}>150 - 165 Days</Text>
            </View>
            <View style={[styles.tableRow, styles.tableRowAlt]}>
              <Text style={styles.tableColLeft}>Soil Suitability</Text>
              <Text style={styles.tableColRight}>Medium to Heavy Black Soil</Text>
            </View>
            <View style={styles.tableRow}>
              <Text style={styles.tableColLeft}>Physical Purity</Text>
              <Text style={styles.tableColRight}>98% Pure</Text>
            </View>
          </View>
        </View>

        {/* Sowing Instructions & Chemical Caution */}
        <View style={styles.sowingCard}>
          <View style={styles.sowingHeader}>
            <Ionicons name="compass-outline" size={16} color="#15803d" />
            <Text style={styles.sowingTitle}>Sowing Instructions (पेरणी मार्गदर्शन)</Text>
          </View>

          <Text style={styles.bulletPoint}>
            • <Text style={{ fontWeight: '700' }}>Spacing:</Text> 90 cm x 60 cm or 120 cm x 45 cm based on soil depth.
          </Text>
          <Text style={styles.bulletPoint}>
            • <Text style={{ fontWeight: '700' }}>Refuge Mandate:</Text> Plant non-Bt cotton refuge seeds along borders as per Govt ICAR rules.
          </Text>

          <View style={styles.cautionBox}>
            <Ionicons name="alert-circle" size={18} color="#dc2626" style={{ marginRight: 6 }} />
            <Text style={styles.cautionText}>
              Chemical Caution: Chemically treated seed. Keep away from livestock and children. Wash hands thoroughly.
            </Text>
          </View>
        </View>

        {/* Guarantees */}
        <View style={styles.guaranteeRow}>
          <Ionicons name="refresh-circle-outline" size={20} color="#15803d" />
          <View style={{ flex: 1 }}>
            <Text style={styles.guaranteeTitle}>7-Day Replacement Guarantee</Text>
            <Text style={styles.guaranteeSub}>Applicable for unsealed damaged pouches</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.reportRow} activeOpacity={0.7}>
          <Ionicons name="information-circle-outline" size={16} color="#64748b" />
          <Text style={styles.reportText}>Report inaccurate listing / चुकीची माहिती नोंदवा</Text>
        </TouchableOpacity>

        {/* Frequently Bought Together */}
        <View style={styles.fbtSection}>
          <View style={styles.fbtHeader}>
            <Text style={styles.fbtTitle}>Frequently Bought Together</Text>
            <Text style={styles.fbtSubMarathi}>वारंवार एकत्र</Text>
          </View>

          <View style={styles.fbtCardsRow}>
            {/* Companion 1: Nano DAP */}
            <View style={styles.fbtCard}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
                }}
                style={styles.fbtImg}
              />
              <Text style={styles.fbtBrand}>IFFCO</Text>
              <Text style={styles.fbtProdName} numberOfLines={2}>
                Nano DAP 500ml
              </Text>
              <Text style={styles.fbtProdMr}>डीएपी द्रव खत</Text>
              <Text style={styles.fbtPrice}>₹600</Text>
              <TouchableOpacity
                style={styles.fbtAddBtn}
                onPress={() => {
                  addToCart({
                    id: 'prod-iffco-nano-dap-500ml',
                    name: 'IFFCO Nano DAP Liquid 500ml',
                    price: 600,
                    original_price: 650,
                    pack_size: '500ml Bottle',
                    shop_name: 'Patil Krushi Seva Kendra',
                    image_url:
                      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
                  });
                  showToast('✓ Added IFFCO Nano DAP to cart!');
                }}
              >
                <Ionicons name="add" size={14} color="#15803d" />
                <Text style={styles.fbtAddBtnText}>Add / जोडा</Text>
              </TouchableOpacity>
            </View>

            {/* Companion 2: Tafgor 250ml */}
            <View style={styles.fbtCard}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=600&q=80',
                }}
                style={styles.fbtImg}
              />
              <Text style={styles.fbtBrand}>RALLIS TATA</Text>
              <Text style={styles.fbtProdName} numberOfLines={2}>
                Tafgor 250ml
              </Text>
              <Text style={styles.fbtProdMr}>टाफगोर कीटकनाशक</Text>
              <Text style={styles.fbtPrice}>₹290</Text>
              <TouchableOpacity
                style={styles.fbtAddBtn}
                onPress={() => {
                  addToCart({
                    id: 'prod-tata-tafgor-250ml',
                    name: 'Tata Rallis Tafgor Insecticide (250ml)',
                    price: 290,
                    original_price: 330,
                    pack_size: '250ml Bottle',
                    shop_name: 'Patil Krushi Seva Kendra',
                    image_url:
                      'https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=600&q=80',
                  });
                  showToast('✓ Added Tafgor to cart!');
                }}
              >
                <Ionicons name="add" size={14} color="#15803d" />
                <Text style={styles.fbtAddBtnText}>Add / जोडा</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <View style={styles.stickyFooter}>
        <View style={styles.footerPriceCol}>
          <Text style={styles.footerLabel}>Total ({quantity} item)</Text>
          <Text style={styles.footerPrice}>₹{totalPrice}</Text>
        </View>

        <TouchableOpacity
          style={styles.footerCartBtn}
          onPress={handleAddToCartCurrent}
          activeOpacity={0.8}
        >
          <Ionicons name="cart-outline" size={18} color="#15803d" />
          <Text style={styles.footerCartBtnText}>कार्ट</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerBuyNowBtn}
          onPress={handleBuyNow}
          activeOpacity={0.85}
        >
          <Text style={styles.footerBuyNowText}>Buy Now / खरेदी</Text>
          <Ionicons name="arrow-forward" size={16} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  toastCard: {
    position: 'absolute',
    top: 55,
    left: 20,
    right: 20,
    backgroundColor: '#15803d',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 999,
    elevation: 10,
  },
  toastText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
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
  },
  headerSubtitle: {
    fontSize: 10,
    color: '#64748b',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBtn: {
    position: 'relative',
    padding: 4,
  },
  cartBadge: {
    position: 'absolute',
    top: -2,
    right: -4,
    backgroundColor: '#ef4444',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },
  verificationRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  genuineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  genuineBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  subsidyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#fde68a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  subsidyBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400e',
  },
  imageGalleryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  mainImageWrap: {
    width: '100%',
    height: 230,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#f8fafc',
    marginBottom: 10,
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  bchBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  bchBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  counterBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  counterBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  thumbnailsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  thumbnailWrap: {
    flex: 1,
    height: 56,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
  thumbnailActive: {
    borderColor: '#15803d',
  },
  thumbnailImg: {
    width: '100%',
    height: '100%',
  },
  infoSection: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  brandPillRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  brandName: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: 0.5,
  },
  hybridType: {
    fontSize: 11,
    color: '#64748b',
  },
  kisanFirstPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 4,
  },
  kisanFirstText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
    lineHeight: 22,
    marginTop: 4,
  },
  productSubtitleMarathi: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 8,
  },
  ratingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  starPill: {
    backgroundColor: '#15803d',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  starText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  reviewsCountText: {
    fontSize: 11,
    color: '#64748b',
  },
  verifiedDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#15803d',
  },
  verifiedLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  priceCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  mainPrice: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0f172a',
  },
  originalPrice: {
    fontSize: 14,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  discountPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  discountPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  taxSubtext: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 8,
  },
  stockAlertPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 6,
  },
  greenPulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16a34a',
  },
  stockAlertText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  packSection: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 10,
  },
  packList: {
    gap: 8,
  },
  packCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  packCardSelected: {
    borderColor: '#15803d',
    backgroundColor: '#f0fdf4',
  },
  packLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  packTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
  packTitleSelected: {
    color: '#15803d',
    fontWeight: '800',
  },
  packSubtitle: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  packBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  packBadgeSelected: {
    backgroundColor: '#15803d',
  },
  packBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  packBadgeTextSelected: {
    color: '#ffffff',
  },
  quantitySection: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  quantityQuotaText: {
    fontSize: 10,
    color: '#64748b',
  },
  stepperBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  stepperBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  stepperCountWrap: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#cbd5e1',
    minWidth: 40,
    alignItems: 'center',
  },
  stepperCountText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  deliveryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  deliveryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 8,
  },
  deliverToText: {
    fontSize: 12,
    color: '#0f172a',
  },
  changeLinkText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  deliveryOptionRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  deliveryTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  deliveryDesc: {
    fontSize: 11,
    color: '#64748b',
  },
  payBadgesRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  payBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  payBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  sellerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  sellerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  sellerLabelBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  sellerLabelText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400e',
  },
  verifiedDealerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 3,
  },
  verifiedDealerText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingNumber: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  ratingReviews: {
    fontSize: 10,
    color: '#64748b',
  },
  sellerName: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
  },
  sellerMarathiSub: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 6,
  },
  sellerDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  sellerDetailText: {
    fontSize: 11,
    color: '#475569',
  },
  sellerActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  viewShopBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  viewShopBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  callSellerBtn: {
    backgroundColor: '#15803d',
    borderRadius: 8,
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  specsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  specsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  specsHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  specsTable: {
    borderWidth: 1,
    borderColor: '#f1f5f9',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#ffffff',
  },
  tableRowAlt: {
    backgroundColor: '#f8fafc',
  },
  tableColLeft: {
    flex: 1.2,
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  tableColRight: {
    flex: 1.8,
    fontSize: 11,
    color: '#0f172a',
    fontWeight: '700',
  },
  sowingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  sowingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  sowingTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  bulletPoint: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 6,
  },
  cautionBox: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 10,
    flexDirection: 'row',
    marginTop: 8,
  },
  cautionText: {
    flex: 1,
    fontSize: 10,
    color: '#b91c1c',
    lineHeight: 15,
  },
  guaranteeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f0fdf4',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 10,
  },
  guaranteeTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  guaranteeSub: {
    fontSize: 10,
    color: '#16a34a',
  },
  reportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
    paddingVertical: 6,
    marginBottom: 16,
  },
  reportText: {
    fontSize: 11,
    color: '#64748b',
  },
  fbtSection: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 20,
  },
  fbtHeader: {
    marginBottom: 10,
  },
  fbtTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  fbtSubMarathi: {
    fontSize: 11,
    color: '#64748b',
  },
  fbtCardsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  fbtCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 8,
    alignItems: 'center',
  },
  fbtImg: {
    width: 60,
    height: 60,
    borderRadius: 6,
    marginBottom: 6,
  },
  fbtBrand: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748b',
  },
  fbtProdName: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
  },
  fbtProdMr: {
    fontSize: 9,
    color: '#64748b',
  },
  fbtPrice: {
    fontSize: 13,
    fontWeight: '900',
    color: '#0f172a',
    marginVertical: 4,
  },
  fbtAddBtn: {
    borderWidth: 1,
    borderColor: '#15803d',
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  fbtAddBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 10,
  },
  footerPriceCol: {
    minWidth: 80,
  },
  footerLabel: {
    fontSize: 10,
    color: '#64748b',
  },
  footerPrice: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  footerCartBtn: {
    borderWidth: 1,
    borderColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerCartBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#15803d',
  },
  footerBuyNowBtn: {
    flex: 1,
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  footerBuyNowText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#ffffff',
  },
});
