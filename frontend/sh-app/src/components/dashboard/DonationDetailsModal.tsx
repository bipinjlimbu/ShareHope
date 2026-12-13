"use client";

import type {
    Donation,
    DonationItemList,
    DonationPaymentRecordList,
} from "@/types/donation";
import {
    CalendarDays,
    CreditCard,
    Mail,
    Package,
    Phone,
    UserRound,
    Wallet,
    X,
} from "lucide-react";
import DonationDetailsModalSkeleton from "@/components/skeleton/dashboard/DonationDetailsModalSkeleton";

interface DonationDetailsModalProps {
    donation: Donation;
    payments: DonationPaymentRecordList;
    items: DonationItemList;
    onClose: () => void;
    loading?: boolean;
}

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        SUBMITTED: "bg-amber-50 text-amber-700 border-amber-200",
        RECEIVED: "bg-blue-50 text-blue-700 border-blue-200",
        APPROVED: "bg-green-50 text-green-700 border-green-200",
        REJECTED: "bg-red-50 text-red-700 border-red-200",
        CANCELLED: "bg-gray-50 text-gray-600 border-gray-200",
        SUCCESS: "bg-green-50 text-green-700 border-green-200",
        PENDING: "bg-amber-50 text-amber-700 border-amber-200",
        FAILED: "bg-red-50 text-red-700 border-red-200",
        ACCEPTED: "bg-green-50 text-green-700 border-green-200",
        REFUNDED: "bg-gray-50 text-gray-600 border-gray-200",
    };

    const label: Record<string, string> = {
        SUCCESS: "Payment Successful",
        FAILED: "Payment Failed",
        PENDING: "Payment Pending",
    };

    return (
        <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles[status] || "border-gray-200 bg-gray-50 text-gray-600"}`}>
            {label[status] || status.charAt(0) + status.slice(1).toLowerCase()}
        </span>
    );
}

function DetailField({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="min-w-0">
            <p className="text-xs font-medium text-[#829184]">{label}</p>
            <p className="mt-1 break-words text-sm font-semibold text-[#183B2A]">
                {value || "Not provided"}
            </p>
        </div>
    );
}

export default function DonationDetailsModal({
    donation,
    payments,
    items,
    onClose,
    loading = false,
}: DonationDetailsModalProps) {
    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-5"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="donation-details-title"
                className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-[#E5EDE3] bg-[#FFFCF6] shadow-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-[#E5EDE3] bg-white px-5 py-4 sm:px-6">
                    <div className="min-w-0">
                        <h2
                            id="donation-details-title"
                            className="text-xl font-bold text-[#183B2A] sm:text-2xl"
                        >
                            Donation Details
                        </h2>
                        <p className="mt-1 break-all text-xs text-[#829184]">
                            {donation.reference_number}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close donation details"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E5EDE3] bg-white text-[#647568] transition hover:bg-[#F1F7ED] hover:text-[#166534]"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="max-h-[calc(90vh-73px)] overflow-y-auto p-4 sm:p-6">
                    {loading ? (
                        <DonationDetailsModalSkeleton />
                    ) : (
                        <div className="space-y-5">
                            <section className="rounded-xl border border-[#E5EDE3] bg-white p-4 sm:p-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-medium text-[#829184]">
                                            Campaign
                                        </p>
                                        <h3 className="mt-1 text-lg font-bold text-[#183B2A]">
                                            {donation.campaign.title}
                                        </h3>
                                    </div>
                                    <StatusBadge status={donation.status} />
                                </div>

                                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#E8EDE4] pt-4 sm:grid-cols-2">
                                    <DetailField
                                        label="Donation Reference"
                                        value={donation.reference_number}
                                    />
                                    <DetailField
                                        label="Donation Type"
                                        value={donation.donation_type === "FUND" ? "Fund Donation" : "Item Donation"}
                                    />
                                    <DetailField
                                        label="Submitted Date"
                                        value={new Date(donation.created_at).toLocaleString("en-NP", {
                                            dateStyle: "medium",
                                            timeStyle: "short",
                                        })}
                                    />
                                    <DetailField
                                        label="Donor Visibility"
                                        value={donation.is_anonymous ? "Anonymous Donation" : "Identified Donor"}
                                    />
                                </div>
                            </section>

                            <section className="rounded-xl border border-[#E5EDE3] bg-white p-4 sm:p-5">
                                <div className="mb-4 flex items-center gap-2">
                                    <UserRound size={18} className="text-[#166534]" />
                                    <h3 className="font-bold text-[#183B2A]">
                                        Donor Information
                                    </h3>
                                </div>

                                {donation.is_anonymous ? (
                                    <div className="rounded-lg bg-[#F4F8F0] p-3 text-sm text-[#647568]">
                                        This donation was submitted anonymously. Donor identity is hidden.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <DetailField
                                            label="Donor Name"
                                            value={donation.donor_name || donation.donor?.first_name
                                                ? `${donation.donor?.first_name || ""} ${donation.donor?.last_name || ""}`.trim() || donation.donor_name
                                                : "Unknown Donor"}
                                        />
                                        <div className="flex items-start gap-2">
                                            <Mail size={15} className="mt-0.5 text-[#829184]" />
                                            <div className="min-w-0">
                                                <DetailField
                                                    label="Email Address"
                                                    value={donation.donor_email}
                                                />
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <Phone size={15} className="mt-0.5 text-[#829184]" />
                                            <div className="min-w-0">
                                                <DetailField
                                                    label="Phone Number"
                                                    value={donation.donor_phone}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </section>

                            {donation.donation_type === "FUND" ? (
                                <section className="rounded-xl border border-[#E5EDE3] bg-white p-4 sm:p-5">
                                    <div className="mb-4 flex items-center gap-2">
                                        <Wallet size={18} className="text-[#166534]" />
                                        <h3 className="font-bold text-[#183B2A]">
                                            Payment Information
                                        </h3>
                                    </div>

                                    {payments.length === 0 ? (
                                        <p className="rounded-lg bg-[#F4F8F0] p-4 text-sm text-[#647568]">
                                            No payment record is available for this donation.
                                        </p>
                                    ) : (
                                        <div className="space-y-4">
                                            {payments.map((payment) => (
                                                <div
                                                    key={payment.transaction_uuid}
                                                    className="rounded-xl border border-[#E5EDE3] bg-[#F4F8F0] p-4"
                                                >
                                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                                        <div>
                                                            <p className="text-xs text-[#647568]">
                                                                Donation Amount
                                                            </p>
                                                            <p className="mt-1 text-2xl font-bold text-[#166534]">
                                                                {Number(payment.amount).toLocaleString("en-NP", {
                                                                    minimumFractionDigits: 2,
                                                                    maximumFractionDigits: 2,
                                                                })} {payment.currency}
                                                            </p>
                                                        </div>
                                                        <StatusBadge status={payment.status} />
                                                    </div>

                                                    <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#DDE7D9] pt-4 sm:grid-cols-2">
                                                        <div className="flex items-start gap-2">
                                                            <CreditCard size={15} className="mt-0.5 text-[#829184]" />
                                                            <div className="min-w-0">
                                                                <DetailField
                                                                    label="Transaction ID"
                                                                    value={payment.transaction_id || payment.transaction_uuid}
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-2">
                                                            <CalendarDays size={15} className="mt-0.5 text-[#829184]" />
                                                            <div className="min-w-0">
                                                                <DetailField
                                                                    label="Payment Date"
                                                                    value={new Date(payment.paid_at || payment.created_at).toLocaleString("en-NP", {
                                                                        dateStyle: "medium",
                                                                        timeStyle: "short",
                                                                    })}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            ) : (
                                <section className="rounded-xl border border-[#E5EDE3] bg-white p-4 sm:p-5">
                                    <div className="mb-4 flex items-center gap-2">
                                        <Package size={18} className="text-[#166534]" />
                                        <h3 className="font-bold text-[#183B2A]">
                                            Donated Items
                                        </h3>
                                    </div>

                                    {items.length === 0 ? (
                                        <p className="rounded-lg bg-[#F4F8F0] p-4 text-sm text-[#647568]">
                                            No item details are available for this donation.
                                        </p>
                                    ) : (
                                        <div className="space-y-3">
                                            {items.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="rounded-xl border border-[#E5EDE3] bg-[#F4F8F0] p-4"
                                                >
                                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                                        <div>
                                                            <h4 className="font-bold text-[#183B2A]">
                                                                {item.item_name}
                                                            </h4>
                                                            <p className="mt-1 text-sm text-[#647568]">
                                                                Quantity: {item.quantity} {item.unit}
                                                            </p>
                                                        </div>
                                                        <span className="rounded-lg bg-[#E5F2E1] px-3 py-1.5 text-xs font-semibold text-[#166534]">
                                                            {item.condition}
                                                        </span>
                                                    </div>

                                                    {item.description && (
                                                        <div className="mt-3 border-t border-[#DDE7D9] pt-3">
                                                            <p className="text-xs font-medium text-[#829184]">
                                                                Description
                                                            </p>
                                                            <p className="mt-1 whitespace-pre-wrap text-sm text-[#526B56]">
                                                                {item.description}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            )}

                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D]"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
