"use client";

import { useEffect, useState } from "react";

import type { Donation } from "@/types/donation";

import { getDonations } from "@/services/donationService";

import DonationHistory from "@/components/dashboard/DonationHistory";

import { useToast } from "@/components/toast/ToastProvider";

export default function DonationHistoryPage() {
    const { showToast } = useToast();

    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const fetchDonations = async () => {
            try {
                setLoading(true);

                const response = await getDonations();

                const completedDonations = response.filter(
                    (donation) => donation.status === "APPROVED"
                );

                if (isMounted) {
                    setDonations(completedDonations);
                }
            } catch {
                if (isMounted) {
                    showToast(
                        "Failed to load donation history. Please try again.",
                        "error"
                    );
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
    }, [showToast]);

    return (
        <DonationHistory
            donations={donations}
            loading={loading}
            error=""
        />
    );
}