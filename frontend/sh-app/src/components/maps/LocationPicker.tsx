"use client";

import { useState } from "react";
import { LoaderCircle, LocateFixed } from "lucide-react";

import GoogleMap, { type MapLocation } from "./GoogleMap";

interface LocationPickerProps {
    onLocationSelect?: (location: MapLocation) => void;
    initialLocation?: MapLocation;
}

export default function LocationPicker({
    onLocationSelect,
    initialLocation,
}: LocationPickerProps) {
    const [selectedLocation, setSelectedLocation] = useState<MapLocation | null>(null);
    const [isLocating, setIsLocating] = useState(false);
    const [locationError, setLocationError] = useState("");

    const handleLocationSelect = (location: MapLocation) => {
        setSelectedLocation(location);
        setLocationError("");
        onLocationSelect?.(location);
    };

    const handleCurrentLocation = () => {
        if (!navigator.geolocation) {
            setLocationError("Your browser does not support location services.");
            return;
        }

        setIsLocating(true);
        setLocationError("");

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const location = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };

                handleLocationSelect(location);
                setIsLocating(false);
            },
            (error) => {
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        setLocationError("Location permission denied. Please allow location access in your browser.");
                        break;
                    case error.POSITION_UNAVAILABLE:
                        setLocationError("Your current location is unavailable.");
                        break;
                    case error.TIMEOUT:
                        setLocationError("Location request timed out. Please try again.");
                        break;
                    default:
                        setLocationError("Unable to detect your current location.");
                }

                setIsLocating(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0,
            }
        );
    };

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h3 className="text-base font-semibold text-[#183B2A]">
                        Select Location
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Click on the map or use your current device location.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleCurrentLocation}
                    disabled={isLocating}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#166534] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#14532D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isLocating ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                        <LocateFixed className="h-4 w-4" />
                    )}
                    {isLocating ? "Detecting Location..." : "Use My Current Location"}
                </button>
            </div>

            {locationError && (
                <p className="text-sm text-red-600">
                    {locationError}
                </p>
            )}

            <GoogleMap
                center={selectedLocation || initialLocation || { lat: 27.7172, lng: 85.3240 }}
                zoom={selectedLocation || initialLocation ? 15 : 7}
                selectedLocation={selectedLocation}
                onLocationSelect={handleLocationSelect}
            />

            {selectedLocation && (
                <div className="rounded-lg border border-[#E5F2E1] bg-[#FFFCF6] p-4">
                    <p className="text-sm font-semibold text-[#183B2A]">
                        Selected Coordinates
                    </p>

                    <div className="mt-2 grid grid-cols-2 gap-3">
                        <div>
                            <p className="text-xs text-gray-500">Latitude</p>
                            <p className="text-sm font-medium text-[#166534]">
                                {selectedLocation.lat.toFixed(6)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">Longitude</p>
                            <p className="text-sm font-medium text-[#166534]">
                                {selectedLocation.lng.toFixed(6)}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
