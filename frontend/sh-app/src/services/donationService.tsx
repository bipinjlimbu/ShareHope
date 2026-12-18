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
    DonationVerificationResponse,
    MarkItemDonationReceivedPayload,
    MarkItemDonationReceivedResponse,
    AcceptFundDonationPayload,
    AcceptItemDonationPayload,
    RejectFundDonationPayload,
    RejectItemDonationPayload,
    DamagedItemDonationPayload,
    AssignStaffPayload,
    AssignStaffResponse,
    NGOStaffAssignmentList,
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

export async function markItemDonationReceived(
    donationId: number,
    payload: MarkItemDonationReceivedPayload
): Promise<MarkItemDonationReceivedResponse> {
    return (await authFetch(`/donation/verify/${donationId}/`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    })) as MarkItemDonationReceivedResponse;
}

export async function acceptFundDonation(
    donationId: number,
    payload: AcceptFundDonationPayload
): Promise<DonationVerificationResponse> {
    const formData = new FormData();

    formData.append("donation_type", "FUND");
    formData.append("purpose", "ACCEPT");
    formData.append("transaction_uuid", payload.transaction_uuid);
    formData.append("transaction_id", payload.transaction_id);
    formData.append("evidence_image", payload.evidence_image);

    if (payload.notes) {
        formData.append("notes", payload.notes);
    }

    return (await authFetch(`/donation/verify/${donationId}/`, {
        method: "POST",
        body: formData,
    })) as DonationVerificationResponse;
}

export async function acceptItemDonation(
    donationId: number,
    payload: AcceptItemDonationPayload
): Promise<DonationVerificationResponse> {
    const formData = new FormData();

    formData.append("donation_type", "ITEM");
    formData.append("purpose", "ACCEPT");
    formData.append("evidence_image", payload.evidence_image);

    if (payload.notes) {
        formData.append("notes", payload.notes);
    }

    return (await authFetch(`/donation/verify/${donationId}/`, {
        method: "POST",
        body: formData,
    })) as DonationVerificationResponse;
}

export async function rejectFundDonation(
    donationId: number,
    payload: RejectFundDonationPayload
): Promise<DonationVerificationResponse> {
    const formData = new FormData();

    formData.append("donation_type", "FUND");
    formData.append("purpose", "REJECT");
    formData.append("transaction_uuid", payload.transaction_uuid);

    if (payload.notes) {
        formData.append("notes", payload.notes);
    }

    return (await authFetch(`/donation/verify/${donationId}/`, {
        method: "POST",
        body: formData,
    })) as DonationVerificationResponse;
}

export async function rejectItemDonation(
    donationId: number,
    payload: RejectItemDonationPayload
): Promise<DonationVerificationResponse> {
    const formData = new FormData();

    formData.append("donation_type", "ITEM");
    formData.append("purpose", "REJECT");

    if (payload.notes) {
        formData.append("notes", payload.notes);
    }

    if (payload.evidence_image) {
        formData.append("evidence_image", payload.evidence_image);
    }

    return (await authFetch(`/donation/verify/${donationId}/`, {
        method: "POST",
        body: formData,
    })) as DonationVerificationResponse;
}

export async function markItemDonationDamaged(
    donationId: number,
    payload: DamagedItemDonationPayload
): Promise<DonationVerificationResponse> {
    const formData = new FormData();

    formData.append("donation_type", "ITEM");
    formData.append("purpose", "DAMAGED");
    formData.append("evidence_image", payload.evidence_image);

    if (payload.notes) {
        formData.append("notes", payload.notes);
    }

    return (await authFetch(`/donation/verify/${donationId}/`, {
        method: "POST",
        body: formData,
    })) as DonationVerificationResponse;
}

export async function assignStaff(
    donationId: number,
    payload: AssignStaffPayload
): Promise<AssignStaffResponse> {
    return (await authFetch(`/donation/assign-staff/${donationId}/`, {
        method: "POST",
        body: JSON.stringify(payload),
    })) as AssignStaffResponse;
}

export async function getAssignedTasks(): Promise<NGOStaffAssignmentList> {
    return (await authFetch("/donation/assigned-tasks/", {
        method: "GET",
    })) as NGOStaffAssignmentList;
}