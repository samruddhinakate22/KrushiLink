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

export interface DeliveryDestination {
  farmerName: string;
  phone: string;
  locationName: string;
  lat: number;
  lng: number;
  distanceKm: number;
  deliveryType: 'pickup' | 'farm_delivery';
  orderNumber?: string;
  seedlingsCount?: number;
}

interface NurseryDeliveryMapModalProps {
  visible: boolean;
  onClose: () => void;
  destination: DeliveryDestination | null;
  nurseryCoords?: { lat: number; lng: number; name: string };
  showCoverageRadiusOnly?: boolean;
}

export const NurseryDeliveryMapModal: React.FC<NurseryDeliveryMapModalProps> = ({
  visible,
  onClose,
  destination,
  nurseryCoords = {
    lat: 20.0874,
    lng: 74.0112,
    name: 'Sahyadri Hi-Tech Agro Nursery (Saykheda, Niphad)',
  },
  showCoverageRadiusOnly = false,
}) => {
  const [mapTheme, setMapTheme] = useState<'osm' | 'voyager' | 'satellite'>('osm');
  const [etaMinutes, setEtaMinutes] = useState(
    destination?.distanceKm ? Math.max(15, Math.round(destination.distanceKm * 2.2)) : 28
  );
  const [speedKmh, setSpeedKmh] = useState(42);
  const webViewRef = useRef<WebView>(null);

  const destLat = destination?.lat || 20.1747;
  const destLng = destination?.lng || 73.9858;
  const destName = destination?.locationName || 'Pimpalgaon Baswant, Nashik';
  const farmerName = destination?.farmerName || 'Bhausaheb Thorat';
  const farmerPhone = destination?.phone || '+91 98221 44800';
  const distanceKm = destination?.distanceKm || 24;

  useEffect(() => {
    if (!visible) return;
    const interval = setInterval(() => {
      setEtaMinutes((prev) => Math.max(5, prev - 1));
      setSpeedKmh(Math.floor(38 + Math.random() * 8));
    }, 12000);
    return () => clearInterval(interval);
  }, [visible]);

  const handleCall = () => {
    Linking.openURL(`tel:${farmerPhone.replace(/\s+/g, '')}`);
  };

  const mapHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    body, html, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #0f172a; }
    .leaflet-control-attribution { display: none !important; }
    .custom-label {
      background: rgba(15, 23, 42, 0.85);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 6px;
      padding: 3px 8px;
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var nurseryLat = ${nurseryCoords.lat};
    var nurseryLng = ${nurseryCoords.lng};
    var destLat = ${destLat};
    var destLng = ${destLng};
    var showOnlyCoverage = ${showCoverageRadiusOnly ? 'true' : 'false'};

    var centerLat = showOnlyCoverage ? nurseryLat : (nurseryLat + destLat) / 2;
    var centerLng = showOnlyCoverage ? nurseryLng : (nurseryLng + destLng) / 2;

    var map = L.map('map', { zoomControl: false, attributionControl: false }).setView([centerLat, centerLng], showOnlyCoverage ? 10 : 11);

    var osmLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

    // 50 km Delivery Radius Circle
    var circle = L.circle([nurseryLat, nurseryLng], {
      color: '#059669',
      fillColor: '#10b981',
      fillOpacity: 0.12,
      weight: 2,
      dashArray: '5, 8',
      radius: 50000
    }).addTo(map);

    // Nursery Origin Pin
    var nurseryIcon = L.divIcon({
      html: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="38" height="38" style="filter: drop-shadow(0 3px 5px rgba(0,0,0,0.5));"><path fill="#059669" stroke="#ffffff" stroke-width="2" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="3.2" fill="#ffffff"/></svg>',
      className: '',
      iconSize: [38, 38],
      iconAnchor: [19, 38]
    });
    L.marker([nurseryLat, nurseryLng], { icon: nurseryIcon })
      .bindTooltip("Nursery: Saykheda Farm Gate", { permanent: true, direction: "top", className: "custom-label" })
      .addTo(map);

    if (!showOnlyCoverage) {
      // Farmer Destination Pin
      var farmerIcon = L.divIcon({
        html: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="38" height="38" style="filter: drop-shadow(0 3px 5px rgba(0,0,0,0.5));"><path fill="#dc2626" stroke="#ffffff" stroke-width="2" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="3.2" fill="#ffffff"/></svg>',
        className: '',
        iconSize: [38, 38],
        iconAnchor: [19, 38]
      });
      L.marker([destLat, destLng], { icon: farmerIcon })
        .bindTooltip("Farmer: " + ${JSON.stringify(destName)}, { permanent: true, direction: "top", className: "custom-label" })
        .addTo(map);

      // Route Path
      var midLat = (nurseryLat + destLat) / 2 + 0.02;
      var midLng = (nurseryLng + destLng) / 2 - 0.01;
      var routePoints = [
        [nurseryLat, nurseryLng],
        [nurseryLat + 0.015, nurseryLng + 0.01],
        [midLat, midLng],
        [destLat - 0.01, destLng - 0.005],
        [destLat, destLng]
      ];
      var polyline = L.polyline(routePoints, {
        color: '#059669',
        weight: 5,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);

      // Animated Delivery Vehicle Pin
      var truckIcon = L.divIcon({
        html: '<div style="background:#059669; width:28px; height:28px; border-radius:14px; border:2px solid #ffffff; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 6px rgba(0,0,0,0.4);"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg></div>',
        className: '',
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });
      var truckMarker = L.marker([midLat, midLng], { icon: truckIcon }).addTo(map);

      map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
    }
  </script>
</body>
</html>
`;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color="#0f172a" />
          </TouchableOpacity>

          <View style={{ flex: 1, paddingHorizontal: 10 }}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {showCoverageRadiusOnly
                ? 'Nursery 50 km Delivery Coverage Area'
                : `Live Farm Route: ${destName}`}
            </Text>
            <Text style={styles.headerSub}>Realtime OpenStreetMap Engine • Zero API Keys</Text>
          </View>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
            <Ionicons name="close" size={22} color="#64748b" />
          </TouchableOpacity>
        </View>

        {/* Live Route Metrics Card */}
        {!showCoverageRadiusOnly && (
          <View style={styles.metricsBar}>
            <View style={styles.metricItem}>
              <Ionicons name="navigate-outline" size={16} color="#059669" />
              <Text style={styles.metricLabel}>Distance</Text>
              <Text style={styles.metricVal}>{distanceKm} km</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.metricItem}>
              <Ionicons name="time-outline" size={16} color="#d97706" />
              <Text style={styles.metricLabel}>Est. ETA</Text>
              <Text style={styles.metricVal}>{etaMinutes} Mins</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.metricItem}>
              <Ionicons name="speedometer-outline" size={16} color="#0284c7" />
              <Text style={styles.metricLabel}>Transit Speed</Text>
              <Text style={styles.metricVal}>{speedKmh} km/h</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.metricItem}>
              <Ionicons name="shield-checkmark" size={16} color="#15803d" />
              <Text style={styles.metricLabel}>Coverage</Text>
              <Text style={[styles.metricVal, { color: '#15803d' }]}>Within 50 km</Text>
            </View>
          </View>
        )}

        {/* Map WebView */}
        <View style={styles.mapWrapper}>
          <WebView
            ref={webViewRef}
            source={{ html: mapHtml }}
            style={styles.map}
            javaScriptEnabled={true}
            domStorageEnabled={true}
          />
        </View>

        {/* Bottom Destination Info Card */}
        <View style={styles.bottomCard}>
          <View style={styles.destHeaderRow}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons
                  name={destination?.deliveryType === 'pickup' ? 'storefront' : 'bus'}
                  size={16}
                  color="#059669"
                  style={{ marginRight: 6 }}
                />
                <Text style={styles.destTitle}>
                  {destination?.deliveryType === 'pickup'
                    ? 'Farmer Gate Self-Pickup (गेटवरून थेट खरेदी)'
                    : 'Nursery Vehicle Farm Delivery (शेतकऱ्यांच्या शेतात डिलिव्हरी)'}
                </Text>
              </View>
              <Text style={styles.farmerDetailText}>
                Farmer: <Text style={{ fontWeight: '800' }}>{farmerName}</Text> • {destName}
              </Text>
            </View>
            <TouchableOpacity style={styles.callBtn} onPress={handleCall} activeOpacity={0.8}>
              <Ionicons name="call" size={16} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.callBtnText}>Call</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.nurseryOriginRow}>
            <Ionicons name="leaf" size={14} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.originText} numberOfLines={1}>
              Dispatched from: {nurseryCoords.name}
            </Text>
          </View>

          <TouchableOpacity style={styles.doneBtn} onPress={onClose} activeOpacity={0.85}>
            <Text style={styles.doneBtnText}>Close Map / नकाशा बंद करा</Text>
          </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 44,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerSub: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '600',
  },
  closeBtn: {
    padding: 6,
  },
  metricsBar: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 9.5,
    color: '#64748b',
    marginTop: 2,
  },
  metricVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 1,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: '#cbd5e1',
  },
  mapWrapper: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  map: {
    flex: 1,
  },
  bottomCard: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  destHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  destTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  farmerDetailText: {
    fontSize: 11,
    color: '#475569',
    marginTop: 2,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  callBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  nurseryOriginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 12,
  },
  originText: {
    flex: 1,
    fontSize: 10.5,
    color: '#065f46',
    fontWeight: '600',
  },
  doneBtn: {
    backgroundColor: '#065f46',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
});

