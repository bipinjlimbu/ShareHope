"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import type {
    Donation,
    DonationItemList,
    DonationPaymentRecordList,
} from "@/types/donation";

import {
    getDonations,
    getDonationPayments,
    getDonationItems,
    deleteDonation,
    acceptFundDonation,
    rejectFundDonation,
} from "@/services/donationService";

import { getNGOByUser } from "@/services/ngoService";
import { getProfile } from "@/services/profileService";

import ReceivedDonationsSkeleton from "@/components/skeleton/ngo-admin/ReceivedDonationsSkeleton";
import DonationDetailsModal from "@/components/dashboard/DonationDetailsModal";
import ConfirmationModal from "@/components/common/ConfirmationModal";

import {
    CalendarDays,
    CheckCircle2,
    Eye,
    Layers3,
    Package,
    Search,
    Wallet,
    Clock3,
    Trash2,
    ArrowUpDown,
    Filter,
    UserRoundPlus,
    X,
    ImagePlus,
    Ban,
    MapPin,
} from "lucide-react";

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

    return (
        <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles[status] || "bg-gray-50 text-gray-600 border-gray-200"}`}
        >
            {status === "SUCCESS"
                ? "Payment Successful"
                : status === "FAILED"
                    ? "Payment Failed"
                    : status === "PENDING"
                        ? "Payment Pending"
                        : status.charAt(0) + status.slice(1).toLowerCase()}
        </span>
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

export default function ReceivedDonationsPage() {
    const router = useRouter();
    const evidenceInputRef = useRef<HTMLInputElement>(null);

    const [donations, setDonations] = useState<Donation[]>([]);

    const [donationPayments, setDonationPayments] = useState<
        Record<number, DonationPaymentRecordList>
    >({});

    const [donationItems, setDonationItems] = useState<
        Record<number, DonationItemList>
    >({});

    const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
    const [donationToDelete, setDonationToDelete] = useState<Donation | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [isDeleting, setIsDeleting] = useState(false);
    const [isRejecting, setIsRejecting] = useState(false);

    const [verificationDonationId, setVerificationDonationId] = useState<number | null>(null);
    const [transactionIdInput, setTransactionIdInput] = useState("");
    const [evidenceImage, setEvidenceImage] = useState<File | null>(null);
    const [isVerifying, setIsVerifying] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [sortOrder, setSortOrder] = useState("NEWEST");

    useEffect(() => {
        let isMounted = true;

        async function fetchDonations() {
            try {
                const profile = await getProfile();

                if (!profile.user) {
                    throw new Error("Unable to retrieve user profile.");
                }

                const ngo = await getNGOByUser();

                if (typeof ngo.id !== "number") {
                    throw new Error("Unable to identify your NGO.");
                }

                const data = await getDonations();

                if (!isMounted) return;

                const ngoDonations = data.filter(
                    (donation) => getCampaignNGOId(donation) === ngo.id
                );

                setDonations(ngoDonations);

                const fundDonations = ngoDonations.filter(
                    (donation) => donation.donation_type === "FUND"
                );

                const itemDonations = ngoDonations.filter(
                    (donation) => donation.donation_type === "ITEM"
                );

                const [paymentResults, itemResults] = await Promise.all([
                    Promise.all(
                        fundDonations.map(async (donation) => {
                            try {
                                const payments = await getDonationPayments(donation.id);
                                return [donation.id, payments] as const;
                            } catch {
                                return [donation.id, []] as const;
                            }
                        })
                    ),

                    Promise.all(
                        itemDonations.map(async (donation) => {
                            try {
                                const items = await getDonationItems(donation.id);
                                return [donation.id, items] as const;
                            } catch {
                                return [donation.id, donation.items || []] as const;
                            }
                        })
                    ),
                ]);

                if (isMounted) {
                    setDonationPayments(Object.fromEntries(paymentResults));
                    setDonationItems(Object.fromEntries(itemResults));
                }
            } catch {
                if (isMounted) {
                    setError("Failed to load donations. Please try again.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        fetchDonations();

        return () => {
            isMounted = false;
        };
    }, []);

    const fundDonations = donations.filter(
        (donation) => donation.donation_type === "FUND"
    );

    const itemDonations = donations.filter(
        (donation) => donation.donation_type === "ITEM"
    );

    const pendingDonations = donations.filter(
        (donation) => ["SUBMITTED", "RECEIVED"].includes(donation.status)
    );

    const filteredDonations = useMemo(() => {
        let result = [...donations];

        if (statusFilter !== "ALL") {
            result = result.filter(
                (donation) => donation.status === statusFilter
            );
        }

        if (typeFilter !== "ALL") {
            result = result.filter(
                (donation) => donation.donation_type === typeFilter
            );
        }

        if (searchTerm.trim()) {
            const search = searchTerm.toLowerCase().trim();

            result = result.filter((donation) =>
                [
                    donation.reference_number,
                    donation.campaign.title,
                    donation.donor_name,
                    donation.donor_email,
                ].some((value) => value?.toLowerCase().includes(search))
            );
        }

        result.sort((a, b) => {
            const dateA = new Date(a.created_at).getTime();
            const dateB = new Date(b.created_at).getTime();

            return sortOrder === "NEWEST"
                ? dateB - dateA
                : dateA - dateB;
        });

        return result;
    }, [donations, statusFilter, typeFilter, searchTerm, sortOrder]);

    function resetVerification() {
        setVerificationDonationId(null);
        setTransactionIdInput("");
        setEvidenceImage(null);

        if (evidenceInputRef.current) {
            evidenceInputRef.current.value = "";
        }
    }

    function handleOpenVerification(donationId: number) {
        setActionError("");
        setSuccessMessage("");
        setTransactionIdInput("");
        setEvidenceImage(null);
        setVerificationDonationId(donationId);

        if (evidenceInputRef.current) {
            evidenceInputRef.current.value = "";
        }
    }

    function handleCancelVerification() {
        if (isVerifying || isRejecting) return;

        resetVerification();
        setActionError("");
    }

    function handleEvidenceImageChange(
        event: React.ChangeEvent<HTMLInputElement>
    ) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setActionError("Please select a valid image file.");
            event.target.value = "";
            setEvidenceImage(null);
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setActionError("Image size must not exceed 5 MB.");
            event.target.value = "";
            setEvidenceImage(null);
            return;
        }

        setActionError("");
        setEvidenceImage(file);
    }

    async function handleVerifyFundDonation(donation: Donation) {
        if (isVerifying || isRejecting) return;

        const transactionId = transactionIdInput.trim();

        if (!transactionId) {
            setActionError("Please enter the transaction ID.");
            return;
        }

        if (!evidenceImage) {
            setActionError("Please upload the payment screenshot.");
            return;
        }

        const payments = donationPayments[donation.id] || [];

        const payment =
            payments.find((record) => record.status === "SUCCESS") ||
            payments[0];

        if (!payment?.transaction_uuid) {
            setActionError("Payment transaction UUID could not be found.");
            return;
        }

        try {
            setIsVerifying(true);
            setActionError("");
            setSuccessMessage("");

            await acceptFundDonation(donation.id, {
                transaction_uuid: payment.transaction_uuid,
                transaction_id: transactionId,
                evidence_image: evidenceImage,
            });

            setDonations((previous) =>
                previous.map((record) =>
                    record.id === donation.id
                        ? { ...record, status: "APPROVED" }
                        : record
                )
            );

            resetVerification();

            setSuccessMessage(
                "Fund donation verified and accepted successfully."
            );
        } catch (error: unknown) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : "Failed to verify donation. Please check the transaction ID and try again."
            );
        } finally {
            setIsVerifying(false);
        }
    }

    async function handleRejectFundDonation(donation: Donation) {
        if (isRejecting || isVerifying) return;

        const payments = donationPayments[donation.id] || [];

        const payment =
            payments.find((record) => record.status === "SUCCESS") ||
            payments[0];

        if (!payment?.transaction_uuid) {
            setActionError("Payment transaction UUID could not be found.");
            return;
        }

        try {
            setIsRejecting(true);
            setActionError("");
            setSuccessMessage("");

            await rejectFundDonation(donation.id, {
                transaction_uuid: payment.transaction_uuid,
            });

            setDonations((previous) =>
                previous.map((record) =>
                    record.id === donation.id
                        ? { ...record, status: "REJECTED" }
                        : record
                )
            );

            if (verificationDonationId === donation.id) {
                resetVerification();
            }

            setSuccessMessage("Fund donation rejected successfully.");
        } catch (error: unknown) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : "Failed to reject donation. Please try again."
            );
        } finally {
            setIsRejecting(false);
        }
    }

    async function handleDeleteDonation() {
        if (!donationToDelete || isDeleting) return;

        try {
            setIsDeleting(true);
            setActionError("");
            setSuccessMessage("");

            await deleteDonation(donationToDelete.id);

            setDonations((previous) =>
                previous.filter(
                    (donation) => donation.id !== donationToDelete.id
                )
            );

            setDonationPayments((previous) => {
                const updated = { ...previous };
                delete updated[donationToDelete.id];
                return updated;
            });

            setDonationItems((previous) => {
                const updated = { ...previous };
                delete updated[donationToDelete.id];
                return updated;
            });

            if (selectedDonation?.id === donationToDelete.id) {
                setSelectedDonation(null);
            }

            setDonationToDelete(null);

            setSuccessMessage("Donation deleted successfully.");
        } catch (error: unknown) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : "Failed to delete donation. Please try again."
            );
        } finally {
            setIsDeleting(false);
        }
    }

    if (loading) {
        return <ReceivedDonationsSkeleton />;
    }

    return (
        <main className="min-h-screen w-full bg-[#FFFCF6] px-1.5 py-3 sm:px-2.5 sm:py-4 lg:px-3 xl:px-4 2xl:px-5">
            <div className="mx-auto w-full max-w-[1600px] space-y-6">
                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm sm:p-7 lg:p-8">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0">
                            <h1 className="text-3xl font-bold tracking-tight text-[#183B2A] sm:text-4xl">
                                Received Donations
                            </h1>

                            <p className="mt-2 text-sm text-[#647568] sm:text-base">
                                View all donations submitted to your campaigns.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-[#D8E8D4] bg-[#F5F9F2] px-5 py-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F2E1] text-[#166534]">
                                <Layers3 size={19} />
                            </div>

                            <div>
                                <p className="text-xl font-bold leading-6 text-[#183B2A]">
                                    {donations.length.toLocaleString("en-NP")}
                                </p>

                                <p className="mt-0.5 whitespace-nowrap text-xs text-[#647568]">
                                    Total donations
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        { label: "Total Donations", value: donations.length, icon: Layers3 },
                        { label: "Fund Donations", value: fundDonations.length, icon: Wallet },
                        { label: "Item Donations", value: itemDonations.length, icon: Package },
                        { label: "Pending Review", value: pendingDonations.length, icon: Clock3 },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="group rounded-2xl border border-[#E5EDE3] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#C9DFC4] hover:shadow-md"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-[#647568]">
                                    {item.label}
                                </p>

                                <div className="rounded-xl bg-[#E5F2E1] p-2.5 text-[#166534] transition group-hover:bg-[#D8EBD3]">
                                    <item.icon size={20} />
                                </div>
                            </div>

                            <p className="mt-4 text-3xl font-bold text-[#183B2A] sm:text-4xl">
                                {item.value.toLocaleString("en-NP")}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-col gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-[#183B2A]">
                                Donation Records
                            </h2>

                            <p className="mt-1 text-sm text-[#829184]">
                                Recent donations received by your organization
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="relative sm:col-span-2 lg:col-span-1">
                                <Search
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829184]"
                                    size={18}
                                />

                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search donations..."
                                    className="w-full rounded-xl border border-[#DDE7D9] bg-[#FFFCF6] py-2.5 pl-10 pr-4 text-sm text-[#183B2A] outline-none transition placeholder:text-[#829184] focus:border-[#29904C] focus:ring-2 focus:ring-[#29904C]/10"
                                />
                            </div>

                            <div className="relative">
                                <Filter
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829184]"
                                    size={16}
                                />

                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full appearance-none rounded-xl border border-[#DDE7D9] bg-[#FFFCF6] py-2.5 pl-9 pr-4 text-sm text-[#183B2A] outline-none transition focus:border-[#29904C] focus:ring-2 focus:ring-[#29904C]/10"
                                >
                                    <option value="ALL">All Statuses</option>
                                    <option value="APPROVED">Approved</option>
                                    <option value="SUBMITTED">Submitted</option>
                                    <option value="RECEIVED">Received</option>
                                    <option value="REJECTED">Rejected</option>
                                    <option value="CANCELLED">Cancelled</option>
                                </select>
                            </div>

                            <div className="relative">
                                <Package
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829184]"
                                    size={16}
                                />

                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="w-full appearance-none rounded-xl border border-[#DDE7D9] bg-[#FFFCF6] py-2.5 pl-9 pr-4 text-sm text-[#183B2A] outline-none transition focus:border-[#29904C] focus:ring-2 focus:ring-[#29904C]/10"
                                >
                                    <option value="ALL">All Donation Types</option>
                                    <option value="FUND">Fund Donations</option>
                                    <option value="ITEM">Item Donations</option>
                                </select>
                            </div>

                            <div className="relative">
                                <ArrowUpDown
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829184]"
                                    size={16}
                                />

                                <select
                                    value={sortOrder}
                                    onChange={(e) => setSortOrder(e.target.value)}
                                    className="w-full appearance-none rounded-xl border border-[#DDE7D9] bg-[#FFFCF6] py-2.5 pl-9 pr-4 text-sm text-[#183B2A] outline-none transition focus:border-[#29904C] focus:ring-2 focus:ring-[#29904C]/10"
                                >
                                    <option value="NEWEST">Newest First</option>
                                    <option value="OLDEST">Oldest First</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 space-y-4">
                        {error ? (
                            <div className="rounded-xl border border-red-100 bg-red-50 p-5 text-center text-sm text-red-700">
                                {error}
                            </div>
                        ) : (
                            <>
                                {actionError && (
                                    <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                                        {actionError}
                                    </div>
                                )}

                                {successMessage && (
                                    <div className="rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
                                        {successMessage}
                                    </div>
                                )}

                                {filteredDonations.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-[#D5E3D0] bg-[#FAFCF8] p-10 text-center">
                                        <Package size={28} className="mx-auto text-[#29904C]" />

                                        <p className="mt-3 text-sm font-semibold text-[#183B2A]">
                                            No donations found
                                        </p>

                                        <p className="mt-1 text-xs text-[#829184]">
                                            Try changing your search or filters.
                                        </p>
                                    </div>
                                ) : (
                                    filteredDonations.map((donation) => {
                                        const donatedItem =
                                            donation.donation_type === "ITEM"
                                                ? (
                                                    donationItems[donation.id] ||
                                                    donation.items ||
                                                    []
                                                )[0]
                                                : undefined;

                                        const isAssigned =
                                            donation.donation_type === "ITEM" &&
                                            (
                                                donationItems[donation.id] ||
                                                donation.items ||
                                                []
                                            ).some((item) => item.is_assigned);

                                        return (
                                            <div
                                                key={donation.id}
                                                className="group rounded-2xl border border-[#E5EDE3] bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#C9DFC4] hover:shadow-md sm:p-5 lg:p-6"
                                            >
                                                <div>
                                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="text-sm font-bold text-[#183B2A]">
                                                                {donation.reference_number}
                                                            </span>

                                                            <StatusBadge status={donation.status} />
                                                        </div>

                                                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#829184]">
                                                            <CalendarDays size={14} />

                                                            {new Date(donation.created_at).toLocaleDateString("en-NP", {
                                                                month: "short",
                                                                day: "2-digit",
                                                                year: "numeric",
                                                            })}
                                                        </span>
                                                    </div>

                                                    <div className="mt-4">
                                                        <h3 className="text-lg font-bold text-[#183B2A]">
                                                            {donation.campaign.title}
                                                        </h3>

                                                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#647568]">
                                                            <span>
                                                                Donor: {donation.is_anonymous ? "Anonymous Donor" : donation.donor_name || "Unknown Donor"}
                                                            </span>

                                                            {!donation.is_anonymous && donation.donor_email && (
                                                                <>
                                                                    <span className="hidden text-[#C1CBBE] sm:inline">•</span>

                                                                    <span className="text-xs text-[#829184]">
                                                                        {donation.donor_email}
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="mt-4 flex flex-wrap gap-2">
                                                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F1F7ED] px-3 py-1.5 text-xs font-semibold text-[#166534]">
                                                            {donation.donation_type === "FUND" ? (
                                                                <Wallet size={14} />
                                                            ) : (
                                                                <Package size={14} />
                                                            )}

                                                            {donation.donation_type === "FUND"
                                                                ? "Fund Donation"
                                                                : "Item Donation"}
                                                        </span>
                                                    </div>

                                                    {donation.donation_type === "FUND" ? (
                                                        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-[#E5EDE3] bg-[#F4F8F0] p-4 sm:grid-cols-2 sm:p-5">
                                                            {donationPayments[donation.id]?.length ? (
                                                                donationPayments[donation.id].map((payment) => (
                                                                    <div
                                                                        key={payment.transaction_uuid}
                                                                        className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2"
                                                                    >
                                                                        <div>
                                                                            <p className="text-xs font-medium text-[#647568]">
                                                                                Donation Amount
                                                                            </p>

                                                                            <p className="mt-1 text-2xl font-bold text-[#166534]">
                                                                                {Number(payment.amount).toLocaleString("en-NP", {
                                                                                    minimumFractionDigits: 2,
                                                                                    maximumFractionDigits: 2,
                                                                                })} {payment.currency}
                                                                            </p>
                                                                        </div>

                                                                        <div className="sm:text-right">
                                                                            <p className="text-xs font-medium text-[#647568] sm:mb-1">
                                                                                Payment Status
                                                                            </p>

                                                                            <StatusBadge status={payment.status} />
                                                                        </div>

                                                                        <div className="border-t border-[#DDE7D9] pt-3 sm:col-span-2">
                                                                            <p className="text-xs text-[#647568]">
                                                                                Transaction ID
                                                                            </p>

                                                                            <p className="mt-1 break-all text-sm font-medium text-[#526B56]">
                                                                                {payment.transaction_id || payment.transaction_uuid}
                                                                            </p>
                                                                        </div>

                                                                        <div className="border-t border-[#DDE7D9] pt-3 sm:col-span-2">
                                                                            <p className="text-xs text-[#647568]">
                                                                                Payment Date
                                                                            </p>

                                                                            <p className="mt-1 text-sm font-medium text-[#526B56]">
                                                                                {payment.paid_at
                                                                                    ? new Date(payment.paid_at).toLocaleDateString("en-NP", {
                                                                                        month: "short",
                                                                                        day: "2-digit",
                                                                                        year: "numeric",
                                                                                    })
                                                                                    : new Date(payment.created_at).toLocaleDateString("en-NP", {
                                                                                        month: "short",
                                                                                        day: "2-digit",
                                                                                        year: "numeric",
                                                                                    })}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <>
                                                                    <div>
                                                                        <p className="text-xs font-medium text-[#647568]">
                                                                            Donation Type
                                                                        </p>
                                                                        <p className="mt-1 text-2xl font-bold text-[#166534]">
                                                                            Fund Donation
                                                                        </p>
                                                                    </div>

                                                                    <div className="sm:text-right">
                                                                        <p className="text-xs font-medium text-[#647568] sm:mb-1">
                                                                            Donation Status
                                                                        </p>

                                                                        <StatusBadge status={donation.status} />
                                                                    </div>

                                                                    <div className="border-t border-[#DDE7D9] pt-3 sm:col-span-2">
                                                                        <p className="text-xs text-[#647568]">
                                                                            Donation Reference
                                                                        </p>

                                                                        <p className="mt-1 break-all text-sm font-medium text-[#526B56]">
                                                                            {donation.reference_number}
                                                                        </p>
                                                                    </div>
                                                                </>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div className="mt-5 rounded-xl border border-[#E5EDE3] bg-[#F4F8F0] p-4 sm:p-5">
                                                            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#647568]">
                                                                Donated Item
                                                            </p>

                                                            {donatedItem ? (
                                                                <div className="rounded-xl border border-[#E5EDE3] bg-white p-4">
                                                                    <div className="flex items-start justify-between gap-3">
                                                                        <div>
                                                                            <p className="text-base font-semibold text-[#183B2A]">
                                                                                {donatedItem.item_name}
                                                                            </p>

                                                                            <p className="mt-1 text-sm text-[#647568]">
                                                                                Quantity: {donatedItem.quantity} {donatedItem.unit}
                                                                            </p>
                                                                        </div>

                                                                        <div className="flex shrink-0 items-center gap-2">
                                                                            <span className="rounded-lg bg-[#F1F7ED] px-3 py-1.5 text-xs font-semibold text-[#166534]">
                                                                                {donatedItem.condition}
                                                                            </span>

                                                                            <Package
                                                                                size={18}
                                                                                className="text-[#29904C]"
                                                                            />
                                                                        </div>
                                                                    </div>

                                                                    {donatedItem.description && (
                                                                        <div className="mt-3 border-t border-[#E8EDE4] pt-3">
                                                                            <p className="text-xs font-medium text-[#647568]">
                                                                                Description
                                                                            </p>

                                                                            <p className="mt-1 text-sm leading-relaxed text-[#526B56]">
                                                                                {donatedItem.description}
                                                                            </p>
                                                                        </div>
                                                                    )}

                                                                    <div className="mt-3 border-t border-[#E8EDE4] pt-3">
                                                                        <div className="flex items-center gap-2">
                                                                            <MapPin size={15} className="shrink-0 text-[#29904C]" />

                                                                            <p className="text-xs font-semibold text-[#647568]">
                                                                                Pickup Address
                                                                            </p>
                                                                        </div>

                                                                        <p className="mt-1 text-sm leading-relaxed text-[#183B2A]">
                                                                            {donatedItem.pickup_address || "Pickup address not provided"}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div className="rounded-xl border border-dashed border-[#D5E3D0] bg-white p-6 text-center">
                                                                    <Package size={24} className="mx-auto text-[#829184]" />

                                                                    <p className="mt-2 text-sm font-medium text-[#526B56]">
                                                                        No donated item details available
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="mt-5 flex flex-col gap-3 border-t border-[#E8EDE4] pt-4 sm:flex-row sm:items-center sm:justify-between">
                                                    <p className="text-xs text-[#829184]">
                                                        Donation reference: {donation.reference_number}
                                                    </p>

                                                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedDonation(donation)}
                                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDE7D9] bg-white px-4 py-2.5 text-sm font-semibold text-[#166534] transition hover:border-[#29904C] hover:bg-[#F1F7ED]"
                                                        >
                                                            <Eye size={16} />
                                                            View Details
                                                        </button>

                                                        {donation.donation_type === "ITEM" ? (
                                                            isAssigned ? (
                                                                <button
                                                                    type="button"
                                                                    disabled
                                                                    className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700 opacity-80"
                                                                >
                                                                    <CheckCircle2 size={16} />
                                                                    Assigned
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => router.push("/dashboard/ngo-admin/staff-assignment")}
                                                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D]"
                                                                >
                                                                    <UserRoundPlus size={16} />
                                                                    Assign Staff
                                                                </button>
                                                            )
                                                        ) : (
                                                            ["SUBMITTED", "RECEIVED"].includes(donation.status) && (
                                                                <>
                                                                    {verificationDonationId === donation.id ? (
                                                                        <>
                                                                            <div className="flex min-w-0 items-center gap-2">
                                                                                <input
                                                                                    type="text"
                                                                                    value={transactionIdInput}
                                                                                    onChange={(e) => setTransactionIdInput(e.target.value)}
                                                                                    placeholder="Enter transaction ID"
                                                                                    disabled={isVerifying || isRejecting}
                                                                                    className="min-w-0 w-full rounded-xl border border-[#DDE7D9] bg-[#FFFCF6] px-3 py-2.5 text-sm text-[#183B2A] outline-none transition placeholder:text-[#829184] focus:border-[#29904C] focus:ring-2 focus:ring-[#29904C]/10 sm:w-48"
                                                                                />

                                                                                <input
                                                                                    ref={evidenceInputRef}
                                                                                    type="file"
                                                                                    accept="image/*"
                                                                                    onChange={handleEvidenceImageChange}
                                                                                    className="hidden"
                                                                                />

                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => evidenceInputRef.current?.click()}
                                                                                    disabled={isVerifying || isRejecting}
                                                                                    title="Upload payment screenshot"
                                                                                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition disabled:cursor-not-allowed disabled:opacity-50 ${evidenceImage
                                                                                        ? "border-green-300 bg-green-50 text-green-700"
                                                                                        : "border-[#DDE7D9] bg-white text-[#166534] hover:border-[#29904C] hover:bg-[#F1F7ED]"
                                                                                        }`}
                                                                                >
                                                                                    <ImagePlus size={19} />
                                                                                </button>

                                                                                <button
                                                                                    type="button"
                                                                                    onClick={handleCancelVerification}
                                                                                    disabled={isVerifying || isRejecting}
                                                                                    title="Cancel verification"
                                                                                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DDE7D9] bg-white text-[#647568] transition hover:bg-[#F1F7ED] disabled:cursor-not-allowed disabled:opacity-50"
                                                                                >
                                                                                    <X size={16} />
                                                                                </button>
                                                                            </div>

                                                                            {evidenceImage && (
                                                                                <p
                                                                                    className="max-w-[220px] truncate text-xs text-green-700"
                                                                                    title={evidenceImage.name}
                                                                                >
                                                                                    {evidenceImage.name}
                                                                                </p>
                                                                            )}

                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleVerifyFundDonation(donation)}
                                                                                disabled={
                                                                                    isVerifying ||
                                                                                    isRejecting ||
                                                                                    !transactionIdInput.trim() ||
                                                                                    !evidenceImage
                                                                                }
                                                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D] disabled:cursor-not-allowed disabled:opacity-50"
                                                                            >
                                                                                <CheckCircle2 size={16} />
                                                                                {isVerifying ? "Submitting..." : "Accept"}
                                                                            </button>

                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleRejectFundDonation(donation)}
                                                                                disabled={isRejecting || isVerifying}
                                                                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                                                            >
                                                                                <Ban size={16} />
                                                                                {isRejecting ? "Rejecting..." : "Reject"}
                                                                            </button>
                                                                        </>
                                                                    ) : (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleOpenVerification(donation.id)}
                                                                            disabled={isRejecting || isVerifying}
                                                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D] disabled:cursor-not-allowed disabled:opacity-50"
                                                                        >
                                                                            <CheckCircle2 size={16} />
                                                                            Verify Donation
                                                                        </button>
                                                                    )}
                                                                </>
                                                            )
                                                        )}

                                                        {(donation.status === "CANCELLED" || donation.status === "REJECTED") && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActionError("");
                                                                    setSuccessMessage("");
                                                                    setDonationToDelete(donation);
                                                                }}
                                                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-100"
                                                            >
                                                                <Trash2 size={16} />
                                                                Delete
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </>
                        )}
                    </div>

                    <p className="mt-5 text-center text-xs text-[#829184]">
                        {`Showing ${filteredDonations.length} of ${donations.length} donation records.`}
                    </p>
                </div>
            </div>

            {selectedDonation && (
                <DonationDetailsModal
                    donation={selectedDonation}
                    payments={donationPayments[selectedDonation.id] || []}
                    items={donationItems[selectedDonation.id] || []}
                    onClose={() => setSelectedDonation(null)}
                />
            )}

            <ConfirmationModal
                isOpen={!!donationToDelete}
                title="Delete Donation?"
                description="Are you sure you want to permanently delete this donation? This action cannot be undone."
                itemName={donationToDelete?.reference_number}
                confirmText="Delete"
                isDeleting={isDeleting}
                onConfirm={handleDeleteDonation}
                onCancel={() => {
                    if (!isDeleting) {
                        setDonationToDelete(null);
                    }
                }}
            />
        </main>
    );
}