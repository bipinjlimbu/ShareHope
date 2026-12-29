"use client";

import {
    APIProvider,
    Map as GoogleMapView,
    Marker,
} from "@vis.gl/react-google-maps";

export interface MapLocation {
    lat: number;
    lng: number;
}

interface GoogleMapProps {
    center?: MapLocation;
    zoom?: number;
    selectedLocation?: MapLocation | null;
    onLocationSelect?: (location: MapLocation) => void;
}

export default function GoogleMap({
    center = { lat: 27.7172, lng: 85.3240 },
    zoom = 7,
    selectedLocation = null,
    onLocationSelect,
}: GoogleMapProps) {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
        return (
            <div className="flex min-h-[400px] items-center justify-center rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
                Google Maps API key is missing. Please configure NEXT_PUBLIC_GOOGLE_MAPS_API_KEY.
            </div>
        );
    }

    return (
        <APIProvider apiKey={apiKey}>
            <div className="h-[400px] w-full overflow-hidden rounded-xl">
                <GoogleMapView
                    center={center}
                    zoom={zoom}
                    gestureHandling="greedy"
                    disableDefaultUI={false}
                    mapTypeControl={true}
                    streetViewControl={false}
                    fullscreenControl={true}
                    onClick={(event) => {
                        const location = event.detail.latLng;

                        if (location && onLocationSelect) {
                            onLocationSelect({
                                lat: location.lat,
                                lng: location.lng,
                            });
                        }
                    }}
                    style={{ width: "100%", height: "100%" }}
                >
                    {selectedLocation && (
                        <Marker position={selectedLocation} />
                    )}
                </GoogleMapView>
            </div>
        </APIProvider>
    );
}
