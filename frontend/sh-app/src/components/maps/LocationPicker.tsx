"use client";

import { useState } from "react";

import GoogleMap, { type MapLocation } from "./GoogleMap";

interface LocationPickerProps {
    onLocationSelect?: (location: MapLocation) => void;
    initialLocation?: MapLocation;
}

export default function LocationPicker({
    onLocationSelect,
    initialLocation,
}: LocationPickerProps) {
    const [selectedLocation, setSelectedLocation] = useState<MapLocation | null>(
        initialLocation || null
    );

    const handleLocationSelect = (location: MapLocation) => {
        setSelectedLocation(location);
        onLocationSelect?.(location);
    };

    return (
        <div className="flex flex-col gap-3">
            <div>
                <h3 className="text-base font-semibold text-[#183B2A]">
                    Select Location
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                    Click anywhere on the map to select your location.
                </p>
            </div>

            <GoogleMap
                center={selectedLocation || initialLocation || { lat: 27.7172, lng: 85.3240 }}
                zoom={selectedLocation || initialLocation ? 15 : 7}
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
