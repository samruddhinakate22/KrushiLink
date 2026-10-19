import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { WebView } from 'react-native-webview';

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
  address?: string;
  village?: string;
  district?: string;
  state?: string;
  pincode?: string;
}

interface OpenStreetMapPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelectLocation: (location: LocationCoordinates) => void;
  initialCoords?: { latitude: number; longitude: number };
  title?: string;
}

export const OpenStreetMapPicker: React.FC<OpenStreetMapPickerProps> = ({
  visible,
  onClose,
  onSelectLocation,
  initialCoords = { latitude: 19.9975, longitude: 73.7898 }, // Default around Maharashtra / Central India
  title = 'Pick Location on OpenStreetMap / नकाशावर स्थान निवडा'
}) => {
  const [coords, setCoords] = useState<{ latitude: number; longitude: number }>(initialCoords);
  const [mapTheme, setMapTheme] = useState<'osm' | 'voyager' | 'satellite'>('osm');
  const [locationName, setLocationName] = useState<string>('Selected Location / निवडलेले स्थान');
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [isGeocoding, setIsGeocoding] = useState<boolean>(false);
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    if (visible && initialCoords) {
      setCoords(initialCoords);
      reverseGeocodeOSM(initialCoords.latitude, initialCoords.longitude);
      webViewRef.current?.injectJavaScript(
        `if (window.moveToCoords) { window.moveToCoords(${initialCoords.latitude}, ${initialCoords.longitude}, 15); } true;`
      );
    }
  }, [visible]);

  // OpenStreetMap Nominatim reverse geocoding (strictly zero API keys needed)
  const reverseGeocodeOSM = async (lat: number, lon: number) => {
    setIsGeocoding(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'KisanNurseryApp/1.0',
            'Accept-Language': 'en,mr,hi'
          }
        }
      );
      const data = await response.json();
      if (data && data.display_name) {
        setLocationName(data.display_name);
      } else {
        setLocationName(`${lat.toFixed(5)}° N, ${lon.toFixed(5)}° E`);
      }
    } catch {
      setLocationName(`${lat.toFixed(5)}° N, ${lon.toFixed(5)}° E`);
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'location_changed') {
        const newLat = parseFloat(data.lat);
        const newLon = parseFloat(data.lon);
        if (!isNaN(newLat) && !isNaN(newLon)) {
          setCoords({ latitude: newLat, longitude: newLon });
          reverseGeocodeOSM(newLat, newLon);
        }
      }
    } catch {
      // Ignore parse errors
    }
  };

  const handleZoomIn = () => {
    webViewRef.current?.injectJavaScript('if (window.zoomInMap) { window.zoomInMap(); } true;');
  };

  const handleZoomOut = () => {
    webViewRef.current?.injectJavaScript('if (window.zoomOutMap) { window.zoomOutMap(); } true;');
  };

  const handleSwitchLayer = (layer: 'osm' | 'voyager' | 'satellite') => {
    setMapTheme(layer);
    webViewRef.current?.injectJavaScript(`if (window.switchLayer) { window.switchLayer('${layer}'); } true;`);
  };

  const handleGetCurrentLocation = async () => {
    setIsLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied / परवानगी नाकारली',
          'Please allow location access to fetch your current GPS coordinates.'
        );
        setIsLocating(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newCoords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude
      };
      setCoords(newCoords);

      webViewRef.current?.injectJavaScript(
        `if (window.moveToCoords) { window.moveToCoords(${newCoords.latitude}, ${newCoords.longitude}, 16); } true;`
      );

      await reverseGeocodeOSM(newCoords.latitude, newCoords.longitude);
    } catch (err: any) {
      Alert.alert('GPS Error', err.message || 'Could not fetch current GPS location.');
    } finally {
      setIsLocating(false);
    }
  };

  const handleConfirm = () => {
    onSelectLocation({
      latitude: coords.latitude,
      longitude: coords.longitude,
      address: locationName
    });
    onClose();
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
      background-color: #e2e8f0;
      overflow: hidden;
    }
    .leaflet-control-attribution { display: none !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var currentLat = ${coords.latitude};
    var currentLon = ${coords.longitude};

    var map = L.map('map', {
      zoomControl: false,
      attributionControl: false
    }).setView([currentLat, currentLon], 15);

    var osmStandard = L.tileLayer('https://tile.openstreetmap.de/{z}/{x}/{y}.png', {
      maxZoom: 19,
      subdomains: 'abc'
    });

    var osmVoyager = L.tileLayer('https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png', {
      maxZoom: 19,
      subdomains: 'abcd'
    });

    var esriSatellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19
    });

    var activeLayer = osmStandard;
    activeLayer.addTo(map);

    var pinSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="42" height="42" style="filter: drop-shadow(0 3px 5px rgba(0,0,0,0.4));"><path fill="#dc2626" stroke="#ffffff" stroke-width="1.5" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="3.2" fill="#ffffff"/></svg>';

    var customIcon = L.divIcon({
      html: pinSvg,
      className: '',
      iconSize: [42, 42],
      iconAnchor: [21, 42]
    });

    var marker = L.marker([currentLat, currentLon], {
      icon: customIcon,
      draggable: true
    }).addTo(map);

    function notifyRN(lat, lon) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'location_changed',
          lat: lat,
          lon: lon
        }));
      }
    }

    map.on('click', function(e) {
      marker.setLatLng(e.latlng);
      notifyRN(e.latlng.lat, e.latlng.lng);
    });

    marker.on('dragend', function(e) {
      var pos = marker.getLatLng();
      notifyRN(pos.lat, pos.lng);
    });

    window.moveToCoords = function(lat, lon, zoom) {
      map.flyTo([lat, lon], zoom || 16, { duration: 0.8 });
      marker.setLatLng([lat, lon]);
    };

    window.switchLayer = function(layerType) {
      map.removeLayer(activeLayer);
      if (layerType === 'voyager') {
        activeLayer = osmVoyager;
      } else if (layerType === 'satellite') {
        activeLayer = esriSatellite;
      } else {
        activeLayer = osmStandard;
      }
      activeLayer.addTo(map);
    };

    window.zoomInMap = function() {
      map.zoomIn();
    };

    window.zoomOutMap = function() {
      map.zoomOut();
    };
  </script>
</body>
</html>
`;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="arrow-back" size={24} color="#0f172a" />
          </TouchableOpacity>
          <View style={{ flex: 1, paddingHorizontal: 10 }}>
            <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
            <Text style={styles.headerSubtitle}>OpenStreetMap Realtime • Zero Google API Key Required</Text>
          </View>
          <TouchableOpacity
            style={styles.gpsBtn}
            onPress={handleGetCurrentLocation}
            disabled={isLocating}
          >
            {isLocating ? (
              <ActivityIndicator size="small" color="#059669" />
            ) : (
              <Ionicons name="locate" size={22} color="#059669" />
            )}
          </TouchableOpacity>
        </View>

        {/* Realtime OpenStreetMap WebView with Zero Google API Key */}
        <View style={styles.mapWrapper}>
          <WebView
            ref={webViewRef}
            source={{ html: mapHtml }}
            style={styles.map}
            onMessage={handleMessage}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            renderLoading={() => (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#059669" />
                <Text style={styles.loadingText}>Loading OpenStreetMap...</Text>
              </View>
            )}
            originWhitelist={['*']}
            mixedContentMode="always"
          />

          {/* Floating Instructions Banner */}
          <View style={styles.instructionBanner}>
            <Ionicons name="finger-print-outline" size={16} color="#065f46" style={{ marginRight: 6 }} />
            <Text style={styles.instructionText}>
              Tap or drag red pin to exact farm/shop spot
            </Text>
          </View>

          {/* Map Layer Switcher: OSM Standard, Voyager Streets, Satellite */}
          <View style={styles.themeToggleContainer}>
            <TouchableOpacity
              style={[styles.themeChip, mapTheme === 'osm' && styles.themeChipActive]}
              onPress={() => handleSwitchLayer('osm')}
            >
              <Text style={[styles.themeChipText, mapTheme === 'osm' && styles.themeChipTextActive]}>
                🗺️ OSM
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.themeChip, mapTheme === 'voyager' && styles.themeChipActive]}
              onPress={() => handleSwitchLayer('voyager')}
            >
              <Text style={[styles.themeChipText, mapTheme === 'voyager' && styles.themeChipTextActive]}>
                🛣️ Streets
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.themeChip, mapTheme === 'satellite' && styles.themeChipActive]}
              onPress={() => handleSwitchLayer('satellite')}
            >
              <Text style={[styles.themeChipText, mapTheme === 'satellite' && styles.themeChipTextActive]}>
                🛰️ Satellite
              </Text>
            </TouchableOpacity>
          </View>

          {/* Floating Zoom Controls (+ / -) */}
          <View style={styles.zoomControls}>
            <TouchableOpacity style={styles.zoomBtn} onPress={handleZoomIn} activeOpacity={0.7}>
              <Ionicons name="add" size={20} color="#0f172a" />
            </TouchableOpacity>
            <View style={styles.zoomDivider} />
            <TouchableOpacity style={styles.zoomBtn} onPress={handleZoomOut} activeOpacity={0.7}>
              <Ionicons name="remove" size={20} color="#0f172a" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer Info & Confirmation */}
        <View style={styles.footer}>
          <View style={styles.coordsRow}>
            <View style={styles.coordBadge}>
              <Text style={styles.coordLabel}>LATITUDE</Text>
              <Text style={styles.coordVal}>{coords.latitude.toFixed(5)}° N</Text>
            </View>
            <View style={styles.coordBadge}>
              <Text style={styles.coordLabel}>LONGITUDE</Text>
              <Text style={styles.coordVal}>{coords.longitude.toFixed(5)}° E</Text>
            </View>
          </View>

          <View style={styles.addressBox}>
            <Ionicons name="location-outline" size={18} color="#059669" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.addressTitle}>Detected Location / ओळखलेले ठिकाण:</Text>
              {isGeocoding ? (
                <ActivityIndicator size="small" color="#059669" style={{ alignSelf: 'flex-start', marginTop: 4 }} />
              ) : (
                <Text style={styles.addressText} numberOfLines={2}>{locationName}</Text>
              )}
            </View>
          </View>

          <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
            <Ionicons name="checkmark-circle-outline" size={20} color="#ffffff" style={{ marginRight: 8 }} />
            <Text style={styles.confirmBtnText}>Confirm Location / स्थान निश्चित करा</Text>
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
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 14,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  closeBtn: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
    marginTop: 2,
  },
  gpsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ecfdf5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  mapWrapper: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#f1f5f9',
  },
  map: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f1f5f9',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 13,
    color: '#059669',
    fontWeight: '700',
    marginTop: 10,
  },
  instructionBanner: {
    position: 'absolute',
    top: 14,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  instructionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065f46',
  },
  themeToggleContainer: {
    position: 'absolute',
    top: 58,
    right: 14,
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  themeChip: {
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 16,
  },
  themeChipActive: {
    backgroundColor: '#059669',
  },
  themeChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
  },
  themeChipTextActive: {
    color: '#ffffff',
  },
  zoomControls: {
    position: 'absolute',
    right: 14,
    bottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  zoomBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomDivider: {
    height: 1,
    backgroundColor: '#f1f5f9',
  },
  footer: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 6,
  },
  coordsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  coordBadge: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  coordLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
  },
  coordVal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 1,
  },
  addressBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f0fdf4',
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  addressTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#065f46',
  },
  addressText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#1e293b',
    marginTop: 2,
    lineHeight: 18,
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
});
