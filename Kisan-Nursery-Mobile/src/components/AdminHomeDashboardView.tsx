import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Modal,
  ActivityIndicator,
  Alert,
  Dimensions,
  RefreshControl,
  Switch,
  Linking,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { apiService } from '@/services/apiService';
import { LanguageKey } from '@/constants/translations';

const { width } = Dimensions.get('window');

interface AdminDashboardProps {
  onNavigate: (screen: string, params?: any) => void;
}

export type AdminTab =
  | 'overview'
  | 'users'
  | 'sellers'
  | 'products'
  | 'orders'
  | 'finance'
  | 'reports'
  | 'disputes'
  | 'settings';

// ==============================================================================
// TRILINGUAL LOCALIZATION DICTIONARY (English, Marathi, Hindi)
// ==============================================================================
const ADMIN_I18N: Record<LanguageKey, Record<string, string>> = {
  en: {
    // Header
    adminConsole: 'KrushiLink Admin Console',
    adminBadge: 'ADMIN CONSOLE',
    adminGovBadge: 'ADMIN GOVERNANCE',
    superAdminBadge: 'SUPER ADMIN',
    commandCenter: 'Mantralaya APMC Command Center, Mantralaya - APMC Hub 1 Integrated',
    serverStatus: 'Server Status: 200 OK (0.18 ms) • Maharashtra APMC Cloud Gateway active',
    platformFooter: 'KrushiLink State Agricultural Platform Governance Engine v2.48',

    // Tabs
    tabOverview: 'Overview',
    tabUsers: 'Users',
    tabSellers: 'Sellers',
    tabProducts: 'Products',
    tabOrders: 'Orders',
    tabFinance: 'Finance',
    tabReports: 'Reports',
    tabDisputes: 'Support',
    tabSettings: 'Settings',

    // Section Subtitles
    subOverview: 'Platform Summary Metrics • Live Maharashtra APMC District Feed',
    subUsers: 'User Governance & Verification Directory',
    subSellers: 'Seller Verification / APMC Licensing',
    subProducts: 'Product Moderation & Category Governance',
    subOrders: 'Marketplace Orders & Fulfillment Oversight',
    subFinance: 'Payments & Settlement Ledger / Escrow Governance',
    subReports: 'Reports & Analytics • Market Velocity',
    subDisputes: 'Grievance & Support Arbitration • 24h SLA Active',
    subSettings: 'System Governance • State Registrar & APMC Compliance Ledger',

    // Overview Strings
    platformSummaryMetrics: 'Platform Summary Metrics',
    realTimeAggregated: 'Real-time aggregated across 36 Maharashtra Districts',
    totalFarmers: 'Total Farmers',
    registeredSellers: 'Registered Sellers',
    farmProduce: 'Farm Produce (Qtl)',
    todayTransactions: "Today's Transactions",
    userRegistrationsOverTime: 'User Registrations Over Time',
    userDistribution: 'User Distribution',
    weeklyOrderVolumeGmv: 'Weekly Order Volume & GMV',
    catalogCategoryDistribution: 'Catalog Category Distribution',
    actionRequiredQueue: 'Action-Required Priority Queue',
    livePlatformAuditLog: 'Live Platform Audit Log',
    maharashtraClusterHealth: 'Maharashtra APMC Regional Cluster Health',

    // Common Buttons & Actions
    reviewApplication: 'Review Application',
    viewDetails: 'View Details',
    approve: 'Approve',
    reject: 'Reject',
    suspend: 'Suspend Listing',
    hideListing: 'Hide Listing',
    investigateDispute: 'Investigate Dispute',
    trackTransporter: 'Track Transporter',
    contactMerchant: 'Contact Merchant',
    inspectEscrow: 'Inspect Transaction & Escrow',
    auditTrail: 'Audit Trail',
    viewSettlementSlip: 'View Settlement Slip',
    recheckGateway: 'Recheck Gateway Status',
    viewRefundAudit: 'View Refund Audit',
    recordResolution: 'Record Resolution',
    closeCase: 'Close Case',
    addNote: 'Add Note',
    logout: 'Secure Admin Logout',

    // Language modal
    selectLanguage: 'Select Platform Language',
    langEn: 'English (English)',
    langMr: 'मराठी (Marathi)',
    langHi: 'हिंदी (Hindi)',
    close: 'Close',
  },
  mr: {
    // Header
    adminConsole: 'कृषी लिंक प्रशासक नियंत्रण कक्ष',
    adminBadge: 'प्रशासक नियंत्रण',
    adminGovBadge: 'प्रशासकीय नियमन',
    superAdminBadge: 'मुख्य प्रशासक',
    commandCenter: 'मंत्रालय एपीएमसी कमांड सेंटर, मंत्रालय - एपीएमसी हब १ एकात्मिक',
    serverStatus: 'सर्व्हर स्थिती: २०० ओके (०.१८ मिलीसेकंद) • महा-एपीएमसी क्लाउड गेटवे सक्रिय',
    platformFooter: 'कृषी लिंक राज्य कृषी व्यासपीठ नियमन प्रणाली आवृत्ती २.४८',

    // Tabs
    tabOverview: 'आढावा',
    tabUsers: 'वापरकर्ते',
    tabSellers: 'विक्रेते',
    tabProducts: 'उत्पादने',
    tabOrders: 'ऑर्डर्स',
    tabFinance: 'वित्त व एस्क्रो',
    tabReports: 'अहवाल',
    tabDisputes: 'तक्रार निवारण',
    tabSettings: 'प्रणाली सेटिंग',

    // Section Subtitles
    subOverview: 'व्यासपीठ आकडेवारी • थेट महाराष्ट्र ३६ जिल्हे एपीएमसी फीड',
    subUsers: 'वापरकर्ता नियमन व ई-केवायसी पडताळणी नोंद',
    subSellers: 'विक्रेता पडताळणी / एपीएमसी परवाना तपासणी',
    subProducts: 'उत्पादन नियंत्रण व वर्गवारी नियमन',
    subOrders: 'बाजारपेठ ऑर्डर्स व वाहतूक व्यवस्थापन',
    subFinance: 'आर्थिक व्यवहार, एस्क्रो व थेट बँक जमा नोंद',
    subReports: 'अहवाल व बाजारपेठ विश्लेषण',
    subDisputes: 'शेतकरी व विक्रेता वाद लवाद कक्ष • २४ तास मुदत',
    subSettings: 'प्रणाली नियमन • राज्य निबंधक व एपीएमसी नियमावली',

    // Overview Strings
    platformSummaryMetrics: 'व्यासपीठ मुख्य आकडेवारी',
    realTimeAggregated: 'महाराष्ट्रातील ३६ जिल्ह्यांमधून थेट संकलित माहिती',
    totalFarmers: 'एकूण शेतकरी',
    registeredSellers: 'नोंदणीकृत विक्रेते',
    farmProduce: 'शेतमाल आवक (क्विंटल)',
    todayTransactions: 'आजचे एकूण व्यवहार',
    userRegistrationsOverTime: 'वापरकर्ता नोंदणी प्रगती',
    userDistribution: 'वापरकर्ता प्रमाण (शेतकरी वि. विक्रेते)',
    weeklyOrderVolumeGmv: 'साप्ताहिक ऑर्डर प्रमाण व व्यवहार मूल्य',
    catalogCategoryDistribution: 'उत्पादन वर्गवारी वितरण',
    actionRequiredQueue: 'तातडीची कारवाई आवश्यक यादी',
    livePlatformAuditLog: 'थेट व्यासपीठ तपासणी नोंद (ऑडिट लॉग)',
    maharashtraClusterHealth: 'महाराष्ट्र एपीएमसी प्रादेशिक हब स्थिती',

    // Common Buttons & Actions
    reviewApplication: 'अर्ज तपासा',
    viewDetails: 'तपशील पहा',
    approve: 'मंजूर करा',
    reject: 'नामंजूर',
    suspend: 'उत्पादन स्थगित करा',
    hideListing: 'बाजारातून लपवा',
    investigateDispute: 'वाद तपासणी करा',
    trackTransporter: 'वाहतूकदार मागोवा',
    contactMerchant: 'विक्रेत्याशी संपर्क',
    inspectEscrow: 'व्यवहार व एस्क्रो तपासा',
    auditTrail: 'तपासणी इतिहास',
    viewSettlementSlip: 'जमा पावती पहा',
    recheckGateway: 'गेटवे स्थिती पुन्हा तपासा',
    viewRefundAudit: 'परतावा ऑडिट पहा',
    recordResolution: 'निर्णय नोंदवा',
    closeCase: 'तंटामुक्त / बंद करा',
    addNote: 'नोंद जोडा',
    logout: 'सुरक्षित प्रशासक लॉगआउट',

    // Language modal
    selectLanguage: 'व्यासपीठ भाषा निवडा',
    langEn: 'English (इंग्रजी)',
    langMr: 'मराठी (Marathi)',
    langHi: 'हिंदी (Hindi)',
    close: 'बंद करा',
  },
  hi: {
    // Header
    adminConsole: 'कृषि लिंक प्रशासक नियंत्रण कक्ष',
    adminBadge: 'एडमिन कंसोल',
    adminGovBadge: 'प्रशासकीय निगरानी',
    superAdminBadge: 'सुपर एडमिन',
    commandCenter: 'मंत्रालय एपीएमसी कमांड सेंटर, मंत्रालय - एपीएमसी हब १ एकीकृत',
    serverStatus: 'सर्वर स्थिति: 200 OK (0.18 ms) • महाराष्ट्र एपीएमसी क्लाउड गेटवे सक्रिय',
    platformFooter: 'कृषि लिंक राज्य कृषि प्लेटफॉर्म नियंत्रण प्रणाली v2.48',

    // Tabs
    tabOverview: 'अवलोकन',
    tabUsers: 'उपयोगकर्ता',
    tabSellers: 'विक्रेता',
    tabProducts: 'उत्पाद',
    tabOrders: 'ऑर्डर्स',
    tabFinance: 'वित्त व एस्क्रो',
    tabReports: 'रिपोर्ट्स',
    tabDisputes: 'शिकायत निवारण',
    tabSettings: 'सेटिंग्स',

    // Section Subtitles
    subOverview: 'प्लेटफ़ॉर्म सारांश मेट्रिक्स • लाइव महाराष्ट्र एपीएमसी जिला फीड',
    subUsers: 'उपयोगकर्ता प्रशासन व सत्यापन निर्देशिका',
    subSellers: 'विक्रेता सत्यापन / एपीएमसी लाइसेंस जांच',
    subProducts: 'उत्पाद नियंत्रण व श्रेणी प्रशासन',
    subOrders: 'मार्केटप्लेस ऑर्डर और पूर्ति निगरानी',
    subFinance: 'भुगतान और निपटान बहीखाता / एस्क्रो प्रशासन',
    subReports: 'रिपोर्ट्स और बाजार गति विश्लेषण',
    subDisputes: 'शिकायत निवारण एवं विवाद पंचाट • 24 घंटे समय सीमा',
    subSettings: 'सिस्टम प्रशासन • राज्य रजिस्ट्रार और एपीएमसी अनुपालन',

    // Overview Strings
    platformSummaryMetrics: 'प्लेटफॉर्म मुख्य आँकड़े',
    realTimeAggregated: 'महाराष्ट्र के 36 जिलों से रियल-टाइम संकलित आँकड़े',
    totalFarmers: 'कुल किसान',
    registeredSellers: 'पंजीकृत विक्रेता',
    farmProduce: 'कृषि उपज आवक (क्विंटल)',
    todayTransactions: 'आज का कुल लेनदेन',
    userRegistrationsOverTime: 'उपयोगकर्ता पंजीकरण प्रगति',
    userDistribution: 'उपयोगकर्ता वितरण (किसान बनाम विक्रेता)',
    weeklyOrderVolumeGmv: 'साप्ताहिक ऑर्डर और जीएमवी',
    catalogCategoryDistribution: 'उत्पाद श्रेणी वितरण',
    actionRequiredQueue: 'अति आवश्यक कार्रवाई सूची',
    livePlatformAuditLog: 'लाइव प्लेटफॉर्म ऑडिट लॉग',
    maharashtraClusterHealth: 'महाराष्ट्र एपीएमसी क्षेत्रीय हब स्थिति',

    // Common Buttons & Actions
    reviewApplication: 'आवेदन की समीक्षा करें',
    viewDetails: 'विवरण देखें',
    approve: 'मंजूर करें',
    reject: 'अस्वीकार करें',
    suspend: 'उत्पाद निलंबित करें',
    hideListing: 'मार्केट से छिपाएं',
    investigateDispute: 'विवाद की जांच करें',
    trackTransporter: 'ट्रांसपोर्टर ट्रैक करें',
    contactMerchant: 'विक्रेता से संपर्क करें',
    inspectEscrow: 'लेनदेन व एस्क्रो जांचें',
    auditTrail: 'ऑडिट ट्रेल',
    viewSettlementSlip: 'निपटान पर्ची देखें',
    recheckGateway: 'गेटवे स्थिति पुन: जांचें',
    viewRefundAudit: 'रिफंड ऑडिट देखें',
    recordResolution: 'निर्णय दर्ज करें',
    closeCase: 'केस बंद करें',
    addNote: 'नोट जोड़ें',
    logout: 'सुरक्षित लॉगआउट',

    // Language modal
    selectLanguage: 'प्लेटफ़ॉर्म भाषा चुनें',
    langEn: 'English (अंग्रेज़ी)',
    langMr: 'मराठी (Marathi)',
    langHi: 'हिंदी (Hindi)',
    close: 'बंद करें',
  },
};

export function AdminHomeDashboardView({ onNavigate }: AdminDashboardProps) {
  const { user, logout, language, setLanguage } = useAuth();

  // Active language state (synced with AuthContext)
  const [adminLang, setAdminLang] = useState<LanguageKey>(language || 'en');
  const [langModalVisible, setLangModalVisible] = useState<boolean>(false);

  // Sync when language changes in AuthContext
  useEffect(() => {
    if (language && (language === 'en' || language === 'mr' || language === 'hi')) {
      setAdminLang(language);
    }
  }, [language]);

  const handleSelectLanguage = (lang: LanguageKey) => {
    setAdminLang(lang);
    if (setLanguage) setLanguage(lang);
    setLangModalVisible(false);
  };

  const t = (key: string): string => {
    return ADMIN_I18N[adminLang]?.[key] || ADMIN_I18N['en']?.[key] || key;
  };

  // Active tab state (Supports all 9 tabs)
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Sub-tab filters
  const [sellerSubTab, setSellerSubTab] = useState<'pending' | 'approved' | 'more_info' | 'rejected'>('pending');
  const [productSubTab, setProductSubTab] = useState<'pending' | 'active' | 'flagged' | 'rejected'>('pending');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('all');
  const [userStatusFilter, setUserStatusFilter] = useState<string>('all');
  const [ordersFilter, setOrdersFilter] = useState<string>('all');
  const [financeFilter, setFinanceFilter] = useState<string>('all');
  const [disputeFilter, setDisputeFilter] = useState<string>('all');

  // Search queries
  const [sellerSearch, setSellerSearch] = useState<string>('');
  const [userSearch, setUserSearch] = useState<string>('');
  const [productSearch, setProductSearch] = useState<string>('');
  const [ordersSearch, setOrdersSearch] = useState<string>('');
  const [financeSearch, setFinanceSearch] = useState<string>('');
  const [disputeSearch, setDisputeSearch] = useState<string>('');

  // Modals & Inspection panels
  const [selectedSellerForReview, setSelectedSellerForReview] = useState<any | null>(null);
  const [inspectScanModalVisible, setInspectScanModalVisible] = useState<boolean>(false);
  const [selectedEnforcementProduct, setSelectedEnforcementProduct] = useState<any | null>(null);
  const [expandedDisputeId, setExpandedDisputeId] = useState<string | null>('TKT-2024-8841');
  const [disputeNoteInput, setDisputeNoteInput] = useState<string>('');

  // Loading & Refreshing states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isProcessingAction, setIsProcessingAction] = useState<boolean>(false);

  // Live Data States
  const [metricsData, setMetricsData] = useState<any>(null);
  const [sellersList, setSellersList] = useState<any[]>([]);
  const [sellersCounts, setSellersCounts] = useState<any>({
    total_applications: 1420,
    pending_review: 18,
    approved: 1365,
    more_info: 23,
    rejected: 14,
  });
  const [usersList, setUsersList] = useState<any[]>([]);
  const [usersCounts, setUsersCounts] = useState<any>({
    total_registered: 26270,
    pending_review: 180,
    suspended: 142,
  });
  const [productsList, setProductsList] = useState<any[]>([]);
  const [productsCounts, setProductsCounts] = useState<any>({
    total_listings: 18940,
    active_live: 17820,
    pending_review: 42,
    flagged: 16,
    rejected_suspended: 62,
  });
  const [ordersData, setOrdersData] = useState<any>(null);
  const [financeData, setFinanceData] = useState<any>(null);
  const [reportsData, setReportsData] = useState<any>(null);
  const [disputesData, setDisputesData] = useState<any>(null);
  const [settingsData, setSettingsData] = useState<any>(null);

  // Fetch all dashboard data from live endpoints
  const fetchDashboardData = useCallback(async () => {
    try {
      // 1. Overview metrics
      const mRes = await apiService.getAdminMetrics();
      if (mRes && mRes.success) setMetricsData(mRes);

      // 2. Sellers
      const sRes = await apiService.getAdminSellers(sellerSubTab, sellerSearch);
      if (sRes && sRes.success) {
        setSellersList(sRes.sellers || []);
        if (sRes.counts) setSellersCounts(sRes.counts);
      }

      // 3. Users
      const uRes = await apiService.getAdminUsers(userRoleFilter, userStatusFilter, undefined, userSearch);
      if (uRes && uRes.success) {
        setUsersList(uRes.users || []);
        if (uRes.counts) setUsersCounts(uRes.counts);
      }

      // 4. Products
      const pRes = await apiService.getAdminProducts(productSubTab, undefined, productSearch);
      if (pRes && pRes.success) {
        setProductsList(pRes.products || []);
        if (pRes.counts) setProductsCounts(pRes.counts);
        if (!selectedEnforcementProduct && pRes.products && pRes.products.length > 0) {
          const flaggedItem = pRes.products.find((p: any) => p.status === 'flagged') || pRes.products[0];
          setSelectedEnforcementProduct(flaggedItem);
        }
      }

      // 5. Orders (Image 1)
      const oRes = await apiService.getAdminOrders(ordersFilter, ordersSearch);
      if (oRes && oRes.success) setOrdersData(oRes);

      // 6. Finance (Image 2)
      const fRes = await apiService.getAdminFinance(financeFilter, financeSearch);
      if (fRes && fRes.success) setFinanceData(fRes);

      // 7. Reports (Image 3)
      const rRes = await apiService.getAdminReports();
      if (rRes && rRes.success) setReportsData(rRes);

      // 8. Disputes (Image 4)
      const dRes = await apiService.getAdminDisputes(disputeFilter, disputeSearch);
      if (dRes && dRes.success) setDisputesData(dRes);

      // 9. Settings (Image 5)
      const setRes = await apiService.getAdminSettings();
      if (setRes && setRes.success) setSettingsData(setRes);
    } catch (err) {
      console.log('Error fetching admin live data:', err);
    }
  }, [
    sellerSubTab,
    sellerSearch,
    userRoleFilter,
    userStatusFilter,
    userSearch,
    productSubTab,
    productSearch,
    ordersFilter,
    ordersSearch,
    financeFilter,
    financeSearch,
    disputeFilter,
    disputeSearch,
  ]);

  useEffect(() => {
    setIsLoading(true);
    fetchDashboardData().finally(() => setIsLoading(false));
  }, [fetchDashboardData]);

  const onRefresh = async () => {
    setIsRefreshing(true);
    await fetchDashboardData();
    setIsRefreshing(false);
  };

  // Real-time Action Handlers
  const handleSellerAction = async (
    sellerId: string,
    action: 'approve' | 'reject' | 'more_info' | 'request_endorsement'
  ) => {
    setIsProcessingAction(true);
    try {
      const res = await apiService.verifyAdminSeller(sellerId, action);
      Alert.alert(action === 'approve' ? 'Seller Approved' : 'Action Recorded', res.message || 'Operation successful');
      if (selectedSellerForReview && (action === 'approve' || action === 'reject')) {
        setSelectedSellerForReview(null);
      }
      await fetchDashboardData();
    } catch (e: any) {
      Alert.alert('Action Failed', e.message || 'Could not execute seller verification');
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleProductAction = async (
    productId: string,
    action: 'approve' | 'reject' | 'suspend' | 'hide',
    reason?: string
  ) => {
    setIsProcessingAction(true);
    try {
      const res = await apiService.moderateAdminProduct(productId, action, reason);
      Alert.alert('Product Ruling Recorded', res.message || 'Action executed successfully');
      await fetchDashboardData();
    } catch (e: any) {
      Alert.alert('Moderation Failed', e.message || 'Could not update product status');
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleOrderAction = async (orderId: string, action: string) => {
    setIsProcessingAction(true);
    try {
      const res = await apiService.takeAdminOrderAction(orderId, action);
      Alert.alert('Order Action Executed', res.message || 'Status updated in real-time');
      await fetchDashboardData();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to update order');
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleFinanceAction = async (txnId: string, action: string) => {
    setIsProcessingAction(true);
    try {
      const res = await apiService.takeAdminFinanceAction(txnId, action);
      Alert.alert('Escrow & Settlement Updated', res.message || 'Action completed');
      await fetchDashboardData();
    } catch (e: any) {
      Alert.alert('Finance Error', e.message || 'Failed to update escrow transaction');
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleDisputeAction = async (ticketId: string, action: string, note?: string) => {
    setIsProcessingAction(true);
    try {
      const res = await apiService.takeAdminDisputeAction(ticketId, action, undefined, note);
      Alert.alert('Dispute Tribunal Ruling', res.message || 'Ruling digitally signed and recorded');
      if (action === 'add_note') setDisputeNoteInput('');
      await fetchDashboardData();
    } catch (e: any) {
      Alert.alert('Arbitration Error', e.message || 'Failed to process dispute action');
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleToggleCibrc = async (newVal: boolean) => {
    try {
      await apiService.updateAdminSettings({ cibrc_enforcement: newVal });
      if (settingsData && settingsData.apmc_rules) {
        setSettingsData({
          ...settingsData,
          apmc_rules: {
            ...settingsData.apmc_rules,
            cibrc_pesticide_enforcement: newVal,
          },
        });
      }
    } catch (e: any) {
      Alert.alert('Settings Error', e.message || 'Could not update rule');
    }
  };

  // Helper for localized text
  const getLocText = (enVal?: string, mrVal?: string, hiVal?: string): string => {
    if (adminLang === 'mr' && mrVal) return mrVal;
    if (adminLang === 'hi' && (hiVal || mrVal)) return hiVal || mrVal || enVal || '';
    return enVal || mrVal || '';
  };

  return (
    <View style={styles.container}>
      {/* ----------------- TOP PERSISTENT ADMIN HEADER ----------------- */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBadge}>
            <Ionicons name="leaf" size={17} color="#ffffff" />
          </View>
          <View style={styles.titleColumn}>
            <View style={styles.brandTitleRow}>
              <Text style={styles.headerBrandTitle}>KrushiLink</Text>
              <View style={styles.adminConsolePill}>
                <Text style={styles.adminConsolePillText}>{t('adminBadge')}</Text>
              </View>
            </View>
            <Text style={styles.headerSubTitle} numberOfLines={1}>
              {activeTab === 'overview'
                ? t('subOverview')
                : activeTab === 'users'
                ? t('subUsers')
                : activeTab === 'sellers'
                ? t('subSellers')
                : activeTab === 'products'
                ? t('subProducts')
                : activeTab === 'orders'
                ? t('subOrders')
                : activeTab === 'finance'
                ? t('subFinance')
                : activeTab === 'reports'
                ? t('subReports')
                : activeTab === 'disputes'
                ? t('subDisputes')
                : t('subSettings')}
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          {/* Language Switcher Icon (A/अ) */}
          <TouchableOpacity
            style={styles.langBtn}
            onPress={() => setLangModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="language-outline" size={18} color="#15803d" />
            <Text style={styles.langBtnText}>{adminLang.toUpperCase()}</Text>
          </TouchableOpacity>

          {/* Notification Bell */}
          <TouchableOpacity
            style={styles.bellBtn}
            onPress={() => Alert.alert('Notifications', '7 High-Priority Escalations logged in Maharashtra APMC Gateway.')}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications" size={18} color="#0f172a" />
            <View style={styles.bellBadge}>
              <Text style={styles.bellBadgeText}>7</Text>
            </View>
          </TouchableOpacity>

          {/* Admin Avatar */}
          <TouchableOpacity
            style={styles.avatarBtn}
            onPress={() => {
              Alert.alert(
                'Admin Console Profile',
                `Officer: Suresh Deshmukh (SD)\nEmail: ${user?.email || 'admin@gmail.com'}\nRole: Chief State APMC Registrar`,
                [
                  { text: t('logout'), style: 'destructive', onPress: () => logout() },
                  { text: t('close'), style: 'cancel' },
                ]
              );
            }}
          >
            <Text style={styles.avatarText}>SD</Text>
            <View style={styles.onlineDot} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ----------------- TOP HORIZONTAL SCROLLABLE TAB PILLS ----------------- */}
      <View style={styles.tabBarWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScrollContent}
        >
          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'overview' && styles.tabPillActive]}
            onPress={() => setActiveTab('overview')}
          >
            <Ionicons
              name={activeTab === 'overview' ? 'grid' : 'grid-outline'}
              size={14}
              color={activeTab === 'overview' ? '#15803d' : '#64748b'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.tabPillText, activeTab === 'overview' && styles.tabPillTextActive]}>
              {t('tabOverview')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'users' && styles.tabPillActive]}
            onPress={() => setActiveTab('users')}
          >
            <Ionicons
              name={activeTab === 'users' ? 'people' : 'people-outline'}
              size={14}
              color={activeTab === 'users' ? '#15803d' : '#64748b'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.tabPillText, activeTab === 'users' && styles.tabPillTextActive]}>
              {t('tabUsers')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'sellers' && styles.tabPillActive]}
            onPress={() => setActiveTab('sellers')}
          >
            <Ionicons
              name={activeTab === 'sellers' ? 'storefront' : 'storefront-outline'}
              size={14}
              color={activeTab === 'sellers' ? '#15803d' : '#64748b'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.tabPillText, activeTab === 'sellers' && styles.tabPillTextActive]}>
              {t('tabSellers')}
            </Text>
            {sellersCounts.pending_review > 0 && (
              <View style={styles.tabBadgeSmall}>
                <Text style={styles.tabBadgeSmallText}>{sellersCounts.pending_review}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'products' && styles.tabPillActive]}
            onPress={() => setActiveTab('products')}
          >
            <Ionicons
              name={activeTab === 'products' ? 'cube' : 'cube-outline'}
              size={14}
              color={activeTab === 'products' ? '#15803d' : '#64748b'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.tabPillText, activeTab === 'products' && styles.tabPillTextActive]}>
              {t('tabProducts')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'orders' && styles.tabPillActive]}
            onPress={() => setActiveTab('orders')}
          >
            <Ionicons
              name={activeTab === 'orders' ? 'clipboard' : 'clipboard-outline'}
              size={14}
              color={activeTab === 'orders' ? '#15803d' : '#64748b'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.tabPillText, activeTab === 'orders' && styles.tabPillTextActive]}>
              {t('tabOrders')}
            </Text>
            <View style={[styles.tabBadgeSmall, { backgroundColor: '#dc2626' }]}>
              <Text style={styles.tabBadgeSmallText}>28</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'finance' && styles.tabPillActive]}
            onPress={() => setActiveTab('finance')}
          >
            <Ionicons
              name={activeTab === 'finance' ? 'wallet' : 'wallet-outline'}
              size={14}
              color={activeTab === 'finance' ? '#15803d' : '#64748b'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.tabPillText, activeTab === 'finance' && styles.tabPillTextActive]}>
              {t('tabFinance')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'reports' && styles.tabPillActive]}
            onPress={() => setActiveTab('reports')}
          >
            <Ionicons
              name={activeTab === 'reports' ? 'bar-chart' : 'bar-chart-outline'}
              size={14}
              color={activeTab === 'reports' ? '#15803d' : '#64748b'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.tabPillText, activeTab === 'reports' && styles.tabPillTextActive]}>
              {t('tabReports')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'disputes' && styles.tabPillActive]}
            onPress={() => setActiveTab('disputes')}
          >
            <Ionicons
              name={activeTab === 'disputes' ? 'shield-half' : 'shield-half-outline'}
              size={14}
              color={activeTab === 'disputes' ? '#15803d' : '#64748b'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.tabPillText, activeTab === 'disputes' && styles.tabPillTextActive]}>
              {t('tabDisputes')}
            </Text>
            <View style={[styles.tabBadgeSmall, { backgroundColor: '#d97706' }]}>
              <Text style={styles.tabBadgeSmallText}>9</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'settings' && styles.tabPillActive]}
            onPress={() => setActiveTab('settings')}
          >
            <Ionicons
              name={activeTab === 'settings' ? 'settings' : 'settings-outline'}
              size={14}
              color={activeTab === 'settings' ? '#15803d' : '#64748b'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.tabPillText, activeTab === 'settings' && styles.tabPillTextActive]}>
              {t('tabSettings')}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* ----------------- MAIN SCROLL CONTENT AREA ----------------- */}
      <ScrollView
        style={styles.mainScrollView}
        contentContainerStyle={styles.mainScrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#15803d']} />}
      >
        {/* ===================================================================== */}
        {/* TAB 1: OVERVIEW (Matching Screenshot 1)                                */}
        {/* ===================================================================== */}
        {activeTab === 'overview' && (
          <View style={styles.tabContentContainer}>
            {/* Platform Summary Header Card */}
            <View style={styles.sectionHeaderCard}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons name="leaf-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.sectionHeaderTitle}>{t('platformSummaryMetrics')}</Text>
                  <Text style={styles.sectionHeaderSub}>{t('realTimeAggregated')}</Text>
                </View>
              </View>
            </View>

            {/* 4 Metric Counter Cards (2x2 Grid - No Overflow) */}
            <View style={styles.metricsTwoColGrid}>
              {/* Card 1: Farmers */}
              <View style={styles.metricCardBox}>
                <View style={styles.metricTopRow}>
                  <Text style={styles.metricCardLabel}>{t('totalFarmers')}</Text>
                  <View style={styles.metricPillGreen}>
                    <Text style={styles.metricPillGreenText}>67%</Text>
                  </View>
                </View>
                <Text style={styles.metricCardValue}>
                  {metricsData?.metrics?.total_farmers || '24,850'}
                </Text>
                <Text style={styles.metricCardSubText}>
                  +18% this month | 71% 90-d active
                </Text>
              </View>

              {/* Card 2: Sellers */}
              <View style={styles.metricCardBox}>
                <View style={styles.metricTopRow}>
                  <Text style={styles.metricCardLabel}>{t('registeredSellers')}</Text>
                  <Ionicons name="storefront-outline" size={16} color="#15803d" />
                </View>
                <Text style={styles.metricCardValue}>
                  {metricsData?.metrics?.registered_sellers || '1,420'}
                </Text>
                <View style={styles.metricBadgeSmallRow}>
                  <Text style={styles.metricCardSubText}>96.2% compliance</Text>
                  <View style={styles.pendingActionPill}>
                    <Text style={styles.pendingActionPillText}>18 Pending</Text>
                  </View>
                </View>
              </View>

              {/* Card 3: Farm Produce */}
              <View style={styles.metricCardBox}>
                <View style={styles.metricTopRow}>
                  <Text style={styles.metricCardLabel}>{t('farmProduce')}</Text>
                  <Ionicons name="file-tray-full-outline" size={16} color="#15803d" />
                </View>
                <Text style={styles.metricCardValue}>
                  {metricsData?.metrics?.produce_volume_qtl || '1,12,450'}
                </Text>
                <Text style={styles.metricCardSubText}>
                  ₹9.32 Cr | 14,200 Qtl active auction
                </Text>
              </View>

              {/* Card 4: Today Transactions */}
              <View style={styles.metricCardBox}>
                <View style={styles.metricTopRow}>
                  <Text style={styles.metricCardLabel}>{t('todayTransactions')}</Text>
                  <Ionicons name="cash-outline" size={16} color="#15803d" />
                </View>
                <Text style={[styles.metricCardValue, { color: '#15803d' }]}>
                  {metricsData?.metrics?.todays_transactions || '₹14.65 Lakhs'}
                </Text>
                <Text style={styles.metricCardSubText}>
                  Mandi: ₹61,475 | MSP: ₹88,850
                </Text>
              </View>
            </View>

            {/* User Registrations Over Time */}
            <View style={styles.cardContainer}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardTitle}>{t('userRegistrationsOverTime')}</Text>
                <View style={styles.legendRow}>
                  <View style={[styles.legendDot, { backgroundColor: '#15803d' }]} />
                  <Text style={styles.legendText}>Farmers</Text>
                  <View style={[styles.legendDot, { backgroundColor: '#c2410c', marginLeft: 8 }]} />
                  <Text style={styles.legendText}>Sellers</Text>
                </View>
              </View>
              <Text style={styles.cardSubText}>Farmer and vendor registration growth • Jun-Oct 2024</Text>

              {/* Chart visualization */}
              <View style={styles.chartAreaWrap}>
                <View style={styles.chartBarGroup}>
                  <View style={[styles.barCol, { height: 40, backgroundColor: '#86efac' }]} />
                  <Text style={styles.chartXLabel}>June</Text>
                </View>
                <View style={styles.chartBarGroup}>
                  <View style={[styles.barCol, { height: 60, backgroundColor: '#86efac' }]} />
                  <Text style={styles.chartXLabel}>July</Text>
                </View>
                <View style={styles.chartBarGroup}>
                  <View style={[styles.barCol, { height: 85, backgroundColor: '#4ade80' }]} />
                  <Text style={styles.chartXLabel}>August</Text>
                </View>
                <View style={styles.chartBarGroup}>
                  <View style={[styles.barCol, { height: 110, backgroundColor: '#22c55e' }]} />
                  <Text style={styles.chartXLabel}>Sept</Text>
                </View>
                <View style={styles.chartBarGroup}>
                  <View style={[styles.barCol, { height: 140, backgroundColor: '#15803d' }]} />
                  <Text style={[styles.chartXLabel, { fontWeight: '700', color: '#15803d' }]}>October</Text>
                </View>
              </View>
            </View>

            {/* User Distribution & Category Distribution */}
            <View style={styles.cardContainer}>
              <Text style={styles.cardTitle}>{t('userDistribution')}</Text>
              <Text style={styles.cardSubText}>Farmers vs Licensed APMC Vendor Ratio</Text>
              <View style={styles.donutRow}>
                <View style={styles.donutRing}>
                  <Text style={styles.donutCount}>26,270</Text>
                  <Text style={styles.donutSub}>Total Users</Text>
                </View>
                <View style={styles.donutLegendCol}>
                  <View style={styles.donutLegendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#15803d' }]} />
                    <Text style={styles.donutLegendLabel}>
                      Farmers: <Text style={{ fontWeight: '700' }}>94.6% (24,850)</Text>
                    </Text>
                  </View>
                  <View style={styles.donutLegendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#c2410c' }]} />
                    <Text style={styles.donutLegendLabel}>
                      Dealers / APMC: <Text style={{ fontWeight: '700' }}>5.4% (1,420)</Text>
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Catalog Category Distribution */}
            <View style={styles.cardContainer}>
              <Text style={styles.cardTitle}>{t('catalogCategoryDistribution')}</Text>
              <Text style={styles.cardSubText}>Current active listings across core verticals</Text>
              {[
                { cat: 'Fertilizers & Soil Nutrients', pct: 38, count: '7,197 SKUs', color: '#15803d' },
                { cat: 'Certified Seeds / HYV', pct: 33, count: '6,250 SKUs', color: '#16a34a' },
                { cat: 'Crop Protection / Pesticides', pct: 18, count: '3,409 SKUs', color: '#ea580c' },
                { cat: 'Micro-irrigation & Drip', pct: 12, count: '2,272 SKUs', color: '#0284c7' },
                { cat: 'Tools & Equipment', pct: 11, count: '2,083 SKUs', color: '#475569' },
              ].map((c, idx) => (
                <View key={idx} style={styles.catProgressRow}>
                  <View style={styles.catLabelRow}>
                    <Text style={styles.catNameText}>{c.cat}</Text>
                    <Text style={styles.catPctText}>{c.pct}% ({c.count})</Text>
                  </View>
                  <View style={styles.progressBarTrack}>
                    <View style={[styles.progressBarFill, { width: `${c.pct}%`, backgroundColor: c.color }]} />
                  </View>
                </View>
              ))}
            </View>

            {/* Action-Required Priority Queue (Screenshot 1) */}
            <View style={styles.cardContainer}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardTitle}>{t('actionRequiredQueue')}</Text>
                <View style={styles.queueCountBadge}>
                  <Text style={styles.queueCountBadgeText}>4 Critical</Text>
                </View>
              </View>

              {/* Priority Item 1: Kisan Agro */}
              <View style={styles.priorityCardItem}>
                <View style={styles.priorityCardTop}>
                  <View style={styles.tagPillYellow}>
                    <Text style={styles.tagPillYellowText}>Dealer License Renewal</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.reviewPriorityBtn}
                    onPress={() => {
                      setActiveTab('sellers');
                      const kisan = sellersList.find((s: any) => s.id === '1') || {
                        id: 'TAP-MH-2024-6841',
                        shop_name: 'Kisan Agro Supplies & Seeds',
                        owner_name: 'Rameshwar Patil',
                        phone: '+91 98221 44890',
                        district: 'Pune',
                      };
                      setSelectedSellerForReview(kisan);
                    }}
                  >
                    <Text style={styles.reviewPriorityBtnText}>Review & Verify</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.priorityItemTitle}>Kisan Agro Supplies, Baramati (Pune)</Text>
                <Text style={styles.priorityItemWarning}>
                  Missing Form 13 Pesticide License renewal attachment (Exp: 30 Sep).
                </Text>
              </View>

              {/* Priority Item 2: Bio-Stimulant Extra Yield */}
              <View style={styles.priorityCardItem}>
                <View style={styles.priorityCardTop}>
                  <View style={[styles.tagPillYellow, { backgroundColor: '#fee2e2' }]}>
                    <Text style={[styles.tagPillYellowText, { color: '#dc2626' }]}>Compliance Red Flag</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.reviewPriorityBtn, { backgroundColor: '#ffffff', borderColor: '#dc2626', borderWidth: 1 }]}
                    onPress={() => setActiveTab('products')}
                  >
                    <Text style={[styles.reviewPriorityBtnText, { color: '#dc2626' }]}>Inspect Listing</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.priorityItemTitle}>Bio-Stimulant Extra Yield 5L</Text>
                <Text style={styles.priorityItemWarning}>
                  Unregistered active ingredient reported by APMC surveillance officer.
                </Text>
              </View>
            </View>

            {/* Maharashtra APMC Regional Cluster Health */}
            <View style={styles.cardContainer}>
              <Text style={styles.cardTitle}>{t('maharashtraClusterHealth')}</Text>
              <Text style={styles.cardSubText}>Surveillance gateway connected to major agricultural hub mandis</Text>
              <View style={styles.clusterGrid}>
                {[
                  { hub: 'Nashik Core', farmers: '4,650 Farmers', lat: '12ms Latency' },
                  { hub: 'Pune / Baramati', farmers: '5,800 Farmers', lat: '9ms Latency' },
                  { hub: 'Kolhapur / Sangli', farmers: '3,710 Farmers', lat: '15ms Latency' },
                  { hub: 'Chhatrapati Sambhajinagar', farmers: '4,200 Farmers', lat: '14ms Latency' },
                  { hub: 'Amravati / Akola', farmers: '3,550 Farmers', lat: '18ms Latency' },
                  { hub: 'Nagpur / Wardha', farmers: '2,940 Farmers', lat: '22ms Latency' },
                ].map((c, idx) => (
                  <View key={idx} style={styles.clusterBox}>
                    <Text style={styles.clusterHubName}>{c.hub}</Text>
                    <Text style={styles.clusterFarmers}>{c.farmers}</Text>
                    <View style={styles.clusterStatusRow}>
                      <View style={styles.pulseGreenDot} />
                      <Text style={styles.clusterLatency}>{c.lat}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* ===================================================================== */}
        {/* TAB 2: USERS DIRECTORY (Matching Screenshot 2)                         */}
        {/* ===================================================================== */}
        {activeTab === 'users' && (
          <View style={styles.tabContentContainer}>
            {/* Search Input */}
            <View style={styles.searchBarBox}>
              <Ionicons name="search" size={17} color="#64748b" style={{ marginRight: 6 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search user by name, mobile, district..."
                placeholderTextColor="#94a3b8"
                value={userSearch}
                onChangeText={setUserSearch}
              />
              {userSearch.length > 0 && (
                <TouchableOpacity onPress={() => setUserSearch('')}>
                  <Ionicons name="close-circle" size={16} color="#94a3b8" />
                </TouchableOpacity>
              )}
            </View>

            {/* Filter Pills */}
            <View style={styles.filterPillsRow}>
              {['all', 'farmer', 'seller'].map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.filterChip, userRoleFilter === r && styles.filterChipActive]}
                  onPress={() => setUserRoleFilter(r)}
                >
                  <Text style={[styles.filterChipText, userRoleFilter === r && styles.filterChipTextActive]}>
                    {r.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Users List */}
            {usersList.map((usr: any) => (
              <View key={usr.id} style={styles.userCardItem}>
                <View style={styles.userCardHeader}>
                  <View style={styles.userAvatarSquare}>
                    <Text style={styles.userAvatarSquareText}>
                      {(usr.name || 'U').charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.userNameText}>{usr.name}</Text>
                    <Text style={styles.userPhoneText}>{usr.phone} • {usr.district || 'Maharashtra'}</Text>
                  </View>
                  <View
                    style={[
                      styles.roleTagPill,
                      usr.role === 'seller' ? { backgroundColor: '#fef3c7' } : { backgroundColor: '#dcfce7' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.roleTagPillText,
                        usr.role === 'seller' ? { color: '#b45309' } : { color: '#15803d' },
                      ]}
                    >
                      {usr.role.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.userCardFooter}>
                  <View style={styles.kycStatusRow}>
                    <Ionicons name="shield-checkmark" size={14} color="#15803d" style={{ marginRight: 4 }} />
                    <Text style={styles.kycStatusText}>Aadhaar eKYC Verified</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.manageUserBtn}
                    onPress={() => Alert.alert('User Audit', `User #${usr.id} - ${usr.name}\nStatus: Active in APMC Gateway`)}
                  >
                    <Text style={styles.manageUserBtnText}>Audit Profile</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ===================================================================== */}
        {/* TAB 3: SELLERS VERIFICATION QUEUE (Matching Screenshot 3 & 4)          */}
        {/* ===================================================================== */}
        {activeTab === 'sellers' && (
          <View style={styles.tabContentContainer}>
            {/* MahaAgri Verification Protocol Banner */}
            <View style={styles.protocolBannerBox}>
              <View style={styles.protocolBannerTop}>
                <Ionicons name="shield-checkmark" size={18} color="#b45309" style={{ marginRight: 6 }} />
                <Text style={styles.protocolBannerTitle}>MahaAgri APMC Verification Protocol</Text>
                <View style={styles.mandatoryPill}>
                  <Text style={styles.mandatoryPillText}>Mandatory</Text>
                </View>
              </View>
              <Text style={styles.protocolBannerDesc}>
                Applications are legally binding under Maharashtra Agricultural Produce Marketing Act. Automatic approvals
                are disabled — each dealer license, CIB/RC certificate, and GSTIN requires human officer review.
              </Text>
            </View>

            {/* 5 Application Counts (Horizontal Scroll) */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.countsScroll}>
              <View style={styles.countCardMini}>
                <Text style={styles.countCardMiniVal}>{sellersCounts.total_applications || 1420}</Text>
                <Text style={styles.countCardMiniLabel}>Total Applications</Text>
              </View>
              <View style={[styles.countCardMini, { borderColor: '#f59e0b', backgroundColor: '#fffbeb' }]}>
                <Text style={[styles.countCardMiniVal, { color: '#b45309' }]}>
                  {sellersCounts.pending_review || 18}
                </Text>
                <Text style={styles.countCardMiniLabel}>Pending Review (Urgent)</Text>
              </View>
              <View style={styles.countCardMini}>
                <Text style={[styles.countCardMiniVal, { color: '#15803d' }]}>
                  {sellersCounts.approved || 1365}
                </Text>
                <Text style={styles.countCardMiniLabel}>Approved</Text>
              </View>
              <View style={styles.countCardMini}>
                <Text style={[styles.countCardMiniVal, { color: '#0284c7' }]}>
                  {sellersCounts.more_info || 23}
                </Text>
                <Text style={styles.countCardMiniLabel}>Action / Info</Text>
              </View>
              <View style={styles.countCardMini}>
                <Text style={[styles.countCardMiniVal, { color: '#dc2626' }]}>
                  {sellersCounts.rejected || 14}
                </Text>
                <Text style={styles.countCardMiniLabel}>Rejected</Text>
              </View>
            </ScrollView>

            {/* Sub-Tabs: Pending (18), Approved (1,365), More Info (23), Rejected (14) */}
            <View style={styles.filterPillsRow}>
              {[
                { key: 'pending', label: `Pending (${sellersCounts.pending_review || 18})` },
                { key: 'approved', label: `Approved (${sellersCounts.approved || 1365})` },
                { key: 'more_info', label: `More Info (${sellersCounts.more_info || 23})` },
                { key: 'rejected', label: `Rejected (${sellersCounts.rejected || 14})` },
              ].map((tab) => (
                <TouchableOpacity
                  key={tab.key}
                  style={[styles.filterChip, sellerSubTab === tab.key && styles.filterChipActive]}
                  onPress={() => setSellerSubTab(tab.key as any)}
                >
                  <Text style={[styles.filterChipText, sellerSubTab === tab.key && styles.filterChipTextActive]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Seller Cards in Verification Queue */}
            {sellersList.map((seller: any) => (
              <View key={seller.id} style={styles.sellerQueueCard}>
                <View style={styles.sellerQueueHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sellerShopTitle}>{seller.shop_name}</Text>
                    {seller.shop_name_mr && <Text style={styles.sellerShopTitleMr}>{seller.shop_name_mr}</Text>}
                    <Text style={styles.sellerIdCode}>ID: {seller.id}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusPillBadge,
                      seller.status === 'approved'
                        ? { backgroundColor: '#dcfce7' }
                        : seller.status === 'rejected'
                        ? { backgroundColor: '#fee2e2' }
                        : { backgroundColor: '#fef3c7' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillBadgeText,
                        seller.status === 'approved'
                          ? { color: '#15803d' }
                          : seller.status === 'rejected'
                          ? { color: '#dc2626' }
                          : { color: '#b45309' },
                      ]}
                    >
                      {seller.status === 'approved' ? 'Approved / मंजूर' : 'Pending Review / पडताळणी प्रलंबित'}
                    </Text>
                  </View>
                </View>

                {/* Details */}
                <View style={styles.sellerDetailRow}>
                  <Ionicons name="person-outline" size={14} color="#64748b" style={{ marginRight: 6 }} />
                  <Text style={styles.sellerDetailText}>
                    {seller.owner_name} {seller.owner_name_mr ? `(${seller.owner_name_mr})` : ''} • Phone: {seller.phone}
                  </Text>
                </View>
                <View style={styles.sellerDetailRow}>
                  <Ionicons name="location-outline" size={14} color="#64748b" style={{ marginRight: 6 }} />
                  <Text style={styles.sellerDetailText}>
                    {seller.district || 'Baramati APMC Yard, Pune District, Maharashtra'}
                  </Text>
                </View>

                {/* Document Verification Box */}
                <View style={styles.docVerifyBox}>
                  <View style={styles.docCheckRow}>
                    <Ionicons name="checkmark-circle" size={15} color="#15803d" style={{ marginRight: 6 }} />
                    <Text style={styles.docCheckText}>GSTIN Certificate ({seller.gstin || '27AABCK0982M1Z2'}) Verified</Text>
                  </View>
                  <View style={styles.docCheckRow}>
                    <Ionicons name="checkmark-circle" size={15} color="#15803d" style={{ marginRight: 6 }} />
                    <Text style={styles.docCheckText}>Shop Act & APMC Trade Permit Verified</Text>
                  </View>
                  {seller.license_needed && (
                    <View style={[styles.docCheckRow, { backgroundColor: '#fffbeb', padding: 6, borderRadius: 6 }]}>
                      <Ionicons name="warning" size={15} color="#d97706" style={{ marginRight: 6 }} />
                      <Text style={[styles.docCheckText, { color: '#b45309' }]}>
                        CIB/RC Pesticide License: Form 13 Renewal Awaiting Review
                      </Text>
                    </View>
                  )}
                </View>

                {/* CTA Button (Matches Screenshot 3) */}
                <TouchableOpacity
                  style={styles.reviewApplicationCta}
                  onPress={() => setSelectedSellerForReview(seller)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.reviewApplicationCtaText}>Review Application / अर्ज तपासा</Text>
                  <Ionicons name="arrow-forward" size={16} color="#ffffff" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* ===================================================================== */}
        {/* TAB 4: PRODUCTS DIRECTORY & MODERATION (Matching Screenshot 5)          */}
        {/* ===================================================================== */}
        {activeTab === 'products' && (
          <View style={styles.tabContentContainer}>
            {/* Products Metrics Row */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.countsScroll}>
              <View style={styles.countCardMini}>
                <Text style={styles.countCardMiniVal}>{productsCounts.total_listings || 18940}</Text>
                <Text style={styles.countCardMiniLabel}>Total Listings</Text>
              </View>
              <View style={styles.countCardMini}>
                <Text style={[styles.countCardMiniVal, { color: '#15803d' }]}>
                  {productsCounts.active_live || 17820}
                </Text>
                <Text style={styles.countCardMiniLabel}>Active / Live (94.1%)</Text>
              </View>
              <View style={[styles.countCardMini, { borderColor: '#f59e0b', backgroundColor: '#fffbeb' }]}>
                <Text style={[styles.countCardMiniVal, { color: '#b45309' }]}>
                  {productsCounts.pending_review || 42}
                </Text>
                <Text style={styles.countCardMiniLabel}>Pending Review</Text>
              </View>
              <View style={[styles.countCardMini, { borderColor: '#ef4444', backgroundColor: '#fef2f2' }]}>
                <Text style={[styles.countCardMiniVal, { color: '#dc2626' }]}>
                  {productsCounts.flagged || 16}
                </Text>
                <Text style={styles.countCardMiniLabel}>Reported / Flagged</Text>
              </View>
            </ScrollView>

            {/* Filter Pills */}
            <View style={styles.filterPillsRow}>
              {[
                { key: 'pending', label: 'Pending Review' },
                { key: 'flagged', label: 'Flagged / Priority' },
                { key: 'active', label: 'Active Listings' },
              ].map((sub) => (
                <TouchableOpacity
                  key={sub.key}
                  style={[styles.filterChip, productSubTab === sub.key && styles.filterChipActive]}
                  onPress={() => setProductSubTab(sub.key as any)}
                >
                  <Text style={[styles.filterChipText, productSubTab === sub.key && styles.filterChipTextActive]}>
                    {sub.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Product Cards */}
            {productsList.map((prod: any) => (
              <View key={prod.id} style={styles.productCardBox}>
                <View style={styles.productCardTopRow}>
                  <Image
                    source={{
                      uri:
                        prod.image_url ||
                        'https://images.unsplash.com/photo-1592417817098-8f3d6ef23992?auto=format&fit=crop&w=300&q=80',
                    }}
                    style={styles.productThumb}
                  />
                  <View style={{ flex: 1 }}>
                    <View style={styles.badgeWrapRow}>
                      <View
                        style={[
                          styles.flagBadgePill,
                          prod.status === 'flagged' ? { backgroundColor: '#fee2e2' } : { backgroundColor: '#fef3c7' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.flagBadgePillText,
                            prod.status === 'flagged' ? { color: '#dc2626' } : { color: '#b45309' },
                          ]}
                        >
                          {prod.status === 'flagged' ? 'Flagged by APMC Officer' : 'Pending Review'}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.productTitleText}>{prod.title}</Text>
                    <Text style={styles.productPriceText}>
                      {prod.price} <Text style={styles.productMrpText}>{prod.original_price || ''}</Text>
                    </Text>
                    <Text style={styles.productSellerText}>Seller: {prod.seller_name}</Text>
                  </View>
                </View>

                {prod.flag_reason && (
                  <View style={styles.flagReasonBox}>
                    <Ionicons name="warning" size={14} color="#dc2626" style={{ marginRight: 6 }} />
                    <Text style={styles.flagReasonText}>{prod.flag_reason}</Text>
                  </View>
                )}

                {/* Product Action Buttons */}
                <View style={styles.productActionRow}>
                  <TouchableOpacity
                    style={styles.prodActionGreen}
                    onPress={() => handleProductAction(prod.id, 'approve')}
                  >
                    <Text style={styles.prodActionGreenText}>{t('approve')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.prodActionRedOutline}
                    onPress={() => handleProductAction(prod.id, 'reject', 'APMC compliance breach')}
                  >
                    <Text style={styles.prodActionRedOutlineText}>{t('reject')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.prodActionRedSolid}
                    onPress={() => handleProductAction(prod.id, 'suspend', 'Immediate suspension')}
                  >
                    <Text style={styles.prodActionRedSolidText}>{t('suspend')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {/* Inspection Review & Enforcement Console (Case #AUD-8521) */}
            {selectedEnforcementProduct && (
              <View style={styles.enforcementConsoleCard}>
                <View style={styles.enforcementHeader}>
                  <Ionicons name="shield-checkmark" size={18} color="#15803d" style={{ marginRight: 6 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.enforcementTitle}>Inspection Review & Enforcement</Text>
                    <Text style={styles.enforcementSub}>Live audit console for {selectedEnforcementProduct.title}</Text>
                  </View>
                  <View style={styles.caseBadge}>
                    <Text style={styles.caseBadgeText}>CASE #AUD-8521</Text>
                  </View>
                </View>

                <View style={styles.enforcementMetaGrid}>
                  <View style={styles.metaRowTwoCol}>
                    <View style={styles.metaCol}>
                      <Text style={styles.metaColLabel}>Manufacturer</Text>
                      <Text style={styles.metaColVal}>Krushna Bio-Tech Pvt Ltd</Text>
                    </View>
                    <View style={styles.metaCol}>
                      <Text style={styles.metaColLabel}>Batch & Lot Number</Text>
                      <Text style={styles.metaColVal}>KB-2024-OCT-09</Text>
                    </View>
                  </View>
                  <View style={styles.metaRowTwoCol}>
                    <View style={styles.metaCol}>
                      <Text style={styles.metaColLabel}>CIB/RC Status</Text>
                      <Text style={[styles.metaColVal, { color: '#dc2626' }]}>Missing Class IV Seal</Text>
                    </View>
                    <View style={styles.metaCol}>
                      <Text style={styles.metaColLabel}>Declared Composition</Text>
                      <Text style={styles.metaColVal}>Fulvic Acid 12% + Seaweed</Text>
                    </View>
                  </View>
                </View>

                {/* Administrative Ruling 4 Buttons */}
                <Text style={styles.rulingTitle}>ADMINISTRATIVE RULING</Text>
                <View style={styles.rulingGrid}>
                  <TouchableOpacity
                    style={styles.rulingBtnGreen}
                    onPress={() => handleProductAction(selectedEnforcementProduct.id, 'approve')}
                  >
                    <Text style={styles.rulingBtnGreenText}>{t('approve')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.rulingBtnRedOutline}
                    onPress={() => handleProductAction(selectedEnforcementProduct.id, 'reject', 'CIB Seal Missing')}
                  >
                    <Text style={styles.rulingBtnRedOutlineText}>{t('reject')}</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.rulingGrid}>
                  <TouchableOpacity
                    style={styles.rulingBtnGray}
                    onPress={() => handleProductAction(selectedEnforcementProduct.id, 'hide')}
                  >
                    <Text style={styles.rulingBtnGrayText}>{t('hideListing')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.rulingBtnRedSolid}
                    onPress={() => handleProductAction(selectedEnforcementProduct.id, 'suspend', 'Chemical check failure')}
                  >
                    <Text style={styles.rulingBtnRedSolidText}>{t('suspend')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}

        {/* ===================================================================== */}
        {/* TAB 5: ORDERS GOVERNANCE (Matching New Image 1)                        */}
        {/* ===================================================================== */}
        {activeTab === 'orders' && (
          <View style={styles.tabContentContainer}>
            {/* Header sub-banner */}
            <View style={styles.orderGovHeaderBox}>
              <View style={styles.greenDot} />
              <Text style={styles.orderGovTitle}>
                Orders Governance / {getLocText('Order Management', 'ऑर्डर व्यवस्थापन', 'ऑर्डर प्रबंधन')}
              </Text>
              <View style={styles.adminGovBadge}>
                <Text style={styles.adminGovBadgeText}>{t('adminGovBadge')}</Text>
              </View>
            </View>

            {/* 4 Counter Cards (Total Orders, Fulfillment Health, Attention Needed, Today's Volume) */}
            <View style={styles.metricsTwoColGrid}>
              <View style={styles.metricCardBox}>
                <View style={styles.metricTopRow}>
                  <Text style={styles.metricCardLabel}>
                    Total Orders / {getLocText('Total', 'एकूण', 'कुल')}
                  </Text>
                  <Ionicons name="receipt-outline" size={16} color="#15803d" />
                </View>
                <Text style={styles.metricCardValue}>
                  {ordersData?.metrics?.total_orders || '1,12,450'}
                </Text>
                <Text style={styles.metricCardSubText}>₹4.82 Cr GMV</Text>
              </View>

              <View style={styles.metricCardBox}>
                <View style={styles.metricTopRow}>
                  <Text style={styles.metricCardLabel}>Fulfillment Health</Text>
                  <Ionicons name="car-outline" size={16} color="#15803d" />
                </View>
                <Text style={[styles.metricCardValue, { color: '#15803d' }]}>
                  {ordersData?.metrics?.fulfillment_health || '98.1%'}
                </Text>
                <Text style={styles.metricCardSubText}>On-Time Rate (48h SLA)</Text>
              </View>

              <View style={[styles.metricCardBox, { borderColor: '#fca5a5', backgroundColor: '#fff5f5' }]}>
                <View style={styles.metricTopRow}>
                  <Text style={[styles.metricCardLabel, { color: '#dc2626' }]}>Attention Needed</Text>
                  <Ionicons name="warning-outline" size={16} color="#dc2626" />
                </View>
                <View style={styles.metricValueWithBadge}>
                  <Text style={[styles.metricCardValue, { color: '#dc2626' }]}>
                    {ordersData?.metrics?.attention_needed || '28'}
                  </Text>
                  <View style={styles.escalatedBadge}>
                    <Text style={styles.escalatedBadgeText}>Escalated</Text>
                  </View>
                </View>
                <Text style={styles.metricCardSubText}>Delayed: 14 • Disputed: 9 • Review: 5</Text>
              </View>

              <View style={styles.metricCardBox}>
                <View style={styles.metricTopRow}>
                  <Text style={styles.metricCardLabel}>Today's Volume</Text>
                  <Ionicons name="trending-up-outline" size={16} color="#15803d" />
                </View>
                <Text style={styles.metricCardValue}>
                  {ordersData?.metrics?.todays_volume || '1,420'}
                </Text>
                <Text style={styles.metricCardSubText}>₹18.6 Lakhs processed</Text>
              </View>
            </View>

            {/* Search Bar (#KL-) */}
            <View style={styles.searchBarBox}>
              <Ionicons name="search" size={16} color="#64748b" style={{ marginRight: 6 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by #KL- or customer name..."
                placeholderTextColor="#94a3b8"
                value={ordersSearch}
                onChangeText={setOrdersSearch}
              />
              {ordersSearch.length > 0 && (
                <TouchableOpacity onPress={() => setOrdersSearch('')}>
                  <Ionicons name="close-circle" size={16} color="#94a3b8" />
                </TouchableOpacity>
              )}
            </View>

            {/* Filter Pills */}
            <View style={styles.filterPillsRow}>
              {[
                { key: 'all', label: 'All Orders (1,12,450)' },
                { key: 'active', label: 'Active / In Transit (3,420)' },
                { key: 'delayed', label: 'Delayed (14)' },
              ].map((p) => (
                <TouchableOpacity
                  key={p.key}
                  style={[styles.filterChip, ordersFilter === p.key && styles.filterChipActive]}
                  onPress={() => setOrdersFilter(p.key)}
                >
                  <Text style={[styles.filterChipText, ordersFilter === p.key && styles.filterChipTextActive]}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* APMC SLA Escalation Alert Box */}
            <View style={styles.slaAlertBox}>
              <Ionicons name="shield-outline" size={18} color="#b45309" style={{ marginRight: 6 }} />
              <Text style={styles.slaAlertText}>
                {getLocText(
                  ordersData?.sla_escalation_alert || 'APMC SLA Escalation: 2 orders require immediate admin arbitration.',
                  ordersData?.sla_escalation_alert_mr
                )}
              </Text>
            </View>

            {/* Critical Ledger Feed Header */}
            <View style={styles.feedHeaderRow}>
              <Text style={styles.feedHeaderTitle}>Critical Ledger Feed</Text>
              <View style={styles.feedCountBadge}>
                <Text style={styles.feedCountBadgeText}>3 Actionable</Text>
              </View>
              <Text style={styles.feedSortedText}>Sorted by: Urgency</Text>
            </View>

            {/* Order Card 1: #KL-90481 Dispute Pending */}
            {(ordersData?.orders || []).map((ord: any) => (
              <View
                key={ord.id}
                style={[
                  styles.orderFeedCard,
                  ord.status === 'dispute_pending' || ord.status === 'under_arbitration'
                    ? { borderColor: '#ef4444' }
                    : ord.status === 'overdue_48h'
                    ? { borderColor: '#f59e0b' }
                    : { borderColor: '#e2e8f0' },
                ]}
              >
                {/* Top Number + Status Badge */}
                <View style={styles.orderTopRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.orderNumText}>{ord.order_number}</Text>
                    <View style={styles.priorityMiniBadge}>
                      <Text style={styles.priorityMiniBadgeText}>{ord.priority}</Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.orderStatusBadge,
                      { backgroundColor: ord.status_color === '#dc2626' ? '#fee2e2' : '#fef3c7' },
                    ]}
                  >
                    <Text style={[styles.orderStatusBadgeText, { color: ord.status_color }]}>
                      {ord.status_badge}
                    </Text>
                  </View>
                </View>
                <Text style={styles.orderDateText}>{ord.date}</Text>

                {/* Farmer & Seller Info Two-Col Box */}
                <View style={styles.orderPartiesBox}>
                  <View style={styles.orderPartyCol}>
                    <Text style={styles.partyRoleLabel}>
                      FARMER / {getLocText('Farmer', 'शेतकरी', 'किसान')}
                    </Text>
                    <Text style={styles.partyNameText}>
                      {getLocText(ord.farmer_name, ord.farmer_name_mr)}
                    </Text>
                    <Text style={styles.partyLocText}>{ord.farmer_location}</Text>
                  </View>
                  <View style={styles.orderPartyCol}>
                    <Text style={styles.partyRoleLabel}>
                      SELLER / {getLocText('Seller', 'विक्रेता', 'विक्रेता')}
                    </Text>
                    <Text style={styles.partyNameText}>
                      {getLocText(ord.seller_name, ord.seller_name_mr)}
                    </Text>
                    <Text style={styles.partyLocText}>{ord.seller_hub}</Text>
                  </View>
                </View>

                {/* Product & Price */}
                <View style={styles.orderItemBox}>
                  <Ionicons name="cube-outline" size={15} color="#15803d" style={{ marginRight: 6 }} />
                  <Text style={styles.orderItemTitle}>
                    {getLocText(ord.product_title, ord.product_title_mr)}
                  </Text>
                </View>

                <View style={styles.orderPriceRow}>
                  <Text style={styles.orderTotalAmount}>Total: {ord.total_amount}</Text>
                  <View style={styles.paymentPillGreen}>
                    <Ionicons name="checkmark-circle" size={13} color="#15803d" style={{ marginRight: 4 }} />
                    <Text style={styles.paymentPillGreenText}>
                      {getLocText(ord.payment_status, ord.payment_status_mr)}
                    </Text>
                  </View>
                </View>

                {/* Details Notice if Dispute or Breach */}
                {ord.dispute_details && (
                  <View style={styles.disputeDetailsNotice}>
                    <Ionicons name="warning" size={14} color="#dc2626" style={{ marginRight: 6 }} />
                    <Text style={styles.disputeDetailsNoticeText}>
                      <Text style={{ fontWeight: '700' }}>Dispute #{ord.dispute_id} Raised: </Text>
                      {getLocText(ord.dispute_details, ord.dispute_details_mr)}
                    </Text>
                  </View>
                )}

                {ord.breach_details && (
                  <View style={[styles.disputeDetailsNotice, { backgroundColor: '#fffbeb', borderColor: '#fef3c7' }]}>
                    <Ionicons name="alert-circle" size={14} color="#d97706" style={{ marginRight: 6 }} />
                    <Text style={[styles.disputeDetailsNoticeText, { color: '#b45309' }]}>
                      <Text style={{ fontWeight: '700' }}>Logistics Breach: </Text>
                      {getLocText(ord.breach_details, ord.breach_details_mr)}
                    </Text>
                  </View>
                )}

                {/* Action Buttons */}
                <View style={styles.orderActionRow}>
                  {ord.has_investigate && (
                    <>
                      <TouchableOpacity
                        style={styles.investigateBtn}
                        onPress={() => {
                          handleOrderAction(ord.id, 'investigate_dispute');
                          setActiveTab('disputes');
                        }}
                      >
                        <Ionicons name="shield-half" size={15} color="#ffffff" style={{ marginRight: 4 }} />
                        <Text style={styles.investigateBtnText}>{t('investigateDispute')}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.auditBtnOutline}
                        onPress={() => Alert.alert('Audit', `Audit log for order ${ord.order_number}`)}
                      >
                        <Ionicons name="document-text-outline" size={15} color="#0f172a" style={{ marginRight: 4 }} />
                        <Text style={styles.auditBtnOutlineText}>{t('auditTrail')}</Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {ord.can_track_transporter && (
                    <>
                      <TouchableOpacity
                        style={[styles.investigateBtn, { backgroundColor: '#d97706' }]}
                        onPress={() => handleOrderAction(ord.id, 'track_transporter')}
                      >
                        <Ionicons name="navigate" size={15} color="#ffffff" style={{ marginRight: 4 }} />
                        <Text style={styles.investigateBtnText}>{t('trackTransporter')}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.auditBtnOutline}
                        onPress={() => handleOrderAction(ord.id, 'contact_merchant')}
                      >
                        <Ionicons name="call-outline" size={15} color="#0f172a" style={{ marginRight: 4 }} />
                        <Text style={styles.auditBtnOutlineText}>{t('contactMerchant')}</Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {ord.is_normal && (
                    <TouchableOpacity
                      style={[styles.auditBtnOutline, { flex: 1 }]}
                      onPress={() => Alert.alert('Waybill Details', `Waybill generated for ${ord.order_number}`)}
                    >
                      <Text style={styles.auditBtnOutlineText}>View Details & Waybill →</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ===================================================================== */}
        {/* TAB 6: FINANCE & ESCROW SETTLEMENT (Matching New Image 2)              */}
        {/* ===================================================================== */}
        {activeTab === 'finance' && (
          <View style={styles.tabContentContainer}>
            {/* Top RBI Compliance Banner */}
            <View style={styles.rbiBannerBox}>
              <Ionicons name="lock-closed" size={13} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={styles.rbiBannerText} numberOfLines={1}>
                RBI & APMC Escrow Compliant • 256-Bit Financial Encryption
              </Text>
            </View>

            {/* Header with Officer badge */}
            <View style={styles.financeHeaderRow}>
              <View style={styles.escrowGovBadge}>
                <Ionicons name="shield-checkmark" size={14} color="#15803d" style={{ marginRight: 4 }} />
                <Text style={styles.escrowGovBadgeText}>ESCROW GOVERNANCE</Text>
              </View>
              <Text style={styles.officerNameTag}>Suresh Deshmukh (APMC Auditor)</Text>
            </View>

            {/* Financial Portfolio Overview (Oct 2024 Cycle) */}
            <View style={styles.cardContainer}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardTitle}>Financial Portfolio Overview</Text>
                <Text style={styles.cardCycleTag}>Oct 2024 Cycle</Text>
              </View>

              <View style={styles.metricsTwoColGrid}>
                {/* GMV */}
                <View style={styles.metricCardBox}>
                  <View style={styles.metricTopRow}>
                    <Text style={styles.metricCardLabel}>Total GMV (YTD)</Text>
                    <Text style={styles.growthGreen}>+18.2%</Text>
                  </View>
                  <Text style={styles.metricCardValue}>
                    {financeData?.portfolio?.total_gmv || '₹4,82,40,900'}
                  </Text>
                  <Text style={styles.metricCardSubText}>Gross Mandi Volume</Text>
                </View>

                {/* Successful Payments */}
                <View style={styles.metricCardBox}>
                  <View style={styles.metricTopRow}>
                    <Text style={styles.metricCardLabel}>Successful Pymts</Text>
                    <Text style={styles.growthGreen}>97.06%</Text>
                  </View>
                  <Text style={[styles.metricCardValue, { color: '#15803d' }]}>
                    {financeData?.portfolio?.successful_payments || '₹4,68,15,400'}
                  </Text>
                  <Text style={styles.metricCardSubText}>1,09,240 verified txns</Text>
                </View>

                {/* Pending Escrow */}
                <View style={[styles.metricCardBox, { backgroundColor: '#fffbeb', borderColor: '#fde68a' }]}>
                  <View style={styles.metricTopRow}>
                    <Text style={[styles.metricCardLabel, { color: '#b45309' }]}>Pending Escrow</Text>
                    <Text style={styles.warnPillText}>28 Orders</Text>
                  </View>
                  <Text style={[styles.metricCardValue, { color: '#b45309' }]}>
                    {financeData?.portfolio?.pending_escrow || '₹11,45,500'}
                  </Text>
                  <Text style={styles.metricCardSubText}>Awaiting delivery sign-off</Text>
                </View>

                {/* Seller Payouts */}
                <View style={styles.metricCardBox}>
                  <View style={styles.metricTopRow}>
                    <Text style={styles.metricCardLabel}>Seller Payouts</Text>
                    <Text style={styles.grayTag}>T+2 APMC</Text>
                  </View>
                  <Text style={styles.metricCardValue}>
                    {financeData?.portfolio?.seller_payouts || '₹4,42,80,000'}
                  </Text>
                  <Text style={styles.metricCardSubText}>Direct Merchant NEFT</Text>
                </View>
              </View>
            </View>

            {/* Live Audit Ledger Entries (Real-time sync with Banking Escrow) */}
            <View style={styles.feedHeaderRow}>
              <Ionicons name="receipt-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.feedHeaderTitle}>Live Audit Ledger Entries</Text>
              <Text style={styles.feedSortedText}>Real-time Escrow Sync</Text>
            </View>

            {/* Transaction Cards */}
            {(financeData?.transactions || []).map((txn: any) => (
              <View
                key={txn.id}
                style={[
                  styles.txnCardBox,
                  txn.status === 'escrow_held' ? { borderColor: '#f59e0b' } : { borderColor: '#e2e8f0' },
                ]}
              >
                <View style={styles.txnHeaderRow}>
                  <View>
                    <Text style={styles.txnIdText}>{txn.txn_number}</Text>
                    <Text style={styles.txnOrderText}>{txn.order_number}</Text>
                  </View>
                  <View
                    style={[
                      styles.orderStatusBadge,
                      { backgroundColor: txn.status === 'settled' ? '#dcfce7' : '#fef3c7' },
                    ]}
                  >
                    <Text style={[styles.orderStatusBadgeText, { color: txn.status_color }]}>
                      {txn.status_badge}
                    </Text>
                  </View>
                </View>

                <Text style={styles.txnProductTitle}>{txn.product_title}</Text>

                <View style={styles.txnValueRow}>
                  <Text style={styles.txnValueLabel}>Escrow Value:</Text>
                  <Text style={styles.txnValueAmount}>{txn.escrow_value}</Text>
                </View>

                <View style={styles.orderPartiesBox}>
                  <View style={styles.orderPartyCol}>
                    <Text style={styles.partyRoleLabel}>{txn.payer_role || 'PAYER (FARMER)'}</Text>
                    <Text style={styles.partyNameText}>{txn.payer_name}</Text>
                    <Text style={styles.partyLocText}>{txn.payer_location}</Text>
                  </View>
                  <View style={styles.orderPartyCol}>
                    <Text style={styles.partyRoleLabel}>{txn.payee_role || 'PAYEE (MERCHANT)'}</Text>
                    <Text style={styles.partyNameText}>{txn.payee_name}</Text>
                    <Text style={styles.partyLocText}>{txn.payee_location}</Text>
                  </View>
                </View>

                {txn.dispute_notice && (
                  <View style={styles.disputeDetailsNotice}>
                    <Ionicons name="information-circle" size={14} color="#d97706" style={{ marginRight: 6 }} />
                    <Text style={[styles.disputeDetailsNoticeText, { color: '#b45309' }]}>
                      {getLocText(txn.dispute_notice, txn.dispute_notice_mr)}
                    </Text>
                  </View>
                )}

                {/* Action Buttons */}
                <View style={styles.orderActionRow}>
                  {txn.can_inspect_escrow && (
                    <>
                      <TouchableOpacity
                        style={styles.investigateBtn}
                        onPress={() => handleFinanceAction(txn.id, 'release_escrow')}
                      >
                        <Text style={styles.investigateBtnText}>{t('inspectEscrow')}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.auditBtnOutline}
                        onPress={() => Alert.alert('Escrow Audit', `Transaction ${txn.txn_number} verified with Razorpay vault.`)}
                      >
                        <Text style={styles.auditBtnOutlineText}>{t('auditTrail')}</Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {txn.is_settled && (
                    <>
                      <TouchableOpacity
                        style={[styles.auditBtnOutline, { flex: 1 }]}
                        onPress={() => Alert.alert('Settlement Slip', `Settlement #STL-88930 for ₹2,250 verified.`)}
                      >
                        <Text style={styles.auditBtnOutlineText}>{t('viewSettlementSlip')}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.auditBtnOutline, { flex: 1 }]}
                        onPress={() => Alert.alert('GST Invoice', 'Invoice GST-MH-2024-88910 generated.')}
                      >
                        <Text style={styles.auditBtnOutlineText}>Download GST Invoice</Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {txn.can_recheck_gateway && (
                    <TouchableOpacity
                      style={[styles.auditBtnOutline, { flex: 1 }]}
                      onPress={() => handleFinanceAction(txn.id, 'recheck_gateway')}
                    >
                      <Ionicons name="refresh" size={14} color="#0f172a" style={{ marginRight: 4 }} />
                      <Text style={styles.auditBtnOutlineText}>{t('recheckGateway')}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ===================================================================== */}
        {/* TAB 7: REPORTS & MARKET VELOCITY (Matching New Image 3)                */}
        {/* ===================================================================== */}
        {activeTab === 'reports' && (
          <View style={styles.tabContentContainer}>
            {/* Top Period Filter & Export Row */}
            <View style={styles.reportsFilterRow}>
              <View style={styles.periodPillRow}>
                <TouchableOpacity style={styles.periodChip}>
                  <Text style={styles.periodChipText}>Last 7 Days</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.periodChip, styles.periodChipActive]}>
                  <Text style={[styles.periodChipText, styles.periodChipTextActive]}>This Month (Oct 2024)</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.periodChip}>
                  <Text style={styles.periodChipText}>Q3 FY24</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.exportCsvBtn}
                onPress={() => Alert.alert('Export Report', 'Compiling APMC Compliance & Velocity Ledger CSV...')}
              >
                <Ionicons name="download-outline" size={15} color="#ffffff" style={{ marginRight: 4 }} />
                <Text style={styles.exportCsvBtnText}>Export CSV / PDF</Text>
              </TouchableOpacity>
            </View>

            {/* Executive Market Velocity & Compliance Ledger */}
            <View style={styles.cardContainer}>
              <Text style={styles.cardTitle}>Executive Market Velocity & Compliance Ledger</Text>
              <Text style={styles.cardSubText}>Real-time sync • Oct 2024</Text>

              <View style={styles.metricsTwoColGrid}>
                {/* GMV */}
                <View style={styles.metricCardBox}>
                  <Text style={styles.metricCardLabel}>Gross Order Value (GMV)</Text>
                  <Text style={styles.metricCardValue}>
                    {reportsData?.executive?.gmv || '₹4,82,40,900'}
                  </Text>
                  <Text style={styles.growthGreen}>+21.4% vs previous month</Text>
                </View>

                {/* Platform Revenue */}
                <View style={styles.metricCardBox}>
                  <Text style={styles.metricCardLabel}>Platform Revenue (2%)</Text>
                  <Text style={[styles.metricCardValue, { color: '#15803d' }]}>
                    {reportsData?.executive?.platform_revenue || '₹9,64,818'}
                  </Text>
                  <Text style={styles.metricCardSubText}>Net Margin Excl. Mandi Cess</Text>
                </View>

                {/* User & Merchant Base */}
                <View style={styles.metricCardBox}>
                  <Text style={styles.metricCardLabel}>User & Merchant Base</Text>
                  <Text style={styles.metricCardValue}>
                    {reportsData?.executive?.farmers_count || '48,250'}
                  </Text>
                  <Text style={styles.metricCardSubText}>Farmers (+18.2%) • 1,420 Dealers</Text>
                </View>

                {/* Disputes & Returns */}
                <View style={styles.metricCardBox}>
                  <Text style={styles.metricCardLabel}>Disputes & Returns</Text>
                  <Text style={[styles.metricCardValue, { color: '#0284c7' }]}>
                    {reportsData?.executive?.active_disputes || '28'} Active
                  </Text>
                  <Text style={styles.metricCardSubText}>0.14% Dispute Rate (LOW RISK)</Text>
                </View>
              </View>
            </View>

            {/* Orders & GMV Velocity Over Time (Weekly chart) */}
            <View style={styles.cardContainer}>
              <Text style={styles.cardTitle}>Orders & GMV Velocity Over Time</Text>
              <Text style={styles.cardSubText}>Weekly dispatch pace across registered Maharashtra APMCs</Text>

              <View style={styles.chartAreaWrap}>
                {(reportsData?.orders_velocity_chart?.weeks || [
                  { week: 'W40 (Oct 1-7)', label: '21k' },
                  { week: 'W41 (Oct 8-14)', label: '28k' },
                  { week: 'W42 (Oct 15-21)', label: '35.4k' },
                  { week: 'W43 (Oct 22-28)', label: '28k' },
                ]).map((w: any, idx: number) => (
                  <View key={idx} style={styles.chartBarGroup}>
                    <View style={[styles.barCol, { height: 60 + idx * 25, backgroundColor: '#15803d' }]} />
                    <Text style={styles.chartXLabel}>{w.label}</Text>
                    <Text style={styles.chartSubLabel}>{w.week.split(' ')[0]}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.slaBadgeNote}>Total Oct Orders: 1,12,450 packages • 99.8% APMC SLA</Text>
            </View>

            {/* Top-Selling Agri Products */}
            <View style={styles.cardContainer}>
              <Text style={styles.cardTitle}>Top-Selling Agri Products</Text>
              <Text style={styles.cardSubText}>By Gross Order Volume across Maharashtra</Text>
              {(reportsData?.top_selling_products || [
                { rank: 1, title: 'Mahyco Bt Cotton Hybrid Seeds', gmv: '₹41.6 L', details: '4,820 packs sold' },
                { rank: 2, title: 'IFFCO Nano Urea 500ml', gmv: '₹27.9 L', details: '12,400 bottles sold' },
                { rank: 3, title: 'Jain Drip Lateral 16mm 400m', gmv: '₹27.4 L', details: '1,120 coils sold' },
              ]).map((p: any) => (
                <View key={p.rank} style={styles.topSellingRow}>
                  <View style={styles.rankBadge}>
                    <Text style={styles.rankBadgeText}>{p.rank}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.topSellingTitle}>{p.title}</Text>
                    <Text style={styles.topSellingDetails}>{p.details}</Text>
                  </View>
                  <Text style={styles.topSellingGmv}>{p.gmv}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ===================================================================== */}
        {/* TAB 8: GRIEVANCE & DISPUTE TRIBUNAL (Matching New Image 4)             */}
        {/* ===================================================================== */}
        {activeTab === 'disputes' && (
          <View style={styles.tabContentContainer}>
            {/* Officer Profile Sub-banner */}
            <View style={styles.officerProfileCard}>
              <Ionicons name="person-circle" size={24} color="#15803d" style={{ marginRight: 8 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.officerProfileName}>Suresh Deshmukh (SD)</Text>
                <Text style={styles.officerProfileRole}>APMC Grievance & Arbitration Officer • Nashik Div.</Text>
              </View>
              <View style={styles.activeDutyBadge}>
                <Text style={styles.activeDutyBadgeText}>Duty Active</Text>
              </View>
            </View>

            {/* 4 Grievance Metrics */}
            <View style={styles.metricsTwoColGrid}>
              <View style={styles.metricCardBox}>
                <Text style={styles.metricCardLabel}>Total Grievances</Text>
                <Text style={styles.metricCardValue}>
                  {disputesData?.metrics?.total_grievances || '148'}
                </Text>
                <Text style={styles.metricCardSubText}>+18 M/O • Monthly Load</Text>
              </View>

              <View style={[styles.metricCardBox, { backgroundColor: '#fffbeb', borderColor: '#fde68a' }]}>
                <Text style={[styles.metricCardLabel, { color: '#b45309' }]}>In Progress</Text>
                <Text style={[styles.metricCardValue, { color: '#b45309' }]}>
                  {disputesData?.metrics?.in_progress || '28'}
                </Text>
                <Text style={styles.metricCardSubText}>Urgent Attention 16 ELM</Text>
              </View>

              <View style={styles.metricCardBox}>
                <Text style={styles.metricCardLabel}>Avg Resolution</Text>
                <Text style={[styles.metricCardValue, { color: '#15803d' }]}>
                  {disputesData?.metrics?.avg_resolution || '18.4 hrs'}
                </Text>
                <Text style={styles.metricCardSubText}>Within 24h statutory SLA</Text>
              </View>

              <View style={styles.metricCardBox}>
                <Text style={styles.metricCardLabel}>Farmer CSAT</Text>
                <Text style={styles.metricCardValue}>
                  {disputesData?.metrics?.farmer_csat || '96.2%'}
                </Text>
                <Text style={styles.growthGreen}>+1.4% Arbitration Index</Text>
              </View>
            </View>

            {/* Filter Pills */}
            <View style={styles.filterPillsRow}>
              {[
                { key: 'all', label: 'All Priorities' },
                { key: 'urgent', label: 'Urgent / High' },
                { key: 'in_progress', label: 'In Progress (14)' },
              ].map((f) => (
                <TouchableOpacity
                  key={f.key}
                  style={[styles.filterChip, disputeFilter === f.key && styles.filterChipActive]}
                  onPress={() => setDisputeFilter(f.key)}
                >
                  <Text style={[styles.filterChipText, disputeFilter === f.key && styles.filterChipTextActive]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Dispute Tickets Queue */}
            {(disputesData?.tickets || []).map((tkt: any) => {
              const isExpanded = expandedDisputeId === tkt.id;

              return (
                <View key={tkt.id} style={styles.disputeTicketCard}>
                  <View style={styles.disputeTopRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={styles.ticketNumText}>{tkt.ticket_number}</Text>
                      <View style={styles.ticketPriorityBadge}>
                        <Text style={styles.ticketPriorityBadgeText}>{tkt.priority}</Text>
                      </View>
                    </View>
                    <View style={styles.ticketStatusPill}>
                      <Text style={styles.ticketStatusPillText}>{tkt.status_badge}</Text>
                    </View>
                  </View>

                  <Text style={styles.ticketSlaWarning}>{tkt.sla_warning}</Text>
                  <Text style={styles.ticketCategoryText}>{tkt.category} • {tkt.date}</Text>

                  <View style={styles.orderPartiesBox}>
                    <View style={styles.orderPartyCol}>
                      <Text style={styles.partyRoleLabel}>COMPLAINANT FARMER</Text>
                      <Text style={styles.partyNameText}>{tkt.farmer_name}</Text>
                      <Text style={styles.partyLocText}>{tkt.farmer_location}</Text>
                    </View>
                    <View style={styles.orderPartyCol}>
                      <Text style={styles.partyRoleLabel}>ABSCOND/MERCHANT</Text>
                      <Text style={styles.partyNameText}>{tkt.seller_name}</Text>
                      <Text style={styles.partyLocText}>{tkt.seller_location}</Text>
                    </View>
                  </View>

                  <Text style={styles.ticketSummaryBox}>{tkt.dispute_summary || tkt.details}</Text>

                  {/* Expand / Collapse Arbitration Console Button */}
                  {tkt.has_arbitration_console && (
                    <TouchableOpacity
                      style={styles.toggleConsoleBtn}
                      onPress={() => setExpandedDisputeId(isExpanded ? null : tkt.id)}
                    >
                      <Ionicons
                        name={isExpanded ? 'chevron-up-circle' : 'chevron-down-circle'}
                        size={16}
                        color="#ffffff"
                        style={{ marginRight: 6 }}
                      />
                      <Text style={styles.toggleConsoleBtnText}>
                        {isExpanded ? 'Collapse Arbitration Console' : 'Open Arbitration Console (Tribunal)'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {/* Expanded Arbitration Console (Matches Image 4) */}
                  {isExpanded && tkt.has_arbitration_console && (
                    <View style={styles.tribunalConsoleInner}>
                      <View style={styles.tribunalEscrowHeader}>
                        <Text style={styles.tribunalEscrowLabel}>DISPUTED ESCROW (PAID):</Text>
                        <Text style={styles.tribunalEscrowVal}>{tkt.escrow_amount}</Text>
                        <View style={styles.escrowHeldBadge}>
                          <Text style={styles.escrowHeldBadgeText}>Escrow Held</Text>
                        </View>
                      </View>

                      {/* Evidence Photos */}
                      <Text style={styles.evidenceTitle}>Primary Evidence Photos (पुरावा फोटो - 3)</Text>
                      <View style={styles.evidencePhotosRow}>
                        {(tkt.evidence_photos || []).map((p: any, pIdx: number) => (
                          <View key={pIdx} style={styles.evidenceThumbBox}>
                            <Image
                              source={{
                                uri:
                                  pIdx === 0
                                    ? 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&w=200&q=80'
                                    : pIdx === 1
                                    ? 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=200&q=80'
                                    : 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=200&q=80',
                              }}
                              style={styles.evidenceImage}
                            />
                            <Text style={styles.evidenceTagLabel}>{p.label}</Text>
                          </View>
                        ))}
                      </View>

                      {/* Audit Trail */}
                      <Text style={styles.auditChronologyTitle}>Audit & Chronology Trail (तपासणी नोंद)</Text>
                      {(tkt.audit_trail || []).map((a: any, aIdx: number) => (
                        <View key={aIdx} style={styles.auditTimeRow}>
                          <View style={styles.timeDotGreen} />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.timeStepText}>{a.time}</Text>
                            <Text style={styles.timeDescText}>{a.desc}</Text>
                          </View>
                        </View>
                      ))}

                      {/* Note Input */}
                      <Text style={styles.noteLabel}>Confidential Tribunal Note (गोपनीय नोंद):</Text>
                      <View style={styles.noteInputRow}>
                        <TextInput
                          style={styles.noteTextInput}
                          placeholder="Type inspection note..."
                          value={disputeNoteInput}
                          onChangeText={setDisputeNoteInput}
                        />
                        <TouchableOpacity
                          style={styles.addNoteBtn}
                          onPress={() => handleDisputeAction(tkt.id, 'add_note', disputeNoteInput)}
                        >
                          <Text style={styles.addNoteBtnText}>Add Note</Text>
                        </TouchableOpacity>
                      </View>

                      {/* Settlement Ruling Box */}
                      <View style={styles.rulingRecommendBox}>
                        <Ionicons name="checkmark-done-circle" size={16} color="#15803d" style={{ marginRight: 6 }} />
                        <Text style={styles.rulingRecommendText}>
                          {tkt.ruling_recommendation || 'Split Settlement Ruling (50% / 50%): ₹2,060 Escrow Refund direct to Farmer bank.'}
                        </Text>
                      </View>

                      {/* Action Buttons */}
                      <View style={styles.rulingGrid}>
                        <TouchableOpacity
                          style={styles.rulingBtnGreen}
                          onPress={() => handleDisputeAction(tkt.id, 'resolve')}
                        >
                          <Ionicons name="shield-checkmark" size={15} color="#ffffff" style={{ marginRight: 4 }} />
                          <Text style={styles.rulingBtnGreenText}>{t('recordResolution')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.rulingBtnGray}
                          onPress={() => handleDisputeAction(tkt.id, 'close_case')}
                        >
                          <Text style={styles.rulingBtnGrayText}>{t('closeCase')}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* ===================================================================== */}
        {/* TAB 9: SYSTEM GOVERNANCE & SETTINGS (Matching New Image 5)             */}
        {/* ===================================================================== */}
        {activeTab === 'settings' && (
          <View style={styles.tabContentContainer}>
            {/* Super Admin Title & Badge */}
            <View style={styles.govTitleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.govTitleText}>System Governance</Text>
                <Text style={styles.govSubText}>State Registrar & APMC Compliance Ledger</Text>
              </View>
              <View style={styles.superAdminPill}>
                <Ionicons name="shield" size={12} color="#dc2626" style={{ marginRight: 4 }} />
                <Text style={styles.superAdminPillText}>{t('superAdminBadge')}</Text>
              </View>
            </View>

            {/* Administrator Profile Card */}
            <View style={styles.adminProfileCard}>
              <View style={styles.adminProfileTop}>
                <View style={styles.adminProfileAvatar}>
                  <Text style={styles.adminProfileAvatarText}>SD</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.adminOfficerName}>Suresh Deshmukh</Text>
                    <View style={styles.activePillGreenMini}>
                      <Text style={styles.activePillGreenMiniText}>Active</Text>
                    </View>
                  </View>
                  <Text style={styles.adminOfficerRole}>Chief APMC Platform Administrator & State Registrar</Text>
                  <Text style={styles.adminOfficerEmail}>s.desh****@agri.gov.in</Text>
                </View>
              </View>

              <View style={styles.adminSessionGrid}>
                <View style={styles.sessionGridCol}>
                  <Text style={styles.sessionLabel}>Last Session Login</Text>
                  <Text style={styles.sessionVal}>Today 08:30 AM</Text>
                  <Text style={styles.sessionIp}>IP: 103.21.54.12 | Nashik DC</Text>
                </View>
                <View style={styles.sessionGridCol}>
                  <Text style={styles.sessionLabel}>2FA Status</Text>
                  <Text style={[styles.sessionVal, { color: '#15803d' }]}>Hardware Key / TOTP</Text>
                  <Text style={styles.sessionIp}>YubiKey FIPS Validated</Text>
                </View>
              </View>

              <View style={styles.profileBtnRow}>
                <TouchableOpacity
                  style={styles.profileActionBtn}
                  onPress={() => Alert.alert('Platform Settings', 'All APMC Cluster endpoints operating within normal latency.')}
                >
                  <Ionicons name="options-outline" size={14} color="#0f172a" style={{ marginRight: 4 }} />
                  <Text style={styles.profileActionBtnText}>Platform Settings</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.profileActionBtn}
                  onPress={() => Alert.alert('Audit Trail', 'Audit Trail contains 12,480 immutable cryptographic hashes.')}
                >
                  <Ionicons name="document-text-outline" size={14} color="#0f172a" style={{ marginRight: 4 }} />
                  <Text style={styles.profileActionBtnText}>Audit Trail (12,480)</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Admin Access & RBAC Card */}
            <View style={styles.cardContainer}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardTitle}>Admin Access & RBAC</Text>
                <View style={styles.officerCountPill}>
                  <Text style={styles.officerCountPillText}>3 Officers</Text>
                </View>
              </View>
              <Text style={styles.cardSubText}>Active personnel authorized for statutory APMC marketplace oversight.</Text>

              {[
                { name: 'Suresh Deshmukh', role: 'Super Admin • All APMC Controls', tag: 'Self', isSelf: true },
                { name: 'Vikram Kadam', role: 'Escrow & Finance Auditor • Payouts', tag: 'Active' },
                { name: 'Anita Shinde', role: 'Catalog & Quality Moderator • CIB/RC', tag: 'Active' },
              ].map((off, idx) => (
                <View key={idx} style={styles.rbacOfficerRow}>
                  <View style={styles.rbacOfficerIcon}>
                    <Text style={styles.rbacOfficerIconText}>
                      {off.name.split(' ').map((n) => n[0]).join('')}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rbacOfficerName}>{off.name}</Text>
                    <Text style={styles.rbacOfficerRole}>{off.role}</Text>
                  </View>
                  <View style={[styles.activePillGreenMini, off.isSelf ? { backgroundColor: '#dcfce7' } : {}]}>
                    <Text style={styles.activePillGreenMiniText}>{off.tag}</Text>
                  </View>
                </View>
              ))}

              <TouchableOpacity
                style={styles.provisionOfficerBtn}
                onPress={() => Alert.alert('RBAC Provisioning', 'Direct statutory officer invitations require Joint Director biometric clearance.')}
              >
                <Ionicons name="person-add-outline" size={15} color="#0f172a" style={{ marginRight: 6 }} />
                <Text style={styles.provisionOfficerBtnText}>+ Provision New Admin Officer</Text>
              </TouchableOpacity>
            </View>

            {/* Marketplace APMC Rules Card */}
            <View style={styles.cardContainer}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardTitle}>Marketplace APMC Rules</Text>
                <View style={styles.govtCompliantBadge}>
                  <Ionicons name="checkmark-circle" size={13} color="#15803d" style={{ marginRight: 4 }} />
                  <Text style={styles.govtCompliantBadgeText}>Govt Compliant</Text>
                </View>
              </View>

              {/* Mandi Fee */}
              <View style={styles.ruleItemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ruleLabel}>Mandi Platform Fee (STATUTORY)</Text>
                  <Text style={styles.ruleSub}>Capped per Maharashtra APMC Act, 1963</Text>
                </View>
                <Text style={styles.ruleValHighlight}>2.0%</Text>
              </View>

              {/* Escrow Release Window */}
              <View style={styles.ruleItemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ruleLabel}>Escrow Auto-Release Window</Text>
                  <Text style={styles.ruleSub}>Current buffer: 48h post OTP verification</Text>
                </View>
                <View style={styles.escrowWindowBox}>
                  <Text style={styles.escrowWindowText}>48 Hours</Text>
                </View>
              </View>

              {/* CIB/RC Pesticide Enforcement Switch */}
              <View style={styles.ruleItemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ruleLabel}>CIB/RC Pesticide Enforcement</Text>
                  <Text style={styles.ruleSub}>Mandatory batch lab clearance upload</Text>
                </View>
                <Switch
                  value={settingsData?.apmc_rules?.cibrc_pesticide_enforcement ?? true}
                  onValueChange={handleToggleCibrc}
                  trackColor={{ false: '#cbd5e1', true: '#86efac' }}
                  thumbColor={settingsData?.apmc_rules?.cibrc_pesticide_enforcement ? '#15803d' : '#f8fafc'}
                />
              </View>

              {/* Seed Germination Guarantee */}
              <View style={styles.ruleItemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ruleLabel}>Seed Germination Guarantee</Text>
                  <Text style={styles.ruleSub}>National Seeds Corp MSP Benchmark</Text>
                </View>
                <Text style={styles.ruleValHighlight}>85% Min.</Text>
              </View>
            </View>

            {/* Security & Session Guard Card */}
            <View style={styles.cardContainer}>
              <Text style={styles.cardTitle}>Security & Session Guard</Text>
              <View style={styles.ruleItemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ruleLabel}>Mandatory Multi-Factor (MFA)</Text>
                  <Text style={styles.ruleSub}>Enforced for all admin roles</Text>
                </View>
                <Text style={[styles.ruleValHighlight, { color: '#15803d' }]}>ENFORCED</Text>
              </View>

              <View style={styles.ruleItemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ruleLabel}>Inactivity Auto-Timeout</Text>
                  <Text style={styles.ruleSub}>Purges active session token</Text>
                </View>
                <Text style={styles.ruleValHighlight}>15 Minutes</Text>
              </View>

              <View style={styles.ruleItemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ruleLabel}>Storage & Transport Encryption</Text>
                  <Text style={styles.ruleSub}>256-Bit AES + TLS 1.3 Strict</Text>
                </View>
                <Ionicons name="lock-closed" size={16} color="#15803d" />
              </View>
            </View>

            {/* Governance & Support Hotline */}
            <View style={styles.cardContainer}>
              <Text style={styles.cardTitle}>Governance & Support</Text>
              <View style={styles.hotlineCardRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.hotlineLabel}>APMC State IT Cell Hotline</Text>
                  <Text style={styles.hotlinePhone}>1800-233-0244</Text>
                  <Text style={styles.hotlineSub}>Toll-free 07:00 AM – 09:00 PM IST</Text>
                </View>
                <TouchableOpacity
                  style={styles.hotlineCallBtn}
                  onPress={() => Linking.openURL('tel:18002330244')}
                >
                  <Ionicons name="call" size={18} color="#ffffff" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Secure Admin Logout Button (Matches Image 5) */}
            <TouchableOpacity
              style={styles.secureLogoutBtn}
              onPress={() => {
                Alert.alert('Confirm Logout', 'Flushing local cryptographic keys and ending active admin session.', [
                  { text: t('logout'), style: 'destructive', onPress: () => logout() },
                  { text: 'Cancel', style: 'cancel' },
                ]);
              }}
            >
              <Ionicons name="log-out-outline" size={18} color="#dc2626" style={{ marginRight: 6 }} />
              <Text style={styles.secureLogoutBtnText}>{t('logout')}</Text>
            </TouchableOpacity>
            <Text style={styles.logoutNotice}>
              Logging out immediately flushes local cryptographic keys & transient session caches.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* ----------------- LANGUAGE SELECTION MODAL ----------------- */}
      <Modal
        visible={langModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setLangModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setLangModalVisible(false)}
        >
          <View style={styles.langModalBox}>
            <View style={styles.langModalHeader}>
              <Ionicons name="globe-outline" size={20} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.langModalTitle}>{t('selectLanguage')}</Text>
            </View>

            <TouchableOpacity
              style={[styles.langOptionItem, adminLang === 'en' && styles.langOptionItemActive]}
              onPress={() => handleSelectLanguage('en')}
            >
              <Text style={[styles.langOptionText, adminLang === 'en' && styles.langOptionTextActive]}>
                English (English)
              </Text>
              {adminLang === 'en' && <Ionicons name="checkmark-circle" size={18} color="#15803d" />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.langOptionItem, adminLang === 'mr' && styles.langOptionItemActive]}
              onPress={() => handleSelectLanguage('mr')}
            >
              <Text style={[styles.langOptionText, adminLang === 'mr' && styles.langOptionTextActive]}>
                मराठी (Marathi)
              </Text>
              {adminLang === 'mr' && <Ionicons name="checkmark-circle" size={18} color="#15803d" />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.langOptionItem, adminLang === 'hi' && styles.langOptionItemActive]}
              onPress={() => handleSelectLanguage('hi')}
            >
              <Text style={[styles.langOptionText, adminLang === 'hi' && styles.langOptionTextActive]}>
                हिंदी (Hindi)
              </Text>
              {adminLang === 'hi' && <Ionicons name="checkmark-circle" size={18} color="#15803d" />}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeLangModalBtn}
              onPress={() => setLangModalVisible(false)}
            >
              <Text style={styles.closeLangModalBtnText}>{t('close')}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ----------------- SELLER APPLICATION REVIEW MODAL (Screenshot 4) ----------------- */}
      <Modal
        visible={!!selectedSellerForReview}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setSelectedSellerForReview(null)}
      >
        {selectedSellerForReview && (
          <View style={styles.modalFullScreen}>
            {/* Modal Header */}
            <View style={styles.modalTopHeader}>
              <TouchableOpacity
                style={styles.modalBackBtn}
                onPress={() => setSelectedSellerForReview(null)}
              >
                <Ionicons name="arrow-back" size={22} color="#0f172a" />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalHeaderTitle}>KrushiLink ADMIN CONSOLE</Text>
                <Text style={styles.modalHeaderSub}>Application Review / अर्ज तपासणी</Text>
              </View>
            </View>

            <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 60 }}>
              {/* Applicant Card */}
              <View style={styles.cardContainer}>
                <Text style={styles.applicantShopTitle}>{selectedSellerForReview.shop_name}</Text>
                <Text style={styles.applicantOwnerText}>
                  Applicant: {selectedSellerForReview.owner_name} • Phone: {selectedSellerForReview.phone}
                </Text>
                <Text style={styles.applicantLocText}>
                  Registered Premise: {selectedSellerForReview.district || 'Baramati APMC Yard, Pune District'}
                </Text>
              </View>

              {/* GPS Geo-Fence Match Card (Screenshot 4) */}
              <View style={styles.cardContainer}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.cardTitle}>GPS Geo-Fence Matching</Text>
                  <View style={styles.pulseGreenRow}>
                    <View style={styles.pulseGreenDot} />
                    <Text style={styles.pulseGreenText}>Yard Match: 98.4%</Text>
                  </View>
                </View>
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1524813686514-a57563d77d66?auto=format&fit=crop&w=600&q=80',
                  }}
                  style={styles.satelliteMapThumb}
                />
                <Text style={styles.coordsText}>LAT: 18.1519° N, LONG: 74.5771° E • APMC Zone A</Text>
              </View>

              {/* 4 Mandatory Regulatory Licenses */}
              <View style={styles.cardContainer}>
                <Text style={styles.cardTitle}>Mandatory Regulatory Licenses (4)</Text>
                <View style={styles.licenseItemRow}>
                  <Ionicons name="checkmark-circle" size={16} color="#15803d" style={{ marginRight: 6 }} />
                  <Text style={styles.licenseNameText}>1. GSTIN Registration Certificate (REG-06) - Verified</Text>
                </View>
                <View style={styles.licenseItemRow}>
                  <Ionicons name="checkmark-circle" size={16} color="#15803d" style={{ marginRight: 6 }} />
                  <Text style={styles.licenseNameText}>2. Shop Act & APMC Trade Permit - Verified</Text>
                </View>
                <View style={[styles.licenseItemRow, { backgroundColor: '#fffbeb', padding: 8, borderRadius: 8 }]}>
                  <Ionicons name="warning" size={16} color="#d97706" style={{ marginRight: 6 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.licenseNameText, { color: '#b45309', fontWeight: '700' }]}>
                      3. Pesticide License (Form 13 Renewal) - Officer Action Needed
                    </Text>
                    <Text style={styles.inspectorWarningText}>
                      Warning: Original expiry 30-Sep-2024. Department renewal fee acknowledgement dated 15-Oct-2024.
                    </Text>
                  </View>
                </View>
                <View style={styles.licenseItemRow}>
                  <Ionicons name="checkmark-circle" size={16} color="#15803d" style={{ marginRight: 6 }} />
                  <Text style={styles.licenseNameText}>4. Seed Dealership License (Agri Dept) - Valid till 2027</Text>
                </View>
              </View>

              {/* Review Ruling Action Bar */}
              <View style={styles.modalDecisionBar}>
                <TouchableOpacity
                  style={styles.approveSellerBtn}
                  onPress={() => handleSellerAction(selectedSellerForReview.id, 'approve')}
                >
                  <Ionicons name="checkmark-circle" size={18} color="#ffffff" style={{ marginRight: 6 }} />
                  <Text style={styles.approveSellerBtnText}>Approve Seller / विक्रेता मंजूर करा</Text>
                </TouchableOpacity>

                <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                  <TouchableOpacity
                    style={[styles.auditBtnOutline, { flex: 1 }]}
                    onPress={() => handleSellerAction(selectedSellerForReview.id, 'more_info')}
                  >
                    <Text style={styles.auditBtnOutlineText}>Request More Info</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.prodActionRedOutline, { flex: 1 }]}
                    onPress={() => handleSellerAction(selectedSellerForReview.id, 'reject')}
                  >
                    <Text style={styles.prodActionRedOutlineText}>Reject / नामंजूर करा</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        )}
      </Modal>

      {/* ----------------- PERSISTENT BOTTOM NAVIGATION BAR ----------------- */}
      <View style={styles.bottomNavContainer}>
        <TouchableOpacity style={styles.bottomNavItem} onPress={() => setActiveTab('overview')}>
          <Ionicons
            name={activeTab === 'overview' ? 'grid' : 'grid-outline'}
            size={20}
            color={activeTab === 'overview' ? '#15803d' : '#64748b'}
          />
          <Text style={[styles.bottomNavText, activeTab === 'overview' && styles.bottomNavTextActive]}>
            {t('tabOverview')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.bottomNavItem} onPress={() => setActiveTab('users')}>
          <Ionicons
            name={activeTab === 'users' ? 'people' : 'people-outline'}
            size={20}
            color={activeTab === 'users' ? '#15803d' : '#64748b'}
          />
          <Text style={[styles.bottomNavText, activeTab === 'users' && styles.bottomNavTextActive]}>
            {t('tabUsers')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.bottomNavItem} onPress={() => setActiveTab('sellers')}>
          <View>
            <Ionicons
              name={activeTab === 'sellers' ? 'storefront' : 'storefront-outline'}
              size={20}
              color={activeTab === 'sellers' ? '#15803d' : '#64748b'}
            />
            {sellersCounts.pending_review > 0 && (
              <View style={styles.bottomNavBadge}>
                <Text style={styles.bottomNavBadgeText}>{sellersCounts.pending_review}</Text>
              </View>
            )}
          </View>
          <Text style={[styles.bottomNavText, activeTab === 'sellers' && styles.bottomNavTextActive]}>
            {t('tabSellers')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.bottomNavItem} onPress={() => setActiveTab('orders')}>
          <View>
            <Ionicons
              name={activeTab === 'orders' ? 'clipboard' : 'clipboard-outline'}
              size={20}
              color={activeTab === 'orders' ? '#15803d' : '#64748b'}
            />
            <View style={[styles.bottomNavBadge, { backgroundColor: '#dc2626' }]}>
              <Text style={styles.bottomNavBadgeText}>28</Text>
            </View>
          </View>
          <Text style={[styles.bottomNavText, activeTab === 'orders' && styles.bottomNavTextActive]}>
            {t('tabOrders')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.bottomNavItem} onPress={() => setActiveTab('settings')}>
          <Ionicons
            name={activeTab === 'settings' ? 'settings' : 'settings-outline'}
            size={20}
            color={activeTab === 'settings' ? '#15803d' : '#64748b'}
          />
          <Text style={[styles.bottomNavText, activeTab === 'settings' && styles.bottomNavTextActive]}>
            {t('tabSettings')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ==============================================================================
// STYLESHEET WITH ZERO OVERLAPPING / OVERFLOW PROTECTION
// ==============================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f9f6',
  },
  topHeader: {
    paddingTop: 42,
    paddingHorizontal: 14,
    paddingBottom: 8,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#15803d',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  titleColumn: {
    flex: 1,
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  headerBrandTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 6,
  },
  adminConsolePill: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  adminConsolePillText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '900',
  },
  headerSubTitle: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  langBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
    marginLeft: 3,
  },
  bellBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#dc2626',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  bellBadgeText: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: '900',
  },
  avatarBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#15803d',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22c55e',
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },

  // Top Horizontal Pill Bar
  tabBarWrapper: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tabScrollContent: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  tabPillActive: {
    backgroundColor: '#dcfce7',
    borderWidth: 1,
    borderColor: '#86efac',
  },
  tabPillText: {
    fontSize: 11.5,
    color: '#64748b',
    fontWeight: '600',
  },
  tabPillTextActive: {
    color: '#15803d',
    fontWeight: '800',
  },
  tabBadgeSmall: {
    backgroundColor: '#ef4444',
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginLeft: 5,
  },
  tabBadgeSmallText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '900',
  },

  // Main Scroll View & Containers
  mainScrollView: {
    flex: 1,
  },
  mainScrollContent: {
    padding: 12,
    paddingBottom: 110, // Prevent overlapping bottom navigation
  },
  tabContentContainer: {
    width: '100%',
  },

  // Cards
  cardContainer: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  sectionHeaderCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionHeaderTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionHeaderSub: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
  },

  // 2-Column Metrics Grid (No Overlap)
  metricsTwoColGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  metricCardBox: {
    width: '48.5%',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    justifyContent: 'space-between',
  },
  metricTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  metricCardLabel: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
    flexShrink: 1,
  },
  metricCardValue: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0f172a',
    marginVertical: 2,
  },
  metricCardSubText: {
    fontSize: 9.5,
    color: '#64748b',
  },
  metricPillGreen: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
  },
  metricPillGreenText: {
    color: '#15803d',
    fontSize: 9,
    fontWeight: '800',
  },
  pendingActionPill: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 4,
  },
  pendingActionPillText: {
    color: '#dc2626',
    fontSize: 8.5,
    fontWeight: '800',
  },
  metricBadgeSmallRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metricValueWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  escalatedBadge: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  escalatedBadgeText: {
    color: '#ffffff',
    fontSize: 8.5,
    fontWeight: '800',
  },

  // Card Titles & Subtexts
  cardTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  cardSubText: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 8,
  },
  cardCycleTag: {
    fontSize: 10,
    color: '#64748b',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },

  // Charts
  chartAreaWrap: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 150,
    paddingVertical: 10,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    marginTop: 6,
  },
  chartBarGroup: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  barCol: {
    width: 24,
    borderRadius: 4,
  },
  chartXLabel: {
    fontSize: 9.5,
    color: '#64748b',
    marginTop: 4,
  },
  chartSubLabel: {
    fontSize: 8,
    color: '#94a3b8',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  legendText: {
    fontSize: 10,
    color: '#64748b',
  },

  // Donut chart mock
  donutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 8,
  },
  donutRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 10,
    borderColor: '#15803d',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  donutCount: {
    fontSize: 13,
    fontWeight: '900',
    color: '#0f172a',
  },
  donutSub: {
    fontSize: 8.5,
    color: '#64748b',
  },
  donutLegendCol: {
    flex: 1,
    marginLeft: 16,
    gap: 6,
  },
  donutLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  donutLegendLabel: {
    fontSize: 11,
    color: '#334155',
  },

  // Progress Bar for Categories
  catProgressRow: {
    marginBottom: 8,
  },
  catLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  catNameText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0f172a',
  },
  catPctText: {
    fontSize: 10.5,
    color: '#64748b',
  },
  progressBarTrack: {
    width: '100%',
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
  },
  progressBarFill: {
    height: 6,
    borderRadius: 3,
  },

  // Priority Queue Items
  queueCountBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  queueCountBadgeText: {
    color: '#dc2626',
    fontSize: 10,
    fontWeight: '800',
  },
  priorityCardItem: {
    borderWidth: 1,
    borderColor: '#fed7aa',
    backgroundColor: '#fffaf0',
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
  },
  priorityCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  tagPillYellow: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagPillYellowText: {
    color: '#b45309',
    fontSize: 9.5,
    fontWeight: '800',
  },
  reviewPriorityBtn: {
    backgroundColor: '#15803d',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  reviewPriorityBtnText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  priorityItemTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  priorityItemWarning: {
    fontSize: 10.5,
    color: '#7c2d12',
    marginTop: 2,
  },

  // Cluster Health Grid
  clusterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  clusterBox: {
    width: '48.5%',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  clusterHubName: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  clusterFarmers: {
    fontSize: 10,
    color: '#64748b',
    marginVertical: 2,
  },
  clusterStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pulseGreenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22c55e',
    marginRight: 4,
  },
  clusterLatency: {
    fontSize: 9,
    color: '#15803d',
    fontWeight: '700',
  },

  // Search Bar Box
  searchBarBox: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#0f172a',
    padding: 0,
  },

  // Filter Pills Row
  filterPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  filterChipActive: {
    backgroundColor: '#15803d',
    borderColor: '#15803d',
  },
  filterChipText: {
    fontSize: 10.5,
    color: '#64748b',
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#ffffff',
    fontWeight: '800',
  },

  // User Cards
  userCardItem: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  userCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  userAvatarSquare: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  userAvatarSquareText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#334155',
  },
  userNameText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  userPhoneText: {
    fontSize: 10,
    color: '#64748b',
  },
  roleTagPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roleTagPillText: {
    fontSize: 9,
    fontWeight: '800',
  },
  userCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  kycStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  kycStatusText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  manageUserBtn: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  manageUserBtnText: {
    fontSize: 10,
    color: '#0f172a',
    fontWeight: '700',
  },

  // Protocol Banner Box (Screenshot 3)
  protocolBannerBox: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  protocolBannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  protocolBannerTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#b45309',
    flex: 1,
  },
  mandatoryPill: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  mandatoryPillText: {
    color: '#b45309',
    fontSize: 8.5,
    fontWeight: '800',
  },
  protocolBannerDesc: {
    fontSize: 10,
    color: '#92400e',
    lineHeight: 14,
  },

  // Mini Count Cards Scroll
  countsScroll: {
    marginBottom: 10,
  },
  countCardMini: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    minWidth: 95,
  },
  countCardMiniVal: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
  },
  countCardMiniLabel: {
    fontSize: 9.5,
    color: '#64748b',
    marginTop: 2,
  },

  // Seller Queue Card (Screenshot 3)
  sellerQueueCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sellerQueueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  sellerShopTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  sellerShopTitleMr: {
    fontSize: 11,
    color: '#64748b',
  },
  sellerIdCode: {
    fontSize: 9.5,
    color: '#94a3b8',
    marginTop: 1,
  },
  statusPillBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusPillBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  sellerDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  sellerDetailText: {
    fontSize: 11,
    color: '#475569',
    flex: 1,
  },
  docVerifyBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
    gap: 4,
  },
  docCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  docCheckText: {
    fontSize: 10.5,
    color: '#334155',
    flex: 1,
  },
  reviewApplicationCta: {
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 9,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  reviewApplicationCtaText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },

  // Product Cards
  productCardBox: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  productCardTopRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  productThumb: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 8,
    backgroundColor: '#f1f5f9',
  },
  badgeWrapRow: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  flagBadgePill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  flagBadgePillText: {
    fontSize: 9,
    fontWeight: '800',
  },
  productTitleText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  productPriceText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#15803d',
    marginTop: 2,
  },
  productMrpText: {
    fontSize: 10,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  productSellerText: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  flagReasonBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    padding: 6,
    borderRadius: 6,
    marginTop: 4,
  },
  flagReasonText: {
    fontSize: 9.5,
    color: '#dc2626',
    flex: 1,
  },
  productActionRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  prodActionGreen: {
    flex: 1,
    backgroundColor: '#15803d',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  prodActionGreenText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  prodActionRedOutline: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dc2626',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  prodActionRedOutlineText: {
    color: '#dc2626',
    fontSize: 11,
    fontWeight: '800',
  },
  prodActionRedSolid: {
    flex: 1,
    backgroundColor: '#dc2626',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  prodActionRedSolidText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },

  // Enforcement Console Card (Screenshot 5)
  enforcementConsoleCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
    borderWidth: 1.5,
    borderColor: '#15803d',
  },
  enforcementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  enforcementTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: '#0f172a',
  },
  enforcementSub: {
    fontSize: 10,
    color: '#64748b',
  },
  caseBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  caseBadgeText: {
    color: '#dc2626',
    fontSize: 9,
    fontWeight: '800',
  },
  enforcementMetaGrid: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    gap: 6,
    marginBottom: 10,
  },
  metaRowTwoCol: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaCol: {
    flex: 1,
  },
  metaColLabel: {
    fontSize: 9.5,
    color: '#64748b',
  },
  metaColVal: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  rulingTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
  },
  rulingGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  rulingBtnGreen: {
    flex: 1,
    backgroundColor: '#15803d',
    paddingVertical: 7,
    borderRadius: 6,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  rulingBtnGreenText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  rulingBtnRedOutline: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dc2626',
    paddingVertical: 7,
    borderRadius: 6,
    alignItems: 'center',
  },
  rulingBtnRedOutlineText: {
    color: '#dc2626',
    fontSize: 11,
    fontWeight: '800',
  },
  rulingBtnGray: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 7,
    borderRadius: 6,
    alignItems: 'center',
  },
  rulingBtnGrayText: {
    color: '#334155',
    fontSize: 11,
    fontWeight: '700',
  },
  rulingBtnRedSolid: {
    flex: 1,
    backgroundColor: '#b91c1c',
    paddingVertical: 7,
    borderRadius: 6,
    alignItems: 'center',
  },
  rulingBtnRedSolidText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },

  // Orders Governance (Image 1)
  orderGovHeaderBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22c55e',
    marginRight: 6,
  },
  orderGovTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
    flex: 1,
  },
  adminGovBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  adminGovBadgeText: {
    color: '#475569',
    fontSize: 8.5,
    fontWeight: '800',
  },
  slaAlertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
  },
  slaAlertText: {
    fontSize: 10,
    color: '#92400e',
    flex: 1,
    lineHeight: 14,
  },
  feedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  feedHeaderTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  feedCountBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
  },
  feedCountBadgeText: {
    color: '#dc2626',
    fontSize: 9,
    fontWeight: '800',
  },
  feedSortedText: {
    fontSize: 9.5,
    color: '#64748b',
    marginLeft: 'auto',
  },
  orderFeedCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1.5,
  },
  orderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNumText: {
    fontSize: 13.5,
    fontWeight: '900',
    color: '#0f172a',
  },
  priorityMiniBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
  },
  priorityMiniBadgeText: {
    color: '#dc2626',
    fontSize: 8.5,
    fontWeight: '800',
  },
  orderStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  orderStatusBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  orderDateText: {
    fontSize: 10,
    color: '#94a3b8',
    marginBottom: 6,
  },
  orderPartiesBox: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    marginBottom: 6,
    gap: 8,
  },
  orderPartyCol: {
    flex: 1,
  },
  partyRoleLabel: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#64748b',
  },
  partyNameText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 1,
  },
  partyLocText: {
    fontSize: 9.5,
    color: '#64748b',
  },
  orderItemBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  orderItemTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0f172a',
    flex: 1,
  },
  orderPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  orderTotalAmount: {
    fontSize: 13,
    fontWeight: '900',
    color: '#0f172a',
  },
  paymentPillGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  paymentPillGreenText: {
    color: '#15803d',
    fontSize: 9.5,
    fontWeight: '800',
  },
  disputeDetailsNotice: {
    flexDirection: 'row',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fee2e2',
    borderRadius: 8,
    padding: 8,
    marginVertical: 6,
  },
  disputeDetailsNoticeText: {
    fontSize: 10,
    color: '#991b1b',
    flex: 1,
    lineHeight: 14,
  },
  orderActionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  investigateBtn: {
    flex: 1.5,
    backgroundColor: '#dc2626',
    borderRadius: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  investigateBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  auditBtnOutline: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  auditBtnOutlineText: {
    color: '#0f172a',
    fontSize: 11,
    fontWeight: '700',
  },

  // Finance Tab (Image 2)
  rbiBannerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  rbiBannerText: {
    fontSize: 9.5,
    color: '#15803d',
    fontWeight: '700',
  },
  financeHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  escrowGovBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  escrowGovBadgeText: {
    color: '#15803d',
    fontSize: 9.5,
    fontWeight: '900',
  },
  officerNameTag: {
    fontSize: 10,
    color: '#64748b',
  },
  growthGreen: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '800',
  },
  warnPillText: {
    fontSize: 9,
    color: '#b45309',
    fontWeight: '800',
  },
  grayTag: {
    fontSize: 9,
    color: '#64748b',
  },
  txnCardBox: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1.5,
  },
  txnHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  txnIdText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  txnOrderText: {
    fontSize: 10,
    color: '#64748b',
  },
  txnProductTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  txnValueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  txnValueLabel: {
    fontSize: 11,
    color: '#64748b',
  },
  txnValueAmount: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },

  // Reports Tab (Image 3)
  reportsFilterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  periodPillRow: {
    flexDirection: 'row',
    gap: 4,
  },
  periodChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
  },
  periodChipActive: {
    backgroundColor: '#dcfce7',
    borderWidth: 1,
    borderColor: '#86efac',
  },
  periodChipText: {
    fontSize: 9.5,
    color: '#64748b',
    fontWeight: '600',
  },
  periodChipTextActive: {
    color: '#15803d',
    fontWeight: '800',
  },
  exportCsvBtn: {
    backgroundColor: '#15803d',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  exportCsvBtnText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  slaBadgeNote: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
  },
  topSellingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  rankBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  rankBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  topSellingTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  topSellingDetails: {
    fontSize: 9.5,
    color: '#64748b',
  },
  topSellingGmv: {
    fontSize: 12,
    fontWeight: '900',
    color: '#15803d',
  },

  // Grievance / Disputes Tab (Image 4)
  officerProfileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  officerProfileName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  officerProfileRole: {
    fontSize: 10,
    color: '#64748b',
  },
  activeDutyBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  activeDutyBadgeText: {
    color: '#15803d',
    fontSize: 9.5,
    fontWeight: '800',
  },
  disputeTicketCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  disputeTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketNumText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#0f172a',
  },
  ticketPriorityBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
  },
  ticketPriorityBadgeText: {
    color: '#dc2626',
    fontSize: 8.5,
    fontWeight: '800',
  },
  ticketStatusPill: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  ticketStatusPillText: {
    color: '#b45309',
    fontSize: 9,
    fontWeight: '800',
  },
  ticketSlaWarning: {
    fontSize: 10,
    color: '#b45309',
    fontWeight: '700',
    marginVertical: 2,
  },
  ticketCategoryText: {
    fontSize: 10.5,
    color: '#64748b',
    marginBottom: 6,
  },
  ticketSummaryBox: {
    fontSize: 11,
    color: '#334155',
    backgroundColor: '#f8fafc',
    padding: 8,
    borderRadius: 6,
    marginVertical: 6,
    lineHeight: 15,
  },
  toggleConsoleBtn: {
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  toggleConsoleBtnText: {
    color: '#ffffff',
    fontSize: 11.5,
    fontWeight: '800',
  },
  tribunalConsoleInner: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
  },
  tribunalEscrowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  tribunalEscrowLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  tribunalEscrowVal: {
    fontSize: 13,
    fontWeight: '900',
    color: '#0f172a',
  },
  escrowHeldBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  escrowHeldBadgeText: {
    color: '#dc2626',
    fontSize: 8.5,
    fontWeight: '800',
  },
  evidenceTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 6,
    marginBottom: 4,
  },
  evidencePhotosRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  evidenceThumbBox: {
    alignItems: 'center',
    flex: 1,
  },
  evidenceImage: {
    width: '100%',
    height: 50,
    borderRadius: 6,
    backgroundColor: '#e2e8f0',
  },
  evidenceTagLabel: {
    fontSize: 8.5,
    color: '#64748b',
    marginTop: 2,
  },
  auditChronologyTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 4,
    marginBottom: 4,
  },
  auditTimeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  timeDotGreen: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#15803d',
    marginTop: 4,
    marginRight: 6,
  },
  timeStepText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  timeDescText: {
    fontSize: 9.5,
    color: '#475569',
  },
  noteLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
    marginTop: 6,
  },
  noteInputRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  noteTextInput: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 11,
  },
  addNoteBtn: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    justifyContent: 'center',
  },
  addNoteBtnText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  rulingRecommendBox: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 8,
    borderRadius: 6,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#86efac',
  },
  rulingRecommendText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
    flex: 1,
  },

  // Settings Tab (Image 5)
  govTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  govTitleText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
  },
  govSubText: {
    fontSize: 10,
    color: '#64748b',
  },
  superAdminPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  superAdminPillText: {
    color: '#dc2626',
    fontSize: 9.5,
    fontWeight: '900',
  },
  adminProfileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  adminProfileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  adminProfileAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#15803d',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  adminProfileAvatarText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  adminOfficerName: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 6,
  },
  activePillGreenMini: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  activePillGreenMiniText: {
    color: '#15803d',
    fontSize: 8.5,
    fontWeight: '800',
  },
  adminOfficerRole: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 1,
  },
  adminOfficerEmail: {
    fontSize: 9.5,
    color: '#94a3b8',
  },
  adminSessionGrid: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    gap: 8,
  },
  sessionGridCol: {
    flex: 1,
  },
  sessionLabel: {
    fontSize: 9,
    color: '#64748b',
  },
  sessionVal: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  sessionIp: {
    fontSize: 8.5,
    color: '#94a3b8',
  },
  profileBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  profileActionBtn: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
    paddingVertical: 7,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileActionBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  officerCountPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  officerCountPillText: {
    fontSize: 9.5,
    color: '#475569',
  },
  rbacOfficerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  rbacOfficerIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  rbacOfficerIconText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  rbacOfficerName: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  rbacOfficerRole: {
    fontSize: 9.5,
    color: '#64748b',
  },
  provisionOfficerBtn: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderStyle: 'dashed',
    borderRadius: 6,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  provisionOfficerBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  govtCompliantBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  govtCompliantBadgeText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '800',
  },
  ruleItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  ruleLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  ruleSub: {
    fontSize: 9.5,
    color: '#64748b',
    marginTop: 1,
  },
  ruleValHighlight: {
    fontSize: 12,
    fontWeight: '900',
    color: '#0f172a',
  },
  escrowWindowBox: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  escrowWindowText: {
    color: '#15803d',
    fontSize: 10.5,
    fontWeight: '800',
  },
  hotlineCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginTop: 6,
  },
  hotlineLabel: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  hotlinePhone: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
    marginVertical: 2,
  },
  hotlineSub: {
    fontSize: 9,
    color: '#64748b',
  },
  hotlineCallBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#15803d',
    justifyContent: 'center',
    alignItems: 'center',
  },
  secureLogoutBtn: {
    borderWidth: 1.5,
    borderColor: '#dc2626',
    borderRadius: 8,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginTop: 10,
  },
  secureLogoutBtnText: {
    color: '#dc2626',
    fontSize: 12.5,
    fontWeight: '900',
  },
  logoutNotice: {
    fontSize: 9.5,
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },

  // Language Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  langModalBox: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  langModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  langModalTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  langOptionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 6,
    backgroundColor: '#f8fafc',
  },
  langOptionItemActive: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#86efac',
  },
  langOptionText: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '600',
  },
  langOptionTextActive: {
    color: '#15803d',
    fontWeight: '800',
  },
  closeLangModalBtn: {
    marginTop: 10,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
  },
  closeLangModalBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },

  // Modal Full Screen (Applicant Review)
  modalFullScreen: {
    flex: 1,
    backgroundColor: '#f6f9f6',
  },
  modalTopHeader: {
    paddingTop: 42,
    paddingHorizontal: 14,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalBackBtn: {
    marginRight: 10,
    padding: 4,
  },
  modalHeaderTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  modalHeaderSub: {
    fontSize: 10.5,
    color: '#64748b',
  },
  applicantShopTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
  },
  applicantOwnerText: {
    fontSize: 11.5,
    color: '#334155',
    marginTop: 4,
  },
  applicantLocText: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
  },
  pulseGreenRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pulseGreenText: {
    fontSize: 10.5,
    color: '#15803d',
    fontWeight: '800',
  },
  satelliteMapThumb: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginVertical: 8,
    backgroundColor: '#e2e8f0',
  },
  coordsText: {
    fontSize: 10,
    color: '#64748b',
    fontFamily: 'monospace',
  },
  licenseItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 6,
  },
  licenseNameText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
    flex: 1,
  },
  inspectorWarningText: {
    fontSize: 9.5,
    color: '#b45309',
    marginTop: 2,
  },
  modalDecisionBar: {
    marginTop: 10,
  },
  approveSellerBtn: {
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  approveSellerBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },

  // Persistent Bottom Nav Bar
  bottomNavContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 4,
  },
  bottomNavItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  bottomNavText: {
    fontSize: 9.5,
    color: '#64748b',
    fontWeight: '600',
    marginTop: 2,
  },
  bottomNavTextActive: {
    color: '#15803d',
    fontWeight: '800',
  },
  bottomNavBadge: {
    position: 'absolute',
    top: -3,
    right: -8,
    backgroundColor: '#ef4444',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  bottomNavBadgeText: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: '900',
  },
});
