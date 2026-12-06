import { authFetch } from "@/lib/api";
import type {
    Donation,
    DonationListResponse,
    DonationCreatePayload,
    DonationCreateResponse,
    DonationCreateErrors,
    DonationPaymentSuccessResponse,
    DonationPaymentFailureResponse,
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

export async function verifyDonationPaymentSuccess(
    data: string
): Promise<DonationPaymentSuccessResponse> {
    return (await authFetch(`/donation/payment/success/?data=${encodeURIComponent(data)}`, {
        method: "GET",
    })) as DonationPaymentSuccessResponse;
}

export async function verifyDonationPaymentFailure(
    transaction_uuid: string
): Promise<DonationPaymentFailureResponse> {
    return (await authFetch(`/donation/payment/failure/?transaction_uuid=${encodeURIComponent(transaction_uuid)}`, {
        method: "GET",
    })) as DonationPaymentFailureResponse;
}