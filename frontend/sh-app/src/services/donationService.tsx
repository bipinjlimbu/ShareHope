import { authFetch } from "@/lib/api";

import type {
    Donation,
    DonationListResponse,
    DonationCreatePayload,
    DonationCreateResponse,
    DonationCreateErrors,
    DonationDeleteResponse,
    DonationPaymentRecord,
    DonationPaymentRecordList,
    DonationItem,
    DonationItemList,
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

export async function deleteDonation(id: number): Promise<DonationDeleteResponse> {
    return (await authFetch(`/donation/${id}/`, {
        method: "DELETE",
    })) as DonationDeleteResponse;
}

export async function getDonationPayments(donationId: number): Promise<DonationPaymentRecordList> {
    return (await authFetch(`/donation/payment/${donationId}/`, {
        method: "GET",
    })) as DonationPaymentRecordList;
}

export async function getDonationPaymentById(paymentId: number): Promise<DonationPaymentRecord> {
    return (await authFetch(`/donation/payment-detail/${paymentId}/`, {
        method: "GET",
    })) as DonationPaymentRecord;
}

export async function getDonationItems(donationId: number): Promise<DonationItemList> {
    return (await authFetch(`/donation/item/${donationId}/`, {
        method: "GET",
    })) as DonationItemList;
}

export async function getDonationItemById(itemId: number): Promise<DonationItem> {
    return (await authFetch(`/donation/item-detail/${itemId}/`, {
        method: "GET",
    })) as DonationItem;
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