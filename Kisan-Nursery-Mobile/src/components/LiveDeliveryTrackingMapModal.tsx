import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Linking,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { OrderItem } from '@/services/apiService';

interface LiveDeliveryTrackingMapModalProps {
  visible: boolean;
  onClose: () => void;
  order: OrderItem | null;
  onConfirmDelivery: (orderId: number, orderNum: string) => Promise<void>;
}

export const LiveDeliveryTrackingMapModal: React.FC<LiveDeliveryTrackingMapModalProps> = ({
  visible,
  onClose,
  order,
  onConfirmDelivery,
}) => {
  const [mapTheme, setMapTheme] = useState<'osm' | 'voyager' | 'satellite'>('osm');
  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const [etaMinutes, setEtaMinutes] = useState<number>(24);
  const [speedKmh, setSpeedKmh] = useState<number>(42);
  const webViewRef = useRef<WebView>(null);

  // Default coordinate path: Nashik APMC Market Yard -> Sinnar Agricultural Belt
  const sellerCoords = { lat: 20.0100, lng: 73.7900, label: 'Patil Krushi Seva Kendra (Nashik APMC)' };
  const farmerCoords = { lat: 19.8600, lng: 73.9900, label: order?.delivery_address || 'Farm Plot 42, Sinnar' };

  // Countdown simulation for real-time ETA
  useEffect(() => {
    if (!visible) return;
    const interval = setInterval(() => {
      setEtaMinutes((prev) => Math.max(2, prev - 1));
      setSpeedKmh(Math.floor(38 + Math.random() * 8));
    }, 15000);
    return () => clearInterval(interval);
  }, [visible]);

  const handleCallDriver = () => {
    Linking.openURL('tel:+919422011020');
  };

  const handleConfirm = async () => {
    if (!order) return;
    Alert.alert(
      'Confirm Delivery / डिलिव्हरी पूर्ण करा',
      `Has order #${order.order_number} been delivered and verified with the farmer?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm Delivery',
          style: 'default',
          onPress: async () => {
            try {
              setIsConfirming(true);
              await onConfirmDelivery(order.id, order.order_number);
              onClose();
            } finally {
              setIsConfirming(false);
            }
          },
        },
      ]
    );
  };

  const mapHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body, #map {
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      background-color: #0f172a;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .leaflet-control-attribution { display: none !important; }
    
    .van-marker {
      background: #15803d;
      border: 3px solid #ffffff;
      border-radius: 50%;
      width: 44px;
      height: 44px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(0,0,0,0.45);
      animation: pulseVan 2s infinite;
      font-size: 20px;
    }
    @keyframes pulseVan {
      0% { box-shadow: 0 0 0 0 rgba(21, 128, 61, 0.7); }
      70% { box-shadow: 0 0 0 14px rgba(21, 128, 61, 0); }
      100% { box-shadow: 0 0 0 0 rgba(21, 128, 61, 0); }
    }
    .store-marker {
      background: #0284c7;
      color: white;
      border: 2px solid white;
      border-radius: 8px;
      padding: 4px 8px;
      font-size: 11px;
      font-weight: bold;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    }
    .dest-marker {
      background: #d97706;
      color: white;
      border: 2px solid white;
      border-radius: 8px;
      padding: 4px 8px;
      font-size: 11px;
      font-weight: bold;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var map = L.map('map', {
      zoomControl: false,
      attributionControl: false
    }).setView([19.9350, 73.8900], 11);

    var layers = {
      osm: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }),
      voyager: L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 19 }),
      satellite: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 })
    };
    layers.osm.addTo(map);

    window.switchLayer = function(layerName) {
      Object.values(layers).forEach(function(l) { map.removeLayer(l); });
      if (layers[layerName]) {
        layers[layerName].addTo(map);
      }
    };

    // Route points from Nashik APMC to Sinnar
    var startPoint = [${sellerCoords.lat}, ${sellerCoords.lng}];
    var endPoint = [${farmerCoords.lat}, ${farmerCoords.lng}];

    // Waypoints along Nashik-Pune Highway (NH-60)
    var routeCoords = [
      startPoint,
      [19.9850, 73.8200],
      [19.9500, 73.8550],
      [19.9100, 73.8900],
      [19.8800, 73.9400],
      endPoint
    ];

    // Polyline
    var routeLine = L.polyline(routeCoords, {
      color: '#15803d',
      weight: 6,
      opacity: 0.85,
      dashArray: '10, 8'
    }).addTo(map);

    // Glow underlay line
    L.polyline(routeCoords, {
      color: '#86efac',
      weight: 10,
      opacity: 0.4
    }).addTo(map);

    // Store Marker
    var storeIcon = L.divIcon({
      className: '',
      html: '<div class="store-marker">🏬 Nashik APMC (Store)</div>',
      iconSize: [120, 30],
      iconAnchor: [60, 30]
    });
    L.marker(startPoint, { icon: storeIcon }).addTo(map);

    // Destination Marker
    var destIcon = L.divIcon({
      className: '',
      html: '<div class="dest-marker">🌾 Farmer Delivery Point</div>',
      iconSize: [130, 30],
      iconAnchor: [65, 30]
    });
    L.marker(endPoint, { icon: destIcon }).addTo(map);

    // Moving Van Marker (currently midway on NH-60)
    var vanPos = [19.9300, 73.8725];
    var vanIcon = L.divIcon({
      className: '',
      html: '<div class="van-marker">🚐</div>',
      iconSize: [44, 44],
      iconAnchor: [22, 22]
    });
    var vanMarker = L.marker(vanPos, { icon: vanIcon }).addTo(map);

    // Animate van along path
    var step = 0;
    setInterval(function() {
      step = (step + 1) % 100;
      var lat = 19.9300 - (step * 0.00035);
      var lng = 73.8725 + (step * 0.00045);
      vanMarker.setLatLng([lat, lng]);
    }, 1200);

    map.fitBounds(routeLine.getBounds(), { padding: [50, 50] });

    window.zoomInMap = function() { map.zoomIn(); };
    window.zoomOutMap = function() { map.zoomOut(); };
  </script>
</body>
</html>
  `;

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <View style={styles.container}>
        {/* Header Bar */}
        <View style={styles.headerBar}>
          <TouchableOpacity style={styles.backBtn} onPress={onClose} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color="#0f172a" />
          </TouchableOpacity>

          <View style={{ flex: 1, marginLeft: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.headerTitle}>Agri-Van Live Tracking</Text>
              <View style={styles.livePill}>
                <View style={styles.liveDot} />
                <Text style={styles.livePillText}>LIVE GPS</Text>
              </View>
            </View>
            <Text style={styles.headerSub}>
              Order #{order?.order_number || 'KL-90140'} • Sinnar Route (NH-60)
            </Text>
          </View>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
            <Ionicons name="close-circle" size={26} color="#64748b" />
          </TouchableOpacity>
        </View>

        {/* Map Layer Toolbar */}
        <View style={styles.mapToolbar}>
          <View style={styles.layerSwitchWrap}>
            <TouchableOpacity
              style={[styles.layerBtn, mapTheme === 'osm' && styles.layerBtnActive]}
              onPress={() => {
                setMapTheme('osm');
                webViewRef.current?.injectJavaScript(`window.switchLayer('osm'); true;`);
              }}
            >
              <Text style={[styles.layerBtnText, mapTheme === 'osm' && styles.layerBtnTextActive]}>
                🗺️ Standard
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.layerBtn, mapTheme === 'satellite' && styles.layerBtnActive]}
              onPress={() => {
                setMapTheme('satellite');
                webViewRef.current?.injectJavaScript(`window.switchLayer('satellite'); true;`);
              }}
            >
              <Text style={[styles.layerBtnText, mapTheme === 'satellite' && styles.layerBtnTextActive]}>
                🛰️ Satellite
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.layerBtn, mapTheme === 'voyager' && styles.layerBtnActive]}
              onPress={() => {
                setMapTheme('voyager');
                webViewRef.current?.injectJavaScript(`window.switchLayer('voyager'); true;`);
              }}
            >
              <Text style={[styles.layerBtnText, mapTheme === 'voyager' && styles.layerBtnTextActive]}>
                🌐 Carto
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.zoomWrap}>
            <TouchableOpacity
              style={styles.zoomBtn}
              onPress={() => webViewRef.current?.injectJavaScript(`window.zoomInMap(); true;`)}
            >
              <Ionicons name="add" size={18} color="#0f172a" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.zoomBtn}
              onPress={() => webViewRef.current?.injectJavaScript(`window.zoomOutMap(); true;`)}
            >
              <Ionicons name="remove" size={18} color="#0f172a" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Live WebView Map */}
        <View style={styles.mapContainer}>
          <WebView
            ref={webViewRef}
            source={{ html: mapHtml }}
            style={{ flex: 1 }}
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState
            renderLoading={() => (
              <View style={styles.loadingCenter}>
                <ActivityIndicator size="large" color="#15803d" />
                <Text style={{ marginTop: 8, fontSize: 13, color: '#64748b' }}>
                  Loading Real-Time OpenStreetMap...
                </Text>
              </View>
            )}
          />

          {/* Floating ETA Status Card */}
          <View style={styles.floatingEtaCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={styles.etaGreenBadge}>
                <Ionicons name="speedometer-outline" size={14} color="#15803d" style={{ marginRight: 4 }} />
                <Text style={styles.etaGreenBadgeText}>{speedKmh} km/h</Text>
              </View>
              <Text style={styles.etaDistanceText}>14.2 km remaining</Text>
            </View>

            <Text style={styles.etaMainText}>
              Arriving in <Text style={{ color: '#15803d', fontWeight: '900' }}>{etaMinutes} mins</Text>
            </Text>
          </View>
        </View>

        {/* Bottom Delivery Control Panel */}
        <View style={styles.bottomPanel}>
          {/* Van & Driver Info */}
          <View style={styles.driverRow}>
            <View style={styles.vanIconCircle}>
              <Ionicons name="car-outline" size={24} color="#15803d" />
            </View>

            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.vanRegText}>Van MH-15-EG-8821</Text>
              <Text style={styles.driverNameText}>Driver: Santosh (+91 94220 *****)</Text>
              <Text style={styles.deliveryDestText} numberOfLines={1}>
                To: {order?.farmer_name || 'Ganesh Gawande'}, {order?.delivery_address || 'Farm Plot 42, Sinnar'}
              </Text>
            </View>

            <TouchableOpacity style={styles.callDriverBtn} onPress={handleCallDriver} activeOpacity={0.8}>
              <Ionicons name="call" size={18} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.callDriverBtnText}>Call</Text>
            </TouchableOpacity>
          </View>

          {/* Action Row */}
          <View style={styles.actionBtnRow}>
            <TouchableOpacity style={styles.supportBtn} onPress={() => Linking.openURL('tel:18002331020')}>
              <Ionicons name="headset-outline" size={18} color="#0284c7" style={{ marginRight: 4 }} />
              <Text style={styles.supportBtnText}>APMC Support</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.confirmDeliveryBtn}
              onPress={handleConfirm}
              disabled={isConfirming}
              activeOpacity={0.85}
            >
              {isConfirming ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="checkmark-done" size={18} color="#ffffff" style={{ marginRight: 6 }} />
                  <Text style={styles.confirmDeliveryBtnText}>Confirm Delivery / डिलिव्हरी पूर्ण</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 45,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerSub: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 8,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#15803d',
    marginRight: 4,
  },
  livePillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#15803d',
  },
  closeBtn: {
    padding: 4,
  },
  mapToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f8fafc',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  layerSwitchWrap: {
    flexDirection: 'row',
    gap: 6,
  },
  layerBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  layerBtnActive: {
    backgroundColor: '#15803d',
    borderColor: '#15803d',
  },
  layerBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  layerBtnTextActive: {
    color: '#ffffff',
    fontWeight: '800',
  },
  zoomWrap: {
    flexDirection: 'row',
    gap: 6,
  },
  zoomBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  loadingCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
  },
  floatingEtaCard: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  etaGreenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  etaGreenBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#15803d',
  },
  etaDistanceText: {
    fontSize: 12,
    color: '#64748b',
    marginLeft: 10,
    fontWeight: '600',
  },
  etaMainText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 6,
  },
  bottomPanel: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: -3 },
    shadowRadius: 6,
    elevation: 8,
  },
  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  vanIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vanRegText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  driverNameText: {
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
  },
  deliveryDestText: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  callDriverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803d',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  callDriverBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  actionBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  supportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#bae6fd',
    backgroundColor: '#f0f9ff',
  },
  supportBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0284c7',
  },
  confirmDeliveryBtn: {
    flex: 1,
    backgroundColor: '#15803d',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmDeliveryBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
});
