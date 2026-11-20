import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard, ShoppingCart, Package, Settings, Store, Plus, CheckCircle2,
  Clock, Truck, AlertCircle, Phone, MapPin, ShieldCheck, Edit3, Trash2,
  Loader2, Menu, RefreshCw, Layers, DollarSign, ArrowUpRight, ArrowDownRight,
  ChevronRight, Search, Filter, AlertTriangle, Check, X, FileText, User, Mail,
  Sprout, Award, HelpCircle, Save, CheckCircle, TrendingUp, Upload, Image as ImageIcon
} from 'lucide-react';
import { apiService, getStoredAccessToken } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { RoleSidebar } from './RoleSidebar';

// Cohesive Bottle Green Theme Tokens for KrushiLink Seller Dashboard
const THEME = {
  primary: '#064E3B',       // Primary Bottle Green
  dark: '#022C22',          // Dark Green
  secondary: '#047857',     // Secondary Green
  accent: '#10B981',        // Accent Green
  lightMint: '#ECFDF5',     // Light Mint Background
  softBorder: '#D1FAE5',    // Soft Green Border
  mainBg: '#F7FAF8',        // Main Background
  cardBg: '#FFFFFF',        // Card Background
  textPrimary: '#102A24',   // Primary Text
  textSecondary: '#64748B', // Secondary Text
  warning: '#F59E0B',       // Warning
  error: '#DC2626',         // Error
};

export const SellerDashboardView = ({ initialTab = 'dashboard', onBack, onLogout, onPreviewPublic, onSwitchWorkspace }) => {
  const { user, selectedDistrict, syncUserData, language, setLanguage, t } = useAuth();

  // Normalize initialTab: 'profile' maps to consolidated 'dashboard'
  const [activeTab, setActiveTab] = useState(
    initialTab === 'profile' ? 'dashboard' : initialTab || 'dashboard'
  );
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab === 'profile' ? 'dashboard' : initialTab);
    }
  }, [initialTab]);

  // Live Database States
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderDateFilter, setOrderDateFilter] = useState('all');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState('All');
  const [inventorySubcategoryFilter, setInventorySubcategoryFilter] = useState('All');
  const [showRecentInDashboard, setShowRecentInDashboard] = useState(false);

  // Edit Business Profile Modal State
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    business_name: '',
    name: '',
    phone: '',
    license_no: '',
    district: '',
    village_taluka: '',
  });

  // Sync profile form when user object updates or modal opens
  useEffect(() => {
    if (user) {
      setProfileForm({
        business_name: user.business_name || '',
        name: user.name || '',
        phone: user.phone || '',
        license_no: user.license_no || '',
        district: user.district || selectedDistrict || 'Nashik',
        village_taluka: user.village_taluka || '',
      });
    }
  }, [user, selectedDistrict]);

  // Seller Fulfilment & Delivery Preferences State
  const [fulfilmentForm, setFulfilmentForm] = useState({
    fulfilment_option: user?.fulfilment_option || 'both', // 'store_pickup', 'home_delivery', 'both'
    pickup_address: user?.pickup_address || user?.address || '',
    pickup_hours: user?.pickup_hours || '9:00 AM - 7:00 PM (Mon-Sat)',
    pickup_instructions: user?.pickup_instructions || 'Please bring your Order ID or booking confirmation SMS to the store counter.',
    delivery_radius_km: user?.delivery_radius_km !== undefined ? user.delivery_radius_km : 25,
    delivery_charges: user?.delivery_charges !== undefined ? user.delivery_charges : 50,
    min_delivery_order_amount: user?.min_delivery_order_amount !== undefined ? user.min_delivery_order_amount : 0,
    enable_online_payment: user?.enable_online_payment !== undefined ? Boolean(user.enable_online_payment) : true,
    enable_cash_payment: user?.enable_cash_payment !== undefined ? Boolean(user.enable_cash_payment) : true,
  });
  const [savingFulfilment, setSavingFulfilment] = useState(false);
  const [fulfilmentSuccessMsg, setFulfilmentSuccessMsg] = useState('');

  // Sync fulfilment form when user object updates
  useEffect(() => {
    if (user) {
      setFulfilmentForm({
        fulfilment_option: user.fulfilment_option || 'both',
        pickup_address: user.pickup_address || user.address || '',
        pickup_hours: user.pickup_hours || '9:00 AM - 7:00 PM (Mon-Sat)',
        pickup_instructions: user.pickup_instructions || 'Please bring your Order ID or booking confirmation SMS to the store counter.',
        delivery_radius_km: user.delivery_radius_km !== undefined ? user.delivery_radius_km : 25,
        delivery_charges: user.delivery_charges !== undefined ? user.delivery_charges : 50,
        min_delivery_order_amount: user.min_delivery_order_amount !== undefined ? user.min_delivery_order_amount : 0,
        enable_online_payment: user.enable_online_payment !== undefined ? Boolean(user.enable_online_payment) : true,
        enable_cash_payment: user.enable_cash_payment !== undefined ? Boolean(user.enable_cash_payment) : true,
      });
    }
  }, [user]);

  const handleSaveFulfilment = async (e) => {
    e.preventDefault();
    if (!user?.id) {
      alert('User session not found.');
      return;
    }
    if (!fulfilmentForm.enable_online_payment && !fulfilmentForm.enable_cash_payment) {
      alert('Please enable at least one payment method (Online Payment or Cash Payment).');
      return;
    }
    setSavingFulfilment(true);
    setFulfilmentSuccessMsg('');
    try {
      const res = await apiService.updateProfile(user.id, {
        fulfilment_option: fulfilmentForm.fulfilment_option,
        pickup_address: fulfilmentForm.pickup_address,
        pickup_hours: fulfilmentForm.pickup_hours,
        pickup_instructions: fulfilmentForm.pickup_instructions,
        delivery_radius_km: Number(fulfilmentForm.delivery_radius_km) || 0,
        delivery_charges: Number(fulfilmentForm.delivery_charges) || 0,
        min_delivery_order_amount: Number(fulfilmentForm.min_delivery_order_amount) || 0,
        enable_online_payment: Boolean(fulfilmentForm.enable_online_payment),
        enable_cash_payment: Boolean(fulfilmentForm.enable_cash_payment),
      });
      if (syncUserData) {
        await syncUserData({
          ...user,
          ...fulfilmentForm,
          ...(res?.user || {}),
        });
      }
      setFulfilmentSuccessMsg('Fulfilment preferences & payment options updated successfully! / पूर्तता पर्याय जतन झाले!');
      setTimeout(() => setFulfilmentSuccessMsg(''), 5000);
    } catch (err) {
      alert('Failed to save fulfilment preferences: ' + (err.message || 'Error occurred'));
    } finally {
      setSavingFulfilment(false);
    }
  };

  // Stock Adjustment Modal State
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [stockModalData, setStockModalData] = useState({
    product: null,
    type: 'add', // 'add' | 'reduce' | 'set'
    quantity: 10,
  });
  const [updatingStock, setUpdatingStock] = useState(false);

  // Add Product Modal State
  const initialNewProduct = {
    name: '',
    variety: '', // Brand / Company / Variety
    category: 'Seeds',
    subcategory: '', // Pesticides, Fungicides, Insecticides
    price_per_plant: '',
    available_quantity: '',
    pack_size: '',
    description: '',
    image_url: '',
  };
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [submittingProduct, setSubmittingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState(initialNewProduct);
  const [addFormError, setAddFormError] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [editFormError, setEditFormError] = useState('');

  // Load live data from backend SQLite database
  const loadDashboardData = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [orderList, productList] = await Promise.all([
        apiService.getAllOrders(''),
        apiService.getCrops('', '', ''),
      ]);

      const allOrders = Array.isArray(orderList) ? orderList : [];
      setOrders(allOrders);

      // Filter products belonging strictly to this seller
      if (Array.isArray(productList)) {
        const cleanBiz = (user?.business_name || '').toLowerCase().trim();
        const cleanNid = String(user?.nursery_id || '').toLowerCase().trim();
        const cleanUid = String(user?.id || '').toLowerCase().trim();

        const owned = productList.filter((p) => {
          const pNid = String(p.nursery_id || '').toLowerCase().trim();
          const pName = String(p.nursery_name || '').toLowerCase().trim();

          if (cleanNid && pNid === cleanNid) return true;
          if (cleanUid && pNid === cleanUid) return true;
          if (cleanBiz && pNid.includes(cleanBiz.replace(/\s+/g, '-'))) return true;
          if (cleanBiz && (pName.includes(cleanBiz) || cleanBiz.includes(pName))) return true;
          return false;
        });

        // Strictly set the seller's owned products (NO fallback to global catalog items)
        setProducts(owned);
      }
    } catch (e) {
      console.warn('Seller dashboard load error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [selectedDistrict]);

  // --- Realized Business Metrics (Strictly derived from live orders & products) ---
  const isOrderFromToday = (created_at) => {
    if (!created_at) return false;
    try {
      const cleanStr = String(created_at).trim().replace(' ', 'T');
      const orderDate = new Date(cleanStr);
      if (isNaN(orderDate.getTime())) return false;
      const now = new Date();
      return (
        orderDate.getFullYear() === now.getFullYear() &&
        orderDate.getMonth() === now.getMonth() &&
        orderDate.getDate() === now.getDate()
      );
    } catch {
      return false;
    }
  };

  // Valid orders (excluding cancelled/rejected)
  const validOrders = orders.filter((o) => !['Cancelled', 'Rejected'].includes(o.status));
  const todayOrders = validOrders.filter((o) => isOrderFromToday(o.created_at));

  // Accurately calculates realized payment for an order without double counting:
  // - Excludes cancelled and rejected orders (strictly ₹0 collected revenue)
  // - Cash payments: Realized ONLY when confirmed received ('Paid (Cash)' or 'Paid'), else strictly ₹0 while pending
  // - Online payments: Realized via Kisan Escrow advance (advance_escrow_paid) counted once.
  //   The remaining balance is recognized ONLY when actual payment/settlement confirmation is available
  //   in payment_status ('Settled', 'Paid (Settled)', or 'Paid'), keeping fulfilment status strictly separate from payment.
  const getOrderPaymentCollected = (ord) => {
    if (!ord || ['Cancelled', 'Rejected'].includes(ord.status)) {
      return 0;
    }
    const payMethod = (ord.payment_method || '').toLowerCase();
    const payStatus = (ord.payment_status || '').toLowerCase();
    const isCash = payMethod.includes('cash') || payStatus.includes('cash');

    if (isCash) {
      return (ord.payment_status === 'Paid (Cash)' || ord.payment_status === 'Paid')
        ? (Number(ord.total_amount) || 0)
        : 0;
    }

    // Online / Escrow orders:
    // If remaining settlement has been explicitly confirmed, recognize full settled total
    if (['settled', 'paid (settled)', 'paid'].includes(payStatus)) {
      return Number(ord.total_amount) || 0;
    }

    // Otherwise, count ONLY the actual advance escrow deposit collected (never double count or presume settlement)
    return Number(ord.advance_escrow_paid) || 0;
  };

  // Today's 4 Business Overview Cards:
  // 1. Today's Sales: Total sales value of orders placed today
  const todaySales = todayOrders.reduce((sum, ord) => sum + (Number(ord.total_amount) || 0), 0);

  // 2. Payment Received: Actual advance/escrow collected + confirmed cash on today's orders
  const todayPaymentReceived = todayOrders.reduce(
    (sum, ord) => sum + getOrderPaymentCollected(ord),
    0
  );

  // 3. Outstanding / Udhar: Unpaid balance owed (total minus realized collection) on today's orders
  const todayOutstanding = todayOrders.reduce((sum, ord) => {
    const collected = getOrderPaymentCollected(ord);
    const due = (Number(ord.total_amount) || 0) - collected;
    return sum + Math.max(0, due);
  }, 0);

  // 4. Products Sold Today: Sum of units sold today
  const todayUnitsSold = todayOrders.reduce((sum, ord) => sum + (Number(ord.quantity) || 0), 0);

  // Overall statistics
  const totalProductsCount = products.length;
  const totalAvailableStock = products.reduce(
    (acc, p) => acc + (Number(p.available_quantity) || 0),
    0
  );
  const pendingOrders = orders.filter((o) =>
    ['New Order', 'Pending', 'Processing', 'Booking Confirmed', 'Ready for Pickup'].includes(o.status)
  );
  const lowStockProducts = products.filter((p) => (Number(p.available_quantity) || 0) < 50);

  // --- Category-wise Stock Grouping ---
  const isSeedCategory = (p) => {
    const cat = (p.category || '').toLowerCase();
    const name = (p.name || '').toLowerCase();
    return (
      cat.includes('seed') ||
      cat.includes('vegetable') ||
      cat.includes('fruit') ||
      cat.includes('cash') ||
      name.includes('seed') ||
      name.includes('बियाणे')
    );
  };

  const isFertilizerCategory = (p) => {
    const cat = (p.category || '').toLowerCase();
    const name = (p.name || '').toLowerCase();
    return (
      cat.includes('fertilizer') ||
      cat.includes('micronutrient') ||
      cat.includes('organic') ||
      name.includes('fertilizer') ||
      name.includes('dap') ||
      name.includes('urea') ||
      name.includes('npk') ||
      name.includes('खत')
    );
  };

  const isCropProtectionCategory = (p) => {
    const cat = (p.category || '').toLowerCase();
    const subcat = (p.subcategory || '').toLowerCase();
    const name = (p.name || '').toLowerCase();
    return (
      cat.includes('crop protection') ||
      cat.includes('pesticide') ||
      cat.includes('fungicide') ||
      cat.includes('insecticide') ||
      cat.includes('संरक्षण') ||
      subcat.includes('pesticide') ||
      subcat.includes('fungicide') ||
      subcat.includes('insecticide') ||
      name.includes('spray') ||
      name.includes('neem') ||
      name.includes('pesticide') ||
      name.includes('कीटकनाशक') ||
      name.includes('बुरशीनाशक')
    );
  };

  const seedProducts = products.filter(isSeedCategory);
  const seedStockQty = seedProducts.reduce((sum, p) => sum + (Number(p.available_quantity) || 0), 0);

  const fertilizerProducts = products.filter(isFertilizerCategory);
  const fertilizerStockQty = fertilizerProducts.reduce(
    (sum, p) => sum + (Number(p.available_quantity) || 0),
    0
  );

  const cropProtectionProducts = products.filter(isCropProtectionCategory);
  const cropProtectionStockQty = cropProtectionProducts.reduce(
    (sum, p) => sum + (Number(p.available_quantity) || 0),
    0
  );

  const otherProducts = products.filter((p) => !isSeedCategory(p) && !isFertilizerCategory(p) && !isCropProtectionCategory(p));
  const otherStockQty = otherProducts.reduce(
    (sum, p) => sum + (Number(p.available_quantity) || 0),
    0
  );

  // --- Order Status Updater ---
  const handleUpdateStatus = async (orderId, newStatus) => {
    if (updatingOrderId) return;
    setUpdatingOrderId(orderId);
    try {
      await apiService.updateOrderStatus(orderId, newStatus);
      await loadDashboardData(true);
    } catch (err) {
      alert('Failed to update order status: ' + (err.message || 'Error occurred'));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // --- Payment Status Updater ---
  const handleUpdatePaymentStatus = async (orderId, newPaymentStatus) => {
    if (updatingOrderId) return;
    setUpdatingOrderId(orderId);
    try {
      await apiService.updateOrderStatus(orderId, null, '', newPaymentStatus);
      await loadDashboardData(true);
    } catch (err) {
      alert('Failed to update payment status: ' + (err.message || 'Error occurred'));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // --- Save Business Profile ---
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user?.id) {
      alert('User session not found.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await apiService.updateProfile(user.id, profileForm);
      if (syncUserData) {
        await syncUserData({
          ...user,
          ...profileForm,
          ...(res?.user || {}),
        });
      }
      setIsEditProfileModalOpen(false);
      alert('Business Profile updated successfully! / दुकान प्रोफाईल अद्ययावत झाली!');
    } catch (err) {
      alert('Failed to update profile: ' + (err.message || 'Error'));
    } finally {
      setSavingProfile(false);
    }
  };

  // --- Stock Adjustment Handler with Negative Stock Prevention ---
  const handleExecuteStockAdjustment = async (e) => {
    e.preventDefault();
    const { product, type, quantity } = stockModalData;
    if (!product || !product.id) return;

    const parsedQty = parseInt(quantity, 10);
    if (isNaN(parsedQty) || parsedQty < 0) {
      alert('Please enter a valid positive quantity.');
      return;
    }

    const currentQty = Number(product.available_quantity) || 0;

    // Strict Negative Stock Prevention Check
    if (type === 'reduce' && parsedQty > currentQty) {
      alert(
        `Cannot reduce stock below 0! Current available stock is ${currentQty} units. You cannot reduce by ${parsedQty}.`
      );
      return;
    }

    setUpdatingStock(true);
    try {
      const activeToken = user?.token || getStoredAccessToken();
      await apiService.updateCropStock(
        product.id,
        parsedQty,
        type,
        `Seller ${type} adjustment: ${parsedQty} units`,
        activeToken
      );
      await loadDashboardData(true);
      setIsStockModalOpen(false);
      alert(`Stock successfully updated for '${product.name}'!`);
    } catch (err) {
      alert(`Stock adjustment failed: ${err.message}`);
    } finally {
      setUpdatingStock(false);
    }
  };

  // Quick prompt stock addition
  const handleQuickAddStock = (product) => {
    setStockModalData({
      product,
      type: 'add',
      quantity: 50,
    });
    setIsStockModalOpen(true);
  };

  // Quick prompt stock reduction
  const handleQuickReduceStock = (product) => {
    setStockModalData({
      product,
      type: 'reduce',
      quantity: Math.min(10, Number(product.available_quantity) || 0),
    });
    setIsStockModalOpen(true);
  };

  // Quick adjust
  const handleQuickAdjustStock = (product) => {
    setStockModalData({
      product,
      type: 'set',
      quantity: Number(product.available_quantity) || 0,
    });
    setIsStockModalOpen(true);
  };

  // --- Product Image Handlers ---
  const handleImageFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setAddFormError('Image size exceeds 2MB limit. Please choose a smaller image.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setNewProduct((prev) => ({ ...prev, image_url: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview('');
    setNewProduct((prev) => ({ ...prev, image_url: '' }));
  };

  // --- Add Product Handler with Strict Validation ---
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setAddFormError('');

    const cleanName = (newProduct.name || '').trim();
    if (!cleanName) {
      setAddFormError('Please enter a valid Product Name / उत्पादनाचे नाव.');
      return;
    }

    if (newProduct.category === 'Crop Protection') {
      if (!newProduct.subcategory || !['Pesticides', 'Fungicides', 'Insecticides'].includes(newProduct.subcategory)) {
        setAddFormError('Please select a Subcategory for Crop Protection (Pesticides, Fungicides, or Insecticides). / कृपया पीक संरक्षणाचा उपप्रकार निवडा.');
        return;
      }
    }

    const priceNum = parseFloat(newProduct.price_per_plant);
    if (isNaN(priceNum) || priceNum <= 0) {
      setAddFormError('Please enter a valid Price greater than ₹0.00 (decimals allowed, e.g. 125.50).');
      return;
    }

    const qtyStr = String(newProduct.available_quantity).trim();
    const qtyNum = Number(qtyStr);
    if (!qtyStr || isNaN(qtyNum) || !Number.isInteger(qtyNum) || qtyNum < 0) {
      setAddFormError('Please enter a valid whole number for Available Quantity / Stock (e.g. 10, 25, 100). Decimals and negative numbers are not allowed.');
      return;
    }

    setSubmittingProduct(true);
    try {
      const activeToken = user?.token || getStoredAccessToken();
      const packInfo = (newProduct.pack_size || '').trim();
      const payload = {
        name: cleanName,
        variety: (newProduct.variety || '').trim() || 'Standard Brand',
        category: newProduct.category || 'Seeds',
        subcategory: newProduct.category === 'Crop Protection' ? newProduct.subcategory : null,
        price_per_plant: priceNum,
        available_quantity: qtyNum,
        min_order_qty: 1,
        root_health_grade: packInfo ? `Pack: ${packInfo}` : 'Standard Pack',
        description: (newProduct.description || '').trim(),
        image_url: newProduct.image_url ? String(newProduct.image_url).trim() : null,
        nursery_id: user?.nursery_id || String(user?.id || ''),
      };

      await apiService.createCropProduct(payload, activeToken);
      setIsAddModalOpen(false);
      setNewProduct(initialNewProduct);
      setImagePreview('');
      await loadDashboardData(true);
      alert(`Product '${cleanName}' added successfully to your inventory! / उत्पादन साठ्यात समाविष्ट झाले!`);
    } catch (err) {
      setAddFormError('Failed to add product: ' + (err.message || 'Error occurred.'));
    } finally {
      setSubmittingProduct(false);
    }
  };

  // --- Edit Product State & Handler ---
  const [isEditProductModalOpen, setIsEditProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [submittingEditProduct, setSubmittingEditProduct] = useState(false);
  const [editImagePreview, setEditImagePreview] = useState('');
  const [editImageRemoved, setEditImageRemoved] = useState(false);

  // --- Delete Product Modal State ---
  const [productToDelete, setProductToDelete] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const handleOpenEditProduct = (product) => {
    const origImg = product.image_url || '';
    setEditingProduct({
      id: product.id,
      name: product.name || '',
      variety: product.variety || '',
      category: product.category || 'Seeds',
      subcategory: product.subcategory || '',
      price_per_plant: product.price_per_plant !== undefined ? String(product.price_per_plant) : '',
      available_quantity: product.available_quantity !== undefined ? String(product.available_quantity) : '',
      pack_size: product.root_health_grade ? String(product.root_health_grade).replace(/^Pack:\s*/i, '') : '',
      description: product.description || '',
      image_url: origImg,
      original_image_url: origImg,
    });
    setEditImagePreview(origImg);
    setEditImageRemoved(false);
    setEditFormError('');
    setIsEditProductModalOpen(true);
  };

  const handleEditImageFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setEditFormError('Image size exceeds 2MB limit. Please choose a smaller image.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditImagePreview(reader.result);
        setEditImageRemoved(false);
        setEditingProduct((prev) => ({ ...prev, image_url: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditRemoveImage = () => {
    setEditImagePreview('');
    setEditImageRemoved(true);
    setEditingProduct((prev) => ({ ...prev, image_url: '' }));
  };

  const handleEditImageUrlChange = (val) => {
    setEditingProduct((prev) => ({ ...prev, image_url: val }));
    setEditImagePreview(val);
    setEditImageRemoved(false);
  };

  const handleSaveEditProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct?.id) return;
    setEditFormError('');

    const cleanName = (editingProduct.name || '').trim();
    if (!cleanName) {
      setEditFormError('Please enter a valid Product Name / उत्पादनाचे नाव.');
      return;
    }

    if (editingProduct.category === 'Crop Protection') {
      if (!editingProduct.subcategory || !['Pesticides', 'Fungicides', 'Insecticides'].includes(editingProduct.subcategory)) {
        setEditFormError('Please select a Subcategory for Crop Protection (Pesticides, Fungicides, or Insecticides). / कृपया पीक संरक्षणाचा उपप्रकार निवडा.');
        return;
      }
    }

    const priceNum = parseFloat(editingProduct.price_per_plant);
    if (isNaN(priceNum) || priceNum <= 0) {
      setEditFormError('Please enter a valid Price greater than ₹0.00 (decimals allowed, e.g. 125.50).');
      return;
    }

    const qtyStr = String(editingProduct.available_quantity).trim();
    const qtyNum = Number(qtyStr);
    if (!qtyStr || isNaN(qtyNum) || !Number.isInteger(qtyNum) || qtyNum < 0) {
      setEditFormError('Please enter a valid whole number for Available Quantity. Decimals are not allowed.');
      return;
    }

    // Determine the exact image payload:
    // 1. If seller explicitly clicked remove: send "" (which backend clears to None/null)
    // 2. If seller replaced with a new file (data URL) or new URL: send the new image
    // 3. If seller did not touch or replace image: preserve original_image_url exactly!
    let payloadImageUrl = '';
    if (editImageRemoved) {
      payloadImageUrl = '';
    } else if (editingProduct.image_url && editingProduct.image_url.trim()) {
      payloadImageUrl = editingProduct.image_url.trim();
    } else if (editingProduct.original_image_url && editingProduct.original_image_url.trim()) {
      payloadImageUrl = editingProduct.original_image_url.trim();
    } else {
      payloadImageUrl = '';
    }

    setSubmittingEditProduct(true);
    try {
      const activeToken = user?.token || getStoredAccessToken();
      const packInfo = (editingProduct.pack_size || '').trim();
      await apiService.updateCropProduct(editingProduct.id, {
        name: cleanName,
        variety: (editingProduct.variety || '').trim() || 'Standard Brand',
        category: editingProduct.category,
        subcategory: editingProduct.category === 'Crop Protection' ? editingProduct.subcategory : null,
        price_per_plant: priceNum,
        available_quantity: qtyNum,
        root_health_grade: packInfo ? `Pack: ${packInfo}` : (editingProduct.root_health_grade || 'Standard Pack'),
        description: (editingProduct.description || '').trim(),
        image_url: payloadImageUrl,
      }, activeToken);
      setIsEditProductModalOpen(false);
      await loadDashboardData(true);
      alert(`Product '${cleanName}' updated successfully! / उत्पादन माहिती अद्ययावत झाली!`);
    } catch (err) {
      setEditFormError('Failed to update product: ' + err.message);
    } finally {
      setSubmittingEditProduct(false);
    }
  };

  // --- Confirm Delete Product Handler ---
  const handleConfirmDeleteProduct = async () => {
    if (!productToDelete?.id || deletingProduct) return;
    setDeletingProduct(true);
    setDeleteError('');
    try {
      const activeToken = user?.token || getStoredAccessToken();
      await apiService.deleteCropProduct(productToDelete.id, activeToken);
      const deletedName = productToDelete.name;
      setProductToDelete(null);
      await loadDashboardData(true);
      alert(`Product '${deletedName}' removed successfully from inventory. / उत्पादन साठ्यातून हटवले गेले.`);
    } catch (err) {
      setDeleteError('Failed to delete product: ' + (err.message || 'Error occurred.'));
    } finally {
      setDeletingProduct(false);
    }
  };

  // --- Safe Multi-Item Booking Grouping ---
  const groupedBookings = useMemo(() => {
    const map = new Map();

    orders.forEach((ord) => {
      const num = String(ord.order_number || '');
      const match = num.match(/^(KL-[A-Za-z0-9]+(?:-S\d+)?)-\d+$/);
      // Group strictly by base order prefix + user + nursery if suffixed with item index (-1, -2...)
      // Otherwise keep each single-item booking completely isolated
      const key = match
        ? `${match[1]}_${ord.user_id}_${ord.nursery_id || ''}`
        : `single_${ord.id}_${ord.order_number || ord.id}`;

      if (!map.has(key)) {
        map.set(key, {
          key,
          primaryId: ord.id,
          orderNumber: match ? match[1] : (ord.order_number || `KL-${ord.id}`),
          userId: ord.user_id,
          farmerName: ord.farmer_name || 'Farmer Member',
          farmerPhone: ord.contact_phone || ord.farmer_phone || '',
          nurseryId: ord.nursery_id,
          status: ord.status,
          fulfilmentMethod: ord.fulfilment_method || 'Home Delivery',
          paymentMethod: ord.payment_method || 'Online Payment',
          paymentStatus: ord.payment_status || 'Pending',
          deliveryAddress: ord.delivery_address || '',
          deliveryDistrict: ord.delivery_district || '',
          pickupInstructions: ord.pickup_instructions || '',
          trackingNumber: ord.tracking_number || '',
          createdAt: ord.created_at || '',
          items: [],
        });
      }

      const booking = map.get(key);
      booking.items.push(ord);
    });

    return Array.from(map.values()).map((b) => {
      const isStorePickup =
        (b.fulfilmentMethod || '').toLowerCase().includes('pickup') ||
        (b.fulfilmentMethod || '') === 'Store Pickup';
      const isCashPayment =
        (b.paymentMethod || '').toLowerCase().includes('cash') ||
        (b.paymentStatus || '').toLowerCase().includes('cash');

      const itemsSubtotal = b.items.reduce(
        (sum, it) => sum + (Number(it.price_per_unit || 0) * Number(it.quantity || 0)),
        0
      );
      const deliveryFee = isStorePickup
        ? 0
        : Math.max(0, ...b.items.map((it) => Number(it.delivery_charge || 0)));
      const grandTotal = b.items.reduce((sum, it) => sum + Number(it.total_amount || 0), 0);
      const totalUnits = b.items.reduce((sum, it) => sum + Number(it.quantity || 0), 0);
      const advanceEscrowPaid = b.items.reduce(
        (sum, it) => sum + Number(it.advance_escrow_paid || 0),
        0
      );

      const payStatLower = (b.paymentStatus || '').toLowerCase();
      const isPaidInFull =
        b.paymentStatus === 'Paid (Cash)' ||
        b.paymentStatus === 'Paid' ||
        ['settled', 'paid (settled)'].includes(payStatLower) ||
        (advanceEscrowPaid >= grandTotal && grandTotal > 0);

      const balanceDue = isPaidInFull
        ? 0
        : isCashPayment
        ? grandTotal
        : Math.max(0, grandTotal - advanceEscrowPaid);

      return {
        ...b,
        isStorePickup,
        isCashPayment,
        itemsSubtotal,
        deliveryFee,
        grandTotal,
        totalUnits,
        advanceEscrowPaid,
        isPaidInFull,
        balanceDue,
      };
    });
  }, [orders]);

  // Live order counts by status filter
  const bookingCountsByStatus = useMemo(() => {
    const counts = {
      all: groupedBookings.length,
      'Booking Confirmed': 0,
      'Processing': 0,
      'Ready for Pickup': 0,
      'Dispatched': 0,
      'Delivered': 0,
      'Collected': 0,
      'Cancelled': 0,
      'Rejected': 0,
    };

    groupedBookings.forEach((b) => {
      const s = (b.status || '').toLowerCase().trim();
      if (['booking confirmed', 'new order', 'confirmed'].includes(s)) counts['Booking Confirmed']++;
      else if (['processing', 'in progress', 'accepted'].includes(s)) counts['Processing']++;
      else if (s.includes('pickup') || s === 'ready for pickup') counts['Ready for Pickup']++;
      else if (['dispatched', 'in transit', 'dispatch ready'].includes(s)) counts['Dispatched']++;
      else if (['delivered', 'completed'].includes(s)) counts['Delivered']++;
      else if (s === 'collected') counts['Collected']++;
      else if (s === 'cancelled') counts['Cancelled']++;
      else if (s === 'rejected') counts['Rejected']++;
    });

    return counts;
  }, [groupedBookings]);

  // Filtered and searched bookings
  const filteredBookings = useMemo(() => {
    return groupedBookings.filter((b) => {
      // 1. Status Filter
      if (orderStatusFilter !== 'all') {
        const filterNorm = orderStatusFilter.toLowerCase().trim();
        const statusNorm = (b.status || '').toLowerCase().trim();
        if (filterNorm === 'booking confirmed') {
          if (!['booking confirmed', 'new order', 'confirmed'].includes(statusNorm)) return false;
        } else if (filterNorm === 'processing') {
          if (!['processing', 'in progress', 'accepted'].includes(statusNorm)) return false;
        } else if (filterNorm === 'ready for pickup') {
          if (!statusNorm.includes('pickup') && statusNorm !== 'ready for pickup') return false;
        } else if (filterNorm === 'dispatched') {
          if (!['dispatched', 'in transit', 'dispatch ready'].includes(statusNorm)) return false;
        } else if (filterNorm === 'delivered') {
          if (!['delivered', 'completed'].includes(statusNorm)) return false;
        } else if (filterNorm === 'collected') {
          if (statusNorm !== 'collected') return false;
        } else if (filterNorm === 'cancelled') {
          if (statusNorm !== 'cancelled') return false;
        } else if (filterNorm === 'rejected') {
          if (statusNorm !== 'rejected') return false;
        } else {
          if (!statusNorm.includes(filterNorm)) return false;
        }
      }

      // 2. Search Filter (Order ID, Farmer Name, Phone, Item Name)
      if (orderSearch && orderSearch.trim()) {
        const term = orderSearch.toLowerCase().trim();
        const matchesId = (b.orderNumber || '').toLowerCase().includes(term);
        const matchesFarmer = (b.farmerName || '').toLowerCase().includes(term);
        const matchesPhone = (b.farmerPhone || '').toLowerCase().includes(term);
        const matchesItem = b.items.some(
          (it) =>
            (it.crop_name || '').toLowerCase().includes(term) ||
            (it.variety || '').toLowerCase().includes(term)
        );
        if (!matchesId && !matchesFarmer && !matchesPhone && !matchesItem) return false;
      }

      // 3. Date Filter (All Time, Today, Last 7 Days, Last 30 Days)
      if (orderDateFilter && orderDateFilter !== 'all' && b.createdAt) {
        try {
          const cleanStr = String(b.createdAt).trim().replace(' ', 'T');
          const orderDate = new Date(cleanStr);
          if (!isNaN(orderDate.getTime())) {
            const now = new Date();
            if (orderDateFilter === 'today') {
              if (
                orderDate.getFullYear() !== now.getFullYear() ||
                orderDate.getMonth() !== now.getMonth() ||
                orderDate.getDate() !== now.getDate()
              ) return false;
            } else if (orderDateFilter === 'week') {
              const diffMs = now.getTime() - orderDate.getTime();
              const diffDays = diffMs / (1000 * 60 * 60 * 24);
              if (diffDays > 7 || diffDays < 0) return false;
            } else if (orderDateFilter === 'month') {
              const diffMs = now.getTime() - orderDate.getTime();
              const diffDays = diffMs / (1000 * 60 * 60 * 24);
              if (diffDays > 30 || diffDays < 0) return false;
            }
          }
        } catch {
          // ignore date parse error
        }
      }

      return true;
    });
  }, [groupedBookings, orderStatusFilter, orderSearch, orderDateFilter]);

  // Order helpers for Customer Orders tab
  const getItemThumbnail = (it) => {
    if (it.image_url) return it.image_url;
    const match = products.find(
      (p) =>
        (p.name || '').toLowerCase() === (it.crop_name || '').toLowerCase() ||
        (p.crop_name || '').toLowerCase() === (it.crop_name || '').toLowerCase()
    );
    return match?.image_url || '';
  };

  const formatOrderDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const clean = String(dateStr).trim().replace(' ', 'T');
      const d = new Date(clean);
      if (isNaN(d.getTime())) return String(dateStr).slice(0, 16);
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return String(dateStr).slice(0, 16);
    }
  };

  const getStatusBadgeStyle = (status) => {
    const s = (status || '').toLowerCase().trim();
    if (['booking confirmed', 'new order', 'confirmed'].includes(s)) {
      return { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE', label: 'Booking Confirmed' };
    }
    if (['processing', 'in progress', 'accepted'].includes(s)) {
      return { bg: '#FEF3C7', color: '#B45309', border: '#FDE68A', label: 'Processing' };
    }
    if (s.includes('pickup') || s === 'ready for pickup') {
      return { bg: '#ECFDF5', color: THEME.secondary, border: THEME.softBorder, label: 'Ready for Pickup' };
    }
    if (['dispatched', 'in transit', 'dispatch ready'].includes(s)) {
      return { bg: '#EEF2FF', color: '#4338CA', border: '#C7D2FE', label: 'Dispatched' };
    }
    if (['delivered', 'completed'].includes(s)) {
      return { bg: '#ECFDF5', color: THEME.primary, border: THEME.softBorder, label: 'Delivered' };
    }
    if (s === 'collected') {
      return { bg: '#ECFDF5', color: THEME.primary, border: THEME.softBorder, label: 'Collected' };
    }
    if (s === 'cancelled') {
      return { bg: '#FEF2F2', color: THEME.error, border: '#FECACA', label: 'Cancelled' };
    }
    if (s === 'rejected') {
      return { bg: '#FEF2F2', color: THEME.error, border: '#FECACA', label: 'Rejected' };
    }
    return { bg: '#F1F5F9', color: '#475569', border: '#CBD5E1', label: status || 'Pending' };
  };

  const getPaymentBadgeStyle = (booking) => {
    if (booking.isPaidInFull) {
      return {
        bg: '#ECFDF5',
        color: THEME.primary,
        border: THEME.softBorder,
        label: booking.isCashPayment
          ? 'Paid (Cash)'
          : booking.paymentStatus === 'Settled'
          ? 'Escrow Settled'
          : 'Paid in Full',
      };
    }
    if (booking.isCashPayment) {
      return {
        bg: '#FEF3C7',
        color: '#B45309',
        border: '#FDE68A',
        label: booking.isStorePickup ? 'Cash Pending at Shop' : 'Cash Pending on Delivery',
      };
    }
    return {
      bg: '#EFF6FF',
      color: '#1D4ED8',
      border: '#BFDBFE',
      label: 'Escrow Advance Paid',
    };
  };

  const getEmptyStateContent = () => {
    if (orderSearch) {
      return {
        title: `No orders matching "${orderSearch}"`,
        desc: 'We could not find any customer orders matching your search query. Try clearing the search term.',
      };
    }
    switch (orderStatusFilter) {
      case 'Booking Confirmed':
        return {
          title: 'No new orders awaiting confirmation.',
          desc: 'New orders placed by farmers in your region will appear here for you to accept or reject.',
        };
      case 'Processing':
        return {
          title: 'No orders are currently being packed or processed.',
          desc: 'Accepted orders that are currently in preparation will appear here.',
        };
      case 'Ready for Pickup':
        return {
          title: 'No orders are currently waiting for pickup.',
          desc: 'Store pickup orders marked ready for customer collection will appear here.',
        };
      case 'Dispatched':
        return {
          title: 'No orders are currently out for delivery.',
          desc: 'Orders dispatched to delivery partners or transit vehicles will appear here.',
        };
      case 'Delivered':
        return {
          title: 'No delivered orders found.',
          desc: 'Home delivery orders successfully delivered to farm locations will appear here.',
        };
      case 'Collected':
        return {
          title: 'No collected orders found.',
          desc: 'Store pickup orders collected by buyers will appear here.',
        };
      case 'Cancelled':
        return {
          title: 'No cancelled orders found.',
          desc: 'Orders cancelled by customers will appear here.',
        };
      case 'Rejected':
        return {
          title: 'No rejected orders found.',
          desc: 'Orders rejected by your shop will appear here.',
        };
      default:
        return {
          title: 'No customer orders yet.',
          desc: 'Incoming orders placed by farmers in your region will appear here.',
        };
    }
  };

  // Filtered products for Inventory tab
  const displayedProducts = products.filter((p) => {
    const matchesSearch =
      !inventorySearch ||
      (p.name || '').toLowerCase().includes(inventorySearch.toLowerCase()) ||
      (p.variety || '').toLowerCase().includes(inventorySearch.toLowerCase()) ||
      (p.category || '').toLowerCase().includes(inventorySearch.toLowerCase()) ||
      (p.subcategory || '').toLowerCase().includes(inventorySearch.toLowerCase());

    const matchesCategory = (() => {
      if (inventoryCategoryFilter === 'All') return true;
      if (inventoryCategoryFilter === 'Seeds' || inventoryCategoryFilter === 'Seed') return isSeedCategory(p);
      if (inventoryCategoryFilter === 'Fertilizers' || inventoryCategoryFilter === 'Fertilizer') return isFertilizerCategory(p);
      if (inventoryCategoryFilter === 'Crop Protection' || inventoryCategoryFilter === 'Pesticide') {
        if (!isCropProtectionCategory(p)) return false;
        if (inventorySubcategoryFilter !== 'All') {
          return (p.subcategory || '').toLowerCase() === inventorySubcategoryFilter.toLowerCase();
        }
        return true;
      }
      return (p.category || '').toLowerCase().includes(inventoryCategoryFilter.toLowerCase());
    })();

    return matchesSearch && matchesCategory;
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: THEME.mainBg, color: THEME.textPrimary }}>
      {/* Role Sidebar (Primary Navigation: Dashboard, Customer Orders, Inventory, Settings, Logout) */}
      <RoleSidebar
        role="seller"
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={onLogout}
        user={user}
        isMobileOpen={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
        pendingOrdersCount={pendingOrders.length}
        lowStockCount={lowStockProducts.length}
        onPreviewPublic={onPreviewPublic}
        onSwitchWorkspace={onSwitchWorkspace}
      />

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflowX: 'hidden' }}>
        {/* Top Header - Single Clean Bar Without Second Navigation Bar */}
        <header
          style={{
            backgroundColor: THEME.cardBg,
            borderBottom: `1px solid ${THEME.softBorder}`,
            padding: '14px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 30,
            boxShadow: '0 1px 3px rgba(6, 78, 59, 0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {/* Mobile Hamburger Drawer Toggle */}
            <button
              onClick={() => setIsMobileNavOpen(true)}
              className="seller-mobile-menu-btn"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                border: `1px solid ${THEME.softBorder}`,
                backgroundColor: THEME.lightMint,
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                color: THEME.primary,
                cursor: 'pointer',
              }}
              title="Open Navigation Menu"
            >
              <Menu size={20} />
            </button>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '18px', fontWeight: '800', color: THEME.textPrimary, letterSpacing: '-0.3px' }}>
                  {user?.business_name || 'Ram Krushi Seva Kendra'}
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '11px',
                    fontWeight: '700',
                    padding: '3px 10px',
                    borderRadius: '999px',
                    backgroundColor: THEME.lightMint,
                    color: THEME.primary,
                    border: `1px solid ${THEME.softBorder}`,
                  }}
                >
                  <ShieldCheck size={12} color={THEME.secondary} /> Certified MahaAgri Dealer
                </span>
              </div>
              <div
                style={{
                  fontSize: '12px',
                  color: THEME.textSecondary,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '3px',
                  flexWrap: 'wrap',
                }}
              >
                <span>Proprietor: <strong style={{ color: THEME.textPrimary }}>{user?.name || 'Retailer Owner'}</strong></span>
                <span>•</span>
                <span>License: <strong style={{ color: THEME.primary }}>{user?.license_no || 'MH-NSK-SEED-2026'}</strong></span>
                <span>•</span>
                <span>District: <strong style={{ color: THEME.textPrimary }}>{user?.district || selectedDistrict || 'Nashik'}</strong></span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => loadDashboardData(true)}
              disabled={refreshing}
              className="btn btn-secondary btn-sm"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                borderColor: THEME.softBorder,
                color: THEME.primary,
                fontWeight: '700',
              }}
              title="Refresh Live Data"
            >
              <RefreshCw size={14} className={refreshing ? 'spin' : ''} />
              <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
            </button>
            {onPreviewPublic && (
              <button
                onClick={onPreviewPublic}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: THEME.lightMint,
                  color: THEME.primary,
                  border: `1px solid ${THEME.softBorder}`,
                  borderRadius: '8px',
                  padding: '7px 12px',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                title="Preview Shop Public Hub"
              >
                <Store size={14} color={THEME.secondary} />
                <span>Preview Store</span>
              </button>
            )}
          </div>
        </header>

        {/* Dashboard Main Workspace */}
        <main style={{ padding: '24px 28px', flex: 1, maxWidth: '1440px', width: '100%', margin: '0 auto' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: THEME.textSecondary }}>
              <Loader2 size={36} className="spin" style={{ margin: '0 auto 12px', color: THEME.accent }} />
              <div style={{ fontSize: '16px', fontWeight: '800', color: THEME.primary }}>Loading Seller Portal...</div>
              <div style={{ fontSize: '13px', color: THEME.textSecondary, marginTop: '4px' }}>Connecting to MahaAgri input network</div>
            </div>
          ) : (
            <>
              {/* ========================================================
                  1. TAB: DASHBOARD (Single Consolidated Business Overview)
                  ======================================================== */}
              {activeTab === 'dashboard' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                  {/* 2.A Shop Profile at the Top */}
                  <div
                    style={{
                      padding: '24px 28px',
                      backgroundColor: THEME.cardBg,
                      borderRadius: '16px',
                      border: `1px solid ${THEME.softBorder}`,
                      boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        gap: '16px',
                        marginBottom: '20px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div
                          style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '14px',
                            backgroundColor: THEME.lightMint,
                            color: THEME.primary,
                            border: `1px solid ${THEME.softBorder}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Store size={28} />
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: '800', color: THEME.textPrimary, margin: 0 }}>
                              {user?.business_name || 'Ram Krushi Seva Kendra'}
                            </h2>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                fontSize: '11.5px',
                                fontWeight: '700',
                                padding: '3px 10px',
                                borderRadius: '999px',
                                backgroundColor: THEME.lightMint,
                                color: THEME.primary,
                                border: `1px solid ${THEME.softBorder}`,
                              }}
                            >
                              <ShieldCheck size={13} color={THEME.secondary} /> MahaAgri Certified Dealer
                            </span>
                          </div>
                          <p style={{ fontSize: '13px', color: THEME.textSecondary, margin: '5px 0 0 0' }}>
                            Authorized Agricultural Inputs, Certified Seeds, Fertilizers & Crop Protection Center
                          </p>
                        </div>
                      </div>

                      {/* Edit Business Profile Action */}
                      <button
                        onClick={() => setIsEditProfileModalOpen(true)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontWeight: '700',
                          fontSize: '12.5px',
                          color: THEME.primary,
                          borderColor: THEME.softBorder,
                          backgroundColor: THEME.lightMint,
                          border: `1px solid ${THEME.softBorder}`,
                          borderRadius: '8px',
                          padding: '8px 14px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <Edit3 size={15} /> Edit Business Profile
                      </button>
                    </div>

                    {/* Business Details Grid */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '14px',
                        backgroundColor: THEME.mainBg,
                        padding: '16px 20px',
                        borderRadius: '12px',
                        border: `1px solid ${THEME.softBorder}`,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '700', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                          Shop / Center Name
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: THEME.textPrimary, marginTop: '3px' }}>
                          {user?.business_name || 'Ram Krushi Seva Kendra'}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '700', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                          Proprietor Name
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: THEME.textPrimary, marginTop: '3px' }}>
                          {user?.name || 'Retailer Owner'}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '700', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                          Dealer License Number
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: THEME.primary, marginTop: '3px' }}>
                          {user?.license_no || 'MH-NSK-SEED-2026'}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '700', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                          Contact Phone
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: THEME.textPrimary, marginTop: '3px' }}>
                          {user?.phone || '9800000000'}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '700', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                          Registered Email
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: THEME.textPrimary, marginTop: '3px' }}>
                          {user?.email || 'dealer@krushilink.com'}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '700', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                          District / Location
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: THEME.textPrimary, marginTop: '3px' }}>
                          {user?.village_taluka ? `${user.village_taluka}, ` : ''}{user?.district || selectedDistrict || 'Nashik'}, Maharashtra
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2.B Today's Business Overview (4 Cards) */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: '800', color: THEME.textPrimary, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                        <span>Today's Business Overview / आजचा व्यवसाय</span>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: THEME.textSecondary }}>
                          ({new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })})
                        </span>
                      </h3>
                      <span
                        style={{
                          fontSize: '12px',
                          color: THEME.primary,
                          fontWeight: '700',
                          backgroundColor: THEME.lightMint,
                          padding: '3px 10px',
                          borderRadius: '999px',
                          border: `1px solid ${THEME.softBorder}`,
                        }}
                      >
                        {todayOrders.length} {todayOrders.length === 1 ? 'sale today' : 'sales today'}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px' }}>
                      {/* Card 1: Today's Sales */}
                      <div
                        style={{
                          padding: '20px 22px',
                          backgroundColor: THEME.cardBg,
                          borderRadius: '14px',
                          border: `1px solid ${THEME.softBorder}`,
                          borderLeftWidth: '4px',
                          borderLeftColor: THEME.primary,
                          boxShadow: '0 4px 16px -2px rgba(6, 78, 59, 0.05)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          minHeight: '135px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', fontWeight: '800', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                            Today's Sales
                          </span>
                          <span style={{ color: THEME.primary, backgroundColor: THEME.lightMint, padding: '6px', borderRadius: '8px', border: `1px solid ${THEME.softBorder}` }}>
                            <TrendingUp size={18} />
                          </span>
                        </div>
                        <div>
                          <div style={{ fontSize: '26px', fontWeight: '900', color: THEME.textPrimary, marginTop: '8px', letterSpacing: '-0.5px' }}>
                            ₹{todaySales.toLocaleString('en-IN')}
                          </div>
                          <div style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '4px' }}>
                            Total value of orders placed today
                          </div>
                        </div>
                      </div>

                      {/* Card 2: Payment Received */}
                      <div
                        style={{
                          padding: '20px 22px',
                          backgroundColor: THEME.cardBg,
                          borderRadius: '14px',
                          border: `1px solid ${THEME.softBorder}`,
                          borderLeftWidth: '4px',
                          borderLeftColor: THEME.secondary,
                          boxShadow: '0 4px 16px -2px rgba(6, 78, 59, 0.05)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          minHeight: '135px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', fontWeight: '800', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                            Payment Received
                          </span>
                          <span style={{ color: THEME.secondary, backgroundColor: THEME.lightMint, padding: '6px', borderRadius: '8px', border: `1px solid ${THEME.softBorder}` }}>
                            <DollarSign size={18} />
                          </span>
                        </div>
                        <div>
                          <div style={{ fontSize: '26px', fontWeight: '900', color: THEME.secondary, marginTop: '8px', letterSpacing: '-0.5px' }}>
                            ₹{todayPaymentReceived.toLocaleString('en-IN')}
                          </div>
                          <div style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '4px' }}>
                            Actual advance / cash collected
                          </div>
                        </div>
                      </div>

                      {/* Card 3: Outstanding / Udhar */}
                      <div
                        style={{
                          padding: '20px 22px',
                          backgroundColor: THEME.cardBg,
                          borderRadius: '14px',
                          border: `1px solid ${THEME.softBorder}`,
                          borderLeftWidth: '4px',
                          borderLeftColor: THEME.warning,
                          boxShadow: '0 4px 16px -2px rgba(6, 78, 59, 0.05)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          minHeight: '135px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', fontWeight: '800', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                            Outstanding / Udhar
                          </span>
                          <span style={{ color: '#d97706', backgroundColor: '#fef3c7', padding: '6px', borderRadius: '8px', border: '1px solid #fde68a' }}>
                            <Clock size={18} />
                          </span>
                        </div>
                        <div>
                          <div style={{ fontSize: '26px', fontWeight: '900', color: '#b45309', marginTop: '8px', letterSpacing: '-0.5px' }}>
                            ₹{todayOutstanding.toLocaleString('en-IN')}
                          </div>
                          <div style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '4px' }}>
                            Unpaid balance due on delivery
                          </div>
                        </div>
                      </div>

                      {/* Card 4: Products Sold Today */}
                      <div
                        style={{
                          padding: '20px 22px',
                          backgroundColor: THEME.cardBg,
                          borderRadius: '14px',
                          border: `1px solid ${THEME.softBorder}`,
                          borderLeftWidth: '4px',
                          borderLeftColor: THEME.accent,
                          boxShadow: '0 4px 16px -2px rgba(6, 78, 59, 0.05)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          minHeight: '135px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', fontWeight: '800', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                            Products Sold Today
                          </span>
                          <span style={{ color: THEME.primary, backgroundColor: THEME.lightMint, padding: '6px', borderRadius: '8px', border: `1px solid ${THEME.softBorder}` }}>
                            <Package size={18} />
                          </span>
                        </div>
                        <div>
                          <div style={{ fontSize: '26px', fontWeight: '900', color: THEME.textPrimary, marginTop: '8px', letterSpacing: '-0.5px' }}>
                            {todayUnitsSold.toLocaleString('en-IN')}{' '}
                            <span style={{ fontSize: '15px', fontWeight: '700', color: THEME.textSecondary }}>units / नग</span>
                          </div>
                          <div style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '4px' }}>
                            Total item units booked today
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2.C Today's Sold Products Table */}
                  <div
                    style={{
                      padding: '24px 28px',
                      backgroundColor: THEME.cardBg,
                      borderRadius: '16px',
                      border: `1px solid ${THEME.softBorder}`,
                      boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <h3 style={{ fontSize: '16px', fontWeight: '800', color: THEME.textPrimary, margin: 0 }}>
                          Today's Sold Products / आज विक्री झालेली उत्पादने
                        </h3>
                        <p style={{ fontSize: '12.5px', color: THEME.textSecondary, margin: '4px 0 0 0' }}>
                          Real-time breakdown of items booked and payments received today
                        </p>
                      </div>

                      {todayOrders.length === 0 && orders.length > 0 && (
                        <button
                          onClick={() => setShowRecentInDashboard(!showRecentInDashboard)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '12px',
                            fontWeight: '700',
                            backgroundColor: THEME.lightMint,
                            color: THEME.primary,
                            border: `1px solid ${THEME.softBorder}`,
                            borderRadius: '8px',
                            padding: '6px 12px',
                            cursor: 'pointer',
                          }}
                        >
                          {showRecentInDashboard ? 'Hide Previous Orders' : `View Recent Store Sales (${orders.slice(0, 5).length})`}
                        </button>
                      )}
                    </div>

                    {todayOrders.length === 0 && !showRecentInDashboard ? (
                      <div
                        style={{
                          textAlign: 'center',
                          padding: '44px 20px',
                          backgroundColor: THEME.mainBg,
                          borderRadius: '14px',
                          border: `1px dashed ${THEME.softBorder}`,
                        }}
                      >
                        <div
                          style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '50%',
                            backgroundColor: THEME.lightMint,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 12px',
                            border: `1px solid ${THEME.softBorder}`,
                          }}
                        >
                          <ShoppingCart size={28} color={THEME.secondary} />
                        </div>
                        <div style={{ fontSize: '15px', fontWeight: '800', color: THEME.textPrimary }}>
                          No products sold yet today.
                        </div>
                        <div style={{ fontSize: '13px', color: THEME.textSecondary, marginTop: '6px', maxWidth: '480px', margin: '6px auto 0', lineHeight: 1.5 }}>
                          When farmers purchase seeds, fertilizers or tools from your shop today, the live sale details and payment status will appear here instantly.
                        </div>
                        {orders.length > 0 && (
                          <button
                            onClick={() => setShowRecentInDashboard(true)}
                            style={{
                              marginTop: '16px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontSize: '12.5px',
                              fontWeight: '700',
                              backgroundColor: THEME.lightMint,
                              color: THEME.primary,
                              border: `1px solid ${THEME.softBorder}`,
                              borderRadius: '8px',
                              padding: '8px 16px',
                              cursor: 'pointer',
                            }}
                          >
                            Inspect Recent Store Orders ({orders.length}) →
                          </button>
                        )}
                      </div>
                    ) : (
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                          <thead>
                            <tr style={{ borderBottom: `2px solid ${THEME.softBorder}`, color: THEME.primary, backgroundColor: THEME.lightMint }}>
                              <th style={{ padding: '12px 14px', fontWeight: '800', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.4px', borderRadius: '8px 0 0 0' }}>Order #</th>
                              <th style={{ padding: '12px 14px', fontWeight: '800', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Product Name</th>
                              <th style={{ padding: '12px 14px', fontWeight: '800', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Category</th>
                              <th style={{ padding: '12px 14px', fontWeight: '800', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.4px', textAlign: 'center' }}>Quantity</th>
                              <th style={{ padding: '12px 14px', fontWeight: '800', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.4px', textAlign: 'right' }}>Order Amount</th>
                              <th style={{ padding: '12px 14px', fontWeight: '800', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Payment Status</th>
                              <th style={{ padding: '12px 14px', fontWeight: '800', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.4px', borderRadius: '0 8px 0 0' }}>Order Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(todayOrders.length > 0 ? todayOrders : orders.slice(0, 5)).map((ord) => {
                              const totalAmt = Number(ord.total_amount) || 0;
                              const receivedAmt = Number(ord.advance_escrow_paid) || 0;
                              const unpaidBalance = Math.max(0, totalAmt - receivedAmt);

                              // Payment Status logic
                              let paymentBadge = {
                                label: 'Unpaid / Udhar',
                                color: THEME.error,
                                bg: '#FEE2E2',
                                border: '#FECACA',
                              };
                              if (receivedAmt >= totalAmt && totalAmt > 0) {
                                paymentBadge = {
                                  label: 'Fully Paid',
                                  color: THEME.primary,
                                  bg: THEME.lightMint,
                                  border: THEME.softBorder,
                                };
                              } else if (receivedAmt > 0 && receivedAmt < totalAmt) {
                                paymentBadge = {
                                  label: `Partially Paid (₹${unpaidBalance} Udhar)`,
                                  color: '#B45309',
                                  bg: '#FEF3C7',
                                  border: '#FDE68A',
                                };
                              }

                              return (
                                <tr key={ord.id} style={{ borderBottom: `1px solid ${THEME.softBorder}` }}>
                                  <td style={{ padding: '14px', fontWeight: '800', color: THEME.textPrimary }}>
                                    #{ord.order_number || `KL-${ord.id}`}
                                  </td>
                                  <td style={{ padding: '14px' }}>
                                    <div style={{ fontWeight: '800', color: THEME.textPrimary }}>{ord.crop_name}</div>
                                    <div style={{ fontSize: '11.5px', color: THEME.textSecondary }}>{ord.variety}</div>
                                  </td>
                                  <td style={{ padding: '14px' }}>
                                    <span
                                      style={{
                                        display: 'inline-block',
                                        fontSize: '11px',
                                        fontWeight: '700',
                                        padding: '2px 8px',
                                        borderRadius: '6px',
                                        backgroundColor: THEME.lightMint,
                                        color: THEME.primary,
                                        border: `1px solid ${THEME.softBorder}`,
                                      }}
                                    >
                                      {ord.category || (isSeedCategory({ name: ord.crop_name }) ? 'Seeds' : 'Agri Inputs')}
                                    </span>
                                  </td>
                                  <td style={{ padding: '14px', textAlign: 'center', fontWeight: '800', color: THEME.textPrimary }}>
                                    {ord.quantity}
                                  </td>
                                  <td style={{ padding: '14px', textAlign: 'right', fontWeight: '800', color: THEME.textPrimary }}>
                                    ₹{totalAmt.toLocaleString('en-IN')}
                                  </td>
                                  <td style={{ padding: '14px' }}>
                                    <span
                                      style={{
                                        display: 'inline-block',
                                        fontSize: '11px',
                                        fontWeight: '700',
                                        padding: '3px 9px',
                                        borderRadius: '999px',
                                        color: paymentBadge.color,
                                        backgroundColor: paymentBadge.bg,
                                        border: `1px solid ${paymentBadge.border}`,
                                      }}
                                    >
                                      {paymentBadge.label}
                                    </span>
                                  </td>
                                  <td style={{ padding: '14px' }}>
                                    <span
                                      style={{
                                        display: 'inline-block',
                                        fontSize: '11px',
                                        fontWeight: '700',
                                        padding: '3px 9px',
                                        borderRadius: '999px',
                                        backgroundColor:
                                          ord.status === 'New Order'
                                            ? '#FEF3C7'
                                            : ord.status === 'Dispatched'
                                            ? '#ECFDF5'
                                            : ord.status === 'Delivered'
                                            ? THEME.lightMint
                                            : '#F1F5F9',
                                        color:
                                          ord.status === 'New Order'
                                            ? '#B45309'
                                            : ord.status === 'Dispatched'
                                            ? THEME.secondary
                                            : ord.status === 'Delivered'
                                            ? THEME.primary
                                            : '#475569',
                                        border: `1px solid ${
                                          ord.status === 'New Order'
                                            ? '#FDE68A'
                                            : ord.status === 'Dispatched'
                                            ? '#A7F3D0'
                                            : ord.status === 'Delivered'
                                            ? THEME.softBorder
                                            : '#E2E8F0'
                                        }`,
                                      }}
                                    >
                                      {ord.status}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* 2.D Category-wise Stock */}
                  <div
                    style={{
                      padding: '24px 28px',
                      backgroundColor: THEME.cardBg,
                      borderRadius: '16px',
                      border: `1px solid ${THEME.softBorder}`,
                      boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <h3 style={{ fontSize: '16px', fontWeight: '800', color: THEME.textPrimary, margin: 0 }}>
                          Category-wise Stock / गटवार साठा
                        </h3>
                        <p style={{ fontSize: '12.5px', color: THEME.textSecondary, margin: '4px 0 0 0' }}>
                          Available agricultural inputs grouped by category with inventory actions
                        </p>
                      </div>

                      <button
                        onClick={() => setActiveTab('inventory')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          backgroundColor: THEME.primary,
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '7px 14px',
                          fontSize: '12.5px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <Package size={15} /> Open Inventory Hub →
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                      {/* Category 1: Seeds (Packets) */}
                      <div
                        style={{
                          padding: '20px',
                          borderRadius: '14px',
                          border: `1px solid ${THEME.softBorder}`,
                          backgroundColor: THEME.lightMint,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '14px',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div
                                style={{
                                  width: '38px',
                                  height: '38px',
                                  borderRadius: '10px',
                                  backgroundColor: '#FFFFFF',
                                  color: THEME.primary,
                                  border: `1px solid ${THEME.softBorder}`,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <Sprout size={20} />
                              </div>
                              <span style={{ fontSize: '15px', fontWeight: '800', color: THEME.primary }}>
                                Seeds (बियाणे)
                              </span>
                            </div>
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: '700',
                                color: THEME.primary,
                                backgroundColor: '#FFFFFF',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                border: `1px solid ${THEME.softBorder}`,
                              }}
                            >
                              {seedProducts.length} varieties
                            </span>
                          </div>

                          <div style={{ marginTop: '14px' }}>
                            <div style={{ fontSize: '24px', fontWeight: '900', color: THEME.primary }}>
                              {seedStockQty.toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: '12px', color: THEME.secondary, fontWeight: '700', marginTop: '2px' }}>
                              packets available in stock (पाकिटे साठा)
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setInventoryCategoryFilter('Seeds');
                            setInventorySubcategoryFilter('All');
                            setActiveTab('inventory');
                          }}
                          style={{
                            width: '100%',
                            fontSize: '12px',
                            fontWeight: '700',
                            backgroundColor: '#FFFFFF',
                            color: THEME.primary,
                            border: `1px solid ${THEME.softBorder}`,
                            borderRadius: '8px',
                            padding: '8px 12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          Manage Seeds in Inventory →
                        </button>
                      </div>

                      {/* Category 2: Fertilizers (Bags / Litres) */}
                      <div
                        style={{
                          padding: '20px',
                          borderRadius: '14px',
                          border: `1px solid ${THEME.softBorder}`,
                          backgroundColor: '#F0FDF4',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '14px',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div
                                style={{
                                  width: '38px',
                                  height: '38px',
                                  borderRadius: '10px',
                                  backgroundColor: '#FFFFFF',
                                  color: THEME.secondary,
                                  border: `1px solid ${THEME.softBorder}`,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <Layers size={20} />
                              </div>
                              <span style={{ fontSize: '15px', fontWeight: '800', color: THEME.primary }}>
                                Fertilizers (खते)
                              </span>
                            </div>
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: '700',
                                color: THEME.secondary,
                                backgroundColor: '#FFFFFF',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                border: `1px solid ${THEME.softBorder}`,
                              }}
                            >
                              {fertilizerProducts.length} items
                            </span>
                          </div>

                          <div style={{ marginTop: '14px' }}>
                            <div style={{ fontSize: '24px', fontWeight: '900', color: THEME.secondary }}>
                              {fertilizerStockQty.toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: '12px', color: THEME.secondary, fontWeight: '700', marginTop: '2px' }}>
                              bags / litres available (बॅग व लिटर)
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setInventoryCategoryFilter('Fertilizers');
                            setInventorySubcategoryFilter('All');
                            setActiveTab('inventory');
                          }}
                          style={{
                            width: '100%',
                            fontSize: '12px',
                            fontWeight: '700',
                            backgroundColor: '#FFFFFF',
                            color: THEME.secondary,
                            border: `1px solid ${THEME.softBorder}`,
                            borderRadius: '8px',
                            padding: '8px 12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          Manage Fertilizers in Inventory →
                        </button>
                      </div>

                      {/* Category 3: Crop Protection (Bottles / Units) */}
                      <div
                        style={{
                          padding: '20px',
                          borderRadius: '14px',
                          border: `1px solid ${THEME.softBorder}`,
                          backgroundColor: THEME.lightMint,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '14px',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div
                                style={{
                                  width: '38px',
                                  height: '38px',
                                  borderRadius: '10px',
                                  backgroundColor: '#FFFFFF',
                                  color: THEME.primary,
                                  border: `1px solid ${THEME.softBorder}`,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <ShieldCheck size={20} />
                              </div>
                              <span style={{ fontSize: '15px', fontWeight: '800', color: THEME.primary }}>
                                Crop Protection (पीक संरक्षण)
                              </span>
                            </div>
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: '700',
                                color: THEME.primary,
                                backgroundColor: '#FFFFFF',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                border: `1px solid ${THEME.softBorder}`,
                              }}
                            >
                              {cropProtectionProducts.length} items
                            </span>
                          </div>

                          <div style={{ marginTop: '14px' }}>
                            <div style={{ fontSize: '24px', fontWeight: '900', color: THEME.primary }}>
                              {cropProtectionStockQty.toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: '12px', color: THEME.secondary, fontWeight: '700', marginTop: '2px' }}>
                              bottles / packets available (बाटल्या व पाकिटे साठा)
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setInventoryCategoryFilter('Crop Protection');
                            setInventorySubcategoryFilter('All');
                            setActiveTab('inventory');
                          }}
                          style={{
                            width: '100%',
                            fontSize: '12px',
                            fontWeight: '700',
                            backgroundColor: '#FFFFFF',
                            color: THEME.primary,
                            border: `1px solid ${THEME.softBorder}`,
                            borderRadius: '8px',
                            padding: '8px 12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          Manage Crop Protection in Inventory →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================
                  2. TAB: CUSTOMER ORDERS (Orders Management)
                  ======================================================== */}
              {activeTab === 'orders' && (
                <div className="card" style={{ padding: '24px', backgroundColor: '#ffffff', borderRadius: '14px', border: `1px solid ${THEME.softBorder}` }}>
                  {/* Top Bar: Title & Subtitle */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: '800', color: THEME.textPrimary, margin: 0 }}>
                        Customer Orders Management / ग्राहक ऑर्डर्स व्यवस्थापन
                      </h3>
                      <p style={{ fontSize: '13px', color: THEME.textSecondary, margin: '4px 0 0 0' }}>
                        Review live farmer bookings, verify escrow advance, and manage delivery fulfillment
                      </p>
                    </div>

                    <button
                      onClick={() => loadDashboardData(true)}
                      disabled={refreshing}
                      className="btn btn-secondary btn-sm"
                      style={{ fontSize: '12px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}
                      title="Refresh Orders"
                    >
                      <RefreshCw size={13} className={refreshing ? 'spin' : ''} />
                      <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
                    </button>
                  </div>

                  {/* Status Filter Chips with Live Accurate Counts */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
                    {[
                      { id: 'all', label: 'All Orders' },
                      { id: 'Booking Confirmed', label: 'Booking Confirmed' },
                      { id: 'Processing', label: 'Processing' },
                      { id: 'Ready for Pickup', label: 'Ready for Pickup' },
                      { id: 'Dispatched', label: 'Dispatched' },
                      { id: 'Delivered', label: 'Delivered' },
                      { id: 'Collected', label: 'Collected' },
                      { id: 'Cancelled', label: 'Cancelled' },
                      { id: 'Rejected', label: 'Rejected' },
                    ].map((tab) => {
                      const count = bookingCountsByStatus[tab.id] !== undefined ? bookingCountsByStatus[tab.id] : 0;
                      const isActive = orderStatusFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setOrderStatusFilter(tab.id)}
                          style={{
                            fontSize: '12px',
                            fontWeight: '700',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: `1px solid ${isActive ? THEME.primary : '#E2E8F0'}`,
                            backgroundColor: isActive ? THEME.primary : '#FFFFFF',
                            color: isActive ? '#FFFFFF' : THEME.textPrimary,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <span>{tab.label}</span>
                          <span
                            style={{
                              fontSize: '10.5px',
                              padding: '1px 6px',
                              borderRadius: '999px',
                              backgroundColor: isActive ? 'rgba(255, 255, 255, 0.25)' : THEME.lightMint,
                              color: isActive ? '#FFFFFF' : THEME.secondary,
                            }}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Search, Date Filter & Summary Controls */}
                  <div
                    style={{
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      marginBottom: '18px',
                      padding: '12px 14px',
                      backgroundColor: THEME.mainBg,
                      borderRadius: '10px',
                      border: `1px solid ${THEME.softBorder}`,
                    }}
                  >
                    {/* Search by Order ID, Farmer Name, Phone, Item */}
                    <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: '360px' }}>
                      <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '10px' }} />
                      <input
                        type="text"
                        placeholder="Search by Order ID, Farmer Name, Phone, Item..."
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        className="form-control"
                        style={{ padding: '7px 12px 7px 30px', fontSize: '12.5px', borderRadius: '8px', width: '100%' }}
                      />
                      {orderSearch && (
                        <button
                          onClick={() => setOrderSearch('')}
                          style={{
                            position: 'absolute',
                            right: '8px',
                            top: '7px',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#94a3b8',
                            fontSize: '13px',
                          }}
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    {/* Date Filter Dropdown */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Clock size={14} color={THEME.secondary} />
                      <select
                        value={orderDateFilter}
                        onChange={(e) => setOrderDateFilter(e.target.value)}
                        className="form-control"
                        style={{ width: 'auto', padding: '6px 12px', fontSize: '12.5px', borderRadius: '8px' }}
                      >
                        <option value="all">All Dates / सर्व तारखा</option>
                        <option value="today">Today / आज</option>
                        <option value="week">Last 7 Days / मागील ७ दिवस</option>
                        <option value="month">Last 30 Days / मागील ३० दिवस</option>
                      </select>
                    </div>

                    {/* Active Count Summary */}
                    <div style={{ marginLeft: 'auto', fontSize: '12.5px', color: THEME.textSecondary, fontWeight: '600' }}>
                      Showing <strong>{filteredBookings.length}</strong> of <strong>{groupedBookings.length}</strong> bookings
                    </div>

                    {/* Clear Filters Button */}
                    {(orderStatusFilter !== 'all' || orderSearch || orderDateFilter !== 'all') && (
                      <button
                        onClick={() => {
                          setOrderStatusFilter('all');
                          setOrderSearch('');
                          setOrderDateFilter('all');
                        }}
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: '11.5px', padding: '5px 10px', borderRadius: '6px' }}
                      >
                        Clear Filters
                      </button>
                    )}
                  </div>

                  {/* Bookings List or Empty State */}
                  {filteredBookings.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '56px 16px', backgroundColor: THEME.mainBg, borderRadius: '12px', border: `1px dashed ${THEME.softBorder}` }}>
                      <ShoppingCart size={42} color={THEME.secondary} style={{ margin: '0 auto 10px' }} />
                      <div style={{ fontSize: '16px', fontWeight: '800', color: THEME.textPrimary }}>
                        {getEmptyStateContent().title}
                      </div>
                      <div style={{ fontSize: '13px', color: THEME.textSecondary, marginTop: '4px', maxWidth: '440px', margin: '4px auto 0' }}>
                        {getEmptyStateContent().desc}
                      </div>
                      {(orderStatusFilter !== 'all' || orderSearch || orderDateFilter !== 'all') && (
                        <button
                          onClick={() => {
                            setOrderStatusFilter('all');
                            setOrderSearch('');
                            setOrderDateFilter('all');
                          }}
                          className="btn btn-secondary btn-sm"
                          style={{
                            marginTop: '14px',
                            fontWeight: '700',
                            padding: '8px 16px',
                            color: THEME.primary,
                            borderColor: THEME.softBorder,
                            backgroundColor: THEME.lightMint,
                          }}
                        >
                          Reset Filters & Show All Orders
                        </button>
                      )}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {filteredBookings.map((b) => {
                        const isUpdating = updatingOrderId === b.primaryId;
                        const statusBadge = getStatusBadgeStyle(b.status);
                        const paymentBadge = getPaymentBadgeStyle(b);

                        return (
                          <div
                            key={b.key}
                            style={{
                              border: `1px solid ${THEME.softBorder}`,
                              borderRadius: '14px',
                              padding: '20px 22px',
                              backgroundColor: '#FFFFFF',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '16px',
                              boxShadow: '0 2px 8px -2px rgba(6, 78, 59, 0.04)',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            {/* 1. Header Bar: Order ID, Badges & Date */}
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: '10px',
                                borderBottom: `1px solid ${THEME.softBorder}`,
                                paddingBottom: '12px',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '16px', fontWeight: '900', color: THEME.primary }}>
                                  #{b.orderNumber}
                                </span>

                                {b.items.length > 1 && (
                                  <span
                                    style={{
                                      fontSize: '11px',
                                      fontWeight: '700',
                                      padding: '2px 8px',
                                      borderRadius: '6px',
                                      backgroundColor: THEME.lightMint,
                                      color: THEME.primary,
                                      border: `1px solid ${THEME.softBorder}`,
                                    }}
                                  >
                                    📦 {b.items.length} Items Booking
                                  </span>
                                )}

                                {/* Fulfilment Badge */}
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    padding: '2px 9px',
                                    borderRadius: '999px',
                                    backgroundColor: b.isStorePickup ? THEME.lightMint : '#EFF6FF',
                                    color: b.isStorePickup ? THEME.primary : '#1D4ED8',
                                    border: `1px solid ${b.isStorePickup ? THEME.softBorder : '#BFDBFE'}`,
                                  }}
                                >
                                  {b.isStorePickup ? <Store size={11} /> : <Truck size={11} />}
                                  <span>{b.isStorePickup ? 'Store Pickup' : 'Home Delivery'}</span>
                                </span>

                                {/* Payment Method Badge */}
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    padding: '2px 9px',
                                    borderRadius: '999px',
                                    backgroundColor: b.isCashPayment ? '#FEF3C7' : THEME.lightMint,
                                    color: b.isCashPayment ? '#B45309' : THEME.secondary,
                                    border: `1px solid ${b.isCashPayment ? '#FDE68A' : THEME.softBorder}`,
                                  }}
                                >
                                  <span>{b.paymentMethod}</span>
                                </span>

                                {/* Payment Status Badge */}
                                <span
                                  style={{
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    padding: '2px 8px',
                                    borderRadius: '6px',
                                    backgroundColor: paymentBadge.bg,
                                    color: paymentBadge.color,
                                    border: `1px solid ${paymentBadge.border}`,
                                  }}
                                >
                                  {paymentBadge.label}
                                </span>

                                {/* Fulfilment Status Badge */}
                                <span
                                  style={{
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    padding: '2px 8px',
                                    borderRadius: '6px',
                                    backgroundColor: statusBadge.bg,
                                    color: statusBadge.color,
                                    border: `1px solid ${statusBadge.border}`,
                                  }}
                                >
                                  {statusBadge.label}
                                </span>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {b.createdAt && (
                                  <span style={{ fontSize: '11.5px', color: THEME.textSecondary, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <Clock size={12} />
                                    <span>{formatOrderDate(b.createdAt)}</span>
                                  </span>
                                )}
                                <button
                                  onClick={() => setSelectedOrderDetails(b)}
                                  className="btn btn-secondary btn-sm"
                                  style={{ fontSize: '11px', padding: '3px 8px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                  title="View Complete Booking Details"
                                >
                                  <FileText size={12} />
                                  <span>Details</span>
                                </button>
                              </div>
                            </div>

                            {/* 2. Middle Section: Items List + Customer / Delivery Info + Financials + Actions */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
                              {/* Left Column: Items List & Customer Details */}
                              <div style={{ flex: '1 1 500px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {/* Items Container */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  {b.items.map((item, idx) => {
                                    const itemImg = getItemThumbnail(item);
                                    const itemPrice = Number(item.price_per_unit || 0);
                                    const itemQty = Number(item.quantity || 0);
                                    const itemSubtotal = itemPrice * itemQty;

                                    return (
                                      <div
                                        key={item.id || idx}
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '12px',
                                          padding: '8px 12px',
                                          borderRadius: '8px',
                                          backgroundColor: '#F8FAFC',
                                          border: '1px solid #E2E8F0',
                                        }}
                                      >
                                        {/* Thumbnail / Category Icon */}
                                        {itemImg ? (
                                          <img
                                            src={itemImg}
                                            alt={item.crop_name}
                                            onError={(e) => {
                                              e.target.onerror = null;
                                              e.target.style.display = 'none';
                                            }}
                                            style={{
                                              width: '42px',
                                              height: '42px',
                                              borderRadius: '6px',
                                              objectFit: 'cover',
                                              border: `1px solid ${THEME.softBorder}`,
                                              flexShrink: 0,
                                            }}
                                          />
                                        ) : (
                                          <div
                                            style={{
                                              width: '42px',
                                              height: '42px',
                                              borderRadius: '6px',
                                              backgroundColor: THEME.lightMint,
                                              border: `1px solid ${THEME.softBorder}`,
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              color: THEME.primary,
                                              flexShrink: 0,
                                            }}
                                          >
                                            <Package size={20} />
                                          </div>
                                        )}

                                        <div style={{ flex: 1, minWidth: 0 }}>
                                          <div style={{ fontSize: '13.5px', fontWeight: '800', color: THEME.textPrimary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {item.crop_name}
                                          </div>
                                          <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '2px' }}>
                                            <span>{item.variety || 'Standard Grade'}</span>
                                            {item.root_health_grade && (
                                              <span> • {String(item.root_health_grade).replace(/^Pack:\s*/i, '')}</span>
                                            )}
                                          </div>
                                        </div>

                                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                          <div style={{ fontSize: '13px', fontWeight: '800', color: THEME.textPrimary }}>
                                            ₹{itemSubtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                          </div>
                                          <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '1px' }}>
                                            ₹{itemPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })} × {itemQty} units
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>

                                {/* Customer & Fulfilment Details Box */}
                                <div
                                  style={{
                                    padding: '10px 14px',
                                    borderRadius: '8px',
                                    backgroundColor: '#FFFFFF',
                                    border: `1px solid ${THEME.softBorder}`,
                                    fontSize: '12px',
                                    color: THEME.textSecondary,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '4px',
                                  }}
                                >
                                  <div>
                                    Customer: <strong style={{ color: THEME.textPrimary }}>{b.farmerName}</strong>
                                    {' • '}
                                    Contact:{' '}
                                    {b.farmerPhone ? (
                                      <a
                                        href={`tel:${b.farmerPhone}`}
                                        style={{ color: THEME.primary, fontWeight: '700', textDecoration: 'none' }}
                                      >
                                        <Phone size={11} style={{ display: 'inline', marginRight: '3px' }} />
                                        {b.farmerPhone}
                                      </a>
                                    ) : (
                                      <span style={{ color: '#94a3b8' }}>On file</span>
                                    )}
                                  </div>

                                  {b.isStorePickup ? (
                                    <div style={{ color: THEME.primary, display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <Store size={13} style={{ flexShrink: 0 }} />
                                      <span>
                                        Pickup Counter: <strong>{user?.pickup_address || user?.address || 'Shop Front Counter'}</strong>
                                        {b.pickupInstructions ? ` • Instructions: ${b.pickupInstructions}` : ''}
                                      </span>
                                    </div>
                                  ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <MapPin size={13} style={{ flexShrink: 0, color: THEME.secondary }} />
                                      <span>
                                        Farm Delivery Address: <strong style={{ color: THEME.textPrimary }}>{b.deliveryAddress || b.deliveryDistrict || 'District on file'}</strong>
                                        {b.deliveryFee > 0 ? ` (Includes ₹${b.deliveryFee.toLocaleString('en-IN')} delivery fee)` : ''}
                                      </span>
                                    </div>
                                  )}
                                </div>

                                {/* Financial Summary */}
                                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center', fontSize: '11.5px' }}>
                                  <span>Items Subtotal: <strong>₹{b.itemsSubtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></span>
                                  {b.deliveryFee > 0 && (
                                    <span>Delivery Fee: <strong>₹{b.deliveryFee.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></span>
                                  )}
                                  {!b.isCashPayment && (
                                    <span style={{ color: THEME.secondary, fontWeight: '700' }}>
                                      Escrow Advance: ₹{b.advanceEscrowPaid.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                    </span>
                                  )}
                                  {b.balanceDue > 0 ? (
                                    <span style={{ color: '#D97706', fontWeight: '700' }}>
                                      {b.isCashPayment ? (b.isStorePickup ? 'Due in Cash at Store: ' : 'Due in Cash on Delivery: ') : 'Due upon Delivery: '}
                                      ₹{b.balanceDue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                    </span>
                                  ) : (
                                    <span style={{ color: THEME.primary, fontWeight: '800' }}>
                                      ✓ Fully Paid
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Right Column: Grand Total & Contextual Action Buttons */}
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px', minWidth: '220px' }}>
                                <div style={{ textAlign: 'right' }}>
                                  <div style={{ fontSize: '22px', fontWeight: '900', color: THEME.primary }}>
                                    ₹{b.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                  </div>
                                  <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '2px' }}>
                                    Total Units: <strong>{b.totalUnits}</strong>
                                  </div>
                                </div>

                                {/* Contextual Actions */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', alignItems: 'stretch' }}>
                                  {b.isStorePickup ? (
                                    /* Store Pickup Order Lifecycle */
                                    <>
                                      {(b.status === 'New Order' || b.status === 'Booking Confirmed' || b.status === 'Confirmed') && (
                                        <div style={{ display: 'flex', gap: '6px' }}>
                                          <button
                                            disabled={isUpdating}
                                            onClick={() => handleUpdateStatus(b.primaryId, 'Processing')}
                                            className="btn btn-primary btn-sm"
                                            style={{ flex: 1, fontWeight: '700', fontSize: '11.5px', padding: '6px 10px', backgroundColor: THEME.primary, borderColor: THEME.primary }}
                                          >
                                            {isUpdating ? <Loader2 size={13} className="spin" /> : 'Start Processing'}
                                          </button>
                                          <button
                                            disabled={isUpdating}
                                            onClick={() => handleUpdateStatus(b.primaryId, 'Rejected')}
                                            className="btn btn-secondary btn-sm"
                                            style={{ color: THEME.error, borderColor: '#fca5a5', padding: '6px 10px', fontSize: '11.5px' }}
                                          >
                                            Reject
                                          </button>
                                        </div>
                                      )}

                                      {(b.status === 'Processing' || b.status === 'In Progress' || b.status === 'Accepted') && (
                                        <button
                                          disabled={isUpdating}
                                          onClick={() => handleUpdateStatus(b.primaryId, 'Ready for Pickup')}
                                          className="btn btn-primary btn-sm"
                                          style={{ backgroundColor: THEME.secondary, borderColor: THEME.secondary, fontWeight: '700', fontSize: '12px' }}
                                        >
                                          {isUpdating ? <Loader2 size={14} className="spin" /> : '✓ Mark Ready for Pickup'}
                                        </button>
                                      )}

                                      {b.status === 'Ready for Pickup' && (
                                        <button
                                          disabled={isUpdating}
                                          onClick={() => handleUpdateStatus(b.primaryId, 'Collected')}
                                          className="btn btn-primary btn-sm"
                                          style={{ backgroundColor: THEME.primary, borderColor: THEME.primary, fontWeight: '800', fontSize: '12px' }}
                                        >
                                          {isUpdating ? <Loader2 size={14} className="spin" /> : '✓ Confirm Handover / Collected'}
                                        </button>
                                      )}

                                      {b.status === 'Collected' && (
                                        <span
                                          style={{
                                            textAlign: 'center',
                                            fontSize: '11.5px',
                                            fontWeight: '700',
                                            color: THEME.primary,
                                            backgroundColor: THEME.lightMint,
                                            padding: '5px 10px',
                                            borderRadius: '6px',
                                            border: `1px solid ${THEME.softBorder}`,
                                          }}
                                        >
                                          ✓ Order Collected by Buyer
                                        </span>
                                      )}
                                    </>
                                  ) : (
                                    /* Home Delivery Order Lifecycle */
                                    <>
                                      {(b.status === 'New Order' || b.status === 'Booking Confirmed' || b.status === 'Confirmed') && (
                                        <div style={{ display: 'flex', gap: '6px' }}>
                                          <button
                                            disabled={isUpdating}
                                            onClick={() => handleUpdateStatus(b.primaryId, 'Processing')}
                                            className="btn btn-primary btn-sm"
                                            style={{ flex: 1, fontWeight: '700', fontSize: '11.5px', padding: '6px 10px', backgroundColor: THEME.primary, borderColor: THEME.primary }}
                                          >
                                            {isUpdating ? <Loader2 size={13} className="spin" /> : 'Accept Order'}
                                          </button>
                                          <button
                                            disabled={isUpdating}
                                            onClick={() => handleUpdateStatus(b.primaryId, 'Rejected')}
                                            className="btn btn-secondary btn-sm"
                                            style={{ color: THEME.error, borderColor: '#fca5a5', padding: '6px 10px', fontSize: '11.5px' }}
                                          >
                                            Reject
                                          </button>
                                        </div>
                                      )}

                                      {(b.status === 'Processing' || b.status === 'In Progress' || b.status === 'Accepted') && (
                                        <button
                                          disabled={isUpdating}
                                          onClick={() => handleUpdateStatus(b.primaryId, 'Dispatched')}
                                          className="btn btn-primary btn-sm"
                                          style={{ backgroundColor: THEME.secondary, borderColor: THEME.secondary, fontWeight: '700', fontSize: '12px' }}
                                        >
                                          {isUpdating ? <Loader2 size={14} className="spin" /> : '🚚 Mark Dispatched'}
                                        </button>
                                      )}

                                      {(b.status === 'Dispatched' || b.status === 'In Transit' || b.status === 'Dispatch Ready') && (
                                        <button
                                          disabled={isUpdating}
                                          onClick={() => handleUpdateStatus(b.primaryId, 'Delivered')}
                                          className="btn btn-primary btn-sm"
                                          style={{ backgroundColor: THEME.primary, borderColor: THEME.primary, fontWeight: '800', fontSize: '12px' }}
                                        >
                                          {isUpdating ? <Loader2 size={14} className="spin" /> : '✓ Confirm Delivered'}
                                        </button>
                                      )}

                                      {(b.status === 'Delivered' || b.status === 'Completed') && (
                                        <span
                                          style={{
                                            textAlign: 'center',
                                            fontSize: '11.5px',
                                            fontWeight: '700',
                                            color: THEME.primary,
                                            backgroundColor: THEME.lightMint,
                                            padding: '5px 10px',
                                            borderRadius: '6px',
                                            border: `1px solid ${THEME.softBorder}`,
                                          }}
                                        >
                                          ✓ Order Delivered to Farm
                                        </span>
                                      )}
                                    </>
                                  )}

                                  {/* Cancelled / Rejected State Banner */}
                                  {(b.status === 'Cancelled' || b.status === 'Rejected') && (
                                    <span
                                      style={{
                                        textAlign: 'center',
                                        fontSize: '11.5px',
                                        fontWeight: '700',
                                        color: THEME.error,
                                        backgroundColor: '#FEF2F2',
                                        padding: '5px 10px',
                                        borderRadius: '6px',
                                        border: '1px solid #FECACA',
                                      }}
                                    >
                                      {b.status === 'Cancelled' ? '✕ Order Cancelled' : '✕ Order Rejected'}
                                    </span>
                                  )}

                                  {/* Cash Payment Explicit Confirmation Button */}
                                  {b.isCashPayment && !b.isPaidInFull && b.status !== 'Cancelled' && b.status !== 'Rejected' && (
                                    <button
                                      disabled={isUpdating}
                                      onClick={() => handleUpdatePaymentStatus(b.primaryId, 'Paid (Cash)')}
                                      className="btn btn-secondary btn-sm"
                                      style={{
                                        fontSize: '11.5px',
                                        fontWeight: '700',
                                        color: '#B45309',
                                        borderColor: '#FDE68A',
                                        backgroundColor: '#FEF3C7',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '4px',
                                      }}
                                    >
                                      {isUpdating ? <Loader2 size={13} className="spin" /> : '💵 Confirm Cash Received'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ========================================================
                  3. TAB: INVENTORY (Unified Products & Stock Management)
                  ======================================================== */}
              {(activeTab === 'inventory' || activeTab === 'products') && (
                <div className="card" style={{ padding: '24px', backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                        Inventory & Stock Management / साठा व्यवस्थापन
                      </h3>
                      <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0 0' }}>
                        Total listed products: <strong>{products.length}</strong> • Total available stock:{' '}
                        <strong>{totalAvailableStock.toLocaleString('en-IN')} units</strong>
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                      {/* Search */}
                      <div style={{ position: 'relative' }}>
                        <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '10px' }} />
                        <input
                          type="text"
                          placeholder="Search product, brand..."
                          value={inventorySearch}
                          onChange={(e) => setInventorySearch(e.target.value)}
                          className="form-control"
                          style={{ width: '210px', padding: '7px 12px 7px 30px', fontSize: '13px' }}
                        />
                      </div>

                      {/* Category Filter */}
                      <select
                        value={inventoryCategoryFilter}
                        onChange={(e) => {
                          setInventoryCategoryFilter(e.target.value);
                          setInventorySubcategoryFilter('All');
                        }}
                        className="form-control"
                        style={{ width: '180px', padding: '7px 10px', fontSize: '13px' }}
                      >
                        <option value="All">All Categories</option>
                        <option value="Seeds">Seeds (बियाणे)</option>
                        <option value="Fertilizers">Fertilizers (खते)</option>
                        <option value="Crop Protection">Crop Protection (पीक संरक्षण)</option>
                      </select>

                      {/* Subcategory Filter (shown when Crop Protection is selected) */}
                      {inventoryCategoryFilter === 'Crop Protection' && (
                        <select
                          value={inventorySubcategoryFilter}
                          onChange={(e) => setInventorySubcategoryFilter(e.target.value)}
                          className="form-control"
                          style={{ width: '160px', padding: '7px 10px', fontSize: '13px' }}
                        >
                          <option value="All">All Subcategories</option>
                          <option value="Pesticides">Pesticides</option>
                          <option value="Fungicides">Fungicides</option>
                          <option value="Insecticides">Insecticides</option>
                        </select>
                      )}

                      {/* Add Product Button */}
                      <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="btn btn-primary btn-sm"
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700' }}
                      >
                        <Plus size={16} /> Add Product
                      </button>
                    </div>
                  </div>

                  {displayedProducts.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '56px 16px', backgroundColor: THEME.mainBg, borderRadius: '14px', border: `1px dashed ${THEME.softBorder}` }}>
                      <Package size={40} color={THEME.secondary} style={{ margin: '0 auto 8px' }} />
                      <div style={{ fontSize: '16px', fontWeight: '700', color: THEME.textPrimary }}>No products found</div>
                      <div style={{ fontSize: '13px', color: THEME.textSecondary, marginTop: '4px' }}>
                        {inventorySearch || inventoryCategoryFilter !== 'All'
                          ? 'No items match your active filters. Try clearing search or category filter.'
                          : 'Click "Add Product" above to list agricultural products in your inventory.'}
                      </div>
                    </div>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ borderBottom: `2px solid ${THEME.softBorder}`, color: THEME.primary, backgroundColor: THEME.lightMint }}>
                            <th style={{ padding: '12px' }}>Product & Variety</th>
                            <th style={{ padding: '12px' }}>Category</th>
                            <th style={{ padding: '12px' }}>Price (₹)</th>
                            <th style={{ padding: '12px' }}>Available Stock</th>
                            <th style={{ padding: '12px', textAlign: 'right' }}>Stock Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {displayedProducts.map((p) => {
                            const isLowStock = (Number(p.available_quantity) || 0) < 50;
                            return (
                              <tr key={p.id} style={{ borderBottom: `1px solid ${THEME.softBorder}` }}>
                                <td style={{ padding: '14px 12px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    {p.image_url ? (
                                      <img
                                        src={p.image_url}
                                        alt={p.name}
                                        onError={(e) => {
                                          e.target.onerror = null;
                                          e.target.style.display = 'none';
                                        }}
                                        style={{ width: '42px', height: '42px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0, border: `1px solid ${THEME.softBorder}` }}
                                      />
                                    ) : (
                                      <div
                                        style={{
                                          width: '42px',
                                          height: '42px',
                                          borderRadius: '8px',
                                          backgroundColor: THEME.lightMint,
                                          border: `1px solid ${THEME.softBorder}`,
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          flexShrink: 0,
                                          color: isSeedCategory(p) ? THEME.primary : isFertilizerCategory(p) ? THEME.secondary : isCropProtectionCategory(p) ? THEME.primary : THEME.accent,
                                        }}
                                        title={`Category: ${p.category || 'Agri Product'}${p.subcategory ? ` • ${p.subcategory}` : ''}`}
                                      >
                                        {isSeedCategory(p) ? (
                                          <Sprout size={20} />
                                        ) : isFertilizerCategory(p) ? (
                                          <Layers size={20} />
                                        ) : isCropProtectionCategory(p) ? (
                                          <ShieldCheck size={20} />
                                        ) : (
                                          <Package size={20} />
                                        )}
                                      </div>
                                    )}
                                    <div>
                                      <div style={{ fontWeight: '800', color: THEME.textPrimary, fontSize: '13.5px' }}>{p.name}</div>
                                      <div style={{ fontSize: '11px', color: THEME.textSecondary, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px', flexWrap: 'wrap' }}>
                                        <span>{p.variety || 'Standard grade'}</span>
                                        {p.root_health_grade && p.root_health_grade !== 'Grade A+ Genuine' && (
                                          <>
                                            <span>•</span>
                                            <span style={{ color: THEME.primary, fontWeight: '700' }}>
                                              {String(p.root_health_grade).replace(/^Pack:\s*/i, '')}
                                            </span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td style={{ padding: '14px 12px' }}>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', alignItems: 'flex-start' }}>
                                    <span
                                      style={{
                                        display: 'inline-block',
                                        fontSize: '11px',
                                        fontWeight: '700',
                                        padding: '2px 8px',
                                        borderRadius: '6px',
                                        backgroundColor: THEME.lightMint,
                                        color: THEME.primary,
                                        border: `1px solid ${THEME.softBorder}`,
                                      }}
                                    >
                                      {p.category}
                                    </span>
                                    {p.subcategory && (
                                      <span
                                        style={{
                                          display: 'inline-block',
                                          fontSize: '10px',
                                          fontWeight: '700',
                                          padding: '1px 6px',
                                          borderRadius: '4px',
                                          backgroundColor: '#ECFDF5',
                                          color: THEME.secondary,
                                          border: `1px solid ${THEME.softBorder}`,
                                        }}
                                      >
                                        {p.subcategory}
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td style={{ padding: '14px 12px', fontWeight: '800', color: THEME.secondary, fontSize: '14px' }}>
                                  ₹{Number(p.price_per_plant || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td style={{ padding: '14px 12px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontWeight: '800', fontSize: '14px', color: isLowStock ? THEME.error : THEME.textPrimary }}>
                                      {(p.available_quantity || 0).toLocaleString('en-IN')}
                                    </span>
                                    {isLowStock && (
                                      <span
                                        className="badge badge-red"
                                        style={{ fontSize: '10px', padding: '1px 6px' }}
                                        title="Low stock alert"
                                      >
                                        Low
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                    {/* + Increase Stock */}
                                    <button
                                      onClick={() => handleQuickAddStock(p)}
                                      className="btn btn-secondary"
                                      style={{ padding: '3px 8px', fontSize: '12px', borderRadius: '6px', color: THEME.primary, borderColor: THEME.softBorder, backgroundColor: THEME.lightMint }}
                                      title="Increase Stock (+)"
                                    >
                                      + Stock
                                    </button>

                                    {/* - Reduce Stock */}
                                    <button
                                      onClick={() => handleQuickReduceStock(p)}
                                      className="btn btn-secondary"
                                      style={{ padding: '3px 8px', fontSize: '12px', borderRadius: '6px', color: '#d97706', borderColor: '#fde68a' }}
                                      title="Reduce Stock (-)"
                                    >
                                      - Stock
                                    </button>

                                    {/* Adjust Total */}
                                    <button
                                      onClick={() => handleQuickAdjustStock(p)}
                                      className="btn btn-secondary"
                                      style={{ padding: '3px 8px', fontSize: '12px', borderRadius: '6px' }}
                                      title="Adjust Total Stock"
                                    >
                                      Adjust
                                    </button>

                                    {/* Edit Product */}
                                    <button
                                      onClick={() => handleOpenEditProduct(p)}
                                      className="btn btn-secondary"
                                      style={{ padding: '3px 8px', fontSize: '12px', borderRadius: '6px', color: THEME.primary, borderColor: THEME.softBorder, backgroundColor: THEME.lightMint, display: 'flex', alignItems: 'center', gap: '3px' }}
                                      title="Edit Product Details"
                                    >
                                      <Edit3 size={12} /> Edit
                                    </button>

                                    {/* Delete Product */}
                                    <button
                                      onClick={() => {
                                        setProductToDelete(p);
                                        setDeleteError('');
                                      }}
                                      style={{
                                        color: '#ef4444',
                                        padding: '6px',
                                        cursor: 'pointer',
                                        background: 'transparent',
                                        border: 'none',
                                      }}
                                      title="Delete Listing"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* ========================================================
                  4. TAB: SETTINGS (Dealership Preferences & Logout)
                  ======================================================== */}
              {activeTab === 'settings' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {/* Order Fulfilment & Delivery Management Configuration Card */}
                  <div className="card" style={{ padding: '24px 28px', backgroundColor: '#ffffff', borderRadius: '16px', border: `1px solid ${THEME.softBorder}`, boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '10px',
                              backgroundColor: THEME.lightMint,
                              color: THEME.primary,
                              border: `1px solid ${THEME.softBorder}`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Truck size={22} />
                          </div>
                          <div>
                            <h3 style={{ fontSize: '18px', fontWeight: '800', color: THEME.textPrimary, margin: 0 }}>
                              Order Fulfilment & Delivery Preferences / ऑर्डर पूर्तता व वितरण व्यवस्थापन
                            </h3>
                            <p style={{ fontSize: '13px', color: THEME.textSecondary, margin: '3px 0 0 0' }}>
                              Configure whether farmers collect orders at your shop, receive farm delivery, or both, with independent payment settings.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {fulfilmentSuccessMsg && (
                      <div
                        style={{
                          marginBottom: '20px',
                          padding: '12px 16px',
                          borderRadius: '10px',
                          backgroundColor: THEME.lightMint,
                          border: `1px solid ${THEME.softBorder}`,
                          color: THEME.primary,
                          fontSize: '13px',
                          fontWeight: '700',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                        }}
                      >
                        <CheckCircle2 size={18} color={THEME.secondary} />
                        <span>{fulfilmentSuccessMsg}</span>
                      </div>
                    )}

                    <form onSubmit={handleSaveFulfilment} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                      {/* 1. Fulfilment Options Selection (Exactly 3 Options) */}
                      <div>
                        <label style={{ fontSize: '13.5px', fontWeight: '800', color: THEME.textPrimary, display: 'block', marginBottom: '8px' }}>
                          1. Fulfilment Mode / पूर्तता पद्धत निवडा *
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                          {/* Option 1: Store Pickup Only */}
                          <label
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                              padding: '16px',
                              borderRadius: '12px',
                              border: `2px solid ${fulfilmentForm.fulfilment_option === 'store_pickup' ? THEME.primary : '#E2E8F0'}`,
                              backgroundColor: fulfilmentForm.fulfilment_option === 'store_pickup' ? THEME.lightMint : '#FFFFFF',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <input
                                type="radio"
                                name="fulfilment_option"
                                value="store_pickup"
                                checked={fulfilmentForm.fulfilment_option === 'store_pickup'}
                                onChange={(e) => setFulfilmentForm({ ...fulfilmentForm, fulfilment_option: e.target.value })}
                                style={{ accentColor: THEME.primary, width: '16px', height: '16px' }}
                              />
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '800', color: THEME.primary, fontSize: '14px' }}>
                                <Store size={16} />
                                <span>Store Pickup Only</span>
                              </div>
                            </div>
                            <div style={{ fontSize: '12px', color: THEME.textSecondary, paddingLeft: '26px' }}>
                              फक्त दुकानातून स्वतः घेऊन जाणे. Customers book online and collect orders at your shop. No home delivery offered.
                            </div>
                          </label>

                          {/* Option 2: Home Delivery Only */}
                          <label
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                              padding: '16px',
                              borderRadius: '12px',
                              border: `2px solid ${fulfilmentForm.fulfilment_option === 'home_delivery' ? THEME.primary : '#E2E8F0'}`,
                              backgroundColor: fulfilmentForm.fulfilment_option === 'home_delivery' ? THEME.lightMint : '#FFFFFF',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <input
                                type="radio"
                                name="fulfilment_option"
                                value="home_delivery"
                                checked={fulfilmentForm.fulfilment_option === 'home_delivery'}
                                onChange={(e) => setFulfilmentForm({ ...fulfilmentForm, fulfilment_option: e.target.value })}
                                style={{ accentColor: THEME.primary, width: '16px', height: '16px' }}
                              />
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '800', color: THEME.primary, fontSize: '14px' }}>
                                <Truck size={16} />
                                <span>Home Delivery Only</span>
                              </div>
                            </div>
                            <div style={{ fontSize: '12px', color: THEME.textSecondary, paddingLeft: '26px' }}>
                              फक्त थेट शेतावर डिलिव्हरी. You deliver orders directly to the customer's farm. In-store pickup is unavailable.
                            </div>
                          </label>

                          {/* Option 3: Both Available */}
                          <label
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                              padding: '16px',
                              borderRadius: '12px',
                              border: `2px solid ${fulfilmentForm.fulfilment_option === 'both' ? THEME.primary : '#E2E8F0'}`,
                              backgroundColor: fulfilmentForm.fulfilment_option === 'both' ? THEME.lightMint : '#FFFFFF',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <input
                                type="radio"
                                name="fulfilment_option"
                                value="both"
                                checked={fulfilmentForm.fulfilment_option === 'both'}
                                onChange={(e) => setFulfilmentForm({ ...fulfilmentForm, fulfilment_option: e.target.value })}
                                style={{ accentColor: THEME.primary, width: '16px', height: '16px' }}
                              />
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '800', color: THEME.primary, fontSize: '14px' }}>
                                <CheckCircle size={16} />
                                <span>Both Available (दोन्ही उपलब्ध)</span>
                              </div>
                            </div>
                            <div style={{ fontSize: '12px', color: THEME.textSecondary, paddingLeft: '26px' }}>
                              दोन्ही पर्याय उपलब्ध. Customers can choose either Store Pickup or Home Delivery during checkout.
                            </div>
                          </label>
                        </div>
                      </div>

                      {/* 2. Store Pickup Configuration Fields */}
                      {(fulfilmentForm.fulfilment_option === 'store_pickup' || fulfilmentForm.fulfilment_option === 'both') && (
                        <div
                          style={{
                            padding: '18px 20px',
                            borderRadius: '12px',
                            backgroundColor: '#F8FAF9',
                            border: `1px solid ${THEME.softBorder}`,
                          }}
                        >
                          <div style={{ fontSize: '14px', fontWeight: '800', color: THEME.primary, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}>
                            <Store size={16} />
                            <span>Store Pickup Details / दुकान पिकअप तपशील</span>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                            <div>
                              <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>
                                Shop Pickup Address / दुकानाचा पत्ता *
                              </label>
                              <input
                                type="text"
                                required
                                value={fulfilmentForm.pickup_address}
                                onChange={(e) => setFulfilmentForm({ ...fulfilmentForm, pickup_address: e.target.value })}
                                placeholder="e.g. Shop No. 12, APMC Market Yard, Dindori Road, Nashik"
                                className="form-control"
                                style={{ marginTop: '4px' }}
                              />
                            </div>

                            <div>
                              <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>
                                Shop Opening & Pickup Hours / दुकानाची वेळ *
                              </label>
                              <input
                                type="text"
                                required
                                value={fulfilmentForm.pickup_hours}
                                onChange={(e) => setFulfilmentForm({ ...fulfilmentForm, pickup_hours: e.target.value })}
                                placeholder="e.g. 9:00 AM - 7:30 PM (Mon - Sat)"
                                className="form-control"
                                style={{ marginTop: '4px' }}
                              />
                            </div>
                          </div>

                          <div style={{ marginTop: '12px' }}>
                            <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>
                              Pickup Instructions for Farmers / ग्राहकांसाठी सूचना
                            </label>
                            <textarea
                              rows={2}
                              value={fulfilmentForm.pickup_instructions}
                              onChange={(e) => setFulfilmentForm({ ...fulfilmentForm, pickup_instructions: e.target.value })}
                              placeholder="e.g. Please bring your Order ID or booking SMS to the front billing counter. Loading support is available."
                              className="form-control"
                              style={{ marginTop: '4px' }}
                            />
                          </div>
                        </div>
                      )}

                      {/* 3. Home Delivery Configuration Fields */}
                      {(fulfilmentForm.fulfilment_option === 'home_delivery' || fulfilmentForm.fulfilment_option === 'both') && (
                        <div
                          style={{
                            padding: '18px 20px',
                            borderRadius: '12px',
                            backgroundColor: '#F8FAF9',
                            border: `1px solid ${THEME.softBorder}`,
                          }}
                        >
                          <div style={{ fontSize: '14px', fontWeight: '800', color: THEME.secondary, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}>
                            <Truck size={16} />
                            <span>Home Delivery Details / शेतावर डिलिव्हरी तपशील</span>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                            <div>
                              <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>
                                Delivery Radius (km) / वितरण परिसर (कि.मी.)
                              </label>
                              <input
                                type="number"
                                step="1"
                                min="1"
                                max="200"
                                value={fulfilmentForm.delivery_radius_km}
                                onChange={(e) => setFulfilmentForm({ ...fulfilmentForm, delivery_radius_km: e.target.value })}
                                placeholder="e.g. 25"
                                className="form-control manual-num-input"
                                style={{ marginTop: '4px' }}
                              />
                              <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '2px' }}>
                                Optional: Radius served around your shop
                              </div>
                            </div>

                            <div>
                              <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>
                                Standard Delivery Charges (₹) / वितरण शुल्क (₹) *
                              </label>
                              <input
                                type="number"
                                step="any"
                                min="0"
                                required
                                value={fulfilmentForm.delivery_charges}
                                onChange={(e) => setFulfilmentForm({ ...fulfilmentForm, delivery_charges: e.target.value })}
                                placeholder="e.g. 50.00 (or 0 for Free Delivery)"
                                className="form-control manual-num-input"
                                style={{ marginTop: '4px' }}
                              />
                              <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '2px' }}>
                                Added to order total during checkout
                              </div>
                            </div>

                            <div>
                              <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>
                                Minimum Order Amount for Delivery (₹)
                              </label>
                              <input
                                type="number"
                                step="any"
                                min="0"
                                value={fulfilmentForm.min_delivery_order_amount}
                                onChange={(e) => setFulfilmentForm({ ...fulfilmentForm, min_delivery_order_amount: e.target.value })}
                                placeholder="e.g. 500 (or 0 for no minimum)"
                                className="form-control manual-num-input"
                                style={{ marginTop: '4px' }}
                              />
                              <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '2px' }}>
                                Optional minimum cart subtotal required
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 4. Payment Methods Configuration (Configured Independently) */}
                      <div
                        style={{
                          padding: '18px 20px',
                          borderRadius: '12px',
                          backgroundColor: THEME.lightMint,
                          border: `1px solid ${THEME.softBorder}`,
                        }}
                      >
                        <div style={{ fontSize: '14px', fontWeight: '800', color: THEME.primary, marginBottom: '6px' }}>
                          4. Accepted Payment Methods / स्वीकारल्या जाणाऱ्या देयक पद्धती (Independent Configuration)
                        </div>
                        <p style={{ fontSize: '12.5px', color: THEME.textSecondary, margin: '0 0 14px 0' }}>
                          Select which payment methods you accept. Fulfilment and payment methods operate independently.
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                          {/* Payment Option 1: Online Payment */}
                          <label
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '12px',
                              padding: '14px',
                              borderRadius: '10px',
                              backgroundColor: '#FFFFFF',
                              border: `1px solid ${fulfilmentForm.enable_online_payment ? THEME.secondary : '#CBD5E1'}`,
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={fulfilmentForm.enable_online_payment}
                              onChange={(e) => setFulfilmentForm({ ...fulfilmentForm, enable_online_payment: e.target.checked })}
                              style={{ accentColor: THEME.primary, width: '18px', height: '18px', marginTop: '2px' }}
                            />
                            <div>
                              <div style={{ fontSize: '13.5px', fontWeight: '800', color: THEME.primary }}>
                                Enable Online Payment (Kisan Escrow Protected)
                              </div>
                              <div style={{ fontSize: '11.5px', color: THEME.textSecondary, marginTop: '2px' }}>
                                UPI, Card & Net Banking. Advance is locked in Kisan Escrow and disbursed safely to your bank account upon delivery sign-off.
                              </div>
                            </div>
                          </label>

                          {/* Payment Option 2: Cash Payment */}
                          <label
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '12px',
                              padding: '14px',
                              borderRadius: '10px',
                              backgroundColor: '#FFFFFF',
                              border: `1px solid ${fulfilmentForm.enable_cash_payment ? THEME.secondary : '#CBD5E1'}`,
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={fulfilmentForm.enable_cash_payment}
                              onChange={(e) => setFulfilmentForm({ ...fulfilmentForm, enable_cash_payment: e.target.checked })}
                              style={{ accentColor: THEME.primary, width: '18px', height: '18px', marginTop: '2px' }}
                            />
                            <div>
                              <div style={{ fontSize: '13.5px', fontWeight: '800', color: THEME.primary }}>
                                Enable Cash Payment (रोख देयक)
                              </div>
                              <div style={{ fontSize: '11.5px', color: THEME.textSecondary, marginTop: '2px' }}>
                                Direct settlement: For Store Pickup, collected at shop counter. For Home Delivery, collected on delivery (Cash on Delivery).
                              </div>
                            </div>
                          </label>
                        </div>

                        {/* Supported Matrix Card */}
                        <div
                          style={{
                            marginTop: '14px',
                            padding: '10px 14px',
                            borderRadius: '8px',
                            backgroundColor: '#FFFFFF',
                            border: `1px solid ${THEME.softBorder}`,
                            fontSize: '11.5px',
                            color: THEME.textSecondary,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <span style={{ fontWeight: '800', color: THEME.primary }}>Active Combinations:</span>
                          <span>🏪 Store Pickup + 💳 Online Escrow</span>
                          <span>•</span>
                          <span>🏪 Store Pickup + 💵 Cash at Shop</span>
                          <span>•</span>
                          <span>🚚 Home Delivery + 💳 Online Escrow</span>
                          <span>•</span>
                          <span>🚚 Home Delivery + 💵 Cash on Delivery (COD)</span>
                        </div>
                      </div>

                      {/* Save Button */}
                      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '8px' }}>
                        <button
                          type="submit"
                          disabled={savingFulfilment}
                          className="btn btn-primary"
                          style={{
                            backgroundColor: THEME.primary,
                            borderColor: THEME.primary,
                            padding: '10px 24px',
                            fontSize: '13.5px',
                            fontWeight: '800',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            boxShadow: '0 2px 6px rgba(6, 78, 59, 0.15)',
                          }}
                        >
                          {savingFulfilment ? (
                            <>
                              <Loader2 size={16} className="spin" />
                              <span>Saving Preferences...</span>
                            </>
                          ) : (
                            <>
                              <Save size={16} />
                              <span>Save Fulfilment & Payment Preferences / पूर्तता पर्याय जतन करा</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="card" style={{ padding: '24px', backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                      Seller Portal & Dealership Settings
                    </h3>
                    <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 20px 0' }}>
                      Configure notification preferences, shop details, and security controls
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                      {/* Dealership Details */}
                      <div style={{ padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a', marginBottom: '10px' }}>
                          Verified Dealership Information
                        </div>
                        <div style={{ fontSize: '13px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <div>Shop: <strong>{user?.business_name || 'Krushi Seva Kendra'}</strong></div>
                          <div>License: <strong>{user?.license_no || 'MH-NSK-SEED-2026'}</strong></div>
                          <div>Registered Dealer: <strong>{user?.name || 'Retailer Owner'}</strong></div>
                          <div>Registered Mobile: <strong>{user?.phone || '9800000000'}</strong></div>
                          <div>Registered Email: <strong>{user?.email || 'dealer@krushilink.com'}</strong></div>
                        </div>
                        <button
                          onClick={() => setIsEditProfileModalOpen(true)}
                          className="btn btn-secondary btn-sm"
                          style={{
                            marginTop: '12px',
                            fontSize: '12px',
                            color: THEME.primary,
                            borderColor: THEME.softBorder,
                            backgroundColor: THEME.lightMint,
                            fontWeight: '700',
                          }}
                        >
                          <Edit3 size={13} style={{ marginRight: '4px' }} /> Update Details
                        </button>
                      </div>

                      {/* Multilingual Preference */}
                      <div style={{ padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a', marginBottom: '10px' }}>
                          Language Preference / भाषा निवड
                        </div>
                        <p style={{ fontSize: '12.5px', color: '#64748b', marginBottom: '12px' }}>
                          Select your preferred display language for orders and notifications:
                        </p>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => setLanguage && setLanguage('mr')}
                            className={`btn btn-sm ${language === 'mr' ? 'btn-primary' : 'btn-secondary'}`}
                          >
                            मराठी (Marathi)
                          </button>
                          <button
                            onClick={() => setLanguage && setLanguage('en')}
                            className={`btn btn-sm ${language === 'en' ? 'btn-primary' : 'btn-secondary'}`}
                          >
                            English
                          </button>
                          <button
                            onClick={() => setLanguage && setLanguage('hi')}
                            className={`btn btn-sm ${language === 'hi' ? 'btn-primary' : 'btn-secondary'}`}
                          >
                            हिंदी (Hindi)
                          </button>
                        </div>
                      </div>

                      {/* Helpline & Support Desk */}
                      <div style={{ padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a', marginBottom: '10px' }}>
                          MahaAgri Dealer Support Desk
                        </div>
                        <p style={{ fontSize: '12.5px', color: '#64748b', marginBottom: '8px' }}>
                          Dedicated dealer helpline for escrow disbursement and catalog assistance:
                        </p>
                        <div style={{ fontSize: '13px', fontWeight: '700', color: THEME.primary }}>
                          Toll-Free: 1800-123-AGRI (24x7)
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          Email: support@krushilink.maharashtra.gov.in
                        </div>
                      </div>
                    </div>

                    {/* Logout Section */}
                    <div style={{ marginTop: '24px', paddingTop: '18px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        onClick={onLogout}
                        className="btn btn-secondary btn-sm"
                        style={{ color: '#dc2626', borderColor: '#fca5a5', backgroundColor: '#fef2f2', fontWeight: '700' }}
                      >
                        Logout from Seller Portal / बाहेर पडा
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ========================================================
          EDIT BUSINESS PROFILE MODAL
          ======================================================== */}
      {isEditProfileModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
            backdropFilter: 'blur(3px)',
          }}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '560px',
              padding: '24px',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                  Edit Business Profile / दुकान प्रोफाईल बदला
                </h3>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0' }}>
                  Update your dealership and contact information displayed to farmers
                </p>
              </div>
              <button
                onClick={() => setIsEditProfileModalOpen(false)}
                style={{ padding: '6px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>
                  Shop / Business Name *
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.business_name}
                  onChange={(e) => setProfileForm({ ...profileForm, business_name: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>
                    Proprietor Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>
                    Contact Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>
                    Dealer License Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.license_no}
                    onChange={(e) => setProfileForm({ ...profileForm, license_no: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>
                    District Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.district}
                    onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>
                  Taluka / Village / Market Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Niphad APMC Market"
                  value={profileForm.village_taluka}
                  onChange={(e) => setProfileForm({ ...profileForm, village_taluka: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setIsEditProfileModalOpen(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn btn-primary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  {savingProfile ? <Loader2 size={15} className="spin" /> : <Save size={15} />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          STOCK ADJUSTMENT MODAL (With Strict Negative Stock Prevention)
          ======================================================== */}
      {isStockModalOpen && stockModalData.product && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
            backdropFilter: 'blur(3px)',
          }}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '480px',
              padding: '24px',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                  Adjust Stock / साठा बदला
                </h3>
                <div style={{ fontSize: '13px', fontWeight: '700', color: THEME.primary, marginTop: '2px' }}>
                  {stockModalData.product.name}
                </div>
              </div>
              <button
                onClick={() => setIsStockModalOpen(false)}
                style={{ padding: '6px', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '12px 14px', borderRadius: '8px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
              <div style={{ fontSize: '12px', color: '#64748b' }}>Current Available Stock:</div>
              <div style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a' }}>
                {(Number(stockModalData.product.available_quantity) || 0).toLocaleString('en-IN')} units
              </div>
            </div>

            <form onSubmit={handleExecuteStockAdjustment} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>Adjustment Mode</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: '4px' }}>
                  <button
                    type="button"
                    onClick={() => setStockModalData({ ...stockModalData, type: 'add' })}
                    className={`btn btn-sm ${stockModalData.type === 'add' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ fontSize: '12px', fontWeight: '700' }}
                  >
                    + Increase
                  </button>
                  <button
                    type="button"
                    onClick={() => setStockModalData({ ...stockModalData, type: 'reduce' })}
                    className={`btn btn-sm ${stockModalData.type === 'reduce' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ fontSize: '12px', fontWeight: '700' }}
                  >
                    - Reduce
                  </button>
                  <button
                    type="button"
                    onClick={() => setStockModalData({ ...stockModalData, type: 'set' })}
                    className={`btn btn-sm ${stockModalData.type === 'set' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ fontSize: '12px', fontWeight: '700' }}
                  >
                    Set Total
                  </button>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>
                  {stockModalData.type === 'add'
                    ? 'Quantity to Add (+)'
                    : stockModalData.type === 'reduce'
                    ? 'Quantity to Reduce (-)'
                    : 'New Total Quantity'}
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={stockModalData.quantity}
                  onChange={(e) =>
                    setStockModalData({
                      ...stockModalData,
                      quantity: Math.max(0, parseInt(e.target.value, 10) || 0),
                    })
                  }
                  className="form-control"
                  style={{ marginTop: '4px' }}
                />

                {/* Real-time Negative Stock Prevention Warning */}
                {stockModalData.type === 'reduce' &&
                  Number(stockModalData.quantity) > Number(stockModalData.product.available_quantity) && (
                    <div
                      style={{
                        marginTop: '8px',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        backgroundColor: '#fef2f2',
                        border: '1px solid #fecaca',
                        color: '#dc2626',
                        fontSize: '12px',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <AlertTriangle size={14} />
                      <span>
                        Cannot reduce below 0! Maximum reduction allowed is{' '}
                        {stockModalData.product.available_quantity} units.
                      </span>
                    </div>
                  )}
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setIsStockModalOpen(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    updatingStock ||
                    (stockModalData.type === 'reduce' &&
                      Number(stockModalData.quantity) > Number(stockModalData.product.available_quantity))
                  }
                  className="btn btn-primary btn-sm"
                >
                  {updatingStock ? <Loader2 size={15} className="spin" /> : 'Confirm Stock Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          ADD NEW PRODUCT MODAL (With Optional Image & No Spinner Arrows)
          ======================================================== */}
      {isAddModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
            backdropFilter: 'blur(3px)',
          }}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '640px',
              maxHeight: '92vh',
              overflowY: 'auto',
              padding: '24px 28px',
              backgroundColor: THEME.cardBg,
              borderRadius: '16px',
              border: `1px solid ${THEME.softBorder}`,
              boxShadow: '0 20px 25px -5px rgba(6, 78, 59, 0.15)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: THEME.textPrimary, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '28px', height: '28px', borderRadius: '7px', backgroundColor: THEME.lightMint, color: THEME.primary, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Plus size={16} />
                  </span>
                  <span>Add New Product / नवीन उत्पादन नोंदणी</span>
                </h3>
                <p style={{ fontSize: '12.5px', color: THEME.textSecondary, margin: '4px 0 0 36px' }}>
                  List agricultural products in your inventory with stock and pricing details
                </p>
              </div>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setAddFormError('');
                }}
                style={{
                  padding: '6px 10px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: THEME.textSecondary,
                  fontSize: '18px',
                  fontWeight: '700',
                  borderRadius: '6px',
                }}
                title="Close"
              >
                ✕
              </button>
            </div>

            {/* Validation Error Notice */}
            {addFormError && (
              <div
                style={{
                  marginBottom: '16px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: THEME.error,
                  fontSize: '12.5px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{addFormError}</span>
              </div>
            )}

            <form onSubmit={handleCreateProduct} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Field 1: Product Name */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>Product Name / उत्पादनाचे नाव</span>
                  <span style={{ color: THEME.error }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mahadhan DAP 18:46:00, Syngenta Saaho 1057, Bayer Confidor"
                  value={newProduct.name}
                  onChange={(e) => {
                    setNewProduct({ ...newProduct, name: e.target.value });
                    if (addFormError) setAddFormError('');
                  }}
                  className="form-control"
                  style={{ marginTop: '5px' }}
                />
              </div>

              {/* Field 2 & 3: Category & Brand / Company */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>Category / प्रकार</span>
                    <span style={{ color: THEME.error }}>*</span>
                  </label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => {
                      const newCat = e.target.value;
                      setNewProduct({
                        ...newProduct,
                        category: newCat,
                        subcategory: newCat === 'Crop Protection' ? newProduct.subcategory : '',
                      });
                      if (addFormError) setAddFormError('');
                    }}
                    className="form-control"
                    style={{ marginTop: '5px' }}
                  >
                    <option value="Seeds">Seeds / बियाणे</option>
                    <option value="Fertilizers">Fertilizers / खते</option>
                    <option value="Crop Protection">Crop Protection / पीक संरक्षण</option>
                  </select>
                </div>

                {newProduct.category === 'Crop Protection' && (
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span>Subcategory / उपप्रकार</span>
                      <span style={{ color: THEME.error }}>*</span>
                    </label>
                    <select
                      value={newProduct.subcategory || ''}
                      onChange={(e) => {
                        setNewProduct({ ...newProduct, subcategory: e.target.value });
                        if (addFormError) setAddFormError('');
                      }}
                      className="form-control"
                      style={{ marginTop: '5px' }}
                      required
                    >
                      <option value="">Select Subcategory / निवडा</option>
                      <option value="Pesticides">Pesticides (कीटकनाशके)</option>
                      <option value="Fungicides">Fungicides (बुरशीनाशके)</option>
                      <option value="Insecticides">Insecticides (जंतूनाशके)</option>
                    </select>
                  </div>
                )}

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>
                    Brand / Company / कंपनी नाव <span style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '500' }}>(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mahadhan, Bayer, Syngenta, Godrej, UPL"
                    value={newProduct.variety}
                    onChange={(e) => setNewProduct({ ...newProduct, variety: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '5px' }}
                  />
                </div>
              </div>

              {/* Field 4 & 5: Price & Available Quantity (Number Inputs Without Spinners) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>Price / विक्री किंमत (₹)</span>
                    <span style={{ color: THEME.error }}>*</span>
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0.01"
                    required
                    placeholder="0.00 (e.g. 125.50)"
                    value={newProduct.price_per_plant}
                    onChange={(e) => {
                      setNewProduct({ ...newProduct, price_per_plant: e.target.value });
                      if (addFormError) setAddFormError('');
                    }}
                    className="form-control manual-num-input"
                    style={{ marginTop: '5px' }}
                  />
                  <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '3px' }}>
                    Accepts decimal values (e.g. ₹125.50 or ₹450)
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>Available Quantity / उपलब्ध साठा</span>
                    <span style={{ color: THEME.error }}>*</span>
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    placeholder="e.g. 100"
                    value={newProduct.available_quantity}
                    onChange={(e) => {
                      setNewProduct({ ...newProduct, available_quantity: e.target.value });
                      if (addFormError) setAddFormError('');
                    }}
                    className="form-control manual-num-input"
                    style={{ marginTop: '5px' }}
                  />
                  <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '3px' }}>
                    Whole numbers only (e.g. 10, 25, 100)
                  </div>
                </div>
              </div>

              {/* Field 6: Pack Size */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>
                  Pack Size / पॅकिंग आकार <span style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '500' }}>(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. 500 gm, 1 kg, 50 kg bag, 1 Litre bottle, 1 Piece"
                  value={newProduct.pack_size}
                  onChange={(e) => setNewProduct({ ...newProduct, pack_size: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '5px' }}
                />
                <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '3px' }}>
                  Packing weight, pouch size, or bottle volume displayed to buyers
                </div>
              </div>

              {/* Field 7: Description (Optional) */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>
                  Description / तपशील <span style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '500' }}>(Optional)</span>
                </label>
                <textarea
                  rows="2"
                  placeholder="Key features, dosage instructions, recommended crops, batch or warranty details..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '5px' }}
                />
              </div>

              {/* Field 8: Product Image (Completely Optional) */}
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: '12px',
                  backgroundColor: THEME.mainBg,
                  border: `1px solid ${THEME.softBorder}`,
                }}
              >
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ImageIcon size={15} color={THEME.secondary} />
                    <span>Product Image / उत्पादन छायाचित्र</span>
                  </span>
                  <span style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '500' }}>(Optional / ऐच्छिक)</span>
                </label>

                {imagePreview || newProduct.image_url ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '10px' }}>
                    <img
                      src={imagePreview || newProduct.image_url}
                      alt="Product preview"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                      }}
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '8px',
                        objectFit: 'cover',
                        border: `1px solid ${THEME.softBorder}`,
                      }}
                    />
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: '700', color: THEME.primary }}>Image attached</div>
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        style={{
                          marginTop: '4px',
                          fontSize: '11.5px',
                          color: THEME.error,
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 0,
                          fontWeight: '600',
                          textDecoration: 'underline',
                        }}
                      >
                        Remove Image
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <label
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '7px 14px',
                          borderRadius: '8px',
                          backgroundColor: '#FFFFFF',
                          border: `1px solid ${THEME.softBorder}`,
                          color: THEME.primary,
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        <Upload size={14} />
                        <span>Browse Image File</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileChange}
                          style={{ display: 'none' }}
                        />
                      </label>
                      <span style={{ fontSize: '11.5px', color: THEME.textSecondary }}>or paste image URL below:</span>
                    </div>

                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={newProduct.image_url}
                      onChange={(e) => {
                        setNewProduct({ ...newProduct, image_url: e.target.value });
                        setImagePreview(e.target.value);
                      }}
                      className="form-control"
                      style={{ fontSize: '12px', padding: '8px 12px' }}
                    />
                  </div>
                )}

                <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '8px', lineHeight: 1.4 }}>
                  💡 <strong>Image is optional:</strong> You can add this product without uploading an image. A clean category icon will be shown automatically in your inventory and store catalog.
                </div>
              </div>

              {/* Form Action Buttons */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '6px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setAddFormError('');
                  }}
                  className="btn btn-secondary btn-sm"
                  style={{ fontWeight: '600', padding: '8px 16px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingProduct}
                  className="btn btn-primary btn-sm"
                  style={{
                    backgroundColor: THEME.primary,
                    borderColor: THEME.primary,
                    padding: '8px 20px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  {submittingProduct ? (
                    <>
                      <Loader2 size={16} className="spin" />
                      <span>Adding to Catalog...</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      <span>Add to Catalog / उत्पादन नोंदवा</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          EDIT PRODUCT MODAL (With Pack Size & No Spinner Arrows)
          ======================================================== */}
      {isEditProductModalOpen && editingProduct && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
            backdropFilter: 'blur(3px)',
          }}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '640px',
              maxHeight: '92vh',
              overflowY: 'auto',
              padding: '24px 28px',
              backgroundColor: THEME.cardBg,
              borderRadius: '16px',
              border: `1px solid ${THEME.softBorder}`,
              boxShadow: '0 20px 25px -5px rgba(6, 78, 59, 0.15)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: THEME.textPrimary, margin: 0 }}>
                Edit Product / उत्पादन माहिती संपादन
              </h3>
              <button
                onClick={() => {
                  setIsEditProductModalOpen(false);
                  setEditFormError('');
                }}
                style={{ padding: '6px', background: 'transparent', border: 'none', cursor: 'pointer', color: THEME.textSecondary }}
              >
                ✕
              </button>
            </div>

            {editFormError && (
              <div
                style={{
                  marginBottom: '14px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: THEME.error,
                  fontSize: '12.5px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <AlertCircle size={16} />
                <span>{editFormError}</span>
              </div>
            )}

            <form onSubmit={handleSaveEditProduct} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Product Name *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Brand / Variety</label>
                  <input
                    type="text"
                    value={editingProduct.variety}
                    onChange={(e) => setEditingProduct({ ...editingProduct, variety: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Category</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => {
                      const newCat = e.target.value;
                      setEditingProduct({
                        ...editingProduct,
                        category: newCat,
                        subcategory: newCat === 'Crop Protection' ? editingProduct.subcategory : '',
                      });
                      if (editFormError) setEditFormError('');
                    }}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  >
                    <option value="Seeds">Seeds / बियाणे</option>
                    <option value="Fertilizers">Fertilizers / खते</option>
                    <option value="Crop Protection">Crop Protection / पीक संरक्षण</option>
                  </select>
                </div>

                {editingProduct.category === 'Crop Protection' && (
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span>Subcategory / उपप्रकार</span>
                      <span style={{ color: THEME.error }}>*</span>
                    </label>
                    <select
                      value={editingProduct.subcategory || ''}
                      onChange={(e) => {
                        setEditingProduct({ ...editingProduct, subcategory: e.target.value });
                        if (editFormError) setEditFormError('');
                      }}
                      className="form-control"
                      style={{ marginTop: '4px' }}
                      required
                    >
                      <option value="">Select Subcategory / निवडा</option>
                      <option value="Pesticides">Pesticides (कीटकनाशके)</option>
                      <option value="Fungicides">Fungicides (बुरशीनाशके)</option>
                      <option value="Insecticides">Insecticides (जंतूनाशके)</option>
                    </select>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Price (₹) *</label>
                  <input
                    type="number"
                    step="any"
                    min="0.01"
                    required
                    value={editingProduct.price_per_plant}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, price_per_plant: e.target.value })
                    }
                    className="form-control manual-num-input"
                    style={{ marginTop: '4px' }}
                  />
                  <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '2px' }}>Accepts decimals (e.g. ₹125.50)</div>
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Available Stock Units *</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={editingProduct.available_quantity}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        available_quantity: e.target.value,
                      })
                    }
                    className="form-control manual-num-input"
                    style={{ marginTop: '4px' }}
                  />
                  <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '2px' }}>Whole numbers only (e.g. 10, 50, 100)</div>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Pack Size</label>
                <input
                  type="text"
                  placeholder="e.g. 500 gm, 1 kg, 50 kg bag, 1 Litre"
                  value={editingProduct.pack_size || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, pack_size: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Description</label>
                <textarea
                  rows="2"
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary, display: 'block' }}>
                  Product Image (Optional) / उत्पादनाची प्रतिमा
                </label>

                {editImagePreview ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '10px' }}>
                    <img
                      src={editImagePreview}
                      alt="Product preview"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                      }}
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '8px',
                        objectFit: 'cover',
                        border: `1px solid ${THEME.softBorder}`,
                      }}
                    />
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: '700', color: THEME.primary }}>Current Image</div>
                      <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                        <label
                          style={{
                            fontSize: '11.5px',
                            color: THEME.secondary,
                            cursor: 'pointer',
                            fontWeight: '600',
                            textDecoration: 'underline',
                          }}
                        >
                          Replace Image
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleEditImageFileChange}
                            style={{ display: 'none' }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={handleEditRemoveImage}
                          style={{
                            fontSize: '11.5px',
                            color: THEME.error,
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            padding: 0,
                            fontWeight: '600',
                            textDecoration: 'underline',
                          }}
                        >
                          Remove Image
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <label
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '7px 14px',
                          borderRadius: '8px',
                          backgroundColor: '#FFFFFF',
                          border: `1px solid ${THEME.softBorder}`,
                          color: THEME.primary,
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        <Upload size={14} />
                        <span>Browse Image File</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleEditImageFileChange}
                          style={{ display: 'none' }}
                        />
                      </label>
                      <span style={{ fontSize: '11.5px', color: THEME.textSecondary }}>or paste image URL below:</span>
                    </div>

                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={editingProduct.image_url || ''}
                      onChange={(e) => handleEditImageUrlChange(e.target.value)}
                      className="form-control"
                      style={{ fontSize: '12px', padding: '8px 12px' }}
                    />
                  </div>
                )}

                <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '8px', lineHeight: 1.4 }}>
                  💡 <strong>Image is optional:</strong> You can keep the existing image, upload a new image, paste a URL, or remove the image to display a clean category icon.
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setIsEditProductModalOpen(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingEditProduct}
                  className="btn btn-primary btn-sm"
                  style={{ backgroundColor: THEME.primary, borderColor: THEME.primary }}
                >
                  {submittingEditProduct ? <Loader2 size={16} className="spin" /> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          DELETE PRODUCT CONFIRMATION MODAL
          ======================================================== */}
      {productToDelete && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1100,
            padding: '20px',
            backdropFilter: 'blur(3px)',
          }}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '480px',
              padding: '24px 28px',
              backgroundColor: THEME.cardBg,
              borderRadius: '16px',
              border: `1px solid ${THEME.softBorder}`,
              boxShadow: '0 20px 25px -5px rgba(6, 78, 59, 0.15)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  backgroundColor: '#FEF2F2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: THEME.error,
                  flexShrink: 0,
                }}
              >
                <Trash2 size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: '800', color: THEME.textPrimary, margin: 0 }}>
                  Delete Product / उत्पादन हटवा
                </h3>
                <p style={{ fontSize: '12px', color: THEME.textSecondary, margin: '2px 0 0 0' }}>
                  This action will permanently remove the item from your inventory.
                </p>
              </div>
            </div>

            {deleteError && (
              <div
                style={{
                  marginBottom: '14px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: THEME.error,
                  fontSize: '12.5px',
                  fontWeight: '700',
                }}
              >
                {deleteError}
              </div>
            )}

            <div
              style={{
                backgroundColor: THEME.lightMint,
                border: `1px solid ${THEME.softBorder}`,
                borderRadius: '10px',
                padding: '14px',
                marginBottom: '18px',
              }}
            >
              <div style={{ fontSize: '11px', color: THEME.textSecondary, textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.5px' }}>
                Product to be deleted:
              </div>
              <div style={{ fontSize: '15px', fontWeight: '800', color: THEME.primary, marginTop: '4px' }}>
                {productToDelete.name}
              </div>
              <div style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '2px' }}>
                <span>{productToDelete.category}</span>
                {productToDelete.subcategory && <span> • {productToDelete.subcategory}</span>}
                <span> • ₹{Number(productToDelete.price_per_plant || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                <span> • {productToDelete.available_quantity || 0} units</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                disabled={deletingProduct}
                onClick={() => {
                  setProductToDelete(null);
                  setDeleteError('');
                }}
                className="btn btn-secondary btn-sm"
                style={{ fontWeight: '600', padding: '8px 16px' }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingProduct}
                onClick={handleConfirmDeleteProduct}
                className="btn btn-sm"
                style={{
                  backgroundColor: '#DC2626',
                  borderColor: '#DC2626',
                  color: '#FFFFFF',
                  padding: '8px 18px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: deletingProduct ? 'not-allowed' : 'pointer',
                  opacity: deletingProduct ? 0.7 : 1,
                }}
              >
                {deletingProduct ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    <span>Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          ORDER DETAILS MODAL (Comprehensive Booking Breakdown)
          ======================================================== */}
      {selectedOrderDetails && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1150,
            padding: '20px',
            backdropFilter: 'blur(3px)',
          }}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '680px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '24px 28px',
              backgroundColor: THEME.cardBg,
              borderRadius: '16px',
              border: `1px solid ${THEME.softBorder}`,
              boxShadow: '0 20px 25px -5px rgba(6, 78, 59, 0.15)',
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: `1px solid ${THEME.softBorder}`, paddingBottom: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: THEME.primary, margin: 0 }}>
                    Order #{selectedOrderDetails.orderNumber}
                  </h3>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '2px 8px',
                      borderRadius: '6px',
                      backgroundColor: getStatusBadgeStyle(selectedOrderDetails.status).bg,
                      color: getStatusBadgeStyle(selectedOrderDetails.status).color,
                      border: `1px solid ${getStatusBadgeStyle(selectedOrderDetails.status).border}`,
                    }}
                  >
                    {getStatusBadgeStyle(selectedOrderDetails.status).label}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '2px' }}>
                  Placed on {formatOrderDate(selectedOrderDetails.createdAt)}
                </div>
              </div>
              <button
                onClick={() => setSelectedOrderDetails(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '6px',
                  color: THEME.textSecondary,
                  fontSize: '16px',
                }}
              >
                ✕
              </button>
            </div>

            {/* Customer & Fulfilment Information Box */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '14px',
                padding: '14px',
                borderRadius: '10px',
                backgroundColor: THEME.lightMint,
                border: `1px solid ${THEME.softBorder}`,
                marginBottom: '18px',
              }}
            >
              <div>
                <div style={{ fontSize: '11px', fontWeight: '700', color: THEME.secondary, textTransform: 'uppercase' }}>
                  Customer Details
                </div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: THEME.textPrimary, marginTop: '3px' }}>
                  {selectedOrderDetails.farmerName}
                </div>
                <div style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '2px' }}>
                  Contact:{' '}
                  {selectedOrderDetails.farmerPhone ? (
                    <a href={`tel:${selectedOrderDetails.farmerPhone}`} style={{ color: THEME.primary, fontWeight: '700' }}>
                      {selectedOrderDetails.farmerPhone}
                    </a>
                  ) : (
                    'On file'
                  )}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', fontWeight: '700', color: THEME.secondary, textTransform: 'uppercase' }}>
                  Fulfilment & Location
                </div>
                <div style={{ fontSize: '13px', fontWeight: '700', color: THEME.textPrimary, marginTop: '3px' }}>
                  {selectedOrderDetails.isStorePickup ? 'Store Pickup (दुकानातून पिकअप)' : 'Home Delivery (थेट शेतावर)'}
                </div>
                <div style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '2px' }}>
                  {selectedOrderDetails.isStorePickup
                    ? `Counter: ${user?.pickup_address || user?.address || 'Shop Front Counter'}${selectedOrderDetails.pickupInstructions ? ' • ' + selectedOrderDetails.pickupInstructions : ''}`
                    : `Address: ${selectedOrderDetails.deliveryAddress || selectedOrderDetails.deliveryDistrict || 'District on file'}`}
                </div>
                {selectedOrderDetails.trackingNumber && (
                  <div style={{ fontSize: '11.5px', color: THEME.secondary, fontWeight: '700', marginTop: '2px' }}>
                    Tracking: {selectedOrderDetails.trackingNumber}
                  </div>
                )}
              </div>
            </div>

            {/* Itemized Products List */}
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '13px', fontWeight: '800', color: THEME.textPrimary, marginBottom: '8px' }}>
                Order Items ({selectedOrderDetails.items.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selectedOrderDetails.items.map((item, idx) => {
                  const itemImg = getItemThumbnail(item);
                  const price = Number(item.price_per_unit || 0);
                  const qty = Number(item.quantity || 0);
                  const subtotal = price * qty;
                  return (
                    <div
                      key={item.id || idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        backgroundColor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                      }}
                    >
                      {itemImg ? (
                        <img
                          src={itemImg}
                          alt={item.crop_name}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none';
                          }}
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '6px',
                            objectFit: 'cover',
                            border: `1px solid ${THEME.softBorder}`,
                            flexShrink: 0,
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '6px',
                            backgroundColor: THEME.lightMint,
                            border: `1px solid ${THEME.softBorder}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: THEME.primary,
                            flexShrink: 0,
                          }}
                        >
                          <Package size={20} />
                        </div>
                      )}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13.5px', fontWeight: '800', color: THEME.textPrimary }}>
                          {item.crop_name}
                        </div>
                        <div style={{ fontSize: '11.5px', color: THEME.textSecondary }}>
                          {item.variety || 'Standard Grade'}
                          {item.root_health_grade ? ` • ${String(item.root_health_grade).replace(/^Pack:\s*/i, '')}` : ''}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '13.5px', fontWeight: '800', color: THEME.textPrimary }}>
                          ₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        <div style={{ fontSize: '11px', color: THEME.textSecondary }}>
                          ₹{price.toLocaleString('en-IN', { minimumFractionDigits: 2 })} × {qty} units
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Financial Breakdown Table */}
            <div
              style={{
                backgroundColor: '#F8FAFC',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                padding: '14px 18px',
                marginBottom: '18px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: THEME.textSecondary, marginBottom: '6px' }}>
                <span>Products Subtotal</span>
                <span>₹{selectedOrderDetails.itemsSubtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              {selectedOrderDetails.deliveryFee > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: THEME.textSecondary, marginBottom: '6px' }}>
                  <span>Delivery Charge</span>
                  <span>₹{selectedOrderDetails.deliveryFee.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '14.5px',
                  fontWeight: '800',
                  color: THEME.primary,
                  paddingTop: '8px',
                  borderTop: '1px solid #E2E8F0',
                  marginBottom: '8px',
                }}
              >
                <span>Total Booking Amount</span>
                <span>₹{selectedOrderDetails.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              {!selectedOrderDetails.isCashPayment && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: THEME.secondary, fontWeight: '700', marginBottom: '4px' }}>
                  <span>Kisan Escrow Advance Paid</span>
                  <span>₹{selectedOrderDetails.advanceEscrowPaid.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', fontWeight: '700', color: selectedOrderDetails.balanceDue > 0 ? '#D97706' : THEME.primary, paddingTop: '4px' }}>
                <span>{selectedOrderDetails.isCashPayment ? 'Payment Status' : 'Remaining Balance'}</span>
                <span>
                  {selectedOrderDetails.balanceDue > 0
                    ? `₹${selectedOrderDetails.balanceDue.toLocaleString('en-IN', { minimumFractionDigits: 2 })} Due`
                    : '✓ Fully Paid'}
                </span>
              </div>
            </div>

            {/* Close Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setSelectedOrderDetails(null)}
                className="btn btn-secondary btn-sm"
                style={{ fontWeight: '700', padding: '8px 20px' }}
              >
                Close / बंद करा
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Embedded Responsive Media Query & Number Input Spinner Hiding */}
      <style>{`
        @media (max-width: 991px) {
          .seller-mobile-menu-btn {
            display: flex !important;
          }
        }
        /* Remove browser default up/down spinner arrows from number inputs */
        .manual-num-input::-webkit-outer-spin-button,
        .manual-num-input::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        .manual-num-input {
          -moz-appearance: textfield;
        }
      `}</style>
    </div>
  );
};
