import { authFetch } from "@/lib/api";
import type {
    Donation,
    DonationListResponse,
    DonationCreatePayload,
    DonationCreateResponse,
    DonationCreateErrors,
    DonationPaymentRecord,
} from "@/types/donation";

export async function getDonations(): Promise<DonationListResponse> {
    return (await authFetch("/donation/", {
        method: "GET",
    })) as DonationListResponse;
}

export async function getDonationById(id: number): Promise<Donation> {
    return (await authFetch(`/donation/${id}/`, {
        method: "GET",
    })) as Donation;
}

export async function getDonationPayments(donationId: number): Promise<DonationPaymentRecord[]> {
    return (await authFetch(`/donation/payment/${donationId}/`, {
        method: "GET",
    })) as DonationPaymentRecord[];
}

export async function donate(
    payload: DonationCreatePayload
): Promise<DonationCreateResponse> {
    try {
        return (await authFetch("/donation/", {
            method: "POST",
            body: JSON.stringify(payload),
        })) as DonationCreateResponse;
    } catch (error: unknown) {
        throw error as DonationCreateErrors;
    }
}