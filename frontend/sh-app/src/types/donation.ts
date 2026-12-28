import type { User } from "@/types/user";
import { Campaign } from "@/types/campaign";

export type DonationType = "FUND" | "ITEM";

export type DonationStatus =
    | "SUBMITTED"
    | "RECEIVED"
    | "APPROVED"
    | "REJECTED"
    | "CANCELLED";

export type DonationItemCondition = "NEW" | "USED";

export type DonationPaymentStatus = "SUCCESS" | "PENDING" | "FAILED" | "ACCEPTED" | "REFUNDED";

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
    pickup_address: string;
    pickup_latitude: number;
    pickup_longitude: number;
    is_assigned: boolean;
}

export type DonationItemList = DonationItem[];

export interface ItemDonationCreatePayload {
    campaign: number;
    donation_type: "ITEM";
    is_anonymous: boolean;
    item_name: string;
    quantity: number;
    unit: string;
    condition: DonationItemCondition;
    description: string;
    pickup_address: string;
    pickup_latitude: number;
    pickup_longitude: number;
}

export interface FundDonationCreatePayload {
    campaign: number;
    donation_type: "FUND";
    is_anonymous: boolean;
    amount: number;
    currency: string;
}

export type DonationCreatePayload =
    | ItemDonationCreatePayload
    | FundDonationCreatePayload;

export interface DonationPayment {
    amount: string;
    total_amount: string;
    transaction_uuid: string;
    product_code: string;
    signature: string;
    esewa_url: string;
    success_url: string;
    failure_url: string;
    tax_amount: string;
    product_service_charge: string;
    product_delivery_charge: string;
    signed_field_names: string;
    payment_id: number;
    donation_id: number;
    reference_number: string;
}

export interface DonationPaymentRecord {
    amount: string;
    currency: string;
    transaction_id: string | null;
    transaction_uuid: string;
    status: DonationPaymentStatus;
    paid_at: string | null;
    created_at: string;
}

export type DonationPaymentRecordList = DonationPaymentRecord[];

export interface DonationCreateResponse {
    message: string;
    payment?: DonationPayment;
}

export interface DonationDeleteResponse {
    message: string;
}

export interface DonationPaymentSuccessResponse {
    message: string;
    payment_status: DonationPaymentStatus;
    reference_number: string;
}

export interface DonationPaymentFailureResponse {
    message: string;
    payment_status: DonationPaymentStatus;
    reference_number: string;
}

export interface DonationCreateErrors {
    errors?: {
        [key: string]: string | string[] | undefined;
    };
    message?: string;
    [key: string]: unknown;
}

export interface DonationVerificationResponse {
    message: string;
}

export interface MarkItemDonationReceivedPayload {
    is_received: boolean;
}

export interface MarkItemDonationReceivedResponse {
    message: string;
}

export interface AcceptFundDonationPayload {
    transaction_uuid: string;
    transaction_id: string;
    notes?: string;
    evidence_image: File;
}

export interface AcceptItemDonationPayload {
    notes?: string;
    evidence_image: File;
}

export interface RejectFundDonationPayload {
    transaction_uuid: string;
    notes?: string;
}

export interface RejectItemDonationPayload {
    notes?: string;
    evidence_image?: File;
}

export interface DamagedItemDonationPayload {
    notes?: string;
    evidence_image: File;
}

export interface AssignStaffPayload {
    user_id: number;
}

export interface AssignStaffResponse {
    message: string;
}

export interface NGOStaffAssignment {
    id: number;
    ngo_staff: User;
    donation: Donation;
    is_received: boolean;
    assigned_at: string;
}

export type NGOStaffAssignmentList = NGOStaffAssignment[];

export type DonationListResponse = Donation[];