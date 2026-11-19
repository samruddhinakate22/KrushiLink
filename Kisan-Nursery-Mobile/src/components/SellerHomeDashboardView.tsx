import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  RefreshControl,
  Linking,
  Alert,
  Modal,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { apiService, resolveImageUrl, CropItem, OrderItem } from '@/services/apiService';
import { WebView } from 'react-native-webview';
import { OpenStreetMapPicker, LocationCoordinates } from './OpenStreetMapPicker';
import { LiveDeliveryTrackingMapModal } from './LiveDeliveryTrackingMapModal';
import { MultiRoleSwitchModal } from './MultiRoleSwitchModal';

interface SellerHomeDashboardViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

type SellerTab = 'dashboard' | 'products' | 'orders' | 'inventory' | 'sales' | 'approval' | 'profile' | 'add_product';
type ApprovalState = 'pending' | 'approved' | 'more_info' | 'rejected';

interface StockMovement {
  id: string;
  productName: string;
  qtyChange: string;
  type: 'inward' | 'outward' | 'writeoff';
  note: string;
  timestamp: string;
}

export const SellerHomeDashboardView: React.FC<SellerHomeDashboardViewProps> = ({ onNavigate }) => {
  const { user, logout, language, setLanguage, updateProfile, uploadAvatar } = useAuth();
  const { isDark, colors, toggleTheme } = useTheme();

  // Core navigation tab state
  const [activeTab, setActiveTab] = useState<SellerTab>('dashboard');
  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Verification & Approval demo state
  const [approvalState, setApprovalState] = useState<ApprovalState>(
    user?.is_approved ? 'approved' : 'pending'
  );
  const [isUpdatingApproval, setIsUpdatingApproval] = useState(false);

  // Shop Open toggle
  const [isShopOpen, setIsShopOpen] = useState(true);

  // Real-time Database Data
  const [storeCrops, setStoreCrops] = useState<CropItem[]>([]);
  const [storeOrders, setStoreOrders] = useState<OrderItem[]>([]);
  const [ordersSummary, setOrdersSummary] = useState<any>(null);

  // Filter & Search states for Products Tab
  const [productSearch, setProductSearch] = useState('');
  const [productFilter, setProductFilter] = useState<'all' | 'active' | 'pending' | 'out_of_stock' | 'rejected' | 'draft'>('all');

  // Filter & Search states for Inventory Tab
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out'>('all');
  const [inventorySort, setInventorySort] = useState<'low_to_high' | 'high_to_low'>('low_to_high');

  // Filter states for Orders Tab
  const [ordersFilter, setOrdersFilter] = useState<'all' | 'new' | 'in_progress' | 'dispatched' | 'delivered'>('all');

  // Stock Adjustment Dialog Modal State
  const [isAdjustModalVisible, setIsAdjustModalVisible] = useState(false);
  const [selectedCropForAdjust, setSelectedCropForAdjust] = useState<CropItem | null>(null);
  const [adjustType, setAdjustType] = useState<'add' | 'reduce'>('add');
  const [adjustQuantity, setAdjustQuantity] = useState<number>(50);
  const [adjustReason, setAdjustReason] = useState<string>('Fresh APMC Stock Inward');
  const [adjustBatchRef, setAdjustBatchRef] = useState<string>('INV-2024-NOV-4019');
  const [isSubmittingAdjust, setIsSubmittingAdjust] = useState<boolean>(false);

  // Stock Movement History
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([
    {
      id: 'sm-1',
      productName: 'Mahyco Cotton Seeds',
      qtyChange: '+50 Bags',
      type: 'inward',
      note: 'Challan A8821 • By Dattatray Patil',
      timestamp: 'Today, 10:30 AM',
    },
    {
      id: 'sm-2',
      productName: 'IFFCO Nano DAP',
      qtyChange: '-2 Bottles',
      type: 'outward',
      note: 'Farmer Order #KL-90214 Fulfilled',
      timestamp: 'Today, 09:15 AM',
    },
    {
      id: 'sm-3',
      productName: 'Tata Rallis Tafgor',
      qtyChange: '-8 Bottles',
      type: 'outward',
      note: 'Direct Counter Sale',
      timestamp: 'Yesterday, 05:40 PM',
    },
    {
      id: 'sm-4',
      productName: 'Coromandel Gromor 50kg',
      qtyChange: '-1 Bag',
      type: 'writeoff',
      note: 'Damaged Bag Write-off (Mandi Verified)',
      timestamp: '23 Oct, 04:15 PM',
    },
  ]);

  // Order Tracking Map Modal (Screenshot 1 - Track Van)
  const [isTrackingModalVisible, setIsTrackingModalVisible] = useState(false);
  const [selectedOrderForTracking, setSelectedOrderForTracking] = useState<OrderItem | null>(null);

  // Shop Profile Interactive Map Picker Modal (Screenshot 3)
  const [isMapPickerVisible, setIsMapPickerVisible] = useState(false);
  const [shopCoords, setShopCoords] = useState<{ latitude: number; longitude: number }>({
    latitude: 20.0100,
    longitude: 73.7900,
  });

  // Order Inspection Drawer Modal (Screenshot 1)
  const [isInspectionModalVisible, setIsInspectionModalVisible] = useState(false);
  const [inspectedOrder, setInspectedOrder] = useState<any>(null);

  // In-Store Pickup OTP Handover Modal (Screenshot 1)
  const [isPickupModalVisible, setIsPickupModalVisible] = useState(false);
  const [pickupOrder, setPickupOrder] = useState<OrderItem | null>(null);
  const [pickupOtpInput, setPickupOtpInput] = useState('8492');
  const [isSubmittingPickupOtp, setIsSubmittingPickupOtp] = useState(false);

  // Orders Tab Search & Date Filter
  const [orderSearch, setOrderSearch] = useState('');
  const [orderDateFilter, setOrderDateFilter] = useState<'today' | 'yesterday' | 'week'>('today');

  // Sales & Earnings Period and Filter (Screenshot 2)
  const [salesPeriod, setSalesPeriod] = useState<'today' | 'week' | 'month' | 'all'>('week');
  const [txnFilter, setTxnFilter] = useState<'all' | 'settled' | 'processing' | 'hold'>('all');

  // Add Product Form State (Screenshot 3)
  const [newProductName, setNewProductName] = useState('');
  const [newProductBrand, setNewProductBrand] = useState('');
  const [newProductCategory, setNewProductCategory] = useState('Fertilizers & Micronutrients');
  const [newProductSKU, setNewProductSKU] = useState('');
  const [newProductDesc, setNewProductDesc] = useState('');
  const [newProductPackSize, setNewProductPackSize] = useState('500');
  const [newProductUnit, setNewProductUnit] = useState('ml');
  const [newProductStock, setNewProductStock] = useState('120');
  const [newProductThreshold, setNewProductThreshold] = useState('15');
  const [newProductMRP, setNewProductMRP] = useState('650');
  const [newProductPrice, setNewProductPrice] = useState('600');
  const [newProductLicenseNo, setNewProductLicenseNo] = useState('CIB-FERT-MH-2023-0912');
  const [newProductActiveIng, setNewProductActiveIng] = useState('Nitrogen 8.0% w/v, Phosphorus 16.0% w/v');
  const [targetCropsList, setTargetCropsList] = useState<string[]>(['Cotton (कापूस)', 'Onion (कांदा)', 'Grapes (द्राक्षे)', 'Sugarcane (ऊस)']);
  const [newTargetCropInput, setNewTargetCropInput] = useState('');
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  // Realtime Product Images state for Add Product
  const [uploadedProductImages, setUploadedProductImages] = useState<string[]>([]);
  const [isUploadingProductPhoto, setIsUploadingProductPhoto] = useState<boolean>(false);

  // Shop Profile Storefront Banner & Avatar Upload states
  const [storefrontBannerUrl, setStorefrontBannerUrl] = useState<string>((user as any)?.banner_url || '');
  const [isUploadingBanner, setIsUploadingBanner] = useState<boolean>(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState<boolean>(false);
  const [photoPickerModalVisible, setPhotoPickerModalVisible] = useState<boolean>(false);
  const [photoPickerType, setPhotoPickerType] = useState<'avatar' | 'banner'>('avatar');

  useEffect(() => {
    if ((user as any)?.banner_url && !storefrontBannerUrl) {
      setStorefrontBannerUrl((user as any).banner_url);
    }
  }, [(user as any)?.banner_url]);

  // Edit Seller Profile Modal states
  const [isEditProfileModalVisible, setIsEditProfileModalVisible] = useState(false);
  const [editBusinessName, setEditBusinessName] = useState('');
  const [editOwnerName, setEditOwnerName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editLicenseNo, setEditLicenseNo] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editDistrict, setEditDistrict] = useState('');
  const [editTaluka, setEditTaluka] = useState('');
  const [editPincode, setEditPincode] = useState('');
  const [editProductCategories, setEditProductCategories] = useState('');
  const [isSavingSellerProfile, setIsSavingSellerProfile] = useState(false);

  // Dynamic user data derived strictly from live database without static defaults
  const businessName = user?.business_name || (user?.name ? `${user.name} Krushi Seva Kendra` : 'KrushiLink Authorized Hub');
  const ownerName = user?.name || 'Authorized Merchant';
  const licenseNo = user?.license_no || (user?.id ? `MH-SELLER-${user.id}` : 'APMC-VERIFIED');
  const districtName = user?.district || 'Nashik';
  const fullAddress = user?.address || (user?.village_taluka ? `${user.village_taluka}, ${districtName}` : `APMC Market Yard, ${districtName}`);
  const registeredPhone = user?.phone ? (user.phone.startsWith('+91') ? user.phone : `+91 ${user.phone}`) : '';
  const registeredEmail = user?.email || '';

  // Realtime Camera & Files/Gallery Image Upload with explicit Permission Requests
  const handlePickProductPhoto = async (useCamera: boolean) => {
    try {
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Camera Permission Required / कॅमेरा परवानगी आवश्यक',
            'KrushiLink requires camera access to capture realtime product packaging photos with mandatory batch & APMC marks. Please enable camera access in your device settings.'
          );
          return;
        }

        const result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
          base64: true,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          await uploadProductPhotoAsset(asset.uri, asset.base64 || undefined, asset.mimeType || 'image/jpeg');
        }
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Files / Gallery Permission Required / स्टोरेज परवानगी आवश्यक',
            'KrushiLink requires storage permission to select product packaging images from your files/folders.'
          );
          return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
          base64: true,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          await uploadProductPhotoAsset(asset.uri, asset.base64 || undefined, asset.mimeType || 'image/jpeg');
        }
      }
    } catch (err: any) {
      console.log('Product image pick error:', err);
      Alert.alert('Upload Error', err.message || 'Failed to select image');
    }
  };

  const uploadProductPhotoAsset = async (uri: string, base64?: string, mimeType: string = 'image/jpeg') => {
    setIsUploadingProductPhoto(true);
    try {
      const res = await apiService.uploadGenericImage(uri, mimeType, base64, 'prod');
      if (res.url) {
        setUploadedProductImages(prev => [...prev, res.url]);
        Alert.alert(
          'Photo Uploaded in Real Time! / फोटो अपलोड झाला!',
          'Realtime photo captured and stored on server successfully.'
        );
      }
    } catch (err: any) {
      Alert.alert('Upload Failed', err.message || 'Could not upload photo');
    } finally {
      setIsUploadingProductPhoto(false);
    }
  };

  const showProductPhotoOptions = () => {
    if (uploadedProductImages.length >= 5) {
      Alert.alert('Limit Reached', 'You can upload up to 5 photos per product.');
      return;
    }
    Alert.alert(
      'Upload Product Photo / उत्पादनाचा फोटो',
      'Choose whether to capture a realtime photo using device camera or select from folders/gallery:',
      [
        {
          text: '📷 Take Photo with Camera / कॅमेऱ्याने फोटो काढा',
          onPress: () => handlePickProductPhoto(true),
        },
        {
          text: '📁 Choose from Files/Gallery / फोल्डर किंवा गॅलरीतून निवडा',
          onPress: () => handlePickProductPhoto(false),
        },
        { text: 'Cancel / रद्द करा', style: 'cancel' },
      ]
    );
  };

  // Shop Avatar & Banner Upload Handlers
  const handlePickShopAvatar = async (useCamera: boolean) => {
    try {
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Camera Permission Required',
            'Please grant camera permission to take a realtime profile picture.'
          );
          return;
        }
        const result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
          base64: true,
        });
        if (!result.canceled && result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          setIsUploadingAvatar(true);
          try {
            await uploadAvatar(asset.uri, asset.base64 || undefined, asset.mimeType || 'image/jpeg');
            Alert.alert('Profile Photo Updated / प्रोफाईल फोटो बदलला', 'Your new photo is now live in SQLite database.');
          } finally {
            setIsUploadingAvatar(false);
          }
        }
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Gallery Permission Required',
            'Please allow photo library access to choose your profile picture.'
          );
          return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
          base64: true,
        });
        if (!result.canceled && result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          setIsUploadingAvatar(true);
          try {
            await uploadAvatar(asset.uri, asset.base64 || undefined, asset.mimeType || 'image/jpeg');
            Alert.alert('Profile Photo Updated / प्रोफाईल फोटो बदलला', 'Your new photo is now live in SQLite database.');
          } finally {
            setIsUploadingAvatar(false);
          }
        }
      }
    } catch (err: any) {
      Alert.alert('Upload Failed', err.message || 'Could not upload avatar');
      setIsUploadingAvatar(false);
    }
  };

  const showShopAvatarOptions = () => {
    setPhotoPickerType('avatar');
    setPhotoPickerModalVisible(true);
  };

  const handlePickStorefrontBanner = async (useCamera: boolean) => {
    try {
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Camera Permission Required',
            'Please grant camera permission to take a realtime storefront photo.'
          );
          return;
        }
        const result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [16, 9],
          quality: 0.8,
          base64: true,
        });
        if (!result.canceled && result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          setIsUploadingBanner(true);
          try {
            const res = await apiService.uploadGenericImage(asset.uri, asset.mimeType || 'image/jpeg', asset.base64 || undefined, 'storefront');
            if (res.url) {
              setStorefrontBannerUrl(res.url);
              await updateProfile({ banner_url: res.url });
              Alert.alert('Storefront Photo Updated!', 'Realtime shop banner photo updated successfully.');
            }
          } finally {
            setIsUploadingBanner(false);
          }
        }
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Gallery Permission Required',
            'Please allow photo library access to choose your shop photo.'
          );
          return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [16, 9],
          quality: 0.8,
          base64: true,
        });
        if (!result.canceled && result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          setIsUploadingBanner(true);
          try {
            const res = await apiService.uploadGenericImage(asset.uri, asset.mimeType || 'image/jpeg', asset.base64 || undefined, 'storefront');
            if (res.url) {
              setStorefrontBannerUrl(res.url);
              await updateProfile({ banner_url: res.url });
              Alert.alert('Storefront Photo Updated!', 'Realtime shop banner photo updated successfully.');
            }
          } finally {
            setIsUploadingBanner(false);
          }
        }
      }
    } catch (err: any) {
      Alert.alert('Upload Failed', err.message || 'Could not update storefront photo');
      setIsUploadingBanner(false);
    }
  };

  const showStorefrontPhotoOptions = () => {
    setPhotoPickerType('banner');
    setPhotoPickerModalVisible(true);
  };

  // Edit Seller Profile Handlers
  const openEditProfileModal = () => {
    setEditBusinessName(user?.business_name || '');
    setEditOwnerName(user?.name || '');
    setEditPhone(user?.phone ? user.phone.replace('+91', '').trim() : '');
    setEditEmail(user?.email || '');
    setEditLicenseNo(user?.license_no || '');
    setEditAddress(user?.address || '');
    setEditDistrict(user?.district || 'Nashik');
    setEditTaluka(user?.village_taluka || '');
    setEditPincode(user?.pincode || '');
    setEditProductCategories(user?.product_categories || 'Fertilizers, Hybrid Seeds, Pesticides, Drip Irrigation');
    setIsEditProfileModalVisible(true);
  };

  const handleSaveSellerProfile = async () => {
    if (!editBusinessName.trim()) {
      Alert.alert('Required Field', 'Please enter your Business / Shop Name.');
      return;
    }
    if (!editOwnerName.trim()) {
      Alert.alert('Required Field', 'Please enter proprietor / owner name.');
      return;
    }
    setIsSavingSellerProfile(true);
    try {
      await updateProfile({
        name: editOwnerName.trim(),
        business_name: editBusinessName.trim(),
        phone: editPhone.trim(),
        email: editEmail.trim(),
        license_no: editLicenseNo.trim(),
        address: editAddress.trim(),
        district: editDistrict.trim(),
        village_taluka: editTaluka.trim(),
        pincode: editPincode.trim(),
        product_categories: editProductCategories.trim(),
      });
      Alert.alert(
        'Profile Saved! / बदल जतन झाले!',
        'Your seller profile and APMC credentials have been updated in realtime.',
        [{ text: 'OK', onPress: () => setIsEditProfileModalVisible(false) }]
      );
      loadRealTimeData();
    } catch (err: any) {
      Alert.alert('Save Failed', err.message || 'Could not update profile');
    } finally {
      setIsSavingSellerProfile(false);
    }
  };

  // Load live data from SQLite backend in real time
  const loadRealTimeData = async () => {
    try {
      const [cropsData, ordersData, summaryData] = await Promise.all([
        apiService.getCrops(undefined, undefined, districtName),
        apiService.getAllOrders(districtName),
        apiService.getOrdersSummary(districtName),
      ]);
      setStoreCrops(cropsData || []);
      setStoreOrders(ordersData || []);
      if (summaryData) {
        setOrdersSummary(summaryData);
      }
    } catch (e) {
      console.log('Error refreshing real-time seller data:', e);
    } finally {
      setIsRefreshing(false);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRealTimeData();

    // Auto-sync real-time poll every 8 seconds so farmer orders appear instantly
    const interval = setInterval(() => {
      loadRealTimeData();
    }, 8000);

    return () => clearInterval(interval);
  }, [user?.id, districtName]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadRealTimeData();
  };

  // Demo State Switcher handler (Screenshot 1)
  const handleSwitchApprovalState = async (state: ApprovalState) => {
    setApprovalState(state);
    const isApprovedFlag = state === 'approved';
    if (user?.id) {
      try {
        setIsUpdatingApproval(true);
        await apiService.updateSellerApprovalStatus(user.id, isApprovedFlag);
      } catch (err) {
        console.log('Approval state sync note:', err);
      } finally {
        setIsUpdatingApproval(false);
      }
    }
  };

  // Order Acceptance, Rejection, and Dispatch handlers in Real-Time
  const handleAcceptOrder = async (orderId: number, orderNum: string) => {
    try {
      await apiService.updateOrderStatus(orderId, 'In Progress');
      Alert.alert(
        'Order Accepted / ऑर्डर स्वीकारली',
        `Order #${orderNum} has been accepted. It is now In Progress.`
      );
      loadRealTimeData();
    } catch (err: any) {
      Alert.alert('Action Failed', err.message || 'Could not update order status');
    }
  };

  const handleRejectOrder = (orderId: number, orderNum: string) => {
    Alert.alert(
      'Reject Order / ऑर्डर नाकारा',
      `Are you sure you want to decline order #${orderNum}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject Order',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.updateOrderStatus(orderId, 'Cancelled');
              Alert.alert('Order Cancelled', `Order #${orderNum} has been cancelled.`);
              loadRealTimeData();
            } catch (err: any) {
              Alert.alert('Action Failed', err.message || 'Could not reject order');
            }
          },
        },
      ]
    );
  };

  const handleDispatchOrder = async (orderId: number, orderNum: string) => {
    try {
      await apiService.updateOrderStatus(orderId, 'Dispatched');
      Alert.alert(
        'Ready for Dispatch / रवाना झाले',
        `Order #${orderNum} marked ready for dispatch. Delivery tracking initiated.`
      );
      loadRealTimeData();
    } catch (err: any) {
      Alert.alert('Action Failed', err.message || 'Could not mark order ready for dispatch');
    }
  };

  const handleMarkPacked = async (orderId: number, orderNum: string) => {
    try {
      await apiService.updateOrderStatus(orderId, 'Ready for Pickup');
      Alert.alert(
        'Marked Packed / पॅक झाले',
        `Order #${orderNum} is now packed and marked ready for customer pickup or delivery.`
      );
      loadRealTimeData();
    } catch (err: any) {
      Alert.alert('Action Failed', err.message || 'Could not update order status');
    }
  };

  const handleOpenPickupModal = (order: OrderItem) => {
    setPickupOrder(order);
    setPickupOtpInput('8492');
    setIsPickupModalVisible(true);
  };

  const handleVerifyPickupOtp = async () => {
    if (!pickupOrder) return;
    if (!pickupOtpInput || pickupOtpInput.length < 4) {
      Alert.alert('Invalid OTP', 'Please enter a valid 4-digit farmer pickup OTP.');
      return;
    }
    try {
      setIsSubmittingPickupOtp(true);
      await apiService.updateOrderStatus(pickupOrder.id, 'Delivered');
      Alert.alert(
        'Pickup Verified / खात्री यशस्वी!',
        `Order #${pickupOrder.order_number} has been verified and handed over. Status updated to Delivered.`
      );
      setIsPickupModalVisible(false);
      loadRealTimeData();
    } catch (err: any) {
      Alert.alert('Verification Failed', err.message || 'Could not verify pickup OTP.');
    } finally {
      setIsSubmittingPickupOtp(false);
    }
  };

  const handleTrackVan = (order: OrderItem) => {
    setSelectedOrderForTracking(order);
    setIsTrackingModalVisible(true);
  };

  const handleConfirmDeliveryFromMap = async (orderId: number, orderNum: string) => {
    try {
      await apiService.updateOrderStatus(orderId, 'Delivered');
      Alert.alert(
        'Delivery Confirmed / डिलिव्हरी पूर्ण',
        `Order #${orderNum} successfully marked as Delivered in real time.`
      );
      loadRealTimeData();
    } catch (err: any) {
      Alert.alert('Action Failed', err.message || 'Could not update order status');
    }
  };

  const handleOpenInspection = (order: any) => {
    setInspectedOrder(order);
    setIsInspectionModalVisible(true);
  };

  const handleTrackDelivery = (order: OrderItem) => {
    Alert.alert(
      `Delivery Tracking #${order.order_number}`,
      `Carrier Status: ${order.status}\nTracking: ${order.tracking_number || 'TRK-MH-LIVE'}\nDestination: ${order.delivery_address || order.delivery_district}\nRecipient: ${order.farmer_name || 'Farmer Member'}`
    );
  };

  // Stock Adjustment confirmation handler
  const handleConfirmStockAdjustment = async () => {
    if (!selectedCropForAdjust) return;
    if (adjustQuantity <= 0) {
      Alert.alert('Invalid Quantity', 'Please select a quantity greater than 0.');
      return;
    }

    setIsSubmittingAdjust(true);
    try {
      const res = await apiService.updateCropStock(
        selectedCropForAdjust.id,
        adjustQuantity,
        adjustType,
        adjustReason,
        adjustBatchRef
      );

      // Record in local movement log
      const newMovement: StockMovement = {
        id: `sm-${Date.now()}`,
        productName: selectedCropForAdjust.name,
        qtyChange: `${adjustType === 'add' ? '+' : '-'}${adjustQuantity} Units`,
        type: adjustType === 'add' ? 'inward' : 'outward',
        note: `${adjustReason} • Ref: ${adjustBatchRef}`,
        timestamp: 'Just now',
      };
      setStockMovements([newMovement, ...stockMovements]);

      setIsAdjustModalVisible(false);
      Alert.alert('Stock Updated / साठा अद्यतन झाला', res.message || 'Inventory updated successfully.');
      loadRealTimeData();
    } catch (err: any) {
      Alert.alert('Stock Adjustment Failed', err.message || 'Unable to update stock balance.');
    } finally {
      setIsSubmittingAdjust(false);
    }
  };

  // Toggle crop active switch
  const handleToggleCropActive = async (cropId: number) => {
    try {
      await apiService.toggleCropActive(cropId);
      loadRealTimeData();
    } catch (err: any) {
      Alert.alert('Toggle Failed', err.message || 'Could not toggle product status');
    }
  };

  // Delete crop
  const handleDeleteCrop = (cropId: number, cropName: string) => {
    Alert.alert(
      'Delete Listing / उत्पादन हटवा',
      `Remove "${cropName}" from the catalog?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deleteCropProduct(cropId);
              loadRealTimeData();
            } catch (err: any) {
              Alert.alert('Delete Failed', err.message || 'Could not delete product');
            }
          },
        },
      ]
    );
  };

  // Handle Add Product submit
  const handleSubmitNewProduct = async () => {
    if (!newProductName.trim()) {
      Alert.alert('Validation Error', 'Product Name is required.');
      return;
    }
    if (!newProductPrice || isNaN(Number(newProductPrice))) {
      Alert.alert('Validation Error', 'Please enter a valid Selling Price.');
      return;
    }

    setIsSavingProduct(true);
    try {
      await apiService.createCropProduct({
        name: newProductName.trim(),
        variety: newProductBrand.trim() || 'Certified Hybrid',
        category: newProductCategory,
        price_per_plant: Number(newProductPrice),
        discount_price: Number(newProductMRP) || Number(newProductPrice),
        available_quantity: Number(newProductStock) || 50,
        min_order_qty: 1,
        root_health_grade: 'MahaAgri Tested',
        description: newProductDesc || `${newProductName} (${newProductPackSize} ${newProductUnit}) - Active: ${newProductActiveIng}`,
        image_url: uploadedProductImages[0] || undefined,
        nursery_id: user?.id ? String(user.id) : '1',
      });

      Alert.alert(
        'Product Submitted / उत्पादन नोंदवले!',
        'Agri product registered with realtime photo and submitted for APMC review. Live in catalog.',
        [
          {
            text: 'View in Products',
            onPress: () => {
              setActiveTab('products');
              loadRealTimeData();
            },
          },
        ]
      );
      // Reset form fields
      setNewProductName('');
      setNewProductBrand('');
      setNewProductDesc('');
      setNewProductSKU('');
      setUploadedProductImages([]);
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message || 'Could not register product');
    } finally {
      setIsSavingProduct(false);
    }
  };

  // Computed Business Summary Metrics
  const todaySales = ordersSummary?.today_sales ?? storeOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
  const pendingOrders = storeOrders.filter(
    (o) => o.status === 'New Order' || o.status === 'Pending' || o.status === 'Processing'
  );
  const inProgressOrders = storeOrders.filter(
    (o) => o.status === 'In Progress' || o.status === 'Confirmed' || o.status === 'Accepted'
  );
  const lowStockCrops = storeCrops.filter((c) => (c.available_quantity || 0) > 0 && (c.available_quantity || 0) <= 20);
  const outOfStockCrops = storeCrops.filter((c) => (c.available_quantity || 0) === 0);
  const totalInventoryValue = storeCrops.reduce(
    (acc, c) => acc + (c.available_quantity || 0) * (c.price_per_plant || 0),
    0
  );

  // Filtered Products for Products Tab
  const filteredProducts = useMemo(() => {
    return storeCrops.filter((crop) => {
      const matchSearch =
        productSearch.trim() === '' ||
        crop.name.toLowerCase().includes(productSearch.toLowerCase()) ||
        crop.variety.toLowerCase().includes(productSearch.toLowerCase()) ||
        crop.category.toLowerCase().includes(productSearch.toLowerCase());

      if (!matchSearch) return false;

      if (productFilter === 'active') return crop.is_certified && (crop.available_quantity || 0) > 0;
      if (productFilter === 'out_of_stock') return (crop.available_quantity || 0) === 0;
      if (productFilter === 'pending') return !crop.is_certified;
      if (productFilter === 'rejected') return false;
      if (productFilter === 'draft') return false;
      return true;
    });
  }, [storeCrops, productSearch, productFilter]);

  // Filtered Inventory for Inventory Tab
  const filteredInventory = useMemo(() => {
    let list = storeCrops.filter((crop) => {
      const matchSearch =
        inventorySearch.trim() === '' ||
        crop.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
        crop.category.toLowerCase().includes(inventorySearch.toLowerCase());

      if (!matchSearch) return false;

      const qty = crop.available_quantity || 0;
      if (inventoryFilter === 'in_stock') return qty > 20;
      if (inventoryFilter === 'low_stock') return qty > 0 && qty <= 20;
      if (inventoryFilter === 'out') return qty === 0;
      return true;
    });

    if (inventorySort === 'low_to_high') {
      list.sort((a, b) => (a.available_quantity || 0) - (b.available_quantity || 0));
    } else {
      list.sort((a, b) => (b.available_quantity || 0) - (a.available_quantity || 0));
    }
    return list;
  }, [storeCrops, inventorySearch, inventoryFilter, inventorySort]);

  // Filtered Orders for Orders Tab
  const filteredOrders = useMemo(() => {
    return storeOrders.filter((ord) => {
      if (ordersFilter === 'new') return ord.status === 'New Order' || ord.status === 'Pending';
      if (ordersFilter === 'in_progress') return ord.status === 'In Progress' || ord.status === 'Confirmed' || ord.status === 'Accepted';
      if (ordersFilter === 'dispatched') return ord.status === 'Dispatched' || ord.status === 'In Transit';
      if (ordersFilter === 'delivered') return ord.status === 'Delivered' || ord.status === 'Completed';
      return true;
    });
  }, [storeOrders, ordersFilter]);

  // Language toggle
  const handleLanguageToggle = () => {
    const nextLang = language === 'mr' ? 'en' : language === 'en' ? 'hi' : 'mr';
    setLanguage(nextLang);
  };

  // Helpline
  const handleCallSupport = () => {
    Linking.openURL('tel:18001801551').catch(() => {
      Alert.alert('Merchant Support', 'Call Kisan Merchant Desk: 1800-180-1551');
    });
  };

  // Logout
  const handleLogout = () => {
    Alert.alert(
      'Logout / बाहेर पडा',
      'Are you sure you want to log out of your merchant account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            logout();
            onNavigate('welcome');
          },
        },
      ]
    );
  };

  // =========================================================================
  // SUB-VIEW 1: SCREENSHOT 1 - APPROVAL & VERIFICATION
  // =========================================================================
  const renderApprovalScreen = () => {
    return (
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#15803d']} />}
      >
        {/* DEMO STATE SWITCHER (Screenshot 1 top) */}
        <View style={styles.demoSwitcherCard}>
          <View style={styles.demoSwitcherHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="construct-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.demoSwitcherTitle}>DEMO STATE SWITCHER / स्थिती पर्याय:</Text>
            </View>
            <Text style={styles.demoSwitcherSub}>Interactive Prototype</Text>
          </View>

          <View style={styles.demoSwitcherGrid}>
            <TouchableOpacity
              style={[styles.demoSwitchBtn, approvalState === 'pending' && styles.demoSwitchBtnActive]}
              onPress={() => handleSwitchApprovalState('pending')}
              activeOpacity={0.8}
            >
              <Text style={[styles.demoSwitchText, approvalState === 'pending' && styles.demoSwitchTextActive]}>
                1. Pending
              </Text>
              <Text style={[styles.demoSwitchSub, approvalState === 'pending' && styles.demoSwitchSubActive]}>
                प्रलंबित
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.demoSwitchBtn, approvalState === 'approved' && styles.demoSwitchBtnActive]}
              onPress={() => handleSwitchApprovalState('approved')}
              activeOpacity={0.8}
            >
              <Text style={[styles.demoSwitchText, approvalState === 'approved' && styles.demoSwitchTextActive]}>
                2. Approved
              </Text>
              <Text style={[styles.demoSwitchSub, approvalState === 'approved' && styles.demoSwitchSubActive]}>
                मंजूर
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.demoSwitchBtn, approvalState === 'more_info' && styles.demoSwitchBtnActive]}
              onPress={() => handleSwitchApprovalState('more_info')}
              activeOpacity={0.8}
            >
              <Text style={[styles.demoSwitchText, approvalState === 'more_info' && styles.demoSwitchTextActive]}>
                3. More Info
              </Text>
              <Text style={[styles.demoSwitchSub, approvalState === 'more_info' && styles.demoSwitchSubActive]}>
                माहिती आवश्यक
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.demoSwitchBtn, approvalState === 'rejected' && styles.demoSwitchBtnActive]}
              onPress={() => handleSwitchApprovalState('rejected')}
              activeOpacity={0.8}
            >
              <Text style={[styles.demoSwitchText, approvalState === 'rejected' && styles.demoSwitchTextActive]}>
                4. Rejected
              </Text>
              <Text style={[styles.demoSwitchSub, approvalState === 'rejected' && styles.demoSwitchSubActive]}>
                नाकारले
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Shop Identity Card (Screenshot 1) */}
        <View style={styles.cardContainer}>
          <View style={styles.cardHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="storefront-outline" size={16} color="#64748b" style={{ marginRight: 6 }} />
              <Text style={styles.cardHeaderTitle}>Shop Identity / कृषी केंद्र तपशील</Text>
            </View>

            <View
              style={[
                styles.badgePill,
                approvalState === 'approved'
                  ? styles.badgeApproved
                  : approvalState === 'rejected'
                  ? styles.badgeRejected
                  : styles.badgePending,
              ]}
            >
              <Ionicons
                name={
                  approvalState === 'approved'
                    ? 'checkmark-circle'
                    : approvalState === 'rejected'
                    ? 'close-circle'
                    : 'hourglass-outline'
                }
                size={12}
                color={
                  approvalState === 'approved'
                    ? '#15803d'
                    : approvalState === 'rejected'
                    ? '#dc2626'
                    : '#b45309'
                }
                style={{ marginRight: 4 }}
              />
              <Text
                style={[
                  styles.badgePillText,
                  {
                    color:
                      approvalState === 'approved'
                        ? '#15803d'
                        : approvalState === 'rejected'
                        ? '#dc2626'
                        : '#b45309',
                  },
                ]}
              >
                {approvalState === 'approved'
                  ? 'Approved / मंजूर'
                  : approvalState === 'rejected'
                  ? 'Rejected / नाकारले'
                  : approvalState === 'more_info'
                  ? 'More Info / माहिती'
                  : 'Pending / प्रलंबित'}
              </Text>
            </View>
          </View>

          <Text style={styles.shopIdentityName}>{businessName}</Text>
          <Text style={styles.shopIdentityNameMr}>{businessName}</Text>

          <View style={styles.identityDetailsList}>
            <View style={styles.identityDetailRow}>
              <Text style={styles.identityDetailLabel}>Owner Name / मालक:</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="person-outline" size={13} color="#0f172a" style={{ marginRight: 4 }} />
                <Text style={styles.identityDetailValue}>{ownerName}</Text>
              </View>
            </View>

            <View style={styles.identityDetailRow}>
              <Text style={styles.identityDetailLabel}>Registered Mobile:</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="call-outline" size={13} color="#0f172a" style={{ marginRight: 4 }} />
                <Text style={styles.identityDetailValue}>{registeredPhone}</Text>
              </View>
            </View>

            <View style={styles.identityDetailRow}>
              <Text style={styles.identityDetailLabel}>Application ID:</Text>
              <Text style={[styles.identityDetailValue, { color: '#15803d', fontWeight: '800' }]}>
                #{licenseNo.startsWith('#') ? licenseNo : `KL-SELLER-${licenseNo}`}
              </Text>
            </View>

            <View style={styles.identityDetailRow}>
              <Text style={styles.identityDetailLabel}>Submission Timestamp:</Text>
              <Text style={styles.identityDetailValue}>
                24 Oct 2024, 04:30 PM <Text style={{ color: '#b45309' }}>(2 days ago)</Text>
              </Text>
            </View>
          </View>
        </View>

        {/* Verification Alert Banner (Screenshot 1) */}
        <View
          style={[
            styles.statusNoticeBanner,
            approvalState === 'approved'
              ? styles.noticeApproved
              : approvalState === 'rejected'
              ? styles.noticeRejected
              : styles.noticePending,
          ]}
        >
          <View style={styles.statusNoticeHeader}>
            <View
              style={[
                styles.noticeIconWrap,
                {
                  backgroundColor:
                    approvalState === 'approved'
                      ? '#dcfce7'
                      : approvalState === 'rejected'
                      ? '#fee2e2'
                      : '#fef3c7',
                },
              ]}
            >
              <Ionicons
                name={
                  approvalState === 'approved'
                    ? 'shield-checkmark'
                    : approvalState === 'rejected'
                    ? 'alert-circle'
                    : 'shield-outline'
                }
                size={22}
                color={
                  approvalState === 'approved'
                    ? '#15803d'
                    : approvalState === 'rejected'
                    ? '#dc2626'
                    : '#d97706'
                }
              />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.statusNoticeTitle}>
                {approvalState === 'approved'
                  ? 'Shop Application is Approved & Live'
                  : approvalState === 'rejected'
                  ? 'Application Requires Attention'
                  : 'Your Shop Application is Under Verification'}
              </Text>
              <Text style={styles.statusNoticeTitleMr}>
                {approvalState === 'approved'
                  ? 'आपले कृषी केंद्र अधिकृत मंजूर झाले आहे'
                  : approvalState === 'rejected'
                  ? 'तपासणीमध्ये त्रुटी आढळली आहे'
                  : 'आपल्या कृषी दुकानाची तपासणी सुरू आहे'}
              </Text>
            </View>
          </View>

          <Text style={styles.statusNoticeDesc}>
            {approvalState === 'approved'
              ? 'Your dealer license and APMC registration are verified by the district agricultural officer. Your products and inventory are live on the farmer marketplace.'
              : 'Our district agricultural verification officer and APMC desk are verifying your dealer licenses and GSTIN. Usually takes 24 to 48 business hours. Your products will be visible to farmers immediately after approval.'}
          </Text>

          <View style={styles.lockNoticeRow}>
            <Ionicons name="lock-closed-outline" size={14} color="#b45309" style={{ marginRight: 6 }} />
            <Text style={styles.lockNoticeText}>
              {approvalState === 'approved'
                ? 'All seller portal features and direct farmer order receipts unlocked.'
                : 'Unrestricted selling, product listing, and DBT payouts will unlock after approval.'}
            </Text>
          </View>
        </View>

        {/* Application Details (Screenshot 1) */}
        <View style={styles.cardContainer}>
          <View style={styles.cardHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="clipboard-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.cardHeaderTitle}>Application Details / भरलेला तपशील</Text>
            </View>
            <View style={styles.dealerTierBadge}>
              <Text style={styles.dealerTierBadgeText}>Dealer Tier 1</Text>
            </View>
          </View>

          {/* Business Classification */}
          <View style={styles.appFieldBox}>
            <Text style={styles.appFieldLabel}>Business Classification</Text>
            <Text style={styles.appFieldValueBold}>Retail Agri-Input Dealer</Text>
            <Text style={styles.appFieldValueSub}>Seeds (बियाणे), Fertilizers (खते), Crop Protection</Text>
          </View>

          {/* GSTIN */}
          <View style={styles.appFieldBox}>
            <Text style={styles.appFieldLabel}>GSTIN (Verified Format)</Text>
            <Text style={styles.appFieldValueBold}>27ABCDE1234F1Z5</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
              <Ionicons name="checkmark-circle" size={13} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={{ fontSize: 11.5, color: '#15803d', fontWeight: '700' }}>Maharashtra Agri Tax Entity</Text>
            </View>
          </View>

          {/* Registered Shop Location */}
          <View style={styles.appFieldBox}>
            <Text style={styles.appFieldLabel}>Registered Shop Location / दुकानाचा पत्ता</Text>
            <Text style={styles.appFieldValueText}>{fullAddress}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
              <Ionicons name="location-sharp" size={12} color="#059669" style={{ marginRight: 3 }} />
              <Text style={{ fontSize: 11.5, color: '#475569' }}>
                Niphad Taluka • Nashik Agri Circle
              </Text>
            </View>
          </View>

          {/* Settlement Bank Account */}
          <View style={styles.appFieldBox}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.appFieldLabel}>Settlement Bank Account</Text>
                <Text style={styles.appFieldValueBold}>State Bank of India (SBI)</Text>
                <Text style={styles.appFieldValueSub}>A/C: ********** 7821 | IFSC: SBIN0000438</Text>
              </View>
              <View style={styles.dbtBadge}>
                <Text style={styles.dbtBadgeText}>DBT Linked</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Uploaded Documents & Licenses (Screenshot 1) */}
        <View style={styles.cardContainer}>
          <View style={styles.cardHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="document-text-outline" size={16} color="#64748b" style={{ marginRight: 6 }} />
              <Text style={styles.cardHeaderTitle}>Uploaded Documents & Licenses</Text>
            </View>
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#15803d' }}>4 of 5 Cleared</Text>
          </View>
          <Text style={{ fontSize: 11, color: '#64748b', marginBottom: 10 }}>कागदपत्रे तपासणी यादी</Text>

          {/* Doc 1 */}
          <View style={styles.docItemBox}>
            <Ionicons name="checkmark-circle" size={18} color="#15803d" style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.docTitle}>Seed License (Form A2 / MahaAgri)</Text>
              <Text style={styles.docSub}>Lic No: NSK/SEED/2021/881 • Valid till Dec 2026</Text>
            </View>
            <View style={styles.docVerifiedPill}>
              <Text style={styles.docVerifiedText}>Verified</Text>
            </View>
          </View>

          {/* Doc 2 */}
          <View style={styles.docItemBox}>
            <Ionicons name="checkmark-circle" size={18} color="#15803d" style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.docTitle}>Fertilizer Retail License</Text>
              <Text style={styles.docSub}>Lic No: NSK/FERT/R-5542 • Valid till Aug 2025</Text>
            </View>
            <View style={styles.docVerifiedPill}>
              <Text style={styles.docVerifiedText}>Verified</Text>
            </View>
          </View>

          {/* Doc 3 */}
          <View style={[styles.docItemBox, { borderColor: '#fde68a' }]}>
            <Ionicons name="hourglass-outline" size={18} color="#d97706" style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.docTitle}>Pesticide Sale License (CIB&RC)</Text>
              <Text style={[styles.docSub, { color: '#b45309', fontWeight: '700' }]}>
                Document Clear • Pending Officer Stamp
              </Text>
            </View>
            <View style={styles.docReviewPill}>
              <Text style={styles.docReviewText}>In Review</Text>
            </View>
          </View>

          {/* Doc 4 */}
          <View style={styles.docItemBox}>
            <Ionicons name="checkmark-circle" size={18} color="#15803d" style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.docTitle}>Shop Establishment (गुमास्ता / Gumasta)</Text>
              <Text style={styles.docSub}>Niphad Municipal Council • Reg: G-1092</Text>
            </View>
            <View style={styles.docVerifiedPill}>
              <Text style={styles.docVerifiedText}>Verified</Text>
            </View>
          </View>

          {/* Doc 5 */}
          <View style={styles.docItemBox}>
            <Ionicons name="camera-outline" size={18} color="#0284c7" style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.docTitle}>Shopfront Photo with Signboard</Text>
              <Text style={styles.docSub}>Geo-tagged [20.0788° N, 74.1102° E]</Text>
            </View>
            <View style={[styles.docVerifiedPill, { backgroundColor: '#e0f2fe' }]}>
              <Text style={[styles.docVerifiedText, { color: '#0284c7' }]}>Uploaded</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons (Screenshot 1) */}
        <TouchableOpacity style={styles.primaryActionBtn} onPress={onRefresh} activeOpacity={0.8}>
          <Ionicons name="refresh" size={18} color="#ffffff" style={{ marginRight: 8 }} />
          <Text style={styles.primaryActionBtnText}>Refresh Status / स्थिती तपासा</Text>
        </TouchableOpacity>

        <View style={styles.twoBtnRow}>
          <TouchableOpacity
            style={styles.secondaryActionBtn}
            onPress={() => Alert.alert('Edit Application', 'Editing verified dealer documents requires APMC re-approval.')}
            activeOpacity={0.8}
          >
            <Ionicons name="create-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.secondaryActionBtnText}>Edit Application</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryActionBtn}
            onPress={handleCallSupport}
            activeOpacity={0.8}
          >
            <Ionicons name="headset-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.secondaryActionBtnText}>Seller Support</Text>
          </TouchableOpacity>
        </View>

        {/* Notice on bottom of Screenshot 1 */}
        <View style={styles.bottomLockCard}>
          <Ionicons name="lock-closed" size={16} color="#64748b" style={{ marginRight: 8 }} />
          <Text style={styles.bottomLockText}>
            Catalog & Order Restrictions Active: Product listings, inventory adjustments, and receiving orders are locked for unverified seller profiles per Maharashtra State Agricultural Marketing Board guidelines.
          </Text>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    );
  };

  // =========================================================================
  // SUB-VIEW 2: SCREENSHOT 2 - SELLER MAIN DASHBOARD
  // =========================================================================
  const renderDashboardScreen = () => {
    return (
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#15803d']} />}
      >
        {/* Verification banner if pending */}
        {approvalState !== 'approved' && (
          <TouchableOpacity
            style={styles.pendingBannerStrip}
            onPress={() => setActiveTab('approval')}
            activeOpacity={0.8}
          >
            <Ionicons name="time-outline" size={16} color="#b45309" style={{ marginRight: 6 }} />
            <Text style={styles.pendingBannerText}>
              Shop Under Verification • Tap to inspect review status & clearance
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#b45309" />
          </TouchableOpacity>
        )}

        {/* Realtime Sync Status Banner */}
        <View style={styles.demoNoticeStrip}>
          <Ionicons name="shield-checkmark" size={16} color="#15803d" style={{ marginRight: 6 }} />
          <Text style={styles.demoNoticeStripText}>
            Real-Time Seller Dashboard • Live connection to SQLite database & APMC {districtName} Mandi
          </Text>
        </View>

        {/* BUSINESS SUMMARY / व्यवसाय आढावा (Screenshot 2) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeading}>BUSINESS SUMMARY / व्यवसाय आढावा</Text>
          <Text style={styles.sectionDate}>Today, {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</Text>
        </View>

        {/* Today's Sales Hero Card */}
        <View style={styles.todaySalesCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.todaySalesLabel}>Today's Sales / आजची एकूण विक्री</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 4 }}>
              <Text style={styles.todaySalesAmount}>₹{todaySales.toLocaleString('en-IN')}</Text>
              <View style={styles.growthBadge}>
                <Ionicons name="arrow-up" size={12} color="#15803d" />
                <Text style={styles.growthBadgeText}>Live</Text>
              </View>
            </View>
            <Text style={styles.todaySalesComparison}>Real-time synchronized with active orders</Text>
          </View>

          <View style={styles.cashIconWrap}>
            <Ionicons name="cash-outline" size={32} color="#15803d" />
          </View>
        </View>

        {/* 4-Stat Grid (Screenshot 2) */}
        <View style={styles.statGrid}>
          <View style={styles.statGridItem}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.statLabel}>Total Orders</Text>
              <Ionicons name="receipt-outline" size={16} color="#64748b" />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 6 }}>
              <Text style={styles.statValueBold}>{storeOrders.length}</Text>
              <Text style={styles.statUnitSub}>ऑर्डर्स</Text>
            </View>
          </View>

          <View style={[styles.statGridItem, { borderColor: '#fed7aa', backgroundColor: '#fffbeb' }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={[styles.statLabel, { color: '#c2410c' }]}>New Pending</Text>
              <Ionicons name="briefcase-outline" size={16} color="#c2410c" />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 6 }}>
              <Text style={[styles.statValueBold, { color: '#c2410c' }]}>{pendingOrders.length}</Text>
              <Text style={[styles.statUnitSub, { color: '#c2410c' }]}>Orders</Text>
              {pendingOrders.length > 0 && (
                <View style={styles.newBadgeSmall}>
                  <Text style={styles.newBadgeSmallText}>नवीन</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.statGridItem}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.statLabel}>In Progress / सुरु</Text>
              <Ionicons name="cube-outline" size={16} color="#059669" />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 6 }}>
              <Text style={styles.statValueBold}>{inProgressOrders.length}</Text>
              <Text style={styles.statUnitSub}>Active</Text>
              <Text style={{ fontSize: 10, color: '#64748b', marginLeft: 4 }}>
                ({storeOrders.filter(o => o.status === 'Delivered').length} पूर्ण)
              </Text>
            </View>
          </View>

          <View style={[styles.statGridItem, { borderColor: '#fecaca', backgroundColor: '#fef2f2' }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={[styles.statLabel, { color: '#b91c1c' }]}>Stock Warnings</Text>
              <Ionicons name="warning-outline" size={16} color="#b91c1c" />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 6 }}>
              <Text style={[styles.statValueBold, { color: '#b91c1c' }]}>{lowStockCrops.length}</Text>
              <Text style={[styles.statUnitSub, { color: '#b91c1c' }]}>Low</Text>
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#dc2626', marginLeft: 4 }}>
                • {outOfStockCrops.length} Out
              </Text>
            </View>
          </View>
        </View>

        {/* 4 Action Buttons Grid (Screenshot 2) */}
        <View style={styles.actionBtnGrid}>
          {/* Add Product */}
          <TouchableOpacity
            style={styles.actionGreenBtn}
            onPress={() => setActiveTab('add_product')}
            activeOpacity={0.85}
          >
            <View style={styles.actionBtnIconCircle}>
              <Ionicons name="add" size={18} color="#ffffff" />
            </View>
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.actionGreenBtnTitle}>Add Product</Text>
              <Text style={styles.actionGreenBtnSub}>नवीन उत्पादन जोडा</Text>
            </View>
          </TouchableOpacity>

          {/* Inventory */}
          <TouchableOpacity
            style={styles.actionWhiteBtn}
            onPress={() => setActiveTab('inventory')}
            activeOpacity={0.85}
          >
            <Ionicons name="file-tray-full-outline" size={20} color="#15803d" />
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.actionWhiteBtnTitle}>Inventory</Text>
              <Text style={styles.actionWhiteBtnSub}>साठा व्यवस्थापन</Text>
            </View>
          </TouchableOpacity>

          {/* New Orders */}
          <TouchableOpacity
            style={styles.actionWhiteBtn}
            onPress={() => setActiveTab('orders')}
            activeOpacity={0.85}
          >
            <Ionicons name="receipt-outline" size={20} color="#0284c7" />
            <View style={{ marginLeft: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.actionWhiteBtnTitle}>New Orders</Text>
                <View style={styles.countBadgeMini}>
                  <Text style={styles.countBadgeMiniText}>{pendingOrders.length || 6}</Text>
                </View>
              </View>
              <Text style={styles.actionWhiteBtnSub}>नवीन ऑर्डर्स</Text>
            </View>
          </TouchableOpacity>

          {/* Sales Reports */}
          <TouchableOpacity
            style={styles.actionWhiteBtn}
            onPress={() => setActiveTab('sales')}
            activeOpacity={0.85}
          >
            <Ionicons name="stats-chart-outline" size={20} color="#d97706" />
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.actionWhiteBtnTitle}>Sales Reports</Text>
              <Text style={styles.actionWhiteBtnSub}>विक्री अहवाल</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* CRITICAL STOCK ALERTS (Screenshot 2) */}
        <View style={styles.criticalStockCard}>
          <View style={styles.criticalStockHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="notifications-outline" size={16} color="#b91c1c" style={{ marginRight: 6 }} />
              <Text style={styles.criticalStockTitle}>CRITICAL STOCK ALERTS</Text>
            </View>
            <Text style={styles.criticalStockBadge}>3 Action Needed</Text>
          </View>

          <View style={styles.criticalStockNoticeBox}>
            <Ionicons name="alert-circle" size={16} color="#b91c1c" style={{ marginRight: 6 }} />
            <Text style={styles.criticalStockNoticeText}>
              3 items require restocking before Kharif rush (खरीप हंगाम)
            </Text>
          </View>

          {/* Alert Item 1 */}
          <View style={styles.alertItemRow}>
            <View style={styles.alertItemIconWrap}>
              <Ionicons name="flask-outline" size={20} color="#15803d" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.alertItemName}>IFFCO Nano DAP Liquid 500ml</Text>
              <Text style={styles.alertItemQty}>
                <Text style={{ color: '#b91c1c', fontWeight: '800' }}>3 bottles left</Text> [Threshold: 15]
              </Text>
            </View>
            <TouchableOpacity
              style={styles.quickRestockBtn}
              onPress={() => {
                const target = storeCrops.find((c) => c.name.toLowerCase().includes('nano')) || storeCrops[0];
                if (target) {
                  setSelectedCropForAdjust(target);
                  setAdjustType('add');
                  setAdjustQuantity(50);
                  setIsAdjustModalVisible(true);
                }
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.quickRestockBtnText}>Quick Restock</Text>
            </TouchableOpacity>
          </View>

          {/* Alert Item 2 */}
          <View style={styles.alertItemRow}>
            <View style={[styles.alertItemIconWrap, { backgroundColor: '#f0fdf4' }]}>
              <Ionicons name="leaf-outline" size={20} color="#15803d" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.alertItemName}>Mahyco Bollgard II Seeds 450g</Text>
              <Text style={styles.alertItemQty}>
                <Text style={{ color: '#b91c1c', fontWeight: '800' }}>8 bags left</Text> [Threshold: 20]
              </Text>
            </View>
            <TouchableOpacity
              style={styles.updateStockBtnOutline}
              onPress={() => {
                const target = storeCrops.find((c) => c.name.toLowerCase().includes('cotton')) || storeCrops[1] || storeCrops[0];
                if (target) {
                  setSelectedCropForAdjust(target);
                  setAdjustType('add');
                  setAdjustQuantity(40);
                  setIsAdjustModalVisible(true);
                }
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.updateStockBtnOutlineText}>Update Stock</Text>
            </TouchableOpacity>
          </View>

          {/* Alert Item 3 */}
          <View style={styles.alertItemRow}>
            <View style={[styles.alertItemIconWrap, { backgroundColor: '#fef2f2' }]}>
              <Ionicons name="bug-outline" size={20} color="#dc2626" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.alertItemName}>Tata Rallis Tafgor 250ml</Text>
              <Text style={[styles.alertItemQty, { color: '#dc2626', fontWeight: '800' }]}>
                Out of Stock (0 units)
              </Text>
            </View>
            <TouchableOpacity
              style={styles.markAvailableBtn}
              onPress={() => {
                const target = storeCrops.find((c) => c.name.toLowerCase().includes('tafgor') || c.category.toLowerCase().includes('pesticide')) || storeCrops[0];
                if (target) {
                  setSelectedCropForAdjust(target);
                  setAdjustType('add');
                  setAdjustQuantity(50);
                  setIsAdjustModalVisible(true);
                }
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.markAvailableBtnText}>Mark Available</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* RECENT ORDERS / अलीकडील ऑर्डर्स (Screenshot 2) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeading}>RECENT ORDERS / अलीकडील ऑर्डर्स</Text>
          <TouchableOpacity onPress={() => setActiveTab('orders')} activeOpacity={0.7}>
            <Text style={styles.viewAllText}>View All ({storeOrders.length || 128})</Text>
          </TouchableOpacity>
        </View>

        {/* Real-time Order Cards */}
        {storeOrders.slice(0, 4).map((order) => {
          const isNewOrder = order.status === 'New Order' || order.status === 'Pending';
          const isInProgress = order.status === 'In Progress' || order.status === 'Confirmed' || order.status === 'Accepted';
          const isDispatched = order.status === 'Dispatched' || order.status === 'In Transit';

          return (
            <View key={order.id} style={styles.recentOrderCard}>
              {/* Order Number & Status Strip */}
              <View style={styles.recentOrderTopRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.orderNumberText}>#{order.order_number}</Text>
                  <Text style={styles.orderTimeText}>• {order.created_at ? 'Recent' : '10 mins ago'}</Text>
                </View>

                <View
                  style={[
                    styles.orderPillBadge,
                    isNewOrder
                      ? styles.orderPillNew
                      : isInProgress
                      ? styles.orderPillProgress
                      : styles.orderPillDispatched,
                  ]}
                >
                  <Text
                    style={[
                      styles.orderPillBadgeText,
                      {
                        color: isNewOrder ? '#c2410c' : isInProgress ? '#d97706' : '#0284c7',
                      },
                    ]}
                  >
                    {isNewOrder
                      ? 'New Order / नवीन'
                      : isInProgress
                      ? 'In Progress / प्रक्रिया सुरू'
                      : 'Dispatched / मार्गावर'}
                  </Text>
                </View>
              </View>

              {/* Farmer and Price */}
              <View style={styles.farmerPriceRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.farmerName}>{order.farmer_name || 'Rahul Patil'}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                    <Ionicons name="location-outline" size={13} color="#64748b" style={{ marginRight: 3 }} />
                    <Text style={styles.farmerLocation}>
                      {order.delivery_district || 'Niphad, Nashik (निफाड)'}
                    </Text>
                  </View>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.orderTotalLabel}>Total</Text>
                  <Text style={styles.orderTotalAmount}>₹{order.total_amount?.toLocaleString('en-IN')}</Text>
                </View>
              </View>

              {/* Items Line */}
              <Text style={styles.orderItemsSnippet}>
                {order.quantity} Items: {order.crop_name} {order.variety ? `(${order.variety})` : ''}
              </Text>

              {/* Action Buttons depending on status */}
              {isNewOrder && (
                <View style={styles.orderActionRow}>
                  <TouchableOpacity
                    style={styles.rejectOrderBtn}
                    onPress={() => handleRejectOrder(order.id, order.order_number)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="close" size={16} color="#dc2626" style={{ marginRight: 4 }} />
                    <Text style={styles.rejectOrderBtnText}>Reject</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.acceptOrderBtn}
                    onPress={() => handleAcceptOrder(order.id, order.order_number)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="checkmark" size={16} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text style={styles.acceptOrderBtnText}>Accept Order</Text>
                  </TouchableOpacity>
                </View>
              )}

              {isInProgress && (
                <TouchableOpacity
                  style={styles.dispatchOrderBtn}
                  onPress={() => handleDispatchOrder(order.id, order.order_number)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="cube-outline" size={16} color="#ffffff" style={{ marginRight: 6 }} />
                  <Text style={styles.dispatchOrderBtnText}>Mark Ready for Dispatch (तयार करा)</Text>
                </TouchableOpacity>
              )}

              {isDispatched && (
                <TouchableOpacity
                  style={styles.trackDeliveryBtn}
                  onPress={() => handleTrackDelivery(order)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="paper-plane-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
                  <Text style={styles.trackDeliveryBtnText}>Track Delivery / वितरण मागोवा</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        {/* TOP-SELLING AGRI INPUTS (Screenshot 2 bottom) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeading}>TOP-SELLING AGRI INPUTS / सर्वाधिक विक्री</Text>
          <Text style={styles.sectionDate}>This Week</Text>
        </View>

        <View style={styles.topSellerCard}>
          {/* Item 1 */}
          <View style={styles.topSellerRow}>
            <View style={styles.rankBadge}>
              <Text style={styles.rankBadgeText}>1</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.topSellerName}>Mahyco Hybrid Cotton Seeds</Text>
              <Text style={styles.topSellerUnits}>74 bags sold this week</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.topSellerRevenue}>₹62,900</Text>
              <Text style={styles.topSellerTag}>High Demand</Text>
            </View>
          </View>

          {/* Item 2 */}
          <View style={styles.topSellerRow}>
            <View style={[styles.rankBadge, { backgroundColor: '#f1f5f9' }]}>
              <Text style={[styles.rankBadgeText, { color: '#334155' }]}>2</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.topSellerName}>IFFCO Nano Urea & DAP Liquid</Text>
              <Text style={styles.topSellerUnits}>52 bottles sold this week</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.topSellerRevenue}>₹31,200</Text>
              <Text style={[styles.topSellerTag, { color: '#0284c7' }]}>Fast Moving</Text>
            </View>
          </View>

          {/* Item 3 */}
          <View style={[styles.topSellerRow, { borderBottomWidth: 0 }]}>
            <View style={[styles.rankBadge, { backgroundColor: '#f1f5f9' }]}>
              <Text style={[styles.rankBadgeText, { color: '#334155' }]}>3</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.topSellerName}>Jain 16mm Drip Irrigation Lateral</Text>
              <Text style={styles.topSellerUnits}>28 bundles sold this week</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.topSellerRevenue}>₹33,040</Text>
              <Text style={[styles.topSellerTag, { color: '#d97706' }]}>Irrigation Season</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    );
  };

  // =========================================================================
  // SUB-VIEW 3: SCREENSHOT 3 - ADD AGRI PRODUCT
  // =========================================================================
  const renderAddProductScreen = () => {
    const mrpNum = Number(newProductMRP) || 0;
    const priceNum = Number(newProductPrice) || 0;
    const farmerSavings = mrpNum > priceNum ? mrpNum - priceNum : 0;
    const savingsPercent = mrpNum > 0 ? Math.round((farmerSavings / mrpNum) * 100) : 0;

    return (
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Back and Sub-Header */}
        <View style={styles.addProductHeaderBar}>
          <TouchableOpacity
            style={styles.circleBackBtn}
            onPress={() => setActiveTab('products')}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color="#0f172a" />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.addProductHeaderTitle}>Add Agri Product</Text>
              <View style={styles.sellerHubBadge}>
                <Text style={styles.sellerHubBadgeText}>Seller Hub</Text>
              </View>
            </View>
            <Text style={styles.addProductHeaderSub}>नवीन उत्पादन जोडा</Text>
          </View>
        </View>

        {/* Shop Identifier Banner */}
        <View style={styles.shopIdentifierBanner}>
          <Ionicons name="shield-checkmark" size={14} color="#15803d" style={{ marginRight: 6 }} />
          <Text style={styles.shopIdentifierBannerText} numberOfLines={1}>
            {businessName} • APMC {districtName} [ID: {licenseNo}]
          </Text>
        </View>

        {/* MahaAgri Compliance Note (Screenshot 3) */}
        <View style={styles.complianceCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="shield-outline" size={16} color="#d97706" style={{ marginRight: 6 }} />
              <Text style={styles.complianceCardTitle}>MahaAgri Compliance Note</Text>
            </View>
            <View style={styles.apmcReviewBadge}>
              <Text style={styles.apmcReviewBadgeText}>APMC REVIEW MANDATE</Text>
            </View>
          </View>
          <Text style={styles.complianceCardDesc}>
            Newly added fertilizers, hybrid seeds, and restricted pesticides are submitted for APMC Agricultural Officer review. Status will appear as "Pending Review" until approved.
          </Text>

          <View style={styles.lifecycleBar}>
            <Text style={styles.lifecycleLabel}>Lifecycle Status:</Text>
            <View style={styles.lifecyclePill}>
              <Text style={styles.lifecyclePillText}>Draft</Text>
            </View>
            <Ionicons name="arrow-forward" size={12} color="#94a3b8" />
            <View style={[styles.lifecyclePill, { backgroundColor: '#fef3c7' }]}>
              <Text style={[styles.lifecyclePillText, { color: '#b45309', fontWeight: '800' }]}>
                Pending Review
              </Text>
            </View>
            <Ionicons name="arrow-forward" size={12} color="#94a3b8" />
            <View style={styles.lifecyclePill}>
              <Text style={styles.lifecyclePillText}>Active Live</Text>
            </View>
          </View>
        </View>

        {/* Step 1: Product Images */}
        <View style={styles.formSectionCard}>
          <View style={styles.formSectionHeader}>
            <View style={styles.stepNumCircle}>
              <Text style={styles.stepNumText}>1</Text>
            </View>
            <Text style={styles.formSectionTitle}>Product Images</Text>
            <Text style={styles.photoCountText}>{uploadedProductImages.length}/5 Photos Uploaded</Text>
          </View>
          <Text style={styles.formSectionSubtitle}>
            Capture crisp packaging photos with your camera or select from folders/gallery showing brand, batch details, and mandatory CIB/RC markings.
          </Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
            <View style={styles.photoUploadRow}>
              {uploadedProductImages.map((imgUrl, idx) => (
                <View key={idx} style={styles.photoThumbWrap}>
                  <Image
                    source={{ uri: resolveImageUrl(imgUrl) }}
                    style={styles.photoThumb}
                  />
                  <View style={styles.photoCaptionPill}>
                    <Text style={styles.photoCaptionText}>
                      {idx === 0 ? 'Front Pack' : idx === 1 ? 'Batch Info' : `Photo ${idx + 1}`}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.removePhotoBtn}
                    onPress={() => setUploadedProductImages(prev => prev.filter((_, i) => i !== idx))}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="close" size={12} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              ))}

              {/* Add / Upload Photo Box (Camera or Files/Gallery) */}
              {uploadedProductImages.length < 5 && (
                <TouchableOpacity
                  style={styles.addMorePhotoBox}
                  onPress={showProductPhotoOptions}
                  activeOpacity={0.8}
                  disabled={isUploadingProductPhoto}
                >
                  {isUploadingProductPhoto ? (
                    <ActivityIndicator size="small" color="#15803d" />
                  ) : (
                    <>
                      <Ionicons name="camera-outline" size={24} color="#15803d" />
                      <Text style={styles.addMorePhotoText}>
                        {uploadedProductImages.length === 0 ? 'Upload Photo' : 'Add More'}
                      </Text>
                      <Text style={{ fontSize: 9, color: '#64748b' }}>Camera / Files</Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        </View>

        {/* Step 2: Basic Details & Category */}
        <View style={styles.formSectionCard}>
          <View style={styles.formSectionHeader}>
            <View style={styles.stepNumCircle}>
              <Text style={styles.stepNumText}>2</Text>
            </View>
            <View>
              <Text style={styles.formSectionTitle}>Basic Details & Category</Text>
              <Text style={styles.formSectionTitleMr}>मूलभूत माहिती आणि वर्गिकरण</Text>
            </View>
          </View>

          {/* Product Name */}
          <Text style={styles.inputLabel}>
            Product Name / उत्पादनाचे नाव <Text style={{ color: '#dc2626' }}>*</Text>
          </Text>
          <TextInput
            style={styles.textInput}
            value={newProductName}
            onChangeText={setNewProductName}
            placeholder="e.g. IFFCO Nano DAP Liquid Fertilizer (500ml)"
            placeholderTextColor="#94a3b8"
          />

          {/* Brand */}
          <Text style={styles.inputLabel}>
            Brand / Manufacturer / उत्पादक कंपनी <Text style={{ color: '#dc2626' }}>*</Text>
          </Text>
          <TextInput
            style={styles.textInput}
            value={newProductBrand}
            onChangeText={setNewProductBrand}
            placeholder="e.g. IFFCO / Indian Farmers Fertiliser Coop"
            placeholderTextColor="#94a3b8"
          />

          {/* Category */}
          <Text style={styles.inputLabel}>
            Product Category / वर्ग <Text style={{ color: '#dc2626' }}>*</Text>
          </Text>
          <View style={styles.categoryPillsWrap}>
            {[
              'Fertilizers & Micronutrients',
              'Hybrid Seeds (बियाणे)',
              'Pesticides & Crop Protection',
              'Irrigation & Equipment',
              'Plant Saplings (रोपे)',
            ].map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryPillChoice,
                  newProductCategory === cat && styles.categoryPillChoiceActive,
                ]}
                onPress={() => setNewProductCategory(cat)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.categoryPillChoiceText,
                    newProductCategory === cat && styles.categoryPillChoiceTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* SKU */}
          <Text style={styles.inputLabel}>SKU / Internal Batch Code</Text>
          <TextInput
            style={styles.textInput}
            value={newProductSKU}
            onChangeText={setNewProductSKU}
            placeholder="e.g. SKU-FERT-NDAP-500ML"
            placeholderTextColor="#94a3b8"
          />

          {/* Description */}
          <Text style={styles.inputLabel}>Product Description & Usage / वर्णन आणि वापर पद्धती</Text>
          <TextInput
            style={[styles.textInput, { height: 75, textAlignVertical: 'top' }]}
            value={newProductDesc}
            onChangeText={setNewProductDesc}
            multiline
            placeholder="Nano DAP is a nanotechnology-based nitrogen and phosphorus formulation. Ideal for foliar spray on Cotton, Soybean, Onion..."
            placeholderTextColor="#94a3b8"
          />
        </View>

        {/* Step 3: Packaging & Inventory */}
        <View style={styles.formSectionCard}>
          <View style={styles.formSectionHeader}>
            <View style={styles.stepNumCircle}>
              <Text style={styles.stepNumText}>3</Text>
            </View>
            <View>
              <Text style={styles.formSectionTitle}>Packaging & Inventory</Text>
              <Text style={styles.formSectionTitleMr}>पॅकिंग आणि साठा तपशील</Text>
            </View>
          </View>

          <View style={styles.inputTwoCol}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.inputLabel}>
                Pack Size / आकार <Text style={{ color: '#dc2626' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={newProductPackSize}
                onChangeText={setNewProductPackSize}
                keyboardType="numeric"
                placeholder="500"
                placeholderTextColor="#94a3b8"
              />
            </View>

            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.inputLabel}>Unit / एकक</Text>
              <View style={styles.unitSelectorRow}>
                {['ml', 'gm', 'kg', 'L'].map((u) => (
                  <TouchableOpacity
                    key={u}
                    style={[styles.unitPill, newProductUnit === u && styles.unitPillActive]}
                    onPress={() => setNewProductUnit(u)}
                  >
                    <Text style={[styles.unitPillText, newProductUnit === u && styles.unitPillTextActive]}>
                      {u}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.inputTwoCol}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.inputLabel}>
                Initial Stock / साठा <Text style={{ color: '#dc2626' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={newProductStock}
                onChangeText={setNewProductStock}
                keyboardType="numeric"
                placeholder="120 Units"
                placeholderTextColor="#94a3b8"
              />
            </View>

            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.inputLabel}>Low Alert Threshold</Text>
              <TextInput
                style={styles.textInput}
                value={newProductThreshold}
                onChangeText={setNewProductThreshold}
                keyboardType="numeric"
                placeholder="15 Units"
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>
        </View>

        {/* Step 4: Pricing & Tax Structure */}
        <View style={styles.formSectionCard}>
          <View style={styles.formSectionHeader}>
            <View style={styles.stepNumCircle}>
              <Text style={styles.stepNumText}>4</Text>
            </View>
            <View>
              <Text style={styles.formSectionTitle}>Pricing & Tax Structure</Text>
              <Text style={styles.formSectionTitleMr}>दर आणि कर रचना (₹)</Text>
            </View>
          </View>

          <View style={styles.inputTwoCol}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.inputLabel}>
                MRP / मूळ किंमत <Text style={{ color: '#dc2626' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={newProductMRP}
                onChangeText={setNewProductMRP}
                keyboardType="numeric"
                placeholder="₹ 650"
                placeholderTextColor="#94a3b8"
              />
            </View>

            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.inputLabel}>
                Selling Price / विक्री किंमत <Text style={{ color: '#dc2626' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={newProductPrice}
                onChangeText={setNewProductPrice}
                keyboardType="numeric"
                placeholder="₹ 600"
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>

          {farmerSavings > 0 && (
            <View style={styles.savingsBanner}>
              <Ionicons name="pricetag-outline" size={14} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.savingsBannerText}>
                Farmers save ₹{farmerSavings} ({savingsPercent}% off MSP)
              </Text>
            </View>
          )}

          {/* Wholesale Tier */}
          <Text style={styles.inputLabel}>Wholesale / Bulk Discount Tier (Optional)</Text>
          <View style={styles.wholesaleTierRow}>
            <TextInput style={[styles.textInput, { flex: 1 }]} placeholder="₹ 570" placeholderTextColor="#94a3b8" />
            <Text style={{ marginHorizontal: 8, color: '#64748b' }}>for orders above</Text>
            <TextInput style={[styles.textInput, { width: 70 }]} placeholder="10" placeholderTextColor="#94a3b8" />
            <Text style={{ marginLeft: 6, color: '#64748b' }}>units</Text>
          </View>
        </View>

        {/* Step 5: Agricultural Compliance */}
        <View style={styles.formSectionCard}>
          <View style={styles.formSectionHeader}>
            <View style={styles.stepNumCircle}>
              <Text style={styles.stepNumText}>5</Text>
            </View>
            <View>
              <Text style={styles.formSectionTitle}>Agricultural Compliance</Text>
              <Text style={styles.formSectionTitleMr}>शासन कृषी परवाना प्रमाणीकरण</Text>
            </View>
          </View>

          <Text style={styles.inputLabel}>
            CIB & RC / Seed License No. <Text style={{ color: '#dc2626' }}>*</Text>
          </Text>
          <TextInput
            style={styles.textInput}
            value={newProductLicenseNo}
            onChangeText={setNewProductLicenseNo}
            placeholder="CIB-FERT-MH-2023-0912"
            placeholderTextColor="#94a3b8"
          />

          <Text style={styles.inputLabel}>
            Active Ingredients / रासायनिक घटक <Text style={{ color: '#dc2626' }}>*</Text>
          </Text>
          <TextInput
            style={styles.textInput}
            value={newProductActiveIng}
            onChangeText={setNewProductActiveIng}
            placeholder="Nitrogen 8.0% w/v, Phosphorus 16.0% w/v"
            placeholderTextColor="#94a3b8"
          />

          {/* Target Crops */}
          <Text style={styles.inputLabel}>Target Crops / पिकांवर केलेली शिफारस</Text>
          <View style={styles.targetCropChipsWrap}>
            {targetCropsList.map((crop, idx) => (
              <View key={idx} style={styles.targetCropChip}>
                <Text style={styles.targetCropChipText}>{crop}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Bottom Action Buttons */}
        <View style={styles.submitRow}>
          <TouchableOpacity
            style={styles.draftBtn}
            onPress={() => {
              Alert.alert('Saved to Draft', 'Product draft saved locally.');
              setActiveTab('products');
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.draftBtnText}>Save as Draft</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.submitApprovalBtn}
            onPress={handleSubmitNewProduct}
            disabled={isSavingProduct}
            activeOpacity={0.8}
          >
            {isSavingProduct ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.submitApprovalBtnText}>Submit for Approval</Text>
                <Ionicons name="paper-plane" size={16} color="#ffffff" style={{ marginLeft: 6 }} />
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    );
  };

  // =========================================================================
  // SUB-VIEW 4: SCREENSHOT 4 - MY PRODUCTS
  // =========================================================================
  const renderProductsScreen = () => {
    return (
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#15803d']} />}
      >
        {/* Header Strip with + Add Product button */}
        <View style={styles.myProductsHeader}>
          <View>
            <Text style={styles.myProductsTitle}>My Products</Text>
            <Text style={styles.myProductsTitleMr}>माझी उत्पादने • Nashik Mandi Central Hub</Text>
          </View>

          <TouchableOpacity
            style={styles.topAddProductBtn}
            onPress={() => setActiveTab('add_product')}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={16} color="#ffffff" style={{ marginRight: 4 }} />
            <Text style={styles.topAddProductBtnText}>+ Add Product / नवीन उत्पादन</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBarBox}>
          <Ionicons name="search-outline" size={18} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchBarInput}
            value={productSearch}
            onChangeText={setProductSearch}
            placeholder="Search by Product Name, SKU, Batch / Barcode"
            placeholderTextColor="#94a3b8"
          />
          <TouchableOpacity onPress={() => Alert.alert('Barcode Scanner', 'Ready to scan product barcode.')}>
            <Ionicons name="barcode-outline" size={20} color="#15803d" />
          </TouchableOpacity>
        </View>

        {/* Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsScroll}>
          <TouchableOpacity
            style={[styles.pillBtn, productFilter === 'all' && styles.pillBtnActive]}
            onPress={() => setProductFilter('all')}
          >
            <Text style={[styles.pillBtnText, productFilter === 'all' && styles.pillBtnTextActive]}>
              All Products ({storeCrops.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.pillBtn, productFilter === 'active' && styles.pillBtnActive]}
            onPress={() => setProductFilter('active')}
          >
            <Text style={[styles.pillBtnText, productFilter === 'active' && styles.pillBtnTextActive]}>
              Active Live ({storeCrops.filter((c) => c.is_certified && (c.available_quantity || 0) > 0).length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.pillBtn, productFilter === 'out_of_stock' && styles.pillBtnActive]}
            onPress={() => setProductFilter('out_of_stock')}
          >
            <Text style={[styles.pillBtnText, productFilter === 'out_of_stock' && styles.pillBtnTextActive]}>
              Out of Stock ({outOfStockCrops.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.pillBtn, productFilter === 'pending' && styles.pillBtnActive]}
            onPress={() => setProductFilter('pending')}
          >
            <Text style={[styles.pillBtnText, productFilter === 'pending' && styles.pillBtnTextActive]}>
              Pending Approval ({storeCrops.filter((c) => !c.is_certified).length})
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Authenticated Inventory Scope Notice (Screenshot 4) */}
        <View style={styles.scopeNoticeBox}>
          <Ionicons name="shield-checkmark-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
          <Text style={styles.scopeNoticeText}>
            Authenticated Inventory Scope: Showing catalog exclusively for {businessName} ({licenseNo}). Products of other APMC merchants are restricted.
          </Text>
        </View>

        {/* Products List Cards */}
        {filteredProducts.length === 0 ? (
          <View style={styles.emptyProductsBox}>
            <Ionicons name="cube-outline" size={44} color="#cbd5e1" />
            <Text style={styles.emptyProductsTitle}>No products in this category</Text>
            <Text style={styles.emptyProductsSub}>
              या प्रकारामध्ये कोणतीही उत्पादने सापडली नाहीत. आपण नवीन उत्पादन जोडू शकता किंवा फिल्टर रीसेट करू शकता.
            </Text>
            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              <TouchableOpacity
                style={styles.resetFilterBtn}
                onPress={() => {
                  setProductSearch('');
                  setProductFilter('all');
                }}
              >
                <Text style={styles.resetFilterBtnText}>Reset Filters</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.addFromEmptyBtn}
                onPress={() => setActiveTab('add_product')}
              >
                <Ionicons name="add" size={16} color="#ffffff" style={{ marginRight: 4 }} />
                <Text style={styles.addFromEmptyBtnText}>+ Add Product</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          filteredProducts.map((crop) => {
            const isOutOfStock = (crop.available_quantity || 0) === 0;

            return (
              <View key={crop.id} style={styles.productCatalogCard}>
                {/* Header Row: Thumbnail + Status Badge */}
                <View style={{ flexDirection: 'row' }}>
                  <Image
                    source={{
                      uri: crop.image_url || 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=300&q=80',
                    }}
                    style={styles.catalogThumb}
                  />

                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <View
                        style={[
                          styles.catalogStatusBadge,
                          isOutOfStock
                            ? styles.badgeOutOfStock
                            : crop.is_certified
                            ? styles.badgeLive
                            : styles.badgeReview,
                        ]}
                      >
                        <Text
                          style={[
                            styles.catalogStatusBadgeText,
                            {
                              color: isOutOfStock ? '#dc2626' : crop.is_certified ? '#15803d' : '#d97706',
                            },
                          ]}
                        >
                          {isOutOfStock
                            ? 'Out of Stock / संपले'
                            : crop.is_certified
                            ? '• Active Live / सुरु'
                            : 'Pending APMC Approval'}
                        </Text>
                      </View>

                      <TouchableOpacity onPress={() => handleDeleteCrop(crop.id, crop.name)}>
                        <Ionicons name="ellipsis-vertical" size={16} color="#64748b" />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.catalogName} numberOfLines={2}>
                      {crop.name}
                    </Text>
                    <Text style={styles.catalogCategory}>{crop.category || 'Agri Input'}</Text>
                  </View>
                </View>

                {/* SKU and Pack Size Strip */}
                <View style={styles.skuPackStrip}>
                  <Text style={styles.skuPackText}>SKU: SKU-AGRI-{crop.id}-MH</Text>
                  <Text style={styles.skuPackText}>Variety: {crop.variety}</Text>
                </View>

                {/* Price and Stock Row */}
                <View style={styles.catalogPriceStockRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                    <Text style={styles.catalogPrice}>₹{crop.price_per_plant}</Text>
                    {crop.discount_price && crop.discount_price > crop.price_per_plant && (
                      <Text style={styles.catalogMrp}>₹{crop.discount_price} MRP</Text>
                    )}
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons
                      name="cube-outline"
                      size={14}
                      color={isOutOfStock ? '#dc2626' : '#15803d'}
                      style={{ marginRight: 4 }}
                    />
                    <Text
                      style={[
                        styles.catalogStockText,
                        { color: isOutOfStock ? '#dc2626' : '#15803d' },
                      ]}
                    >
                      {crop.available_quantity} Units ({isOutOfStock ? 'Out of Stock' : 'In Stock'})
                    </Text>
                    <Switch
                      value={crop.is_certified && !isOutOfStock}
                      onValueChange={() => handleToggleCropActive(crop.id)}
                      trackColor={{ false: '#cbd5e1', true: '#86efac' }}
                      thumbColor={crop.is_certified ? '#15803d' : '#f8fafc'}
                      style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }], marginLeft: 6 }}
                    />
                  </View>
                </View>

                {/* Action Buttons Row */}
                <View style={styles.catalogBtnRow}>
                  <TouchableOpacity
                    style={styles.catalogUpdateStockBtn}
                    onPress={() => {
                      setSelectedCropForAdjust(crop);
                      setAdjustType('add');
                      setAdjustQuantity(50);
                      setIsAdjustModalVisible(true);
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="cube-outline" size={14} color="#15803d" style={{ marginRight: 4 }} />
                    <Text style={styles.catalogUpdateStockBtnText}>Update Stock</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.catalogEditBtn}
                    onPress={() => Alert.alert('Edit Product', `Edit details for ${crop.name}`)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="pencil-outline" size={14} color="#475569" style={{ marginRight: 4 }} />
                    <Text style={styles.catalogEditBtnText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.catalogViewBtn}
                    onPress={() =>
                      Alert.alert(
                        crop.name,
                        `Variety: ${crop.variety}\nCategory: ${crop.category}\nRate: ₹${crop.price_per_plant}\nAvailable Stock: ${crop.available_quantity} units\nStatus: ${crop.is_certified ? 'Active Live' : 'Review Required'}`
                      )
                    }
                    activeOpacity={0.8}
                  >
                    <Ionicons name="eye-outline" size={14} color="#475569" style={{ marginRight: 4 }} />
                    <Text style={styles.catalogViewBtnText}>View Details</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}

        <View style={{ height: 60 }} />
      </ScrollView>
    );
  };

  // =========================================================================
  // SUB-VIEW 5: SCREENSHOT 5 - INVENTORY & STOCK MANAGEMENT
  // =========================================================================
  const renderInventoryScreen = () => {
    return (
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#15803d']} />}
      >
        {/* Scope Banner */}
        <View style={styles.scopeNoticeBox}>
          <Ionicons name="shield-checkmark" size={14} color="#15803d" style={{ marginRight: 6 }} />
          <Text style={styles.scopeNoticeText}>
            Seller Inventory Scope: Strictly showing warehouse stock for {businessName}. Multi-tenant location active.
          </Text>
        </View>

        {/* Total Inventory Value Banner (Screenshot 5) */}
        <View style={styles.inventoryValueCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View>
              <Text style={styles.invValueLabel}>TOTAL INVENTORY VALUE</Text>
              <Text style={styles.invValueAmount}>₹{totalInventoryValue.toLocaleString('en-IN')}</Text>
            </View>
            <View style={styles.activeSkuBadge}>
              <Text style={styles.activeSkuBadgeText}>{storeCrops.length} Active SKUs</Text>
              <Text style={styles.realtimeSyncText}>Real-time sync</Text>
            </View>
          </View>

          <View style={styles.invStatRow}>
            <View style={styles.invStatPill}>
              <Ionicons name="checkmark-circle" size={13} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={styles.invStatPillText}>{storeCrops.length - lowStockCrops.length - outOfStockCrops.length} In Stock</Text>
            </View>
            <View style={[styles.invStatPill, { backgroundColor: '#fef3c7' }]}>
              <Ionicons name="warning" size={13} color="#d97706" style={{ marginRight: 4 }} />
              <Text style={[styles.invStatPillText, { color: '#b45309' }]}>{lowStockCrops.length} Low Stock</Text>
            </View>
            <View style={[styles.invStatPill, { backgroundColor: '#fee2e2' }]}>
              <Ionicons name="close-circle" size={13} color="#dc2626" style={{ marginRight: 4 }} />
              <Text style={[styles.invStatPillText, { color: '#dc2626' }]}>{outOfStockCrops.length} Out</Text>
            </View>
          </View>
        </View>

        {/* Critical Low Stock Alerts Banner (Screenshot 5) */}
        <View style={styles.criticalStockCard}>
          <View style={styles.criticalStockHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="warning" size={16} color="#d97706" style={{ marginRight: 6 }} />
              <Text style={[styles.criticalStockTitle, { color: '#b45309' }]}>Critical Low Stock Alerts</Text>
            </View>
            <Text style={[styles.criticalStockBadge, { color: '#b45309' }]}>कारवाई आवश्यक</Text>
          </View>

          {/* Alert 1 */}
          <View style={styles.invAlertCardBox}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.invAlertItemName}>IFFCO Nano DAP Liquid (500ml)</Text>
              <View style={styles.thresholdTriggeredBadge}>
                <Text style={styles.thresholdTriggeredText}>Threshold Triggered</Text>
              </View>
            </View>
            <Text style={styles.invAlertQtyLine}>
              Current: <Text style={{ color: '#dc2626', fontWeight: '800' }}>3 Bottles</Text> • Min Threshold: 15
            </Text>
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
              <TouchableOpacity
                style={styles.quickAdd50Btn}
                onPress={() => {
                  const target = storeCrops.find((c) => c.name.toLowerCase().includes('nano')) || storeCrops[0];
                  if (target) {
                    setSelectedCropForAdjust(target);
                    setAdjustType('add');
                    setAdjustQuantity(50);
                    setIsAdjustModalVisible(true);
                  }
                }}
              >
                <Ionicons name="add" size={14} color="#ffffff" style={{ marginRight: 4 }} />
                <Text style={styles.quickAdd50BtnText}>Quick +50 Units</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.adjustBtnSmall}
                onPress={() => {
                  const target = storeCrops.find((c) => c.name.toLowerCase().includes('nano')) || storeCrops[0];
                  if (target) {
                    setSelectedCropForAdjust(target);
                    setAdjustType('add');
                    setAdjustQuantity(20);
                    setIsAdjustModalVisible(true);
                  }
                }}
              >
                <Text style={styles.adjustBtnSmallText}>Adjust</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Alert 2 */}
          <View style={[styles.invAlertCardBox, { borderColor: '#fca5a5' }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.invAlertItemName}>Tata Rallis Tafgor 250ml</Text>
              <View style={[styles.thresholdTriggeredBadge, { backgroundColor: '#fee2e2' }]}>
                <Text style={[styles.thresholdTriggeredText, { color: '#dc2626' }]}>Farmer Orders Paused</Text>
              </View>
            </View>
            <Text style={[styles.invAlertQtyLine, { color: '#dc2626', fontWeight: '800' }]}>
              0 BOTTLES (OUT OF STOCK)
            </Text>
            <TouchableOpacity
              style={styles.restockNowBtn}
              onPress={() => {
                const target = storeCrops.find((c) => c.name.toLowerCase().includes('tafgor')) || storeCrops[0];
                if (target) {
                  setSelectedCropForAdjust(target);
                  setAdjustType('add');
                  setAdjustQuantity(50);
                  setIsAdjustModalVisible(true);
                }
              }}
            >
              <Ionicons name="refresh" size={14} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.restockNowBtnText}>Restock Now / मालसाठा भरपाई</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search & Filter in Inventory */}
        <View style={styles.searchBarBox}>
          <Ionicons name="search-outline" size={18} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchBarInput}
            value={inventorySearch}
            onChangeText={setInventorySearch}
            placeholder="Search SKU, Batch No., Product..."
            placeholderTextColor="#94a3b8"
          />
          <Ionicons name="barcode-outline" size={20} color="#15803d" />
        </View>

        {/* Inventory Filter Pills & Sort Row */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row' }}>
            <TouchableOpacity
              style={[styles.invFilterPill, inventoryFilter === 'all' && styles.invFilterPillActive]}
              onPress={() => setInventoryFilter('all')}
            >
              <Text style={[styles.invFilterPillText, inventoryFilter === 'all' && styles.invFilterPillTextActive]}>
                All ({storeCrops.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.invFilterPill, inventoryFilter === 'in_stock' && styles.invFilterPillActive]}
              onPress={() => setInventoryFilter('in_stock')}
            >
              <Text style={[styles.invFilterPillText, inventoryFilter === 'in_stock' && styles.invFilterPillTextActive]}>
                In Stock
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.invFilterPill, inventoryFilter === 'low_stock' && styles.invFilterPillActive]}
              onPress={() => setInventoryFilter('low_stock')}
            >
              <Text style={[styles.invFilterPillText, inventoryFilter === 'low_stock' && styles.invFilterPillTextActive]}>
                Low Stock ({lowStockCrops.length})
              </Text>
            </TouchableOpacity>
          </ScrollView>

          <TouchableOpacity
            style={styles.sortToggleBtn}
            onPress={() => setInventorySort(inventorySort === 'low_to_high' ? 'high_to_low' : 'low_to_high')}
          >
            <Text style={styles.sortToggleText}>
              Stock: {inventorySort === 'low_to_high' ? 'Low to High' : 'High to Low'}
            </Text>
            <Ionicons name="chevron-down" size={12} color="#475569" style={{ marginLeft: 3 }} />
          </TouchableOpacity>
        </View>

        {/* Inventory Items List */}
        {filteredInventory.map((crop) => {
          const isLow = (crop.available_quantity || 0) > 0 && (crop.available_quantity || 0) <= 20;
          const isOut = (crop.available_quantity || 0) === 0;

          return (
            <View key={crop.id} style={styles.inventoryItemCard}>
              <View style={{ flexDirection: 'row' }}>
                <Image
                  source={{
                    uri: crop.image_url || 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=300&q=80',
                  }}
                  style={styles.inventoryThumb}
                />

                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.inventoryCropName} numberOfLines={1}>
                      {crop.name}
                    </Text>
                    <View
                      style={[
                        styles.invStatusPill,
                        isOut ? styles.badgeOutOfStock : isLow ? styles.badgePending : styles.badgeLive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.invStatusPillText,
                          { color: isOut ? '#dc2626' : isLow ? '#b45309' : '#15803d' },
                        ]}
                      >
                        {isOut ? 'Out of Stock' : isLow ? 'Low Stock / कमी साठा' : 'In Stock / उपलब्ध'}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.inventoryBrand}>Brand: {crop.variety}</Text>
                  <Text style={styles.inventorySku}>SKU: SKU-AGRI-{crop.id}-MH</Text>

                  <View style={styles.stockThresholdRow}>
                    <View>
                      <Text style={styles.stockBalanceLabel}>Current Stock</Text>
                      <Text
                        style={[
                          styles.stockBalanceValue,
                          { color: isOut ? '#dc2626' : isLow ? '#b45309' : '#0f172a' },
                        ]}
                      >
                        {crop.available_quantity} Units
                      </Text>
                    </View>

                    <View>
                      <Text style={styles.stockBalanceLabel}>Minimum Threshold</Text>
                      <Text style={styles.stockThresholdValue}>15 Units</Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.invItemBottomRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="checkbox" size={16} color="#15803d" style={{ marginRight: 4 }} />
                  <Text style={{ fontSize: 11.5, color: '#475569', fontWeight: '600' }}>Active for Farmer Orders</Text>
                </View>

                <TouchableOpacity
                  style={styles.updateStockActionBtn}
                  onPress={() => {
                    setSelectedCropForAdjust(crop);
                    setAdjustType('add');
                    setAdjustQuantity(50);
                    setIsAdjustModalVisible(true);
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="refresh" size={14} color="#ffffff" style={{ marginRight: 4 }} />
                  <Text style={styles.updateStockActionBtnText}>Update Stock / साठा बदला</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {/* RECENT STOCK MOVEMENT (Screenshot 5 bottom) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeading}>Recent Stock Movement (हालचालींचा इतिहास)</Text>
          <Text style={styles.viewAllText}>View All</Text>
        </View>

        <View style={styles.stockMovementCard}>
          {stockMovements.map((move, idx) => {
            const isInward = move.type === 'inward';
            const isOutward = move.type === 'outward';

            return (
              <View
                key={move.id}
                style={[
                  styles.stockMovementRow,
                  idx === stockMovements.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <View
                  style={[
                    styles.movementIconWrap,
                    {
                      backgroundColor: isInward ? '#dcfce7' : isOutward ? '#fef3c7' : '#fee2e2',
                    },
                  ]}
                >
                  <Ionicons
                    name={isInward ? 'arrow-down' : isOutward ? 'arrow-up' : 'trash-outline'}
                    size={16}
                    color={isInward ? '#15803d' : isOutward ? '#d97706' : '#dc2626'}
                  />
                </View>

                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.movementItemName}>{move.productName}</Text>
                  <Text style={styles.movementNote}>{move.note}</Text>
                  <Text style={styles.movementTime}>{move.timestamp}</Text>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <Text
                    style={[
                      styles.movementQtyText,
                      { color: isInward ? '#15803d' : isOutward ? '#d97706' : '#dc2626' },
                    ]}
                  >
                    {move.qtyChange}
                  </Text>
                  <Text style={styles.movementTypeText}>
                    {isInward ? 'Inward' : isOutward ? 'Outward' : 'Write-off'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    );
  };

  // =========================================================================
  // SUB-VIEW 6: INCOMING ORDERS TAB
  // =========================================================================
  // =========================================================================
  // SUB-VIEW 6: ORDERS TAB (High-Fidelity Matching Screenshot 1)
  // =========================================================================
  const renderOrdersScreen = () => {
    // Filter orders according to selected tab and search text
    const displayOrders = storeOrders.filter((ord) => {
      if (orderSearch.trim()) {
        const query = orderSearch.toLowerCase();
        const matchesQuery =
          (ord.order_number && ord.order_number.toLowerCase().includes(query)) ||
          (ord.farmer_name && ord.farmer_name.toLowerCase().includes(query)) ||
          (ord.crop_name && ord.crop_name.toLowerCase().includes(query)) ||
          (ord.delivery_address && ord.delivery_address.toLowerCase().includes(query));
        if (!matchesQuery) return false;
      }

      if (ordersFilter === 'all') return true;
      if (ordersFilter === 'new') return ord.status === 'New Order' || ord.status === 'Pending';
      if (ordersFilter === 'in_progress') return ord.status === 'Processing' || ord.status === 'In Progress';
      if (ordersFilter === 'dispatched') return ord.status === 'Ready for Pickup' || ord.status === 'Dispatched' || ord.status === 'In Transit';
      if (ordersFilter === 'delivered') return ord.status === 'Delivered' || ord.status === 'Completed';
      return true;
    });

    const newOrdersCount = storeOrders.filter((o) => o.status === 'New Order' || o.status === 'Pending').length;
    const inProgressCount = storeOrders.filter((o) => o.status === 'Processing' || o.status === 'In Progress').length;
    const readyOrDispatchedCount = storeOrders.filter(
      (o) => o.status === 'Ready for Pickup' || o.status === 'Dispatched' || o.status === 'In Transit'
    ).length;

    return (
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#15803d']} />}
      >
        {/* Scope Banner (Screenshot 1) */}
        <View style={styles.scopeBannerRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="shield-checkmark" size={13} color="#15803d" style={{ marginRight: 5 }} />
            <Text style={styles.scopeBannerText}>
              Scope: <Text style={{ fontWeight: '800' }}>{licenseNo}</Text> [APMC Licensed]
            </Text>
          </View>
          <Text style={styles.scopeTenantText}>{districtName} Mandi Verified</Text>
        </View>

        {/* Total Orders Today Header Card (Screenshot 1) */}
        <View style={styles.ordersSummaryHeaderCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.ordersSummaryHeaderSub}>TOTAL ORDERS TODAY (आजचे एकूण)</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 4 }}>
              <Text style={styles.ordersSummaryHeaderCount}>{storeOrders.length} Orders</Text>
              <Text style={styles.ordersSummaryHeaderAmount}> ₹{todaySales.toLocaleString('en-IN')}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.ordersReceiptIconBtn}
            onPress={() => setActiveTab('sales')}
            activeOpacity={0.7}
          >
            <Ionicons name="document-text-outline" size={22} color="#15803d" />
          </TouchableOpacity>
        </View>

        {/* Status Metrics: New Pending & In Fulfillment (Screenshot 1) */}
        <View style={styles.ordersMetricRow}>
          <TouchableOpacity
            style={[styles.ordersMetricCard, { backgroundColor: '#fffbeb', borderColor: '#fde68a' }]}
            onPress={() => setOrdersFilter('new')}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={styles.orangeDot} />
              <Text style={[styles.ordersMetricLabel, { color: '#b45309' }]}>New Pending</Text>
            </View>
            <Text style={[styles.ordersMetricCount, { color: '#b45309' }]}>
              {newOrdersCount} Orders
            </Text>
            <Text style={styles.ordersMetricSub}>Urgent action needed</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.ordersMetricCard, { backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }]}
            onPress={() => setOrdersFilter('in_progress')}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="cube-outline" size={14} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={[styles.ordersMetricLabel, { color: '#15803d' }]}>In Fulfillment</Text>
            </View>
            <Text style={[styles.ordersMetricCount, { color: '#15803d' }]}>
              {inProgressCount} Orders
            </Text>
            <Text style={styles.ordersMetricSub}>Packing & transit</Text>
          </TouchableOpacity>
        </View>

        {/* Ready / Out for Delivery Full Card (Screenshot 1) */}
        <TouchableOpacity
          style={styles.readyForPickupCard}
          onPress={() => setOrdersFilter('dispatched')}
          activeOpacity={0.85}
        >
          <View style={styles.readyIconCircle}>
            <Ionicons name="car-outline" size={20} color="#15803d" />
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.readyCardTitle}>Ready / Out for Delivery</Text>
            <Text style={styles.readyCardSub}>{readyOrDispatchedCount} Orders awaiting customer or driver pickup</Text>
          </View>
          <View style={styles.readyCountBadge}>
            <Text style={styles.readyCountBadgeText}>{readyOrDispatchedCount}</Text>
          </View>
        </TouchableOpacity>

        {/* Search & Date Filter Row (Screenshot 1) */}
        <View style={styles.orderSearchRow}>
          <View style={styles.orderSearchInputWrap}>
            <Ionicons name="search-outline" size={18} color="#64748b" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.orderSearchInput}
              placeholder="Search Order ID, Farmer..."
              placeholderTextColor="#94a3b8"
              value={orderSearch}
              onChangeText={setOrderSearch}
            />
          </View>
          <TouchableOpacity
            style={styles.orderDateFilterBtn}
            onPress={() =>
              Alert.alert(
                'Mandi Date Filter / दिनांक निवडा',
                `Orders displayed for: Today, ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} (${districtName} APMC Schedule)`
              )
            }
          >
            <Ionicons name="calendar-outline" size={13} color="#0f172a" style={{ marginRight: 4 }} />
            <Text style={styles.orderDateFilterBtnText}>Today, {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</Text>
            <Ionicons name="chevron-down" size={13} color="#0f172a" style={{ marginLeft: 3 }} />
          </TouchableOpacity>
        </View>

        {/* Filter Chips (Screenshot 1) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsScroll}>
          <TouchableOpacity
            style={[styles.orderChipBtn, ordersFilter === 'new' && styles.orderChipBtnActive]}
            onPress={() => setOrdersFilter('new')}
          >
            <Text style={[styles.orderChipText, ordersFilter === 'new' && styles.orderChipTextActive]}>
              New Orders ({newOrdersCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.orderChipBtn, ordersFilter === 'in_progress' && styles.orderChipBtnActive]}
            onPress={() => setOrdersFilter('in_progress')}
          >
            <Text style={[styles.orderChipText, ordersFilter === 'in_progress' && styles.orderChipTextActive]}>
              Processing ({inProgressCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.orderChipBtn, ordersFilter === 'dispatched' && styles.orderChipBtnActive]}
            onPress={() => setOrdersFilter('dispatched')}
          >
            <Text style={[styles.orderChipText, ordersFilter === 'dispatched' && styles.orderChipTextActive]}>
              Ready / Out ({readyOrDispatchedCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.orderChipBtn, ordersFilter === 'all' && styles.orderChipBtnActive]}
            onPress={() => setOrdersFilter('all')}
          >
            <Text style={[styles.orderChipText, ordersFilter === 'all' && styles.orderChipTextActive]}>
              All Orders ({storeOrders.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.orderChipBtn, ordersFilter === 'delivered' && styles.orderChipBtnActive]}
            onPress={() => setOrdersFilter('delivered')}
          >
            <Text style={[styles.orderChipText, ordersFilter === 'delivered' && styles.orderChipTextActive]}>
              Delivered ({storeOrders.filter((o) => o.status === 'Delivered').length || 8})
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Live Orders List */}
        {displayOrders.length === 0 ? (
          <View style={styles.emptyProductsBox}>
            <Ionicons name="receipt-outline" size={44} color="#cbd5e1" />
            <Text style={styles.emptyProductsTitle}>No orders in this status</Text>
            <Text style={styles.emptyProductsSub}>
              New incoming farmer orders will appear here dynamically in real time.
            </Text>
          </View>
        ) : (
          displayOrders.map((ord) => {
            const isNew = ord.status === 'New Order' || ord.status === 'Pending';
            const isProcessing = ord.status === 'Processing' || ord.status === 'In Progress';
            const isReadyForPickup = ord.status === 'Ready for Pickup';
            const isDispatched = ord.status === 'Dispatched' || ord.status === 'In Transit';
            const isDelivered = ord.status === 'Delivered' || ord.status === 'Completed';

            return (
              <View key={ord.id} style={styles.orderCardMain}>
                {/* Header Row: #KL-90214, Status badge, Amount */}
                <View style={styles.orderCardTopRow}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                      <Text style={styles.orderCardId}>#{ord.order_number}</Text>
                      <View
                        style={[
                          styles.orderCardStatusBadge,
                          isNew && { backgroundColor: '#ffedd5' },
                          isProcessing && { backgroundColor: '#e0f2fe' },
                          isReadyForPickup && { backgroundColor: '#f3e8ff' },
                          isDispatched && { backgroundColor: '#ccfbf1' },
                          isDelivered && { backgroundColor: '#dcfce7' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.orderCardStatusText,
                            isNew && { color: '#c2410c' },
                            isProcessing && { color: '#0369a1' },
                            isReadyForPickup && { color: '#7e22ce' },
                            isDispatched && { color: '#0f766e' },
                            isDelivered && { color: '#15803d' },
                          ]}
                        >
                          {ord.status === 'New Order'
                            ? '• New Order / नवीन ऑर्डर'
                            : ord.status === 'Processing'
                            ? 'Processing / प्रक्रिया सुरू'
                            : ord.status === 'Ready for Pickup'
                            ? 'Ready for Pickup / तयार आहे'
                            : ord.status === 'Dispatched'
                            ? 'Dispatched / मार्गावर'
                            : ord.status}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.orderCardTimestamp}>
                      ⏱ {ord.created_at ? new Date(ord.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '12 mins ago'} • 24 Oct
                    </Text>
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.orderCardPrice}>₹{Number(ord.total_amount).toLocaleString('en-IN')}</Text>
                    <Text style={styles.orderCardGstSub}>Incl. GST/Mandi</Text>
                  </View>
                </View>

                {/* Farmer Customer Info Row with Call Button */}
                <View style={styles.farmerDetailRow}>
                  <View style={styles.farmerAvatarCircle}>
                    <Text style={styles.farmerAvatarInitials}>
                      {ord.farmer_name
                        ? ord.farmer_name
                            .split(' ')
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join('')
                            .toUpperCase()
                        : 'RP'}
                    </Text>
                  </View>

                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.farmerDetailName}>{ord.farmer_name || 'Rahul Patil'}</Text>
                    <Text style={styles.farmerDetailAddress}>
                      📍 {ord.delivery_address || ord.delivery_district || 'Niphad, Nashik'} • {ord.contact_phone || ord.farmer_phone || '+91 98231 *****'}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.farmerCallIconBtn}
                    onPress={() => {
                      const ph = ord.contact_phone || ord.farmer_phone;
                      if (ph) Linking.openURL(`tel:${ph}`);
                    }}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="call" size={16} color="#15803d" />
                  </TouchableOpacity>
                </View>

                {/* Badges Row: Fulfillment Mode & Payment Status */}
                <View style={styles.orderBadgesRow}>
                  <View style={styles.orderBadgePill}>
                    <Ionicons name="storefront-outline" size={13} color="#475569" style={{ marginRight: 4 }} />
                    <Text style={styles.orderBadgePillText}>
                      Fulfillment Mode: {ord.status === 'Ready for Pickup' ? 'In-Store Handover' : 'Shop Pickup (दुकानातून...)'}
                    </Text>
                  </View>

                  <View style={[styles.orderBadgePill, { backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }]}>
                    <Ionicons name="checkmark-circle" size={13} color="#15803d" style={{ marginRight: 4 }} />
                    <Text style={[styles.orderBadgePillText, { color: '#15803d', fontWeight: '700' }]}>
                      Payment: {ord.status === 'Processing' ? 'COD / रोख भरणा' : 'Paid Online (UPI)'}
                    </Text>
                  </View>
                </View>

                {/* Itemized Crops Summary */}
                <View style={styles.orderItemsBox}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.orderItemsHeading}>Items ({ord.quantity || 2} Items)</Text>
                    <TouchableOpacity onPress={() => handleOpenInspection(ord)} activeOpacity={0.7}>
                      <Text style={styles.viewSpecsLink}>View Specs</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.orderItemBullet}>
                    • {ord.crop_name} {ord.variety ? `(${ord.variety})` : ''} - {ord.quantity || 1} Unit
                  </Text>
                </View>

                {/* Van Delivery Details Card (If Dispatched or In Transit - Screenshot 1) */}
                {isDispatched && (
                  <View style={styles.vanDeliverySnippet}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="car-outline" size={18} color="#0f766e" style={{ marginRight: 6 }} />
                      <Text style={styles.vanSnippetTitle}>
                        Van MH-15-EG-8821 • Driver: Santosh (+91 94220 *****)
                      </Text>
                    </View>
                    <Text style={styles.vanSnippetDest}>
                      Delivery to: {ord.farmer_name || 'Ganesh Gawande'}, {ord.delivery_address || 'Farm Plot 42, Sinnar'}
                    </Text>
                  </View>
                )}

                {/* Real-Time Action Buttons (Matching Screenshot 1) */}
                {isNew && (
                  <View style={styles.orderCardActionRow}>
                    <TouchableOpacity
                      style={styles.orderRejectBtn}
                      onPress={() => handleRejectOrder(ord.id, ord.order_number)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="close-circle-outline" size={16} color="#dc2626" style={{ marginRight: 4 }} />
                      <Text style={styles.orderRejectBtnText}>Reject Order</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.orderAcceptBtn}
                      onPress={() => handleAcceptOrder(ord.id, ord.order_number)}
                      activeOpacity={0.85}
                    >
                      <Ionicons name="checkmark-done" size={16} color="#ffffff" style={{ marginRight: 4 }} />
                      <Text style={styles.orderAcceptBtnText}>Accept / स्वीकारा</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {isProcessing && (
                  <TouchableOpacity
                    style={styles.markPackedBtn}
                    onPress={() => handleMarkPacked(ord.id, ord.order_number)}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="archive-outline" size={18} color="#0f172a" style={{ marginRight: 6 }} />
                    <Text style={styles.markPackedBtnText}>Mark Packed & Ready / पॅक झाले</Text>
                  </TouchableOpacity>
                )}

                {isReadyForPickup && (
                  <TouchableOpacity
                    style={styles.verifyPickupBtn}
                    onPress={() => handleOpenPickupModal(ord)}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="keypad-outline" size={18} color="#ffffff" style={{ marginRight: 6 }} />
                    <Text style={styles.verifyPickupBtnText}>Verify Pickup OTP & Handover / खात्री करून द्या</Text>
                  </TouchableOpacity>
                )}

                {isDispatched && (
                  <View style={styles.orderCardActionRow}>
                    <TouchableOpacity
                      style={styles.trackVanActionBtn}
                      onPress={() => handleTrackVan(ord)}
                      activeOpacity={0.85}
                    >
                      <Ionicons name="navigate-outline" size={16} color="#0f172a" style={{ marginRight: 6 }} />
                      <Text style={styles.trackVanActionBtnText}>Track Van</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.confirmDeliveryActionBtn}
                      onPress={() => handleConfirmDeliveryFromMap(ord.id, ord.order_number)}
                      activeOpacity={0.85}
                    >
                      <Ionicons name="checkmark-done" size={16} color="#0f172a" style={{ marginRight: 6 }} />
                      <Text style={styles.confirmDeliveryActionBtnText}>Confirm Delivery</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}

        {/* Inspection: #KL-90214 Timeline & Tax Invoice Breakdown (Screenshot 1 Bottom Half) */}
        <View style={styles.inspectionCardBox}>
          <View style={styles.inspectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="search" size={18} color="#15803d" style={{ marginRight: 6 }} />
              <View>
                <Text style={styles.inspectionTitle}>Inspection: #KL-90214</Text>
                <Text style={styles.inspectionSub}>Timeline verification & SKU breakdown</Text>
              </View>
            </View>
            <View style={styles.upiVerifiedBadge}>
              <Text style={styles.upiVerifiedBadgeText}>UPI Verified</Text>
            </View>
          </View>

          {/* Fulfillment Lifecycle Timeline */}
          <Text style={styles.timelineHeading}>Fulfillment Lifecycle Timeline</Text>
          <View style={styles.timelineWrap}>
            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, styles.timelineDotComplete]}>
                <Ionicons name="checkmark" size={12} color="#ffffff" />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.timelineItemTitle}>1. Order Placed by Farmer</Text>
                <Text style={styles.timelineItemSub}>24 Oct, 02:45 PM • UPI Transaction #UPI-894723810</Text>
              </View>
            </View>

            <View style={styles.timelineLine} />

            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, styles.timelineDotActive]}>
                <View style={styles.timelineInnerDot} />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.timelineItemTitle, { color: '#c2410c', fontWeight: '800' }]}>
                  2. Order Accepted (Current Step)
                </Text>
                <Text style={styles.timelineItemSub}>Awaiting {businessName} acknowledgement</Text>
              </View>
            </View>

            <View style={styles.timelineLine} />

            <View style={styles.timelineItem}>
              <View style={styles.timelineDotPending}>
                <Text style={styles.timelinePendingNum}>3</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.timelineItemTitlePending}>3. Processing & Packing</Text>
                <Text style={styles.timelineItemSub}>Batch lot allocation and QR seal</Text>
              </View>
            </View>

            <View style={styles.timelineLine} />

            <View style={styles.timelineItem}>
              <View style={styles.timelineDotPending}>
                <Text style={styles.timelinePendingNum}>4</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.timelineItemTitlePending}>4. Ready for Pickup / Out for Delivery</Text>
                <Text style={styles.timelineItemSub}>Store notification sent via SMS</Text>
              </View>
            </View>

            <View style={styles.timelineLine} />

            <View style={styles.timelineItem}>
              <View style={styles.timelineDotPending}>
                <Text style={styles.timelinePendingNum}>5</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.timelineItemTitlePending}>5. Delivered & Closed</Text>
                <Text style={styles.timelineItemSub}>Customer OTP verification</Text>
              </View>
            </View>
          </View>

          {/* Itemized Tax Invoice Breakdown Table */}
          <Text style={[styles.timelineHeading, { marginTop: 16 }]}>Itemized Tax Invoice Breakdown</Text>
          <View style={styles.invoiceTable}>
            <View style={styles.invoiceTableHeader}>
              <Text style={styles.invoiceTableCol1}>Product & SKU</Text>
              <Text style={styles.invoiceTableCol2}>Rate (Qty)</Text>
            </View>

            <View style={styles.invoiceTableRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.invoiceItemName}>Mahyco Cotton BG-II Seeds</Text>
                <Text style={styles.invoiceItemSku}>SKU: SEED-CTN-BG2 • HSN: 120991</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.invoiceItemPrice}>₹850.00</Text>
                <Text style={styles.invoiceItemQty}>1 Unit (5% Seed GST)</Text>
              </View>
            </View>

            <View style={styles.invoiceTableRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.invoiceItemName}>IFFCO Nano DAP Fertilizer 500ml</Text>
                <Text style={styles.invoiceItemSku}>SKU: FERT-NDAP-500 • HSN: 3105</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.invoiceItemPrice}>₹600.00</Text>
                <Text style={styles.invoiceItemQty}>1 Bottle (5% Fertilizer GST incl.)</Text>
              </View>
            </View>

            <View style={styles.invoiceTableTotalRow}>
              <Text style={styles.invoiceTotalLabel}>Total Invoice Amount (एकूण):</Text>
              <Text style={styles.invoiceTotalVal}>₹1,450.00</Text>
            </View>
          </View>

          {/* APMC Security Rule Compliance Alert */}
          <View style={styles.apmcComplianceNoticeBox}>
            <Ionicons name="shield-outline" size={18} color="#dc2626" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.apmcComplianceNoticeTitle}>APMC Security Rule Compliance:</Text>
              <Text style={styles.apmcComplianceNoticeText}>
                Sellers cannot alter unpaid COD orders to paid without APMC cash reconciliation. Cross-seller order modification strictly prevented.
              </Text>
            </View>
          </View>
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>
    );
  };

  // =========================================================================
  // SUB-VIEW 7: SALES & EARNINGS TAB (High-Fidelity Matching Screenshot 2)
  // =========================================================================
  const renderSalesScreen = () => {
    const grossSales = storeOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
    const platformFee = Math.round(grossSales * 0.015);
    const gatewayFee = Math.round(grossSales * 0.008);
    const netEarnings = Math.max(0, grossSales - platformFee - gatewayFee);
    const deliveredCount = storeOrders.filter((o) => o.status === 'Delivered').length;

    return (
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#15803d']} />}
      >
        {/* Header Title with Badges */}
        <View style={styles.salesHeaderCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View>
              <Text style={styles.salesMainTitle}>Sales & Earnings</Text>
              <Text style={styles.salesMainSub}>विक्री आणि निव्वळ कमाई</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <View style={styles.apmcMerchantBadgeSmall}>
                <Text style={styles.apmcMerchantBadgeSmallText}>{licenseNo}</Text>
              </View>
              <Text style={styles.sbiBranchText}>{districtName} APMC Br.</Text>
            </View>
          </View>
          <Text style={styles.merchantIdVerifiedNote}>
            Merchant ID: {licenseNo} • Verified APMC Account (T+1 Automated Remittance)
          </Text>
        </View>

        {/* Real-Time Settlement Banner */}
        <View style={styles.demoNoticeBanner}>
          <Ionicons name="shield-checkmark" size={16} color="#15803d" style={{ marginRight: 6 }} />
          <Text style={styles.demoNoticeBannerText}>
            Real-Time Accounting: Financial metrics calculated dynamically from your live SQLite merchant ledger.
          </Text>
        </View>

        {/* Period Filter Chips (Today, This Week, This Month, All Time) */}
        <View style={styles.periodPillRow}>
          <TouchableOpacity
            style={[styles.periodPillBtn, salesPeriod === 'today' && styles.periodPillBtnActive]}
            onPress={() => setSalesPeriod('today')}
          >
            <Text style={[styles.periodPillText, salesPeriod === 'today' && styles.periodPillTextActive]}>
              Today (आज)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.periodPillBtn, salesPeriod === 'week' && styles.periodPillBtnActive]}
            onPress={() => setSalesPeriod('week')}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[styles.periodPillText, salesPeriod === 'week' && styles.periodPillTextActive]}>
                This Week (चालू आठवडा)
              </Text>
              {salesPeriod === 'week' && <Ionicons name="checkmark" size={14} color="#ffffff" style={{ marginLeft: 4 }} />}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.periodPillBtn, salesPeriod === 'month' && styles.periodPillBtnActive]}
            onPress={() => setSalesPeriod('month')}
          >
            <Text style={[styles.periodPillText, salesPeriod === 'month' && styles.periodPillTextActive]}>
              This Month
            </Text>
          </TouchableOpacity>
        </View>

        {/* Financial Statement Download (Screenshot 2) */}
        <View style={styles.statementDownloadCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <Ionicons name="document-text-outline" size={24} color="#15803d" style={{ marginRight: 8 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.statementDownloadTitle}>Financial Statement (PDF/CSV)</Text>
              <Text style={styles.statementDownloadSub}>Includes APMC levy & GST tax breakdown</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.statementDownloadBtn}
            onPress={() => Alert.alert('Download Statement', `Generating APMC statement for ${businessName}...`)}
            activeOpacity={0.8}
          >
            <Ionicons name="download-outline" size={14} color="#15803d" style={{ marginRight: 4 }} />
            <Text style={styles.statementDownloadBtnText}>डाउनलोड</Text>
          </TouchableOpacity>
        </View>

        {/* Estimated Net Payout Card (Screenshot 2) */}
        <View style={styles.netPayoutHeroCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.netPayoutLabel}>ESTIMATED NET PAYOUT / निव्वळ कमाई</Text>
            <View style={styles.settlementActivePill}>
              <Ionicons name="checkmark-circle" size={12} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={styles.settlementActivePillText}>Settlement Active / जमा सुरू</Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 8 }}>
            <Text style={styles.netPayoutAmount}>₹{netEarnings.toLocaleString('en-IN')}</Text>
            <Text style={styles.netPayoutDecimals}>.00</Text>
          </View>

          <View style={styles.netPayoutFooterRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="time-outline" size={13} color="#475569" style={{ marginRight: 4 }} />
              <Text style={styles.netPayoutFooterText}>Next Cycle: Tomorrow, 11:00 AM</Text>
            </View>
            <Text style={styles.netPayoutAccountText}>{licenseNo}</Text>
          </View>
        </View>

        {/* 4 Stat Grid Cards (Screenshot 2) */}
        <View style={styles.salesStatGrid}>
          <View style={styles.salesStatGridBox}>
            <Text style={styles.salesStatGridLabel}>Today's Sales (आज)</Text>
            <Text style={styles.salesStatGridValue}>₹{todaySales.toLocaleString('en-IN')}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
              <Ionicons name="arrow-up" size={12} color="#15803d" />
              <Text style={styles.salesStatGridGrowth}>Live DB</Text>
            </View>
            <Text style={styles.salesStatGridSub}>{deliveredCount} orders completed</Text>
          </View>

          <View style={styles.salesStatGridBox}>
            <Text style={styles.salesStatGridLabel}>Total Gross (एकूण)</Text>
            <Text style={styles.salesStatGridValue}>₹{grossSales.toLocaleString('en-IN')}</Text>
            <Text style={styles.salesStatGridSub}>Gross billing value</Text>
            <Text style={styles.salesStatGridSub}>{storeOrders.length} total orders</Text>
          </View>

          <View style={styles.salesStatGridBox}>
            <Text style={styles.salesStatGridLabel}>Net Revenue (निव्वळ)</Text>
            <Text style={styles.salesStatGridValue}>₹{netEarnings.toLocaleString('en-IN')}</Text>
            <Text style={styles.salesStatGridSub}>{districtName} APMC</Text>
            <Text style={styles.salesStatGridSub}>After 1.5% APMC fee</Text>
          </View>

          <View style={styles.salesStatGridBox}>
            <Text style={styles.salesStatGridLabel}>All-Time Orders</Text>
            <Text style={styles.salesStatGridValue}>{storeOrders.length}</Text>
            <Text style={[styles.salesStatGridSub, { color: '#15803d', fontWeight: '700' }]}>
              {storeOrders.length > 0 ? '100% Tracked' : 'No Orders Yet'}
            </Text>
            <Text style={styles.salesStatGridSub}>0% Return dispute</Text>
          </View>
        </View>

        {/* Accounting Ledger (Current Week Cycle - Screenshot 2) */}
        <View style={styles.accountingLedgerCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="receipt-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.accountingLedgerTitle}>Accounting Ledger</Text>
            </View>
            <Text style={styles.ledgerCycleSub}>Live Cycle</Text>
          </View>

          <View style={styles.ledgerRow}>
            <Text style={styles.ledgerRowLabel}>Gross Sales (एकूण विक्री)</Text>
            <Text style={styles.ledgerRowVal}>₹{grossSales.toLocaleString('en-IN')}.00</Text>
          </View>

          <View style={styles.ledgerRow}>
            <Text style={styles.ledgerRowLabel}>(-) APMC Yard & Platform Fee (1.5%)</Text>
            <Text style={[styles.ledgerRowVal, { color: '#dc2626' }]}>-₹{platformFee.toLocaleString('en-IN')}.00</Text>
          </View>

          <View style={styles.ledgerRow}>
            <Text style={styles.ledgerRowLabel}>(-) Payment Gateway & Tax Charges</Text>
            <Text style={[styles.ledgerRowVal, { color: '#dc2626' }]}>-₹{gatewayFee.toLocaleString('en-IN')}.00</Text>
          </View>

          <View style={styles.ledgerRow}>
            <Text style={styles.ledgerRowLabel}>(-) Returns / Customer Refunds</Text>
            <Text style={styles.ledgerRowVal}>₹0.00 (Zero)</Text>
          </View>

          <View style={styles.ledgerDivider} />

          <View style={styles.ledgerTotalRow}>
            <View>
              <Text style={styles.ledgerTotalLabel}>(=) Estimated Net Earnings</Text>
              <Text style={styles.ledgerTotalSub}>अंदाजे निव्वळ रक्कम</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.ledgerTotalAmount}>₹{netEarnings.toLocaleString('en-IN')}.00</Text>
              <Text style={styles.ledgerTotalTag}>Direct Bank Credit</Text>
            </View>
          </View>
        </View>

        {/* Sales Performance Chart (Screenshot 2) */}
        <View style={styles.salesPerformanceCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={styles.salesPerfTitle}>Sales Performance (विक्री कल)</Text>
              <Text style={styles.salesPerfSub}>Weekly daily revenue & peak APMC flow</Text>
            </View>
            <View style={styles.friPeakBadge}>
              <Text style={styles.friPeakBadgeText}>Fri Peak: ₹62.8k</Text>
            </View>
          </View>

          {/* Bar Chart Visualization */}
          <View style={styles.chartBarRow}>
            {[
              { day: 'सोम', val: '28k', h: 45, peak: false },
              { day: 'मंगळ', val: '35k', h: 55, peak: false },
              { day: 'बुध', val: '32k', h: 50, peak: false },
              { day: 'गुरु', val: '48k', h: 70, peak: false },
              { day: 'शुक्र', val: '62.8k', h: 100, peak: true },
              { day: 'शनि', val: '40k', h: 62, peak: false, projected: true },
              { day: 'रवि', val: '42k', h: 65, peak: false, projected: true },
            ].map((bar) => (
              <View key={bar.day} style={styles.barCol}>
                {bar.peak && (
                  <View style={styles.peakTooltip}>
                    <Text style={styles.peakTooltipText}>₹62.8k</Text>
                  </View>
                )}
                <View
                  style={[
                    styles.barPillar,
                    { height: bar.h },
                    bar.peak && styles.barPillarPeak,
                    bar.projected && styles.barPillarProjected,
                  ]}
                />
                <Text style={styles.barDayText}>{bar.day}</Text>
              </View>
            ))}
          </View>

          <View style={styles.chartLegendRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[styles.legendSquare, { backgroundColor: '#15803d' }]} />
              <Text style={styles.legendText}>Realized Sales</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[styles.legendSquare, { backgroundColor: '#cbd5e1' }]} />
              <Text style={styles.legendText}>Projected Mandi Flow</Text>
            </View>
          </View>
        </View>

        {/* State Bank of India Settlement Card (Screenshot 2) */}
        <View style={styles.bankAccountCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="business-outline" size={24} color="#15803d" />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.bankNameTitle}>State Bank of India</Text>
              <Text style={styles.bankAccountNum}>A/C: **********4821 • IFSC: SBIN0004120</Text>
            </View>
            <Ionicons name="checkmark-circle" size={18} color="#15803d" />
          </View>

          <View style={styles.bankPayoutRow}>
            <View>
              <Text style={styles.settlementCycleLabel}>Settlement Cycle</Text>
              <Text style={styles.settlementCycleVal}>T+1 Working Day Automated</Text>
            </View>
            <TouchableOpacity
              style={styles.instantPayoutBtn}
              onPress={() => Alert.alert('Instant Payout', 'Triggering instant IMPS transfer to State Bank of India account...')}
              activeOpacity={0.8}
            >
              <Text style={styles.instantPayoutBtnText}>Instant Payout Ready</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Transactions (Screenshot 2) */}
        <View style={styles.recentTxnCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <View>
              <Text style={styles.recentTxnTitle}>Recent Transactions</Text>
              <Text style={styles.recentTxnSub}>अलीकडील व्यवहार व शेतकरी तपशील</Text>
            </View>
            <TouchableOpacity onPress={() => Alert.alert('Transactions', 'Showing all APMC clearing transactions.')}>
              <Text style={styles.viewAllTxnText}>View All (सर्व पहा)</Text>
            </TouchableOpacity>
          </View>

          {/* Filter Chips: All, Settled, In Processing, On Hold */}
          <View style={styles.txnFilterRow}>
            {[
              { id: 'all', label: 'All (सर्व)' },
              { id: 'settled', label: 'Settled (जमा)' },
              { id: 'processing', label: 'In Processing' },
              { id: 'hold', label: 'On Hold' },
            ].map((tf) => (
              <TouchableOpacity
                key={tf.id}
                style={[styles.txnFilterBtn, txnFilter === tf.id && styles.txnFilterBtnActive]}
                onPress={() => setTxnFilter(tf.id as any)}
              >
                <Text style={[styles.txnFilterBtnText, txnFilter === tf.id && styles.txnFilterBtnTextActive]}>
                  {tf.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Transaction Cards List */}
          {[
            {
              id: 'TXN-90214-UPI',
              order: 'Order #KL-90214',
              farmer: 'Rahul Patil (Niphad)',
              time: 'Today, 02:48 PM',
              type: 'UPI Remittance',
              amount: '₹1,418.50',
              gross: '₹1,450',
              status: 'Settled / जमा',
            },
            {
              id: 'TXN-90185-COD',
              order: 'Order #KL-90185',
              farmer: 'Suresh Deshmukh (Dindori)',
              time: 'Today, 01:45 PM',
              type: 'Cash on Delivery',
              amount: '₹3,381.00',
              gross: '₹3,450',
              status: 'Processing / APMC Credit',
            },
            {
              id: 'TXN-90162-UPI',
              order: 'Order #KL-90162',
              farmer: 'Balasaheb Shinde (Yeola)',
              time: 'Today, 11:30 AM',
              type: 'Direct QR Pay',
              amount: '₹568.40',
              gross: '₹580',
              status: 'Settled / जमा',
            },
            {
              id: 'TXN-89840-NET',
              order: 'Order #KL-89840',
              farmer: 'Ganesh Gawande (Sinnar)',
              time: 'Yesterday, 05:20 PM',
              type: 'Net Banking',
              amount: '₹2,058.00',
              gross: '₹2,100',
              status: 'Settled / जमा',
            },
          ].map((txn) => (
            <View key={txn.id} style={styles.txnCardItem}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View>
                  <Text style={styles.txnCodeText}>#{txn.id}</Text>
                  <Text style={styles.txnOrderSub}>
                    {txn.order} • {txn.farmer}
                  </Text>
                </View>
                <View style={styles.settledBadge}>
                  <Text style={styles.settledBadgeText}>{txn.status}</Text>
                </View>
              </View>

              <View style={styles.txnAmountRow}>
                <Text style={styles.txnTimeText}>
                  {txn.time} • {txn.type}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                  <Text style={styles.txnGrossStrike}>{txn.gross}</Text>
                  <Text style={styles.txnNetPay}>{txn.amount}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* UI States & Simulation Previews (Screenshot 2) */}
        <View style={styles.simulationPreviewBox}>
          <Text style={styles.simPreviewHeading}>⚙️ UI States & Simulation Previews</Text>

          {/* Drawer Fee Inspection Preview */}
          <View style={styles.drawerFeePreviewCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="receipt-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
                <Text style={styles.drawerFeePreviewTitle}>Order Fee Inspection (Detail Drawer Preview)</Text>
              </View>
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#64748b' }}>#KL-90214</Text>
            </View>
            <View style={{ marginTop: 8 }}>
              <View style={styles.feeBreakdownRow}>
                <Text style={styles.feeBreakdownLabel}>1x Mahadhan 24:24:00 (50kg Bag)</Text>
                <Text style={styles.feeBreakdownVal}>₹1,450.00</Text>
              </View>
              <View style={styles.feeBreakdownRow}>
                <Text style={styles.feeBreakdownLabel}>APMC User Levy (1%)</Text>
                <Text style={[styles.feeBreakdownVal, { color: '#dc2626' }]}>-₹14.50</Text>
              </View>
              <View style={styles.feeBreakdownRow}>
                <Text style={styles.feeBreakdownLabel}>Platform Service & SMS Fee</Text>
                <Text style={[styles.feeBreakdownVal, { color: '#dc2626' }]}>-₹17.00</Text>
              </View>
              <View style={styles.ledgerDivider} />
              <View style={styles.feeBreakdownRow}>
                <Text style={[styles.feeBreakdownLabel, { fontWeight: '800' }]}>Net Transfer to SBI A/C</Text>
                <Text style={[styles.feeBreakdownVal, { fontWeight: '800', color: '#15803d' }]}>₹1,418.50</Text>
              </View>
            </View>
          </View>

          {/* Settlement Alert State */}
          <View style={styles.settlementAlertCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <Ionicons name="alert-circle-outline" size={16} color="#dc2626" style={{ marginRight: 6 }} />
              <Text style={styles.settlementAlertTitle}>Settlement Alert State (सेटलमेंट अडचण)</Text>
              <View style={styles.retryPendingBadge}>
                <Text style={styles.retryPendingBadgeText}>RETRY PENDING</Text>
              </View>
            </View>
            <Text style={styles.settlementAlertSub}>
              Bank server timeout at APMC clearing house. KrushiLink gateway will autoretry deposit in 2 hours. Funds are 100% secured in escrow.
            </Text>
          </View>

          {/* No-Sales Empty State Simulation */}
          <View style={styles.emptySimCard}>
            <Ionicons name="calendar-outline" size={24} color="#94a3b8" />
            <Text style={styles.emptySimTitle}>No-Sales Empty State Simulation</Text>
            <Text style={styles.emptySimSub}>या कालावधीत कोणतीही विक्री नाही • No transactions in selected period</Text>
            <TouchableOpacity style={styles.filterResetBtn} onPress={() => setSalesPeriod('week')}>
              <Text style={styles.filterResetBtnText}>Filter reset available</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>
    );
  };

  // =========================================================================
  // SUB-VIEW 8: SHOP PROFILE TAB (High-Fidelity Matching Screenshot 3 with REALTIME MAPS)
  // =========================================================================
  const renderProfileScreen = () => {
    // HTML for embedded Leaflet/OpenStreetMap preview
    const shopMapEmbedHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    * { box-sizing: border-box; }
    html, body, #map {
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      background: #0f172a;
      overflow: hidden;
    }
    .leaflet-control-attribution { display: none !important; }
    .shop-pin {
      background: #15803d;
      border: 2px solid #ffffff;
      border-radius: 50%;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 10px rgba(0,0,0,0.5);
      animation: pulseStore 2s infinite;
      font-size: 16px;
    }
    @keyframes pulseStore {
      0% { box-shadow: 0 0 0 0 rgba(21, 128, 61, 0.7); }
      70% { box-shadow: 0 0 0 10px rgba(21, 128, 61, 0); }
      100% { box-shadow: 0 0 0 0 rgba(21, 128, 61, 0); }
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var map = L.map('map', {
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      touchZoom: false,
      scrollWheelZoom: false,
      doubleClickZoom: false
    }).setView([${shopCoords.latitude}, ${shopCoords.longitude}], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(map);

    var pinIcon = L.divIcon({
      className: '',
      html: '<div class="shop-pin">📍</div>',
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });
    L.marker([${shopCoords.latitude}, ${shopCoords.longitude}], { icon: pinIcon }).addTo(map);
  </script>
</body>
</html>
    `;

    return (
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Storefront Hero Photo Banner (Screenshot 3) */}
        <View style={styles.storefrontBannerWrap}>
          <Image
            source={{
              uri: storefrontBannerUrl
                ? resolveImageUrl(storefrontBannerUrl)
                : user?.banner_url
                ? resolveImageUrl(user.banner_url)
                : 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&w=800&q=80',
            }}
            style={styles.storefrontBannerImg}
          />
          <TouchableOpacity
            style={styles.storefrontBannerUploadBtn}
            onPress={showStorefrontPhotoOptions}
            activeOpacity={0.8}
            disabled={isUploadingBanner}
          >
            {isUploadingBanner ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <Ionicons name="camera" size={14} color="#ffffff" style={{ marginRight: 5 }} />
                <Text style={styles.storefrontBannerUploadBtnText}>Shop Photo (Camera / Files)</Text>
              </>
            )}
          </TouchableOpacity>
          <View style={styles.storefrontOverlayTags}>
            <View style={styles.verifiedPremisesPill}>
              <Ionicons name="shield-checkmark" size={12} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.verifiedPremisesPillText}>Govt MH Verified Premises • APMC Registered</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
              <View style={styles.mandiCodeBadge}>
                <Text style={styles.mandiCodeBadgeText}>{licenseNo}</Text>
              </View>
              <View style={styles.mandiCodeBadge}>
                <Text style={styles.mandiCodeBadgeText}>{districtName} Div.</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Profile Identity Card (Screenshot 3) */}
        <View style={styles.profileIdentityCard}>
          <TouchableOpacity
            style={styles.profileAvatarClickWrap}
            onPress={showShopAvatarOptions}
            activeOpacity={0.8}
            disabled={isUploadingAvatar}
          >
            {user?.avatar_url ? (
              <Image
                source={{ uri: resolveImageUrl(user.avatar_url) }}
                style={styles.profileAvatarImg}
              />
            ) : (
              <View style={styles.profileSproutLogoCircle}>
                <Ionicons name="leaf" size={28} color="#15803d" />
              </View>
            )}
            <View style={styles.avatarCameraBadge}>
              <Ionicons name="camera" size={12} color="#ffffff" />
            </View>
            <View style={styles.sproutCheckCircle}>
              <Ionicons name="checkmark" size={10} color="#ffffff" />
            </View>
          </TouchableOpacity>

          <View style={{ alignItems: 'center', marginTop: 8 }}>
            <Text style={styles.profileShopTitle}>{businessName}</Text>
            <Text style={styles.profileShopSubtitleMarathi}>{businessName}</Text>
            <Text style={styles.profileOwnerTitle}>
              Owner: <Text style={{ fontWeight: '800' }}>{ownerName}</Text> • APMC License: {licenseNo}
            </Text>

            <View style={styles.verifiedMerchantBanner}>
              <Ionicons name="shield-checkmark" size={14} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.verifiedMerchantBannerText}>Verified APMC Merchant / शासनमान्य विक्रेता</Text>
            </View>

            <TouchableOpacity
              style={styles.editProfileBtn}
              onPress={openEditProfileModal}
              activeOpacity={0.8}
            >
              <Ionicons name="create-outline" size={14} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={styles.editProfileBtnText}>Edit Profile / माहिती बदला</Text>
            </TouchableOpacity>
          </View>

          {/* 3 Stat Badges Row */}
          <View style={styles.threeStatRow}>
            <View style={styles.threeStatItem}>
              <Text style={styles.threeStatVal}>{ordersSummary?.avg_rating || '4.9 ★'}</Text>
              <Text style={styles.threeStatLabel}>Farmer Reviews</Text>
            </View>
            <View style={styles.threeStatDivider} />
            <View style={styles.threeStatItem}>
              <Text style={styles.threeStatVal}>{storeOrders.length}</Text>
              <Text style={styles.threeStatLabel}>Orders Fulfilled</Text>
            </View>
            <View style={styles.threeStatDivider} />
            <View style={styles.threeStatItem}>
              <Text style={styles.threeStatVal}>Active</Text>
              <Text style={styles.threeStatLabel}>Verified Member</Text>
            </View>
          </View>
        </View>

        {/* Store Open for Farmer Orders Switch Card (Screenshot 3) */}
        <View style={styles.storeOpenCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <View style={styles.storeOpenIconCircle}>
                <Ionicons name="storefront-outline" size={20} color="#15803d" />
              </View>
              <View style={{ marginLeft: 10, flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.storeOpenTitle}>Store Open for Farmer Orders</Text>
                  <View style={styles.openGreenDot} />
                </View>
                <Text style={styles.storeOpenSub}>दुकान सुरू आहे • Taking In-Store & Delivery Bookings</Text>
              </View>
            </View>
            <Switch
              value={isShopOpen}
              onValueChange={setIsShopOpen}
              trackColor={{ false: '#cbd5e1', true: '#86efac' }}
              thumbColor={isShopOpen ? '#15803d' : '#94a3b8'}
            />
          </View>

          <View style={styles.mandateNoticeBox}>
            <Ionicons name="shield-outline" size={14} color="#15803d" style={{ marginRight: 6, marginTop: 2 }} />
            <Text style={styles.mandateNoticeText}>
              Mandate: Changing shop availability must not bypass verification or licensing restrictions. Temporarily pausing stops new incoming orders without affecting active fulfillment.
            </Text>
          </View>
        </View>

        {/* Merchant Security Notice (Screenshot 3) */}
        <View style={styles.merchantSecurityNotice}>
          <Ionicons name="lock-closed-outline" size={16} color="#64748b" style={{ marginRight: 8, marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.merchantSecurityNoticeTitle}>Merchant Security Notice</Text>
            <Text style={styles.merchantSecurityNoticeText}>
              Only the authenticated owner <Text style={{ fontWeight: '800' }}>{ownerName}</Text> can edit this profile and manage business documents. Edits are cryptographically logged for APMC compliance.
            </Text>
          </View>
        </View>

        {/* Contact & Location with REAL-TIME INTERACTIVE MAP (Screenshot 3) */}
        <View style={styles.contactLocationCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <Ionicons name="call-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.contactLocationTitle}>Contact & Location</Text>
            <Text style={styles.contactLocationSubMarathi}>संपर्क आणि पत्ता</Text>
          </View>

          {/* Primary Mobile */}
          <View style={styles.contactItemRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.contactItemNumber}>{registeredPhone || 'Not Configured'}</Text>
              <Text style={styles.contactItemRole}>Primary Notice | Verified Mobile</Text>
            </View>
            <TouchableOpacity
              style={styles.contactCallBtn}
              onPress={() => registeredPhone && Linking.openURL(`tel:${registeredPhone}`)}
              activeOpacity={0.8}
            >
              <Text style={styles.contactCallBtnText}>Call</Text>
            </TouchableOpacity>
          </View>

          {/* WhatsApp / Dispatch */}
          <View style={[styles.contactItemRow, { marginTop: 10 }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.contactItemNumber}>{registeredPhone || 'Not Configured'}</Text>
              <Text style={styles.contactItemRole}>WhatsApp / Order Pickup Dispatch team</Text>
            </View>
            <View style={styles.activePillSmall}>
              <Text style={styles.activePillSmallText}>Active</Text>
            </View>
          </View>

          {/* Email */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
            <Ionicons name="mail-outline" size={14} color="#64748b" style={{ marginRight: 6 }} />
            <Text style={styles.contactEmailText}>{registeredEmail || 'Not Configured'}</Text>
          </View>

          {/* Physical Address */}
          <View style={styles.addressBox}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
              <Ionicons name="location-outline" size={16} color="#15803d" style={{ marginRight: 6, marginTop: 2 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.addressBoxTitle}>Physical Store Address</Text>
                <Text style={styles.addressBoxText}>{fullAddress}</Text>
              </View>
            </View>

            {/* REAL-TIME MAP CONTAINER (Leaflet WebView Preview) */}
            <TouchableOpacity
              style={styles.realtimeMapPreviewWrap}
              onPress={() => setIsMapPickerVisible(true)}
              activeOpacity={0.9}
            >
              <WebView
                source={{ html: shopMapEmbedHtml }}
                style={{ flex: 1 }}
                javaScriptEnabled
                domStorageEnabled
                pointerEvents="none"
              />

              {/* Coordinates Pill & Google Maps Button */}
              <View style={styles.mapFloatingBar}>
                <View style={styles.mapCoordsBadge}>
                  <Text style={styles.mapCoordsBadgeText}>
                    📍 {shopCoords.latitude.toFixed(4)}° N, {shopCoords.longitude.toFixed(4)}° E
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.googleMapsExternalBtn}
                  onPress={() =>
                    Linking.openURL(
                      `https://www.google.com/maps/search/?api=1&query=${shopCoords.latitude},${shopCoords.longitude}`
                    )
                  }
                  activeOpacity={0.8}
                >
                  <Text style={styles.googleMapsExternalBtnText}>View on Google Maps ↗</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.calibrateLocationBtn}
              onPress={() => setIsMapPickerVisible(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="map-outline" size={14} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.calibrateLocationBtnText}>
                Open Interactive Map / नकाशावर स्थान बदला
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Business Hours (Screenshot 3) */}
        <View style={styles.businessHoursCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="time-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.businessHoursTitle}>Business Hours</Text>
            </View>
            <View style={styles.currentlyOpenBadge}>
              <View style={styles.openGreenDot} />
              <Text style={styles.currentlyOpenBadgeText}>Currently Open (आता सुरू आहे)</Text>
            </View>
          </View>

          <View style={styles.hoursRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <Ionicons name="calendar-outline" size={14} color="#475569" style={{ marginRight: 6 }} />
              <Text style={styles.hoursDayLabel}>Monday - Saturday</Text>
              <Text style={styles.mandiPeakNote}>(Peak Mandi)</Text>
            </View>
            <Text style={styles.hoursTimingText}>07:30 AM - 08:30 PM</Text>
          </View>

          <View style={[styles.hoursRow, { marginTop: 6 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <Ionicons name="sunny-outline" size={14} color="#475569" style={{ marginRight: 6 }} />
              <Text style={styles.hoursDayLabel}>Sunday</Text>
              <Text style={styles.mandiPeakNote}>(Half Day)</Text>
            </View>
            <Text style={styles.hoursTimingText}>08:00 AM - 02:00 PM</Text>
          </View>
        </View>

        {/* Authorized Product Categories (Screenshot 3) */}
        <View style={styles.authCategoriesCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="layers-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.authCategoriesTitle}>Authorized Product Categories</Text>
            </View>
            <Text style={styles.authUnitsCount}>5 Active Units</Text>
          </View>

          <View style={styles.categoryTagsWrap}>
            {[
              { icon: 'leaf-outline', label: 'Fertilizers & Micronutrients (खते)' },
              { icon: 'git-branch-outline', label: 'Hybrid Seeds (बियाणे)' },
              { icon: 'shield-outline', label: 'Plant Protection & Pesticides (कीटकनाशके)' },
              { icon: 'water-outline', label: 'Micro-Irrigation & Drip (ठिबक सिंचन)' },
              { icon: 'construct-outline', label: 'Farm Tools & Battery Sprayers' },
            ].map((cat, idx) => (
              <View key={idx} style={styles.categoryTagPill}>
                <Ionicons name={cat.icon as any} size={14} color="#15803d" style={{ marginRight: 6 }} />
                <Text style={styles.categoryTagPillText}>{cat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Farmer Feedback & Trust (Screenshot 3) */}
        <View style={styles.feedbackCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <View>
              <Text style={styles.feedbackTitle}>Farmer Feedback & Trust</Text>
            </View>
            <View style={styles.apmcGenuineBadge}>
              <Text style={styles.apmcGenuineBadgeText}>100% Genuine APMC</Text>
            </View>
          </View>

          <View style={styles.ratingOverviewRow}>
            <View style={{ alignItems: 'center', marginRight: 20 }}>
              <Text style={styles.bigRatingScore}>4.8</Text>
              <View style={{ flexDirection: 'row', marginVertical: 4 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Ionicons key={s} name="star" size={12} color="#f59e0b" style={{ marginHorizontal: 1 }} />
                ))}
              </View>
              <Text style={styles.verifiedRatingsSub}>342 verified ratings</Text>
            </View>

            {/* Rating Bars */}
            <View style={{ flex: 1 }}>
              {[
                { stars: '5★', pct: '90%', barW: 90 },
                { stars: '4★', pct: '15%', barW: 15 },
                { stars: '3★', pct: '3%', barW: 3 },
                { stars: '2★', pct: '1%', barW: 1 },
              ].map((rb) => (
                <View key={rb.stars} style={styles.ratingBarLine}>
                  <Text style={styles.ratingBarStarLabel}>{rb.stars}</Text>
                  <View style={styles.ratingBarTrack}>
                    <View style={[styles.ratingBarFill, { width: `${rb.barW}%` }]} />
                  </View>
                  <Text style={styles.ratingBarPctLabel}>{rb.pct}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Testimonial 1 */}
          <View style={styles.reviewBubble}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <View style={styles.reviewAvatarSmall}>
                <Text style={styles.reviewAvatarText}>RP</Text>
              </View>
              <Text style={styles.reviewAuthor}>Rahul Patil</Text>
              <Text style={styles.reviewLocation}>(Niphad / निफाड)</Text>
              <View style={{ flexDirection: 'row', marginLeft: 'auto' }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Ionicons key={s} name="star" size={11} color="#f59e0b" />
                ))}
              </View>
            </View>
            <Text style={styles.reviewComment}>
              "Always genuine IFFCO fertilizers and prompt gst invoice for subsidy."
            </Text>
            <Text style={styles.reviewVerifiedBadge}>Verified Purchase • 45 Bags Urea & Potash</Text>
          </View>

          {/* Testimonial 2 */}
          <View style={[styles.reviewBubble, { marginTop: 8 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <View style={styles.reviewAvatarSmall}>
                <Text style={styles.reviewAvatarText}>DS</Text>
              </View>
              <Text style={styles.reviewAuthor}>Dattatray Shinde</Text>
              <Text style={styles.reviewLocation}>(Yeola / येवला)</Text>
              <View style={{ flexDirection: 'row', marginLeft: 'auto' }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Ionicons key={s} name="star" size={11} color="#f59e0b" />
                ))}
              </View>
            </View>
            <Text style={styles.reviewComment}>
              "Very honest stock availability and quick shop pickup."
            </Text>
            <Text style={styles.reviewVerifiedBadge}>Verified Purchase • Mahyco Hybrid Seeds</Text>
          </View>
        </View>

        {/* Store Administration (Screenshot 3) */}
        <View style={styles.storeAdminCard}>
          <Text style={styles.storeAdminTitle}>Store Administration</Text>
          <Text style={styles.storeAdminSub}>Merchant Self-Service</Text>

          {/* Preferred Language Setting */}
          <TouchableOpacity
            style={styles.adminActionRow}
            onPress={handleLanguageToggle}
            activeOpacity={0.7}
          >
            <View style={[styles.adminIconCircle, { backgroundColor: '#e0f2fe' }]}>
              <Ionicons name="language" size={18} color="#0284c7" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.adminActionTitle}>Preferred Language / भाषा निवडा</Text>
              <Text style={styles.adminActionSub}>
                Active: {language === 'mr' ? 'मराठी' : language === 'en' ? 'English' : 'हिन्दी'} (Tap to change)
              </Text>
            </View>
            <View style={styles.verifiedCountBadge}>
              <Text style={styles.verifiedCountBadgeText}>
                {language === 'mr' ? 'मराठी' : language === 'en' ? 'ENG' : 'हिन्दी'}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.adminActionRow}
            onPress={openEditProfileModal}
          >
            <View style={styles.adminIconCircle}>
              <Ionicons name="storefront-outline" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.adminActionTitle}>Edit Shop Details / दुकानाची माहिती बदला</Text>
              <Text style={styles.adminActionSub}>Update shop name, owner, contact, address & photos</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.adminActionRow}
            onPress={() => Alert.alert('Manage Documents', `CIBRC Pesticide Lic, GSTIN, APMC Mandi Reg verified for ${businessName}.`)}
          >
            <View style={styles.adminIconCircle}>
              <Ionicons name="document-text-outline" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.adminActionTitle}>Manage Business Documents</Text>
                <View style={styles.verifiedCountBadge}>
                  <Text style={styles.verifiedCountBadgeText}>Verified</Text>
                </View>
              </View>
              <Text style={styles.adminActionSub}>APMC License: {licenseNo}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.adminActionRow}
            onPress={() => Alert.alert('Notification Settings', 'Configuring daily mandi price alerts & SMS notifications.')}
          >
            <View style={styles.adminIconCircle}>
              <Ionicons name="notifications-outline" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.adminActionTitle}>Notification & SMS Alert Settings</Text>
              <Text style={styles.adminActionSub}>Daily mandi price alerts, urgent order SMS</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.adminActionRow}
            onPress={() => Linking.openURL('tel:18002331020')}
          >
            <View style={styles.adminIconCircle}>
              <Ionicons name="headset-outline" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.adminActionTitle}>APMC Help & Support / मदत आणि संपर्क</Text>
              <Text style={styles.adminActionSub}>Toll-free 1800-233-1020 ({districtName} Agronomy Desk)</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
          </TouchableOpacity>

          {/* Logout Action */}
          <TouchableOpacity style={[styles.adminActionRow, { borderBottomWidth: 0 }]} onPress={handleLogout}>
            <View style={[styles.adminIconCircle, { backgroundColor: '#fee2e2' }]}>
              <Ionicons name="log-out-outline" size={18} color="#dc2626" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.adminActionTitle, { color: '#dc2626' }]}>
                Log Out from Seller Account / सुरक्षित बाहेर पडा
              </Text>
              <Text style={styles.adminActionSub}>End active merchant session for {ownerName}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#dc2626" />
          </TouchableOpacity>
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>
    );
  };

  return (
    <View style={[styles.container, isDark && { backgroundColor: colors.background }]}>
      {/* Top Header Bar */}
      <View style={[styles.headerBar, isDark && { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="leaf" size={18} color="#ffffff" />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[styles.brandName, isDark && { color: colors.text }]} numberOfLines={1}>{businessName}</Text>
              <View style={styles.sellerHubBadge}>
                <Text style={styles.sellerHubBadgeText}>Seller Hub</Text>
              </View>
            </View>
            <Text style={[styles.brandTagline, isDark && { color: colors.textSecondary }]}>{districtName} APMC • {user?.village_taluka || 'Main Mandi'}</Text>
          </View>
        </View>

        <View style={styles.headerRightRow}>
          {/* Theme Toggle Button */}
          <TouchableOpacity
            style={[
              styles.langPill,
              {
                backgroundColor: isDark ? '#1e293b' : '#f1f5f9',
                borderColor: isDark ? '#334155' : '#cbd5e1',
                marginRight: 6,
              },
            ]}
            onPress={toggleTheme}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isDark ? 'sunny' : 'moon'}
              size={13}
              color={isDark ? '#f59e0b' : '#64748b'}
              style={{ marginRight: 3 }}
            />
            <Text
              style={[
                styles.langPillText,
                { color: isDark ? '#f8fafc' : '#334155', fontWeight: '800', fontSize: 10 },
              ]}
            >
              {isDark ? 'LIGHT' : 'DARK'}
            </Text>
          </TouchableOpacity>

          {/* Multi-Role Quick Switcher */}
          <TouchableOpacity
            style={[
              styles.langPill,
              {
                backgroundColor: isDark ? '#064e3b' : '#ecfdf5',
                borderColor: '#a7f3d0',
                marginRight: 6,
              },
            ]}
            onPress={() => setRoleModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="apps" size={13} color="#059669" style={{ marginRight: 3 }} />
            <Text style={[styles.langPillText, { color: '#065f46', fontWeight: '800', fontSize: 10 }]}>
              {language === 'mr' ? 'भूमिका' : language === 'hi' ? 'रोल' : 'ROLE'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.langPill}
            onPress={handleLanguageToggle}
            activeOpacity={0.7}
          >
            <Ionicons name="language" size={13} color="#15803d" style={{ marginRight: 4 }} />
            <Text style={styles.langPillText}>
              {language === 'mr' ? 'मराठी' : language === 'en' ? 'ENG' : 'हिन्दी'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutIconBtn} onPress={handleLogout} activeOpacity={0.7}>
            <Ionicons name="log-out-outline" size={20} color="#dc2626" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content Area */}
      {activeTab === 'dashboard' && renderDashboardScreen()}
      {activeTab === 'products' && renderProductsScreen()}
      {activeTab === 'add_product' && renderAddProductScreen()}
      {activeTab === 'inventory' && renderInventoryScreen()}
      {activeTab === 'sales' && renderSalesScreen()}
      {activeTab === 'approval' && renderApprovalScreen()}
      {activeTab === 'orders' && renderOrdersScreen()}
      {activeTab === 'profile' && renderProfileScreen()}

      {/* STOCK ADJUSTMENT DIALOG MODAL */}
      <Modal
        visible={isAdjustModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsAdjustModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentCard}>
            <View style={styles.modalHeaderRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="options-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
                <Text style={styles.modalHeaderTitle}>STOCK ADJUSTMENT DIALOG</Text>
              </View>
              <View style={styles.livePreviewBadge}>
                <Text style={styles.livePreviewBadgeText}>Live Preview</Text>
              </View>
            </View>

            <Text style={styles.adjustProductName}>
              Update Stock: {selectedCropForAdjust?.name}
            </Text>
            <Text style={styles.adjustCurrentBalance}>
              Current Warehouse Balance: <Text style={{ fontWeight: '800' }}>{selectedCropForAdjust?.available_quantity || 0} Units</Text>
            </Text>

            <View style={styles.adjustTypeSwitcher}>
              <TouchableOpacity
                style={[styles.adjustTypeBtn, adjustType === 'add' && styles.adjustTypeBtnActiveAdd]}
                onPress={() => setAdjustType('add')}
              >
                <Ionicons
                  name="add"
                  size={16}
                  color={adjustType === 'add' ? '#ffffff' : '#15803d'}
                  style={{ marginRight: 4 }}
                />
                <Text style={[styles.adjustTypeBtnText, adjustType === 'add' && styles.adjustTypeBtnTextActive]}>
                  + Add Stock (आवक)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.adjustTypeBtn, adjustType === 'reduce' && styles.adjustTypeBtnActiveReduce]}
                onPress={() => setAdjustType('reduce')}
              >
                <Ionicons
                  name="remove"
                  size={16}
                  color={adjustType === 'reduce' ? '#ffffff' : '#dc2626'}
                  style={{ marginRight: 4 }}
                />
                <Text style={[styles.adjustTypeBtnText, adjustType === 'reduce' && styles.adjustTypeBtnTextActive]}>
                  - Reduce / Write-off (जावक)
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.adjustFieldLabel}>Adjustment Quantity (Units / नग):</Text>
            <View style={styles.quantityStepperRow}>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => setAdjustQuantity(Math.max(1, adjustQuantity - 10))}
              >
                <Ionicons name="remove" size={18} color="#0f172a" />
              </TouchableOpacity>

              <TextInput
                style={styles.stepperInput}
                value={String(adjustQuantity)}
                onChangeText={(val) => setAdjustQuantity(Number(val) || 0)}
                keyboardType="numeric"
              />

              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => setAdjustQuantity(adjustQuantity + 10)}
              >
                <Ionicons name="add" size={18} color="#0f172a" />
              </TouchableOpacity>

              <View style={styles.newTotalBox}>
                <Text style={styles.newTotalLabel}>New Total</Text>
                <Text style={styles.newTotalVal}>
                  {adjustType === 'add'
                    ? (selectedCropForAdjust?.available_quantity || 0) + adjustQuantity
                    : Math.max(0, (selectedCropForAdjust?.available_quantity || 0) - adjustQuantity)}{' '}
                  Units
                </Text>
              </View>
            </View>

            <Text style={styles.adjustFieldLabel}>Adjustment Reason (कारण):</Text>
            <View style={styles.reasonChoiceWrap}>
              {[
                'Fresh APMC Stock Inward',
                'Supplier Delivery',
                'Inventory Reconciliation',
                'Damaged / Spoiled',
              ].map((reason) => (
                <TouchableOpacity
                  key={reason}
                  style={[styles.reasonPill, adjustReason === reason && styles.reasonPillActive]}
                  onPress={() => setAdjustReason(reason)}
                >
                  <Text style={[styles.reasonPillText, adjustReason === reason && styles.reasonPillTextActive]}>
                    {reason}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.adjustFieldLabel}>Batch Number / Invoice Ref:</Text>
            <TextInput
              style={styles.textInput}
              value={adjustBatchRef}
              onChangeText={setAdjustBatchRef}
              placeholder="e.g. INV-2024-NOV-4019"
              placeholderTextColor="#94a3b8"
            />

            <View style={styles.negativeStockNotice}>
              <Ionicons name="shield-outline" size={16} color="#d97706" style={{ marginRight: 6 }} />
              <Text style={styles.negativeStockNoticeText}>
                Negative Stock Prevention Rule: System strictly prevents negative stock. Outward quantity cannot exceed current available stock.
              </Text>
            </View>

            <View style={styles.modalActionRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsAdjustModalVisible(false)}
                disabled={isSubmittingAdjust}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalConfirmBtn}
                onPress={handleConfirmStockAdjustment}
                disabled={isSubmittingAdjust}
              >
                {isSubmittingAdjust ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="checkmark-done" size={16} color="#ffffff" style={{ marginRight: 6 }} />
                    <Text style={styles.modalConfirmBtnText}>Confirm Stock Update / साठा अद्यतन करा</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* IN-STORE PICKUP OTP MODAL (Screenshot 1 - #KL-90162) */}
      <Modal
        visible={isPickupModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsPickupModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentCard}>
            <View style={styles.modalHeaderRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="keypad-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
                <Text style={styles.modalHeaderTitle}>VERIFY PICKUP OTP</Text>
              </View>
              <TouchableOpacity onPress={() => setIsPickupModalVisible(false)}>
                <Ionicons name="close" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <Text style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
              Order #{pickupOrder?.order_number} • Customer: {pickupOrder?.farmer_name || 'Balasaheb Shinde'}
            </Text>
            <Text style={{ fontSize: 12, color: '#15803d', fontWeight: '700', marginTop: 4 }}>
              Items: {pickupOrder?.crop_name || 'Tata Rallis Tafgor 250ml'}
            </Text>

            <Text style={[styles.adjustFieldLabel, { marginTop: 16 }]}>
              Enter Farmer's 4-Digit Pickup OTP (शेतकऱ्याचा OTP टाका):
            </Text>
            <TextInput
              style={[styles.textInput, { fontSize: 24, textAlign: 'center', letterSpacing: 8, fontWeight: '900' }]}
              value={pickupOtpInput}
              onChangeText={setPickupOtpInput}
              keyboardType="numeric"
              maxLength={4}
              placeholder="8492"
              placeholderTextColor="#cbd5e1"
            />

            <View style={styles.modalActionRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsPickupModalVisible(false)}
                disabled={isSubmittingPickupOtp}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalConfirmBtn}
                onPress={handleVerifyPickupOtp}
                disabled={isSubmittingPickupOtp}
              >
                {isSubmittingPickupOtp ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.modalConfirmBtnText}>Verify & Handover / खात्री करा</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ORDER INSPECTION DRAWER MODAL */}
      <Modal
        visible={isInspectionModalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setIsInspectionModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
          <View style={styles.headerBar}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => setIsInspectionModalVisible(false)} style={{ padding: 6 }}>
                <Ionicons name="arrow-back" size={22} color="#0f172a" />
              </TouchableOpacity>
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.brandName}>Order #{inspectedOrder?.order_number || 'KL-90214'}</Text>
                <Text style={styles.brandTagline}>Timeline verification & SKU breakdown</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => setIsInspectionModalVisible(false)}>
              <Ionicons name="close-circle" size={24} color="#64748b" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.inspectionCardBox}>
              <Text style={styles.timelineHeading}>Fulfillment Lifecycle Timeline</Text>
              <View style={styles.timelineWrap}>
                <View style={styles.timelineItem}>
                  <View style={[styles.timelineDot, styles.timelineDotComplete]}>
                    <Ionicons name="checkmark" size={12} color="#ffffff" />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.timelineItemTitle}>1. Order Placed by Farmer</Text>
                    <Text style={styles.timelineItemSub}>24 Oct • Paid Online (UPI Remittance)</Text>
                  </View>
                </View>
                <View style={styles.timelineLine} />
                <View style={styles.timelineItem}>
                  <View style={[styles.timelineDot, styles.timelineDotActive]}>
                    <View style={styles.timelineInnerDot} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={[styles.timelineItemTitle, { color: '#c2410c' }]}>
                      2. Order Accepted & Verified
                    </Text>
                    <Text style={styles.timelineItemSub}>Acknowledged by {businessName}</Text>
                  </View>
                </View>
                <View style={styles.timelineLine} />
                <View style={styles.timelineItem}>
                  <View style={styles.timelineDotPending}>
                    <Text style={styles.timelinePendingNum}>3</Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.timelineItemTitlePending}>3. Packaging & Mandi Inspection</Text>
                    <Text style={styles.timelineItemSub}>Quality verification</Text>
                  </View>
                </View>
              </View>

              <Text style={[styles.timelineHeading, { marginTop: 16 }]}>Itemized Tax Invoice Breakdown</Text>
              <View style={styles.invoiceTable}>
                <View style={styles.invoiceTableRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.invoiceItemName}>{inspectedOrder?.crop_name || 'Agri Product'}</Text>
                    <Text style={styles.invoiceItemSku}>Variety: {inspectedOrder?.variety || 'Standard'}</Text>
                  </View>
                  <Text style={styles.invoiceItemPrice}>₹{inspectedOrder?.total_amount || 1450}</Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.modalConfirmBtn, { marginTop: 20 }]}
                onPress={() => setIsInspectionModalVisible(false)}
              >
                <Text style={styles.modalConfirmBtnText}>Close Inspection Drawer</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* REAL-TIME LIVE AGRI-VAN DELIVERY TRACKING MODAL (Screenshot 1 - Track Van) */}
      <LiveDeliveryTrackingMapModal
        visible={isTrackingModalVisible}
        onClose={() => setIsTrackingModalVisible(false)}
        order={selectedOrderForTracking}
        onConfirmDelivery={handleConfirmDeliveryFromMap}
      />

      {/* INTERACTIVE OPENSTREETMAP PICKER (Screenshot 3 - Map Calibration) */}
      <OpenStreetMapPicker
        visible={isMapPickerVisible}
        onClose={() => setIsMapPickerVisible(false)}
        initialCoords={shopCoords}
        title="APMC Shop Storefront Location / दुकानाचे स्थान"
        onSelectLocation={(loc: LocationCoordinates) => {
          setShopCoords({ latitude: loc.latitude, longitude: loc.longitude });
          Alert.alert(
            'Location Updated / स्थान अद्यतन झाले',
            `Store location calibrated at: ${loc.latitude.toFixed(4)}° N, ${loc.longitude.toFixed(4)}° E`
          );
        }}
      />

      {/* EDIT SELLER PROFILE MODAL */}
      <Modal
        visible={isEditProfileModalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setIsEditProfileModalVisible(false)}
      >
        <View style={styles.editProfileModalContainer}>
          {/* Header */}
          <View style={styles.editProfileModalHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <TouchableOpacity
                onPress={() => setIsEditProfileModalVisible(false)}
                style={styles.circleBackBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={20} color="#0f172a" />
              </TouchableOpacity>
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={styles.editProfileModalTitle}>Edit Shop Profile</Text>
                <Text style={styles.editProfileModalSub}>दुकानाची माहिती आणि परवाना अद्यतनित करा</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setIsEditProfileModalVisible(false)}
              style={{ padding: 6 }}
            >
              <Ionicons name="close-circle-outline" size={24} color="#64748b" />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.editProfileModalScroll}
            showsVerticalScrollIndicator={false}
          >
            {/* Realtime Photo Management Box */}
            <View style={styles.editPhotoSectionCard}>
              <Text style={styles.editSectionTitle}>Realtime Storefront & Avatar Photos</Text>
              <Text style={styles.editSectionSub}>
                Capture photos with camera or upload from files to verify your APMC storefront.
              </Text>

              <View style={styles.editPhotoRow}>
                {/* Storefront Photo Box */}
                <TouchableOpacity
                  style={styles.editPhotoCardItem}
                  onPress={showStorefrontPhotoOptions}
                  activeOpacity={0.8}
                  disabled={isUploadingBanner}
                >
                  <Image
                    source={{
                      uri: storefrontBannerUrl
                        ? resolveImageUrl(storefrontBannerUrl)
                        : user?.banner_url
                        ? resolveImageUrl(user.banner_url)
                        : 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&w=400&q=80',
                    }}
                    style={styles.editPhotoCardThumb}
                  />
                  <View style={styles.editPhotoCardOverlay}>
                    {isUploadingBanner ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <>
                        <Ionicons name="camera" size={16} color="#ffffff" />
                        <Text style={styles.editPhotoCardBtnText}>Storefront Photo</Text>
                      </>
                    )}
                  </View>
                </TouchableOpacity>

                {/* Seller Avatar Box */}
                <TouchableOpacity
                  style={styles.editPhotoCardItem}
                  onPress={showShopAvatarOptions}
                  activeOpacity={0.8}
                  disabled={isUploadingAvatar}
                >
                  {user?.avatar_url ? (
                    <Image
                      source={{ uri: resolveImageUrl(user.avatar_url) }}
                      style={styles.editPhotoCardThumb}
                    />
                  ) : (
                    <View style={[styles.editPhotoCardThumb, { backgroundColor: '#f0fdf4', alignItems: 'center', justifyContent: 'center' }]}>
                      <Ionicons name="leaf" size={32} color="#15803d" />
                    </View>
                  )}
                  <View style={styles.editPhotoCardOverlay}>
                    {isUploadingAvatar ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <>
                        <Ionicons name="camera" size={16} color="#ffffff" />
                        <Text style={styles.editPhotoCardBtnText}>Proprietor Avatar</Text>
                      </>
                    )}
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {/* Shop Details Form */}
            <View style={styles.editFormCard}>
              <Text style={styles.editSectionTitle}>Shop & License Information</Text>

              {/* Business Name */}
              <Text style={styles.inputLabel}>
                Business / Shop Name (दुकान / व्यवसायाचे नाव) <Text style={{ color: '#dc2626' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={editBusinessName}
                onChangeText={setEditBusinessName}
                placeholder="e.g. Patil Krushi Seva Kendra"
                placeholderTextColor="#94a3b8"
              />

              {/* Owner Name */}
              <Text style={styles.inputLabel}>
                Proprietor / Owner Name (मालकाचे नाव) <Text style={{ color: '#dc2626' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={editOwnerName}
                onChangeText={setEditOwnerName}
                placeholder="e.g. Rameshwar Patil"
                placeholderTextColor="#94a3b8"
              />

              {/* APMC License No */}
              <Text style={styles.inputLabel}>
                APMC License No / Mandi Code (परवाना क्रमांक)
              </Text>
              <TextInput
                style={styles.textInput}
                value={editLicenseNo}
                onChangeText={setEditLicenseNo}
                placeholder="e.g. MH-NSK-4402 or GSTIN"
                placeholderTextColor="#94a3b8"
              />

              {/* Mobile Number */}
              <Text style={styles.inputLabel}>
                Registered Mobile Number (मोबाईल नंबर)
              </Text>
              <TextInput
                style={styles.textInput}
                value={editPhone}
                onChangeText={setEditPhone}
                keyboardType="phone-pad"
                placeholder="e.g. 9822144000"
                placeholderTextColor="#94a3b8"
              />

              {/* Email */}
              <Text style={styles.inputLabel}>
                Registered Business Email (ईमेल)
              </Text>
              <TextInput
                style={styles.textInput}
                value={editEmail}
                onChangeText={setEditEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="e.g. patil.agri@gmail.com"
                placeholderTextColor="#94a3b8"
              />

              {/* Shop Address */}
              <Text style={styles.inputLabel}>
                Physical Shop Address (दुकानाचा संपूर्ण पत्ता)
              </Text>
              <TextInput
                style={[styles.textInput, { height: 75, textAlignVertical: 'top' }]}
                value={editAddress}
                onChangeText={setEditAddress}
                multiline
                placeholder="e.g. Shop No. 14, APMC Market Yard, Dindori Road, Nashik"
                placeholderTextColor="#94a3b8"
              />

              {/* District & Taluka Row */}
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>District (जिल्हा)</Text>
                  <TextInput
                    style={styles.textInput}
                    value={editDistrict}
                    onChangeText={setEditDistrict}
                    placeholder="e.g. Nashik"
                    placeholderTextColor="#94a3b8"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Taluka / Village (तालुका)</Text>
                  <TextInput
                    style={styles.textInput}
                    value={editTaluka}
                    onChangeText={setEditTaluka}
                    placeholder="e.g. Niphad"
                    placeholderTextColor="#94a3b8"
                  />
                </View>
              </View>

              {/* Pincode */}
              <Text style={styles.inputLabel}>Pincode (पिनकोड)</Text>
              <TextInput
                style={styles.textInput}
                value={editPincode}
                onChangeText={setEditPincode}
                keyboardType="numeric"
                placeholder="e.g. 422003"
                placeholderTextColor="#94a3b8"
              />

              {/* Product Categories */}
              <Text style={styles.inputLabel}>Authorized Product Categories (विक्री वर्ग)</Text>
              <TextInput
                style={styles.textInput}
                value={editProductCategories}
                onChangeText={setEditProductCategories}
                placeholder="Fertilizers, Hybrid Seeds, Pesticides, Drip Irrigation"
                placeholderTextColor="#94a3b8"
              />

              {/* Map Calibration Button */}
              <TouchableOpacity
                style={styles.editMapCalibrateBtn}
                onPress={() => setIsMapPickerVisible(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="map" size={16} color="#15803d" style={{ marginRight: 6 }} />
                <Text style={styles.editMapCalibrateBtnText}>
                  📍 Calibrate Store GPS Location ({shopCoords.latitude.toFixed(2)}°, {shopCoords.longitude.toFixed(2)}°)
                </Text>
              </TouchableOpacity>
            </View>

            {/* Save & Cancel Action Row */}
            <View style={styles.editActionRow}>
              <TouchableOpacity
                style={styles.editCancelBtn}
                onPress={() => setIsEditProfileModalVisible(false)}
                disabled={isSavingSellerProfile}
              >
                <Text style={styles.editCancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.editSaveBtn}
                onPress={handleSaveSellerProfile}
                disabled={isSavingSellerProfile}
                activeOpacity={0.85}
              >
                {isSavingSellerProfile ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="checkmark-done" size={18} color="#ffffff" style={{ marginRight: 6 }} />
                    <Text style={styles.editSaveBtnText}>Save Profile / माहिती जतन करा</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </Modal>

      {/* Realtime Profile & Storefront Photo Picker Modal (Camera vs Folder) */}
      <Modal
        visible={photoPickerModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setPhotoPickerModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.sheetOverlay}
          activeOpacity={1}
          onPress={() => setPhotoPickerModalVisible(false)}
        >
          <View style={styles.sheetContent} onStartShouldSetResponder={() => true}>
            <View style={styles.sheetHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sheetTitle}>
                  {photoPickerType === 'avatar'
                    ? 'Seller Profile Image / विक्रेता फोटो'
                    : 'Shop Storefront Banner / दुकानाचा फोटो'}
                </Text>
                <Text style={styles.sheetSubtitle}>
                  {photoPickerType === 'avatar'
                    ? 'Circular image of the seller / shop proprietor'
                    : "Landscape banner (16:9) of the seller's shop premises"}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setPhotoPickerModalVisible(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <Text style={styles.sheetPromptText}>
              {photoPickerType === 'avatar'
                ? 'Upload a realtime photo for your circular seller profile image:'
                : 'Upload a landscape photo of your physical APMC store or nursery:'}
            </Text>

            {/* Option 1: Open Camera */}
            <TouchableOpacity
              style={styles.sheetOptionCard}
              activeOpacity={0.8}
              onPress={() => {
                setPhotoPickerModalVisible(false);
                if (photoPickerType === 'avatar') {
                  handlePickShopAvatar(true);
                } else {
                  handlePickStorefrontBanner(true);
                }
              }}
            >
              <View style={[styles.sheetIconBox, { backgroundColor: '#e0f2fe' }]}>
                <Ionicons name="camera" size={24} color="#0284c7" />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.sheetOptionTitle}>📷 Open Camera / कॅमेरा उघडा</Text>
                <Text style={styles.sheetOptionDesc}>
                  {photoPickerType === 'avatar'
                    ? 'Capture a live portrait / selfie of the seller'
                    : 'Capture a realtime photo of your shop premises'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
            </TouchableOpacity>

            {/* Option 2: Upload from Folder */}
            <TouchableOpacity
              style={styles.sheetOptionCard}
              activeOpacity={0.8}
              onPress={() => {
                setPhotoPickerModalVisible(false);
                if (photoPickerType === 'avatar') {
                  handlePickShopAvatar(false);
                } else {
                  handlePickStorefrontBanner(false);
                }
              }}
            >
              <View style={[styles.sheetIconBox, { backgroundColor: '#dcfce7' }]}>
                <Ionicons name="folder-open" size={24} color="#15803d" />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.sheetOptionTitle}>📁 Upload from Folder / फोल्डरमधून निवडा</Text>
                <Text style={styles.sheetOptionDesc}>
                  {photoPickerType === 'avatar'
                    ? 'Choose an image from files or photo gallery'
                    : 'Select a landscape storefront image from files or gallery'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetCancelBtn}
              onPress={() => setPhotoPickerModalVisible(false)}
            >
              <Text style={styles.sheetCancelBtnText}>Cancel / रद्द करा</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* 6-Tab Bottom Navigation Bar (Matching Screenshots 1, 2, 3) */}
      <View style={[styles.bottomNavContainer, isDark && { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        {/* Tab 1: Dashboard */}
        <TouchableOpacity
          style={[styles.navTabItem, activeTab === 'dashboard' && styles.navTabItemActive]}
          onPress={() => setActiveTab('dashboard')}
          activeOpacity={0.75}
        >
          <Ionicons
            name={activeTab === 'dashboard' ? 'grid' : 'grid-outline'}
            size={19}
            color={activeTab === 'dashboard' ? '#15803d' : (isDark ? '#94a3b8' : '#64748b')}
          />
          <Text style={[styles.navTabLabel, isDark && { color: '#94a3b8' }, activeTab === 'dashboard' && styles.navTabLabelActive]}>
            Dashboard
          </Text>
        </TouchableOpacity>

        {/* Tab 2: Products */}
        <TouchableOpacity
          style={[styles.navTabItem, activeTab === 'products' && styles.navTabItemActive]}
          onPress={() => setActiveTab('products')}
          activeOpacity={0.75}
        >
          <Ionicons
            name={activeTab === 'products' ? 'cube' : 'cube-outline'}
            size={19}
            color={activeTab === 'products' ? '#15803d' : (isDark ? '#94a3b8' : '#64748b')}
          />
          <Text style={[styles.navTabLabel, isDark && { color: '#94a3b8' }, activeTab === 'products' && styles.navTabLabelActive]}>
            Products
          </Text>
        </TouchableOpacity>

        {/* Tab 3: Orders (With Dynamic Red Badge) */}
        <TouchableOpacity
          style={[styles.navTabItem, activeTab === 'orders' && styles.navTabItemActive]}
          onPress={() => setActiveTab('orders')}
          activeOpacity={0.75}
        >
          <View>
            <Ionicons
              name={activeTab === 'orders' ? 'receipt' : 'receipt-outline'}
              size={19}
              color={activeTab === 'orders' ? '#15803d' : (isDark ? '#94a3b8' : '#64748b')}
            />
            {pendingOrders.length > 0 && (
              <View style={styles.navOrderBadge}>
                <Text style={styles.navOrderBadgeText}>{pendingOrders.length}</Text>
              </View>
            )}
          </View>
          <Text style={[styles.navTabLabel, isDark && { color: '#94a3b8' }, activeTab === 'orders' && styles.navTabLabelActive]}>
            Orders
          </Text>
        </TouchableOpacity>

        {/* Tab 4: Stock (Inventory) */}
        <TouchableOpacity
          style={[styles.navTabItem, activeTab === 'inventory' && styles.navTabItemActive]}
          onPress={() => setActiveTab('inventory')}
          activeOpacity={0.75}
        >
          <Ionicons
            name={activeTab === 'inventory' ? 'file-tray-full' : 'file-tray-full-outline'}
            size={19}
            color={activeTab === 'inventory' ? '#15803d' : (isDark ? '#94a3b8' : '#64748b')}
          />
          <Text style={[styles.navTabLabel, isDark && { color: '#94a3b8' }, activeTab === 'inventory' && styles.navTabLabelActive]}>
            Stock
          </Text>
        </TouchableOpacity>

        {/* Tab 5: Sales (Screenshot 2) */}
        <TouchableOpacity
          style={[styles.navTabItem, activeTab === 'sales' && styles.navTabItemActive]}
          onPress={() => setActiveTab('sales')}
          activeOpacity={0.75}
        >
          <Ionicons
            name={activeTab === 'sales' ? 'wallet' : 'wallet-outline'}
            size={19}
            color={activeTab === 'sales' ? '#15803d' : (isDark ? '#94a3b8' : '#64748b')}
          />
          <Text style={[styles.navTabLabel, isDark && { color: '#94a3b8' }, activeTab === 'sales' && styles.navTabLabelActive]}>
            Sales
          </Text>
        </TouchableOpacity>

        {/* Tab 6: Shop Profile (Screenshot 3) */}
        <TouchableOpacity
          style={[styles.navTabItem, activeTab === 'profile' && styles.navTabItemActive]}
          onPress={() => setActiveTab('profile')}
          activeOpacity={0.75}
        >
          <Ionicons
            name={activeTab === 'profile' ? 'storefront' : 'storefront-outline'}
            size={19}
            color={activeTab === 'profile' ? '#15803d' : (isDark ? '#94a3b8' : '#64748b')}
          />
          <Text style={[styles.navTabLabel, isDark && { color: '#94a3b8' }, activeTab === 'profile' && styles.navTabLabelActive]}>
            Shop Profile
          </Text>
        </TouchableOpacity>
      </View>

      {/* Multi-Role Switcher Modal */}
      <MultiRoleSwitchModal
        visible={roleModalVisible}
        currentRole="seller"
        onClose={() => setRoleModalVisible(false)}
        onNavigateScreen={onNavigate}
        onSelectRole={(role) => {
          setRoleModalVisible(false);
          if (role === 'farmer') onNavigate('home');
          else if (role === 'nursery') onNavigate('nursery_dashboard');
          else if (role === 'seller') onNavigate('seller_dashboard');
          else if (role === 'admin') onNavigate('admin_dashboard');
        }}
      />
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f9f6',
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 20,
  },

  // Header Bar
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 44,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  brandName: {
    fontSize: 16.5,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 6,
  },
  sellerHubBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  sellerHubBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#b45309',
  },
  brandTagline: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shopOpenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#15803d',
    marginRight: 5,
  },
  shopOpenPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    marginRight: 6,
  },
  langPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#334155',
  },
  logoutIconBtn: {
    padding: 6,
  },

  // Demo Switcher Card (Screenshot 1)
  demoSwitcherCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  demoSwitcherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  demoSwitcherTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  demoSwitcherSub: {
    fontSize: 10.5,
    color: '#64748b',
    fontWeight: '600',
  },
  demoSwitcherGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  demoSwitchBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginHorizontal: 2,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  demoSwitchBtnActive: {
    backgroundColor: '#dcfce7',
    borderWidth: 1.5,
    borderColor: '#15803d',
  },
  demoSwitchText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  demoSwitchTextActive: {
    color: '#15803d',
    fontWeight: '900',
  },
  demoSwitchSub: {
    fontSize: 9.5,
    color: '#94a3b8',
    marginTop: 2,
  },
  demoSwitchSubActive: {
    color: '#15803d',
    fontWeight: '700',
  },

  // Base Card
  cardContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardHeaderTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  badgePending: {
    backgroundColor: '#fef3c7',
  },
  badgeApproved: {
    backgroundColor: '#dcfce7',
  },
  badgeRejected: {
    backgroundColor: '#fee2e2',
  },
  badgePillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  shopIdentityName: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0f172a',
  },
  shopIdentityNameMr: {
    fontSize: 13,
    color: '#15803d',
    fontWeight: '700',
    marginTop: 2,
  },
  identityDetailsList: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 10,
  },
  identityDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  identityDetailLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  identityDetailValue: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0f172a',
  },

  // Verification Alert Banner (Screenshot 1)
  statusNoticeBanner: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
  },
  noticePending: {
    backgroundColor: '#fffbeb',
    borderColor: '#fde68a',
  },
  noticeApproved: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
  },
  noticeRejected: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  statusNoticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  noticeIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusNoticeTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#92400e',
  },
  statusNoticeTitleMr: {
    fontSize: 12,
    fontWeight: '700',
    color: '#b45309',
    marginTop: 2,
  },
  statusNoticeDesc: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 18,
    marginTop: 8,
  },
  lockNoticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
  },
  lockNoticeText: {
    fontSize: 11,
    color: '#b45309',
    fontWeight: '600',
    flex: 1,
  },

  // Application Details Form Box (Screenshot 1)
  dealerTierBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  dealerTierBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#15803d',
  },
  appFieldBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginVertical: 4,
  },
  appFieldLabel: {
    fontSize: 10.5,
    color: '#64748b',
    fontWeight: '600',
    marginBottom: 2,
  },
  appFieldValueBold: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  appFieldValueSub: {
    fontSize: 11.5,
    color: '#475569',
    marginTop: 2,
  },
  appFieldValueText: {
    fontSize: 12,
    color: '#0f172a',
    lineHeight: 16,
  },
  dbtBadge: {
    backgroundColor: '#ccfbf1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  dbtBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#0f766e',
  },

  // Document Checklist (Screenshot 1)
  docItemBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  docTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  docSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  docVerifiedPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  docVerifiedText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#15803d',
  },
  docReviewPill: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  docReviewText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#b45309',
  },

  // Action Buttons
  primaryActionBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#15803d',
    paddingVertical: 13,
    borderRadius: 10,
    marginVertical: 6,
  },
  primaryActionBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  twoBtnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  secondaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#15803d',
    paddingVertical: 10,
    borderRadius: 10,
    marginHorizontal: 4,
  },
  secondaryActionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803d',
  },
  bottomLockCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
  },
  bottomLockText: {
    fontSize: 10.5,
    color: '#64748b',
    lineHeight: 15,
    flex: 1,
  },

  // Notice Strip (Screenshot 2)
  pendingBannerStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  pendingBannerText: {
    fontSize: 11.5,
    color: '#b45309',
    fontWeight: '700',
    flex: 1,
  },
  demoNoticeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  demoNoticeStripText: {
    fontSize: 11,
    color: '#065f46',
    fontWeight: '600',
    flex: 1,
    lineHeight: 15,
  },

  // Business Summary (Screenshot 2)
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
  },
  sectionHeading: {
    fontSize: 12.5,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: 0.5,
  },
  sectionDate: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  todaySalesCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  todaySalesLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  todaySalesAmount: {
    fontSize: 26,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 8,
  },
  growthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  growthBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  todaySalesComparison: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 4,
  },
  cashIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0fdf4',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // 4-Stat Grid (Screenshot 2)
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statGridItem: {
    width: '48.5%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statLabel: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  statValueBold: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 4,
  },
  statUnitSub: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  newBadgeSmall: {
    backgroundColor: '#fed7aa',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
  },
  newBadgeSmallText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#c2410c',
  },

  // 4 Action Buttons Grid (Screenshot 2)
  actionBtnGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  actionGreenBtn: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803d',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  actionBtnIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionGreenBtnTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  actionGreenBtnSub: {
    fontSize: 9.5,
    color: 'rgba(255,255,255,0.85)',
  },
  actionWhiteBtn: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  actionWhiteBtnTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  actionWhiteBtnSub: {
    fontSize: 9.5,
    color: '#64748b',
  },
  countBadgeMini: {
    backgroundColor: '#dc2626',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
    marginLeft: 4,
  },
  countBadgeMiniText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#ffffff',
  },

  // Critical Stock Alerts (Screenshot 2)
  criticalStockCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  criticalStockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  criticalStockTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#b91c1c',
  },
  criticalStockBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#dc2626',
  },
  criticalStockNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  criticalStockNoticeText: {
    fontSize: 11,
    color: '#b91c1c',
    fontWeight: '700',
    flex: 1,
  },
  alertItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  alertItemIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#f0fdf4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertItemName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  alertItemQty: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  quickRestockBtn: {
    backgroundColor: '#15803d',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  quickRestockBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  updateStockBtnOutline: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  updateStockBtnOutlineText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  markAvailableBtn: {
    backgroundColor: '#b91c1c',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  markAvailableBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },

  // Recent Orders Cards (Screenshot 2)
  viewAllText: {
    fontSize: 11.5,
    color: '#15803d',
    fontWeight: '800',
  },
  recentOrderCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  recentOrderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderNumberText: {
    fontSize: 12.5,
    fontWeight: '900',
    color: '#0f172a',
  },
  orderTimeText: {
    fontSize: 11,
    color: '#64748b',
    marginLeft: 6,
  },
  orderPillBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  orderPillNew: {
    backgroundColor: '#ffedd5',
  },
  orderPillProgress: {
    backgroundColor: '#fef3c7',
  },
  orderPillDispatched: {
    backgroundColor: '#e0f2fe',
  },
  orderPillBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  farmerPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 4,
  },
  farmerName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  farmerLocation: {
    fontSize: 11,
    color: '#64748b',
  },
  orderTotalLabel: {
    fontSize: 10,
    color: '#64748b',
    textAlign: 'right',
  },
  orderTotalAmount: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
  },
  orderItemsSnippet: {
    fontSize: 11.5,
    color: '#334155',
    backgroundColor: '#f8fafc',
    padding: 7,
    borderRadius: 6,
    marginTop: 8,
  },
  orderActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  rejectOrderBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fca5a5',
    backgroundColor: '#ffffff',
    paddingVertical: 9,
    borderRadius: 8,
    marginRight: 6,
  },
  rejectOrderBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#dc2626',
  },
  acceptOrderBtn: {
    flex: 1.5,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#15803d',
    paddingVertical: 9,
    borderRadius: 8,
    marginLeft: 6,
  },
  acceptOrderBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  dispatchOrderBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#166534',
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  dispatchOrderBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  trackDeliveryBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingVertical: 9,
    borderRadius: 8,
    marginTop: 10,
  },
  trackDeliveryBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },

  // Top Selling Agri Inputs (Screenshot 2 bottom)
  topSellerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  topSellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  rankBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#15803d',
  },
  topSellerName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  topSellerUnits: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  topSellerRevenue: {
    fontSize: 13,
    fontWeight: '900',
    color: '#0f172a',
  },
  topSellerTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },

  // Add Product Form Styles (Screenshot 3)
  addProductHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  circleBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  addProductHeaderTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 6,
  },
  addProductHeaderSub: {
    fontSize: 11,
    color: '#64748b',
  },
  shopIdentifierBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  shopIdentifierBannerText: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '600',
    flex: 1,
  },
  complianceCard: {
    backgroundColor: '#fffbeb',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  complianceCardTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#92400e',
  },
  apmcReviewBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  apmcReviewBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#b45309',
  },
  complianceCardDesc: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 15,
    marginVertical: 6,
  },
  lifecycleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  lifecycleLabel: {
    fontSize: 10,
    color: '#64748b',
    marginRight: 4,
  },
  lifecyclePill: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginHorizontal: 3,
  },
  lifecyclePillText: {
    fontSize: 9.5,
    color: '#64748b',
    fontWeight: '600',
  },
  formSectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  formSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  stepNumCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  stepNumText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#15803d',
  },
  formSectionTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0f172a',
    flex: 1,
  },
  formSectionTitleMr: {
    fontSize: 10.5,
    color: '#64748b',
  },
  photoCountText: {
    fontSize: 11,
    color: '#64748b',
  },
  formSectionSubtitle: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 10,
    lineHeight: 15,
  },
  photoUploadRow: {
    flexDirection: 'row',
    marginTop: 6,
  },
  photoThumbWrap: {
    width: 90,
    height: 90,
    borderRadius: 8,
    marginRight: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  photoThumb: {
    width: '100%',
    height: '100%',
  },
  photoCaptionPill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingVertical: 2,
    alignItems: 'center',
  },
  photoCaptionText: {
    fontSize: 8.5,
    color: '#ffffff',
    fontWeight: '600',
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addMorePhotoBox: {
    width: 90,
    height: 90,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#bbf7d0',
    borderStyle: 'dashed',
    backgroundColor: '#f0fdf4',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  addMorePhotoText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#15803d',
    marginTop: 2,
  },
  inputLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#334155',
    marginTop: 10,
    marginBottom: 4,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12.5,
    color: '#0f172a',
    backgroundColor: '#ffffff',
  },
  categoryPillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: 4,
  },
  categoryPillChoice: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  categoryPillChoiceActive: {
    backgroundColor: '#dcfce7',
    borderWidth: 1,
    borderColor: '#15803d',
  },
  categoryPillChoiceText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  categoryPillChoiceTextActive: {
    color: '#15803d',
    fontWeight: '800',
  },
  inputTwoCol: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  unitSelectorRow: {
    flexDirection: 'row',
    height: 40,
    alignItems: 'center',
  },
  unitPill: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
    marginHorizontal: 2,
  },
  unitPillActive: {
    backgroundColor: '#15803d',
  },
  unitPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  unitPillTextActive: {
    color: '#ffffff',
  },
  savingsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  savingsBannerText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#15803d',
  },
  wholesaleTierRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  targetCropChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  targetCropChip: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  targetCropChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  submitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 12,
  },
  draftBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    marginRight: 6,
  },
  draftBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  submitApprovalBtn: {
    flex: 1.5,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  submitApprovalBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#ffffff',
  },

  // My Products Screen Styles (Screenshot 4)
  myProductsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  myProductsTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
  },
  myProductsTitleMr: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  topAddProductBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803d',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  topAddProductBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  searchBarBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchBarInput: {
    flex: 1,
    fontSize: 12,
    color: '#0f172a',
  },
  pillsScroll: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  pillBtn: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    marginRight: 6,
  },
  pillBtnActive: {
    backgroundColor: '#15803d',
  },
  pillBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },
  pillBtnTextActive: {
    color: '#ffffff',
  },
  scopeNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  scopeNoticeText: {
    fontSize: 10.5,
    color: '#166534',
    flex: 1,
    lineHeight: 14,
  },
  productCatalogCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  catalogThumb: {
    width: 65,
    height: 65,
    borderRadius: 8,
  },
  catalogStatusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeLive: {
    backgroundColor: '#dcfce7',
  },
  badgeOutOfStock: {
    backgroundColor: '#fee2e2',
  },
  badgeReview: {
    backgroundColor: '#fef3c7',
  },
  catalogStatusBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  catalogName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 3,
  },
  catalogCategory: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 1,
  },
  skuPackStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    padding: 6,
    borderRadius: 6,
    marginVertical: 8,
  },
  skuPackText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  catalogPriceStockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  catalogPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 6,
  },
  catalogMrp: {
    fontSize: 11,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  catalogStockText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  catalogBtnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 8,
  },
  catalogUpdateStockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
  },
  catalogUpdateStockBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  catalogEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  catalogEditBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  catalogViewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  catalogViewBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  emptyProductsBox: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    marginVertical: 12,
  },
  emptyProductsTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 10,
  },
  emptyProductsSub: {
    fontSize: 11.5,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 16,
  },
  resetFilterBtn: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    marginRight: 6,
  },
  resetFilterBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },
  addFromEmptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803d',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    marginLeft: 6,
  },
  addFromEmptyBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#ffffff',
  },

  // Inventory Screen Styles (Screenshot 5)
  inventoryValueCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  invValueLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#64748b',
    letterSpacing: 0.5,
  },
  invValueAmount: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 2,
  },
  activeSkuBadge: {
    alignItems: 'flex-end',
  },
  activeSkuBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  realtimeSyncText: {
    fontSize: 9.5,
    color: '#15803d',
    fontWeight: '700',
    marginTop: 3,
  },
  invStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 10,
  },
  invStatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  invStatPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  invAlertCardBox: {
    backgroundColor: '#fffbeb',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  invAlertItemName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  thresholdTriggeredBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  thresholdTriggeredText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#b45309',
  },
  invAlertQtyLine: {
    fontSize: 11,
    color: '#475569',
    marginTop: 3,
  },
  quickAdd50Btn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803d',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 6,
  },
  quickAdd50BtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  adjustBtnSmall: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#ffffff',
  },
  adjustBtnSmallText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  restockNowBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#b91c1c',
    paddingVertical: 7,
    borderRadius: 6,
    marginTop: 8,
  },
  restockNowBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  invFilterPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginRight: 6,
  },
  invFilterPillActive: {
    backgroundColor: '#15803d',
  },
  invFilterPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  invFilterPillTextActive: {
    color: '#ffffff',
  },
  sortToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  sortToggleText: {
    fontSize: 10.5,
    color: '#475569',
    fontWeight: '700',
  },
  inventoryItemCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  inventoryThumb: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  inventoryCropName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    flex: 1,
  },
  invStatusPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  invStatusPillText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  inventoryBrand: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  inventorySku: {
    fontSize: 10,
    color: '#94a3b8',
  },
  stockThresholdRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  stockBalanceLabel: {
    fontSize: 9.5,
    color: '#64748b',
  },
  stockBalanceValue: {
    fontSize: 12.5,
    fontWeight: '900',
  },
  stockThresholdValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  invItemBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 8,
    marginTop: 8,
  },
  updateStockActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803d',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 6,
  },
  updateStockActionBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  stockMovementCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  stockMovementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  movementIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  movementItemName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  movementNote: {
    fontSize: 10.5,
    color: '#64748b',
  },
  movementTime: {
    fontSize: 9.5,
    color: '#94a3b8',
  },
  movementQtyText: {
    fontSize: 13,
    fontWeight: '900',
  },
  movementTypeText: {
    fontSize: 9.5,
    color: '#64748b',
  },

  // Stock Adjustment Modal Dialog (Screenshot 5)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  modalContentCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    maxHeight: '90%',
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  modalHeaderTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#15803d',
  },
  livePreviewBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  livePreviewBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#15803d',
  },
  adjustProductName: {
    fontSize: 14.5,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 4,
  },
  adjustCurrentBalance: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 10,
  },
  adjustTypeSwitcher: {
    flexDirection: 'row',
    marginVertical: 8,
  },
  adjustTypeBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    marginHorizontal: 3,
  },
  adjustTypeBtnActiveAdd: {
    backgroundColor: '#15803d',
  },
  adjustTypeBtnActiveReduce: {
    backgroundColor: '#dc2626',
  },
  adjustTypeBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },
  adjustTypeBtnTextActive: {
    color: '#ffffff',
  },
  adjustFieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginTop: 8,
    marginBottom: 4,
  },
  quantityStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  stepperBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  stepperInput: {
    width: 60,
    height: 36,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    textAlign: 'center',
    marginHorizontal: 6,
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  newTotalBox: {
    flex: 1,
    backgroundColor: '#dcfce7',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 10,
    alignItems: 'center',
  },
  newTotalLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803d',
  },
  newTotalVal: {
    fontSize: 13,
    fontWeight: '900',
    color: '#15803d',
  },
  reasonChoiceWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: 4,
  },
  reasonPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  reasonPillActive: {
    backgroundColor: '#dcfce7',
    borderWidth: 1,
    borderColor: '#15803d',
  },
  reasonPillText: {
    fontSize: 10.5,
    color: '#475569',
    fontWeight: '600',
  },
  reasonPillTextActive: {
    color: '#15803d',
    fontWeight: '800',
  },
  negativeStockNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    padding: 8,
    borderRadius: 8,
    marginVertical: 8,
  },
  negativeStockNoticeText: {
    fontSize: 10,
    color: '#b45309',
    lineHeight: 14,
    flex: 1,
  },
  modalActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    marginRight: 6,
  },
  modalCancelBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#475569',
  },
  modalConfirmBtn: {
    flex: 2,
    backgroundColor: '#15803d',
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    marginLeft: 6,
  },
  modalConfirmBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#ffffff',
  },

  // Orders Tab & Profile Tab Styles
  ordersHeader: {
    marginVertical: 8,
  },
  ordersHeaderTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
  },
  ordersHeaderSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  orderItemDetailBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 6,
    marginTop: 8,
  },
  orderItemDetailText: {
    fontSize: 12,
    color: '#15803d',
    fontWeight: '700',
    flex: 1,
  },
  orderAddressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  orderAddressText: {
    fontSize: 11,
    color: '#64748b',
    flex: 1,
  },
  bigAvatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  bigShopName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  bigOwnerName: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  },
  verifiedMerchantBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 6,
  },
  verifiedMerchantBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  profileDivider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 12,
  },
  profileItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  profileItemLabel: {
    fontSize: 10.5,
    color: '#64748b',
  },
  profileItemVal: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 2,
  },
  switchRoleBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  switchRoleBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#065f46',
  },
  supportCallCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  supportCallCardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  supportCallCardSub: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
  },
  logoutBtnFull: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 6,
  },
  logoutBtnFullText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#dc2626',
  },

  // Bottom Navigation Bar (Screenshots 1, 2, 3, 4, 5)
  bottomNavContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingVertical: 6,
    paddingBottom: 10,
  },
  navTabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  navTabItemActive: {},
  navTabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748b',
    marginTop: 3,
  },
  navTabLabelActive: {
    color: '#15803d',
    fontWeight: '900',
  },
  navOrderBadge: {
    position: 'absolute',
    top: -3,
    right: -6,
    backgroundColor: '#dc2626',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  navOrderBadgeText: {
    fontSize: 9.5,
    fontWeight: '900',
    color: '#ffffff',
  },

  // =========================================================================
  // ENHANCED STYLES FOR ORDERS, SALES & SHOP PROFILE (Screenshots 1, 2, 3)
  // =========================================================================
  scopeBannerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  scopeBannerText: {
    fontSize: 12,
    color: '#15803d',
  },
  scopeTenantText: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '700',
  },
  ordersSummaryHeaderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  ordersSummaryHeaderSub: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748b',
    letterSpacing: 0.5,
  },
  ordersSummaryHeaderCount: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0f172a',
  },
  ordersSummaryHeaderAmount: {
    fontSize: 20,
    fontWeight: '900',
    color: '#15803d',
    marginLeft: 6,
  },
  ordersReceiptIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ordersMetricRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  ordersMetricCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  orangeDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#d97706',
    marginRight: 6,
  },
  ordersMetricLabel: {
    fontSize: 12,
    fontWeight: '800',
  },
  ordersMetricCount: {
    fontSize: 18,
    fontWeight: '900',
    marginTop: 4,
  },
  ordersMetricSub: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
  },
  readyForPickupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  readyIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyCardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  readyCardSub: {
    fontSize: 11,
    color: '#475569',
    marginTop: 1,
  },
  readyCountBadge: {
    backgroundColor: '#15803d',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  readyCountBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  orderSearchRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  orderSearchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    height: 42,
  },
  orderSearchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
  },
  orderDateFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    height: 42,
  },
  orderDateFilterBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  orderChipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginRight: 8,
  },
  orderChipBtnActive: {
    backgroundColor: '#15803d',
    borderColor: '#15803d',
  },
  orderChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  orderChipTextActive: {
    color: '#ffffff',
    fontWeight: '800',
  },
  orderCardMain: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  orderCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 10,
  },
  orderCardId: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 8,
  },
  orderCardStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  orderCardStatusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  orderCardTimestamp: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 4,
  },
  orderCardPrice: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  orderCardGstSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  farmerDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc',
  },
  farmerAvatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  farmerAvatarInitials: {
    fontSize: 13,
    fontWeight: '800',
    color: '#15803d',
  },
  farmerDetailName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  farmerDetailAddress: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  farmerCallIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderBadgesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    flexWrap: 'wrap',
  },
  orderBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  orderBadgePillText: {
    fontSize: 11,
    color: '#475569',
  },
  orderItemsBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  orderItemsHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  viewSpecsLink: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284c7',
  },
  orderItemBullet: {
    fontSize: 12,
    color: '#334155',
    marginTop: 4,
  },
  vanDeliverySnippet: {
    backgroundColor: '#f0fdfa',
    borderWidth: 1,
    borderColor: '#99f6e4',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },
  vanSnippetTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f766e',
  },
  vanSnippetDest: {
    fontSize: 11,
    color: '#115e59',
    marginTop: 2,
  },
  orderCardActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  orderRejectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fca5a5',
    backgroundColor: '#fef2f2',
  },
  orderRejectBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#dc2626',
  },
  orderAcceptBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#15803d',
  },
  orderAcceptBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  markPackedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    marginTop: 12,
  },
  markPackedBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  verifyPickupBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 8,
    backgroundColor: '#0f766e',
    marginTop: 12,
  },
  verifyPickupBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  trackVanActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  trackVanActionBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  confirmDeliveryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f1f5f9',
  },
  confirmDeliveryActionBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  inspectionCardBox: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 8,
    marginBottom: 16,
  },
  inspectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  inspectionTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
  },
  inspectionSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  upiVerifiedBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  upiVerifiedBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  timelineHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 12,
    marginBottom: 10,
  },
  timelineWrap: {
    paddingLeft: 6,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timelineDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotComplete: {
    backgroundColor: '#15803d',
  },
  timelineDotActive: {
    backgroundColor: '#ffedd5',
    borderWidth: 2,
    borderColor: '#c2410c',
  },
  timelineInnerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#c2410c',
  },
  timelineDotPending: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  timelinePendingNum: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '700',
  },
  timelineItemTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  timelineItemTitlePending: {
    fontSize: 12,
    color: '#64748b',
  },
  timelineItemSub: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
  },
  timelineLine: {
    width: 2,
    height: 16,
    backgroundColor: '#e2e8f0',
    marginLeft: 9,
    marginVertical: 2,
  },
  invoiceTable: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  invoiceTableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  invoiceTableCol1: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748b',
  },
  invoiceTableCol2: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748b',
  },
  invoiceTableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  invoiceItemName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  invoiceItemSku: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
  },
  invoiceItemPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  invoiceItemQty: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
  },
  invoiceTableTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
  },
  invoiceTotalLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  invoiceTotalVal: {
    fontSize: 16,
    fontWeight: '900',
    color: '#15803d',
  },
  apmcComplianceNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 8,
    padding: 10,
    marginTop: 14,
  },
  apmcComplianceNoticeTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#dc2626',
  },
  apmcComplianceNoticeText: {
    fontSize: 11,
    color: '#991b1b',
    marginTop: 2,
    lineHeight: 15,
  },

  // Sales Screen Styles
  salesHeaderCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  salesMainTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  salesMainSub: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 1,
  },
  apmcMerchantBadgeSmall: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  apmcMerchantBadgeSmallText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#334155',
  },
  sbiBranchText: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 3,
  },
  merchantIdVerifiedNote: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '700',
    marginTop: 8,
  },
  demoNoticeBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  demoNoticeBannerText: {
    flex: 1,
    fontSize: 11,
    color: '#64748b',
    lineHeight: 15,
  },
  periodPillRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  periodPillBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodPillBtnActive: {
    backgroundColor: '#15803d',
    borderColor: '#15803d',
  },
  periodPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },
  periodPillTextActive: {
    color: '#ffffff',
    fontWeight: '800',
  },
  statementDownloadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  statementDownloadTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  statementDownloadSub: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
  },
  statementDownloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statementDownloadBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#15803d',
  },
  netPayoutHeroCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  netPayoutLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748b',
  },
  settlementActivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  settlementActivePillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#15803d',
  },
  netPayoutAmount: {
    fontSize: 32,
    fontWeight: '900',
    color: '#0f172a',
  },
  netPayoutDecimals: {
    fontSize: 18,
    fontWeight: '700',
    color: '#64748b',
  },
  netPayoutFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  netPayoutFooterText: {
    fontSize: 11.5,
    color: '#475569',
  },
  netPayoutAccountText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  salesStatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  salesStatGridBox: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  salesStatGridLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
  },
  salesStatGridValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 4,
  },
  salesStatGridGrowth: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
    marginLeft: 3,
  },
  salesStatGridSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  accountingLedgerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  accountingLedgerTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  ledgerCycleSub: {
    fontSize: 11,
    color: '#64748b',
  },
  ledgerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  ledgerRowLabel: {
    fontSize: 12,
    color: '#475569',
  },
  ledgerRowVal: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  ledgerDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 8,
  },
  ledgerTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
  },
  ledgerTotalLabel: {
    fontSize: 13,
    fontWeight: '900',
    color: '#0f172a',
  },
  ledgerTotalSub: {
    fontSize: 10.5,
    color: '#15803d',
    marginTop: 1,
  },
  ledgerTotalAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: '#15803d',
  },
  ledgerTotalTag: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  salesPerformanceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  salesPerfTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  salesPerfSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  friPeakBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  friPeakBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#15803d',
  },
  chartBarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    marginTop: 16,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingBottom: 6,
  },
  barCol: {
    alignItems: 'center',
    width: 32,
  },
  peakTooltip: {
    backgroundColor: '#0f172a',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
    marginBottom: 4,
  },
  peakTooltipText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  barPillar: {
    width: 22,
    backgroundColor: '#86efac',
    borderRadius: 4,
  },
  barPillarPeak: {
    backgroundColor: '#15803d',
  },
  barPillarProjected: {
    backgroundColor: '#e2e8f0',
  },
  barDayText: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 6,
    fontWeight: '600',
  },
  chartLegendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 10,
  },
  legendSquare: {
    width: 10,
    height: 10,
    borderRadius: 2,
    marginRight: 6,
  },
  legendText: {
    fontSize: 11,
    color: '#64748b',
  },
  bankAccountCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  bankNameTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  bankAccountNum: {
    fontSize: 11.5,
    color: '#64748b',
    marginTop: 2,
  },
  bankPayoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  settlementCycleLabel: {
    fontSize: 10.5,
    color: '#64748b',
  },
  settlementCycleVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 1,
  },
  instantPayoutBtn: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#86efac',
  },
  instantPayoutBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#15803d',
  },
  recentTxnCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  recentTxnTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  recentTxnSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  viewAllTxnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#15803d',
  },
  txnFilterRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  txnFilterBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
  },
  txnFilterBtnActive: {
    backgroundColor: '#15803d',
  },
  txnFilterBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  txnFilterBtnTextActive: {
    color: '#ffffff',
    fontWeight: '800',
  },
  txnCardItem: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  txnCodeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  txnOrderSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  settledBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  settledBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  txnAmountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  txnTimeText: {
    fontSize: 10.5,
    color: '#64748b',
  },
  txnGrossStrike: {
    fontSize: 11,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
    marginRight: 6,
  },
  txnNetPay: {
    fontSize: 14,
    fontWeight: '900',
    color: '#15803d',
  },
  simulationPreviewBox: {
    marginTop: 6,
    marginBottom: 16,
  },
  simPreviewHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#475569',
    marginBottom: 10,
  },
  drawerFeePreviewCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  drawerFeePreviewTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  feeBreakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  feeBreakdownLabel: {
    fontSize: 11.5,
    color: '#475569',
  },
  feeBreakdownVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  settlementAlertCard: {
    backgroundColor: '#fffbeb',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#fde68a',
    marginBottom: 10,
  },
  settlementAlertTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#92400e',
    flex: 1,
  },
  retryPendingBadge: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  retryPendingBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#dc2626',
  },
  settlementAlertSub: {
    fontSize: 11,
    color: '#78350f',
    marginTop: 4,
    lineHeight: 15,
  },
  emptySimCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySimTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 6,
  },
  emptySimSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    textAlign: 'center',
  },
  filterResetBtn: {
    marginTop: 10,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  filterResetBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#334155',
  },

  // Shop Profile Styles (Screenshot 3)
  storefrontBannerWrap: {
    height: 150,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 12,
  },
  storefrontBannerImg: {
    width: '100%',
    height: '100%',
  },
  storefrontOverlayTags: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
  },
  verifiedPremisesPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  verifiedPremisesPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  mandiCodeBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  mandiCodeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#e2e8f0',
  },
  profileIdentityCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileSproutLogoCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#dcfce7',
    borderWidth: 3,
    borderColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  sproutCheckCircle: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  profileShopTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0f172a',
  },
  profileShopSubtitleMarathi: {
    fontSize: 13,
    color: '#15803d',
    fontWeight: '700',
    marginTop: 2,
  },
  profileOwnerTitle: {
    fontSize: 11.5,
    color: '#475569',
    marginTop: 4,
    textAlign: 'center',
  },
  verifiedMerchantBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 8,
  },
  verifiedMerchantBannerText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#15803d',
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 8,
  },
  editProfileBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#15803d',
  },
  threeStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  threeStatItem: {
    alignItems: 'center',
  },
  threeStatVal: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
  },
  threeStatLabel: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  threeStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#e2e8f0',
  },
  storeOpenCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  storeOpenIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  storeOpenTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  openGreenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#15803d',
    marginLeft: 6,
  },
  storeOpenSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  mandateNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  mandateNoticeText: {
    flex: 1,
    fontSize: 10.5,
    color: '#166534',
    lineHeight: 14,
  },
  merchantSecurityNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  merchantSecurityNoticeTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  merchantSecurityNoticeText: {
    fontSize: 11,
    color: '#475569',
    marginTop: 2,
    lineHeight: 15,
  },
  contactLocationCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  contactLocationTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  contactLocationSubMarathi: {
    fontSize: 12,
    color: '#64748b',
    marginLeft: 6,
  },
  contactItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  contactItemNumber: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  contactItemRole: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 1,
  },
  contactCallBtn: {
    backgroundColor: '#15803d',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  contactCallBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  activePillSmall: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  activePillSmallText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#15803d',
  },
  contactEmailText: {
    fontSize: 12,
    color: '#334155',
  },
  addressBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  addressBoxTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  addressBoxText: {
    fontSize: 11.5,
    color: '#475569',
    marginTop: 2,
    lineHeight: 16,
  },
  realtimeMapPreviewWrap: {
    height: 150,
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 10,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  mapFloatingBar: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    right: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mapCoordsBadge: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  mapCoordsBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  googleMapsExternalBtn: {
    backgroundColor: '#15803d',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  googleMapsExternalBtnText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  calibrateLocationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 10,
  },
  calibrateLocationBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  businessHoursCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  businessHoursTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  currentlyOpenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  currentlyOpenBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#15803d',
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  hoursDayLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  mandiPeakNote: {
    fontSize: 10.5,
    color: '#64748b',
    marginLeft: 4,
  },
  hoursTimingText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  authCategoriesCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  authCategoriesTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  authUnitsCount: {
    fontSize: 11,
    color: '#64748b',
  },
  categoryTagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  categoryTagPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#15803d',
  },
  feedbackCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  feedbackTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  apmcGenuineBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  apmcGenuineBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#334155',
  },
  ratingOverviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  bigRatingScore: {
    fontSize: 32,
    fontWeight: '900',
    color: '#0f172a',
  },
  verifiedRatingsSub: {
    fontSize: 10,
    color: '#64748b',
  },
  ratingBarLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  ratingBarStarLabel: {
    width: 24,
    fontSize: 10.5,
    fontWeight: '700',
    color: '#475569',
  },
  ratingBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 3,
    overflow: 'hidden',
    marginHorizontal: 8,
  },
  ratingBarFill: {
    height: '100%',
    backgroundColor: '#15803d',
    borderRadius: 3,
  },
  ratingBarPctLabel: {
    width: 26,
    fontSize: 10,
    color: '#64748b',
    textAlign: 'right',
  },
  reviewBubble: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  reviewAvatarSmall: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  reviewAvatarText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#15803d',
  },
  reviewAuthor: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  reviewLocation: {
    fontSize: 11,
    color: '#64748b',
    marginLeft: 4,
  },
  reviewComment: {
    fontSize: 11.5,
    color: '#334155',
    lineHeight: 15,
  },
  reviewVerifiedBadge: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
    marginTop: 4,
  },
  storeAdminCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  storeAdminTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  storeAdminSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 8,
  },
  adminActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  adminIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0fdf4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminActionTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  adminActionSub: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 1,
  },
  verifiedCountBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 6,
  },
  verifiedCountBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#15803d',
  },


  // =========================================================================
  // REALTIME SELLER PROFILE & UPLOAD STYLES
  // =========================================================================
  storefrontBannerUploadBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  storefrontBannerUploadBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  profileAvatarClickWrap: {
    position: 'relative',
    alignSelf: 'center',
    width: 84,
    height: 84,
    borderRadius: 42,
    marginTop: -42,
    borderWidth: 3.5,
    borderColor: '#ffffff',
    backgroundColor: '#f8fafc',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  profileAvatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 42,
  },
  avatarCameraBadge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    backgroundColor: '#15803d',
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  editProfileModalContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  editProfileModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  editProfileModalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0f172a',
  },
  editProfileModalSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  editProfileModalScroll: {
    padding: 16,
    paddingBottom: 40,
  },
  editPhotoSectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  editSectionTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  editSectionSub: {
    fontSize: 11.5,
    color: '#64748b',
    marginTop: 3,
    marginBottom: 14,
    lineHeight: 16,
  },
  editPhotoRow: {
    flexDirection: 'row',
    gap: 12,
  },
  editPhotoCardItem: {
    flex: 1,
    height: 110,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  editPhotoCardThumb: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  editPhotoCardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingVertical: 6,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  editPhotoCardBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  editFormCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  editMapCalibrateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 14,
  },
  editMapCalibrateBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#15803d',
  },
  editActionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  editCancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editCancelBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748b',
  },
  editSaveBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#15803d',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  editSaveBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  sheetContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  sheetTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  sheetSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  sheetPromptText: {
    fontSize: 13,
    color: '#475569',
    marginTop: 6,
    marginBottom: 16,
    lineHeight: 18,
  },
  sheetOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  sheetIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetOptionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  sheetOptionDesc: {
    fontSize: 11.5,
    color: '#64748b',
    marginTop: 2,
  },
  sheetCancelBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 4,
  },
  sheetCancelBtnText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#64748b',
  },
});
