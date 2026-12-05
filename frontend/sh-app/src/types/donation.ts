export type DonationType = "FUND" | "ITEM";

export type DonationStatus =
    | "SUBMITTED"
    | "RECEIVED"
    | "VERIFIED"
    | "APPROVED"
    | "REJECTED"
    | "CANCELLED";

export interface Donation {
    id: number;
    reference_number: string;
    campaign: number;
    donor: number | null;
    donation_type: DonationType;
    is_anonymous: boolean;
    status: DonationStatus;
    donor_name: string;
    donor_email: string;
    donor_phone: string;
    notes: string;
    created_at: string;
}

export type DonationListResponse = Donation[];
