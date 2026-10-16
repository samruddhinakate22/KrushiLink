import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    Linking,
} from "react-native";

import MapView, { UrlTile, Marker } from "react-native-maps";
import * as Location from "expo-location";

export default function MapScreen() {
    const [userLocation, setUserLocation] = useState(null);

    const shop = {
        id: "1",
        name: "KrushiLink Demo Shop",
        latitude: 16.705,
        longitude: 74.2433,
    };

    useEffect(() => {
        getUserLocation();
    }, []);

    async function getUserLocation() {
        try {
            const { status } =
                await Location.requestForegroundPermissionsAsync();

            if (status !== "granted") {
                Alert.alert(
                    "Permission denied",
                    "Map will open without your current location."
                );
                return;
            }

            const location = await Location.getCurrentPositionAsync({});

            setUserLocation({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
            });
        } catch (error) {
            Alert.alert("Location error", "Could not get your location.");
        }
    }

    async function navigateToShop() {
        const url =
            `https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`;

        try {
            await Linking.openURL(url);
        } catch (error) {
            Alert.alert("Error", "Unable to open directions.");
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>KrushiLink Nearby Shops</Text>

            <MapView
                style={styles.map}
                initialRegion={{
                    latitude: userLocation?.latitude ?? shop.latitude,
                    longitude: userLocation?.longitude ?? shop.longitude,
                    latitudeDelta: 0.08,
                    longitudeDelta: 0.08,
                }}
                mapType="none"
                showsUserLocation={Boolean(userLocation)}
            >
                <UrlTile
                    urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    maximumZ={19}
                    tileSize={256}
                />

                <Marker
                    coordinate={{
                        latitude: shop.latitude,
                        longitude: shop.longitude,
                    }}
                    title={shop.name}
                    description="Kolhapur, Maharashtra"
                />

                {userLocation && (
                    <Marker
                        coordinate={userLocation}
                        title="Your Location"
                        pinColor="blue"
                    />
                )}
            </MapView>

            <View style={styles.card}>
                <Text style={styles.shopName}>{shop.name}</Text>
                <Text>Kolhapur, Maharashtra</Text>

                <TouchableOpacity
                    style={styles.button}
                    onPress={navigateToShop}
                >
                    <Text style={styles.buttonText}>Navigate to Shop</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.refreshButton}
                    onPress={getUserLocation}
                >
                    <Text style={styles.refreshText}>Refresh My Location</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.attribution}>
                © OpenStreetMap contributors
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },
    heading: {
        fontSize: 21,
        fontWeight: "bold",
        color: "#245B32",
        padding: 16,
    },
    map: {
        flex: 1,
    },
    card: {
        padding: 16,
        gap: 8,
        backgroundColor: "#FFFFFF",
    },
    shopName: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#245B32",
    },
    button: {
        backgroundColor: "#287A3D",
        padding: 14,
        borderRadius: 10,
        alignItems: "center",
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold",
    },
    refreshButton: {
        padding: 10,
        alignItems: "center",
    },
    refreshText: {
        color: "#287A3D",
        fontWeight: "600",
    },
    attribution: {
        fontSize: 10,
        textAlign: "right",
        padding: 5,
    },
});