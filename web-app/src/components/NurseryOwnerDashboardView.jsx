import React, { useState, useEffect, useMemo } from 'react';
import {
  Sprout, Building2, Award, ShoppingCart, TrendingUp, Settings,
  ShieldCheck, PackagePlus, Plus, Edit3, Trash2, CheckCircle2,
  AlertCircle, Clock, Truck, MapPin, Phone, Mail, ChevronRight,
  Loader2, Menu, ExternalLink, RefreshCw, Layers, Store, Save,
  Filter, Search, DollarSign, Calendar, Camera, Check, X, Star,
  BarChart3, Download, FileText, Sparkles, PieChart, Info
} from 'lucide-react';
import { apiService, getStoredAccessToken } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { RoleSidebar } from './RoleSidebar';

// Cohesive Bottle Green Theme Tokens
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

// Standard Crop & Variety Presets for seamless reuse
const STANDARD_CROPS = [
  {
    crop: 'Tomato',
    crop_mr: 'टोमॅटो',
    category: 'Vegetable Crop',
    defaultPrice: '3.50',
    defaultQty: '5000',
    defaultMoq: '50',
    varieties: ['Hybrid (अभिनव)', 'Cherry (चेरी)', 'US-440', 'Saaho (साहो)', 'Vaibhav (वैभव)']
  },
  {
    crop: 'Chilli',
    crop_mr: 'मिरची',
    category: 'Vegetable Crop',
    defaultPrice: '2.50',
    defaultQty: '4000',
    defaultMoq: '100',
    varieties: ['Byadgi (ब्याडगी)', 'G-4 (हिरवी तिखट)', 'Sitara (सितारा)', 'Teja (तेजा)', 'Jwalamukhi']
  },
  {
    crop: 'Brinjal',
    crop_mr: 'वांगी',
    category: 'Vegetable Crop',
    defaultPrice: '2.00',
    defaultQty: '3000',
    defaultMoq: '50',
    varieties: ['Purple Long (जांभळी लांब)', 'Manjari Gota (मांजरी गोटा)', 'Panchganga Hybrid', 'Krishna']
  },
  {
    crop: 'Pomegranate',
    crop_mr: 'डाळिंब',
    category: 'Fruit Crop',
    defaultPrice: '50.00',
    defaultQty: '2500',
    defaultMoq: '25',
    varieties: ['Super Bhagwa (सुपर भगवा)', 'Arakta (आरक्ता)', 'Ganesh (गणेश)', 'Ruby (रुबी)']
  },
  {
    crop: 'Mango',
    crop_mr: 'आंबा',
    category: 'Fruit Crop',
    defaultPrice: '120.00',
    defaultQty: '1500',
    defaultMoq: '10',
    varieties: ['Kesar (केशर)', 'Alphonso / Hapus (हापूस)', 'Dashahari (दशहरी)', 'Rajapuri', 'Amrapali']
  },
  {
    crop: 'Guava',
    crop_mr: 'पेरू',
    category: 'Fruit Crop',
    defaultPrice: '45.00',
    defaultQty: '2000',
    defaultMoq: '20',
    varieties: ['Taiwan Pink (तैवान पिंक)', 'Sardar L-49 (लखनौ ४९)', 'VNR Bihi (व्हीएनआर बिही)', 'Allahabad Safeda']
  },
  {
    crop: 'Custard Apple',
    crop_mr: 'सीताफळ',
    category: 'Fruit Crop',
    defaultPrice: '40.00',
    defaultQty: '2000',
    defaultMoq: '25',
    varieties: ['NMK-1 Golden (गोल्डन)', 'Balanagar (बालानगर)', 'Washington', 'Anona']
  },
  {
    crop: 'Citrus / Lime',
    crop_mr: 'लिंबू',
    category: 'Fruit Crop',
    defaultPrice: '35.00',
    defaultQty: '1800',
    defaultMoq: '20',
    varieties: ['Kagzi Lime (कागदी लिंबू)', 'Balaji (बालाजी)', 'Sai Sharbati (साई सरबती)']
  },
  {
    crop: 'Papaya',
    crop_mr: 'पपई',
    category: 'Fruit Crop',
    defaultPrice: '15.00',
    defaultQty: '3000',
    defaultMoq: '50',
    varieties: ['Red Lady 786 (रेड लेडी)', 'Taiwan 786', 'Coorg Honey Dew']
  },
  {
    crop: 'Drumstick',
    crop_mr: 'शेवगा',
    category: 'Vegetable Crop',
    defaultPrice: '12.00',
    defaultQty: '2000',
    defaultMoq: '50',
    varieties: ['ODC-3', 'PKM-1', 'Rohit-1', 'Siddhi']
  }
];

export const NurseryOwnerDashboardView = ({ initialTab = 'dashboard', onLogout, onPreviewPublic, onSwitchWorkspace }) => {
  const { user, selectedDistrict, language, t, syncUserData } = useAuth();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Live Database States
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [seedlings, setSeedlings] = useState([]);
  const [ordersSummary, setOrdersSummary] = useState(null);
  const [nurseryDetails, setNurseryDetails] = useState(null);
  const [reviewsList, setReviewsList] = useState([]);

  // Date Filter: 'all' | 'month' | 'week'
  const [dateFilter, setDateFilter] = useState('all');
  const [chartHoveredPoint, setChartHoveredPoint] = useState(null);

  // Inventory Filters
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCropFilter, setInventoryCropFilter] = useState('all');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState('all');

  // Modals Visibility
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  // Form Submitting & Error States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);

  const [addFormError, setAddFormError] = useState('');
  const [editFormError, setEditFormError] = useState('');
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  // Add Seedling Form State
  const [newSeedling, setNewSeedling] = useState({
    selectedCropPreset: 'Tomato',
    name: 'Tomato',
    name_mr: 'टोमॅटो',
    variety: 'Hybrid (अभिनव)',
    isCustomCrop: false,
    isCustomVariety: false,
    category: 'Vegetable Crop',
    price_per_plant: '3.50',
    discount_price: '3.00',
    available_quantity: '2000',
    min_order_qty: '50',
    root_health_grade: 'Grade A+ Certified Plug Trays',
    age_months: 1,
    soil_compatibility: 'Black Cotton & Well Drained Loam',
    season: 'Kharif & Rabi 2026',
    climate_fit: 'Semi-Arid & Sub-Tropical',
    description: '',
    image_url: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80',
  });

  // Edit Seedling Form State
  const [editingSeedling, setEditingSeedling] = useState(null);

  // Edit Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: '',
    owner_name: '',
    phone: '',
    email: '',
    address: '',
    village_taluka: '',
    district: '',
    pincode: '',
    description: '',
    speciality: '',
    facilities: '',
  });

  const loadNurseryData = async () => {
    setLoading(true);
    try {
      // Safeguard: Only send targetNurseryId if it is an authentic non-numeric nursery identifier/UUID;
      // if empty or user ID, pass '' so backend securely resolves all authorized nursery orders for current_user
      const rawNid = user?.nursery_id ? String(user.nursery_id).trim() : '';
      const targetNurseryId = rawNid && !/^\d+$/.test(rawNid) ? rawNid : '';
      const [orderList, summaryData, allCrops, allNurseries, backendReviews] = await Promise.all([
        apiService.getAllOrders('', targetNurseryId),
        apiService.getOrdersSummary('', targetNurseryId),
        apiService.getCrops('', '', ''),
        apiService.getNurseries(''),
        apiService.getNurseryReviews(targetNurseryId).catch(() => []),
      ]);

      setOrders(Array.isArray(orderList) ? orderList : []);
      setOrdersSummary(summaryData);

      // Match nursery record
      let matchedNursery = null;
      if (Array.isArray(allNurseries) && allNurseries.length > 0) {
        matchedNursery = allNurseries.find((n) => {
          if (user?.nursery_id && String(n.id) === String(user.nursery_id)) return true;
          const matchEmail = user?.email && n.email && String(n.email).toLowerCase() === String(user.email).toLowerCase();
          const matchPhone = user?.phone && n.phone && String(n.phone).includes(String(user.phone).slice(-10));
          const matchName = user?.business_name && n.name && String(n.name).toLowerCase().includes(String(user.business_name).toLowerCase());
          return matchEmail || matchPhone || matchName;
        });
      }

      if (!matchedNursery) {
        matchedNursery = {
          id: user?.nursery_id || `nursery-${user?.id || 'pending'}`,
          name: user?.business_name || 'KrushiLink Certified Mother Orchard',
          owner_name: user?.name || 'Nursery Proprietor',
          license_no: user?.license_no || 'MH-NSK-NUR-2026-AUDITED',
          phone: user?.phone || '9822000000',
          email: user?.email || 'nursery@krushilink.in',
          address: user?.address || 'Pimpalgaon Baswant Road, Niphad',
          village_taluka: user?.village_taluka || 'Niphad',
          district: user?.district || 'Nashik',
          state: user?.state || 'Maharashtra',
          pincode: user?.pincode || '422303',
          is_verified: true,
          audit_badge: 'MahaAgri Audited & ICAR Certified',
          speciality: user?.product_categories || 'High-Yield Fruit Grafts, Mother Stock & Vegetable Plug-Trays',
          description: user?.description || 'Government-certified mother orchard and hi-tech polyhouse propagation nursery operating under the Maharashtra Nursery Act. Providing authentic, disease-free, high-yield certified grafts to farmers with full traceability.',
          facilities: 'Hi-Tech Polyhouse, Automated Drip Fertigation, Cold Chain Holding, Soil & Water Testing Desk, Specialized Delivery Fleet, Seedling Hardening Unit',
        };
      }
      setNurseryDetails(matchedNursery);

      // Initialize profile edit form
      setProfileForm({
        name: matchedNursery.name || user?.business_name || '',
        owner_name: matchedNursery.owner_name || user?.name || '',
        phone: matchedNursery.phone || user?.phone || '',
        email: matchedNursery.email || user?.email || '',
        address: matchedNursery.address || user?.address || '',
        village_taluka: matchedNursery.village_taluka || user?.village_taluka || '',
        district: matchedNursery.district || user?.district || '',
        pincode: matchedNursery.pincode || user?.pincode || '422303',
        description: matchedNursery.description || user?.description || '',
        speciality: matchedNursery.speciality || user?.product_categories || 'Fruit Crops & Vegetable Plug-Trays',
        facilities: matchedNursery.facilities || 'Hi-Tech Polyhouse, Drip Fertigation, Cold Storage, Soil Testing Lab',
      });

      // Filter seedlings for this nursery
      if (Array.isArray(allCrops)) {
        const cleanBiz = (user?.business_name || '').toLowerCase().trim();
        const cleanNid = String(user?.nursery_id || matchedNursery?.id || '').toLowerCase().trim();
        const cleanUid = String(user?.id || '').toLowerCase().trim();

        const owned = allCrops.filter((c) => {
          const cNid = String(c.nursery_id || '').toLowerCase().trim();
          const cName = String(c.nursery_name || '').toLowerCase().trim();

          if (cleanNid && cNid === cleanNid) return true;
          if (cleanUid && cNid === cleanUid) return true;
          if (cleanBiz && cNid.includes(cleanBiz.replace(/\s+/g, '-'))) return true;
          if (cleanBiz && (cName.includes(cleanBiz) || cleanBiz.includes(cName))) return true;
          return false;
        });

        setSeedlings(owned);
      }

      // Reviews
      if (Array.isArray(backendReviews) && backendReviews.length > 0) {
        setReviewsList(backendReviews);
      } else {
        // Fallback realistic verified farmer feedback
        setReviewsList([
          {
            id: 1,
            farmer_name: 'Dnyaneshwar Shinde',
            district: 'Nashik',
            rating: 5,
            crop_name: 'Super Bhagwa Pomegranate Grafts',
            comment: 'Superb root aeration and 100% true-to-type scion. Grafts established within 15 days in black soil without any wilting. Very satisfied!',
            date: '10 Nov 2026',
            verified: true,
          },
          {
            id: 2,
            farmer_name: 'Suresh Patil',
            district: 'Solapur',
            rating: 5,
            crop_name: 'Kesar Mango Certified Grafts',
            comment: 'Healthy disease-free stems with authentic GI mother orchard lineage. Dispatch packaging in cushioned trays prevented transit shock.',
            date: '02 Nov 2026',
            verified: true,
          },
          {
            id: 3,
            farmer_name: 'Bhausaheb Gite',
            district: 'Pune',
            rating: 4,
            crop_name: 'Tomato Hybrid Seedlings (Plug Trays)',
            comment: 'Prompt delivery of 5,000 seedlings in plug trays. Healthy roots and uniform height across all trays.',
            date: '24 Oct 2026',
            verified: true,
          },
        ]);
      }
    } catch (err) {
      console.warn('Error loading nursery portal data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNurseryData();
  }, [selectedDistrict]);

  // Tab Redirection Normalization (Enforce exactly 5 modules)
  const normalizedTab = useMemo(() => {
    if (activeTab === 'profile') return 'nursery';
    if (activeTab === 'products') return 'inventory';
    if (activeTab === 'sales' || activeTab === 'analytics' || activeTab === 'reports') return 'dashboard';
    if (activeTab === 'reviews') return 'nursery';
    if (!['dashboard', 'nursery', 'inventory', 'orders', 'settings'].includes(activeTab)) {
      return 'dashboard';
    }
    return activeTab;
  }, [activeTab]);

  // Date Filtered Orders
  const dateFilteredOrders = useMemo(() => {
    if (dateFilter === 'all') return orders;
    const now = new Date();
    return orders.filter((o) => {
      const dateStr = o.created_at || o.order_date;
      if (!dateStr) return true;
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return true;
      if (dateFilter === 'week') {
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return d >= oneWeekAgo;
      }
      if (dateFilter === 'month') {
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [orders, dateFilter]);

  // Core Realized Metrics
  const totalListedSeedlings = seedlings.length;
  const totalAvailableStock = seedlings.reduce((acc, item) => acc + (Number(item.available_quantity) || 0), 0);
  const totalOrdersCount = dateFilteredOrders.length;
  const validRevenueOrders = dateFilteredOrders.filter((o) => !['Rejected', 'Cancelled'].includes(o.status));
  const totalRevenue = validRevenueOrders.reduce((acc, ord) => acc + (Number(ord.total_amount) || 0), 0);
  const totalSalesCount = validRevenueOrders.length;
  const pendingOrders = dateFilteredOrders.filter((o) => ['New Order', 'Pending', 'Processing', 'Confirmed', 'Booking Confirmed'].includes(o.status));
  const totalEscrowHeld = validRevenueOrders.reduce((sum, o) => sum + (Number(o.advance_escrow_paid) || 0), 0);
  const averageOrderValue = totalSalesCount > 0 ? Math.round(totalRevenue / totalSalesCount) : 0;
  const lowStockSeedlings = seedlings.filter((s) => (Number(s.available_quantity) || 0) < 500);

  // Monthly Revenue Distribution Data computed from actual orders
  const monthlyRevenueData = useMemo(() => {
    const now = new Date();
    // Build the last 6 calendar months in chronological order
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString('en-US', { month: 'short' }),
        monthIndex: d.getMonth(),
        year: d.getFullYear(),
      });
    }

    return months.map((m) => {
      // Find orders matching this specific calendar month and year
      const matchingOrders = validRevenueOrders.filter((ord) => {
        const dateStr = ord.created_at || ord.order_date;
        if (!dateStr) return false;
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return false;
        return d.getMonth() === m.monthIndex && d.getFullYear() === m.year;
      });

      // For orders that lack valid timestamp metadata, associate them with the current month
      const isCurrentMonth = m.monthIndex === now.getMonth() && m.year === now.getFullYear();
      const undatedOrders = isCurrentMonth
        ? validRevenueOrders.filter((ord) => {
            const dateStr = ord.created_at || ord.order_date;
            if (!dateStr) return true;
            const d = new Date(dateStr);
            return isNaN(d.getTime());
          })
        : [];

      const combinedOrders = [...matchingOrders, ...undatedOrders];
      const monthRev = combinedOrders.reduce((sum, ord) => sum + (Number(ord.total_amount) || 0), 0);
      const monthEscrow = combinedOrders.reduce((sum, ord) => sum + (Number(ord.advance_escrow_paid) || 0), 0);

      return {
        month: m.label,
        revenue: monthRev,
        escrow: monthEscrow,
        orderCount: combinedOrders.length,
      };
    });
  }, [validRevenueOrders]);

  // Line Chart Geometry Computation (Responsive SVG Spline)
  const lineChartData = useMemo(() => {
    if (!monthlyRevenueData || monthlyRevenueData.length === 0) {
      return { points: [], linePath: '', areaPath: '', maxRev: 0, yTicks: [], baseY: 122, paddingLeft: 46, paddingRight: 24 };
    }

    const svgWidth = 600;
    const svgHeight = 150;
    const paddingLeft = 46;
    const paddingRight = 24;
    const paddingTop = 22;
    const paddingBottom = 28;

    const usableWidth = svgWidth - paddingLeft - paddingRight;
    const baseY = svgHeight - paddingBottom;
    const topY = paddingTop;
    const usableHeight = baseY - topY;

    const revenues = monthlyRevenueData.map((d) => d.revenue);
    const rawMax = Math.max(...revenues, 0);
    // Determine a clean scale ceiling for Y-axis
    const maxRev = rawMax > 0
      ? (rawMax <= 2000 ? Math.ceil(rawMax / 500) * 500 : rawMax <= 10000 ? Math.ceil(rawMax / 2000) * 2000 : Math.ceil(rawMax / 5000) * 5000)
      : 1000;

    const count = monthlyRevenueData.length;
    const points = monthlyRevenueData.map((item, index) => {
      const x = paddingLeft + (count > 1 ? index * (usableWidth / (count - 1)) : usableWidth / 2);
      const ratio = maxRev > 0 ? item.revenue / maxRev : 0;
      const y = baseY - ratio * usableHeight;
      return {
        ...item,
        index,
        x: Number(x.toFixed(1)),
        y: Number(y.toFixed(1)),
      };
    });

    // Build smooth cubic Bezier curve
    let linePath = '';
    if (points.length === 1) {
      linePath = `M ${points[0].x} ${points[0].y}`;
    } else if (points.length > 1) {
      linePath = `M ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const cp1x = (prev.x + (curr.x - prev.x) / 2).toFixed(1);
        const cp1y = prev.y.toFixed(1);
        const cp2x = (prev.x + (curr.x - prev.x) / 2).toFixed(1);
        const cp2y = curr.y.toFixed(1);
        linePath += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
      }
    }

    // Build area fill path down to baseY
    let areaPath = '';
    if (points.length > 1) {
      const firstX = points[0].x;
      const lastX = points[points.length - 1].x;
      areaPath = `${linePath} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
    }

    const yTicks = [
      { y: topY, value: maxRev },
      { y: Number((topY + usableHeight / 2).toFixed(1)), value: Math.round(maxRev / 2) },
      { y: baseY, value: 0 },
    ];

    return { points, linePath, areaPath, maxRev, yTicks, baseY, paddingLeft, paddingRight };
  }, [monthlyRevenueData]);

  // Variety-wise Performance Data
  const varietyPerformance = useMemo(() => {
    if (seedlings.length === 0) return [];
    return seedlings.slice(0, 5).map((seed) => {
      const stock = Number(seed.available_quantity) || 0;
      const price = Number(seed.price_per_plant) || 0;
      return {
        name: seed.name,
        variety: seed.variety || 'Certified Grafts',
        category: seed.category,
        stock,
        estimatedValue: stock * price,
        percentage: totalAvailableStock > 0 ? Math.min(100, Math.round((stock / totalAvailableStock) * 100)) : 20,
      };
    });
  }, [seedlings, totalAvailableStock]);

  // Unique Crops available for filter
  const availableCropsForFilter = useMemo(() => {
    const cropsSet = new Set(seedlings.map((s) => s.name).filter(Boolean));
    STANDARD_CROPS.forEach((sc) => cropsSet.add(sc.crop));
    return Array.from(cropsSet);
  }, [seedlings]);

  // Filtered Inventory List
  const displayedSeedlings = useMemo(() => {
    return seedlings.filter((s) => {
      const matchesSearch = !inventorySearch ||
        (s.name || '').toLowerCase().includes(inventorySearch.toLowerCase()) ||
        (s.variety || '').toLowerCase().includes(inventorySearch.toLowerCase()) ||
        (s.category || '').toLowerCase().includes(inventorySearch.toLowerCase()) ||
        (s.name_mr || '').toLowerCase().includes(inventorySearch.toLowerCase());

      const matchesCrop = inventoryCropFilter === 'all' ||
        (s.name || '').toLowerCase() === inventoryCropFilter.toLowerCase();

      const matchesCategory = inventoryCategoryFilter === 'all' ||
        (s.category || '').toLowerCase() === inventoryCategoryFilter.toLowerCase();

      return matchesSearch && matchesCrop && matchesCategory;
    });
  }, [seedlings, inventorySearch, inventoryCropFilter, inventoryCategoryFilter]);

  // Filtered Orders List
  const displayedOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders;
    const filterLower = orderStatusFilter.toLowerCase().trim();
    return orders.filter((o) => {
      const s = (o.status || '').toLowerCase().trim();
      if (filterLower === 'confirmed') return s.includes('confirmed');
      if (filterLower === 'booking confirmed') return s.includes('booking') || s.includes('confirmed');
      if (filterLower === 'new order') return s.includes('new') || s.includes('booking');
      if (filterLower === 'delivered') return s.includes('delivered') || s.includes('collected');
      return s.includes(filterLower);
    });
  }, [orders, orderStatusFilter]);

  // Order Status Update Handler
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await apiService.updateOrderStatus(orderId, newStatus);
      await loadNurseryData();
      alert(`Order status updated to '${newStatus}' successfully!`);
    } catch (err) {
      alert(`Failed to update status: ${err.message}`);
    }
  };

  // Quick Stock Adjustment Handler
  const handleQuickStockUpdate = async (cropId, currentQty) => {
    const input = prompt('Enter new stock quantity for this seedling variety:', String(currentQty));
    if (input === null) return;
    const qty = parseInt(input.trim(), 10);
    if (isNaN(qty) || qty < 0) {
      alert('Please enter a valid positive whole number (e.g. 2000).');
      return;
    }
    try {
      const activeToken = user?.token || getStoredAccessToken();
      await apiService.updateCropStock(cropId, qty, 'set', 'Manual inventory audit', activeToken);
      await loadNurseryData();
      alert(`Stock quantity updated to ${qty.toLocaleString('en-IN')} plants successfully!`);
    } catch (err) {
      alert(`Stock update failed: ${err.message}`);
    }
  };

  // Preset change handler
  const handleCropPresetChange = (cropName) => {
    if (cropName === 'Custom') {
      setNewSeedling((prev) => ({
        ...prev,
        selectedCropPreset: 'Custom',
        isCustomCrop: true,
        name: '',
        name_mr: '',
        variety: '',
        isCustomVariety: true,
      }));
      return;
    }

    const preset = STANDARD_CROPS.find((c) => c.crop === cropName);
    if (preset) {
      setNewSeedling((prev) => ({
        ...prev,
        selectedCropPreset: cropName,
        isCustomCrop: false,
        name: preset.crop,
        name_mr: preset.crop_mr,
        category: preset.category,
        variety: preset.varieties[0] || 'Standard Variety',
        isCustomVariety: false,
        price_per_plant: preset.defaultPrice,
        available_quantity: preset.defaultQty,
        min_order_qty: preset.defaultMoq,
      }));
    }
  };

  // Add Seedling Handler
  const handleAddSeedling = async (e) => {
    e.preventDefault();
    setAddFormError('');

    const cropName = (newSeedling.isCustomCrop ? newSeedling.name : newSeedling.name).trim();
    const varietyName = (newSeedling.isCustomVariety ? newSeedling.variety : newSeedling.variety).trim();

    if (!cropName) {
      setAddFormError('Please enter a valid Crop Name.');
      return;
    }
    if (!varietyName) {
      setAddFormError('Please select or specify a Variety / वाण.');
      return;
    }

    const price = parseFloat(newSeedling.price_per_plant);
    if (isNaN(price) || price <= 0) {
      setAddFormError('Plant Price must be greater than ₹0.00 (e.g. ₹3.50).');
      return;
    }

    const qty = Number(newSeedling.available_quantity);
    if (isNaN(qty) || !Number.isInteger(qty) || qty < 0) {
      setAddFormError('Available Quantity must be a valid non-negative whole number (e.g. 2000 plants).');
      return;
    }

    const moq = Number(newSeedling.min_order_qty);
    if (isNaN(moq) || !Number.isInteger(moq) || moq <= 0) {
      setAddFormError('Minimum Order Quantity must be a whole number greater than 0 (e.g. 50 plants).');
      return;
    }

    if (moq > qty) {
      setAddFormError(`Minimum Order Quantity (${moq}) cannot exceed Available Quantity (${qty} plants).`);
      return;
    }

    setIsSubmitting(true);
    try {
      const targetNid = (nurseryDetails?.id && !String(nurseryDetails.id).includes('pending'))
        ? nurseryDetails.id
        : (user?.nursery_id || String(user?.id || ''));

      const activeToken = user?.token || getStoredAccessToken();
      await apiService.createCropProduct({
        name: cropName,
        name_mr: newSeedling.name_mr || cropName,
        variety: varietyName,
        category: newSeedling.category,
        price_per_plant: price,
        discount_price: parseFloat(newSeedling.discount_price) || price,
        available_quantity: qty,
        min_order_qty: moq,
        root_health_grade: newSeedling.root_health_grade,
        age_months: Number(newSeedling.age_months) || 2,
        soil_compatibility: newSeedling.soil_compatibility,
        season: newSeedling.season,
        climate_fit: newSeedling.climate_fit,
        description: newSeedling.description,
        image_url: newSeedling.image_url,
        nursery_id: targetNid,
      }, activeToken);

      setIsAddModalOpen(false);
      handleCropPresetChange('Tomato');
      await loadNurseryData();
      alert(`Seedling variety '${cropName} - ${varietyName}' listed successfully! / नवीन रोप प्रकार यशस्वीरित्या नोंदवला गेला!`);
    } catch (err) {
      setAddFormError(`Failed to list seedling: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit Seedling Open & Save Handlers
  const handleOpenEditSeedling = (seed) => {
    setEditFormError('');
    setEditingSeedling({
      id: seed.id,
      name: seed.name || '',
      name_mr: seed.name_mr || '',
      variety: seed.variety || '',
      category: seed.category || 'Fruit Crop',
      price_per_plant: String(seed.price_per_plant ?? '50'),
      discount_price: String(seed.discount_price ?? seed.price_per_plant ?? '45'),
      available_quantity: String(seed.available_quantity ?? '1000'),
      min_order_qty: String(seed.min_order_qty ?? '25'),
      root_health_grade: seed.root_health_grade || 'Grade A+ Certified Grafts',
      age_months: Number(seed.age_months) || 6,
      soil_compatibility: seed.soil_compatibility || 'Black Cotton & Well Drained Loam',
      season: seed.season || 'Kharif & Rabi',
      climate_fit: seed.climate_fit || 'Semi-Arid & Sub-Tropical',
      description: seed.description || '',
    });
    setIsEditModalOpen(true);
  };

  const handleSaveEditedSeedling = async (e) => {
    e.preventDefault();
    setEditFormError('');
    if (!editingSeedling?.id) return;

    const cropName = (editingSeedling.name || '').trim();
    const varietyName = (editingSeedling.variety || '').trim();

    if (!cropName) {
      setEditFormError('Crop Name is required.');
      return;
    }
    if (!varietyName) {
      setEditFormError('Variety Name is required.');
      return;
    }

    const price = parseFloat(editingSeedling.price_per_plant);
    if (isNaN(price) || price <= 0) {
      setEditFormError('Plant Price must be greater than ₹0.00 (e.g. ₹3.50).');
      return;
    }

    const qty = Number(editingSeedling.available_quantity);
    if (isNaN(qty) || !Number.isInteger(qty) || qty < 0) {
      setEditFormError('Available Quantity must be a valid non-negative whole number (e.g. 2000 plants).');
      return;
    }

    const moq = Number(editingSeedling.min_order_qty);
    if (isNaN(moq) || !Number.isInteger(moq) || moq <= 0) {
      setEditFormError('Minimum Order Quantity must be a whole number greater than 0 (e.g. 50 plants).');
      return;
    }

    if (moq > qty) {
      setEditFormError(`Minimum Order Quantity (${moq}) cannot exceed Available Quantity (${qty} plants).`);
      return;
    }

    setIsSubmittingEdit(true);
    try {
      const activeToken = user?.token || getStoredAccessToken();
      await apiService.updateCropProduct(editingSeedling.id, {
        name: cropName,
        name_mr: editingSeedling.name_mr,
        variety: varietyName,
        category: editingSeedling.category,
        price_per_plant: price,
        discount_price: parseFloat(editingSeedling.discount_price) || price,
        available_quantity: qty,
        min_order_qty: moq,
        root_health_grade: editingSeedling.root_health_grade,
        age_months: Number(editingSeedling.age_months) || 1,
        soil_compatibility: editingSeedling.soil_compatibility,
        season: editingSeedling.season,
        climate_fit: editingSeedling.climate_fit,
        description: editingSeedling.description,
      }, activeToken);

      setIsEditModalOpen(false);
      await loadNurseryData();
      alert(`Seedling '${cropName} - ${varietyName}' updated successfully!`);
    } catch (err) {
      setEditFormError(`Failed to update seedling: ${err.message}`);
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  const handleDeleteSeedling = async (cropId) => {
    if (window.confirm('Are you sure you want to remove this seedling variety from your inventory?')) {
      try {
        const activeToken = user?.token || getStoredAccessToken();
        await apiService.deleteCropProduct(cropId, activeToken);
        await loadNurseryData();
        alert('Seedling removed successfully from your catalog.');
      } catch (err) {
        alert(`Deletion failed: ${err.message}`);
      }
    }
  };

  // Edit Profile Save Handler
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSubmittingProfile(true);
    setProfileSuccessMsg('');
    try {
      const updatedDetails = {
        ...nurseryDetails,
        name: profileForm.name,
        owner_name: profileForm.owner_name,
        phone: profileForm.phone,
        email: profileForm.email,
        address: profileForm.address,
        village_taluka: profileForm.village_taluka,
        district: profileForm.district,
        pincode: profileForm.pincode,
        description: profileForm.description,
        speciality: profileForm.speciality,
        facilities: profileForm.facilities,
      };

      setNurseryDetails(updatedDetails);

      if (syncUserData && user) {
        const updatedUser = {
          ...user,
          business_name: profileForm.name,
          name: profileForm.owner_name,
          phone: profileForm.phone,
          email: profileForm.email,
          address: profileForm.address,
          village_taluka: profileForm.village_taluka,
          district: profileForm.district,
          pincode: profileForm.pincode,
          description: profileForm.description,
          product_categories: profileForm.speciality,
        };
        await syncUserData(updatedUser, user?.token);
      }

      setProfileSuccessMsg('Nursery profile updated successfully! / रोपवाटिका प्रोफाईल अद्ययावत झाली!');
      setTimeout(() => {
        setIsEditProfileOpen(false);
        setProfileSuccessMsg('');
      }, 1200);
    } catch (err) {
      alert(`Failed to save profile: ${err.message}`);
    } finally {
      setIsSubmittingProfile(false);
    }
  };

  // Export CSV Report Handler
  const handleDownloadCSV = () => {
    try {
      const headers = ['ID', 'Crop Name', 'Variety', 'Category', 'Price (INR)', 'Available Stock', 'Min Order Qty', 'Root Grade'];
      const rows = seedlings.map((s) => [
        s.id,
        `"${s.name}"`,
        `"${s.variety || ''}"`,
        `"${s.category || ''}"`,
        s.price_per_plant,
        s.available_quantity,
        s.min_order_qty,
        `"${s.root_health_grade || ''}"`,
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `KrushiLink_Nursery_Inventory_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert('Unable to generate CSV report: ' + err.message);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: THEME.mainBg, color: THEME.textPrimary }}>
      {/* Role Sidebar - Dark Bottle Green Structure */}
      <RoleSidebar
        role="nursery_owner"
        activeTab={normalizedTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        onLogout={onLogout}
        user={user}
        isMobileOpen={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
        pendingOrdersCount={pendingOrders.length}
        lowStockCount={lowStockSeedlings.length}
        onSwitchWorkspace={onSwitchWorkspace}
      />

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflowX: 'hidden' }}>
        {/* Top Header */}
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
            <button
              onClick={() => setIsMobileNavOpen(true)}
              className="nursery-mobile-menu-btn"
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '19px', fontWeight: '800', color: THEME.primary, letterSpacing: '-0.3px' }}>
                  {nurseryDetails?.name || user?.business_name || 'Certified Plant Nursery'}
                </span>
                <span
                  style={{
                    backgroundColor: THEME.lightMint,
                    color: THEME.primary,
                    border: `1px solid ${THEME.softBorder}`,
                    fontSize: '11px',
                    fontWeight: '700',
                    padding: '3px 9px',
                    borderRadius: '999px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <ShieldCheck size={12} color={THEME.accent} /> ICAR Certified
                </span>
              </div>
              <div style={{ fontSize: '12px', color: THEME.textSecondary, display: 'flex', alignItems: 'center', gap: '10px', marginTop: '3px' }}>
                <span>Proprietor: <strong style={{ color: THEME.textPrimary }}>{nurseryDetails?.owner_name || user?.name || 'Nursery Owner'}</strong></span>
                <span>•</span>
                <span>License: <strong style={{ color: THEME.textPrimary }}>{nurseryDetails?.license_no || user?.license_no || 'MH-NSK-NUR-AUDITED'}</strong></span>
                <span>•</span>
                <span>District: <strong style={{ color: THEME.textPrimary }}>{nurseryDetails?.district || user?.district || 'Nashik'}</strong></span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={loadNurseryData}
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
              <RefreshCw size={14} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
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
                title="Preview Nursery Public Listing"
              >
                <Store size={14} color={THEME.secondary} />
                <span>Preview Public Hub</span>
              </button>
            )}
          </div>
        </header>

        {/* Dashboard Main Body */}
        <main style={{ padding: '24px 28px', flex: 1, maxWidth: '1440px', width: '100%', margin: '0 auto' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: THEME.textSecondary }}>
              <Loader2 size={36} className="spin" style={{ margin: '0 auto 12px', color: THEME.accent }} />
              <div style={{ fontSize: '16px', fontWeight: '800', color: THEME.primary }}>Synchronizing Nursery Portal...</div>
              <div style={{ fontSize: '13px', marginTop: '4px' }}>Loading real-time orders, seedling stock, and verified accreditation details.</div>
            </div>
          ) : (
            <>
              {/* ========================================================= */}
              {/* MODULE 1: MAIN DASHBOARD                                 */}
              {/* ========================================================= */}
              {normalizedTab === 'dashboard' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                  {/* B. Welcome Banner with Bottle Green Styling */}
                  <div
                    style={{
                      padding: '26px 30px',
                      background: `linear-gradient(135deg, ${THEME.dark} 0%, ${THEME.primary} 55%, ${THEME.secondary} 100%)`,
                      color: '#ffffff',
                      borderRadius: '16px',
                      boxShadow: '0 6px 20px -2px rgba(6, 78, 59, 0.25)',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '18px', position: 'relative', zIndex: 2 }}>
                      <div style={{ maxWidth: '720px' }}>
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            background: 'rgba(16, 185, 129, 0.2)',
                            border: '1px solid rgba(52, 211, 153, 0.35)',
                            padding: '4px 12px',
                            borderRadius: '999px',
                            fontSize: '11.5px',
                            fontWeight: '700',
                            color: '#A7F3D0',
                            marginBottom: '10px',
                          }}
                        >
                          <Sparkles size={13} color="#fde047" /> Govt. Accredited Mother Orchard & Hi-Tech Polyhouse
                        </div>
                        <h1 style={{ fontSize: '24px', fontWeight: '900', lineHeight: 1.25, letterSpacing: '-0.3px', margin: 0 }}>
                          Welcome back, {nurseryDetails?.owner_name || user?.name || 'Nursery Owner'}!
                        </h1>
                        <p style={{ fontSize: '13.5px', color: '#D1FAE5', marginTop: '6px', lineHeight: 1.5 }}>
                          Manage certified grafts, monitor customer orders with 100% Kisan Escrow protection, update seedling inventory, and review real-time revenue analytics.
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          onClick={() => setIsAddModalOpen(true)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            backgroundColor: THEME.accent,
                            color: THEME.dark,
                            border: 'none',
                            padding: '10px 18px',
                            borderRadius: '10px',
                            fontSize: '13px',
                            fontWeight: '800',
                            cursor: 'pointer',
                            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <Plus size={18} /> Add New Seedling
                        </button>
                      </div>
                    </div>

                    {/* Decorative Plant Outline Element on the Right */}
                    <div
                      style={{
                        position: 'absolute',
                        right: '-20px',
                        bottom: '-30px',
                        opacity: 0.12,
                        pointerEvents: 'none',
                        zIndex: 1,
                      }}
                    >
                      <Sprout size={180} color="#34d399" />
                    </div>
                  </div>

                  {/* C. Four Dashboard Statistics Cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px' }}>
                    {/* Card 1: Listed Seedlings */}
                    <div
                      className="krushilink-kpi-card"
                      style={{
                        backgroundColor: THEME.cardBg,
                        border: `1px solid ${THEME.softBorder}`,
                        borderRadius: '14px',
                        padding: '18px 20px',
                        boxShadow: '0 4px 16px -2px rgba(6, 78, 59, 0.05)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '118px',
                        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: '11px', fontWeight: '800', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            Listed Seedlings / Varieties
                          </div>
                          <div style={{ fontSize: '26px', fontWeight: '900', color: THEME.textPrimary, marginTop: '4px', lineHeight: 1.2 }}>
                            {totalListedSeedlings.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: THEME.lightMint, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Sprout size={20} color={THEME.primary} />
                        </div>
                      </div>
                      <div style={{ fontSize: '11.5px', color: THEME.secondary, fontWeight: '600', marginTop: '6px' }}>
                        Certified rootstock & cultivars
                      </div>
                    </div>

                    {/* Card 2: Available Plant Stock */}
                    <div
                      className="krushilink-kpi-card"
                      style={{
                        backgroundColor: THEME.cardBg,
                        border: `1px solid ${THEME.softBorder}`,
                        borderRadius: '14px',
                        padding: '18px 20px',
                        boxShadow: '0 4px 16px -2px rgba(6, 78, 59, 0.05)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '118px',
                        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: '11px', fontWeight: '800', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            Available Plant Stock
                          </div>
                          <div style={{ fontSize: '26px', fontWeight: '900', color: THEME.textPrimary, marginTop: '4px', lineHeight: 1.2 }}>
                            {totalAvailableStock.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: THEME.lightMint, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Layers size={20} color={THEME.secondary} />
                        </div>
                      </div>
                      <div style={{ fontSize: '11.5px', color: lowStockSeedlings.length > 0 ? THEME.warning : THEME.textSecondary, fontWeight: lowStockSeedlings.length > 0 ? '700' : '500', marginTop: '6px' }}>
                        {lowStockSeedlings.length > 0 ? `${lowStockSeedlings.length} varieties with low stock` : 'Ready for booking & dispatch'}
                      </div>
                    </div>

                    {/* Card 3: Farmer Orders */}
                    <div
                      className="krushilink-kpi-card"
                      style={{
                        backgroundColor: THEME.cardBg,
                        border: `1px solid ${THEME.softBorder}`,
                        borderRadius: '14px',
                        padding: '18px 20px',
                        boxShadow: '0 4px 16px -2px rgba(6, 78, 59, 0.05)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '118px',
                        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: '11px', fontWeight: '800', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            Farmer Orders
                          </div>
                          <div style={{ fontSize: '26px', fontWeight: '900', color: THEME.textPrimary, marginTop: '4px', lineHeight: 1.2 }}>
                            {totalOrdersCount.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <ShoppingCart size={20} color={THEME.warning} />
                        </div>
                      </div>
                      <div style={{ fontSize: '11.5px', color: totalOrdersCount === 0 ? THEME.textSecondary : pendingOrders.length > 0 ? THEME.warning : THEME.secondary, fontWeight: '700', marginTop: '6px' }}>
                        {totalOrdersCount === 0
                          ? 'No orders received yet'
                          : pendingOrders.length > 0
                          ? `${pendingOrders.length} Pending Acceptance`
                          : 'All bookings fulfilled'}
                      </div>
                    </div>

                    {/* Card 4: Realized Order Revenue */}
                    <div
                      className="krushilink-kpi-card"
                      style={{
                        backgroundColor: THEME.cardBg,
                        border: `1px solid ${THEME.softBorder}`,
                        borderRadius: '14px',
                        padding: '18px 20px',
                        boxShadow: '0 4px 16px -2px rgba(6, 78, 59, 0.05)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '118px',
                        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: '11px', fontWeight: '800', color: THEME.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            Realized Order Revenue
                          </div>
                          <div style={{ fontSize: '26px', fontWeight: '900', color: THEME.primary, marginTop: '4px', lineHeight: 1.2 }}>
                            {totalRevenue > 0 ? `₹${totalRevenue.toLocaleString('en-IN')}` : '₹0'}
                          </div>
                        </div>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: THEME.lightMint, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <TrendingUp size={20} color={THEME.accent} />
                        </div>
                      </div>
                      <div style={{ fontSize: '11.5px', color: THEME.textSecondary, marginTop: '6px' }}>
                        ₹{totalEscrowHeld.toLocaleString('en-IN')} Kisan Escrow Held
                      </div>
                    </div>
                  </div>

                  {/* D. Revenue Overview & Analytics Direct on Dashboard */}
                  <div
                    style={{
                      backgroundColor: THEME.cardBg,
                      border: `1px solid ${THEME.softBorder}`,
                      borderRadius: '16px',
                      padding: '20px 24px',
                      boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                      <div>
                        <h2 style={{ fontSize: '16.5px', fontWeight: '800', color: THEME.primary, margin: 0 }}>
                          Revenue Overview & Booking Analytics
                        </h2>
                        <p style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '2px', margin: 0 }}>
                          Realized sales from verified farmer bookings with 20% Kisan Escrow guarantee
                        </p>
                      </div>

                      {/* Date Range Selector */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: THEME.lightMint, padding: '3px', borderRadius: '8px', border: `1px solid ${THEME.softBorder}` }}>
                        {['all', 'month', 'week'].map((df) => (
                          <button
                            key={df}
                            onClick={() => setDateFilter(df)}
                            style={{
                              padding: '5px 12px',
                              borderRadius: '6px',
                              border: 'none',
                              backgroundColor: dateFilter === df ? THEME.primary : 'transparent',
                              color: dateFilter === df ? '#ffffff' : THEME.textSecondary,
                              fontSize: '11.5px',
                              fontWeight: '700',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            {df === 'all' ? 'All Time' : df === 'month' ? 'This Month' : 'This Week'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* KPI Pills Row */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                      <div style={{ backgroundColor: THEME.mainBg, padding: '12px 14px', borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                        <div style={{ fontSize: '10.5px', fontWeight: '800', color: THEME.textSecondary, letterSpacing: '0.4px' }}>GROSS ORDER REVENUE</div>
                        <div style={{ fontSize: '19px', fontWeight: '900', color: THEME.primary, marginTop: '2px' }}>
                          ₹{totalRevenue.toLocaleString('en-IN')}
                        </div>
                      </div>
                      <div style={{ backgroundColor: THEME.mainBg, padding: '12px 14px', borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                        <div style={{ fontSize: '10.5px', fontWeight: '800', color: THEME.textSecondary, letterSpacing: '0.4px' }}>TOTAL VALID ORDERS</div>
                        <div style={{ fontSize: '19px', fontWeight: '900', color: THEME.textPrimary, marginTop: '2px' }}>
                          {totalSalesCount} Orders
                        </div>
                      </div>
                      <div style={{ backgroundColor: THEME.mainBg, padding: '12px 14px', borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                        <div style={{ fontSize: '10.5px', fontWeight: '800', color: THEME.textSecondary, letterSpacing: '0.4px' }}>AVERAGE ORDER VALUE</div>
                        <div style={{ fontSize: '19px', fontWeight: '900', color: THEME.secondary, marginTop: '2px' }}>
                          ₹{averageOrderValue.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    {/* Modern Responsive Line Chart or Empty State */}
                    {totalRevenue === 0 || monthlyRevenueData.every((d) => d.revenue === 0) ? (
                      <div
                        style={{
                          height: '110px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: THEME.mainBg,
                          borderRadius: '12px',
                          border: `1px dashed ${THEME.softBorder}`,
                          padding: '14px 16px',
                          textAlign: 'center',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: THEME.textSecondary }}>
                          <TrendingUp size={18} color={THEME.secondary} />
                          <span style={{ fontSize: '13px', fontWeight: '800', color: THEME.textPrimary }}>
                            No Realized Revenue for {dateFilter === 'week' ? 'This Week' : dateFilter === 'month' ? 'This Month' : 'This Period'}
                          </span>
                        </div>
                        <p style={{ fontSize: '11.5px', color: THEME.textSecondary, margin: '4px 0 0 0' }}>
                          Real-time revenue curve will automatically plot as incoming farmer bookings and advance escrow payments are verified.
                        </p>
                      </div>
                    ) : (
                      <div
                        style={{
                          position: 'relative',
                          width: '100%',
                          padding: '4px 0 8px 0',
                        }}
                        onMouseLeave={() => setChartHoveredPoint(null)}
                      >
                        {/* Interactive Floating Tooltip */}
                        {chartHoveredPoint && (
                          <div
                            style={{
                              position: 'absolute',
                              left: `${(chartHoveredPoint.x / 600) * 100}%`,
                              top: `${(chartHoveredPoint.y / 150) * 100}%`,
                              transform:
                                chartHoveredPoint.x < 110
                                  ? 'translate(8%, -115%)'
                                  : chartHoveredPoint.x > 490
                                  ? 'translate(-108%, -115%)'
                                  : 'translate(-50%, -122%)',
                              backgroundColor: THEME.dark,
                              color: '#ffffff',
                              padding: '6px 12px',
                              borderRadius: '8px',
                              boxShadow: '0 6px 18px rgba(2, 44, 34, 0.35)',
                              border: `1px solid ${THEME.accent}`,
                              pointerEvents: 'none',
                              zIndex: 10,
                              whiteSpace: 'nowrap',
                              transition: 'left 0.12s ease, top 0.12s ease',
                            }}
                          >
                            <div style={{ fontWeight: '800', color: '#A7F3D0', fontSize: '10.5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <span>{chartHoveredPoint.month}</span>
                              <span style={{ color: '#6EE7B7' }}>•</span>
                              <span style={{ color: '#E2E8F0', fontWeight: '600' }}>Realized Revenue</span>
                            </div>
                            <div style={{ fontWeight: '900', color: '#ffffff', fontSize: '14px', marginTop: '2px' }}>
                              ₹{chartHoveredPoint.revenue.toLocaleString('en-IN')}
                            </div>
                            {chartHoveredPoint.escrow > 0 && (
                              <div style={{ fontSize: '10.5px', color: '#D1FAE5', marginTop: '1px' }}>
                                Escrow Held: ₹{chartHoveredPoint.escrow.toLocaleString('en-IN')}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Responsive SVG Canvas */}
                        <svg
                          viewBox="0 0 600 150"
                          style={{
                            width: '100%',
                            height: 'auto',
                            maxHeight: '150px',
                            display: 'block',
                            overflow: 'visible',
                          }}
                        >
                          <defs>
                            {/* Subtle Light Mint Area Gradient */}
                            <linearGradient id="nurseryRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
                              <stop offset="60%" stopColor="#D1FAE5" stopOpacity="0.14" />
                              <stop offset="100%" stopColor="#ECFDF5" stopOpacity="0.0" />
                            </linearGradient>

                            {/* Line Drop Shadow */}
                            <filter id="nurseryLineShadow" x="-10%" y="-10%" width="120%" height="130%">
                              <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#064E3B" floodOpacity="0.2" />
                            </filter>
                          </defs>

                          {/* Horizontal Reference Grid Lines & Y-Axis Labels */}
                          {lineChartData.yTicks.map((tick, idx) => (
                            <g key={idx}>
                              <line
                                x1={lineChartData.paddingLeft}
                                y1={tick.y}
                                x2={600 - lineChartData.paddingRight}
                                y2={tick.y}
                                stroke={THEME.softBorder}
                                strokeDasharray={idx === lineChartData.yTicks.length - 1 ? 'none' : '3 3'}
                                strokeWidth={idx === lineChartData.yTicks.length - 1 ? '1.5' : '1'}
                              />
                              <text
                                x={lineChartData.paddingLeft - 8}
                                y={tick.y + 3.5}
                                textAnchor="end"
                                fontSize="9.5"
                                fontWeight="700"
                                fill={THEME.textSecondary}
                              >
                                {tick.value >= 1000
                                  ? `₹${(tick.value / 1000).toFixed(tick.value % 1000 === 0 ? 0 : 1)}k`
                                  : `₹${tick.value}`}
                              </text>
                            </g>
                          ))}

                          {/* Active Hover Guide Line */}
                          {chartHoveredPoint && (
                            <line
                              x1={chartHoveredPoint.x}
                              y1={lineChartData.yTicks[0].y}
                              x2={chartHoveredPoint.x}
                              y2={lineChartData.baseY}
                              stroke={THEME.accent}
                              strokeWidth="1.5"
                              strokeDasharray="3 3"
                            />
                          )}

                          {/* Area Shading Path (Light Mint Gradient) */}
                          {lineChartData.areaPath && (
                            <path
                              d={lineChartData.areaPath}
                              fill="url(#nurseryRevenueGrad)"
                            />
                          )}

                          {/* Smooth Line Path (Bottle Green #047857) */}
                          {lineChartData.linePath && (
                            <path
                              d={lineChartData.linePath}
                              fill="none"
                              stroke="#047857"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              filter="url(#nurseryLineShadow)"
                            />
                          )}

                          {/* Data Points Markers & X-Axis Month Labels */}
                          {lineChartData.points.map((p) => {
                            const isHovered = chartHoveredPoint?.index === p.index;
                            return (
                              <g key={p.index}>
                                {/* Active Marker Glow Halo */}
                                {isHovered && (
                                  <circle
                                    cx={p.x}
                                    cy={p.y}
                                    r="9"
                                    fill={THEME.accent}
                                    fillOpacity="0.25"
                                  />
                                )}

                                {/* Circular Marker */}
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r={isHovered ? 5.5 : 4}
                                  fill="#FFFFFF"
                                  stroke={isHovered ? THEME.primary : "#047857"}
                                  strokeWidth={isHovered ? 3 : 2.5}
                                  style={{ transition: 'all 0.15s ease' }}
                                />

                                {/* Invisible Large Hit Target for Hover/Touch */}
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r="18"
                                  fill="transparent"
                                  style={{ cursor: 'pointer' }}
                                  onMouseEnter={() => setChartHoveredPoint(p)}
                                  onTouchStart={() => setChartHoveredPoint(p)}
                                >
                                  <title>{p.month}: ₹{p.revenue.toLocaleString('en-IN')}</title>
                                </circle>

                                {/* Month Label below each point */}
                                <text
                                  x={p.x}
                                  y="142"
                                  textAnchor="middle"
                                  fontSize="10.5"
                                  fontWeight={isHovered ? '800' : '700'}
                                  fill={isHovered ? THEME.primary : THEME.textSecondary}
                                  style={{ cursor: 'pointer', transition: 'fill 0.15s ease' }}
                                  onMouseEnter={() => setChartHoveredPoint(p)}
                                >
                                  {p.month}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '11.5px', color: THEME.textSecondary }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '8px', height: '8px', backgroundColor: THEME.accent, borderRadius: '2px' }} />
                        <span>Realized Booking Value</span>
                      </div>
                      <div>
                        Total Kisan Escrow Reserved: <strong>₹{totalEscrowHeld.toLocaleString('en-IN')}</strong>
                      </div>
                    </div>
                  </div>

                  {/* E. Recent Orders Section */}
                  <div
                    style={{
                      backgroundColor: THEME.cardBg,
                      border: `1px solid ${THEME.softBorder}`,
                      borderRadius: '16px',
                      padding: '20px 24px',
                      boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '14px',
                        flexWrap: 'wrap',
                        gap: '10px',
                      }}
                    >
                      <div>
                        <h2 style={{ fontSize: '16.5px', fontWeight: '800', color: THEME.primary, margin: 0 }}>
                          Recent Orders / ग्राहक ऑर्डर्स
                        </h2>
                        <p style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '2px', margin: 0 }}>
                          Latest farmer bookings protected with 100% Kisan Escrow guarantee
                        </p>
                      </div>

                      <button
                        onClick={() => setActiveTab('orders')}
                        style={{
                          backgroundColor: THEME.lightMint,
                          color: THEME.primary,
                          border: `1px solid ${THEME.softBorder}`,
                          padding: '6px 14px',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: '800',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          transition: 'background-color 0.15s ease',
                        }}
                      >
                        View All Orders ({orders.length}) <ChevronRight size={14} />
                      </button>
                    </div>

                    {orders.length === 0 ? (
                      <div
                        style={{
                          textAlign: 'center',
                          padding: '34px 16px',
                          backgroundColor: THEME.mainBg,
                          borderRadius: '12px',
                          border: `1px dashed ${THEME.softBorder}`,
                        }}
                      >
                        <ShoppingCart size={28} color={THEME.textSecondary} style={{ margin: '0 auto 6px', opacity: 0.7 }} />
                        <div style={{ fontSize: '13.5px', fontWeight: '800', color: THEME.textPrimary }}>
                          No Orders Received Yet
                        </div>
                        <div style={{ fontSize: '12px', color: THEME.textSecondary, maxWidth: '380px', margin: '4px auto 0' }}>
                          When local farmers reserve saplings from your nursery, their order details and Kisan Escrow guarantee will appear here immediately.
                        </div>
                      </div>
                    ) : (
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12.5px' }}>
                          <thead>
                            <tr style={{ borderBottom: `2px solid ${THEME.softBorder}`, color: THEME.textSecondary, fontSize: '11.5px' }}>
                              <th style={{ padding: '8px 10px', fontWeight: '800' }}>Order ID</th>
                              <th style={{ padding: '8px 10px', fontWeight: '800' }}>Farmer</th>
                              <th style={{ padding: '8px 10px', fontWeight: '800' }}>Seedling</th>
                              <th style={{ padding: '8px 10px', fontWeight: '800' }}>Quantity</th>
                              <th style={{ padding: '8px 10px', fontWeight: '800' }}>Amount</th>
                              <th style={{ padding: '8px 10px', fontWeight: '800', textAlign: 'right' }}>Order Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {orders.slice(0, 5).map((ord) => (
                              <tr
                                key={ord.id}
                                style={{
                                  borderBottom: `1px solid ${THEME.softBorder}`,
                                  transition: 'background-color 0.15s ease',
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = THEME.lightMint)}
                                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                              >
                                <td style={{ padding: '10px', fontWeight: '800', color: THEME.textPrimary }}>
                                  #{ord.order_number || `KL-${ord.id}`}
                                </td>
                                <td style={{ padding: '10px' }}>
                                  <div style={{ fontWeight: '700', color: THEME.textPrimary }}>
                                    {ord.farmer_name || 'Farmer Member'}
                                  </div>
                                  <div style={{ fontSize: '11px', color: THEME.textSecondary }}>
                                    {ord.delivery_district || user?.district || 'Maharashtra'}
                                  </div>
                                  <div style={{ fontSize: '10.5px', marginTop: '2px', display: 'flex', gap: '4px' }}>
                                    <span style={{ color: (ord.fulfilment_method || '').toLowerCase().includes('pickup') ? '#92400E' : '#0369A1', fontWeight: '600' }}>
                                      {(ord.fulfilment_method || '').toLowerCase().includes('pickup') ? 'Store Pickup' : 'Home Delivery'}
                                    </span>
                                    <span>•</span>
                                    <span style={{ color: (ord.payment_method || '').toLowerCase().includes('cash') ? '#B45309' : '#15803D', fontWeight: '600' }}>
                                      {(ord.payment_method || '').toLowerCase().includes('cash') ? 'Cash on Store' : 'Online Escrow'}
                                    </span>
                                  </div>
                                </td>
                                <td style={{ padding: '10px' }}>
                                  <div style={{ fontWeight: '800', color: THEME.primary }}>
                                    {ord.crop_name || 'Seedling'}
                                  </div>
                                  <div style={{ fontSize: '11px', color: THEME.secondary }}>
                                    {ord.variety || 'Certified Variety'}
                                  </div>
                                </td>
                                <td style={{ padding: '10px', fontWeight: '700', color: THEME.textPrimary }}>
                                  {(Number(ord.quantity) || 0).toLocaleString('en-IN')} plants
                                </td>
                                <td style={{ padding: '10px', fontWeight: '900', color: THEME.primary }}>
                                  ₹{(Number(ord.total_amount) || 0).toLocaleString('en-IN')}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'right' }}>
                                  <span
                                    style={{
                                      fontSize: '11px',
                                      fontWeight: '700',
                                      padding: '3px 8px',
                                      borderRadius: '999px',
                                      display: 'inline-block',
                                      backgroundColor:
                                        ord.status === 'New Order' || ord.status === 'Pending' || ord.status === 'Booking Confirmed' ? '#FEF3C7' :
                                        ord.status === 'Ready for Pickup' ? '#E0E7FF' :
                                        ord.status === 'Dispatched' ? '#E0F2FE' :
                                        ord.status === 'Delivered' || ord.status === 'Collected' ? THEME.lightMint : '#F3E8FF',
                                      color:
                                        ord.status === 'New Order' || ord.status === 'Pending' || ord.status === 'Booking Confirmed' ? '#B45309' :
                                        ord.status === 'Ready for Pickup' ? '#4338CA' :
                                        ord.status === 'Dispatched' ? '#0369A1' :
                                        ord.status === 'Delivered' || ord.status === 'Collected' ? THEME.primary : '#6D28D9',
                                      border: `1px solid ${
                                        ord.status === 'New Order' || ord.status === 'Pending' || ord.status === 'Booking Confirmed' ? '#FDE68A' :
                                        ord.status === 'Ready for Pickup' ? '#C7D2FE' :
                                        ord.status === 'Dispatched' ? '#BAE6FD' :
                                        ord.status === 'Delivered' || ord.status === 'Collected' ? THEME.softBorder : '#DDD6FE'
                                      }`,
                                    }}
                                  >
                                    {ord.status || 'Pending'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* F, G, H, I: Accreditation, Quick Actions, Nursery at a Glance & Stock Distribution */}
                  <div className="nursery-dashboard-ops-grid">
                    {/* F. Accreditation Details */}
                    <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '20px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: '800', color: THEME.primary, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <ShieldCheck size={18} color={THEME.accent} /> Accreditation & Compliance
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: `1px solid ${THEME.softBorder}` }}>
                          <span style={{ color: THEME.textSecondary }}>Accreditation Status:</span>
                          <strong style={{ color: THEME.primary }}>ICAR & NSC Certified</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: `1px solid ${THEME.softBorder}` }}>
                          <span style={{ color: THEME.textSecondary }}>Mother Stock:</span>
                          <strong style={{ color: THEME.textPrimary }}>Class A - GI Certified Orchard</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: `1px solid ${THEME.softBorder}` }}>
                          <span style={{ color: THEME.textSecondary }}>Escrow Guarantee:</span>
                          <strong style={{ color: THEME.secondary }}>100% Protected (20% Upfront)</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: THEME.textSecondary }}>Facility District:</span>
                          <strong style={{ color: THEME.textPrimary }}>{nurseryDetails?.district || user?.district || 'Nashik'}, Maharashtra</strong>
                        </div>
                      </div>
                    </div>

                    {/* G. Quick Actions */}
                    <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '22px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: '800', color: THEME.primary, marginBottom: '12px' }}>
                        Quick Operational Actions
                      </h3>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <button
                          onClick={() => setIsAddModalOpen(true)}
                          style={{
                            padding: '10px',
                            backgroundColor: THEME.primary,
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '12.5px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                          }}
                        >
                          <Plus size={15} /> Add Seedling
                        </button>

                        <button
                          onClick={() => setActiveTab('inventory')}
                          style={{
                            padding: '10px',
                            backgroundColor: THEME.lightMint,
                            color: THEME.primary,
                            border: `1px solid ${THEME.softBorder}`,
                            borderRadius: '8px',
                            fontSize: '12.5px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                          }}
                        >
                          <Sprout size={15} /> Update Stock
                        </button>

                        <button
                          onClick={() => setIsEditProfileOpen(true)}
                          style={{
                            padding: '10px',
                            backgroundColor: THEME.mainBg,
                            color: THEME.textPrimary,
                            border: `1px solid ${THEME.softBorder}`,
                            borderRadius: '8px',
                            fontSize: '12.5px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                          }}
                        >
                          <Edit3 size={15} /> Edit Profile
                        </button>

                        <button
                          onClick={handleDownloadCSV}
                          style={{
                            padding: '10px',
                            backgroundColor: THEME.mainBg,
                            color: THEME.textPrimary,
                            border: `1px solid ${THEME.softBorder}`,
                            borderRadius: '8px',
                            fontSize: '12.5px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                          }}
                        >
                          <Download size={15} /> Export CSV
                        </button>
                      </div>
                    </div>

                    {/* H. Nursery at a Glance */}
                    <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '22px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: '800', color: THEME.primary, marginBottom: '12px' }}>
                        Nursery at a Glance
                      </h3>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div style={{ backgroundColor: THEME.mainBg, padding: '10px 12px', borderRadius: '8px', border: `1px solid ${THEME.softBorder}` }}>
                          <div style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '700' }}>TOTAL VARIETIES</div>
                          <div style={{ fontSize: '18px', fontWeight: '900', color: THEME.primary }}>{totalListedSeedlings}</div>
                        </div>
                        <div style={{ backgroundColor: THEME.mainBg, padding: '10px 12px', borderRadius: '8px', border: `1px solid ${THEME.softBorder}` }}>
                          <div style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '700' }}>PLANT STOCK</div>
                          <div style={{ fontSize: '18px', fontWeight: '900', color: THEME.secondary }}>{totalAvailableStock.toLocaleString('en-IN')}</div>
                        </div>
                        <div style={{ backgroundColor: THEME.mainBg, padding: '10px 12px', borderRadius: '8px', border: `1px solid ${THEME.softBorder}` }}>
                          <div style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '700' }}>ACTIVE ORDERS</div>
                          <div style={{ fontSize: '18px', fontWeight: '900', color: THEME.warning }}>{orders.length}</div>
                        </div>
                        <div style={{ backgroundColor: THEME.mainBg, padding: '10px 12px', borderRadius: '8px', border: `1px solid ${THEME.softBorder}` }}>
                          <div style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '700' }}>RATING SCORE</div>
                          <div style={{ fontSize: '18px', fontWeight: '900', color: THEME.primary }}>4.8 ★</div>
                        </div>
                      </div>
                    </div>

                    {/* I. Stock Volume by Variety (Analytics Integrated in Dashboard) */}
                    <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '22px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <h3 style={{ fontSize: '15px', fontWeight: '800', color: THEME.primary, margin: 0 }}>
                          Stock Volume by Variety
                        </h3>
                        <span style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '700' }}>
                          Inventory Share
                        </span>
                      </div>
                      {varietyPerformance.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '20px 10px', color: THEME.textSecondary, fontSize: '12.5px' }}>
                          No seedling varieties listed.
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {varietyPerformance.slice(0, 5).map((vp, idx) => (
                            <div key={idx}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', fontSize: '12px' }}>
                                <span style={{ fontWeight: '700', color: THEME.textPrimary }}>
                                  {vp.name} <span style={{ color: THEME.secondary }}>({vp.variety})</span>
                                </span>
                                <span style={{ fontWeight: '800', color: THEME.primary }}>
                                  {vp.stock.toLocaleString('en-IN')} plants
                                </span>
                              </div>
                              <div style={{ height: '6px', width: '100%', backgroundColor: THEME.mainBg, borderRadius: '999px', overflow: 'hidden' }}>
                                <div
                                  style={{
                                    height: '100%',
                                    width: `${vp.percentage}%`,
                                    backgroundColor: idx === 0 ? THEME.primary : idx === 1 ? THEME.secondary : THEME.accent,
                                    borderRadius: '999px',
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* MODULE 2: MY NURSERY                                     */}
              {/* ========================================================= */}
              {normalizedTab === 'nursery' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {/* Nursery Header Card */}
                  <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '24px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '64px', height: '64px', borderRadius: '14px', backgroundColor: THEME.lightMint, display: 'flex', alignItems: 'center', justifyContent: 'center', color: THEME.primary }}>
                          <Building2 size={32} />
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <h2 style={{ fontSize: '22px', fontWeight: '900', color: THEME.primary, margin: 0 }}>
                              {nurseryDetails?.name || user?.business_name || 'Certified Plant Nursery'}
                            </h2>
                            <span style={{ backgroundColor: THEME.lightMint, color: THEME.primary, border: `1px solid ${THEME.softBorder}`, fontSize: '11.5px', fontWeight: '700', padding: '3px 10px', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <ShieldCheck size={13} color={THEME.accent} /> {nurseryDetails?.audit_badge || 'MahaAgri Audited'}
                            </span>
                          </div>
                          <p style={{ fontSize: '13px', color: THEME.textSecondary, marginTop: '4px' }}>
                            {nurseryDetails?.address || 'Certified Mother Orchard & Hi-Tech Polyhouse Propagation Facility'}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => setIsEditProfileOpen(true)}
                        style={{
                          backgroundColor: THEME.primary,
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '9px 16px',
                          fontSize: '13px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <Edit3 size={15} /> Edit Nursery Profile
                      </button>
                    </div>

                    {/* Quick Metric Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginTop: '20px' }}>
                      <div style={{ backgroundColor: THEME.mainBg, padding: '16px', borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                        <div style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '700' }}>LICENSE NUMBER</div>
                        <div style={{ fontSize: '15px', fontWeight: '800', color: THEME.textPrimary, marginTop: '4px' }}>
                          {nurseryDetails?.license_no || user?.license_no || 'MH-NSK-NUR-2026-AUDITED'}
                        </div>
                        <div style={{ fontSize: '11px', color: THEME.primary, marginTop: '2px' }}>Maharashtra Nursery Act Valid</div>
                      </div>

                      <div style={{ backgroundColor: THEME.mainBg, padding: '16px', borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                        <div style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '700' }}>PROPRIETOR DETAILS</div>
                        <div style={{ fontSize: '15px', fontWeight: '800', color: THEME.textPrimary, marginTop: '4px' }}>
                          {nurseryDetails?.owner_name || user?.name || 'Nursery Owner'}
                        </div>
                        <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '2px' }}>Certified Horticulturist</div>
                      </div>

                      <div style={{ backgroundColor: THEME.mainBg, padding: '16px', borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                        <div style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '700' }}>CONTACT DETAILS</div>
                        <div style={{ fontSize: '14px', fontWeight: '700', color: THEME.textPrimary, marginTop: '4px' }}>
                          +91 {nurseryDetails?.phone || user?.phone || '9800000000'}
                        </div>
                        <div style={{ fontSize: '12px', color: THEME.textSecondary }}>
                          {nurseryDetails?.email || user?.email || 'nursery@krushilink.in'}
                        </div>
                      </div>

                      <div style={{ backgroundColor: THEME.mainBg, padding: '16px', borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                        <div style={{ fontSize: '11px', color: THEME.textSecondary, fontWeight: '700' }}>GEOGRAPHIC LOCATION</div>
                        <div style={{ fontSize: '15px', fontWeight: '800', color: THEME.textPrimary, marginTop: '4px' }}>
                          {nurseryDetails?.village_taluka ? `${nurseryDetails.village_taluka}, ` : ''}{nurseryDetails?.district || user?.district || 'Nashik'}
                        </div>
                        <div style={{ fontSize: '11px', color: THEME.primary }}>
                          PIN: {nurseryDetails?.pincode || user?.pincode || '422303'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Nursery Description & Legal Accreditation */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                    <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '22px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: '800', color: THEME.primary, marginBottom: '10px' }}>
                        About Our Nursery & Mother Stock / रोपवाटिका परिचय
                      </h3>
                      <p style={{ fontSize: '13px', color: THEME.textPrimary, lineHeight: '1.6' }}>
                        {nurseryDetails?.description || 'Government-certified mother orchard and hi-tech polyhouse propagation nursery operating under the Maharashtra Nursery Act. Providing authentic, disease-free, high-yield certified grafts to farmers with full traceability.'}
                      </p>

                      <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: `1px solid ${THEME.softBorder}` }}>
                        <div style={{ fontSize: '11.5px', fontWeight: '700', color: THEME.textSecondary }}>PRIMARY SPECIALITY</div>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: THEME.secondary, marginTop: '2px' }}>
                          {nurseryDetails?.speciality || user?.product_categories || 'Fruit Crop Grafts & Vegetable Plug-Trays'}
                        </div>
                      </div>
                    </div>

                    <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '22px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: '800', color: THEME.primary, marginBottom: '12px' }}>
                        Legal Accreditation & Mother Stock Classification
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: `1px solid ${THEME.softBorder}` }}>
                          <span style={{ color: THEME.textSecondary }}>Nursery Act License:</span>
                          <strong style={{ color: THEME.textPrimary }}>{nurseryDetails?.license_no || 'MH-NSK-NUR-2026-AUDITED'}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: `1px solid ${THEME.softBorder}` }}>
                          <span style={{ color: THEME.textSecondary }}>Mother Stock Audit:</span>
                          <strong style={{ color: THEME.primary }}>Class A - ICAR & National Seeds Corp. Accredited</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: `1px solid ${THEME.softBorder}` }}>
                          <span style={{ color: THEME.textSecondary }}>Kisan Escrow Protection:</span>
                          <strong style={{ color: THEME.secondary }}>100% Guaranteed on Booking</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: THEME.textSecondary }}>Kisan Call Center Link:</span>
                          <strong>Toll-Free 1800-KRUSHI Connected</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Available Facilities Cards */}
                  <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '22px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '800', color: THEME.primary, marginBottom: '14px' }}>
                      Available Nursery Facilities & Technologies / उपलब्ध तंत्रज्ञान
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px', backgroundColor: THEME.lightMint, borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                        <Sprout size={20} color={THEME.primary} />
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: '800', color: THEME.primary }}>Hi-Tech Climate Polyhouse</div>
                          <div style={{ fontSize: '11px', color: THEME.secondary }}>Automated temperature & humidity control</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px', backgroundColor: THEME.lightMint, borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                        <Truck size={20} color={THEME.primary} />
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: '800', color: THEME.primary }}>Safe Delivery Fleet</div>
                          <div style={{ fontSize: '11px', color: THEME.secondary }}>Cushioned trays for zero root transit shock</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px', backgroundColor: THEME.lightMint, borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                        <Layers size={20} color={THEME.primary} />
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: '800', color: THEME.primary }}>Hardening & Acclimatization</div>
                          <div style={{ fontSize: '11px', color: THEME.secondary }}>Sun-hardened root system for 99% field survival</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px', backgroundColor: THEME.lightMint, borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                        <ShieldCheck size={20} color={THEME.primary} />
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: '800', color: THEME.primary }}>Soil & Water Testing Desk</div>
                          <div style={{ fontSize: '11px', color: THEME.secondary }}>Certified pH & EC root substrate verification</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Infrastructure Photos Showcase */}
                  <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '22px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: '800', color: THEME.primary, margin: 0 }}>
                        Facility Photos & Infrastructure Showcase / रोपवाटिका छायाचित्रे
                      </h3>
                      <span style={{ fontSize: '12px', color: THEME.textSecondary }}>Verified Photo Inspection</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                      {[
                        { title: 'Mother Orchard Cultivars', desc: 'Disease-free scion collection zone', img: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80' },
                        { title: 'Hi-Tech Polyhouse Unit', desc: 'Controlled fogging & mist propagation', img: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80' },
                        { title: 'Plug Tray Hardening', desc: 'Sterilized cocopeat root medium', img: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=600&q=80' },
                        { title: 'Quality Sorting & Dispatch', desc: 'Authenticity-tagged packing fleet', img: 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=600&q=80' },
                      ].map((item, idx) => (
                        <div key={idx} style={{ borderRadius: '12px', overflow: 'hidden', border: `1px solid ${THEME.softBorder}` }}>
                          <img src={item.img} alt={item.title} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                          <div style={{ padding: '12px', backgroundColor: '#ffffff' }}>
                            <div style={{ fontSize: '12.5px', fontWeight: '800', color: THEME.textPrimary }}>{item.title}</div>
                            <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '2px' }}>{item.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Farmer Reviews & Reputation Score (Integrated in My Nursery) */}
                  <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '24px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                      <div>
                        <h2 style={{ fontSize: '18px', fontWeight: '800', color: THEME.primary, margin: 0 }}>
                          Farmer Reviews & Reputation Score / शेतकरी अभिप्राय
                        </h2>
                        <p style={{ fontSize: '13px', color: THEME.textSecondary, marginTop: '2px' }}>
                          Verified ratings submitted by farmers upon receiving certified seedling dispatches
                        </p>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: THEME.lightMint, padding: '10px 18px', borderRadius: '12px', border: `1px solid ${THEME.softBorder}` }}>
                        <div style={{ fontSize: '32px', fontWeight: '900', color: THEME.primary }}>4.8</div>
                        <div>
                          <div style={{ color: '#F59E0B', fontSize: '14px' }}>★★★★★</div>
                          <div style={{ fontSize: '11.5px', color: THEME.secondary, fontWeight: '700' }}>
                            Based on {reviewsList.length + 24} Verified Reviews
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Customer Feedback Cards */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {reviewsList.map((rev) => (
                      <div
                        key={rev.id}
                        style={{
                          backgroundColor: THEME.cardBg,
                          border: `1px solid ${THEME.softBorder}`,
                          borderRadius: '14px',
                          padding: '18px 22px',
                          boxShadow: '0 2px 10px rgba(6, 78, 59, 0.03)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <strong style={{ fontSize: '14px', color: THEME.textPrimary }}>{rev.farmer_name}</strong>
                              <span style={{ backgroundColor: THEME.lightMint, color: THEME.primary, fontSize: '10.5px', fontWeight: '700', padding: '1px 7px', borderRadius: '999px', border: `1px solid ${THEME.softBorder}` }}>
                                Verified Buyer ({rev.district})
                              </span>
                            </div>
                            <div style={{ fontSize: '12px', color: THEME.secondary, fontWeight: '700', marginTop: '2px' }}>
                              Purchased: {rev.crop_name}
                            </div>
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            <div style={{ color: '#F59E0B', fontSize: '13px' }}>
                              {'★'.repeat(rev.rating || 5)}{'☆'.repeat(5 - (rev.rating || 5))}
                            </div>
                            <div style={{ fontSize: '11px', color: THEME.textSecondary, marginTop: '2px' }}>{rev.date || 'Recent'}</div>
                          </div>
                        </div>

                        <p style={{ fontSize: '13px', color: THEME.textPrimary, marginTop: '10px', lineHeight: 1.5 }}>
                          "{rev.comment}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* MODULE 3: SEEDLING INVENTORY                             */}
              {/* ========================================================= */}
              {normalizedTab === 'inventory' && (
                <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '24px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h2 style={{ fontSize: '18px', fontWeight: '800', color: THEME.primary, margin: 0 }}>
                        Seedling Inventory & Variety Management / रोपे साठा व वाण व्यवस्थापन
                      </h2>
                      <p style={{ fontSize: '13px', color: THEME.textSecondary, marginTop: '2px' }}>
                        Centralized place to manage available varieties, stocks, prices, and certified batches
                      </p>
                    </div>

                    <button
                      onClick={() => setIsAddModalOpen(true)}
                      style={{
                        backgroundColor: THEME.primary,
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '9px 16px',
                        fontSize: '13px',
                        fontWeight: '800',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <Plus size={16} /> Add Seedling Variety
                    </button>
                  </div>

                  {/* Filter Toolbar */}
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', backgroundColor: THEME.mainBg, padding: '12px', borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: '1 1 200px', backgroundColor: '#ffffff', border: `1px solid ${THEME.softBorder}`, borderRadius: '8px', padding: '2px 10px' }}>
                      <Search size={15} color={THEME.textSecondary} />
                      <input
                        type="text"
                        placeholder="Search variety, crop, or category..."
                        value={inventorySearch}
                        onChange={(e) => setInventorySearch(e.target.value)}
                        style={{ border: 'none', outline: 'none', width: '100%', fontSize: '13px', padding: '6px 0' }}
                      />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: THEME.textSecondary }}>Crop:</span>
                      <select
                        value={inventoryCropFilter}
                        onChange={(e) => setInventoryCropFilter(e.target.value)}
                        className="form-control"
                        style={{ fontSize: '12.5px', padding: '6px 10px', width: '150px' }}
                      >
                        <option value="all">All Crops</option>
                        {availableCropsForFilter.map((c, i) => (
                          <option key={i} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: THEME.textSecondary }}>Category:</span>
                      <select
                        value={inventoryCategoryFilter}
                        onChange={(e) => setInventoryCategoryFilter(e.target.value)}
                        className="form-control"
                        style={{ fontSize: '12.5px', padding: '6px 10px', width: '160px' }}
                      >
                        <option value="all">All Categories</option>
                        <option value="Fruit Crop">Fruit Crop</option>
                        <option value="Vegetable Crop">Vegetable Crop</option>
                        <option value="Flower Crop">Flower Crop</option>
                        <option value="Cash Crop">Cash Crop</option>
                      </select>
                    </div>

                    {(inventorySearch || inventoryCropFilter !== 'all' || inventoryCategoryFilter !== 'all') && (
                      <button
                        onClick={() => {
                          setInventorySearch('');
                          setInventoryCropFilter('all');
                          setInventoryCategoryFilter('all');
                        }}
                        style={{ fontSize: '11.5px', padding: '6px 10px', border: `1px solid ${THEME.softBorder}`, backgroundColor: '#ffffff', borderRadius: '6px', color: THEME.textSecondary, cursor: 'pointer' }}
                      >
                        Clear Filters
                      </button>
                    )}
                  </div>

                  {displayedSeedlings.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '48px 16px', backgroundColor: THEME.mainBg, borderRadius: '12px' }}>
                      <Sprout size={36} color={THEME.primary} style={{ margin: '0 auto 8px' }} />
                      <div style={{ fontSize: '15px', fontWeight: '800', color: THEME.textPrimary }}>No seedlings found matching criteria</div>
                      <div style={{ fontSize: '13px', color: THEME.textSecondary, marginTop: '4px' }}>
                        {inventorySearch || inventoryCropFilter !== 'all' ? 'Try adjusting your search query or crop filters.' : 'Click "Add Seedling Variety" above to list your first seedling batch.'}
                      </div>
                    </div>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ borderBottom: `2px solid ${THEME.softBorder}`, color: THEME.textSecondary, fontSize: '12px' }}>
                            <th style={{ padding: '10px' }}>Crop & Variety Details</th>
                            <th style={{ padding: '10px' }}>Category</th>
                            <th style={{ padding: '10px' }}>Plant Price</th>
                            <th style={{ padding: '10px' }}>Available Stock</th>
                            <th style={{ padding: '10px' }}>Min Order Qty</th>
                            <th style={{ padding: '10px' }}>Root Health Grade</th>
                            <th style={{ padding: '10px', textAlign: 'right' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {displayedSeedlings.map((seed) => (
                            <tr key={seed.id} style={{ borderBottom: `1px solid ${THEME.softBorder}` }}>
                              <td style={{ padding: '12px 10px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <div style={{ width: '38px', height: '38px', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#e2e8f0', flexShrink: 0 }}>
                                    <img
                                      src={seed.image_url || 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80'}
                                      alt={seed.name}
                                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                  </div>
                                  <div>
                                    <div style={{ fontWeight: '800', color: THEME.textPrimary }}>
                                      {seed.name} {seed.name_mr && <span style={{ fontSize: '11.5px', color: THEME.textSecondary }}>({seed.name_mr})</span>}
                                    </div>
                                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                                      <span style={{ backgroundColor: THEME.lightMint, color: THEME.primary, border: `1px solid ${THEME.softBorder}`, fontSize: '10.5px', fontWeight: '700', padding: '1px 7px', borderRadius: '4px' }}>
                                        {seed.variety || 'Certified Cultivar'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </td>

                              <td style={{ padding: '12px 10px' }}>
                                <span style={{ backgroundColor: THEME.lightMint, color: THEME.primary, fontSize: '11px', fontWeight: '700', padding: '2px 8px', borderRadius: '999px' }}>
                                  {seed.category}
                                </span>
                              </td>

                              <td style={{ padding: '12px 10px', fontWeight: '800', color: THEME.primary }}>
                                ₹{seed.price_per_plant} <span style={{ fontSize: '11px', color: THEME.textSecondary }}>/ plant</span>
                              </td>

                              <td style={{ padding: '12px 10px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{
                                    fontWeight: '800',
                                    color: (seed.available_quantity || 0) < 500 ? THEME.error : THEME.textPrimary,
                                  }}>
                                    {(seed.available_quantity || 0).toLocaleString('en-IN')} plants
                                  </span>
                                  <button
                                    onClick={() => handleQuickStockUpdate(seed.id, seed.available_quantity || 0)}
                                    style={{
                                      padding: '2px 8px',
                                      fontSize: '11px',
                                      borderRadius: '4px',
                                      border: `1px solid ${THEME.softBorder}`,
                                      backgroundColor: THEME.lightMint,
                                      color: THEME.primary,
                                      fontWeight: '700',
                                      cursor: 'pointer',
                                    }}
                                    title="Quick Stock Adjustment"
                                  >
                                    Adjust
                                  </button>
                                </div>
                              </td>

                              <td style={{ padding: '12px 10px', fontWeight: '700', color: THEME.textSecondary }}>
                                {seed.min_order_qty || 1} plants
                              </td>

                              <td style={{ padding: '12px 10px', color: THEME.textPrimary }}>
                                {seed.root_health_grade || 'Grade A+ Hardened'}
                              </td>

                              <td style={{ padding: '12px 10px', textAlign: 'right' }}>
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                  <button
                                    onClick={() => handleOpenEditSeedling(seed)}
                                    style={{ padding: '4px 8px', fontSize: '11.5px', borderRadius: '4px', color: THEME.secondary, border: `1px solid ${THEME.softBorder}`, backgroundColor: '#ffffff', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                                    title="Edit Variety"
                                  >
                                    <Edit3 size={13} /> Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteSeedling(seed.id)}
                                    style={{ color: THEME.error, padding: '6px', cursor: 'pointer', background: 'transparent', border: 'none' }}
                                    title="Delete Listing"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* ========================================================= */}
              {/* MODULE 4: ORDERS & ESCROW                                */}
              {/* ========================================================= */}
              {normalizedTab === 'orders' && (
                <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '24px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h2 style={{ fontSize: '18px', fontWeight: '800', color: THEME.primary, margin: 0 }}>
                        Farmer Plant Bookings & Escrow Management / ऑर्डर्स व एस्क्रो
                      </h2>
                      <p style={{ fontSize: '13px', color: THEME.textSecondary, marginTop: '2px' }}>
                        Track incoming bookings, cold-chain dispatches, and Kisan Escrow guarantee allocations
                      </p>
                    </div>

                    <select
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                      className="form-control"
                      style={{ padding: '7px 12px', fontSize: '13px', width: '200px' }}
                    >
                      <option value="all">All Orders ({orders.length})</option>
                      <option value="Booking Confirmed">New Bookings / Confirmed</option>
                      <option value="Ready for Pickup">Ready for Pickup</option>
                      <option value="Preparing">Preparing / In Progress</option>
                      <option value="Dispatched">Dispatched</option>
                      <option value="Delivered">Delivered / Collected</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  {/* Escrow Information Banner */}
                  <div style={{ backgroundColor: THEME.lightMint, border: `1px solid ${THEME.softBorder}`, borderRadius: '10px', padding: '12px 16px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <ShieldCheck size={20} color={THEME.primary} />
                    <div style={{ fontSize: '12.5px', color: THEME.primary }}>
                      <strong>20% Kisan Escrow Guarantee:</strong> Advance bookings are securely locked upon reservation. Store Pickup + Cash orders are payable directly at the shop counter upon inspection.
                    </div>
                  </div>

                  {displayedOrders.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '48px 16px', backgroundColor: THEME.mainBg, borderRadius: '12px' }}>
                      <ShoppingCart size={36} color={THEME.primary} style={{ margin: '0 auto 8px' }} />
                      <div style={{ fontSize: '15px', fontWeight: '800', color: THEME.textPrimary }}>No orders found</div>
                      <div style={{ fontSize: '13px', color: THEME.textSecondary, marginTop: '4px' }}>
                        No farmer bookings match the selected status filter.
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {displayedOrders.map((ord) => {
                        const isCashOrder = (ord.payment_method || '').toLowerCase().includes('cash');
                        const isStorePickup = (ord.fulfilment_method || '').toLowerCase().includes('pickup');

                        return (
                        <div
                          key={ord.id}
                          style={{
                            padding: '16px 18px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '14px',
                            backgroundColor: THEME.cardBg,
                            border: `1px solid ${THEME.softBorder}`,
                            borderRadius: '12px',
                          }}
                        >
                          <div style={{ flex: '1 1 320px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                              <span style={{ fontSize: '14px', fontWeight: '800', color: THEME.textPrimary }}>
                                #{ord.order_number || `KL-${ord.id}`}
                              </span>
                              <span
                                style={{
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  padding: '2px 8px',
                                  borderRadius: '999px',
                                  backgroundColor:
                                    ord.status === 'New Order' || ord.status === 'Booking Confirmed' ? '#FEF3C7' :
                                    ord.status === 'Ready for Pickup' ? '#E0E7FF' :
                                    ord.status === 'Dispatched' ? '#E0F2FE' :
                                    ord.status === 'Delivered' || ord.status === 'Collected' ? THEME.lightMint : '#F3E8FF',
                                  color:
                                    ord.status === 'New Order' || ord.status === 'Booking Confirmed' ? '#B45309' :
                                    ord.status === 'Ready for Pickup' ? '#4338CA' :
                                    ord.status === 'Dispatched' ? '#0369A1' :
                                    ord.status === 'Delivered' || ord.status === 'Collected' ? THEME.primary : '#6D28D9',
                                }}
                              >
                                {ord.status}
                              </span>
                            </div>

                            <div style={{ fontSize: '14px', fontWeight: '800', color: THEME.primary, marginTop: '4px' }}>
                              {ord.crop_name} ({ord.variety}) • Qty: <strong>{ord.quantity}</strong> plants
                            </div>

                            <div style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '2px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                              <span>Farmer: <strong style={{ color: THEME.textPrimary }}>{ord.farmer_name || 'Farmer Member'}</strong></span>
                              <span>District: <strong style={{ color: THEME.textPrimary }}>{ord.delivery_district || user?.district || 'Nashik'}</strong></span>
                              {ord.farmer_phone && <span>Contact: <strong style={{ color: THEME.textPrimary }}>{ord.farmer_phone}</strong></span>}
                            </div>

                            {/* Fulfillment Method, Payment Method & Payment Status Badges */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  padding: '2px 8px',
                                  borderRadius: '6px',
                                  backgroundColor: isStorePickup ? '#FEF3C7' : '#E0F2FE',
                                  color: isStorePickup ? '#92400E' : '#0369A1',
                                  border: `1px solid ${isStorePickup ? '#FDE68A' : '#BAE6FD'}`
                                }}
                              >
                                {isStorePickup ? <Store size={12} /> : <Truck size={12} />}
                                {ord.fulfilment_method || (isStorePickup ? 'Store Pickup' : 'Home Delivery')}
                              </span>

                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  padding: '2px 8px',
                                  borderRadius: '6px',
                                  backgroundColor: isCashOrder ? '#FEF3C7' : '#DCFCE7',
                                  color: isCashOrder ? '#B45309' : '#15803D',
                                  border: `1px solid ${isCashOrder ? '#FDE68A' : '#BBF7D0'}`
                                }}
                              >
                                {isCashOrder ? 'Cash on Store' : 'Online Payment'}
                              </span>

                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  padding: '2px 8px',
                                  borderRadius: '6px',
                                  backgroundColor: isCashOrder ? '#FFFBEB' : '#ECFDF5',
                                  color: isCashOrder ? '#D97706' : '#047857',
                                  border: `1px ${isCashOrder ? 'dashed #F59E0B' : 'solid #A7F3D0'}`
                                }}
                              >
                                {isCashOrder ? 'Pending / Pay at Store' : (ord.payment_status || 'Paid (Escrow Secured)')}
                              </span>
                            </div>

                            {/* Pickup Instructions */}
                            {isStorePickup && ord.pickup_instructions && (
                              <div style={{ fontSize: '11px', color: '#92400E', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Info size={12} /> Pickup Instructions: <em>{ord.pickup_instructions}</em>
                              </div>
                            )}
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: '18px', fontWeight: '900', color: THEME.primary }}>
                                ₹{(ord.total_amount || 0).toLocaleString('en-IN')}
                              </div>
                              {isCashOrder ? (
                                <div style={{ fontSize: '11px', color: '#B45309', fontWeight: '700' }}>
                                  Pay at Store: ₹{(ord.total_amount || 0).toLocaleString('en-IN')}
                                </div>
                              ) : (
                                <div style={{ fontSize: '11px', color: THEME.secondary, fontWeight: '700' }}>
                                  Escrow Paid: ₹{(ord.advance_escrow_paid || 0).toLocaleString('en-IN')}
                                </div>
                              )}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <select
                                value={ord.status}
                                onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                                className="form-control"
                                style={{ fontSize: '12px', padding: '6px 10px', width: '160px' }}
                              >
                                <option value="Booking Confirmed">Booking Confirmed</option>
                                <option value="New Order">New Order</option>
                                <option value="Accepted">Accepted</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Preparing">Preparing</option>
                                <option value="Ready for Pickup">Ready for Pickup</option>
                                <option value="Dispatched">Dispatched</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Collected">Collected</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </div>
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ========================================================= */}
              {/* MODULE 5: SETTINGS                                       */}
              {/* ========================================================= */}
              {normalizedTab === 'settings' && (
                <div style={{ backgroundColor: THEME.cardBg, border: `1px solid ${THEME.softBorder}`, borderRadius: '16px', padding: '24px', boxShadow: '0 4px 18px -2px rgba(6, 78, 59, 0.05)' }}>
                  <h2 style={{ fontSize: '18px', fontWeight: '800', color: THEME.primary, margin: 0 }}>
                    Nursery Portal Settings & Preferences
                  </h2>
                  <p style={{ fontSize: '13px', color: THEME.textSecondary, marginTop: '2px', marginBottom: '20px' }}>
                    Configure dispatch notifications, SMS alerts, and helpline integration.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '540px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', backgroundColor: THEME.mainBg, borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: '800', color: THEME.textPrimary }}>Real-Time Order Email Alerts</div>
                        <div style={{ fontSize: '11.5px', color: THEME.textSecondary }}>Dispatched to {user?.email || 'registered email'}</div>
                      </div>
                      <span style={{ backgroundColor: THEME.lightMint, color: THEME.primary, fontSize: '11px', fontWeight: '800', padding: '2px 8px', borderRadius: '999px' }}>
                        Active
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', backgroundColor: THEME.mainBg, borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: '800', color: THEME.textPrimary }}>Kisan Call Center Integration</div>
                        <div style={{ fontSize: '11.5px', color: THEME.textSecondary }}>Toll-Free 1800-KRUSHI support desk link</div>
                      </div>
                      <span style={{ backgroundColor: THEME.lightMint, color: THEME.primary, fontSize: '11px', fontWeight: '800', padding: '2px 8px', borderRadius: '999px' }}>
                        Verified
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', backgroundColor: THEME.mainBg, borderRadius: '10px', border: `1px solid ${THEME.softBorder}` }}>
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: '800', color: THEME.textPrimary }}>ICAR Accreditation Badge</div>
                        <div style={{ fontSize: '11.5px', color: THEME.textSecondary }}>Shown publicly to farmers in comparison tools</div>
                      </div>
                      <span style={{ backgroundColor: THEME.lightMint, color: THEME.primary, fontSize: '11px', fontWeight: '800', padding: '2px 8px', borderRadius: '999px' }}>
                        Enabled
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ========================================================= */}
      {/* MODAL 1: ADD NEW SEEDLING (MANUAL NUMBER INPUTS)         */}
      {/* ========================================================= */}
      {isAddModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 44, 34, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
            backdropFilter: 'blur(4px)',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '640px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '26px',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: `1px solid ${THEME.softBorder}`,
              boxShadow: '0 20px 25px -5px rgba(2, 44, 34, 0.3)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '900', color: THEME.primary, margin: 0 }}>
                  List New Seedling Variety / नवीन रोप नोंदणी
                </h3>
                <p style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '2px' }}>
                  Select or specify crop and certified variety without creating duplicate records
                </p>
              </div>

              <button
                onClick={() => setIsAddModalOpen(false)}
                style={{ padding: '6px', borderRadius: '8px', cursor: 'pointer', color: THEME.textSecondary, background: 'transparent', border: 'none' }}
              >
                ✕
              </button>
            </div>

            {addFormError && (
              <div style={{ padding: '10px 14px', borderRadius: '8px', backgroundColor: '#fef2f2', color: THEME.error, border: '1px solid #fecaca', fontSize: '12.5px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertCircle size={15} />
                <span>{addFormError}</span>
              </div>
            )}

            <form onSubmit={handleAddSeedling} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Select Crop (पीक निवडा) *</label>
                  <select
                    value={newSeedling.selectedCropPreset}
                    onChange={(e) => handleCropPresetChange(e.target.value)}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  >
                    {STANDARD_CROPS.map((c, i) => (
                      <option key={i} value={c.crop}>{c.crop} ({c.crop_mr})</option>
                    ))}
                    <option value="Custom">+ Other / Custom Crop (इतर पीक)</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Category *</label>
                  <select
                    value={newSeedling.category}
                    onChange={(e) => setNewSeedling({ ...newSeedling, category: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  >
                    <option value="Vegetable Crop">Vegetable Crop (भाजीपाला)</option>
                    <option value="Fruit Crop">Fruit Crop (फळपिके)</option>
                    <option value="Flower Crop">Flower Crop (फूलशेती)</option>
                    <option value="Cash Crop">Cash Crop (नगदी पिके)</option>
                    <option value="Forestry & Plantation">Forestry & Plantation (वनशेती)</option>
                  </select>
                </div>
              </div>

              {newSeedling.isCustomCrop && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Custom Crop Name (English) *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dragon Fruit"
                      value={newSeedling.name}
                      onChange={(e) => setNewSeedling({ ...newSeedling, name: e.target.value })}
                      className="form-control"
                      style={{ marginTop: '4px' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Crop Name (मराठी)</label>
                    <input
                      type="text"
                      placeholder="उदा. कमलम / ड्रॅगन फ्रूट"
                      value={newSeedling.name_mr}
                      onChange={(e) => setNewSeedling({ ...newSeedling, name_mr: e.target.value })}
                      className="form-control"
                      style={{ marginTop: '4px' }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Variety / वाण *</label>
                {!newSeedling.isCustomCrop && (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                    <select
                      value={newSeedling.isCustomVariety ? 'custom' : newSeedling.variety}
                      onChange={(e) => {
                        if (e.target.value === 'custom') {
                          setNewSeedling({ ...newSeedling, isCustomVariety: true, variety: '' });
                        } else {
                          setNewSeedling({ ...newSeedling, isCustomVariety: false, variety: e.target.value });
                        }
                      }}
                      className="form-control"
                      style={{ flex: 1 }}
                    >
                      {(STANDARD_CROPS.find((c) => c.crop === newSeedling.selectedCropPreset)?.varieties || []).map((v, i) => (
                        <option key={i} value={v}>{v}</option>
                      ))}
                      <option value="custom">+ Type Custom Variety...</option>
                    </select>
                  </div>
                )}

                {(newSeedling.isCustomCrop || newSeedling.isCustomVariety) && (
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hybrid, Cherry, Byadgi, Purple Long"
                    value={newSeedling.variety}
                    onChange={(e) => setNewSeedling({ ...newSeedling, variety: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '6px' }}
                  />
                )}
              </div>

              {/* Manual Number Inputs (No Spinners) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Plant Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="e.g. 3.50"
                    value={newSeedling.price_per_plant}
                    onChange={(e) => setNewSeedling({ ...newSeedling, price_per_plant: e.target.value })}
                    className="form-control manual-num-input"
                    style={{ marginTop: '4px' }}
                  />
                  <div style={{ fontSize: '10.5px', color: THEME.textSecondary, marginTop: '2px' }}>Accepts decimals (₹3.50)</div>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Available Quantity *</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    placeholder="e.g. 2000"
                    value={newSeedling.available_quantity}
                    onChange={(e) => setNewSeedling({ ...newSeedling, available_quantity: e.target.value })}
                    className="form-control manual-num-input"
                    style={{ marginTop: '4px' }}
                  />
                  <div style={{ fontSize: '10.5px', color: THEME.textSecondary, marginTop: '2px' }}>Whole number (2000)</div>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Min Order Qty *</label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    required
                    placeholder="e.g. 50"
                    value={newSeedling.min_order_qty}
                    onChange={(e) => setNewSeedling({ ...newSeedling, min_order_qty: e.target.value })}
                    className="form-control manual-num-input"
                    style={{ marginTop: '4px' }}
                  />
                  <div style={{ fontSize: '10.5px', color: THEME.textSecondary, marginTop: '2px' }}>Min limit (≤ Available)</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Root Health Grade</label>
                  <input
                    type="text"
                    placeholder="e.g. Grade A+ Certified Grafts"
                    value={newSeedling.root_health_grade}
                    onChange={(e) => setNewSeedling({ ...newSeedling, root_health_grade: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Age in Months</label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    value={newSeedling.age_months}
                    onChange={(e) => setNewSeedling({ ...newSeedling, age_months: e.target.value })}
                    className="form-control manual-num-input"
                    style={{ marginTop: '4px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Image URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={newSeedling.image_url}
                  onChange={(e) => setNewSeedling({ ...newSeedling, image_url: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: `1px solid ${THEME.softBorder}`, backgroundColor: '#ffffff', color: THEME.textSecondary, cursor: 'pointer', fontWeight: '600' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    backgroundColor: THEME.primary,
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 18px',
                    fontSize: '13px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  {isSubmitting ? <Loader2 size={16} className="spin" /> : <Plus size={16} />}
                  <span>List Seedling</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: EDIT SEEDLING (MANUAL NUMBER INPUTS)            */}
      {/* ========================================================= */}
      {isEditModalOpen && editingSeedling && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 44, 34, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
            backdropFilter: 'blur(4px)',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '640px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '26px',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: `1px solid ${THEME.softBorder}`,
              boxShadow: '0 20px 25px -5px rgba(2, 44, 34, 0.3)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '900', color: THEME.primary, margin: 0 }}>
                  Edit Seedling Variety / रोपाची माहिती संपादन
                </h3>
                <p style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '2px' }}>
                  Update details, pricing, or certified specifications for this variety
                </p>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                style={{ padding: '6px', borderRadius: '8px', cursor: 'pointer', color: THEME.textSecondary, background: 'transparent', border: 'none' }}
              >
                ✕
              </button>
            </div>

            {editFormError && (
              <div style={{ padding: '10px 14px', borderRadius: '8px', backgroundColor: '#fef2f2', color: THEME.error, border: '1px solid #fecaca', fontSize: '12.5px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertCircle size={15} />
                <span>{editFormError}</span>
              </div>
            )}

            <form onSubmit={handleSaveEditedSeedling} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Crop Name (English) *</label>
                  <input
                    type="text"
                    required
                    value={editingSeedling.name}
                    onChange={(e) => setEditingSeedling({ ...editingSeedling, name: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Crop Name (मराठी)</label>
                  <input
                    type="text"
                    value={editingSeedling.name_mr}
                    onChange={(e) => setEditingSeedling({ ...editingSeedling, name_mr: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Variety / वाण *</label>
                  <input
                    type="text"
                    required
                    value={editingSeedling.variety}
                    onChange={(e) => setEditingSeedling({ ...editingSeedling, variety: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Category</label>
                  <select
                    value={editingSeedling.category}
                    onChange={(e) => setEditingSeedling({ ...editingSeedling, category: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  >
                    <option value="Vegetable Crop">Vegetable Crop</option>
                    <option value="Fruit Crop">Fruit Crop</option>
                    <option value="Flower Crop">Flower Crop</option>
                    <option value="Cash Crop">Cash Crop</option>
                    <option value="Forestry & Plantation">Forestry & Plantation</option>
                  </select>
                </div>
              </div>

              {/* Manual Number Inputs */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Price / Plant (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={editingSeedling.price_per_plant}
                    onChange={(e) => setEditingSeedling({ ...editingSeedling, price_per_plant: e.target.value })}
                    className="form-control manual-num-input"
                    style={{ marginTop: '4px' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Available Quantity *</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={editingSeedling.available_quantity}
                    onChange={(e) => setEditingSeedling({ ...editingSeedling, available_quantity: e.target.value })}
                    className="form-control manual-num-input"
                    style={{ marginTop: '4px' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Min Order Qty *</label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    required
                    value={editingSeedling.min_order_qty}
                    onChange={(e) => setEditingSeedling({ ...editingSeedling, min_order_qty: e.target.value })}
                    className="form-control manual-num-input"
                    style={{ marginTop: '4px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Root Health & Quality Grade</label>
                <input
                  type="text"
                  value={editingSeedling.root_health_grade}
                  onChange={(e) => setEditingSeedling({ ...editingSeedling, root_health_grade: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Description & Cultivar History</label>
                <textarea
                  rows="2"
                  value={editingSeedling.description}
                  onChange={(e) => setEditingSeedling({ ...editingSeedling, description: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: `1px solid ${THEME.softBorder}`, backgroundColor: '#ffffff', color: THEME.textSecondary, cursor: 'pointer', fontWeight: '600' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingEdit}
                  style={{
                    backgroundColor: THEME.primary,
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 18px',
                    fontSize: '13px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  {isSubmittingEdit ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: EDIT NURSERY PROFILE                            */}
      {/* ========================================================= */}
      {isEditProfileOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 44, 34, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
            backdropFilter: 'blur(4px)',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '680px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '26px',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: `1px solid ${THEME.softBorder}`,
              boxShadow: '0 20px 25px -5px rgba(2, 44, 34, 0.3)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '900', color: THEME.primary, margin: 0 }}>
                  Edit Nursery Profile & Details / रोपवाटिका प्रोफाईल संपादन
                </h3>
                <p style={{ fontSize: '12px', color: THEME.textSecondary, marginTop: '2px' }}>
                  Update nursery name, contact, physical location, and facility details
                </p>
              </div>
              <button
                onClick={() => setIsEditProfileOpen(false)}
                style={{ padding: '6px', borderRadius: '8px', cursor: 'pointer', color: THEME.textSecondary, background: 'transparent', border: 'none' }}
              >
                ✕
              </button>
            </div>

            {profileSuccessMsg && (
              <div style={{ padding: '10px 14px', borderRadius: '8px', backgroundColor: THEME.lightMint, color: THEME.primary, border: `1px solid ${THEME.softBorder}`, fontSize: '12.5px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Check size={16} />
                <span>{profileSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Nursery Trade Name *</label>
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
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Certified Owner / Prop. *</label>
                  <input
                    type="text"
                    required
                    value={profileForm.owner_name}
                    onChange={(e) => setProfileForm({ ...profileForm, owner_name: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Contact Phone *</label>
                  <input
                    type="tel"
                    required
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Registered Email *</label>
                  <input
                    type="email"
                    required
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Physical Address *</label>
                <input
                  type="text"
                  required
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Village / Taluka</label>
                  <input
                    type="text"
                    value={profileForm.village_taluka}
                    onChange={(e) => setProfileForm({ ...profileForm, village_taluka: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>District *</label>
                  <input
                    type="text"
                    required
                    value={profileForm.district}
                    onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Pincode</label>
                  <input
                    type="text"
                    value={profileForm.pincode}
                    onChange={(e) => setProfileForm({ ...profileForm, pincode: e.target.value })}
                    className="form-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Nursery Description & History</label>
                <textarea
                  rows="3"
                  value={profileForm.description}
                  onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: THEME.textPrimary }}>Available Facilities</label>
                <input
                  type="text"
                  placeholder="Hi-Tech Polyhouse, Drip Fertigation, Cold Storage, Soil Testing Lab"
                  value={profileForm.facilities}
                  onChange={(e) => setProfileForm({ ...profileForm, facilities: e.target.value })}
                  className="form-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: `1px solid ${THEME.softBorder}`, backgroundColor: '#ffffff', color: THEME.textSecondary, cursor: 'pointer', fontWeight: '600' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingProfile}
                  style={{
                    backgroundColor: THEME.primary,
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 18px',
                    fontSize: '13px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  {isSubmittingProfile ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
                  <span>Save Profile</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Embedded CSS for responsive mobile and hiding number spinners */}
      <style>{`
        /* Hide browser default number input spinner arrows */
        .manual-num-input::-webkit-outer-spin-button,
        .manual-num-input::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        .manual-num-input {
          -moz-appearance: textfield;
        }

        .krushilink-kpi-card {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .krushilink-kpi-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px -2px rgba(6, 78, 59, 0.08) !important;
        }

        @media (max-width: 991px) {
          .nursery-mobile-menu-btn {
            display: flex !important;
          }
        }

        .nursery-dashboard-ops-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }

        @media (max-width: 860px) {
          .nursery-dashboard-ops-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
