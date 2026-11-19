import '@/services/i18nAutoPatch';
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, StatusBar, ActivityIndicator } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { CropItem } from '@/services/apiService';

// Farmer Dashboard Screens (Matching modern KrushiLink farmer UI)
import { FarmerHomeDashboardView } from '@/components/FarmerHomeDashboardView';
import { FarmerCatalogView } from '@/components/FarmerCatalogView';
import { FarmerProductDetailsView } from '@/components/FarmerProductDetailsView';
import { FarmerShopDetailsView } from '@/components/FarmerShopDetailsView';
import { FarmerCartView } from '@/components/FarmerCartView';
import { FarmerCheckoutView } from '@/components/FarmerCheckoutView';
import { FarmerOrdersView } from '@/components/FarmerOrdersView';
import { FarmerProfileView } from '@/components/FarmerProfileView';
import { FarmerNurseryCatalogView } from '@/components/FarmerNurseryCatalogView';
import { FarmerPlantDetailsView } from '@/components/FarmerPlantDetailsView';
import { FarmerNurseryCartView } from '@/components/FarmerNurseryCartView';
import { FarmerNurseryCheckoutView } from '@/components/FarmerNurseryCheckoutView';
import { FarmerNurseryBookingsView } from '@/components/FarmerNurseryBookingsView';
import { FarmerBookingTimelineView } from '@/components/FarmerBookingTimelineView';
import { FarmerSavedNurseriesView } from '@/components/FarmerSavedNurseriesView';
import { FarmerCropDiseaseDetectionView } from '@/components/FarmerCropDiseaseDetectionView';

// Existing Screens (Kept intact)
import { SplashScreenView } from '@/components/SplashScreenView';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { RoleSelectionScreen } from '@/components/RoleSelectionScreen';
import { FarmerRegistrationScreen } from '@/components/FarmerRegistrationScreen';
import { SellerRegistrationScreen } from '@/components/SellerRegistrationScreen';
import { NurseryRegistrationScreen } from '@/components/NurseryRegistrationScreen';
import { NurseryVerificationScreen } from '@/components/NurseryVerificationScreen';
import { NurseryHomeDashboardView } from '@/components/NurseryHomeDashboardView';
import { NurseryProfileView } from '@/components/NurseryProfileView';
import { NurseryManagePlantsView } from '@/components/NurseryManagePlantsView';
import { NurseryAddPlantView } from '@/components/NurseryAddPlantView';
import { NurseryPlantDetailsView } from '@/components/NurseryPlantDetailsView';
import { NurseryInventoryView } from '@/components/NurseryInventoryView';
import { NurseryBookingsView } from '@/components/NurseryBookingsView';
import { NurseryBookingDetailsView } from '@/components/NurseryBookingDetailsView';
import { NurseryScheduleView } from '@/components/NurseryScheduleView';
import { NurseryEarningsView } from '@/components/NurseryEarningsView';
import { NurseryReviewsView } from '@/components/NurseryReviewsView';
import { NurseryNotificationsView } from '@/components/NurseryNotificationsView';
import { NurserySettingsView } from '@/components/NurserySettingsView';

import { OnboardingFlow } from '@/components/OnboardingFlow';
import { LoginScreenView } from '@/components/LoginScreenView';
import { ResetPasswordScreenView } from '@/components/ResetPasswordScreenView';
import { SignUpScreenView } from '@/components/SignUpScreenView';
import { HomeScreenView } from '@/components/HomeScreenView';
import { AICropRecommendationView } from '@/components/AICropRecommendationView';
import { ChooseCropView } from '@/components/ChooseCropView';
import { ChooseVarietyView } from '@/components/ChooseVarietyView';
import { NearbyNurseriesView } from '@/components/NearbyNurseriesView';
import { NurseryDetailsView } from '@/components/NurseryDetailsView';
import { CompareVarietiesView } from '@/components/CompareVarietiesView';
import { ReviewBookingView } from '@/components/ReviewBookingView';
import { PaymentScreenView } from '@/components/PaymentScreenView';
import { BookingConfirmedView } from '@/components/BookingConfirmedView';
import { TrackOrderView } from '@/components/TrackOrderView';
import { MyOrdersView } from '@/components/MyOrdersView';
import { NotificationsView } from '@/components/NotificationsView';
import { ProfileView } from '@/components/ProfileView';
import { SavedLocationsView } from '@/components/SavedLocationsView';
import { RateExperienceView } from '@/components/RateExperienceView';

import { SellerHomeDashboardView } from '@/components/SellerHomeDashboardView';
import { AdminHomeDashboardView } from '@/components/AdminHomeDashboardView';
import { ConnectivityStatusBar } from '@/components/ConnectivityStatusBar';

export type ScreenName =
  | 'splash'
  | 'welcome'
  | 'role_selection'
  | 'farmer_register'
  | 'seller_register'
  | 'seller_dashboard'
  | 'nursery_register'
  | 'nursery_verification'
  | 'nursery_dashboard'
  | 'nursery_profile'
  | 'nursery_plants'
  | 'nursery_add_plant'
  | 'nursery_plant_details'
  | 'nursery_inventory'
  | 'nursery_bookings'
  | 'nursery_booking_details'
  | 'nursery_schedule'
  | 'nursery_earnings'
  | 'nursery_reviews'
  | 'nursery_notifications'
  | 'nursery_settings'
  | 'admin_dashboard'
  | 'onboarding'
  | 'login'
  | 'reset_password'
  | 'signup'
  | 'home'
  | 'crop_disease_detection'
  | 'ai_recommendations'
  | 'choose_crop'
  | 'choose_variety'
  | 'nearby_nurseries'
  | 'nursery_details'
  | 'farmer_nursery_catalog'
  | 'farmer_plant_details'
  | 'farmer_nursery_cart'
  | 'farmer_nursery_checkout'
  | 'farmer_nursery_bookings'
  | 'farmer_booking_timeline'
  | 'farmer_saved_nurseries'
  | 'compare_varieties'
  | 'review_booking'
  | 'payment'
  | 'booking_confirmed'
  | 'track_order'
  | 'my_orders'
  | 'notifications'
  | 'profile'
  | 'saved_locations'
  | 'rate_experience'
  | 'catalog'
  | 'product_details'
  | 'shop_details'
  | 'cart'
  | 'checkout';

function AppNavigation() {
  const { user, language } = useAuth();
  const [currentScreen, setCurrentScreen] = useState<ScreenName>('splash');
  const [screenParams, setScreenParams] = useState<any>({});

  const navigate = (screen: string, params: any = {}) => {
    setScreenParams(params);
    setCurrentScreen(screen as ScreenName);
  };

  // Auto-route authenticated user only when navigating from the login screen
  useEffect(() => {
    if (user && user.is_otp_verified) {
      if (currentScreen === 'login') {
        if (user.role === 'admin') {
          navigate('admin_dashboard');
        } else if (user.role === 'seller') {
          navigate('seller_dashboard');
        } else if (user.role === 'nursery' || user.role === 'nursery_owner') {
          navigate('nursery_dashboard');
        } else {
          navigate('home');
        }
      }
    }
  }, [user, currentScreen]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return (
          <SplashScreenView
            onFinish={() => {
              navigate('welcome');
            }}
          />
        );

      case 'welcome':
        return (
          <WelcomeScreen
            onGetStarted={() => navigate('role_selection')}
            onAlreadyHaveAccount={() => navigate('login')}
            onResumeSession={() => {
              if (user) {
                if (user.role === 'admin') {
                  navigate('admin_dashboard');
                } else if (user.role === 'seller') {
                  navigate('seller_dashboard');
                } else if (user.role === 'nursery' || user.role === 'nursery_owner') {
                  navigate('nursery_dashboard');
                } else {
                  navigate('home');
                }
              }
            }}
          />
        );

      case 'role_selection':
        return (
          <RoleSelectionScreen
            onBack={() => navigate('welcome')}
            onSelectFarmer={() => navigate('farmer_register')}
            onSelectSeller={() => navigate('seller_register')}
            onSelectNursery={() => navigate('nursery_register')}
            onGoToLogin={() => navigate('login')}
          />
        );

      case 'farmer_register':
        return (
          <FarmerRegistrationScreen
            onBack={() => {
              if (user) {
                if (user.role === 'farmer') navigate('home');
                else if (user.role === 'nursery' || user.role === 'nursery_owner') navigate('nursery_dashboard');
                else navigate('seller_dashboard');
              } else {
                navigate('role_selection');
              }
            }}
            onGoToLogin={() => navigate('login')}
            onSuccessRegister={() => navigate('home')}
          />
        );

      case 'seller_register':
        return (
          <SellerRegistrationScreen
            onBack={() => {
              if (user) {
                if (user.role === 'seller') navigate('seller_dashboard');
                else if (user.role === 'nursery' || user.role === 'nursery_owner') navigate('nursery_dashboard');
                else navigate('home');
              } else {
                navigate('role_selection');
              }
            }}
            onGoToLogin={() => navigate('login')}
            onSuccessRegister={() => navigate('seller_dashboard')}
          />
        );

      case 'nursery_register':
        return (
          <NurseryRegistrationScreen
            onBack={() => {
              if (user) {
                if (user.role === 'nursery' || user.role === 'nursery_owner') navigate('nursery_dashboard');
                else if (user.role === 'seller') navigate('seller_dashboard');
                else navigate('home');
              } else {
                navigate('role_selection');
              }
            }}
            onGoToLogin={() => navigate('login')}
            onSuccessRegister={(nurseryData) => navigate('nursery_dashboard', { nurseryData })}
          />
        );

      case 'nursery_verification':
        return (
          <NurseryVerificationScreen
            nurseryData={screenParams?.nurseryData}
            onBack={() => navigate('role_selection')}
            onGoToDashboard={() => navigate('nursery_dashboard')}
            onLogout={() => navigate('login')}
          />
        );

      case 'nursery_dashboard':
        return <NurseryHomeDashboardView onNavigate={navigate} />;

      case 'nursery_profile':
        return <NurseryProfileView onNavigate={navigate} />;

      case 'nursery_plants':
        return <NurseryManagePlantsView onNavigate={navigate} />;

      case 'nursery_add_plant':
        return <NurseryAddPlantView onNavigate={navigate} />;

      case 'nursery_plant_details':
        return <NurseryPlantDetailsView plantItem={screenParams?.plantItem} onNavigate={navigate} />;

      case 'nursery_inventory':
        return <NurseryInventoryView onNavigate={navigate} />;

      case 'nursery_bookings':
        return <NurseryBookingsView onNavigate={navigate} />;

      case 'nursery_booking_details':
        return (
          <NurseryBookingDetailsView
            bookingId={screenParams?.bookingId}
            onNavigate={navigate}
          />
        );

      case 'nursery_schedule':
        return <NurseryScheduleView onNavigate={navigate} />;

      case 'nursery_earnings':
        return <NurseryEarningsView onNavigate={navigate} />;

      case 'nursery_reviews':
        return <NurseryReviewsView onNavigate={navigate} />;

      case 'nursery_notifications':
        return <NurseryNotificationsView onNavigate={navigate} />;

      case 'nursery_settings':
        return <NurserySettingsView onNavigate={navigate} />;

      case 'seller_dashboard':
        return <SellerHomeDashboardView onNavigate={navigate} />;

      case 'admin_dashboard':
        return <AdminHomeDashboardView onNavigate={navigate} />;

      case 'onboarding':
        return (
          <OnboardingFlow
            onFinish={() => {
              navigate('welcome');
            }}
          />
        );

      case 'login':
        return (
          <LoginScreenView
            onBack={() => navigate('welcome')}
            onGoToSignUp={() => navigate('role_selection')}
            onGoToForgotPassword={() => navigate('reset_password')}
            onSuccessLogin={(role?: string) => {
              if (role === 'admin') {
                navigate('admin_dashboard');
              } else if (role === 'seller') {
                navigate('seller_dashboard');
              } else if (role === 'nursery' || role === 'nursery_owner' || role === 'nursery_dashboard') {
                navigate('nursery_dashboard');
              } else {
                navigate('home');
              }
            }}
          />
        );

      case 'reset_password':
        return (
          <ResetPasswordScreenView
            onBack={() => navigate('login')}
            onSuccess={() => navigate('login')}
          />
        );

      case 'signup':
        return (
          <SignUpScreenView
            onGoToLogin={() => navigate('login')}
            onSuccessRegister={() => navigate('home')}
          />
        );

      case 'home':
        return <FarmerHomeDashboardView onNavigate={navigate} />;

      case 'crop_disease_detection':
        return (
          <FarmerCropDiseaseDetectionView
            onNavigate={navigate}
            onBack={() => navigate('home')}
          />
        );

      case 'ai_recommendations':
        return (
          <AICropRecommendationView
            onBack={() => navigate('home')}
            onSelectCropForBooking={(cropName, variety) => {
              const dummyCrop: CropItem = {
                id: 1,
                nursery_id: 1,
                nursery_name: 'Mahalaxmi Hi-Tech Nursery',
                nursery_district: 'Nashik',
                nursery_rating: 4.9,
                nursery_phone: '9822012345',
                name: cropName,
                variety: variety,
                category: 'Fruit',
                price_per_plant: 45,
                discount_price: 38,
                available_quantity: 12000,
                min_order_qty: 50,
                root_health_grade: 'A+',
                age_months: 6,
                soil_compatibility: 'Black Cotton / Red Soil',
                season: 'Year Round',
                climate_fit: 'Subtropical',
                description: `AI recommended high-yield cultivar ${variety} with proven root vigor.`,
                is_certified: true,
                image_url:
                  'https://images.unsplash.com/photo-1588644525273-f37b60d78512?auto=format&fit=crop&w=400&q=80',
              };
              navigate('review_booking', { crop: dummyCrop });
            }}
          />
        );

      case 'choose_crop':
        return (
          <ChooseCropView
            onBack={() => navigate('home')}
            onSelectCrop={(crop) => navigate('choose_variety', { cropName: crop.name, selectedCrop: crop })}
          />
        );

      case 'choose_variety':
        return (
          <ChooseVarietyView
            cropName={screenParams.cropName || 'Pomegranate'}
            onBack={() => navigate('choose_crop')}
            onSelectVariety={(crop) => navigate('review_booking', { crop })}
            onCompareVarieties={(cropName) => navigate('compare_varieties', { cropName })}
          />
        );

      case 'nearby_nurseries':
        return (
          <NearbyNurseriesView
            onBack={() => navigate('home')}
            onSelectNursery={(nurseryId) => navigate('nursery_details', { nurseryId })}
            onNavigate={navigate}
          />
        );

      case 'nursery_details':
        return (
          <NurseryDetailsView
            nurseryId={screenParams.nurseryId || 'sahyadri-hitech-nursery'}
            onBack={() => navigate('nearby_nurseries')}
            onSelectCrop={(crop) => navigate('farmer_plant_details', { cropId: crop.id })}
            onLeaveReview={(nurseryId, nurseryName) =>
              navigate('rate_experience', { nurseryId, nurseryName })
            }
            onNavigate={navigate}
          />
        );

      case 'farmer_nursery_catalog':
        return (
          <FarmerNurseryCatalogView
            onBack={() => navigate('nursery_details')}
            onNavigate={navigate}
          />
        );

      case 'farmer_plant_details':
        return (
          <FarmerPlantDetailsView
            cropId={screenParams.cropId || 101}
            onBack={() => navigate('farmer_nursery_catalog')}
            onNavigate={navigate}
          />
        );

      case 'farmer_nursery_cart':
        return (
          <FarmerNurseryCartView
            onBack={() => navigate('farmer_nursery_catalog')}
            onNavigate={navigate}
          />
        );

      case 'farmer_nursery_checkout':
        return (
          <FarmerNurseryCheckoutView
            onBack={() => navigate('farmer_nursery_cart')}
            onNavigate={navigate}
          />
        );

      case 'farmer_nursery_bookings':
        return (
          <FarmerNurseryBookingsView
            onBack={() => navigate('home')}
            onNavigate={navigate}
          />
        );

      case 'farmer_booking_timeline':
        return (
          <FarmerBookingTimelineView
            orderId={screenParams.orderId || 'KL-NUR-2024-8902'}
            onBack={() => navigate('farmer_nursery_bookings')}
            onNavigate={navigate}
          />
        );

      case 'farmer_saved_nurseries':
        return (
          <FarmerSavedNurseriesView
            onBack={() => navigate('home')}
            onNavigate={navigate}
          />
        );

      case 'compare_varieties':
        return (
          <CompareVarietiesView
            initialCropName={screenParams.cropName || 'Pomegranate'}
            onBack={() => navigate('home')}
            onSelectForBooking={(crop) => navigate('review_booking', { crop })}
          />
        );

      case 'review_booking':
        return (
          <ReviewBookingView
            crop={
              screenParams.crop || {
                id: 1,
                nursery_id: 1,
                nursery_name: 'Mahalaxmi Hi-Tech Nursery',
                nursery_district: 'Nashik',
                nursery_rating: 4.9,
                nursery_phone: '9822012345',
                name: 'Pomegranate',
                variety: 'Super Bhagwa G-137',
                category: 'Fruit',
                price_per_plant: 45,
                discount_price: 38,
                available_quantity: 15000,
                min_order_qty: 50,
                root_health_grade: 'A+',
                age_months: 6,
                soil_compatibility: 'Black Cotton / Red Soil',
                season: 'June - Oct',
                climate_fit: 'Semi-Arid',
                description: 'Bacterial blight resistant rootstock certified by NRC Pomegranate Solapur.',
                is_certified: true,
              }
            }
            onBack={() => navigate('home')}
            onProceedToPayment={(bookingData) => navigate('payment', { bookingData })}
          />
        );

      case 'payment':
        return (
          <PaymentScreenView
            bookingData={screenParams.bookingData}
            onBack={() => navigate('review_booking', { crop: screenParams.bookingData?.crop })}
            onPaymentSuccess={(confirmedOrder) =>
              navigate('booking_confirmed', { order: confirmedOrder })
            }
          />
        );

      case 'booking_confirmed':
        return (
          <BookingConfirmedView
            order={screenParams.order}
            onTrackOrder={(orderId) => navigate('track_order', { orderId })}
            onGoHome={() => navigate('home')}
          />
        );

      case 'track_order':
        return (
          <TrackOrderView
            orderId={screenParams.orderId || 1}
            onBack={() => navigate('my_orders')}
            onGoToReview={(nurseryId, nurseryName) =>
              navigate('rate_experience', { nurseryId, nurseryName })
            }
          />
        );

      case 'checkout':
        return (
          <FarmerCheckoutView
            onNavigate={navigate}
            onBack={() => navigate('cart')}
          />
        );

      case 'my_orders':
        return (
          <FarmerOrdersView
            onNavigate={navigate}
            onBack={() => navigate('home')}
          />
        );

      case 'notifications':
        return (
          <NotificationsView
            onBack={() => navigate('home')}
            onNavigateHome={() => navigate('home')}
          />
        );

      case 'profile':
        return (
          <FarmerProfileView
            onNavigate={navigate}
            onBack={() => navigate('home')}
          />
        );

      case 'saved_locations':
        return <SavedLocationsView onBack={() => navigate('profile')} />;

      case 'rate_experience':
        return (
          <RateExperienceView
            nurseryId={screenParams.nurseryId || 1}
            nurseryName={screenParams.nurseryName || 'Kisan Verified Nursery'}
            onBack={() => navigate('home')}
            onReviewSubmitted={() => navigate('home')}
          />
        );

      case 'catalog':
        return (
          <FarmerCatalogView
            initialSearch={screenParams.search}
            initialCategory={screenParams.category}
            onNavigate={navigate}
            onBack={() => navigate('home')}
          />
        );

      case 'product_details':
        return (
          <FarmerProductDetailsView
            productId={screenParams.productId}
            productName={screenParams.productName}
            onNavigate={navigate}
            onBack={() => navigate(screenParams.from || 'catalog')}
          />
        );

      case 'shop_details':
        return (
          <FarmerShopDetailsView
            shopId={screenParams.shopId}
            onNavigate={navigate}
            onBack={() => navigate('home')}
          />
        );

      case 'cart':
        return (
          <FarmerCartView
            onNavigate={navigate}
            onBack={() => navigate('home')}
          />
        );

      default:
        return <FarmerHomeDashboardView onNavigate={navigate} />;
    }
  };

  const { isDark, colors } = useTheme();

  return (
    <SafeAreaView key={isDark ? 'dark' : 'light'} style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.surface} />
      <ConnectivityStatusBar />
      {renderScreen()}
    </SafeAreaView>
  );
}

export default function RootApp() {
  const [fontsLoaded] = useFonts({
    ...Ionicons.font,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#eaffeb' }}>
        <ActivityIndicator size="large" color="#15803d" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <AppNavigation />
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
});
