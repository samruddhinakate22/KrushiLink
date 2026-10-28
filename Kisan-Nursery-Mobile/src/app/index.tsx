import '@/services/i18nAutoPatch';
import React, { useState } from 'react';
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

// Existing Screens (Kept intact)
import { SplashScreenView } from '@/components/SplashScreenView';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { RoleSelectionScreen } from '@/components/RoleSelectionScreen';
import { FarmerRegistrationScreen } from '@/components/FarmerRegistrationScreen';
import { SellerRegistrationScreen } from '@/components/SellerRegistrationScreen';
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
  | 'admin_dashboard'
  | 'onboarding'
  | 'login'
  | 'reset_password'
  | 'signup'
  | 'home'
  | 'ai_recommendations'
  | 'choose_crop'
  | 'choose_variety'
  | 'nearby_nurseries'
  | 'nursery_details'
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

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return (
          <SplashScreenView
            onFinish={() => {
              if (user) {
                if (user.role === 'admin') {
                  navigate('admin_dashboard');
                } else if (user.role === 'seller') {
                  navigate('seller_dashboard');
                } else {
                  navigate('home');
                }
              } else {
                navigate('welcome');
              }
            }}
          />
        );

      case 'welcome':
        return (
          <WelcomeScreen
            onGetStarted={() => navigate('role_selection')}
            onAlreadyHaveAccount={() => navigate('login')}
          />
        );

      case 'role_selection':
        return (
          <RoleSelectionScreen
            onBack={() => navigate('welcome')}
            onSelectFarmer={() => navigate('farmer_register')}
            onSelectSeller={() => navigate('seller_register')}
            onGoToLogin={() => navigate('login')}
          />
        );

      case 'farmer_register':
        return (
          <FarmerRegistrationScreen
            onBack={() => navigate('role_selection')}
            onGoToLogin={() => navigate('login')}
            onSuccessRegister={() => navigate('home')}
          />
        );

      case 'seller_register':
        return (
          <SellerRegistrationScreen
            onBack={() => navigate('role_selection')}
            onGoToLogin={() => navigate('login')}
            onSuccessRegister={() => navigate('seller_dashboard')}
          />
        );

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
          />
        );

      case 'nursery_details':
        return (
          <NurseryDetailsView
            nurseryId={screenParams.nurseryId || 1}
            onBack={() => navigate('nearby_nurseries')}
            onSelectCrop={(crop) => navigate('review_booking', { crop })}
            onLeaveReview={(nurseryId, nurseryName) =>
              navigate('rate_experience', { nurseryId, nurseryName })
            }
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
    <SafeAreaView key={`${language}-${isDark ? 'dark' : 'light'}`} style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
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
