"use client";

import { useEffect, useState } from "react";

import type { Donation } from "@/types/donation";

import { getDonations } from "@/services/donationService";
import { getNGOByUser } from "@/services/ngoService";
import { getProfile } from "@/services/profileService";

import { useToast } from "@/components/toast/ToastProvider";
import DonationHistory from "@/components/dashboard/DonationHistory";

export default function DonationHistoryPage() {
    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);

    const { showToast } = useToast();

    useEffect(() => {
        let isMounted = true;

        const fetchDonations = async () => {
            try {
                setLoading(true);

                const profile = await getProfile();
                if (!profile.user) {
                    throw new Error("Unable to retrieve user profile.");
                }

                const ngo = await getNGOByUser();
                if (typeof ngo.id !== "number") {
                    throw new Error("Unable to identify your NGO.");
                }

                const response = await getDonations();

                const completedDonations = response.filter(
                    (donation) =>
                        getCampaignNGOId(donation) === ngo.id &&
                        donation.status === "APPROVED"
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
        />
    );
}

function getCampaignNGOId(donation: Donation): number | null {
    const campaign = donation.campaign as unknown as {
        ngo?: number | { id?: number };
    };

    if (typeof campaign.ngo === "number") {
        return campaign.ngo;
    }

    if (
        typeof campaign.ngo === "object" &&
        campaign.ngo !== null &&
        typeof campaign.ngo.id === "number"
    ) {
        return campaign.ngo.id;
    }

    return null;
}