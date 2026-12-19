"use client";

import { useEffect, useState } from "react";

import type { Donation } from "@/types/donation";

import { getDonations } from "@/services/donationService";

import DonationHistory from "@/components/dashboard/DonationHistory";

export default function DonationHistoryPage() {
    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchDonations = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getDonations();

                const completedDonations = response.filter(
                    (donation) => donation.status === "APPROVED"
                );

                if (isMounted) {
                    setDonations(completedDonations);
                }
            } catch {
                if (isMounted) {
                    setError("Failed to load donation history. Please try again.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchDonations();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <DonationHistory
            donations={donations}
            loading={loading}
            error={error}
        />
    );
}