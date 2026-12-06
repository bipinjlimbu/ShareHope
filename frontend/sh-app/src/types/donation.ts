import type { User } from "@/types/user";
import { Campaign } from "@/types/campaign";

export type DonationType = "FUND" | "ITEM";

export type DonationStatus =
    | "SUBMITTED"
    | "RECEIVED"
    | "VERIFIED"
    | "APPROVED"
    | "REJECTED"
    | "CANCELLED";

export type DonationItemCondition = "NEW" | "USED";

export interface Donation {
    id: number;
    reference_number: string;
    campaign: Campaign;
    donor: User | null;
    donation_type: DonationType;
    is_anonymous: boolean;
    status: DonationStatus;
    donor_name: string;
    donor_email: string;
    donor_phone: string;
    notes: string;
    items: DonationItem[];
    created_at: string;
}

export interface DonationItem {
    id: number;
    donation: number;
    item_name: string;
    quantity: number;
    unit: string;
    condition: DonationItemCondition;
    description: string;
}

export interface ItemDonationCreatePayload {
    campaign: number;
    donation_type: "ITEM";
    is_anonymous: boolean;
    notes: string;
    item_name: string;
    quantity: number;
    unit: string;
    condition: DonationItemCondition;
    description: string;
}

export interface DonationCreateResponse {
    message: string;
}

export interface DonationCreateErrors {
    errors?: {
        [key: string]: string | string[] | undefined;
    };
    message?: string;
    [key: string]: unknown;
}

export type DonationListResponse = Donation[];